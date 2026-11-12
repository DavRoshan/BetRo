import { Platform } from 'react-native';
import DocumentPicker, { types } from 'react-native-document-picker';
import RNFS from 'react-native-fs';
import { Song } from '../../types';
import databaseService from '../../database/databaseService';

export class FileImporterService {
  /**
   * Import audio files from Files app / Storage into BETRO sandbox
   */
  public static async importAudioFiles(): Promise<Song[]> {
    try {
      const results = await DocumentPicker.pick({
        allowMultiSelection: true,
        type: [types.audio],
        copyTo: 'cachesDirectory',
      });

      if (!results || results.length === 0) {return [];}

      const targetDir = `${RNFS.DocumentDirectoryPath}/ImportedMusic`;
      const dirExists = await RNFS.exists(targetDir);
      if (!dirExists) {
        await RNFS.mkdir(targetDir);
      }

      const importedSongs: Song[] = [];

      for (const file of results) {
        const sourceUri = file.fileCopyUri || file.uri;
        const filename = file.name || `audio_${Date.now()}`;
        const destinationPath = `${targetDir}/${filename}`;

        // Copy file to persistent app sandbox
        await RNFS.copyFile(sourceUri, destinationPath);

        const stat = await RNFS.stat(destinationPath);
        const nameWithoutExt = filename.replace(/\.[^/.]+$/, '');

        const newSong: Song = {
          id: `imp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          title: nameWithoutExt,
          artist: 'Imported Artist',
          album: 'Imported Music',
          duration: 180, // Approximate fallback, updated on playback
          durationMs: 180000,
          uri: Platform.OS === 'android' ? `file://${destinationPath}` : destinationPath,
          filePath: destinationPath,
          folderPath: targetDir,
          folderName: 'Imported Music',
          size: stat.size,
          dateAdded: Date.now(),
          mimeType: file.type || 'audio/mpeg',
          isFavorite: false,
        };

        importedSongs.push(newSong);
      }

      if (importedSongs.length > 0) {
        await databaseService.saveSongs(importedSongs);
      }

      return importedSongs;
    } catch (err: any) {
      if (DocumentPicker.isCancel(err)) {
        return [];
      }
      console.warn('File import error:', err);
      return [];
    }
  }
}

