import React, {useMemo} from 'react';
import {View, TouchableOpacity, StyleSheet, Image} from 'react-native';
import {FontAwesome, FontAwesome5} from '@expo/vector-icons';
import Text from './Text';
import {useData, useTheme} from '../hooks';
import {useSelector} from 'react-redux';
import {useNavigation} from '@react-navigation/native';

interface CustomHeaderProps {
  owner?: string;
  title?: string;
  onPress?: () => void;
  onPressIcon?: () => void;
}

const CustomHeader = ({owner, title, onPress, onPressIcon}: CustomHeaderProps) => {
  const {colors, assets} = useTheme();
  const {isDark} = useData();
  const navigation = useNavigation();
  const buttonColor = colors.primary?.toString() || '#1E3A8A';

  const screenWidth = useSelector((state: any) => state.languageReducer.dimension);
  const user = useSelector((state: any) => state.authReducer.user);

  const handleMicrophonePress = () => {
    (navigation as any).navigate('AudioRecorder');
  };

  const avatarSource = useMemo(() => {
    if (user?.avatar_url && String(user.avatar_url).startsWith('http')) {
      return {uri: user.avatar_url};
    }
    return null;
  }, [user?.avatar_url]);

  return (
    <View style={[styles.headerContainer, {width: screenWidth?.width ? screenWidth.width - 40 : '100%'}]}>
      {owner === 'home' ? (
        <TouchableOpacity style={styles.logoTouchable} onPress={onPress}>
          <Image
            source={require('../assets/images/Logo_Oxygene.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.headerTouchable} onPress={onPress}>
          <Text h4 color={colors.text}>{title}</Text>
        </TouchableOpacity>
      )}

      {owner !== 'home' ? (
        <TouchableOpacity onPress={onPressIcon}>
          <FontAwesome name="edit" size={24} color={colors.text} />
        </TouchableOpacity>
      ) : (
        <View style={styles.rightIcons}>
          <TouchableOpacity
            onPress={handleMicrophonePress}
            style={[
              styles.micButton,
              {
                backgroundColor: buttonColor,
                borderColor: buttonColor,
              },
            ]}>
            <FontAwesome name="microphone" size={20} color={colors.white} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => (navigation as any).navigate('Settings')}
            style={[
              styles.micButton,
              {
                backgroundColor: 'transparent',
                borderColor: 'rgba(127,127,127,0.2)',
              },
            ]}>
            <FontAwesome5 name="cog" size={18} color={colors.text} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onPressIcon}
            activeOpacity={0.84}
            style={styles.profileButton}>
            {avatarSource ? (
              <Image
                source={avatarSource}
                style={styles.avatarImage}
                resizeMode="cover"
              />
            ) : (
              <FontAwesome name="user-circle" size={32} color={colors.text} />
            )}
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTouchable: {
    padding: 10,
  },
  logoTouchable: {
    padding: 8,
    flex: 1,
  },
  logo: {
    height: 40,
    width: 150,
  },
  rightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  micButton: {
    borderRadius: 18,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  profileButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
});

export default CustomHeader;
