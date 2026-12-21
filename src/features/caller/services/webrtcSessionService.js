
import { RTCPeerConnection, MediaStream } from 'react-native-webrtc';
import { v4 as uuidv4 } from 'uuid';
import { signalingRequest } from '../utils/signalingRequest';
import axios from 'axios';

const api = axios.create({
    baseURL: 'https://ilhbs-app.dialit.co.in/api/calls',
    withCredentials: true,
});


export class WebRTCSession {
    constructor({ socket, call, polite, onRemoteStream, onStatus, onError }) {
        this.socket = socket;
        this.call = call;
        this.polite = polite;

        this.onRemoteStream = onRemoteStream;
        this.onStatus = onStatus;
        this.onError = onError;

        this.peerConnection = null;
        this.remoteStream = new MediaStream();

        this.generation = call.generation ?? 0;
        this.remoteGeneration = -1;

        this.makingOffer = false;
        this.ignoreOffer = false;
        this.settingAnswer = false;
        this.disposed = false;

        this.candidateQueue = [];
        this.eventQueue = [];
        this.ready = false;

        this.handleOffer = this.handleOffer.bind(this);
        this.handleAnswer = this.handleAnswer.bind(this);
        this.handleCandidate = this.handleCandidate.bind(this);
        this.handleCallUpdated = this.handleCallUpdated.bind(this);
        this.handleSocketReconnect = this.handleSocketReconnect.bind(this);

        socket.on('call:offer', this.handleOffer);
        socket.on('call:answer', this.handleAnswer);
        socket.on('call:ice-candidate', this.handleCandidate);
        socket.on('call:updated', this.handleCallUpdated);
        socket.on('connect', this.handleSocketReconnect);
    }

    async getIceConfiguration() {
        try {
            const { data } = await api.get(`/${this.call.callId}/ice`);

            if (!Array.isArray(data.iceServers)) {
                throw new Error('Invalid ICE server configuration.');
            }

            return {
                iceServers: data.iceServers,
                iceTransportPolicy: data.iceTransportPolicy || 'all',
                bundlePolicy: 'max-bundle',
            };
        } catch (error) {
            console.error(
                'Failed to retrieve ICE configuration:',
                error.response?.data || error.message
            );

            throw error;
        }
    }

    async start(localStream) {
        try {
            const configuration = await this.getIceConfiguration();

            if (this.disposed) return;

            const pc = new RTCPeerConnection(configuration);
            this.peerConnection = pc;

            pc.ontrack = (event) => {
                if (this.disposed) return;

                const stream = event.streams?.[0];

                if (stream) {
                    this.remoteStream = stream;
                    this.onRemoteStream?.(stream);
                    return;
                }

                // Fallback for streamless track events
                if (
                    event.track &&
                    !this.remoteStream.getTracks().some(
                        (track) => track.id === event.track.id
                    )
                ) {
                    this.remoteStream.addTrack(event.track);
                }

                this.onRemoteStream?.(this.remoteStream);
            };

            pc.onicecandidate = (event) => {
                if (!event.candidate || this.disposed) return;

                const candidate = event.candidate.toJSON();

                this.send('call:ice-candidate', {
                    generation: this.generation,
                    candidate: {
                        candidate: candidate.candidate ?? '',
                        sdpMid: candidate.sdpMid ?? null,
                        sdpMLineIndex: candidate.sdpMLineIndex ?? null,
                        ...(candidate.usernameFragment
                            ? { usernameFragment: candidate.usernameFragment }
                            : {}),
                    },
                }).catch((error) => {
                    console.error('ICE candidate signaling failed:', error);
                });
            };

            pc.onnegotiationneeded = () => {
                this.enqueue(async () => {
                    if (
                        this.disposed ||
                        !this.socket.connected ||
                        pc.signalingState !== 'stable'
                    ) {
                        return;
                    }

                    this.makingOffer = true;

                    try {
                        const generation = this.generation;

                        await pc.setLocalDescription();

                        if (generation === this.generation) {
                            await this.sendDescription();
                        }
                    } finally {
                        this.makingOffer = false;
                    }
                });
            };

            pc.onconnectionstatechange = () => {
                if (this.disposed) return;

                const state = pc.connectionState;
                this.onStatus?.(state);

                if (state === 'connected') {
                    this.reportConnectionState('connected');
                } else if (state === 'failed') {
                    this.reportConnectionState('failed');
                    this.fail(new Error('WebRTC connection failed.'));
                }
            };

            localStream.getTracks().forEach((track) => {
                pc.addTrack(track, localStream);
            });

            this.ready = true;
            this.onStatus?.('connecting');

            for (const action of this.eventQueue.splice(0)) {
                this.enqueue(action);
            }
        } catch (error) {
            this.fail(error);
        }
    }

    async send(event, data) {
        if (this.disposed) return;

        return signalingRequest(this.socket, event, {
            ...data,
            requestId: uuidv4(),
            callId: this.call.callId,
        });
    }

