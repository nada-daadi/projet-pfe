import React from 'react';
import {View} from 'react-native';
import Image from './Image';
import Text from './Text';
import Block from './Block';
import {useTheme} from '@/hooks';
import {FontAwesome} from '@expo/vector-icons';
import LottieView from 'lottie-react-native';

const FootballArticleMatches = ({matches, rotated}) => {
  const {sizes} = useTheme();

  const formatTime = (time) => {
    const date = new Date(time);
    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false, // 24-hour format
    });
  };
  const groupedMatches = matches.reduce((acc, match) => {
    const league = match.competition.name;

    // Skip the Brazilian and English leagues
    if (
      league === 'Campeonato Brasileiro Série A' ||
      league === 'Championship'
    ) {
      return acc;
    }

    // Group the remaining matches
    if (!acc[league]) {
      acc[league] = [];
    }
    acc[league].push(match);
    return acc;
  }, {});

  return (
    <Block card padding={0} marginTop={sizes.sm}>
      <View style={{position: 'relative'}}>
        <Image
          background
          resizeMode="cover"
          radius={sizes.cardRadius}
          source={{
            uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/08/Lifelike_Vision_Create_a_vibrant_and_dynamic_background_image_2.jpg',
          }}>
          <View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.3)', // Tint with black and 50% opacity
              borderRadius: sizes.cardRadius,
            }}
          />
          <View style={{position: 'relative', zIndex: 1, marginTop: 10}}>
            {Object.entries(groupedMatches).map(([league, matches]) => (
              <View
                key={league}
                style={{marginBottom: 20, marginHorizontal: 5}}>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginBottom: 10,
                  }}>
                  <Image
                    source={{uri: matches[0].competition.emblem}}
                    style={{
                      width: 40,
                      height: 40,
                      marginRight: 5,
                      padding: 10,
                      backgroundColor:
                        matches[0].area.name === 'Europe'
                          ? 'white'
                          : 'transparent',
                    }}
                  />
                  <Text size={18} white bold>
                    {matches[0].area.name}
                  </Text>
                </View>
                {matches.map((match) => (
                  <View
                    key={match.id}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between', // Ensure even spacing between items
                      marginVertical: 5,
                    }}>
                    <Text
                      marginRight={5}
                      style={{width: 35, textAlign: 'left'}}
                      color={'white'}
                      size={13}>
                      {formatTime(match.utcDate)}
                    </Text>

                    <Block
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        flex: 1, // Ensures home team and icon take the full available space
                      }}>
                      <Text
                        center
                        style={{flex: 1}}
                        color={'white'}
                        size={16}
                        bold>
                        {rotated ? match.homeTeam.name : match.homeTeam.tla}
                      </Text>
                      <Image
                        source={{uri: match.homeTeam.crest}}
                        style={{width: 30, height: 30}}
                      />
                    </Block>

                    <Text
                      style={{width: 50, textAlign: 'center'}}
                      color={'white'}
                      size={16}
                      bold>
                      {match.score.fullTime.home && match.score.fullTime.home}
                      {' ' + '-' + ' '}
                      {match.score.fullTime.away && match.score.fullTime.away}
                    </Text>

                    <Block
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        flex: 1, // Ensures away team and icon take the full available space
                      }}>
                      <Image
                        source={{uri: match.awayTeam.crest}}
                        style={{width: 30, height: 30, marginRight: 10}}
                      />
                      <Block
                        style={{
                          alignItems: 'center',
                        }}
                        center>
                        <Text
                          style={{justifyContent: 'center'}}
                          color={'white'}
                          size={16}
                          bold>
                          {rotated ? match.awayTeam.name : match.awayTeam.tla}
                        </Text>
                      </Block>
                    </Block>

                    {/* Match Status Column */}
                    <Text
                      center
                      style={{
                        width: 30, // Fixed width for the status column

                        color: 'white',
                      }}
                      size={14}
                      bold>
                      {match.status === 'FINISHED' ? (
                        <FontAwesome name="check" size={20} color={'lime'} />
                      ) : match.status === 'IN_PLAY' ? (
                        <LottieView
                          source={require('../assets/videos/Live.json')}
                          autoPlay={true}
                          loop={true}
                          style={{
                            width: 25,
                            height: 25,
                          }}
                        />
                      ) : match.status === 'PAUSED' ? (
                        <Block padding={0}>
                          <LottieView
                            source={require('../assets/videos/Paused.json')}
                            autoPlay={true}
                            loop={true}
                            style={{
                              bottom: -29,
                              width: 80,
                              height: 80,
                            }}
                          />
                        </Block>
                      ) : (
                        <FontAwesome color={'white'} name="clock-o" size={20} />
                      )}
                    </Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        </Image>
      </View>
    </Block>
  );
};

export default FootballArticleMatches;
