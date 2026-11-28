import { PermissionsAndroid, Platform } from 'react-native';

export interface PermissionStatusResult {
  granted: boolean;
  canAskAgain: boolean;
}

export class PermissionService {
  /**
   * Request media/audio read permissions for Android.
   * Handles Android 13 (API 33+) READ_MEDIA_AUDIO and legacy READ_EXTERNAL_STORAGE.
   */
  public static async requestAudioPermission(): Promise<boolean> {
    if (Platform.OS === 'android') {
      try {
        const apiLevel = Platform.Version as number;

        if (apiLevel >= 33) {
          const granted = await PermissionsAndroid.request(
            'android.permission.READ_MEDIA_AUDIO' as any,
            {
              title: 'BETRO Audio Permission',
              message: 'BETRO needs access to your audio files to play your local music offline.',
              buttonPositive: 'Grant Access',
              buttonNegative: 'Cancel',
            }
          );
          // Request notification permission on Android 13+ so media controls appear in shade
          await PermissionsAndroid.request(
            'android.permission.POST_NOTIFICATIONS' as any
          ).catch(() => {});
          return granted === PermissionsAndroid.RESULTS.GRANTED;
        } else {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
            {
              title: 'BETRO Storage Permission',
              message: 'BETRO needs access to your device storage to scan and play your music library.',
              buttonPositive: 'Grant Access',
              buttonNegative: 'Cancel',
            }
          );
          return granted === PermissionsAndroid.RESULTS.GRANTED;
        }
      } catch (err) {
        console.warn('Failed to request Android audio permission:', err);
        return false;
      }
    }

    // On iOS, media library permissions are triggered natively by MPMediaQuery
    return true;
  }

  public static async checkAudioPermission(): Promise<boolean> {
    if (Platform.OS === 'android') {
      try {
        const apiLevel = Platform.Version as number;
        if (apiLevel >= 33) {
          return await PermissionsAndroid.check('android.permission.READ_MEDIA_AUDIO' as any);
        } else {
          return await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE);
        }
      } catch (err) {
        return false;
      }
    }
    return true;
  }
}

