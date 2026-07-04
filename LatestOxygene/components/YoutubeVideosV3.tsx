import React, {useRef, useState} from 'react';
import {View, StyleSheet, TouchableOpacity, ScrollView} from 'react-native';
import {Video, ResizeMode} from 'expo-av';
import Image from './Image';
import Text from './Text';
import Block from './Block';
import TruncatedText from './CutText';
import {useTheme} from '../hooks';
import {FontAwesome} from '@expo/vector-icons';
import {openURL} from 'expo-linking';

const VideoListV3 = (products) => {
  const {sizes} = useTheme();

  const [currentVideoId, setCurrentVideoId] = useState(null);
  const handleVideoPress = (videoId) => {
    setCurrentVideoId(videoId);
  };

  const VideoListItem = ({item, onVideoPress}) => {
    const videoRef = useRef(null);

    const [isFullscreen, setIsFullscreen] = useState(false);

    const handleReadyForDisplay = async () => {
      if (!isFullscreen && videoRef.current && currentVideoId === item.id) {
        await videoRef.current.presentFullscreenPlayer();
        setIsFullscreen(true);
      }
    };

    return (
      <View style={styles.listItem}>
        <Block>
          <Block flex={0} row align="center" marginBottom={15}>
            <Block
              flex={0}
              radius={6}
              align="center"
              justify="center"
              width={sizes.md}
              height={sizes.md}
              marginRight={sizes.s}>
              {item.website ? (
                <TouchableOpacity onPress={() => openURL(item.website)}>
                  <Image width={40} height={40} source={{uri: item.image}} />
                </TouchableOpacity>
              ) : (
                <Image width={40} height={40} source={{uri: item.image}} />
              )}
            </Block>

            <Block>
              {item.website ? (
                <TouchableOpacity onPress={() => openURL(item.website)}>
                  <Text semibold>{item.name}</Text>
                </TouchableOpacity>
              ) : (
                <Text semibold>{item.name}</Text>
              )}
              <Block>
                {item.website && <FontAwesome name="hand-pointer-o" />}
                <Text gray size={12}>
                  <FontAwesome name="volume-control-phone" />

                  {' ' + item.phone}
                </Text>
              </Block>
            </Block>
          </Block>
          <Block marginTop={-10}>
            <TruncatedText text={item.title} maxLength={100} />
          </Block>
        </Block>

        {currentVideoId !== item.id ? (
          <TouchableOpacity onPress={() => onVideoPress(item.id)}>
            <View style={styles.thumbnailContainer}>
              <Image
                resizeMode="stretch"
                style={styles.thumbnail1}
                source={{uri: item.image}}
              />
              <Block style={styles.playButton}>
                <FontAwesome size={40} color={'white'} name="play" />
              </Block>
              {/* You can customize the play button */}
            </View>
          </TouchableOpacity>
        ) : (
          <Video
            source={{uri: item.video}}
            ref={videoRef}
            useNativeControls
            style={styles.thumbnail1}
            resizeMode={ResizeMode.CONTAIN}
            shouldPlay={true}
            onReadyForDisplay={handleReadyForDisplay}
          />
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal={false}
        style={styles.container}
        contentOffset={{x: 0, y: 0}}>
        {products.products?.map((item) => (
          <Block
            card
            key={item.id}
            marginHorizontal={20}
            padding={sizes.sm}
            marginVertical={sizes.sm}>
            <VideoListItem item={item} onVideoPress={handleVideoPress} />
          </Block>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listItem: {
    marginBottom: 20,
  },
  thumbnailContainer: {
    position: 'relative',
  },
  playButton: {
    position: 'absolute',
    fontSize: 40,
    left: '48%',
    top: '50%',
    transform: [{translateX: -20}, {translateY: -20}],
    borderRadius: 10, // Half of the width/height to make it round
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Transparent gray background
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
  },
  thumbnail1: {
    height: 250, // Adjust the height as needed
  },
});

export default VideoListV3;
