import React, {useRef, useEffect, useState, useMemo} from 'react';
import {View, StyleSheet, TouchableOpacity, Pressable} from 'react-native';
import {Block, Image, Text} from '.';
import {useNavigation} from '@react-navigation/native';
import axios from 'axios';
import cheerio from 'cheerio';
import {FontAwesome} from '@expo/vector-icons';
import LottieView from 'lottie-react-native';
import {Audio} from 'expo-av';
import WebView from 'react-native-webview';
import {ActivityIndicator} from '@ant-design/react-native';
import {useTheme} from '../hooks';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AppCard from './AppCard';

const EmissionHolderChild = ({object}) => {
  const {colors} = useTheme();
  const navigation = useNavigation<any>();
  const [animated, setAnimated] = useState(false);
  const webViewRef = useRef<any>(null);
  const [play, setPlay] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uri, setUri] = useState('');
  const [animationFinished, setAnimationFinished] = useState(false);
  const animationRefs = useRef<any>(null);

  const extractVideoID = useMemo(
    () => (url) => {
      const decodedUrl = decodeURIComponent(url);
      const regex = /href=.*\/videos\/(\d+)/;
      const match = decodedUrl.match(regex);
      return match ? match[1] : null;
    },
    [],
  );

  const fetchNewsAudio = useMemo(
    () => async (url) => {
      try {
        setLoading(true);
        const response = await axios.get(url);
        const html = response.data;
        const $ = cheerio.load(html);
        const iframeSrc = $('iframe').attr('src');
        const extractedString = extractVideoID(iframeSrc);
        const newUri = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
          `https://www.facebook.com/facebook/videos/${extractedString}/`,
        )}&show_text=0&width=560&autoplay=true&fullscreen=true&allowfullscreen=false`;
        setUri(newUri);
      } catch (error) {
        setLoading(false);
        console.log('Error fetching news:', error);
      }
    },
    [extractVideoID],
  );

  const startAnimation = useMemo(
    () => async (index) => {
      await setAnimationFinished(false);
      try {
        const jsonValue = await AsyncStorage.getItem('likedEmissions');
        let titles = jsonValue ? JSON.parse(jsonValue) : [];
        if (!titles?.includes(object.item.title)) {
          titles.push(object.item.title);
          await AsyncStorage.setItem('likedEmissions', JSON.stringify(titles));
        }
        const soundObject = new Audio.Sound();
        await soundObject.loadAsync(require('../assets/audio/Heart.mp3'));
        await soundObject.setVolumeAsync(0.1);
        await soundObject.playAsync();
        setAnimated(true);
        animationRefs.current.play();
      } catch (error) {
        console.error('Failed to load sound', error);
      }
    },
    [object.item.title],
  );

  const injectAutoplayScriptHome = useMemo(
    () => `
    (function() {
      var video = document.querySelector('video');
      if (video) {
        video.play();
        video.controls = false;
        video.muted = false;
        video.addEventListener('ended', function() {
          window.ReactNativeWebView.postMessage('videoFinished');
        });
        window.pauseVideo = function() { video.pause(); };
        window.playVideo = function() { video.play(); };
        window.skipVideoForward = function() { video.currentTime += 5; };
        window.skipVideoBackward = function() { video.currentTime -= 5; };
      }
    })();
  `,
    [],
  );

  useEffect(() => {
    if (webViewRef.current && uri) {
      webViewRef.current.injectJavaScript('playVideo();');
      setLoading(false);
    } else if (webViewRef.current) {
      webViewRef.current.injectJavaScript('pauseVideo();');
    }
  }, [uri]);

  const handlePlay = () => {
    setPlay(true);
    if (!uri) {
      fetchNewsAudio(object.item.postLink);
    } else {
      webViewRef.current.injectJavaScript('playVideo();');
    }
  };

  const handlePause = () => {
    webViewRef.current.injectJavaScript('pauseVideo();');
    setPlay(false);
  };

  return (
    <Block>
      {uri && (
        <WebView
          ref={webViewRef}
          injectedJavaScript={injectAutoplayScriptHome}
          mediaPlaybackRequiresUserAction={false}
          source={{uri}}
          height={0}
          width={0}
        />
      )}
      <Block style={styles.cardWrap}>
        <AppCard
          radius={22}
          style={styles.outer}
          contentStyle={[
            styles.inlineContainer,
            {
              backgroundColor: colors.card,
              borderColor: colors.light,
              shadowColor: colors.shadow,
            },
          ]}>
          <TouchableOpacity
            activeOpacity={0.9}
            style={styles.rowPressable}
            onPress={() =>
              navigation.navigate('EmissionDetails', {
                postLink: object.item.postLink,
                categorie: 'Home',
              })
            }>
            <View style={styles.coverWrap}>
              <Image
                style={styles.smallImage}
                source={{
                  uri:
                    object.item.imageUrl ||
                    'https://www.radiooxygene.tn/wp-content/uploads/2024/04/Logo_Oxygene.png',
                }}
              />
              {loading ? (
                <View style={[styles.playOverlay, {backgroundColor: colors.card}]}>
                  <ActivityIndicator size={'small'} color={colors.primary} />
                </View>
              ) : (
                <TouchableOpacity
                  style={[styles.playOverlay, {backgroundColor: colors.primary}]}
                  onPress={play ? handlePause : handlePlay}
                  activeOpacity={0.86}>
                  <FontAwesome
                    name={play ? 'pause' : 'play'}
                    color={colors.white}
                    size={14}
                    style={!play && styles.playIconOffset}
                  />
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.episodeContent}>
              <Text semibold size={11} color={colors.secondary}>
                Episode
              </Text>
              <Text color={colors.text} style={styles.title} bold numberOfLines={2}>
                {object.item.title}
              </Text>
              <View style={styles.waveRow}>
                {[18, 26, 14, 30, 22, 16, 28].map((height, index) => (
                  <View
                    key={`wave-${object.index}-${index}`}
                    style={[
                      styles.waveBar,
                      {
                        height,
                        backgroundColor:
                          play && index < 4 ? colors.primary : colors.light,
                      },
                    ]}
                  />
                ))}
              </View>
            </View>

            <View style={styles.animationContainer}>
              {!animationFinished && (
                <LottieView
                  ref={(el) => {
                    animationRefs.current = el;
                  }}
                  source={require('../assets/videos/Hearts.json')}
                  autoPlay={false}
                  loop={false}
                  onAnimationFinish={() => setAnimationFinished(true)}
                  style={styles.animationStyle}
                />
              )}
              <Pressable onPress={() => startAnimation(object.index)}>
                <FontAwesome
                  name={object.item.liked || animated ? 'heart' : 'heart-o'}
                  size={23}
                  color={colors.primary}
                />
              </Pressable>
            </View>
          </TouchableOpacity>
        </AppCard>
      </Block>
    </Block>
  );
};

const styles = StyleSheet.create({
  cardWrap: {
    width: '100%',
  },
  outer: {
    marginBottom: 10,
  },
  inlineContainer: {
    padding: 10,
    borderWidth: 1,
  },
  rowPressable: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  coverWrap: {
    width: 76,
    height: 76,
    borderRadius: 20,
    overflow: 'hidden',
  },
  smallImage: {
    width: 76,
    height: 76,
    borderRadius: 20,
  },
  playOverlay: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIconOffset: {
    marginLeft: 2,
  },
  episodeContent: {
    flex: 1,
    minWidth: 0,
    marginLeft: 12,
  },
  title: {
    fontSize: 14,
    lineHeight: 19,
    marginTop: 2,
  },
  waveRow: {
    height: 32,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  waveBar: {
    width: 4,
    borderRadius: 3,
    marginRight: 4,
  },
  animationContainer: {
    position: 'relative',
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  animationStyle: {
    position: 'absolute',
    left: -54,
    top: -54,
    width: 148,
    height: 148,
  },
});

export default EmissionHolderChild;
