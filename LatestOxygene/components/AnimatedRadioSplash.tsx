import React, {useEffect, useMemo, useRef} from 'react';
import {
  Animated,
  Easing,
  Image,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';

type AnimatedRadioSplashProps = {
  duration?: number;
  onFinish: () => void;
};

const RADIO_LOGO = require('../assets/icons/Logo_Oxygene.png');

const AnimatedRadioSplash = ({
  duration = 2500,
  onFinish,
}: AnimatedRadioSplashProps) => {
  const bgOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.88)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const radioX = useRef(new Animated.Value(-70)).current;
  const oxygeneX = useRef(new Animated.Value(70)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const fmPulse = useRef(new Animated.Value(0.85)).current;
  const rippleScale = useRef(new Animated.Value(0.9)).current;
  const rippleOpacity = useRef(new Animated.Value(0.35)).current;
  const waveTranslate = useRef(new Animated.Value(0)).current;
  const waveOpacity = useRef(new Animated.Value(0)).current;

  const waveformBars = useMemo(
    () =>
      Array.from({length: 36}, (_, index) => {
        const seed = 8 + Math.abs(Math.sin(index * 0.58)) * 16;
        return Math.round(seed);
      }),
    [],
  );

  useEffect(() => {
    const waveLoop = Animated.loop(
      Animated.timing(waveTranslate, {
        toValue: -132,
        duration: 1300,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );

    const rippleLoop = Animated.loop(
      Animated.parallel([
        Animated.timing(rippleScale, {
          toValue: 1.35,
          duration: 1600,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(rippleOpacity, {
          toValue: 0.08,
          duration: 1600,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );

    waveLoop.start();
    rippleLoop.start();

    Animated.sequence([
      Animated.timing(bgOpacity, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 360,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          speed: 10,
          bounciness: 6,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(radioX, {
          toValue: 0,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(oxygeneX, {
          toValue: 0,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(waveOpacity, {
          toValue: 1,
          duration: 380,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(fmPulse, {
          toValue: 1.08,
          duration: 380,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(fmPulse, {
          toValue: 0.9,
          duration: 380,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    ).start();

    const timer = setTimeout(onFinish, duration);

    return () => {
      clearTimeout(timer);
      waveLoop.stop();
      rippleLoop.stop();
    };
  }, [
    bgOpacity,
    duration,
    fmPulse,
    logoOpacity,
    logoScale,
    onFinish,
    oxygeneX,
    radioX,
    rippleOpacity,
    rippleScale,
    textOpacity,
    waveOpacity,
    waveTranslate,
  ]);

  return (
    <Animated.View style={[styles.root, {opacity: bgOpacity}]}> 
      <LinearGradient
        colors={['#081431', '#102A67', '#1E3A8A']}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.centerWrap}>
        <Animated.View
          style={[
            styles.ripple,
            {
              opacity: rippleOpacity,
              transform: [{scale: rippleScale}],
            },
          ]}
        />

        <Animated.View
          style={[
            styles.logoCard,
            {
              opacity: logoOpacity,
              transform: [{scale: logoScale}],
            },
          ]}>
          <Image source={RADIO_LOGO} style={styles.logo} resizeMode="contain" />
        </Animated.View>

        <Animated.View style={[styles.titleRow, {opacity: textOpacity}]}>
          <Animated.Text
            style={[
              styles.title,
              styles.glowText,
              {transform: [{translateX: radioX}]},
            ]}>
            RADIO
          </Animated.Text>
          <Animated.Text
            style={[
              styles.title,
              styles.glowText,
              {transform: [{translateX: oxygeneX}]},
            ]}>
            OXYGENE
          </Animated.Text>
          <Animated.Text style={[styles.fm, {transform: [{scale: fmPulse}]}]}>
            FM
          </Animated.Text>
        </Animated.View>

        <Text style={styles.subtitle}>TUNISIE</Text>

        <Animated.View style={[styles.waveMask, {opacity: waveOpacity}]}> 
          <Animated.View style={{transform: [{translateX: waveTranslate}]}}>
            <View style={styles.waveRow}>
              {waveformBars.concat(waveformBars).map((barHeight, index) => (
                <View
                  key={`wave-${index}`}
                  style={[
                    styles.waveBar,
                    {
                      height: barHeight,
                      backgroundColor: index % 5 === 0 ? '#EF1C1C' : '#FFFFFF',
                    },
                  ]}
                />
              ))}
            </View>
          </Animated.View>
        </Animated.View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  centerWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  ripple: {
    position: 'absolute',
    width: 230,
    height: 230,
    borderRadius: 115,
    borderWidth: 1,
    borderColor: '#60A5FA',
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  logoCard: {
    width: 170,
    height: 170,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    shadowColor: '#EF1C1C',
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 12,
  },
  logo: {
    width: 128,
    height: 128,
  },
  titleRow: {
    marginTop: 26,
    flexDirection: 'row',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    justifyContent: 'center',
    rowGap: 4,
    columnGap: 10,
  },
  title: {
    fontSize: 30,
    lineHeight: 34,
    fontFamily: 'OpenSans-ExtraBold',
    color: '#FFFFFF',
    letterSpacing: 1.7,
  },
  glowText: {
    textShadowColor: 'rgba(96,165,250,0.45)',
    textShadowOffset: {width: 0, height: 0},
    textShadowRadius: 12,
  },
  fm: {
    fontSize: 30,
    lineHeight: 34,
    fontFamily: 'OpenSans-ExtraBold',
    color: '#EF1C1C',
    letterSpacing: 2.5,
    textShadowColor: 'rgba(239,28,28,0.55)',
    textShadowOffset: {width: 0, height: 0},
    textShadowRadius: 14,
    marginLeft: 4,
  },
  subtitle: {
    marginTop: 10,
    fontSize: 13,
    letterSpacing: 5,
    color: 'rgba(255,255,255,0.78)',
    fontFamily: 'OpenSans-SemiBold',
  },
  waveMask: {
    width: 260,
    height: 34,
    marginTop: 16,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  waveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
  },
  waveBar: {
    width: 3,
    borderRadius: 2,
    opacity: 0.95,
  },
});

export default AnimatedRadioSplash;
