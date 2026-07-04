import React, {useState, useEffect} from 'react';
import {ActivityIndicator, StyleSheet, TouchableOpacity} from 'react-native';
import {Block} from '../components/';
import {FontAwesome5} from '@expo/vector-icons';
import {useDispatch, useSelector} from 'react-redux';
import * as liveActions from '../redux/actions/Language/index';
import {useTheme} from '../hooks';

export default function AudioPlayer() {
  const liveChecker = useSelector((state: any) => state.languageReducer);
  const dispatch = useDispatch();
  const {colors} = useTheme();

  const [playing, setPlaying] = useState(false);
  const [waiting1, setWaiting1] = useState(false);

  useEffect(() => {
    return () => {
      stopSound();
    };
  }, []);

  const playSound = async () => {
    try {
      if (playing === false) {
        await dispatch(liveActions.live(true));
      }
    } catch (error) {
      console.error('Error playing audio:', error);
    }
  };

  const stopSound = async () => {
    if (playing === true) {
      dispatch(liveActions.live(false));
    }
  };

  useEffect(() => {
    if (playing !== liveChecker.live) setPlaying(liveChecker.live);
    if (waiting1 !== liveChecker.liveLoading)
      setWaiting1(liveChecker.liveLoading);
  }, [liveChecker]);

  return (
    <Block style={styles.container}>
      <TouchableOpacity
        activeOpacity={0.8}
        style={[
          styles.button,
          {
            backgroundColor: String(colors.primary),
            shadowColor: String(colors.primary),
          },
        ]}
        onPress={playing === true ? stopSound : playSound}>
        {waiting1 === false ? (
          <FontAwesome5
            name={playing === true ? 'pause' : 'play'}
            size={28}
            color="#FFFFFF"
            style={playing === false ? {marginLeft: 4} : {}} // Centering optical illusion for play icon
          />
        ) : (
          <ActivityIndicator size="large" color="#FFFFFF" />
        )}
      </TouchableOpacity>
    </Block>
  );
}
const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32, // Increased from 20 to give more breathing room above the text
  },
  button: {
    width: 72,
    height: 72,
    borderRadius: 36, // Perfectly circular
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 8,
  },
});
