import React, {useMemo, useRef, useState} from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {LinearGradient} from 'expo-linear-gradient';
import {BlurView} from 'expo-blur';
import * as Haptics from 'expo-haptics';
import {useTheme} from '../hooks';
import Text from './Text';

type ActionIcon =
  | 'document-text-outline'
  | 'language-outline'
  | 'volume-high-outline';

interface FabAction {
  key: 'summarize' | 'translate' | 'readAloud';
  label: string;
  icon: ActionIcon;
  offsetX: number;
  offsetY: number;
  onPress: () => void;
}

interface IntelligentNewsFabProps {
  bottom?: number;
  right?: number;
  onSummarize: () => void;
  onTranslate: () => void;
  onReadAloud: () => void;
}

const IntelligentNewsFab: React.FC<IntelligentNewsFabProps> = ({
  bottom = 164,
  right = 18,
  onSummarize,
  onTranslate,
  onReadAloud,
}) => {
  const {colors} = useTheme();
  const [open, setOpen] = useState(false);
  const openAnim = useRef(new Animated.Value(0)).current;
  const itemAnims = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;

  const actions = useMemo<FabAction[]>(
    () => [
      {
        key: 'summarize',
        label: 'Summarize',
        icon: 'document-text-outline',
        offsetX: -2,
        offsetY: -78,
        onPress: onSummarize,
      },
      {
        key: 'translate',
        label: 'Translate',
        icon: 'language-outline',
        offsetX: -18,
        offsetY: -146,
        onPress: onTranslate,
      },
      {
        key: 'readAloud',
        label: 'Read Aloud',
        icon: 'volume-high-outline',
        offsetX: -6,
        offsetY: -214,
        onPress: onReadAloud,
      },
    ],
    [onSummarize, onTranslate, onReadAloud],
  );

  const openMenu = () => {
    setOpen(true);
    Haptics.selectionAsync();

    Animated.parallel([
      Animated.timing(openAnim, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.stagger(
        55,
        itemAnims.map((anim) =>
          Animated.spring(anim, {
            toValue: 1,
            useNativeDriver: true,
            tension: 120,
            friction: 8,
          }),
        ),
      ),
    ]).start();
  };

  const closeMenu = () => {
    Animated.parallel([
      Animated.timing(openAnim, {
        toValue: 0,
        duration: 210,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
      ...itemAnims
        .slice()
        .reverse()
        .map((anim) =>
          Animated.timing(anim, {
            toValue: 0,
            duration: 150,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ),
    ]).start(({finished}) => {
      if (finished) setOpen(false);
    });
  };

  const toggleMenu = () => {
    if (open) {
      closeMenu();
      return;
    }
    openMenu();
  };

  const handleActionPress = (action: FabAction) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    closeMenu();
    setTimeout(() => action.onPress(), 130);
  };

  const rotation = openAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '28deg'],
  });

  const mainScale = openAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.03],
  });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {open && (
        <TouchableWithoutFeedback onPress={closeMenu}>
          <View style={styles.overlay} />
        </TouchableWithoutFeedback>
      )}

      <View style={[styles.container, {bottom, right}]} pointerEvents="box-none">
        {actions.map((action, index) => {
          const anim = itemAnims[index];

          const translateX = anim.interpolate({
            inputRange: [0, 1],
            outputRange: [0, action.offsetX],
          });

          const translateY = anim.interpolate({
            inputRange: [0, 1],
            outputRange: [0, action.offsetY],
          });

          return (
            <Animated.View
              key={action.key}
              pointerEvents={open ? 'auto' : 'none'}
              style={[
                styles.actionWrap,
                {
                  opacity: anim,
                  transform: [{translateX}, {translateY}, {scale: anim}],
                },
              ]}>
              <Animated.View style={[styles.labelWrap, {opacity: anim}]}> 
                <BlurView intensity={26} tint="light" style={styles.labelBlur}>
                  <Text semibold size={12} color={colors.text}>
                    {action.label}
                  </Text>
                </BlurView>
              </Animated.View>

              <TouchableOpacity
                activeOpacity={0.86}
                onPress={() => handleActionPress(action)}
                style={styles.touchTarget}>
                <LinearGradient
                  colors={['#6FD6FF', '#2B87FF']}
                  start={{x: 0, y: 0}}
                  end={{x: 1, y: 1}}
                  style={[styles.actionBtn, {borderColor: 'rgba(255,255,255,0.35)'}]}>
                  <Ionicons name={action.icon} size={20} color="#FFFFFF" />
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          );
        })}

        <TouchableOpacity activeOpacity={0.9} onPress={toggleMenu}>
          <Animated.View style={{transform: [{rotate: rotation}, {scale: mainScale}]}}>
            <LinearGradient
              colors={['#A5F6FF', '#57B8FF', '#2C77FF']}
              start={{x: 0.1, y: 0.1}}
              end={{x: 1, y: 1}}
              style={styles.mainBtn}>
              <BlurView intensity={18} tint="light" style={styles.mainBlur}>
                <Ionicons name="sparkles" size={22} color="#FFFFFF" />
              </BlurView>
            </LinearGradient>
          </Animated.View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.08)',
  },
  container: {
    position: 'absolute',
    alignItems: 'flex-end',
  },
  actionWrap: {
    position: 'absolute',
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
  },
  touchTarget: {
    borderRadius: 28,
  },
  actionBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    shadowColor: '#1E4DA7',
    shadowOffset: {width: 0, height: 10},
    shadowOpacity: 0.22,
    shadowRadius: 14,
    elevation: 9,
  },
  mainBtn: {
    width: 62,
    height: 62,
    borderRadius: 31,
    overflow: 'hidden',
    shadowColor: '#2460CF',
    shadowOffset: {width: 0, height: 12},
    shadowOpacity: 0.26,
    shadowRadius: 16,
    elevation: 12,
  },
  mainBlur: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 31,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.32)',
  },
  labelWrap: {
    marginRight: 10,
    borderRadius: 12,
    overflow: 'hidden',
  },
  labelBlur: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
    backgroundColor: 'rgba(255,255,255,0.55)',
  },
});

export default IntelligentNewsFab;