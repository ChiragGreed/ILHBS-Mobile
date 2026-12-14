import { Modal, SafeAreaView, Text, TouchableOpacity, View } from 'react-native';
import { RTCView } from 'react-native-webrtc';
import {
    COLORS,
    CameraIcon,
    CameraOffIcon,
    FlipCameraIcon,
    MaximizeIcon,
    MicIcon,
    MicOffIcon,
    MinimizeIcon,
    PhoneOffIcon,
    styles,
} from '../screens/styles/ActiveCallScreen';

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
    <TouchableOpacity
        activeOpacity={1}
        onPress={onToggleControls}
        style={fullscreen ? styles.videoStagePressableFullscreen : styles.videoStagePressable}
        accessibilityLabel="Active video call stage, tap to toggle controls"
    >
        {remoteStream ? (
            <RTCView
                streamURL={remoteStream.toURL()}
                style={styles.remoteVideoView}
                objectFit="cover"
                zOrder={0}
            />
        ) : (
            <View style={styles.videoPlaceholder}>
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

        <View pointerEvents="none" style={styles.videoTopScrim} />
        <View pointerEvents="none" style={styles.videoBottomScrim} />

        <View style={styles.stageTopOverlay}>
            <View style={styles.receiverBadge}>
                <View style={styles.receiverDot} />
                <Text style={styles.receiverBadgeText}>Inline receiver</Text>
            </View>

            <TouchableOpacity
                style={styles.maximizeButton}
                onPress={onToggleFullscreen}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={fullscreen ? 'Exit fullscreen video' : 'Expand video fullscreen'}
            >
                {fullscreen ? <MinimizeIcon /> : <MaximizeIcon />}
            </TouchableOpacity>
        </View>

        {webRTCError ? (
            <View pointerEvents="none" style={styles.webRTCErrorBanner}>
                <Text style={styles.webRTCErrorText} numberOfLines={2}>
                    {webRTCError}
                </Text>
            </View>
        ) : null}

        <View
            pointerEvents="none"
            style={[styles.callerPip, !controlsVisible && styles.callerPipControlsHidden]}
        >
            {localStream && !isCameraOff ? (
                <RTCView
                    streamURL={localStream.toURL()}
                    style={styles.callerPipVideo}
                    objectFit="cover"
                    mirror
                    zOrder={fullscreen ? 2 : 1}
                />
            ) : (
                <View style={styles.callerPipPlaceholder}>
                    <CameraOffIcon color={COLORS.textPlaceholder} size={16} />
                    <Text style={styles.callerPipPlaceholderText}>
                        {isCameraOff ? 'Camera off' : 'No video'}
                    </Text>
                </View>
            )}

            <View style={styles.callerPipLabelBar}>
                <Text style={styles.callerPipLabelText}>You</Text>
                {isMicMuted ? <MicOffIcon color={COLORS.dockMutedIcon} size={11} /> : null}
            </View>
        </View>

        {controlsVisible ? (
            <View style={styles.controlsDockWrapper}>
                <View style={styles.controlsDock}>
                    <TouchableOpacity
                        style={[styles.dockButton, isMicMuted && styles.dockButtonMuted]}
                        onPress={onToggleMic}
                        activeOpacity={0.8}
                        accessibilityRole="button"
                        accessibilityLabel={isMicMuted ? 'Unmute microphone' : 'Mute microphone'}
                    >
                        {isMicMuted ? <MicOffIcon /> : <MicIcon />}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.dockButton, isCameraOff && styles.dockButtonMuted]}
                        onPress={onToggleCamera}
                        activeOpacity={0.8}
                        accessibilityRole="button"
                        accessibilityLabel={isCameraOff ? 'Turn camera on' : 'Turn camera off'}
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
                        style={styles.dockEndCallButton}
                        onPress={onEndCallPress}
                        activeOpacity={0.85}
                        accessibilityRole="button"
                        accessibilityLabel="End call"
                    >
                        <PhoneOffIcon color={COLORS.white} size={18} />
                    </TouchableOpacity>
                </View>
            </View>
        ) : null}
    </TouchableOpacity>
);

export const ActiveVideoCall = (props) => (
    <View style={styles.videoStageCard} accessibilityLabel="Active video call stream">
        <VideoCallStage {...props} />
    </View>
);

export const FullscreenVideoModal = ({ visible, onRequestClose, ...props }) => (
    <Modal visible={visible} animationType="fade" onRequestClose={onRequestClose}>
        <SafeAreaView style={styles.fullscreenModalSafe}>
            <View style={styles.videoStageFullscreen}>
                <VideoCallStage {...props} fullscreen />
            </View>
        </SafeAreaView>
    </Modal>
);

export default VideoCallStage;