    async sendDescription() {
        const description = this.peerConnection?.localDescription;

        if (!description?.sdp) return;

        const event =
            description.type === 'offer'
                ? 'call:offer'
                : 'call:answer';

        await this.send(event, {
            generation: this.generation,
            sdp: description.sdp,
        });
    }

    enqueue(action) {
        if (this.disposed) return;

        if (!this.ready) {
            this.eventQueue.push(action);
            return;
        }

        this.eventChain = (this.eventChain || Promise.resolve())
            .then(() => {
                if (!this.disposed) return action();
            })
            .catch((error) => {
                if (!this.disposed) this.fail(error);
            });
    }

    handleOffer(data) {
        this.handleDescription(data, 'offer');
    }

    handleAnswer(data) {
        this.handleDescription(data, 'answer');
    }

    handleDescription(data, type) {
        if (data?.callId !== this.call.callId) return;

        this.enqueue(async () => {
            const pc = this.peerConnection;

            if (!pc || data.generation !== this.generation) return;

            const readyForOffer =
                !this.makingOffer &&
                (pc.signalingState === 'stable' || this.settingAnswer);

            this.ignoreOffer =
                type === 'offer' && !this.polite && !readyForOffer;

            if (this.ignoreOffer) return;

            this.settingAnswer = type === 'answer';

            try {
                await pc.setRemoteDescription({
                    type,
                    sdp: data.sdp,
                });
            } finally {
                this.settingAnswer = false;
            }

            this.remoteGeneration = data.generation;

            for (const candidate of this.candidateQueue.splice(0)) {
                await this.addCandidate(candidate);
            }

            if (type === 'offer') {
                await pc.setLocalDescription();
                await this.sendDescription();
            }
        });
    }

    handleCandidate(data) {
        if (data?.callId !== this.call.callId) return;

        this.enqueue(async () => {
            if (data.generation !== this.generation) return;

            if (
                this.ignoreOffer ||
                !this.peerConnection?.remoteDescription ||
                this.remoteGeneration !== this.generation
            ) {
                this.candidateQueue.push(data);
                return;
            }

            await this.addCandidate(data);
        });
    }

    async addCandidate(data) {
        if (
            !data.candidate ||
            data.generation !== this.generation ||
            this.ignoreOffer
        ) {
            return;
        }

        const candidate = data.candidate;

        await this.peerConnection?.addIceCandidate({
            candidate: candidate.candidate,
            sdpMid: candidate.sdpMid,
            sdpMLineIndex: candidate.sdpMLineIndex,
            ...(candidate.usernameFragment
                ? { usernameFragment: candidate.usernameFragment }
                : {}),
        });
    }

    handleCallUpdated(call) {
        if (call?.callId !== this.call.callId) return;
        if (call.generation <= this.generation) return;

        this.generation = call.generation;
        this.candidateQueue = [];
        this.ignoreOffer = false;
        this.remoteGeneration = -1;

        this.enqueue(async () => {
            const pc = this.peerConnection;
            if (!pc) return;

            if (pc.signalingState !== 'stable') {
                await pc.setLocalDescription({ type: 'rollback' });
            }

            pc.setConfiguration(await this.getIceConfiguration());

            if (!this.polite) {
                pc.restartIce();
            }
        });
    }

    handleSocketReconnect() {
        // A reconnect does not itself mean the media connection is restored.
        this.onStatus?.('reconnecting');
    }

    async reportConnectionState(state) {
        if (!this.socket.connected || this.disposed) return;

        try {
            await signalingRequest(
                this.socket,
                'call:connection-state',
                {
                    requestId: uuidv4(),
                    callId: this.call.callId,
                    generation: this.generation,
                    state,
                }
            );
        } catch (error) {
            console.error('Unable to report connection state:', error);
        }
    }

    fail(error) {
        if (this.disposed) return;

        console.error('WebRTC session failed:', error);
        this.onStatus?.('failed');
        this.onError?.(error?.message || 'Media connection failed.');

        this.close();
    }

    close() {
        if (this.disposed) return;

        this.disposed = true;

        this.socket.off('call:offer', this.handleOffer);
        this.socket.off('call:answer', this.handleAnswer);
        this.socket.off('call:ice-candidate', this.handleCandidate);
        this.socket.off('call:updated', this.handleCallUpdated);
        this.socket.off('connect', this.handleSocketReconnect);

        this.candidateQueue = [];
        this.eventQueue = [];

        if (this.peerConnection) {
            this.peerConnection.ontrack = null;
            this.peerConnection.onicecandidate = null;
            this.peerConnection.onnegotiationneeded = null;
            this.peerConnection.onconnectionstatechange = null;

            this.peerConnection.close();
            this.peerConnection = null;
        }

        this.remoteStream.getTracks().forEach((track) => track.stop());
    }
}
