import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Device from "expo-device";
import * as Network from "expo-network";
import { Platform } from "react-native";
import { inviteApi } from "./apiService";
import { USE_MOCK_DATA } from "../constants/Api";

const HAS_LAUNCHED_KEY = "has_launched_before";
const PENDING_LINK_KEY = "pending_deep_link_section";
const PENDING_INVITE_KEY = "pending_invite_token";
const PENDING_GUEST_KEY = "pending_guest_token";

export const DeepLinkService = {
  /**
   * Checks if this is the first launch. If so, attempts to match
   * a deferred deep link from the backend.
   */
  checkDeferredLink: async () => {
    if (USE_MOCK_DATA) {
      console.log("[DeepLink] Mock mode active: Skipping deferred link check.");
      return null;
    }

    try {
      const hasLaunched = await AsyncStorage.getItem(HAS_LAUNCHED_KEY);
      
      if (!hasLaunched) {
        console.log("[DeepLink] First launch detected. Checking for matches...");
        
        const ipAddress = await Network.getIpAddressAsync();
        const osFamily = Device.osName; // 'iOS' or 'Android'

        if (!ipAddress || !osFamily) return null;

        const response = await inviteApi.matchQR({
          clientIp: ipAddress,
          osFamily: osFamily,
        });

        // Mark as launched so we don't repeat this
        await AsyncStorage.setItem(HAS_LAUNCHED_KEY, "true");

        if (response.data.match && response.data.sectionId) {
          console.log("[DeepLink] Match found!", response.data.sectionId);
          await AsyncStorage.setItem(PENDING_LINK_KEY, response.data.sectionId);
          return response.data.sectionId;
        }
      }
    } catch (error) {
      console.error("[DeepLink] Link check failed:", error);
    }
  },

  /**
   * Checks for a deferred invitation token match.
   */
  checkDeferredInvite: async () => {
    if (USE_MOCK_DATA) return null;

    try {
      // We check for invites regardless of first launch for robustness,
      // as the user might click multiple invites before installing.
      const ipAddress = await Network.getIpAddressAsync();
      const osFamily = Platform.OS === 'ios' ? 'iOS' : 'Android';

      if (!ipAddress || !osFamily) return null;

      const response = await inviteApi.matchInvite({
        clientIp: ipAddress,
        osFamily: osFamily,
      });

      if (response.data.match && response.data.token) {
        if (response.data.is_guest) {
          console.log("[DeepLink] Guest match found!", response.data.token);
          await AsyncStorage.setItem(PENDING_GUEST_KEY, response.data.token);
        } else {
          console.log("[DeepLink] Uploader match found!", response.data.token);
          await AsyncStorage.setItem(PENDING_INVITE_KEY, response.data.token);
        }
        return response.data.token;
      }
    } catch (error) {
      console.error("[DeepLink] Invite match check failed:", error);
    }
    return null;
  },

  getPendingInvite: async () => {
    return await AsyncStorage.getItem(PENDING_INVITE_KEY);
  },

  saveUploaderToken: async (token: string) => {
    await AsyncStorage.setItem(PENDING_INVITE_KEY, token);
  },

  clearPendingInvite: async () => {
    await AsyncStorage.removeItem(PENDING_INVITE_KEY);
  },

  getPendingGuestInvite: async () => {
    return await AsyncStorage.getItem(PENDING_GUEST_KEY);
  },

  saveGuestToken: async (token: string) => {
    await AsyncStorage.setItem(PENDING_GUEST_KEY, token);
  },

  clearPendingGuestInvite: async () => {
    await AsyncStorage.removeItem(PENDING_GUEST_KEY);
  },

  getPendingLink: async () => {
    return await AsyncStorage.getItem(PENDING_LINK_KEY);
  },

  clearPendingLink: async () => {
    await AsyncStorage.removeItem(PENDING_LINK_KEY);
  }
};
