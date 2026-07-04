import React, {useEffect, useRef, useState} from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  View,
  ScrollView,
} from 'react-native';
import {Audio} from 'expo-av';
import * as FileSystem from 'expo-file-system';
import LottieView from 'lottie-react-native';
import {Block, Text} from '@/components';
import Toast from 'react-native-easy-toast';
import {useTranslation, useTheme} from '@/hooks';
import {FontAwesome} from '@expo/vector-icons';
import {useNavigation} from '@react-navigation/native';
import api from '@/redux/services/api';
import AuthGuardRecordingModal from '@/components/recording/AuthGuardRecordingModal';

import * as DocumentPicker from 'expo-document-picker';

import {useSelector} from 'react-redux';
import {useSafeAreaInsets} from 'react-native-safe-area-context';


export default function AudioRecorder() {
  const [recording, setRecording] = useState(null);
  const [recordingURI, setRecordingURI] = useState(null);
  const [uploaded, setUploaded] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [play, setPlay] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [uploadPercent, setUploadPercent] = useState(0);
  const [uploadFilesStarted, setUploadFilesStarted] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const [recordingDuration, setRecordingDuration] = useState(0);
  const [isChecked, setIsChecked] = useState(true);
  const toastRefSuccess = useRef(null);
  const toastRefError = useRef(null);
  const [audioPlayer, setAudioPlayer] = useState(() => new Audio.Sound());
  const [started, setIsStarted] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const navigation = useNavigation();
  const auth = useSelector((state) => state.authReducer);
  const translation = useTranslation();
  const t = translation?.t ?? (() => '');
  const {colors} = useTheme();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (isRecording) {
        // Stop the recording before navigating away
        stopRecording();
        e.preventDefault(); // Prevent navigation until stop recording is done
      }
    });

    return unsubscribe;
  }, [navigation, isRecording, stopRecording]);
  // Start recording
  const startRecording = async () => {
    if (!auth?.token) {
      setShowAuthModal(true);
      return;
    }
    try {
      setPlay(false);
      setUploaded(false);
      setUploadStatus(null);
      const permission = await Audio.requestPermissionsAsync();
      if (permission.status !== 'granted') {
        alert('Please grant permission to access microphone');
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const {recording} = await Audio.Recording.createAsync(
        Audio.RECORDING_OPTIONS_PRESET_HIGH_QUALITY,
        updateRecordingStatus,
      );
      setRecording(recording);
      setIsRecording(true);
    } catch (err) {
      console.error('Failed to start recording', err);
    }
  };

  // Update recording duration
  const updateRecordingStatus = (status) => {
    if (status.isRecording) {
      setRecordingDuration(status.durationMillis);
    }
  };

  // Stop recording
  const stopRecording = async () => {
    try {
      setIsRecording(false);
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecordingURI(uri);
    } catch (error) {
      console.log('Error :', error);
    }
  };

  const cancelRecording = async () => {
    try {
      if (isRecording) {
        await stopRecording();
      }
      if (audioPlayer) {
        await audioPlayer.stopAsync();
      }
      setRecording(null);
      setRecordingURI(null);
      setRecordingDuration(0);
      setUploadStatus(null);
      setUploaded(false);
      setPlay(false);
      setIsStarted(false);
    } catch (error) {
      console.log('Error cancelling:', error);
    }
  };

  // Format duration in minutes and seconds
  const formatDuration = (millis) => {
    const seconds = Math.floor(millis / 1000);
    const minutes = Math.floor(seconds / 60);
    return `${minutes}:${seconds % 60 < 10 ? '0' : ''}${seconds % 60}`;
  };

  // Play, pause, and stop control for audio
  const playAudio = async (uri) => {
    try {
      // Unload previous audio if any, before creating a new one
      if (audioPlayer) {
        await audioPlayer.unloadAsync();
      }
      const decodedUri = decodeURIComponent(uri);
      console.log(decodedUri);
      await audioPlayer.loadAsync({uri: uri});
      await audioPlayer.playAsync();

      // Create and play the new audio instance
      audioPlayer.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish || status.isPlaying === false) {
          // Perform cleanup actions here
          setIsStarted(false);
        }
      });
      // Update state
      setIsStarted(true);
      setPlay(true);
      setIsPaused(false);
    } catch (error) {
      console.error('Error playing audio:', error);
    }
  };

  const pauseAudio = async () => {
    if (audioPlayer && play && !isPaused) {
      await audioPlayer.pauseAsync();
      setIsPaused(true);
      setPlay(false);
    } else if (audioPlayer && isPaused) {
      await audioPlayer.playAsync();

      setIsPaused(false);
      setPlay(true);
    }
  };
  const uploadFiles = async () => {
    if (!auth?.token) {
      setShowAuthModal(true);
      return;
    }
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'video/mp4'],
        copyToCacheDirectory: true,
      });

      if (result.canceled || !result.assets[0]) return;
      setUploadFilesStarted(true);

      const {
        uri: fileUri,
        mimeType: fileType,
        name: fileName,
      } = result.assets[0];

      setUploadStatus(t('recording.Uploading'));

      const formData = new FormData();
      formData.append('file', {
        uri: fileUri,
        name: fileName || `file_${Date.now()}.mp3`,
        type: fileType || 'audio/mpeg',
      } as any);

      await api.post('/api/records/upload', formData, {
        timeout: 0, // disable the default 15s timeout for large uploads
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percent = Math.min(Math.round((progressEvent.loaded / progressEvent.total) * 100), 100);
            setUploadPercent(percent);
          }
        },
      });

      setUploadStatus(t('recording.success'));
      showToastSuccess(t('recording.uploadSuccess'));
      setUploadFilesStarted(false);

    } catch (error: any) {
      console.error('Error during upload:', error);
      if (error.response?.status === 401) {
        showToastError(t('recording.loginRequired') || 'Veuillez vous connecter pour envoyer un message');
      } else {
        showToastError(t('recording.uploadError'));
      }
      setUploadStatus(t('recording.failed'));
      setUploadFilesStarted(false);
    }
  };

  // Upload the recording to API
  const uploadRecording = async () => {
    if (!recordingURI) return;
    setUploadStatus(t('recording.Uploading'));

    try {
      const formData = new FormData();
      formData.append('file', {
        uri: recordingURI,
        name: `recording_${Date.now()}.3gp`,
        type: 'audio/3gpp',
      } as any);

      await api.post('/api/records/recording', formData, {
        timeout: 0, // disable the default 15s timeout for large uploads
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percent = Math.min(Math.round((progressEvent.loaded / progressEvent.total) * 100), 100);
            setUploadPercent(percent);
          }
        },
      });

      setUploaded(true);
      setUploadStatus(t('recording.success'));
      showToastSuccess(t('recording.uploadSuccess'));

    } catch (error: any) {
      setUploaded(false);
      console.error('Error during upload:', error);
      
      if (error.response?.status === 401) {
        showToastError(t('recording.loginRequired') || 'Veuillez vous connecter pour envoyer un message');
      } else {
        showToastError(t('common.error'));
      }
      setUploadStatus(t('recording.failed'));
    }
  };

  const showToastError = (message) => {
    toastRefError.current.show(message, 5); // Or DURATION.SHORT
  };

  const showToastSuccess = (message) => {
    toastRefSuccess.current.show(message, 10); // Or DURATION.SHORT
  };

  const getUploadStatusColor = (status) => {
    switch (status) {
      case t('recording.Uploading'):
        return '#00FFFF'; // You can use any color for the "Uploading..." status
      case t('recording.success'):
        return 'lime'; // Success color
      case t('recording.success'):
        return 'red'; // Error color
      default:
        return 'black'; // Default color if status is unknown
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.light, paddingTop: Math.max(insets.top, 12) }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
          <FontAwesome name="angle-left" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text bold size={18} color={colors.text}>{t('recording.title') || 'Message Vocal'}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <AuthGuardRecordingModal visible={showAuthModal} onClose={() => setShowAuthModal(false)} />
        <Toast
          ref={toastRefError}
          style={{backgroundColor: '#DC143C'}}
          position="top"
          fadeInDuration={250}
          fadeOutDuration={5000}
          textStyle={{color: 'white', textAlign: 'center'}}
        />
        <Toast
          ref={toastRefSuccess}
          style={{backgroundColor: '#32CD32'}}
          position="top"
          fadeInDuration={250}
          fadeOutDuration={10000}
          textStyle={{color: 'white', textAlign: 'center'}}
        />

        {/* Top Info */}
        <Text center bold size={11} color={colors.secondary} style={{ letterSpacing: 1.5 }}>
          {t('recording.studio_live') || 'STUDIO LIVE'}
        </Text>
        <Text center bold style={[styles.timerText, { color: colors.text }]}>
          {formatDuration(recordingDuration)}
        </Text>

        {/* Waveform Card */}
        <View style={[styles.waveformCard, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
          <LottieView
            source={require('@/assets/videos/Audio.json')}
            style={styles.waveformLottie}
            autoPlay={isRecording || play}
            speed={isRecording || play ? 1 : 0}
          />
        </View>

        <Text center italic size={13} color={colors.secondary} marginTop={16}>
          {t('recording.parlez_clairement') || 'Parlez clairement vers votre micro...'}
        </Text>

        {/* Controls Row */}
        <View style={styles.controlsRow}>
          {/* Cancel */}
          <View style={styles.controlItem}>
            <TouchableOpacity onPress={cancelRecording} activeOpacity={0.7} style={[styles.sideBtn, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
              <FontAwesome name="trash-o" size={20} color={colors.secondary} />
            </TouchableOpacity>
            <Text size={12} semibold color={colors.secondary} marginTop={8}>{t('common.cancel') || 'Annuler'}</Text>
          </View>

          {/* Record / Stop / Play */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              if (isRecording) {
                stopRecording();
              } else if (!recordingURI) {
                startRecording();
              } else {
                !started || isPaused ? playAudio(recordingURI) : pauseAudio();
              }
            }}
            style={[styles.mainActionBtn, { backgroundColor: colors.primary, shadowColor: colors.primary }]}>
            {isRecording ? (
              <View style={styles.stopIcon} />
            ) : recordingURI ? (
              <FontAwesome name={play ? "pause" : "play"} size={28} color="#FFFFFF" style={{ marginLeft: play ? 0 : 4 }} />
            ) : (
              <View style={styles.recordCircle} />
            )}
          </TouchableOpacity>

          {/* Terminer */}
          <View style={styles.controlItem}>
            <TouchableOpacity onPress={uploadRecording} activeOpacity={0.7} style={[styles.sideBtn, { backgroundColor: colors.card, shadowColor: colors.shadow }]} disabled={uploaded || !recordingURI}>
              <FontAwesome name="check" size={20} color={uploaded ? "#32CD32" : colors.secondary} />
            </TouchableOpacity>
            <Text size={12} semibold color={uploaded ? "#32CD32" : colors.secondary} marginTop={8}>{t('common.finish') || 'Terminer'}</Text>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.dividerRow}>
          <View style={[styles.dividerLine, { backgroundColor: colors.light }]} />
          <Text semibold size={12} color={colors.secondary} marginHorizontal={16}>{t('common.or') || 'ou'}</Text>
          <View style={[styles.dividerLine, { backgroundColor: colors.light }]} />
        </View>

        {/* Upload Box */}
        <TouchableOpacity onPress={uploadFiles} activeOpacity={0.7} style={[styles.uploadBox, { borderColor: colors.light, backgroundColor: colors.card }]}>
          {uploadFilesStarted ? (
            <ActivityIndicator color={colors.secondary} style={{ marginRight: 12 }} />
          ) : (
            <FontAwesome name="upload" size={16} color={colors.text} style={{ marginRight: 12 }} />
          )}
          <Text semibold size={14} color={colors.text}>
            {uploadFilesStarted ? `${t('recording.Uploading') || 'Téléchargement...'} ${uploadPercent}%` : t('recording.upload_file') || 'Télécharger un fichier audio (.mp3, .m4a)'}
          </Text>
        </TouchableOpacity>

        {/* Checkbox */}
        <TouchableOpacity onPress={() => setIsChecked(!isChecked)} activeOpacity={0.8} style={[styles.checkboxContainer, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
          <View style={[styles.checkbox, { borderColor: colors.light, backgroundColor: colors.background }, isChecked && { backgroundColor: colors.primary, borderColor: colors.primary, borderWidth: 0 }]}>
            {isChecked && <FontAwesome name="check" size={10} color="#FFFFFF" />}
          </View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text bold size={14} color={colors.text}>{t('recording.diffusion_auth') || 'Autorisation de diffusion'}</Text>
            <Text size={12} color={colors.secondary} marginTop={6} style={{ lineHeight: 18 }}>
              {t('recording.diffusion_desc') || 'En cochant cette case, j\'accepte que mon message vocal puisse être diffusé sur les ondes de Radio Oxygène FM.'}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footerRow}>
          <FontAwesome name="rss" size={12} color={colors.primary} />
          <Text semibold size={10} color={colors.secondary} marginLeft={8} style={{ letterSpacing: 0.5 }}>
            {t('recording.direct_regie') || 'VOTRE MESSAGE SERA ENVOYÉ EN RÉGIE DIRECTE'}
          </Text>
        </View>


      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: {
    marginRight: 16,
    paddingRight: 8,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 100,
  },
  timerText: {
    fontSize: 64,
    marginTop: 4,
    letterSpacing: -1,
  },
  waveformCard: {
    borderRadius: 24,
    padding: 24,
    marginTop: 24,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
    height: 140,
    justifyContent: 'center',
    alignItems: 'center',
  },
  waveformLottie: {
    width: '100%',
    height: 100,
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 36,
    paddingHorizontal: 16,
  },
  controlItem: {
    alignItems: 'center',
    width: 64,
  },
  sideBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainActionBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopIcon: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  recordCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 32,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  uploadBox: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 16,
    paddingVertical: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxContainer: {
    flexDirection: 'row',
    marginTop: 32,
    padding: 20,
    borderRadius: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 6,
    elevation: 1,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 32,
  },
});
