import React, {useState} from 'react';
import {View, FlatList, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {Video, ResizeMode} from 'expo-av';
import Image from './Image';

const videos = [
  {
    id: 1,
    url: 'https://www.radiooxygene.tn/wp-content/uploads/2024/04/bijouterieprestige-ezgif.com-resize-video.mp4',
    thumbnail:
      'https://scontent.ftun2-2.fna.fbcdn.net/v/t39.30808-6/310986418_558303632962010_220740714035454668_n.png?_nc_cat=110&ccb=1-7&_nc_sid=5f2048&_nc_ohc=ZKdxoLnplIUAb4PWDxB&_nc_oc=AdifE2aGlzf84sW3S4BtZxinLXBRufdM0eOLnRmr1rxSKwvvY2v4O4DXU74qpf2mce0&_nc_ht=scontent.ftun2-2.fna&oh=00_AfDjm7p0n5_zPTw6VNzwqNWAq6YGLWF3ClsdFn0a55vnew&oe=66229C63',
  },
  {
    id: 2,
    url: 'https://www.radiooxygene.tn/wp-content/uploads/2024/04/sayfersecurity-ezgif.com-resize-video.mp4',
    thumbnail:
      'https://scontent.ftun2-2.fna.fbcdn.net/v/t39.30808-6/347553515_3388663031463666_3438842595545834293_n.jpg?_nc_cat=101&ccb=1-7&_nc_sid=5f2048&_nc_ohc=Tw78z5aW87QAb7I6FFm&_nc_ht=scontent.ftun2-2.fna&oh=00_AfB02e8XnY0uUHJNq0Loj9hZhp9x61MMrNkPFaBv7-LbaQ&oe=6622AB85',
  },
  {
    id: 3,
    url: 'https://www.radiooxygene.tn/wp-content/uploads/2024/04/mazr3a-ezgif.com-resize-video.mp4',
    thumbnail:
      'https://scontent.ftun2-2.fna.fbcdn.net/v/t39.30808-6/429792781_793478822813272_6323405297448125469_n.jpg?_nc_cat=100&ccb=1-7&_nc_sid=5f2048&_nc_ohc=BIywFpjmMyAAb7BwDn3&_nc_ht=scontent.ftun2-2.fna&oh=00_AfDbj2HU9vt6XMrIIHjl7o8Flogf7CeWLRDonM9--z2A1Q&oe=6622A0E6',
  },
  {
    id: 4,
    url: 'https://www.radiooxygene.tn/wp-content/uploads/2024/04/delisso-ezgif.com-resize-video.mp4',
    thumbnail:
      'https://scontent.ftun2-2.fna.fbcdn.net/v/t39.30808-6/310944632_430788045845886_5175636668815945082_n.jpg?_nc_cat=111&ccb=1-7&_nc_sid=5f2048&_nc_ohc=m4TrWIHYdFQAb6CT_zN&_nc_ht=scontent.ftun2-2.fna&oh=00_AfAurGcoaxsHdwCtuX-m3Aso7a2wzmV2DlWBtaKJlRXlZA&oe=66229E7B',
  },
  {
    id: 5,
    url: 'https://www.radiooxygene.tn/wp-content/uploads/2024/04/JASP-ezgif.com-resize-video.mp4',
    thumbnail:
      'https://scontent.ftun2-2.fna.fbcdn.net/v/t39.30808-6/398348314_122093978474118530_8745611427629193372_n.jpg?_nc_cat=103&ccb=1-7&_nc_sid=5f2048&_nc_ohc=Z3BiD2U4fq8Ab4AU3GA&_nc_ht=scontent.ftun2-2.fna&oh=00_AfALhJnkbdGLqB2bzkpL2ZtwPo1eRfyrBPdY103ieEpZwA&oe=6622A06B',
  },
  // Add more video objects with IDs and URLs
];

const VideoList = () => {
  const [currentVideoId, setCurrentVideoId] = useState(null);

  const handleVideoPress = (videoId) => {
    setCurrentVideoId(videoId);
  };

  const VideoListItem = ({item, onVideoPress}) => {
    return (
      <View style={styles.listItem}>
        {currentVideoId !== item.id ? (
          <TouchableOpacity onPress={() => onVideoPress(item.id)}>
            <View style={styles.thumbnailContainer}>
              <Image style={styles.thumbnail} source={{uri: item.thumbnail}} />
              <Text style={styles.playButton}>▶</Text>
              {/* You can customize the play button */}
            </View>
          </TouchableOpacity>
        ) : (
          <Video
            source={{uri: item.url}}
            useNativeControls
            style={styles.listVideo}
            resizeMode={ResizeMode.CONTAIN}
            shouldPlay={true}
          />
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={videos}
        renderItem={({item}) => (
          <VideoListItem item={item} onVideoPress={handleVideoPress} />
        )}
        keyExtractor={(item) => item.id.toString()}
      />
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
  listVideo: {
    width: '100%',
    height: 300,
  },
  thumbnail: {
    width: '100%',
    height: 200,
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
});

export default VideoList;
