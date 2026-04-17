# Project Scripts Guide

This document provides a detailed overview of the available scripts in the Clove App project. All scripts should be executed using `pnpm`.

## 🚀 Development Scripts

These scripts are used for local development and testing.

| Command | Description |
| :--- | :--- |
| `pnpm dev` | Starts the Expo development server (equivalent to `npx expo start`). |
| `pnpm android` | Starts the dev server and attempts to open the app on a connected Android emulator or device. |
| `pnpm ios` | Starts the dev server and attempts to open the app on a connected iOS simulator or device. |
| `pnpm web` | Starts the dev server for the web platform. |
| `pnpm lint` | Runs the linter to ensure code quality and style consistency. |

---

## 🛠️ EAS Automation (EAS CLI)

All EAS scripts are prefixed with `dotenv --`. This ensures that environment variables (like your `EXPO_TOKEN`) are loaded from your local `.env` file before executing the command.

### 🔐 Account & Setup
| Command | Description |
| :--- | :--- |
| `pnpm whoami` | Checks the currently logged-in EAS user using the token in `.env`. |
| `pnpm login` | Interactively log in to your Expo account. |
| `pnpm init` | Initializes a new EAS project and links it to your app. |
| `pnpm build:config` | Configures EAS Build for all platforms (generates `eas.json`). |
| `pnpm eas <cmd>` | A "master" script that allows you to run any EAS command with `.env` variables loaded. Example: `pnpm eas secret:list`. |

### 📦 Building (EAS Build)
These scripts trigger cloud builds on Expo's infrastructure.

| Profile | Android Command | iOS Command |
| :--- | :--- | :--- |
| **Development** | `pnpm build:dev:a` | `pnpm build:dev:i` |
| **Preview** | `pnpm build:prev:a` | `pnpm build:prev:i` |
| **Production** | `pnpm build:prod:a` | `pnpm build:prod:i` |

> [!TIP]
> - **Full Production Build**: Run `pnpm build:prod` to trigger builds for both Android and iOS simultaneously.
> - **Development**: Use these for local testing with the `expo-dev-client`.
> - **Preview**: Use these for beta testing or internal distribution.
> - **Production**: Use these for final App Store or Play Store submissions.

### 🔄 Updates (EAS Update)
| Command | Description |
| :--- | :--- |
| `pnpm up` | Publishes an "Over-the-Air" (OTA) update to your designated update branch. This allows you to fix bugs without requiring a full store re-submission. |

---

## 💡 Important Configuration

### `.env` File
The project relies on a `.env` file in the root directory for secure token management.
```ini
EXPO_TOKEN="your_token_here"
```
Do **NOT** commit this file to version control. It is used by the `dotenv --` prefix in the scripts to authenticate with EAS services.

<!-- "29aac23a-0ed2-4d1c-ac59-6d7a92513cfc" -->
