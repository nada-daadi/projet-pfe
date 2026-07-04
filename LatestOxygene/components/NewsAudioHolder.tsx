import React, {useState, useRef, useEffect} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import {Block, Image, Text} from '.';
import {useTheme, useTranslation} from '../hooks';
import {useNavigation} from '@react-navigation/native';
import {ScrollView} from 'react-native';
import axios from 'axios';
import cheerio from 'cheerio';
import {FontAwesome} from '@expo/vector-icons';
import {Audio} from 'expo-av';
import FadeOut from './Fadeout';
const windowWidth = Dimensions.get('window').width;

const NewsAudioHolder = () => {
  const {colors} = useTheme();
  const {t} = useTranslation();
  const scrollViewRef = useRef(null);
  const navigation = useNavigation();
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchNewsAudio = async (url) => {
    try {
      setLoading(true);
      const response = await axios.get(url);
      const html = response.data;
      const $ = cheerio.load(html);
      // Extract title and subtitle
      const audioSource = $('audio.wp-audio-shortcode source').attr('src');
      playAudio(audioSource);
    } catch (error) {
      setLoading(false);
      console.log('Error fetching news:', error);
    }
  };

  const fetchNews = async (url) => {
    try {
      const response = await axios.get(url);
      const html = response.data;
      const $ = cheerio.load(html);

      const newsItems = [];

      // Extract title and subtitle
      $('.post-item').each((index, element) => {
        const postElement = $(element);
        const title = postElement.find('.post-title a').text().trim();
        const imageUrl = postElement.find('img').attr('data-src');
        const postUrl = postElement.find('.post-title a').attr('href');
        const description = postElement.find('.post-excerpt').text().trim();
        const date = postElement.find('.date').text().trim();

        if (!date?.includes('2023') && !date?.includes('2019')) {
          newsItems.push({
            title,
            imageUrl,
            postUrl,
            description,
          });
        }
      });

      console.log(newsItems);

      if (url === 'https://www.radiooxygene.tn/category/emissions/news/') {
        setNews(newsItems);
      } else {
        setNews((prevNews) => [...prevNews, ...newsItems]);
      }
    } catch (error) {
      console.log('Error fetching news:', error);
    }
  };

  useEffect(() => {
    fetchNews('https://www.radiooxygene.tn/category/emissions/news/');
  }, []);

  const [isPlaying, setIsPlaying] = useState(false); // State to track if audio is playing
  const soundObject = useRef(new Audio.Sound()); // Ref for the audio sound object
  const [status, setStatus] = useState(null);
  const [forward, setForward] = useState(false);
  const [backward, setBackward] = useState(false);

  const playAudio = async (audioSource) => {
    try {
      setLoading(true);
      await soundObject.current.unloadAsync(); // Unload the sound after stopping
      await soundObject.current.loadAsync(
        {uri: audioSource},
        {shouldPlay: true},
      );
      setIsPlaying(true); // Update state to indicate audio is playing
      setLoading(false);
      soundObject.current.setOnPlaybackStatusUpdate(onPlaybackStatusUpdate);
    } catch (error) {
      console.log('Error loading audio', error);
      setLoading(false);
    }
  };

  const stopAudio = async () => {
    try {
      setLoading(true);
      await soundObject.current.stopAsync();
      await soundObject.current.unloadAsync(); // Unload the sound after stopping
      setIsPlaying(false); // Update state to indicate audio is stopped
      setLoading(false);
    } catch (error) {
      console.log('Error stopping audio', error);
      setLoading(false);
    }
  };

  const onPlaybackStatusUpdate = (status) => {
    setStatus(status);
  };

  const skipForward = async () => {
    if (soundObject.current && status) {
      try {
        setForward(true);
        await soundObject.current.setPositionAsync(
          status.positionMillis + 5000,
        );
      } catch (error) {
        console.log('Error skipping forward', error);
      }
    }
  };

  const skipBackward = async () => {
    if (soundObject.current && status) {
      try {
        setBackward(true);
        await soundObject.current.setPositionAsync(
          status.positionMillis - 5000,
        );
      } catch (error) {
        console.log('Error skipping backward', error);
      }
    }
  };

  useEffect(() => {
    if (backward || forward) {
      const timeout = setTimeout(() => {
        setBackward(false);
        setForward(false);
      }, 1000);

      return () => clearTimeout(timeout);
    }
  }, [backward, forward]);

  const newsComponents = news.map((item, index) => (
    <Block key={index} style={styles.imageContainer}>
      <Image
        radius={10}
        background
        source={{
          uri: item.imageUrl
            ? item.imageUrl
            : 'https://www.radiooxygene.tn/wp-content/uploads/2024/04/Logo_Oxygene.png',
        }}
        width={windowWidth * 0.87}
        height={250}>
        <Block color={'rgba(0,0,0,0.2)'}>
          <View style={styles.playIconContainer}>
            {loading === true ? (
              <ActivityIndicator color="#00FFFF" size={'large'} />
            ) : (
              <>
                {!isPlaying && (
                  <TouchableOpacity
                    onPress={() => fetchNewsAudio(item.postUrl)}>
                    <FontAwesome name="play-circle-o" size={50} color="white" />
                  </TouchableOpacity>
                )}

                {isPlaying && (
                  <View style={styles.containerIcons}>
                    {backward && (
                      <FadeOut>
                        <Text h4 white>
                          -5
                        </Text>
                      </FadeOut>
                    )}
                    <Text marginHorizontal={10}></Text>

                    <TouchableOpacity onPress={skipBackward}>
                      <FontAwesome name="rotate-left" size={30} color="white" />
                    </TouchableOpacity>

                    <TouchableOpacity onPress={stopAudio} disabled={loading}>
                      <FontAwesome
                        style={{marginHorizontal: 30}}
                        name="stop-circle-o"
                        size={50}
                        color="white"
                      />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={skipForward}>
                      <FontAwesome
                        name="rotate-right"
                        size={30}
                        color="white"
                      />
                    </TouchableOpacity>
                    <Text marginHorizontal={10}></Text>

                    {forward && (
                      <FadeOut>
                        <Text h4 white>
                          +5
                        </Text>
                      </FadeOut>
                    )}
                  </View>
                )}
              </>
            )}
          </View>
        </Block>
      </Image>
    </Block>
  ));

  return (
    <Block marginTop={20}>
      <View
        style={{
          width: windowWidth / 1.15,
          justifyContent: 'space-between',
          flexDirection: 'row',
          alignItems: 'center',
          marginTop: 10,
        }}>
        <Text bold marginBottom={10}>
          Audio
        </Text>
        <TouchableOpacity
          onPress={() => {
            navigation.navigate(t('navigation.profile'));
          }}>
          <Text bold color={colors.primary} size={12}>
            {t('common.showMore')}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        ref={scrollViewRef}
        horizontal={false}
        style={styles.container}
        contentOffset={{x: 0, y: 0}} // Set initial content offset to leftmost position
      >
        <Block>{newsComponents}</Block>
      </ScrollView>
    </Block>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
  },
  imageContainer: {
    flexDirection: 'row',
    marginBottom: 10,
    alignItems: 'center', // Ensure images are vertically centered
  },
  playIconContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  containerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
});

export default NewsAudioHolder;
