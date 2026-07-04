import React, {useState, useEffect} from 'react';
import {
  StyleSheet,
  FlatList,
  RefreshControl,
  View,
  TouchableOpacity,
} from 'react-native';
import {Block, Image, SkeletonList, SkeletonRect, SkeletonText, Text} from '.';
import {useTheme, useTranslation} from '../hooks';
import {useSelector} from 'react-redux';
import {FontAwesome5} from '@expo/vector-icons';
import {useNavigation} from '@react-navigation/native';

const FootballClassments: React.FC = (props) => {
  const {colors, sizes} = useTheme();
  const [loading, setLoading] = useState(false);
  const {t} = useTranslation();
  const navigation = useNavigation();

  const [refreshing, setRefreshing] = useState(false);
  const rotate = useSelector(
    (state) => state.languageReducer.dimension.rotated,
  );

  const teams = props.route.params.teams; // Use the teams data directly
  const title = props.route.params.title; // Use the teams data directly
  const teamColors = {
    'Arsenal FC': '#EF0107',
    'Aston Villa FC': '#670A35',
    'AFC Bournemouth': '#DA291C',
    'Brentford FC': '#D80A4A',
    'Brighton & Hove Albion FC': '#004B87',
    'Chelsea FC': '#034694',
    'Crystal Palace FC': '#0033A0',
    'Everton FC': '#003F6C',
    'Fulham FC': '#000000',
    'Liverpool FC': '#C8102E',
    'Luton Town FC': '#B4A20B',
    'Manchester City FC': '#6CABDD',
    'Manchester United FC': '#DA291C',
    'Newcastle United FC': '#241F20',
    'Nottingham Forest FC': '#8C1D40',
    'Sheffield United FC': '#E03A3E',
    'Tottenham Hotspur FC': '#0036B3',
    'West Ham United FC': '#7A4D7A',
    'Wolverhampton Wanderers FC': '#FDBD45',
    'Club Atlético de Madrid': '#F23D30',
    'FC Barcelona': '#A50044',
    'Real Betis Balompié': 'green',
    'Real Madrid CF': 'gold',
    'Real Sociedad de Fútbol': '#0B3D91',
    'Sevilla FC': '#E03A3E',
    'Valencia CF': '#FA8C0D',
    'Villarreal CF': '#F0E86F',
    'CA Osasuna': '#DA291C',
    'Rayo Vallecano de Madrid': '#C8102E',
    'Granada FC': '#D30B36',
    'Deportivo Alavés': '#004B87',
    'Cádiz CF': '#F9E5D1',
    'Elche CF': '#002F4D',
    'RCD Mallorca': 'orange',
    'RCD Espanyol de Barcelona': '#004C8C',
    'Getafe CF': '#003153',
    'Girona FC': '#C8102E',
    'RC Celta de Vigo': '#0033A0',
    'CD Leganés': '#004B87',
    'Athletic Club': '#C8102E',
    'Real Valladolid CF': '#005D3F',
    'UD Las Palmas': '#F6E51F',
    'Leicester City FC': '#003090',
    'Ipswich Town FC': '#003F6C',
    'Southampton FC': '#D71920',
  };

  useEffect(() => {
    // Initial loading logic if needed
    setLoading(false); // Set loading to false once data is available
  }, [teams]);

  const onRefresh = () => {
    setRefreshing(true);
    // In this case, we don't need to fetch data, but you can handle any other refresh logic if necessary
    setRefreshing(false);
  };

  const renderItem = ({item}) => (
    <Block row marginVertical={sizes.sm} style={styles.row}>
      <Text marginBottom={sizes.s} bold style={styles.cell}>
        {item.position === 1 ? (
          <Image
            source={require('../assets/icons/Trophy.png')}
            height={22}
            width={22}
          />
        ) : item.position === 2 ? (
          <Image
            source={require('../assets/icons/Second.png')}
            height={21}
            width={21}
          />
        ) : item.position === 3 ? (
          <Image
            source={require('../assets/icons/Third.png')}
            height={18}
            width={18}
          />
        ) : (
          <Text>{item.position}</Text>
        )}
      </Text>
      <TouchableOpacity
        style={[styles.cell, {marginLeft: -5}]}
        activeOpacity={0.1}
        onPress={() => {
          navigation.navigate('TeamDetails', {id: item.team.id});
        }}>
        <Block row align="center" width={100}>
          <Image height={30} width={30} source={{uri: item.team.crest}} />
          <Text
            center
            marginLeft={5}
            color={teamColors[item.team.name] || colors.text}
            bold>
            {rotate ? item.team.name : item.team.tla}
          </Text>
        </Block>
      </TouchableOpacity>

      <Text marginLeft={rotate ? '5%' : '10%'} semibold style={styles.cell}>
        {item.playedGames}
      </Text>
      <Text semibold style={styles.cell}>
        {item.won}
      </Text>
      <Text semibold style={styles.cell}>
        {item.draw}
      </Text>
      <Text semibold style={styles.cell}>
        {item.lost}
      </Text>
      <Text semibold style={styles.cell}>
        {item.goalDifference}
      </Text>
      <Text bold style={styles.cell}>
        {item.points}
      </Text>
    </Block>
  );

  const renderHeader = () => {
    return !rotate ? (
      <View style={{backgroundColor: colors.card, paddingTop: '10%'}}>
        <View style={styles.imageContainer}>
          <TouchableOpacity
            style={styles.icon}
            onPress={() => {
              navigation.goBack();
            }}>
            <FontAwesome5 name="arrow-left" size={20} color={colors.text} />
            <Text marginLeft={sizes.s} semibold size={12}>
              {t('common.goBack')}
            </Text>
          </TouchableOpacity>

          <Image
            radius={0}
            height={40}
            width={title === 'La Liga' ? 40 : 90}
            source={{
              uri:
                title === 'La Liga'
                  ? 'https://crests.football-data.org/laliga.png'
                  : 'https://crests.football-data.org/PL.png',
            }}
          />
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: sizes.s,
            backgroundColor: colors.card,
          }}>
          <Text bold style={styles.cell}>
            Pos
          </Text>

          <Text bold marginLeft={15} marginRight={-25}>
            Team
          </Text>
          <Text bold style={styles.cell}></Text>
          <Text bold style={styles.cell}>
            P
          </Text>
          <Text color={colors.success} bold style={styles.cell}>
            W
          </Text>
          <Text color={colors.warning} bold style={styles.cell}>
            D
          </Text>
          <Text color={colors.danger} bold style={styles.cell}>
            L
          </Text>
          <Text bold style={styles.cell}>
            +/-
          </Text>
          <Text bold style={styles.cell}>
            PTS
          </Text>
        </View>
      </View>
    ) : (
      <View style={{backgroundColor: colors.card, paddingTop: '1%'}}>
        <View style={styles.imageContainer}>
          <TouchableOpacity
            style={styles.icon}
            onPress={() => {
              navigation.goBack();
            }}>
            <FontAwesome5 name="arrow-left" size={20} color={colors.text} />
            <Text marginLeft={sizes.s} semibold size={12}>
              {t('common.goBack')}
            </Text>
          </TouchableOpacity>

          <Image
            radius={0}
            height={50}
            width={title === 'La Liga' ? 50 : 120}
            source={{
              uri:
                title === 'La Liga'
                  ? 'https://crests.football-data.org/laliga.png'
                  : 'https://crests.football-data.org/PL.png',
            }}
          />
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: sizes.s,
          }}>
          <Text bold style={styles.cell}>
            Pos
          </Text>
          <Text bold style={styles.cell} marginLeft={10} marginRight={'2.5%'}>
            Team
          </Text>
          <Text bold style={styles.cell}>
            Played
          </Text>
          <Text color={colors.success} bold style={styles.cell}>
            Won
          </Text>
          <Text color={colors.warning} bold style={styles.cell}>
            Draw
          </Text>
          <Text color={colors.danger} bold style={styles.cell}>
            Lost
          </Text>
          <Text bold style={styles.cell}>
            +/-
          </Text>
          <Text bold style={styles.cell}>
            PTS
          </Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SkeletonList
        itemCount={8}
        contentPaddingHorizontal={sizes.s}
        contentPaddingVertical={sizes.s}
        renderItemSkeleton={() => (
          <Block row marginVertical={sizes.sm} style={styles.row} pointerEvents="none">
            <SkeletonRect width={20} height={20} borderRadius={6} />
            <Block row align="center" width={100} style={{marginLeft: 12}}>
              <SkeletonRect width={30} height={30} borderRadius={15} />
              <SkeletonRect width={50} height={10} borderRadius={6} style={{marginLeft: 6}} />
            </Block>
            <SkeletonText lineCount={1} width={140} height={10} style={{marginLeft: 10}} />
          </Block>
        )}
      />
    );
  }

  const renderFooter = () => (
    <Text
      color={'#C0C0C0'}
      marginVertical={'10%'}
      marginBottom={sizes.m}
      bold
      center>
      <FontAwesome5 name="rocketchat" size={15} color="#C0C0C0" /> {/* Icon */}
      {t('app.fullRadioName') + ' ' + new Date().getFullYear()}
    </Text>
  );

  return (
    <Block>
      {renderHeader()}
      <FlatList
        data={teams}
        keyExtractor={(item) => item.team.id.toString()}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={{marginTop: sizes.s}}
        renderItem={renderItem}
        ListFooterComponent={renderFooter}
      />
    </Block>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cell: {
    flex: 1,
    textAlign: 'center',
  },
  imageContainer: {
    alignItems: 'center', // Center horizontally
    justifyContent: 'center', // Center vertically (if necessary)
  },
  icon: {
    position: 'absolute', // Position the icon absolutely within the container
    left: 10, // Align to the left
    flexDirection: 'row',
  },
});

export default FootballClassments;
