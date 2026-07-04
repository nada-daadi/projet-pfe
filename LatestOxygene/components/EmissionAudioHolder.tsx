import React, {useState, useRef, useEffect} from 'react';
import {View, ActivityIndicator, TouchableOpacity} from 'react-native';
import {Block, Image} from '.';
import axios from 'axios';
import cheerio from 'cheerio';
import WebView from 'react-native-webview';
import {FontAwesome} from '@expo/vector-icons';
import {useNavigation} from '@react-navigation/native';
import {useSelector} from 'react-redux';

const EmissionAudioHolder = ({item}) => {
  const [loading, setLoading] = useState(false);
  const [prevObject, setPrevObject] = useState('');
  const [newUri, setNewUri] = useState('');
  const [clicked, setClicked] = useState(false);
  const navigation = useNavigation();

  const fetchEmissionAudio = async (url) => {
    try {
      setNewUri('');
      setLoading(true);
      const response = await axios.get(url);
      const html = response.data;
      const $ = cheerio.load(html);
      const iframeSrc = $('iframe').attr('src');
      const extractedString = extractVideoID(iframeSrc);
      const newUri = `https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Foxygenebizerte%2Fvideos%2F${extractedString}%2F%3Fref%3Dembed_video&show_text=0&width=560&autoplay=true`;
      setNewUri(newUri);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.log('Error fetching emission:', error);
    }
  };

  const webViewRef = useRef(null);

  useEffect(() => {
    if (prevObject !== item.uri) {
      fetchEmissionAudio(item.uri);
      setPrevObject(item.uri);
    }
  }, [item.uri]);

  const injectAutoplayScript = `
    (function() {
      var video = document.querySelector('video');
      if (video) {
        video.play();
        video.muted = false
        video.addEventListener('ended', function() {
          window.ReactNativeWebView.postMessage('videoFinished');
        });
      }
    })();
  `;
  const dimensions = useSelector((state) => state.languageReducer.dimension);

  const extractVideoID = (url) => {
    // Decode the URL to handle URL-encoded characters
    const decodedUrl = decodeURIComponent(url);

    // Use a regex to extract the video ID from the href parameter
    const regex = /href=.*\/videos\/(\d+)/;
    const match = decodedUrl.match(regex);
    return match ? match[1] : null;
  };
  const emissionComponents = (
    <Block>
      {clicked === false ? (
        <View style={{position: 'relative', width: '100%'}}>
          <Image
            source={{
              uri: item.image
                ? item.image
                : 'https://www.radiooxygene.tn/wp-content/uploads/2024/04/Logo_Oxygene.png',
            }}
            style={{width: '100%', marginBottom: 10}}
            height={!dimensions.rotated ? 230 : 250}
            resizeMode="cover"
            radius={0}
          />
          <View
            style={{
              position: 'absolute',
              top: '35%',
              left: '42%',
              zIndex: 1,
            }}>
            {!item.description?.includes('#') ? (
              <TouchableOpacity
                onPress={
                  () => setClicked(true)
                  // navigation.navigate('EmissionDetails', {
                  // //   postLink: item.uri,
                  //   imageUrl: item.image,
                  //   newUri,
                  //   categorie: item.categorie,
                  // })
                }>
                <FontAwesome name="play-circle" color={'white'} size={60} />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={() =>
                  // setClicked(true)
                  navigation.navigate('EmissionDetails', {
                    postLink: item.uri,
                    imageUrl: item.image,
                    newUri,
                    categorie: item.categorie,
                  })
                }>
                <FontAwesome name="linode" color={'white'} size={60} />
              </TouchableOpacity>
            )}
          </View>
          {item.description?.includes('#') && (
            <View
              style={{
                position: 'absolute',
                bottom: '10%',
                right: '5%',
                zIndex: 1,
              }}>
              <TouchableOpacity
                onPress={
                  () => setClicked(true)
                  // navigation.navigate('EmissionDetails', {
                  //   postLink: item.uri,
                  //   imageUrl: item.image,
                  //   newUri,
                  //   categorie: item.categorie,
                  // })
                }>
                <FontAwesome name="play-circle" color={'white'} size={50} />
              </TouchableOpacity>
            </View>
          )}
        </View>
      ) : // </TouchableOpacity>
      loading === true ? (
        <ActivityIndicator size={'large'} color="#00FFFF" />
      ) : (
        <WebView
          ref={webViewRef}
          injectedJavaScript={injectAutoplayScript}
          source={{uri: newUri}} // Use the extracted video URL here
          height={!dimensions.rotated ? 200 : 410}
          mediaPlaybackRequiresUserAction={false}
          allowsFullscreenVideo={true}
        />
      )}
    </Block>
  );

  return <Block>{emissionComponents}</Block>;
};

export default EmissionAudioHolder;
