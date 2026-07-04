import React, {useState, useRef, useEffect} from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Animated,
} from 'react-native';
import {Block, Image, Text} from '.';
import axios from 'axios';
import cheerio from 'cheerio';
import {Video} from 'expo-av';
import WebView from 'react-native-webview';
import moment from 'moment';

const NewsAudioHolderRect = ({object}) => {
  const [loading, setLoading] = useState(false);
  const [prevObject, setPrevObject] = useState('');
  const [uri, setUri] = useState('');
  const [play, setPlay] = useState(!object.pause);
  const webViewRef = useRef(null);

  const [showBlock1, setShowBlock1] = useState(false);
  const [showBlock2, setShowBlock2] = useState(false);
  const fadeAnim1 = useState(new Animated.Value(0))[0]; // Opacity for the first block
  const fadeAnim2 = useState(new Animated.Value(0))[0]; // Opacity for the second block

  const fetchNewsAudio = async (url) => {
    try {
      setUri('');
      setLoading(true);
      const response = await axios.get(url);
      const html = response.data;
      const $ = cheerio.load(html);
      // Extract title and subtitle
      const iframeSrc = $('iframe').attr('src');
      const extractedString = extractVideoID(iframeSrc);
      const uri = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
        `https://www.facebook.com/facebook/videos/${extractedString}/`,
      )}&show_text=0&width=560&autoplay=true&fullscreen=true&allowfullscreen=false`;

      setUri(uri);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.log('Error fetching news:', error);
    }
  };

  useEffect(() => {
    if (prevObject !== object.postUrl) {
      console.log(prevObject, object.postUrl);
      fetchNewsAudio(object.postUrl);
      if (object.pause === false) setPlay(true);
      setPrevObject(object.postUrl);
    }
  }, [object]);

  const injectAutoplayScript = `
    (function() {
      var video = document.querySelector('video');
      if (video) {
        video.play();
        video.controls = false;
        video.muted = false
        video.addEventListener('ended', function() {
          window.ReactNativeWebView.postMessage('videoFinished');
        });

        // Function to pause the video
        window.pauseVideo = function() {
          video.pause();
        };

        // Function to play the video
        window.playVideo = function() {
          video.play();
        };

        // Function to skip 5 seconds
        window.skipVideoForward = function() {
          video.currentTime += 5;
        };

        window.skipVideoBackward = function() {
          video.currentTime -= 5;
        };
      }
    })();
  `;

  const injectAutoplayScriptHome = `
    (function() {
      var video = document.querySelector('video');
      if (video) {
        video.controls = false;
        video.muted = false
        video.addEventListener('ended', function() {
          window.ReactNativeWebView.postMessage('videoFinished');
        });

        // Function to pause the video
        window.pauseVideo = function() {
          video.pause();
        };

        // Function to play the video
        window.playVideo = function() {
          video.play();
        };

        // Function to skip 5 seconds
        window.skipVideoForward = function() {
          video.currentTime += 5;
        };

        window.skipVideoBackward = function() {
          video.currentTime -= 5;
        };
      }
    })();
  `;

  const handlePause = () => {
    webViewRef.current.injectJavaScript('pauseVideo();');
    setPlay(false);
  };

  const handlePlay = () => {
    setPlay(true);
    webViewRef.current.injectJavaScript('playVideo();');
  };

  const skipVideoForward = () => {
    webViewRef.current.injectJavaScript('skipVideoForward();');
    setShowBlock2(true);
    Animated.sequence([
      Animated.timing(fadeAnim2, {
        toValue: 1,
        duration: 250, // Duration for fade in
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim2, {
        toValue: 0,
        duration: 250, // Duration for fade out
        useNativeDriver: true,
      }),
    ]).start(() => setShowBlock2(false)); // Hide block after animation
  };
  const skipVideoBackward = () => {
    webViewRef.current.injectJavaScript('skipVideoBackward();');
    setShowBlock1(true);
    Animated.sequence([
      Animated.timing(fadeAnim1, {
        toValue: 1,
        duration: 250, // Duration for fade in
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim1, {
        toValue: 0,
        duration: 250, // Duration for fade out
        useNativeDriver: true,
      }),
    ]).start(() => setShowBlock1(false)); // Hide block after animation
  };

  const extractVideoID = (url) => {
    const decodedUrl = decodeURIComponent(url);

    const regex = /href=.*\/videos\/(\d+)/;
    const match = decodedUrl.match(regex);
    return match ? match[1] : null;
  };
  const newsComponents = (
    <Block>
      <WebView
        ref={webViewRef}
        injectedJavaScript={
          object.pause ? injectAutoplayScriptHome : injectAutoplayScript
        }
        mediaPlaybackRequiresUserAction={false}
        source={{uri: uri}} // Use the extracted video URL here
        allowsFullscreenVideo={true}
        height={0}
        width={0}
      />
      <Video
        source={object.uri}
        style={styles.video}
        resizeMode="cover"
        shouldPlay
        isLooping
        isMuted
      />

      <View
        style={{
          ...StyleSheet.absoluteFillObject,
          backgroundColor:
            object.pause === true ? 'rgba(0, 0, 0, 0.1)' : 'rgba(0, 0, 0, 0)',
        }}></View>
      <View style={{top: '-20%'}}>
        {object.pause === false && loading === true ? (
          <Block>
            <View style={styles.playIconContainer}>
              <ActivityIndicator size={'large'} color="#00FFFF" />
            </View>
          </Block>
        ) : (
          <View
            style={[
              styles.containerIcons,
              object.pause && {marginBottom: '-4%'},
            ]}>
            <TouchableOpacity
              style={{
                width: 48, // Increase touch target width
                height: 48,
              }}
              onPress={skipVideoBackward}>
              <Image
                width={48}
                height={48}
                color={object.color}
                source={require('../assets/icons/Left.png')}
              />
            </TouchableOpacity>
            <Text marginLeft={'20%'}></Text>

            {play ? (
              <TouchableOpacity
                style={{
                  width: 48, // Increase touch target width
                  height: 48,
                }}
                onPress={handlePause}
                disabled={loading}>
                <Image
                  marginTop={-5}
                  width={50}
                  height={50}
                  color={object.color}
                  source={require('../assets/icons/Pause.png')}
                />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={handlePlay}
                disabled={loading}
                style={{
                  width: 48, // Increase touch target width
                  height: 48,
                }}>
                <Image
                  marginTop={-5}
                  width={50}
                  color={object.color}
                  height={50}
                  source={require('../assets/icons/Play.png')}
                />
              </TouchableOpacity>
            )}
            <Text marginRight={'20%'}></Text>
            <TouchableOpacity onPress={skipVideoForward}>
              <Image
                source={require('../assets/icons/Right.png')}
                width={48}
                color={object.color}
                height={48}
              />
            </TouchableOpacity>
          </View>
        )}

        <View style={{top: '25%', marginRight: 20}}>
          <Text white h5>
            {object.text}
          </Text>
          <Text white bold>
            تونس بنزرت {moment().format('YYYY/MM/DD')}
          </Text>
        </View>
      </View>
      {/* <Block
        style={[styles.skip, {backgroundColor: 'rgba(0,0,0,0.3)'}]}
        width={'20%'}></Block>
      <Block style={styles.skip2}></Block> */}
      {showBlock1 && (
        <Animated.View
          style={[
            styles.skip,
            {opacity: fadeAnim1}, // Apply the fade animation to the first block
          ]}>
          <Block
            style={[styles.skip, {backgroundColor: 'rgba(255,255,255,0.2)'}]}
            width={'25%'}></Block>
        </Animated.View>
      )}
      {showBlock2 && (
        <Animated.View
          style={[
            styles.skip2,
            {opacity: fadeAnim2}, // Apply the fade animation to the second block
          ]}></Animated.View>
      )}
    </Block>
  );

  return <Block>{newsComponents}</Block>;
};

const styles = StyleSheet.create({
  video: {
    ...StyleSheet.absoluteFillObject,
  },

  playIconContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  containerIcons: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: '10%',
  },
  skip: {
    ...StyleSheet.absoluteFillObject,
  },
  skip2: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.2)',
    width: '25%',
    right: 0,
    left: 'auto',
    top: -250, // Optional
    bottom: 0, // Optional
    zIndex: 1, // Ensure it is above other items
  },
});

export default NewsAudioHolderRect;
