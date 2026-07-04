import React, {useEffect, useState} from 'react';
import {
  FlatList,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useTheme, useTranslation} from '@/hooks';
import {
  Block,
  Button,
  Image,
  SkeletonList,
  SkeletonRect,
  SkeletonText,
  Text,
} from '../components';
import {FontAwesome, FontAwesome5} from '@expo/vector-icons';
import {SvgUri} from 'react-native-svg';
import {useSelector} from 'react-redux';

const CompetitionsDetails = (props) => {
  const {colors, sizes} = useTheme();
  const [matches, setMatches] = useState([]);
  const dimensions = useSelector((state) => state.languageReducer.dimension);

  const navigation = useNavigation();
  const {t} = useTranslation();
  const [loading, setLoading] = useState(true);

  const fetchMatches = async () => {
    const url =
      'https://api.football-data.org/v4/competitions/' +
      props.route.params.competitionId +
      '/matches';
    const token = '86fd3b02d40e4780b85f3e006ac7f46f';

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'X-Auth-Token': token,
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json();
      if (
        props.route.params.competitionId === 'WC' ||
        props.route.params.competitionId === 'EC'
      ) {
        const filteredMatches = data.matches.sort(
          (b, a) => new Date(a.utcDate) - new Date(b.utcDate),
        );
        setMatches(filteredMatches);
      } else {
        const filtered = data.matches.filter(
          (match) => match.season.currentMatchday === match.matchday,
        );
        const filteredMatches = filtered.sort(
          (a, b) => new Date(a.utcDate) - new Date(b.utcDate),
        );

        setMatches(filteredMatches);
      }
      setLoading(false);
    } catch (error) {
      try {
        const token1 = '3e5ebf7cbe7c4522b9b85e5ba9f9ccbe';

        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'X-Auth-Token': token1,
            'Content-Type': 'application/json',
          },
        });
        const data = await response.json();
        if (
          props.route.params.competitionId === 'WC' ||
          props.route.params.competitionId === 'EC'
        ) {
          const filteredMatches = data.matches.sort(
            (b, a) => new Date(a.utcDate) - new Date(b.utcDate),
          );
          setMatches(filteredMatches);
        } else {
          const filtered = data.matches.filter(
            (match) => match.season.currentMatchday === match.matchday,
          );
          const filteredMatches = filtered.sort(
            (a, b) => new Date(a.utcDate) - new Date(b.utcDate),
          );

          setMatches(filteredMatches);
        }
        setLoading(false);
      } catch (error) {
        setLoading(false);
        console.error('Error fetching matches:', error);
      }
    }
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  const renderMatchItem = ({item}) => {
    const {homeTeam, awayTeam, score, utcDate} = item;
    const formattedDate = new Date(utcDate).toLocaleDateString('en-GB'); // dd/mm/yyyy format
    const formattedTime = new Date(utcDate).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false, // 24-hour format
    });

    return homeTeam.shortName ? (
      <Block card style={styles.matchContainer}>
        {(props.route.params.competitionId === 'WC' ||
          props.route.params.competitionId === 'EC') && (
          <Text bold>{item.stage}</Text>
        )}
        {(props.route.params.competitionId === 'WC' ||
          props.route.params.competitionId === 'EC') &&
          item.score.duration && (
            <Text marginTop={3} semibold>
              {item.score.duration}
            </Text>
          )}
        {props.route.params.competitionId === 'CL' && (
          <Text marginTop={3} semibold>
            {item.stage}
          </Text>
        )}
        <Block row marginTop={20} align="center" justify="space-between">
          {/* Home Team */}
          <Block
            style={{
              justifyContent: 'flex-end',
            }}
            row
            align="center">
            <TouchableOpacity
              onPress={() => {
                navigation.navigate('TeamDetails', {id: homeTeam.id});
              }}>
              <Text center semibold style={styles.teamName}>
                {homeTeam.name}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                navigation.navigate('TeamDetails', {id: homeTeam.id});
              }}>
              {homeTeam?.crest?.slice(-3) === 'svg' ? (
                <SvgUri
                  width="30"
                  height="30"
                  uri={homeTeam.crest}
                  style={{marginRight: 8, marginHorizontal: 8}}
                />
              ) : (
                <Image source={{uri: homeTeam.crest}} style={styles.teamLogo} />
              )}
            </TouchableOpacity>
          </Block>

          {/* Score */}
          <Text marginHorizontal={10} bold style={styles.score}>
            {score.fullTime.home} - {score.fullTime.away}
          </Text>

          {/* Away Team */}
          <Block row align="center" style={styles.teamInfo}>
            <TouchableOpacity
              onPress={() => {
                navigation.navigate('TeamDetails', {id: awayTeam.id});
              }}>
              {awayTeam?.crest?.slice(-3) === 'svg' ? (
                <SvgUri
                  width="30"
                  height="30"
                  uri={awayTeam.crest}
                  style={{marginRight: 8, marginHorizontal: 8}}
                />
              ) : (
                <Image source={{uri: awayTeam.crest}} style={styles.teamLogo} />
              )}
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                navigation.navigate('TeamDetails', {id: awayTeam.id});
              }}>
              <Text center semibold style={styles.teamName}>
                {awayTeam.name}
              </Text>
            </TouchableOpacity>
          </Block>
        </Block>

        {/* Date and Time */}
        <Block marginTop={10}>
          <Text center semibold>
            {formattedDate}
          </Text>
          <Text marginTop={10} center bold>
            <FontAwesome size={15} name="clock-o" /> {formattedTime}
          </Text>
        </Block>
      </Block>
    ) : null;
  };

  return (
    <Block>
      {loading ? (
        <SkeletonList
          itemCount={5}
          contentPaddingHorizontal={sizes.s}
          contentPaddingVertical={sizes.s}
          ListHeaderComponent={
            <View pointerEvents="none" style={{marginTop: dimensions.rotated ? 5 : 30}}>
              <View style={{marginBottom: 20}}>
                <SkeletonText lineCount={1} width={'45%'} />
              </View>
              <View style={{alignItems: 'center', marginBottom: 16}}>
                <SkeletonRect width={90} height={70} borderRadius={10} />
                <SkeletonText lineCount={1} width={140} style={{marginTop: 10}} />
              </View>
            </View>
          }
          renderItemSkeleton={() => (
            <Block card style={styles.matchContainer} pointerEvents="none">
              <SkeletonText lineCount={1} width={'35%'} />
              <View style={{marginTop: 20, width: '100%', alignItems: 'center'}}>
                <SkeletonRect width={'100%'} height={30} borderRadius={8} />
              </View>
              <SkeletonText lineCount={1} width={'40%'} style={{marginTop: 12}} />
            </Block>
          )}
        />
      ) : (
        <Block>
          <Block
            color={colors.card}
            style={{minHeight: dimensions.rotated ? 60 : 80}}
            paddingHorizontal={sizes.padding}>
            <Button
              style={{marginTop: dimensions.rotated ? 5 : 30}}
              row
              flex={0}
              justify="flex-start"
              onPress={() => navigation.goBack()}>
              <FontAwesome5 name="arrow-left" size={15} color={colors.text} />

              <Text h5 marginLeft={sizes.s}>
                {props.route.params.name}
              </Text>
            </Button>
          </Block>
          <FlatList
            showsVerticalScrollIndicator={false}
            data={matches}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderMatchItem}
            ListHeaderComponent={
              <Block
                style={{alignItems: 'center'}}
                marginBottom={10}
                marginTop={'5%'}
                center>
                <Block
                  style={{
                    backgroundColor: 'white',
                    borderRadius: 10,
                    shadowColor: colors.shadow,
                    shadowOffset: {
                      width: sizes.shadowOffsetWidth,
                      height: sizes.shadowOffsetHeight,
                    },
                    shadowOpacity: sizes.shadowOpacity,
                    shadowRadius: sizes.shadowRadius,
                    elevation: sizes.elevation,
                  }}
                  paddingHorizontal={10}>
                  <Image
                    source={{uri: props.route.params.emblem}}
                    width={props.route.params.competitionId === 'PL' ? 120 : 70}
                    radius={0}
                    style={{marginVertical: 10, borderRadius: 0}}
                    height={70}
                  />
                </Block>
                {props.route.params.competitionId !== 'WC' &&
                  props.route.params.competitionId !== 'EC' && (
                    <Text bold h5 marginVertical={10}>
                      {matches[0].matchday === 1
                        ? t('common.matchday1', {matchday: matches[0].matchday})
                        : t('common.matchday2', {
                            matchday: matches[0].matchday,
                          })}
                    </Text>
                  )}
              </Block>
            }
          />
        </Block>
      )}
    </Block>
  );
};

const styles = StyleSheet.create({
  matchContainer: {
    marginBottom: 16,
    marginHorizontal: 10,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  teamLogo: {
    width: 30,
    height: 30,
    marginRight: 8,
    marginHorizontal: 8,
  },
  teamName: {maxWidth: 90},
  score: {
    fontSize: 18,
    fontWeight: 'bold',
    marginVertical: 8,
  },
});

export default CompetitionsDetails;
