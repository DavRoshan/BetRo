import TrackPlayer, { Event } from 'react-native-track-player';

/**
 * Headless background playback service required by react-native-track-player.
 * Handles lock-screen, notification controls, bluetooth headsets, and audio interruptions.
 */
module.exports = async function () {
  TrackPlayer.addEventListener(Event.RemotePlay, () => TrackPlayer.play());
  TrackPlayer.addEventListener(Event.RemotePause, () => TrackPlayer.pause());
  TrackPlayer.addEventListener(Event.RemoteNext, () => TrackPlayer.skipToNext());
  TrackPlayer.addEventListener(Event.RemotePrevious, () => TrackPlayer.skipToPrevious());
  TrackPlayer.addEventListener(Event.RemoteSeek, (event) => TrackPlayer.seekTo(event.position));
  TrackPlayer.addEventListener(Event.RemoteStop, () => TrackPlayer.stop());

  // Handle headphone unplugged / bluetooth disconnected
  TrackPlayer.addEventListener(Event.RemoteDuck, async (event) => {
    if (event.paused) {
      // Audio focus lost or headphones unplugged
      await TrackPlayer.pause();
    } else if (event.ducking) {
      // Lower volume temporarily for phone notification or navigation voice
      await TrackPlayer.setVolume(0.2);
    } else {
      // Restore volume
      await TrackPlayer.setVolume(1.0);
    }
  });
};

