# Clove Mobile App 📱

[![Expo](https://img.shields.io/badge/Expo-SDK--54-brightgreen.svg)](https://expo.dev/)
[![React Native](https://img.shields.io/badge/React--Native-0.81-blue.svg)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)](https://www.typescriptlang.org/)

The mobile gateway for the **Clove** ecosystem. Clove is an AI-powered photo management app that uses facial recognition to automatically find your photos in event galleries (weddings, parties, etc.) and allows for seamless, high-quality media contributions.

---

## ✨ Key Features

- **🤳 Face-to-Gallery Mapping**: Register your face once with a selfie, and Clove will automatically curate a personalized gallery of every photo you appear in across all joined events.
- **⚡ Rapid Media Contribution**: High-speed, direct-to-S3 batch uploading for event uploaders.
- **🔗 Smart Entry (QR & Deep Links)**: Join events instantly via QR codes or invite links. Clove uses a **Deferred Deep Linking** system to handle invites even if the user hasn't registered yet.
- **🎨 Premium UI/UX**: Custom theme engine supporting vibrant Light and sleek Dark modes with buttery-smooth animations powered by Reanimated.
- **🔒 Privacy First**: Secure JWT-based authentication with support for OTP-verified account management.

---

## 🛠️ Tech Stack

- **Framework**: [Expo SDK 54](https://expo.dev/) (React Native 0.81).
- **Navigation**: [Expo Router](https://docs.expo.dev/router/introduction/) (Type-safe file-based routing).
- **State Management**: [Zustand](https://github.com/pmndrs/zustand) for lightweight, high-performance predictable state.
- **Icons**: [Lucide React Native](https://lucide.dev/guide/packages/lucide-react-native) for a consistent, premium icon set.
- **Visuals**: [Expo Linear Gradient](https://docs.expo.dev/versions/latest/sdk/linear-gradient/) for modern aesthetics.
- **Persistence**: `@react-native-async-storage/async-storage` for session caching.

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS)
- npm or pnpm
- [Expo Go](https://expo.dev/go) app (for local testing) or a development build.

### 1. Installation

```bash
cd clove-app
npm install
```

### 2. Environment Setup

Create a `.env` file in the root directory:

```env
EXPO_PUBLIC_API_URL=http://<YOUR_LOCAL_IP>:8000/api
```

> [!TIP]
> Always use your local machine's IP address instead of `localhost` when testing on a physical device via Expo Go.

### 3. Launch the Development Server

```bash
npx expo start
```

- Press `i` for iOS Simulator.
- Press `a` for Android Emulator.
- Scan the QR code with your phone's camera to open in Expo Go.

---

## 🏗️ Project Structure

- **`/app`**: File-based routes (Tabs, Auth, Event Modals).
- **`/components`**: Reusable UI elements (Custom Buttons, Alerts, Cards).
- **`/services`**: Centralized API service layer (Axios).
- **`/store`**: Zustand global state (Auth, UI preferences).
- **`/context`**: React Context (Theme, Global Overlays).
- **`/constants`**: App-wide configuration (Colors, Spacing, Endpoints).

---

## 🔗 Deep Linking & Invitations

Clove implements a robust deep-linking system:
- **Invite Match**: `clove://invite/[token]`
- **QR Match**: `clove://join/[token]`

If the app is opened via a link while the user is logged out, the token is persisted via `DeepLinkService` and the user is automatically redirected to the join screen immediately after they sign in or register.

---

## 🛡️ License

Distributed under the MIT License. See `LICENSE` for more information.

---

*Build by Abhinav Singh*
