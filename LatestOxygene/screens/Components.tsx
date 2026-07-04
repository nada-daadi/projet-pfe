import React, {useEffect, useRef, useState} from 'react';
import {
  StyleSheet,
  View,
  StatusBar,
  Animated,
  TouchableOpacity,
} from 'react-native';
import {Video, ResizeMode} from 'expo-av';
import {Block, Image, SkeletonRect, SkeletonText, Text} from '../components/';
import AudioPlayer from '../components/AudioPlayer';
import axios from 'axios';
import {WebView} from 'react-native-webview';
import {useIsFocused} from '@react-navigation/native';
import {useSelector} from 'react-redux';
import TextTicker from 'react-native-text-ticker';
import moment from 'moment';
import {useTheme, useTranslation} from '../hooks';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {FontAwesome5, MaterialIcons} from '@expo/vector-icons';
import {LinearGradient} from 'expo-linear-gradient';

// ── Animated waveform bar ─────────────────────────────────────────────────────
const WaveBar = ({isPlaying, delay}: {isPlaying: boolean; delay: number}) => {
  const {colors} = useTheme();
  const anim = useRef(new Animated.Value(0.25)).current;

  useEffect(() => {
    if (isPlaying) {
      const animation = Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 1,
            duration: 350 + Math.random() * 300,
            useNativeDriver: true,
            delay,
          }),
          Animated.timing(anim, {
            toValue: 0.15,
            duration: 350 + Math.random() * 300,
            useNativeDriver: true,
          }),
        ]),
      );
      animation.start();
      return () => animation.stop();
    } else {
      Animated.timing(anim, {
        toValue: 0.25,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [isPlaying]);

  return (
    <Animated.View
      style={{
        width: 3,
        height: 30,
        borderRadius: 2,
        backgroundColor: String(colors.primary),
        marginHorizontal: 2,
        transform: [{scaleY: anim}],
      }}
    />
  );
};

// ── Main Component ────────────────────────────────────────────────────────────
const Components = () => {
  const video = useRef(null);
  const webViewRef = useRef(null);
  const isFocused = useIsFocused();
  const {colors} = useTheme();
  const {t} = useTranslation();
  const insets = useSafeAreaInsets();

  const [loading, setLoading] = useState(true);
  const [live, setLive] = useState(false);
  const [liveURL, setLiveURL] = useState('');

  const reduxObject = useSelector((state: any) => state.languageReducer);
  const liveState = useSelector((state: any) => state.languageReducer.live);
  const liveLoading = useSelector(
    (state: any) => state.languageReducer.liveLoading,
  );

  const dimensions = reduxObject.dimension;
  const titles = reduxObject.news
    .map((item: any) => '  ' + item.title)
    .join('             ');

  // ── Pulsing LIVE dot ──
  const pulseAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.3,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  // ── Fetch Facebook live ──
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    const url = 'https://graph.facebook.com/v19.0/318382658290059/live_videos';
    const params = {
      limit: 1,
      access_token:
        'EAA1I0xvXg2sBPW5E3YslG8LgYxkiuNqXJdecjlOhW8yyuZBKqMgnagpZAeQn95ZBzUr2ZCiWZAtzvgaKL2IxNBVTNM841K49WyHWfvpQbcxxEz6kZCZCLWKc3r37obZA9vFuyUZC3DDnEaZBZCqRJZByDCSGTMmd4SBGZCqQ0wgBHrLFw6JnYx7AUU8UpI2WHtXMJlgm5ZBP1M8xwWtbwYeMudMZA2z',
    };
    axios
      .get(url, {params})
      .then(response => {
        const videoData = response.data.data[0];
        if (videoData.status === 'LIVE') {
          const embedHtml = videoData.embed_html;
          const srcRegex = /src=["'](.*?)['"]/;
          const match = embedHtml.match(srcRegex);
          if (match) {
            const src = match[1];
            let lastIndex = src.lastIndexOf('F');
            let extractedString = src.substring(lastIndex + 1);
            const uri = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
              `https://www.facebook.com/facebook/videos/${extractedString}/`,
            )}&show_text=0&width=560&autoplay=false&fullscreen=true&allowfullscreen=true`;
            setLiveURL(uri);
            setLive(true);
          }
        } else {
          setLive(false);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const handleWebViewMessage = (event: any) => {
    if (event.nativeEvent.data === 'videoFinished') setLive(false);
  };

  const injectAutoplayScript = `
    (function() {
      var video = document.querySelector('video');
      if (video) {
        video.play();
        video.controls = false;
        setTimeout(function() { video.muted = false; }, 1000);
        video.addEventListener('ended', function() {
          window.ReactNativeWebView.postMessage('videoFinished');
        });
      }
    })();
  `;

  // ── Loading state ─────────────────────────────────────────────────────────
  if (loading) {
    return (
      <View style={[styles.container, {backgroundColor: '#111'}]}>
        <SkeletonRect width={'100%'} height={'55%'} borderRadius={0} />
        <View style={{paddingHorizontal: 20, paddingTop: 24, gap: 14}}>
          <SkeletonRect width={'40%'} height={30} borderRadius={8} />
          <SkeletonText lineCount={1} width={'70%'} height={14} />
          <SkeletonRect
            width={'100%'}
            height={76}
            borderRadius={20}
            style={{marginTop: 8}}
          />
          <SkeletonRect width={'100%'} height={36} borderRadius={10} />
        </View>
      </View>
    );
  }

  // ── Facebook Live WebView ─────────────────────────────────────────────────
  if (live) {
    return (
      <View style={[styles.container, {backgroundColor: '#000'}]}>
        <WebView
          ref={webViewRef}
          source={{uri: liveURL}}
          injectedJavaScript={injectAutoplayScript}
          style={dimensions?.rotated ? styles.webview1 : styles.webview}
          onMessage={handleWebViewMessage}
          mediaPlaybackRequiresUserAction={false}
          allowsFullscreenVideo={true}
        />
      </View>
    );
  }

  // ── Normal Radio UI ───────────────────────────────────────────────────────
  return (
    <View style={[styles.container, {backgroundColor: colors.background}]}>
      {/* 
        Match StatusBar with header background to ensure the phone's native clock
        and battery icons are legible over the solid header color.
      */}
      <StatusBar translucent backgroundColor="transparent" barStyle={colors.card === '#111111' || colors.card === '#000000' || colors.card === '#1a1a1a' ? "light-content" : "dark-content"} />

      {/* Standard Header (matches News & Broadcasts screens) */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.light,
            paddingTop: Math.max(insets.top, 10),
            zIndex: 10,
          },
        ]}>
        <Image source={require('../assets/images/Logo_Oxygene.png')} style={styles.logo} resizeMode="contain" />
        
        {/* Moved Live Badge into the header for a cleaner look */}
        <View style={styles.liveBadge}>
          <Animated.View style={[styles.liveDot, {opacity: pulseAnim}]} />
          <Text style={styles.liveBadgeText}>{t('live.enDirect')}</Text>
        </View>
      </View>

      {/* Main content */}
      <View
        style={[
          styles.content,
          {
            paddingTop: 20, // Reduced since topRow was removed
            paddingBottom: insets.bottom + 20,
          },
        ]}>

        {/* ── CENTER: Station identity */}
        <View style={styles.centerBlock}>
          <View style={[styles.iconCircle, {backgroundColor: colors.card, borderColor: colors.light}]}>
            <FontAwesome5
              name="broadcast-tower"
              size={42}
              color={String(colors.primary)}
            />
          </View>
          <Text style={[styles.stationName, {color: colors.text}]}>{t('live.radioOxygeneFM')}</Text>
          <Text style={[styles.stationSub, {color: colors.secondary}]}>{t('live.frequency')}</Text>
        </View>

        {/* ── WAVEFORM */}
        <View style={styles.waveRow}>
          {Array.from({length: 14}).map((_, i) => (
            <WaveBar key={i} isPlaying={liveState} delay={i * 70} />
          ))}
        </View>

        {/* ── PLAYER CARD */}
        <View style={[styles.playerCard, {backgroundColor: colors.card, borderColor: colors.light, shadowColor: '#000', shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3}]}>
          <AudioPlayer />
          <Text style={[styles.playerStatus, {color: colors.secondary}]}>
            {liveLoading
              ? t('live.connecting')
              : liveState
              ? t('live.playing')
              : t('live.stopped')}
          </Text>
        </View>

        {/* ── NEWS TICKER */}
        {isFocused && titles.length > 0 && (
          <View style={[styles.tickerWrapper, {backgroundColor: colors.card, borderColor: colors.light}]}>
            <View style={[styles.tickerBadge, {backgroundColor: colors.background, borderRightColor: colors.light}]}>
              <MaterialIcons
                name="rss-feed"
                size={12}
                color={String(colors.primary)}
              />
              <Text style={[styles.tickerBadgeText, {color: String(colors.primary)}]}>
                {t('live.actus')}
              </Text>
            </View>
            <View style={styles.tickerScroll}>
              <TextTicker
                style={[styles.tickerText, {color: colors.text}]}
                duration={80000}
                isRTL={true}
                loop
                repeatSpacer={10}
                marqueeDelay={1000}>
                {titles}
              </TextTicker>
            </View>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },

  // Content layout
  content: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },


  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderWidth: 1,
    borderLeftWidth: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  logo: {
    width: 128,
    height: 34,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(210,20,20,0.88)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 22,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    marginRight: 6,
  },
  liveBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  centerBlock: {
    alignItems: 'center',
    gap: 10,
  },
  iconCircle: {
    width: 118,
    height: 118,
    borderRadius: 59,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stationName: {
    color: '#FFFFFF',
    fontFamily: 'OpenSans-ExtraBold',
    fontSize: 27,
    textAlign: 'center',
    letterSpacing: 0.4,
    marginTop: 4,
  },
  stationSub: {
    color: 'rgba(255,255,255,0.6)',
    fontFamily: 'OpenSans-Regular',
    fontSize: 13,
    textAlign: 'center',
  },

  // Waveform
  waveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Player card
  playerCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 26,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    paddingTop: 4,
    paddingBottom: 16,
    alignItems: 'center',
  },
  playerStatus: {
    color: 'rgba(255,255,255,0.55)',
    fontFamily: 'OpenSans-Regular',
    fontSize: 12,
    textAlign: 'center',
    letterSpacing: 0.2,
  },

  // News ticker
  tickerWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    overflow: 'hidden',
    height: 36,
  },
  tickerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRightWidth: 1,
    borderRightColor: 'rgba(255,255,255,0.12)',
  },
  tickerBadgeText: {
    fontFamily: 'OpenSans-Bold',
    fontSize: 10,
    letterSpacing: 1.2,
  },
  tickerScroll: {
    flex: 1,
    paddingHorizontal: 10,
    justifyContent: 'center',
  },
  tickerText: {
    color: 'rgba(255,255,255,0.82)',
    fontFamily: 'OpenSans-SemiBold',
    fontSize: 13,
  },

  // WebView
  webview: {
    marginLeft: '-83%',
    marginTop: '10%',
    transform: [{rotate: '90deg'}],
    width: 680,
  },
  webview1: {
    marginLeft: '6%',
    marginTop: '-7.5%',
    width: 650,
  },
});

export default Components;
