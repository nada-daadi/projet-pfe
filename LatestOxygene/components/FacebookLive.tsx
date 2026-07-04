import React, {useEffect, useState} from 'react';
import {FlatList, ActivityIndicator} from 'react-native';
import {WebView} from 'react-native-webview';
import Block from './Block';
import axios from 'axios';
import {useTheme} from '../hooks';
import TruncatedText from './CutText';
import {useSelector} from 'react-redux';

const FacebookLive = () => {
  const screenWidth = useSelector(
    (state) => state.languageReducer.dimension.width,
  );

  const {sizes} = useTheme();
  const [loading, setLoading] = useState(false);
  const [page, setPages] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [videos, setVideos] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    try {
      setLoading(true);
      const url = 'https://graph.facebook.com/v19.0/318382658290059/videos';
      if (page === null) {
        const today = new Date();
        const oneWeekAgo = new Date(today);
        oneWeekAgo.setDate(today.getDate() - 7);
        const params = {
          limit: 3,
          since: `${oneWeekAgo.toISOString().split('T')[0]}`, // Format as YYYY-MM-DD
          access_token:
            'EAA1I0xvXg2sBPW5E3YslG8LgYxkiuNqXJdecjlOhW8yyuZBKqMgnagpZAeQn95ZBzUr2ZCiWZAtzvgaKL2IxNBVTNM841K49WyHWfvpQbcxxEz6kZCZCLWKc3r37obZA9vFuyUZC3DDnEaZBZCqRJZByDCSGTMmd4SBGZCqQ0wgBHrLFw6JnYx7AUU8UpI2WHtXMJlgm5ZBP1M8xwWtbwYeMudMZA2z',
        };
        axios
          .get(url, {params})
          .then((response) => {
            setVideos(response.data.data);
            setPages(response.data.paging.next);
          })
          .catch((error) => {
            console.error('Error:', error);
          })
          .finally(() => {
            setLoading(false); // Set loading to false after fetching data
          });
      } else {
        if (page !== undefined)
          axios
            .get(page)
            .then((response) => {
              setVideos((prevVideos) => [...prevVideos, ...response.data.data]);
              setPages(response.data.paging.next);
            })
            .catch((error) => {
              console.error('Error:', error);
            })
            .finally(() => {
              setLoading(false); // Set loading to false after fetching data
            });
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const fetchDataRefresh = () => {
    try {
      setRefreshing(true);
      setLoading(true);
      const url = 'https://graph.facebook.com/v19.0/318382658290059/videos';
      const today = new Date();
      const oneWeekAgo = new Date(today);
      oneWeekAgo.setDate(today.getDate() - 7);
      const params = {
        limit: 3,
        since: `${oneWeekAgo.toISOString().split('T')[0]}`, // Format as YYYY-MM-DD
        access_token:
          'EAA1I0xvXg2sBPW5E3YslG8LgYxkiuNqXJdecjlOhW8yyuZBKqMgnagpZAeQn95ZBzUr2ZCiWZAtzvgaKL2IxNBVTNM841K49WyHWfvpQbcxxEz6kZCZCLWKc3r37obZA9vFuyUZC3DDnEaZBZCqRJZByDCSGTMmd4SBGZCqQ0wgBHrLFw6JnYx7AUU8UpI2WHtXMJlgm5ZBP1M8xwWtbwYeMudMZA2z',
      };
      axios
        .get(url, {params})
        .then((response) => {
          setVideos(response.data.data);
          setPages(response.data.paging.next);
        })
        .catch((error) => {
          console.error('Error:', error);
        })
        .finally(() => {
          setLoading(false); // Set loading to false after fetching data
          setRefreshing(false);
        });
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const renderVideoItem = ({item}) => {
    return (
      <Block marginHorizontal={5} card marginTop={sizes.sm}>
        <TruncatedText text={item.description} maxLength={100} />
        <WebView
          key={item.id}
          allowsFullscreenVideo={true}
          source={{
            uri: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
              `https://www.facebook.com/facebook/videos/${item.id}/`,
            )}&show_text=0&width=560&autoplay=false&fullscreen=true&allowfullscreen=false`,
          }}
          style={{
            height: screenWidth * 0.53,
            backgroundColor: 'transparent',
          }}
        />
      </Block>
    );
  };

  const renderFooter = () => {
    if (loading) {
      return <ActivityIndicator color="#00FFFF" style={{marginVertical: 10}} />;
    } else {
      return null;
    }
  };

  const handleEndReached = () => {
    if (!loading) {
      fetchData(); // Fetch more data when end of the list is reached
    }
  };

  return (
    <Block>
      {refreshing ? (
        <ActivityIndicator color="#00FFFF" />
      ) : (
        <FlatList
          onRefresh={fetchDataRefresh} // Trigger the refresh when user pulls down
          refreshing={refreshing} // Pass the refreshing state
          data={videos}
          renderItem={renderVideoItem}
          keyExtractor={(item) => item.id}
          ListFooterComponent={renderFooter}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.2}
        />
      )}
    </Block>
  );
};

export default FacebookLive;
