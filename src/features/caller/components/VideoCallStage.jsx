
import { RTCView } from 'react-native-webrtc';
import { Modal, Pressable, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, CameraIcon, CameraOffIcon, FlipCameraIcon, MaximizeIcon, MicIcon, MicOffIcon, MinimizeIcon, PhoneOffIcon, styles } from '../screens/styles/ActiveCallScreen';

const VideoCallStage = ({
    fullscreen = false,
    remoteStream,
    localStream,
    connectionStatus,
    webRTCError,
    isCameraOff,
    isMicMuted,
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
        accessibilityLabel="Active video call stage, tap to toggle controls"
    >
        {/* Receiver video: main video layer */}
        {remoteStream ? (
            <RTCView
                streamURL={remoteStream.toURL()}
                style={{
                    width: '100%',
                    height: fullscreen ? '100%' : 420,
                    backgroundColor: COLORS.videoStageBg,
                }}
                objectFit="cover"
            />
        ) : (
            <View
                pointerEvents="none"
                style={styles.videoPlaceholder}>
                <View style={styles.videoPlaceholderDot} />

                <Text style={styles.videoPlaceholderTitle}>
                    {connectionStatus === 'failed'
                        ? 'Receiver video unavailable'
                        : 'Connecting receiver stream...'}
                </Text>

                <Text style={styles.videoPlaceholderSub}>
                    Waiting for media from Inline receiver
                </Text>
            </View>
        )}

        {/* Caller video: direct sibling of receiver RTCView */}
        {localStream && !isCameraOff ? (
            <RTCView
                streamURL={localStream.toURL()}
                style={[styles.callerPip, !controlsVisible && styles.callerPipControlsHidden]}
                objectFit="cover"
                mirror
                zOrder={1}
                pointerEvents="none"
            />
        ) : (
            <View
                pointerEvents="none"
                style={[
                    styles.callerPip,
                    !controlsVisible && styles.callerPipControlsHidden,
                    styles.callerPipPlaceholder,
                ]}
            >
                <CameraOffIcon
                    color={COLORS.textPlaceholder}
                    size={16}
                />

                <Text style={styles.callerPipPlaceholderText}>
                    {isCameraOff ? 'Camera off' : 'No video'}
                </Text>
            </View>
        )}

        <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onToggleControls}
            accessibilityLabel="Toggle call controls"
        />

        {/* Video overlays */}
        <View
            pointerEvents="none"
            style={styles.videoTopScrim}
        />

        <View
            pointerEvents="none"
            style={styles.videoBottomScrim}
        />

        {/* Top header */}
        <View style={styles.stageTopOverlay}>
            <View style={styles.receiverBadge}>
                <View style={styles.receiverDot} />

                <Text style={styles.receiverBadgeText}>
                    Inline receiver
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

        {/* WebRTC error */}
        {webRTCError ? (
            <View
                pointerEvents="none"
                style={styles.webRTCErrorBanner}
            >
                <Text
                    style={styles.webRTCErrorText}
                    numberOfLines={2}
                >
                    {webRTCError}
                </Text>
            </View>
        ) : null}

        {/* Caller PiP label: separate overlay, not a wrapper around RTCView */}
        <View
            pointerEvents="none"
            style={[
                styles.callerPipLabelBar,
                {
                    left: undefined,
                    right: 14,
                    bottom: controlsVisible ? 78 : 16,
                    width: 96,
                },
            ]}
        >
            <Text style={styles.callerPipLabelText}>
                You
            </Text>

            {isMicMuted ? (
                <MicOffIcon
                    color={COLORS.dockMutedIcon}
                    size={11}
                />
            ) : null}
        </View>

        {/* Bottom call controls */}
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
                        {isCameraOff
                            ? <CameraOffIcon />
                            : <CameraIcon />}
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
                        style={styles.dockEndCallButton}
                        onPress={onEndCallPress}
                        activeOpacity={0.85}
                        accessibilityRole="button"
                        accessibilityLabel="End call"
                    >
                        <PhoneOffIcon
                            color={COLORS.white}
                            size={18}
                        />
                    </TouchableOpacity>
                </View>
            </View>
        ) : null}
    </View>
);

export const ActiveVideoCall = (props) => (
    <View
        style={styles.videoStageCard}
        accessibilityLabel="Active video call stream"
    >
        <VideoCallStage {...props} />
    </View>
);

export const FullscreenVideoModal = ({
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
                <VideoCallStage
                    {...props}
                    fullscreen
                />
            </View>
        </SafeAreaView>
    </Modal>
);

export default VideoCallStage;
