import React, {useRef, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import {Video, ResizeMode} from 'expo-av';
import Image from './Image';

const VideoListV2 = (products) => {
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
        {currentVideoId !== item.id ? (
          <TouchableOpacity onPress={() => onVideoPress(item.id)}>
            <View style={styles.thumbnailContainer}>
              <Image style={styles.thumbnail1} source={{uri: item.image}} />
              <Text style={styles.playButton}>▶</Text>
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
        horizontal={true}
        style={styles.container}
        contentOffset={{x: 0, y: 0}}>
        {products.products?.map((item) => (
          <VideoListItem
            key={item.id}
            item={item}
            onVideoPress={handleVideoPress}
          />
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
    color: 'white',
    fontSize: 40,
    left: '50%',
    top: '50%',
    transform: [{translateX: -20}, {translateY: -20}],
  },
  thumbnail1: {
    width: 200, // Adjust the width as needed
    height: 120, // Adjust the height as needed
    marginRight: 10,
    marginLeft: 10,
  },
});

export default VideoListV2;
