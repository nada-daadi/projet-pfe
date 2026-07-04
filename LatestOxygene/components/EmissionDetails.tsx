import React, {useState, useRef, useEffect} from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  ScrollView,
  ImageBackground,
} from 'react-native';
import {FontAwesome} from '@expo/vector-icons';
import {Block, Image, Text} from '.';
import {useTheme, useTranslation} from '../hooks';
import axios from 'axios';
import cheerio from 'cheerio';
import {useDispatch, useSelector} from 'react-redux';
import * as pushTokenActions from '../redux/actions/auth/index';
import WebView from 'react-native-webview';
import {RefreshControl} from 'react-native';

const EmissionDetails: React.FC = (props) => {
  const webViewRef = useRef(null);

  const {gradients, sizes} = useTheme();
  const [news, setNews] = useState([]);
  const dispatch = useDispatch();

  const [prevPost, setPrevPost] = useState({});
  const [nextPost, setNextPost] = useState({});
  const auth = useSelector((state) => state.authReducer);
  const emission = useSelector((state) => state.languageReducer);

  const [loading, setLoading] = useState(true);
  const {t} = useTranslation();

  const extractVideoID = (url) => {
    // Decode the URL to handle URL-encoded characters
    const decodedUrl = decodeURIComponent(url);

    // Use a regex to extract the video ID from the href parameter
    const regex = /href=.*\/videos\/(\d+)/;
    const match = decodedUrl.match(regex);
    return match ? match[1] : null;
  };

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    setNews([]);
    await fetchNews(props.route.params.postLink);
    setRefreshing(false);
  };

  const fetchNews = async (url) => {
    try {
      setLoading(true);
      const response = await axios.get(url);
      const html = response.data;
      const $ = cheerio.load(html);

      const newsItems = [];

      const title = $('.post-title.entry-title').text().trim();
      const subtitle = $('.entry-sub-title').text().trim();
      const imageUrl = $('.single-featured-image img').attr('data-src');

      let description = '';
      const articleSummary = $('.article-summary').text().trim();
      if (articleSummary) {
        description += articleSummary + '\n\n';
      }
      const entryContent = $('.entry-content').text().trim();
      if (entryContent) {
        // Split based on breaks or points "."
        description += entryContent + '\n\n';
      }

      // Check if description is in article-main-content
      const articleMainContent = $('.article-main-content')
        .find('p')
        .toArray()
        .map((p) => $(p).text().trim())
        .join('\n\n');
      if (articleMainContent) {
        description += articleMainContent + '\n\n';
      }

      // Check if description is in article_text
      const articleTextContent = $('.article_text').find('p').text().trim();
      const articleTextDivContent = $('.article_text')
        .find('div')
        .text()
        .trim();
      if (articleTextContent) {
        description += articleTextContent + '\n\n';
      }
      if (articleTextDivContent) {
        description += articleTextDivContent + '\n\n';
      }

      const removeDuplicates = (text) => {
        const texts = text.split(/\n/); // Split text into lines

        const textMap = {};
        let uniqueText = '';

        for (const line of texts) {
          if (!textMap[line]) {
            textMap[line] = true;
            uniqueText += line + '\n'; // Add unique line to new text string
          }
        }

        return uniqueText.trim(); // Remove trailing newline
      };
      const iframeSrc = $('iframe').attr('src');
      const extractedString = extractVideoID(iframeSrc);
      const newUri = `https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Foxygenebizerte%2Fvideos%2F${extractedString}?autoplay=false&fullscreen=true&allowfullscreen=true`;

      // Join paragraphs with newline character "\n"
      description = removeDuplicates(description);
      const paragraphs = description.split(/\n|\. /);

      description = paragraphs.join('\n\n');

      const date = $('.entry-header-outer')
        .find('.date.meta-item.tie-icon')
        .text()
        .trim();

      // Extract views number
      const views = $('.entry-header-outer')
        .find('.single-post-meta .meta-views.meta-item.warm')
        .text()
        .trim();

      // Extract reading time
      const readingTime = $('.entry-header-outer')
        .find('.single-post-meta .meta-reading-time.meta-item')
        .text()
        .trim();

      newsItems.push({
        title,
        description,
        imageUrl,
        subtitle,
        date,
        views,
        readingTime,
        newUri,
      });

      // setPrevPost(prevPost);
      // setNextPost(nextPost);
      setNews(newsItems);
      setLoading(false);
    } catch (error) {
      console.log('Error fetching news:', error);
    }
  };

  useEffect(() => {
    fetchNews(props.route.params.postLink);
  }, []);

  const findPrevNextIndexByTitle = (array, title) => {
    let prevIndex = null;
    let nextIndex = null;

    for (let i = 0; i < array?.length; i++) {
      if (array[i].title === title) {
        prevIndex = i - 1 >= 0 ? i - 1 : null;
        nextIndex = i + 1 < array?.length ? i + 1 : null;
        break;
      }
    }
    console.log(array[2]);

    const prevPost =
      prevIndex !== null ? {...array[prevIndex], type: 'prev'} : null;
    const nextPost =
      nextIndex !== null ? {...array[nextIndex], type: 'next'} : null;
    setPrevPost(prevPost);
    setNextPost(nextPost);
  };

  const nextArticle = async () => {
    const x = props.route.params.categorie;
    console.log(emission);
    let arr = [];
    if (x === 'Home') {
      arr = emission.emission;
    } else {
      arr = emission.categories[x];
    }
    findPrevNextIndexByTitle(arr, news[0].title);
  };
  useEffect(() => {
    if (news.length > 0) nextArticle();
  }, [news]);

  useEffect(() => {
    if (auth.postLink) {
      fetchNews(auth.postLink);
      dispatch(pushTokenActions.notification_redirect(undefined));
    }
  }, [auth.postLink]);

  const injectAutoplayScript = `
    (function() {
      var video = document.querySelector('video');
      if (video) {
        video.play();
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

  const newsComponents = (item) => (
    <Block style={styles.imageContainer}>
      <TouchableOpacity onPress={() => fetchNews(item.postLink)}>
        <Image
          radius={10}
          background
          source={{
            uri: item.imageUrl
              ? item.imageUrl
              : 'https://www.radiooxygene.tn/wp-content/uploads/2024/04/Logo_Oxygene.png',
          }}
          width={
            emission.dimension.rotated ? emission.dimension.width / 2.2 : 150
          }
          height={emission.dimension.rotated ? 200 : 150}>
          <Block color="rgba(0,0,0,0.2)">
            <Text h1 top={'31%'} left={'2%'} white center>
              {item.type === 'prev' ? (
                <FontAwesome name="chevron-circle-right" size={40} />
              ) : (
                <FontAwesome name="chevron-circle-left" size={40} />
              )}{' '}
            </Text>
          </Block>
        </Image>
        <Text
          white
          marginTop={5}
          size={14}
          semibold
          center
          style={{
            maxWidth: emission.dimension.rotated
              ? emission.dimension.width / 2.2
              : 150,
          }}>
          {item.title}
        </Text>
      </TouchableOpacity>
    </Block>
  );

  return (
    <ImageBackground
      source={{
        uri:
          props.route.params.categorie === 'radar'
            ? 'https://www.radiooxygene.tn/wp-content/uploads/2024/09/Radar.webp'
            : props.route.params.categorie === 'lezm lezm'
            ? 'https://www.radiooxygene.tn/wp-content/uploads/2024/10/Lezem-lezm.png'
            : props.route.params.categorie === 'gold'
            ? 'https://www.radiooxygene.tn/wp-content/uploads/2024/12/gold-2.webp'
            : props.route.params.categorie === 'pink'
            ? 'https://www.radiooxygene.tn/wp-content/uploads/2024/12/Pink.webp'
            : props.route.params.categorie === 'recap_sport'
            ? 'https://www.radiooxygene.tn/wp-content/uploads/2024/12/Sport.webp'
            : props.route.params.categorie === 'nabdh_AlFalahin'
            ? 'https://www.radiooxygene.tn/wp-content/uploads/2024/12/Agricultre.webp'
            : props.route.params.categorie === 'sport'
            ? 'https://www.radiooxygene.tn/wp-content/uploads/2024/09/Studio-Sport.webp'
            : props.route.params.categorie === 'dbara'
            ? 'https://www.radiooxygene.tn/wp-content/uploads/2024/07/healthy-food-background-autumn-fresh-vegetables-dark-stone-table-with-copy-space-top-view_127032-1954.jpg'
            : props.route.params.categorie === 'ranya'
            ? 'https://www.radiooxygene.tn/wp-content/uploads/2024/07/Mon-Bebe-عزيز-وغالي-1.webp'
            : props.route.params.categorie === 'sahtek_awla'
            ? 'https://www.radiooxygene.tn/wp-content/uploads/2024/07/Humans-and-the-Planet-Healthy-696x392-1.jpg'
            : props.route.params.categorie === 'health'
            ? 'https://www.radiooxygene.tn/wp-content/uploads/2024/07/download-17-952884-1613702774-1227612-1686693210.jpg'
            : 'https://www.radiooxygene.tn/wp-content/uploads/2024/10/Ajouter-un-titre.png',
      }}
      style={styles.backgroundImage}>
      <Block color="rgba(0,0,0,0.6)">
        {loading === true ? (
          <ActivityIndicator
            color="#00FFFF"
            size="large"
            style={{marginVertical: 200}}
          />
        ) : (
          <FlatList
            data={news}
            keyExtractor={(item, index) => index.toString()}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            renderItem={({item}) => (
              <Block marginTop={100}>
                <Block paddingHorizontal={sizes.padding}>
                  <Text white h4 align="right">
                    {item.title}
                  </Text>
                  <Text align="right" white>
                    {item.subtitle}
                  </Text>
                </Block>

                <Text
                  marginHorizontal={5}
                  gradient={gradients.primary}
                  style={{
                    fontStyle: 'italic',
                    marginTop: 5,
                  }}>
                  <FontAwesome name="clock-o" /> {item.date} {' | '}
                  {item.views && <FontAwesome name="eye" />}{' '}
                  {item.views && item.views + ' | '}
                  {item.readingTime && <FontAwesome name="bookmark" />}{' '}
                  {item.readingTime && item.readingTime}
                </Text>

                <WebView
                  ref={webViewRef}
                  injectedJavaScript={injectAutoplayScript}
                  source={{uri: item.newUri}} // Use the extracted video URL here
                  height={emission.dimension.rotated ? 410 : 202}
                  mediaPlaybackRequiresUserAction={false}
                  allowsInlineMediaPlayback={true}
                  allowsFullscreenVideo={true}
                />
                <Block paddingHorizontal={sizes.padding}>
                  <Text white style={{marginTop: 10}}>
                    {item.description.split('\n').map((line, index, lines) => {
                      // Check if the line contains a colon (:)
                      if (line?.includes(':')) {
                        // If it contains a colon, render it as bold
                        return (
                          <Text white key={index} h4 bold>
                            {line + '\n'}
                          </Text>
                        );
                      } else {
                        // Otherwise, render it with a bullet point if it's not the last line and not empty
                        return (
                          <Text white key={index}>
                            {index !== lines.length - 1 && line.trim() !== ''
                              ? `\u2022 ${line}\n`
                              : `${line}\n`}
                          </Text>
                        );
                      }
                    })}
                  </Text>

                  <Block
                    flex={0}
                    height={1}
                    marginVertical={sizes.sm}
                    marginTop={50}
                    center
                    gradient={['rgba(0,0,0,0)', 'white', 'rgba(0,0,0,0)']}
                  />

                  {(prevPost || nextPost) && (
                    <ScrollView
                      horizontal={true}
                      style={styles.container}
                      contentOffset={{x: 0, y: 0}} // Set initial content offset to leftmost position
                    >
                      {nextPost && (
                        <Block marginRight={21} style={styles.imageContainer}>
                          {newsComponents(nextPost)}
                        </Block>
                      )}
                      {prevPost && (
                        <Block style={styles.imageContainer}>
                          {newsComponents(prevPost)}
                        </Block>
                      )}
                    </ScrollView>
                  )}
                  <Text
                    color={'#C0C0C0'}
                    marginTop={'15%'}
                    marginBottom={10}
                    bold
                    center>
                    <FontAwesome name="wechat" size={15} color="#C0C0C0" />{' '}
                    {/* Icon */}
                    {t('app.fullRadioName') + ' ' + new Date().getFullYear()}
                  </Text>
                </Block>
              </Block>
            )}
          />
        )}
      </Block>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
  },
  imageContainer: {
    flexDirection: 'row',
  },
  backgroundImage: {
    flex: 1,
    resizeMode: 'cover', // or 'stretch' as per your requirement
    justifyContent: 'center',
  },
});

export default EmissionDetails;
