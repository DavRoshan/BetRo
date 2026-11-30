import TrackPlayer, {
  AppKilledPlaybackBehavior,
  Capability,
  RepeatMode as TrackPlayerRepeatMode,
} from 'react-native-track-player';
import { Song, RepeatMode } from '../../types';
import databaseService from '../../database/databaseService';

const DEFAULT_ARTWORK = require('../../../Appicon.png');

class AudioService {
  private isPlayerReady = false;
  private currentQueue: Song[] = [];
  private originalQueue: Song[] = [];
  private currentSongIndex = 0;
  private isShuffled = false;
  private repeatMode: RepeatMode = 'off';
  private sleepTimerTimeoutId: any = null;
  private sleepTimerIntervalId: any = null;

  public isReady(): boolean {
    return this.isPlayerReady;
  }

  public async setup(): Promise<boolean> {
    if (this.isPlayerReady) {return true;}

    try {
      await TrackPlayer.setupPlayer({
        autoHandleInterruptions: true,
      });

      await TrackPlayer.updateOptions({
        color: 0xFA243C,
        progressUpdateEventInterval: 1,
        android: {
          appKilledPlaybackBehavior: AppKilledPlaybackBehavior.StopPlaybackAndRemoveNotification,
        },
        capabilities: [
          Capability.Play,
          Capability.Pause,
          Capability.SkipToNext,
          Capability.SkipToPrevious,
          Capability.SeekTo,
          Capability.Stop,
        ],
        compactCapabilities: [
          Capability.SkipToPrevious,
          Capability.Play,
          Capability.Pause,
          Capability.SkipToNext,
        ],
        notificationCapabilities: [
          Capability.Play,
          Capability.Pause,
          Capability.SkipToNext,
          Capability.SkipToPrevious,
          Capability.SeekTo,
          Capability.Stop,
        ],
      });

      this.isPlayerReady = true;
      return true;
    } catch (e) {
      console.warn('TrackPlayer setup warning (or already initialized):', e);
      this.isPlayerReady = true;
      return true;
    }
  }

  public async playSong(song: Song, queue: Song[] = []): Promise<void> {
    await this.setup();

    const fullQueue = queue.length > 0 ? queue : [song];
    this.originalQueue = [...fullQueue];
    this.currentQueue = this.isShuffled ? this.shuffleArray([...fullQueue], song) : [...fullQueue];
    this.currentSongIndex = this.currentQueue.findIndex(s => s.id === song.id);
    if (this.currentSongIndex < 0) {this.currentSongIndex = 0;}

    const tracks = this.currentQueue.map(s => ({
      id: s.id,
      url: s.uri || s.filePath,
      title: s.title,
      artist: s.artist,
      album: s.album,
      artwork: s.artworkUri || DEFAULT_ARTWORK,
      duration: s.duration,
    }));

    await TrackPlayer.reset();
    await TrackPlayer.add(tracks);
    await TrackPlayer.skip(this.currentSongIndex);
    await TrackPlayer.play();

    // Record history
    await databaseService.recordPlay(song.id);

    // Save playback state
    await this.saveCurrentState();
  }

  public async play(): Promise<void> {
    await TrackPlayer.play();
  }

  public async pause(): Promise<void> {
    await TrackPlayer.pause();
    await this.saveCurrentState();
  }

  public async skipToNext(): Promise<void> {
    if (this.currentQueue.length === 0) {return;}

    if (this.currentSongIndex < this.currentQueue.length - 1) {
      this.currentSongIndex += 1;
      await TrackPlayer.skip(this.currentSongIndex);
      await TrackPlayer.play();
      const current = this.currentQueue[this.currentSongIndex];
      await databaseService.recordPlay(current.id);
      await this.saveCurrentState();
    } else if (this.repeatMode === 'all') {
      this.currentSongIndex = 0;
      await TrackPlayer.skip(0);
      await TrackPlayer.play();
      const current = this.currentQueue[0];
      await databaseService.recordPlay(current.id);
      await this.saveCurrentState();
    }
  }

  public async skipToPrevious(): Promise<void> {
    if (this.currentQueue.length === 0) {return;}

    const progress = await TrackPlayer.getProgress();
    if (progress.position > 3) {
      // If played for more than 3s, restart current song
      await TrackPlayer.seekTo(0);
      return;
    }

    if (this.currentSongIndex > 0) {
      this.currentSongIndex -= 1;
      await TrackPlayer.skip(this.currentSongIndex);
      await TrackPlayer.play();
      const current = this.currentQueue[this.currentSongIndex];
      await databaseService.recordPlay(current.id);
      await this.saveCurrentState();
    } else {
      await TrackPlayer.seekTo(0);
    }
  }

  public async seekTo(positionInSeconds: number): Promise<void> {
    await TrackPlayer.seekTo(positionInSeconds);
  }

  public async toggleShuffle(): Promise<boolean> {
    return this.setShuffleEnabled(!this.isShuffled);
  }

  public async setShuffleEnabled(enabled: boolean): Promise<boolean> {
    this.isShuffled = enabled;
    const currentSong = this.currentQueue[this.currentSongIndex];

    if (this.isShuffled) {
      this.currentQueue = this.shuffleArray([...this.originalQueue], currentSong);
    } else {
      this.currentQueue = [...this.originalQueue];
    }

    this.currentSongIndex = this.currentQueue.findIndex(s => s.id === currentSong?.id);
    if (this.currentSongIndex < 0) {this.currentSongIndex = 0;}

    return this.isShuffled;
  }

