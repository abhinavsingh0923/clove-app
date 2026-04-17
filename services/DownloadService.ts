import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system/legacy';
import { Alert, Platform } from 'react-native';

/**
 * Service to handle downloading images and saving them to the system gallery.
 */
export const DownloadService = {
  /**
   * Request necessary permissions for media library access.
   */
  async requestPermissions() {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        "Permission Required",
        "We need access to your gallery to save photos. Please enable it in settings."
      );
      return false;
    }
    return true;
  },

  /**
   * Download a single image and save to gallery.
   */
  async savePhoto(url: string) {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) return false;

      // 1. Download to temporary cache
      // Strip query parameters and anchors from the URL
      const cleanUrl = url.split(/[?#]/)[0];
      let filename = cleanUrl.split('/').pop() || `clove_${Date.now()}.jpg`;
      
      // Ensure we have an extension
      if (!filename.includes('.')) {
        filename += '.jpg';
      }
      
      const fileUri = FileSystem.cacheDirectory + filename;
      
      const downloadResumable = FileSystem.createDownloadResumable(url, fileUri);
      const result = await downloadResumable.downloadAsync();

      if (result && result.uri) {
        // 2. Save to Media Library
        await MediaLibrary.saveToLibraryAsync(result.uri);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Download Error:", error);
      return false;
    }
  },

  /**
   * Save multiple photos.
   * Returns successful count.
   */
  async saveMultiplePhotos(urls: string[], onProgress?: (count: number) => void) {
    const hasPermission = await this.requestPermissions();
    if (!hasPermission) return 0;

    let successCount = 0;
    for (const url of urls) {
      const success = await this.savePhoto(url);
      if (success) {
        successCount++;
        onProgress?.(successCount);
      }
    }
    return successCount;
  }
};
