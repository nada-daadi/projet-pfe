import {Audio} from 'expo-av';

class SoundManager {
  static instance = null;
  soundObject = null;
  onPlaybackStatusUpdate = null;

  static getInstance() {
    if (this.instance === null) {
      this.instance = new SoundManager();
    }
    return this.instance;
  }

  async initialize() {
    if (!this.soundObject) {
      this.soundObject = new Audio.Sound();

      // Set audio mode
      await Audio.setAudioModeAsync({
        staysActiveInBackground: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: true,
      });

      // Add an event listener for playback status updates
      this.soundObject.setOnPlaybackStatusUpdate(
        this.handlePlaybackStatusUpdate,
      );
    }
  }

  async loadSound(url) {
    try {
      await this.soundObject.loadAsync({uri: url});
      await this.soundObject.setVolume(0.6);
    } catch (error) {
      console.log('Error loading sound:', error);
    }
  }

  async playSound() {
    try {
      await this.soundObject.playAsync();
    } catch (error) {
      console.log('Error playing sound:', error);
    }
  }

  async stopSound() {
    try {
      await this.soundObject.stopAsync();
    } catch (error) {
      console.log('Error stopping sound:', error);
    }
  }

  async unloadSound() {
    try {
      await this.soundObject.unloadAsync();
    } catch (error) {
      console.log('Error unloading sound:', error);
    }
  }

  setOnPlaybackStatusUpdate(callback) {
    this.onPlaybackStatusUpdate = callback;
  }

  handlePlaybackStatusUpdate = (status) => {
    if (this.onPlaybackStatusUpdate) {
      this.onPlaybackStatusUpdate(status);
    }
  };
}

export default SoundManager;