  public syncActiveTrackIndex(index: number): Song | null {
    if (index >= 0 && index < this.currentQueue.length) {
      this.currentSongIndex = index;
      return this.currentQueue[index];
    }
    return null;
  }

  public async setRepeatMode(mode: RepeatMode): Promise<void> {
    this.repeatMode = mode;
    if (mode === 'one') {
      await TrackPlayer.setRepeatMode(TrackPlayerRepeatMode.Track);
    } else if (mode === 'all') {
      await TrackPlayer.setRepeatMode(TrackPlayerRepeatMode.Queue);
    } else {
      await TrackPlayer.setRepeatMode(TrackPlayerRepeatMode.Off);
    }
  }

  public async addToQueue(song: Song): Promise<void> {
    this.currentQueue.push(song);
    this.originalQueue.push(song);
    await TrackPlayer.add({
      id: song.id,
      url: song.uri || song.filePath,
      title: song.title,
      artist: song.artist,
      album: song.album,
      artwork: song.artworkUri || DEFAULT_ARTWORK,
      duration: song.duration,
    });
  }

  public async playNext(song: Song): Promise<void> {
    const insertIndex = this.currentSongIndex + 1;
    this.currentQueue.splice(insertIndex, 0, song);
    this.originalQueue.splice(insertIndex, 0, song);
    await TrackPlayer.add(
      {
        id: song.id,
        url: song.uri || song.filePath,
        title: song.title,
        artist: song.artist,
        album: song.album,
        artwork: song.artworkUri || DEFAULT_ARTWORK,
        duration: song.duration,
      },
      insertIndex
    );
  }

  public async removeFromQueue(index: number): Promise<void> {
    if (index === this.currentSongIndex) {return;} // Cannot remove currently playing track
    this.currentQueue.splice(index, 1);
    await TrackPlayer.remove(index);
    if (index < this.currentSongIndex) {
      this.currentSongIndex -= 1;
    }
  }

  public async moveInQueue(fromIndex: number, toIndex: number): Promise<void> {
    if (
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= this.currentQueue.length ||
      toIndex >= this.currentQueue.length ||
      fromIndex === toIndex
    ) {
      return;
    }
    const [moved] = this.currentQueue.splice(fromIndex, 1);
    this.currentQueue.splice(toIndex, 0, moved);
    if (this.currentSongIndex === fromIndex) {
      this.currentSongIndex = toIndex;
    } else if (fromIndex < this.currentSongIndex && toIndex >= this.currentSongIndex) {
      this.currentSongIndex -= 1;
    } else if (fromIndex > this.currentSongIndex && toIndex <= this.currentSongIndex) {
      this.currentSongIndex += 1;
    }
    try {
      await TrackPlayer.move(fromIndex, toIndex);
    } catch (_e) {}
  }

  public async clearUpcomingQueue(): Promise<void> {
    const current = this.getCurrentSong();
    this.currentQueue = current ? [current] : [];
    this.originalQueue = current ? [current] : [];
    this.currentSongIndex = 0;
    try {
      await TrackPlayer.removeUpcomingTracks();
    } catch (_e) {}
  }

  public async setVolume(volume: number): Promise<void> {
    const clamped = Math.max(0, Math.min(1, volume));
    try {
      await TrackPlayer.setVolume(clamped);
    } catch (_e) {}
  }

  public async getVolume(): Promise<number> {
    try {
      return await TrackPlayer.getVolume();
    } catch (_e) {
      return 1;
    }
  }

  public getCurrentSong(): Song | null {
    if (this.currentQueue.length === 0) {return null;}
    return this.currentQueue[this.currentSongIndex] || null;
  }

  public getQueue(): Song[] {
    return this.currentQueue;
  }

  // --- SLEEP TIMER ---

  public startSleepTimer(
    minutes: number,
    onTick?: (remainingSeconds: number) => void,
    onComplete?: () => void
  ): void {
    this.clearSleepTimer();

    let totalSeconds = minutes * 60;
    if (onTick) {onTick(totalSeconds);}

    this.sleepTimerIntervalId = setInterval(() => {
      totalSeconds -= 1;
      if (onTick) {onTick(totalSeconds);}

      if (totalSeconds <= 0) {
        this.clearSleepTimer();
        this.pause();
        if (onComplete) {onComplete();}
      }
    }, 1000);
  }

  public clearSleepTimer(): void {
    if (this.sleepTimerIntervalId) {
      clearInterval(this.sleepTimerIntervalId);
      this.sleepTimerIntervalId = null;
    }
    if (this.sleepTimerTimeoutId) {
      clearTimeout(this.sleepTimerTimeoutId);
      this.sleepTimerTimeoutId = null;
    }
  }

  private shuffleArray(array: Song[], pinnedFirst?: Song): Song[] {
    const result = array.filter(s => s.id !== pinnedFirst?.id);
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    if (pinnedFirst) {
      result.unshift(pinnedFirst);
    }
    return result;
  }

  private async saveCurrentState(): Promise<void> {
    const song = this.getCurrentSong();
    if (!song) {return;}

    try {
      const progress = await TrackPlayer.getProgress();
      await databaseService.savePlaybackState({
        songId: song.id,
        positionMs: Math.round(progress.position * 1000),
        queueIds: this.currentQueue.map(s => s.id),
        currentIndex: this.currentSongIndex,
        shuffle: this.isShuffled,
        repeatMode: this.repeatMode,
        updatedAt: Date.now(),
      });
    } catch (_e) {}
  }
}

export const audioService = new AudioService();
export default audioService;

