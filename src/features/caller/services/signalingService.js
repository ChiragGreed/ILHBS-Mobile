import { io } from 'socket.io-client';

const SOCKET_URL = 'https://ilhbs-app.dialit.co.in';

let socket = null;

export const connectSignaling = () => {
    if (!socket) {
        socket = io(SOCKET_URL, {
            path: '/socket.io/',
            transports: ['websocket'],

            autoConnect: false,

            withCredentials: true,

            extraHeaders: {
                Origin: 'https://ilhbs-app.dialit.co.in',
            },

            reconnection: true,
            reconnectionAttempts: Infinity,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000,
            timeout: 10000,
        });
    }

    if (!socket.connected && !socket.active) {
        socket.connect();
    }

    return socket;
};

export const getSignalingSocket = () => socket;

export const disconnectSignaling = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};
