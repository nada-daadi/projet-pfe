import React, {useRef, useState} from 'react';
import {View, StyleSheet, ActivityIndicator} from 'react-native';
import {Video} from 'expo-av';
import {WebView} from 'react-native-webview';

const STREAM_URL = 'http://streaming.radiooxygene.tn:8765/oxygenefm';

const LiveComponent = () => {
  const webviewRef = useRef(null);
  const [isBuffering, setIsBuffering] = useState(false);

  const htmlContent = `
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          html, body {
            margin: 0;
            padding: 0;
            background-color: transparent;
            width: 100%;
            height: 100%;
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .play-pause-btn {
            background-color: rgba(0, 0, 0, 0.6);
            border: none;
            padding: 18px;
            border-radius: 50%;
            color: white;
            font-size: 28px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 72px;
            height: 72px;
            position: relative;
          }

          /* Play Icon - Simple ▶ */
          .play-icon {
            font-size: 28px;
            color: white;
          }

          /* Pause Icon - Custom SVG */
          .pause-icon {
            display: flex;
            justify-content: space-between;
            align-items: center;
            width: 22px;
            height: 22px;
          }
          .pause-icon div {
            width: 6px;
            height: 22px;
            background-color: white;
          }

          /* Spinner (Loading) */
          .spinner {
            width: 28px;
            height: 28px;
            border: 4px solid #ffffff60;
            border-top-color: white;
            border-radius: 50%;
            animation: spin 1s linear infinite;
          }

          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }

          audio {
            display: none;
          }
        </style>
      </head>
      <body>
        <audio id="audioPlayer"></audio>
        <button class="play-pause-btn" id="playPauseBtn">
          <span id="icon" class="play-icon">▶</span>
        </button>

        <script>
          const audio = document.getElementById('audioPlayer');
          const btn = document.getElementById('playPauseBtn');
          const icon = document.getElementById('icon');
          let isPlaying = false;

          audio.src = '${STREAM_URL}';
          audio.preload = 'auto';

          btn.addEventListener('click', () => {
            if (!isPlaying) {
              icon.innerHTML = '<div class="spinner"></div>';
              audio.play().catch(() => {
                icon.innerHTML = '<span class="play-icon">▶</span>';
              });
            } else {
              audio.pause();
              isPlaying = false;
              icon.innerHTML = '<span class="play-icon">▶</span>';
            }
          });

          audio.addEventListener('playing', () => {
            isPlaying = true;
            icon.innerHTML = '<div class="pause-icon"><div></div><div></div></div>';
            window.ReactNativeWebView.postMessage('audioStarted');
          });

          audio.addEventListener('pause', () => {
            isPlaying = false;
            icon.innerHTML = '<span class="play-icon">▶</span>';
          });
        </script>
      </body>
    </html>
  `;

  const onMessage = (event) => {
    if (event.nativeEvent.data === 'audioStarted') {
      setIsBuffering(false);
      console.log('Audio started playing');
    }
  };

  return (
    <View style={styles.container}>
      <Video
        source={require('../assets/videos/Oxygene1.mp4')}
        style={StyleSheet.absoluteFillObject}
        resizeMode="cover"
        shouldPlay
        isLooping
        isMuted
      />
      {/* {isBuffering && (
        <ActivityIndicator size="large" color="#fff" style={styles.loader} />
      )} */}
      <View style={styles.webviewContainer}>
        <WebView
          ref={webviewRef}
          originWhitelist={['*']}
          source={{html: htmlContent}}
          style={styles.webview}
          onMessage={onMessage}
          javaScriptEnabled
          scrollEnabled={false}
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          onLoadEnd={() => setIsBuffering(true)}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101010',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  loader: {
    position: 'absolute',
    top: 120,
    zIndex: 10,
  },
  webviewContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    overflow: 'hidden',
    elevation: 10,
    backgroundColor: 'transparent',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});

export default LiveComponent;
