import {FontAwesome5} from '@expo/vector-icons';
import {Block, SkeletonList, SkeletonRect, SkeletonText, Text} from '../components';
import {useNavigation} from '@react-navigation/native';
import React, {useEffect, useState} from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
} from 'react-native';
import {useTheme, useTranslation} from '@/hooks';
import {useSelector} from 'react-redux';

interface TeamHeader {
  url?: string;
  name?: string;
  crest?: string;
}

const TeamDetails = (props: any) => {
  const [loading, setLoading] = useState(true);
  const [id, setId] = useState(props.route.params.id);
  const [data, setData] = useState<any[]>([]);
  const dimensions = useSelector((state: any) => state.languageReducer.dimension);

  const [header, setHeader] = useState<TeamHeader>({});
  const {t} = useTranslation();

  const navigation = useNavigation<any>();
  const {colors, sizes} = useTheme();

  const MatchItem = ({item}: {item: any}) => {
    const {homeTeam, awayTeam, score, utcDate, status, competition} = item;

    return (
      <View style={styles.matchContainer}>
        <View style={styles.teamContainer}>
          <TouchableOpacity
            style={styles.teamLogo}
            onPress={() => {
              homeTeam.id !== id && fetchMatches(homeTeam.id);
            }}>
            <Image source={{uri: homeTeam.crest}} style={styles.teamLogo} />
            <Text center bold numberOfLines={2}>
              {homeTeam.name}
            </Text>
          </TouchableOpacity>
        </View>
        <Block marginTop={'-5%'} style={styles.scoreContainer}>
          <Block
            style={
              competition.code === 'FL1' ||
              competition.code === 'SA' ||
              competition.code === 'PPL' ||
              competition.code === 'PD'
                ? {}
                : {backgroundColor: 'white', borderRadius: 10}
            }
            paddingHorizontal={10}
            marginTop={dimensions.rotated ? 20 : 0}
            paddingVertical={10}>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('CompetitionDetails', {
                  competitionId: competition.code,
                  emblem: competition.emblem,
                  name: competition.name,
                })
              }>
              <Image
                width={
                  competition.code === 'PL'
                    ? 70
                    : competition.code === 'PD'
                    ? 40
                    : 60
                }
                height={
                  competition.code === 'PL'
                    ? 40
                    : competition.code === 'PD'
                    ? 40
                    : 60
                }
                source={{uri: competition.emblem}}
              />
            </TouchableOpacity>
          </Block>
          <Text
            color={
              score.winner === 'DRAW'
                ? 'orange'
                : !score.winner
                ? ''
                : item[
                    item.score.winner?.toLowerCase().replace('_team', 'Team')
                  ]?.id === id
                ? '#5edc1f'
                : 'red'
            }
            marginTop={15}
            marginBottom={5}
            bold
            h5>
            {score.fullTime.home} - {score.fullTime.away}
          </Text>
          <Text bold marginTop={3}>
            {new Date(utcDate).toLocaleDateString()}
          </Text>
        </Block>
        <View style={styles.teamContainer}>
          <TouchableOpacity
            style={styles.teamLogo}
            onPress={() => {
              awayTeam.id !== id && fetchMatches(awayTeam.id);
            }}>
            <Image source={{uri: awayTeam.crest}} style={styles.teamLogo} />
            <Text bold numberOfLines={2} center>
              {awayTeam.name}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  useEffect(() => {
    fetchMatches(props.route.params.id);
    // Initial loading logic if needed
    // Set loading to false once data is available
  }, []);

  const fetchMatches = async (id: number) => {
    setLoading(true);
    setId(id);
    const url = 'https://api.football-data.org/v4/teams/' + id + '/matches';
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
      setHeader({
        url: data.matches[0].competition.emblem,
        name:
          data.matches[0].homeTeam.id === id
            ? data.matches[0].homeTeam.name
            : data.matches[0].awayTeam.name,
        crest:
          data.matches[0].homeTeam.id === id
            ? data.matches[0].homeTeam.crest
            : data.matches[0].awayTeam.crest,
      });
      setData(data.matches);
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
        setHeader({
          url: data.matches[0].competition.emblem,
          name:
            data.matches[0].homeTeam.id === id
              ? data.matches[0].homeTeam.name
              : data.matches[0].awayTeam.name,
          crest:
            data.matches[0].homeTeam.id === id
              ? data.matches[0].homeTeam.crest
              : data.matches[0].awayTeam.crest,
        });
        setData(data.matches);
        setLoading(false);
      } catch {
        setLoading(false);
        console.error('Error fetching matches:', error);
      }
    }
  };

  const renderHeader = () => {
    return (
      <View
        style={{
          backgroundColor: colors.card,
          paddingTop: dimensions.rotated ? '1%' : '12%',
        }}>
        <TouchableOpacity
          onPress={() => {
            navigation.goBack();
          }}>
          <Text marginLeft={sizes.s} semibold size={12}>
            <FontAwesome5 name="arrow-left" size={13} color={colors.text} />
            {'  '}
            {t('common.goBack')}
          </Text>
        </TouchableOpacity>
        <Text
          bold
          marginTop={0}
          center
          paddingVertical={sizes.s}
          marginBottom={sizes.s}>
          <Image height={35} width={35} source={{uri: header.crest}} />
          {' ' + header.name}
        </Text>
      </View>
    );
  };

  return (
    <Block>
      {loading ? (
        <SkeletonList
          itemCount={6}
          contentPaddingHorizontal={sizes.s}
          contentPaddingVertical={sizes.s}
          ListHeaderComponent={
            <View pointerEvents="none" style={{paddingTop: dimensions.rotated ? 6 : 24, paddingBottom: sizes.s}}>
              <SkeletonText lineCount={1} width={'32%'} style={{marginBottom: sizes.s}} />
              <View style={{alignItems: 'center'}}>
                <SkeletonRect width={42} height={42} borderRadius={21} style={{marginBottom: 8}} />
                <SkeletonRect width={160} height={16} borderRadius={8} />
              </View>
            </View>
          }
          renderItemSkeleton={() => (
            <View
              pointerEvents="none"
              style={[
                styles.matchContainer,
                {
                  backgroundColor: colors.card,
                  borderBottomColor: colors.light,
                },
              ]}>
              <View style={styles.teamContainer}>
                <SkeletonRect width={40} height={40} borderRadius={20} style={{marginBottom: 6}} />
                <SkeletonText lineCount={2} width={[90, 70]} height={10} />
              </View>

              <View style={styles.scoreContainer}>
                <SkeletonRect width={58} height={26} borderRadius={8} style={{marginBottom: 8}} />
                <SkeletonRect width={70} height={12} borderRadius={6} />
              </View>

              <View style={styles.teamContainer}>
                <SkeletonRect width={40} height={40} borderRadius={20} style={{marginBottom: 6}} />
                <SkeletonText lineCount={2} width={[90, 70]} height={10} />
              </View>
            </View>
          )}
        />
      ) : (
        <Block>
          {renderHeader()}
          <FlatList
            data={data}
            keyExtractor={(item: any) => item.id.toString()}
            renderItem={({item}) => <MatchItem item={item} />}
            contentContainerStyle={styles.listContainer}
          />
        </Block>
      )}
    </Block>
  );
};

const styles = StyleSheet.create({
  listContainer: {
    padding: 10,
  },
  matchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 10,
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  teamContainer: {
    marginBottom: 40,
    alignItems: 'center',
    flex: 1,
  },
  teamLogo: {
    minWidth: 100,
    width: 40,
    height: 40,
    resizeMode: 'contain',
    marginRight: 10,
  },
  scoreContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
});

export default TeamDetails;
