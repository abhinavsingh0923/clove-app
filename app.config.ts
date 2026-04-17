import { ExpoConfig, ConfigContext } from 'expo/config';

// 1. Define your environments 
const IS_DEV = process.env.APP_ENV === 'development';
const IS_PREVIEW = process.env.APP_ENV === 'preview';
const APP_NAME: string = 'Clove';

// 2. Dynamically change the app name based on the environment
const getAppName = () => {
  if (IS_DEV) return APP_NAME + ' (Dev)';
  if (IS_PREVIEW) return APP_NAME + ' (Preview)';
  return APP_NAME; // Production
};

// 3. Keep bundle identifiers distinct
const getAppIdentifier = () => {
  const base = 'com.yourcompany.app';
  if (IS_DEV) return `${base}.dev`;
  if (IS_PREVIEW) return `${base}.preview`;
  return base;
};

// 4. Handle Android Emulator API routing dynamically
const getApiUrl = () => {
  if (IS_DEV) {
    return process.env.PLATFORM === 'android' 
      ? 'http://10.0.2.2:8000/api' 
      : 'http://localhost:8000/api';
  }
  return 'https://api.yourdomain.com/api'; 
};

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: getAppName(),
  slug: "app",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/images/icon.png",
  scheme: "clove",
  userInterfaceStyle: "automatic",
  backgroundColor: "#020617",
  newArchEnabled: true,
  ios: {
    supportsTablet: true,
    bundleIdentifier: getAppIdentifier(),
    infoPlist: {
      NSCameraUsageDescription: "This app needs access to your camera so you can take and upload profile pictures.",
      NSPhotoLibraryUsageDescription: "This app needs access to your photo library to let you upload existing pictures to your profile."
    }
  },
  android: {
    package: getAppIdentifier(),
    permissions: [
      "CAMERA",
    ],
    adaptiveIcon: {
      backgroundColor: "#020617",
      foregroundImage: "./assets/images/android-icon-foreground.png",
      backgroundImage: "./assets/images/android-icon-background.png",
      monochromeImage: "./assets/images/android-icon-monochrome.png"
    },
    edgeToEdgeEnabled: true,
    predictiveBackGestureEnabled: false
  },
  web: {
    output: "static",
    favicon: "./assets/images/favicon.png"
  },
  plugins: [
    "expo-router",
    [
      "expo-splash-screen",
      {
        image: "./assets/images/splash-icon.png",
        imageWidth: 200,
        resizeMode: "contain",
        backgroundColor: "#020617",
        dark: {
          backgroundColor: "#020617"
        }
      }
    ],
    [
      "expo-camera",
      {
        "cameraPermission": "Allow this app to access your camera to take photos."
      }
    ],
    [
      "expo-image-picker",
      {
        "photosPermission": "Allow this app to access your photos to upload profile pictures."
      }
    ]
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true
  },
  extra: {
    router: {},
    apiUrl: getApiUrl(), 
    eas: {
      projectId: "29aac23a-0ed2-4d1c-ac59-6d7a92513cfc"
    }
  }
});