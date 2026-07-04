import React, {useEffect, useState, useRef} from 'react';
import {
  FlatList,
  ActivityIndicator,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import {WebView} from 'react-native-webview';
import Block from './Block';
import axios from 'axios';
import * as ScreenOrientation from 'expo-screen-orientation';
import {FontAwesome} from '@expo/vector-icons';
import LottieView from 'lottie-react-native';
import Text from './Text';
import {err} from 'react-native-svg';

const {height: screenHeight, width: screenWidth} = Dimensions.get('window');

const FacebookReels = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const [initialIndex, setInitialIndex] = useState(null);
  const [page, setPages] = useState(null);
  const animationRefs = useRef([]);
  const [videos, setVideos] = useState([]);

  useEffect(() => {
    // Lock to portrait mode when the component mounts
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);

    // Unlock orientation when the component unmounts
    return () => {
      ScreenOrientation.unlockAsync();
    };
  }, []);

  const flatListRef = useRef(null);
  const webViewRefs = useRef([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    setLoading(true);
    const url = 'https://graph.facebook.com/v19.0/318382658290059/video_reels';
    const params = {
      limit: 20,
      access_token:
        'EAA1I0xvXg2sBPW5E3YslG8LgYxkiuNqXJdecjlOhW8yyuZBKqMgnagpZAeQn95ZBzUr2ZCiWZAtzvgaKL2IxNBVTNM841K49WyHWfvpQbcxxEz6kZCZCLWKc3r37obZA9vFuyUZC3DDnEaZBZCqRJZByDCSGTMmd4SBGZCqQ0wgBHrLFw6JnYx7AUU8UpI2WHtXMJlgm5ZBP1M8xwWtbwYeMudMZA2z',
    };

    const fetch = page === null ? axios.get(url, {params}) : axios.get(page);

    fetch
      .then((response) => {
        const filteredProducts = response.data.data
          .filter((item) => item.id !== '1725595698204259')
          .filter((item) => item.description);

        setVideos((prevVideos) => [...prevVideos, ...filteredProducts]);
        setPages(response.data.paging.next);
      })
      .catch((error) => {
        console.error('Error:', error);
        setError(true);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleViewableItemsChanged = useRef(({viewableItems}) => {
    setVideos((prevVideos) => {
      if (viewableItems.length > 0) {
        const currentItem = viewableItems[0].item;
        const index = prevVideos.findIndex(
          (video) => video.id === currentItem.id,
        );

        setInitialIndex((prevIndex) => {
          if (webViewRefs.current[index]) {
            const webView = webViewRefs.current[index];
            webView.injectJavaScript(injectAutoplayScript);
          }
          console.log('Visible item index:', prevVideos);
          console.log('Previous initialIndex:', prevIndex);

          return index;
        });
      } else {
        console.warn('Item not found in videos array:', currentItem.id);
        console.log('Current videos:', prevVideos);
      }
      return prevVideos; // Return the unchanged videos state
    });
  }).current;

  const injectAutoplayScript = `
    (function() {
      var video = document.querySelector('video');
      if (video) {
        video.play();
        video.controls = false;
        video.muted = false;
      }
    })();
  `;

  const handlePress = (index) => {
    if (animationRefs.current[index]) {
      try {
        animationRefs.current[index].play();
      } catch (error) {
        console.log(error);
      }
    }
  };

  const renderVideoItem = ({item, index}) => {
    return (
      item.description && (
        <Block>
          <Block style={styles.block}>
            <WebView
              ref={(ref) => (webViewRefs.current[index] = ref)}
              key={item.id}
              allowsFullscreenVideo={true}
              source={{
                uri: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
                  `https://www.facebook.com/facebook/videos/${item.id}/`,
                )}&show_text=0&width=${screenWidth}&fullscreen=true&allowfullscreen=false`,
              }}
              mediaPlaybackRequiresUserAction={false}
              injectedJavaScript={
                index === initialIndex ? injectAutoplayScript : ''
              }
              style={{backgroundColor: 'transparent'}}
            />
            <TouchableOpacity
              style={[styles.icon, styles.iconThumbs]}
              onPress={() => handlePress(index)}>
              <LottieView
                ref={(el) => (animationRefs.current[index] = el)}
                source={require('../assets/videos/Like.json')}
                autoPlay={false}
                loop={false}
                style={{
                  position: 'absolute',
                  left: -43,
                  top: -43,
                  width: 80,
                  height: 80,
                }}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.icon, styles.iconComment]}
              onPress={() => console.log('comment')}>
              <FontAwesome name="comment-o" size={30} color="white" />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.icon, styles.iconShare]}
              onPress={() => console.log('share')}>
              <FontAwesome name="share-square-o" size={30} color="white" />
            </TouchableOpacity>
          </Block>
          <Block
            height={50}
            width={'95%'}
            style={{
              alignSelf: 'flex-end',
              position: 'absolute',
              bottom: '5%',
              right: '3%',
              borderRadius: 10,
              borderColor: 'white',
              borderWidth: 2,
            }}>
            <Text bold marginHorizontal={10} align="right" white>
              {item.description.length > 120
                ? `${item.description.slice(0, 120)}...`
                : item.description}
            </Text>
          </Block>
        </Block>
      )
    );
  };

  const renderFooter = () => {
    if (loading) {
      return (
        <ActivityIndicator color="#00FFFF" style={styles.footerIndicator} />
      );
    } else {
      return null;
    }
  };

  const handleEndReached = () => {
    if (!loading && error === false) {
      fetchData();
    }
  };

  return (
    <Block style={{backgroundColor: 'black'}}>
      <Block marginTop={StatusBar.currentHeight}></Block>
      <FlatList
        showsVerticalScrollIndicator={false}
        ref={flatListRef}
        data={videos}
        renderItem={renderVideoItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.flatListContent}
        ListFooterComponent={renderFooter}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.1}
        pagingEnabled={true}
        horizontal={false} // Ensure vertical scrolling
        onViewableItemsChanged={handleViewableItemsChanged}
        viewabilityConfig={{
          itemVisiblePercentThreshold: 50, // Adjust based on your needs
        }}
      />
    </Block>
  );
};

const styles = StyleSheet.create({
  block: {
    width: screenWidth,
    height: screenHeight,
    backgroundColor: 'transparent',
  },
  flatListContent: {
    padding: 0,
    marginTop: 0,
  },
  webView: {
    backgroundColor: 'transparent',
  },
  icon: {
    position: 'absolute',
    padding: 10,
  },
  iconThumbs: {
    right: 0,
    bottom: '31%',
  },
  iconComment: {
    right: 0,
    bottom: '23%',
  },
  iconShare: {
    right: 0,
    bottom: '15%',
  },
});

export default FacebookReels;
