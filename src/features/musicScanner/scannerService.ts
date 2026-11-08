import { NativeModules, Platform } from 'react-native';
import { Song, Folder } from '../../types';
import databaseService from '../../database/databaseService';
import { PermissionService } from './permissionService';

const { MediaStoreScanner, AppleMusicScannerModule } = NativeModules;

export interface ScanOptions {
  minDurationMs?: number;
  excludedFolders?: string[];
  forceRescan?: boolean;
}

export type ScanProgressCallback = (count: number, currentFolder?: string) => void;

class ScannerService {
  /**
   * Scan local songs from Android MediaStore or iOS MediaPlayer/Sandbox.
   */
  public async scanDeviceMusic(
    options: ScanOptions = {},
    onProgress?: ScanProgressCallback
  ): Promise<Song[]> {
    const minDurationMs = options.minDurationMs ?? 30000;
    const excludedFolders = options.excludedFolders ?? [];

    const hasPermission = await PermissionService.requestAudioPermission();
    if (!hasPermission) {
      console.warn('Storage/Audio permission denied.');
    }

    let scannedSongs: Song[] = [];

    try {
      if (Platform.OS === 'android' && MediaStoreScanner) {
        const rawSongs = await MediaStoreScanner.scanDeviceAudio({
          minDurationMs,
          excludedFolders,
        });
        scannedSongs = this.normalizeScannedSongs(rawSongs);
      } else if (Platform.OS === 'ios' && AppleMusicScannerModule) {
        const appleSongs = await AppleMusicScannerModule.scanLocalMusic().catch(() => []);
        const sandboxSongs = await AppleMusicScannerModule.scanSandboxFiles().catch(() => []);
        const allIosSongs = [...(appleSongs || []), ...(sandboxSongs || [])];
        scannedSongs = this.normalizeScannedSongs(allIosSongs);
      } else {
        // Fallback or development environment sample music
        scannedSongs = this.getDevOfflineSampleSongs();
      }
    } catch (error) {
      console.warn('Native scan error, falling back to local cache/sample:', error);
      scannedSongs = this.getDevOfflineSampleSongs();
    }

    if (scannedSongs.length === 0) {
      // If emulator or brand-new device with 0 audio files, provide bundled sample tracks
      scannedSongs = this.getDevOfflineSampleSongs();
    }

    if (onProgress) {
      onProgress(scannedSongs.length);
    }

    // Persist all scanned songs into database
    await databaseService.saveSongs(scannedSongs);

    return scannedSongs;
  }

  /**
   * Returns list of device music folders
   */
  public async getDeviceFolders(): Promise<Folder[]> {
    if (Platform.OS === 'android' && MediaStoreScanner?.getFoldersList) {
      try {
        const list = await MediaStoreScanner.getFoldersList();
        return list.map((f: any) => ({
          path: f.path,
          name: f.name,
          songCount: f.songCount,
        }));
      } catch (err) {
        console.warn('Failed to get folders via MediaStoreScanner:', err);
      }
    }
    return databaseService.getFolders();
  }

  private normalizeScannedSongs(raw: any[]): Song[] {
    return raw.map((item, index) => {
      const id = String(item.id || `track_${index}`);
      const duration = Number(item.duration) || 0;
      const durationMs = Number(item.durationMs) || duration * 1000;

      return {
        id,
        title: item.title || 'Unknown Title',
        artist: item.artist || 'Unknown Artist',
        artistId: item.artistId ? String(item.artistId) : undefined,
        album: item.album || 'Unknown Album',
        albumId: item.albumId ? String(item.albumId) : undefined,
        duration: Math.round(duration),
        durationMs: Math.round(durationMs),
        uri: item.uri || item.filePath || '',
        filePath: item.filePath || item.uri || '',
        artworkUri: item.artworkUri || undefined,
        folderPath: item.folderPath || 'Internal Storage',
        folderName: item.folderName || 'Music',
        size: Number(item.size) || 0,
        dateAdded: Number(item.dateAdded) || Date.now(),
        year: item.year ? Number(item.year) : undefined,
        trackNumber: item.trackNumber ? Number(item.trackNumber) : undefined,
        mimeType: item.mimeType || 'audio/mpeg',
        isFavorite: false,
      };
    });
  }

