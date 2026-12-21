import { createAudioPlayer } from 'expo-audio';

const AUDIO_SOURCES = {
    waiting: require('../../../../assets/audio/waiting.wav'),
    declined: require('../../../../assets/audio/call-declined.wav'),
    unavailable: require('../../../../assets/audio/user-unavailable.wav'),
};

let players = null;
let playbackVersion = 0;

// Create the players only once.
const getPlayers = () => {
    if (players) return players;

    players = {
        waiting: createAudioPlayer(AUDIO_SOURCES.waiting),
        declined: createAudioPlayer(AUDIO_SOURCES.declined),
        unavailable: createAudioPlayer(AUDIO_SOURCES.unavailable),
    };

    // This sound must repeat until the call state changes.
    players.waiting.loop = true;

    return players;
};

// Pause every sound before playing another one.
const pauseAllPlayers = (audioPlayers) => {
    Object.values(audioPlayers).forEach((player) => {
        player.pause();
    });
};

// Play one sound, either repeatedly or once.
const playSound = async (soundName, shouldLoop) => {
    const currentVersion = ++playbackVersion;

    try {
        const audioPlayers = getPlayers();
        pauseAllPlayers(audioPlayers);

        const player = audioPlayers[soundName];

        if (!player) return;

        player.loop = shouldLoop;

        // Reset to the beginning when the player is already loaded.
        if (player.isLoaded) {
            await player.seekTo(0);
        }

        // Ignore an outdated playback request.
        if (currentVersion !== playbackVersion) return;

        player.play();
    } catch (error) {
        console.warn('Caller audio playback failed:', error);
    }
};

// Repeating sound: queue waiting.
export const playCallerLoop = (soundName) => {
    return playSound(soundName, true);
};

// One-time announcements.
export const playCallerAnnouncement = (soundName) => {
    return playSound(soundName, false);
};

// Stop all current sounds.
export const stopCallerAudio = () => {
    playbackVersion++;

    if (!players) return;

    pauseAllPlayers(players);
};

// Release native audio players when the screen is unmounted.
export const disposeCallerAudio = () => {
    stopCallerAudio();

    if (!players) return;

    Object.values(players).forEach((player) => {
        player.remove();
    });

    players = null;
};
