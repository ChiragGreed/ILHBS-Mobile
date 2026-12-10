
# ILHBS Mobile

A React Native mobile application built with Expo for the **Integrated Lost & Found Baggage Handling System (ILHBS)**.

## Project Status

Active development. The current caller-side flow supports airline authentication, baggage details submission, and initiating a call request to the assigned Inline receiver.

Full WebRTC audio/video negotiation is not implemented yet.

## Features

- Airline email authentication with OTP verification.
- Baggage reporting and document image capture.
- Form validation and duplicate-submission protection.
- Call initiation using the baggage tag/reference.
- Signaling updates for ringing, accepted, and ended states.
- Camera and microphone permission handling.

The receiver-side workflow is outside the current mobile implementation scope.

## Tech Stack

- React Native
- Expo SDK 58
- Expo Router
- Axios
- Socket.IO Client
- Expo Camera
- Expo Audio

## Getting Started

### Prerequisites

- Node.js
- npm
- Android device or emulator
- Expo account for EAS cloud builds

### Installation

```bash
git clone https://github.com/ChiragGreed/ILHBS-Mobile.git
cd ILHBS-Mobile
npm install
```

### Start the application

```bash
npx expo start
```

## Android APK Build

This project uses Expo Application Services (EAS).

### 1. Login

```bash
npx eas-cli@latest login
```

### 2. Configure EAS

```bash
npx eas-cli@latest build:configure
```

### 3. Configure `eas.json`

Use an internal-distribution APK profile:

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

### 4. Build APK

```bash
npx eas-cli@latest build --platform android --profile preview
```

Once the build completes, EAS provides an APK download link that can be shared with testers.

## Project Structure

```text
src/
├── app/                  # Expo Router routes and layouts
├── components/           # Shared UI components
├── constants/            # Shared constants and theme
├── features/
│   ├── auth/             # Authentication
│   ├── baggage/          # Baggage workflow
│   └── calls/            # Caller-side calling functionality
├── hooks/                # Shared hooks
└── global.css

assets/                   # Images, icons, and other assets
```

## Caller-Side Calling Flow

1. Airline user signs in.
2. User enters baggage details and attaches the required document.
3. The app submits the baggage form.
4. User initiates a call request.
5. The app receives signaling updates from the server.
6. After receiver acceptance, the app requests camera and microphone permissions.

### Pending Work

WebRTC peer connection establishment and SDP/ICE signaling exchange are not yet implemented.

Therefore, reaching the `ACCEPTED` state does not currently mean that a live audio/video session has been established.

## Backend

The mobile app currently communicates with:

`https://ilhbs-app.dialit.co.in`

Valid backend access and authentication are required.

Never commit credentials, session cookies, or OTPs to the repository.

## Development Notes

- This repository contains the mobile client only.
- The older [Airline Public Panel Development](https://github.com/ChiragGreed/Airline-public-panel-development) repository is a local reference, not the production source of truth.
- Physical Android device testing is recommended for authentication, document capture, permissions, and signaling.

## License

See [LICENSE](./LICENSE).