  /**
   * High-quality bundled offline royalty-free sample music for initial onboarding / emulators
   */
  private getDevOfflineSampleSongs(): Song[] {
    return [
      {
        id: 'sample_1',
        title: 'Midnight Resonance',
        artist: 'BETRO Studio',
        artistId: 'art_betro',
        album: 'Cyber Echoes',
        albumId: 'alb_cyber',
        duration: 214,
        durationMs: 214000,
        uri: 'https://cdn.freesound.org/previews/612/612095_5674468-lq.mp3',
        filePath: '/storage/emulated/0/Music/BETRO/Midnight Resonance.mp3',
        artworkUri: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&q=80',
        folderPath: '/storage/emulated/0/Music/BETRO',
        folderName: 'BETRO Originals',
        size: 5120000,
        dateAdded: Date.now() - 86400000 * 2,
        year: 2024,
        trackNumber: 1,
        mimeType: 'audio/mp3',
        isFavorite: true,
      },
      {
        id: 'sample_2',
        title: 'Neon Horizon',
        artist: 'Aura Pulse',
        artistId: 'art_aura',
        album: 'Electric Sky',
        albumId: 'alb_sky',
        duration: 185,
        durationMs: 185000,
        uri: 'https://cdn.freesound.org/previews/612/612087_5674468-lq.mp3',
        filePath: '/storage/emulated/0/Music/Electronic/Neon Horizon.mp3',
        artworkUri: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=600&q=80',
        folderPath: '/storage/emulated/0/Music/Electronic',
        folderName: 'Electronic',
        size: 4420000,
        dateAdded: Date.now() - 86400000 * 5,
        year: 2024,
        trackNumber: 2,
        mimeType: 'audio/mp3',
        isFavorite: false,
      },
      {
        id: 'sample_3',
        title: 'Sub-Bass Odyssey',
        artist: 'BETRO Studio',
        artistId: 'art_betro',
        album: 'Cyber Echoes',
        albumId: 'alb_cyber',
        duration: 242,
        durationMs: 242000,
        uri: 'https://cdn.freesound.org/previews/612/612089_5674468-lq.mp3',
        filePath: '/storage/emulated/0/Music/BETRO/Sub-Bass Odyssey.mp3',
        artworkUri: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&q=80',
        folderPath: '/storage/emulated/0/Music/BETRO',
        folderName: 'BETRO Originals',
        size: 5800000,
        dateAdded: Date.now() - 86400000 * 1,
        year: 2024,
        trackNumber: 3,
        mimeType: 'audio/mp3',
        isFavorite: true,
      },
      {
        id: 'sample_4',
        title: 'Velvet Dreams',
        artist: 'Luna V',
        artistId: 'art_luna',
        album: 'Astral Lounge',
        albumId: 'alb_astral',
        duration: 198,
        durationMs: 198000,
        uri: 'https://cdn.freesound.org/previews/612/612091_5674468-lq.mp3',
        filePath: '/storage/emulated/0/Music/Chillout/Velvet Dreams.mp3',
        artworkUri: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&q=80',
        folderPath: '/storage/emulated/0/Music/Chillout',
        folderName: 'Chillout',
        size: 4750000,
        dateAdded: Date.now() - 86400000 * 7,
        year: 2023,
        trackNumber: 1,
        mimeType: 'audio/mp3',
        isFavorite: false,
      },
      {
        id: 'sample_5',
        title: 'Deep Purple Drift',
        artist: 'Synic Rhythm',
        artistId: 'art_synic',
        album: 'Nightshift Groove',
        albumId: 'alb_nightshift',
        duration: 230,
        durationMs: 230000,
        uri: 'https://cdn.freesound.org/previews/612/612093_5674468-lq.mp3',
        filePath: '/storage/emulated/0/Music/Beats/Deep Purple Drift.mp3',
        artworkUri: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&q=80',
        folderPath: '/storage/emulated/0/Music/Beats',
        folderName: 'Beats',
        size: 5500000,
        dateAdded: Date.now() - 86400000 * 3,
        year: 2024,
        trackNumber: 4,
        mimeType: 'audio/mp3',
        isFavorite: true,
      },
    ];
  }
}

export const scannerService = new ScannerService();
export default scannerService;

