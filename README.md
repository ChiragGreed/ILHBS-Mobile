
# ILHBS Mobile

An Expo/React Native mobile client for the **Integrated Lost & Found Baggage Handling System (ILHBS)**. The app supports airline authentication, baggage reporting, caller-to-receiver communication, and connected-call consent workflows.

## Features

- Airline email authentication with OTP verification
- Baggage details entry and document image capture
- Form validation and duplicate-submission protection
- Caller queue and call status updates
- WebRTC audio/video calling with receiver-side media
- Mute, camera, camera-switch, fullscreen, and end-call controls
- Waiting sounds and one-time declined/unavailable announcements
- Passenger consent prompts for disposal, handover, and baggage-clear actions
- Native Android, iOS, and Expo web support

The receiver-side application is maintained separately.

## Tech Stack

- React Native 0.88
- Expo SDK 58 / Expo Router
- Axios
- Socket.IO Client
- React Native WebRTC
- Expo Camera and Expo Image Picker
- Expo Audio
- React Native Reanimated

## Getting Started

### Prerequisites

- Node.js
- npm
- Android Studio and an emulator, or a physical Android device
- A compatible backend account and network access

### Installation

```bash
git clone https://github.com/ChiragGreed/ILHBS-Mobile.git
cd ILHBS-Mobile
npm install
```

### Run locally

```bash
npx expo start
```

For a native Android development build:

```bash
npx expo run:android
```

Use a development build or a physical device for camera, microphone, and WebRTC testing. Expo web is not a substitute for native media testing.

## Caller Workflow

1. The airline user signs in and verifies the OTP.
2. The user enters baggage details and captures or selects supporting documentation.
3. The baggage request is submitted.
4. The app creates a call and displays queue/ringing status.
5. Once the Inline receiver accepts, the app captures local camera and microphone media.
6. WebRTC negotiates an SDP/ICE connection using backend-provided ICE servers.
7. The connected-call stage displays the receiver stream and the caller picture-in-picture.
8. While connected, the app polls for passenger consents and presents pending requests to the caller.
9. The caller can end the call or the receiver/server can end it.

Supported call states include `CREATED`, `QUEUED`, `RINGING`, `ACCEPTED`, `CONNECTING`, `CONNECTED`, `RECONNECTING`, `REJECTED`, `CANCELLED`, `TIMED_OUT`, `FAILED`, and `ENDED`.

## Active Call Controls

The active video stage provides:

- Microphone mute/unmute
- Camera on/off
- Front/rear camera switching
- Fullscreen video mode
- End-call action
- A caller picture-in-picture preview
- Connection and WebRTC error feedback

Pending consents are loaded every three seconds while the call is connected. Supported consent types are disposal, handover, and baggage-clear confirmation.

## Project Structure

```text
src/
├── app/                  # Expo Router screens and layouts
├── components/           # Shared application components
├── constants/            # Shared constants
├── features/
│   ├── auth/             # Authentication and OTP
│   ├── baggage/          # Baggage workflow
│   └── caller/            # Signaling, WebRTC, audio, and consent handling
├── hooks/                # Shared hooks
└── global.css

assets/
├── audio/                # Queue, declined, and unavailable call audio
└── images/               # App icons and splash assets
```

## Android APK Build

The project uses Expo Application Services (EAS). Create or confirm `eas.json` before building:

```json
{
  "cli": {
    "version": ">= 16.0.0",
    "appVersionSource": "remote"
  },
  "build": {
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    }
  }
}
```

Authenticate and build:

```bash
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest build --platform android --profile preview
```

The generated APK can be shared as an internal test build through EAS.

## Backend

The app connects to:

`https://ilhbs-app.dialit.co.in`

Backend authentication and signaling access are required for authentication, baggage submission, calling, ICE configuration, and consent operations.

## Development Notes

- Never commit credentials, session cookies, OTPs, or private signaling keys.
- Test OTP, document capture, permissions, queue behavior, and WebRTC on physical devices.
- Android camera and microphone permissions are declared in `app.json`.
- Socket signaling and WebRTC behavior depend on backend availability and ICE configuration.
- The older [Airline Public Panel Development](https://github.com/ChiragGreed/Airline-public-panel-development) repository is a local reference, not the production source of truth.

## Available Scripts

```bash
npm run start          # Start Expo
npm run android        # Run the Android app
npm run ios            # Run the iOS app
npm run web            # Start Expo web
npm run lint           # Run Expo lint
npm run reset-project  # Run the reset-project utility
```
