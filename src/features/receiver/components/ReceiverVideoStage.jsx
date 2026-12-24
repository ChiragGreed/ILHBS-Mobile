import { RTCView } from 'react-native-webrtc';
import { Modal, Pressable, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, CameraIcon, CameraOffIcon, FlipCameraIcon, MaximizeIcon, MicIcon, MicOffIcon, MinimizeIcon, PhoneOffIcon, styles } from '../screens/styles/ReceiverCallScreen';

const formatCallDuration = (totalSeconds) => {
    const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const secs = String(totalSeconds % 60).padStart(2, '0');
    return `${mins}:${secs}`;
};

const ReceiverVideoStage = ({
    fullscreen = false,
    remoteStream,
    localStream,
    mediaStatus,
    mediaError,
    callerDisplayName,
    callDurationSeconds = 0,
    isCameraOff,
    isMicMuted,
    isEndingCall,
    controlsVisible,
    onToggleControls,
    onToggleFullscreen,
    onToggleMic,
    onToggleCamera,
    onFlipCamera,
    onEndCallPress,
}) => (
    <View
        style={
            fullscreen
                ? styles.videoStagePressableFullscreen
                : styles.videoStagePressable
        }
        accessibilityLabel="Active receiver video call stage, tap to toggle controls"
    >
        {/* Caller video: main video layer */}
        {remoteStream ? (
            <RTCView
                streamURL={remoteStream.toURL()}
                style={{
                    width: '100%',
                    height: fullscreen ? '100%' : 400,
                    backgroundColor: COLORS.videoStageBg,
                }}
                objectFit="cover"
            />
        ) : (
            <View pointerEvents="none" style={styles.videoPlaceholder}>
                <View style={styles.videoPlaceholderDot} />
                <Text style={styles.videoPlaceholderTitle}>
                    {mediaStatus === 'failed'
                        ? 'Caller video unavailable'
                        : 'Connecting caller stream...'}
                </Text>
                <Text style={styles.videoPlaceholderSub}>
                    Waiting for media from {callerDisplayName || 'Airline staff'}
                </Text>
            </View>
        )}

        {/* Receiver self-preview PiP: direct sibling of caller RTCView for Android WebRTC surface ordering */}
        {localStream && !isCameraOff ? (
            <RTCView
                streamURL={localStream.toURL()}
                style={[styles.receiverPip, !controlsVisible && styles.receiverPipControlsHidden]}
                objectFit="cover"
                mirror
                zOrder={1}
                pointerEvents="none"
            />
        ) : (
            <View
                pointerEvents="none"
                style={[
                    styles.receiverPip,
                    !controlsVisible && styles.receiverPipControlsHidden,
                    styles.receiverPipPlaceholder,
                ]}
            >
                <CameraOffIcon color={COLORS.textPlaceholder} size={16} />
                <Text style={styles.receiverPipPlaceholderText}>
                    {isCameraOff ? 'Camera off' : 'No video'}
                </Text>
            </View>
        )}

        <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onToggleControls}
            accessibilityLabel="Toggle call controls"
        />

        {/* Video scrims for overlay legibility */}
        <View pointerEvents="none" style={styles.videoTopScrim} />
        <View pointerEvents="none" style={styles.videoBottomScrim} />

        {/* Top overlay: live duration pill & maximize/minimize button */}
        <View style={styles.stageTopOverlay}>
            <View style={styles.callDurationPill}>
                <Text style={styles.callDurationText}>
                    {formatCallDuration(callDurationSeconds)}
                </Text>
            </View>

            <TouchableOpacity
                style={styles.maximizeButton}
                onPress={onToggleFullscreen}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={
                    fullscreen
                        ? 'Exit fullscreen video'
                        : 'Expand video fullscreen'
                }
            >
                {fullscreen ? <MinimizeIcon /> : <MaximizeIcon />}
            </TouchableOpacity>
        </View>

        {/* Media / WebRTC error banner */}
        {mediaError ? (
            <View pointerEvents="none" style={styles.webRTCErrorBanner}>
                <Text style={styles.webRTCErrorText} numberOfLines={2}>
                    {mediaError}
                </Text>
            </View>
        ) : null}

        {/* Receiver PiP label: separate sibling overlay so it does not wrap RTCView */}
        <View
            pointerEvents="none"
            style={[
                styles.receiverPipLabelBar,
                !controlsVisible && styles.receiverPipControlsHidden,
            ]}
        >
            <Text style={styles.receiverPipLabelText}>You</Text>
            {isMicMuted ? (
                <MicOffIcon color={COLORS.dockMutedIcon} size={11} />
            ) : null}
        </View>

        {/* Floating call controls dock */}
        {controlsVisible ? (
            <View style={styles.controlsDockWrapper}>
                <View style={styles.controlsDock}>
                    <TouchableOpacity
                        style={[
                            styles.dockButton,
                            isMicMuted && styles.dockButtonMuted,
                        ]}
                        onPress={onToggleMic}
                        activeOpacity={0.8}
                        accessibilityRole="button"
                        accessibilityLabel={
                            isMicMuted
                                ? 'Unmute microphone'
                                : 'Mute microphone'
                        }
                    >
                        {isMicMuted ? <MicOffIcon /> : <MicIcon />}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.dockButton,
                            isCameraOff && styles.dockButtonMuted,
                        ]}
                        onPress={onToggleCamera}
                        activeOpacity={0.8}
                        accessibilityRole="button"
                        accessibilityLabel={
                            isCameraOff
                                ? 'Turn camera on'
                                : 'Turn camera off'
                        }
                    >
                        {isCameraOff ? <CameraOffIcon /> : <CameraIcon />}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.dockButton}
                        onPress={onFlipCamera}
                        activeOpacity={0.8}
                        accessibilityRole="button"
                        accessibilityLabel="Switch camera"
                    >
                        <FlipCameraIcon />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.dockEndCallButton,
                            isEndingCall && styles.actionButtonDisabled,
                        ]}
                        onPress={onEndCallPress}
                        disabled={isEndingCall}
                        activeOpacity={0.85}
                        accessibilityRole="button"
                        accessibilityLabel="End call"
                    >
                        <PhoneOffIcon color={COLORS.white} size={18} />
                    </TouchableOpacity>
                </View>
            </View>
        ) : null}
    </View>
);

export const ReceiverActiveVideoCall = (props) => (
    <View
        style={styles.videoStageCard}
        accessibilityLabel="Active receiver video call stream"
    >
        <ReceiverVideoStage {...props} />
    </View>
);

export const ReceiverFullscreenVideoModal = ({
    visible,
    onRequestClose,
    ...props
}) => (
    <Modal
        visible={visible}
        animationType="fade"
        onRequestClose={onRequestClose}
    >
        <SafeAreaView style={styles.fullscreenModalSafe}>
            <View style={styles.videoStageFullscreen}>
                <ReceiverVideoStage {...props} fullscreen />
            </View>
        </SafeAreaView>
    </Modal>
);

export default ReceiverVideoStage;
