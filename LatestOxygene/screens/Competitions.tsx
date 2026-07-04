import {FontAwesome} from '@expo/vector-icons';
import {Block, Text} from '../components';
import {useNavigation} from '@react-navigation/native';
import React from 'react';
import {FlatList, StyleSheet, Image, TouchableOpacity} from 'react-native';
import {useTheme, useTranslation} from '@/hooks';
import {Video} from 'expo-av';

const competitions2 = [
  {
    id: '2',
    name: 'La Liga',
    logo: {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/08/LaLiga.jpg',
    },
    competition: 'PD',
    emblem: 'https://crests.football-data.org/laliga.png',
  },
  {
    id: '0',
    name: 'Serie A',
    logo: {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/09/enilive_hero_02-comunicato_horizontal-16-9.webp',
    },
    competition: 'SA',
    emblem: 'https://crests.football-data.org/SA.png',
  },
  {
    id: '1',
    name: 'Bundesliga',
    logo: {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/09/BL_Teaser_BL-Logo_Pitch_HD.jpg',
    },
    competition: 'BL1',
    emblem: 'https://crests.football-data.org/BL1.png',
  },
  {
    id: '2',
    name: 'Ligue 1',
    logo: {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/09/457774785_8569827896370335_6350204889409558860_n.jpg',
    },
    competition: 'FL1',
    emblem: 'https://crests.football-data.org/FL1.png',
  },
  {
    id: '2',
    name: 'Liga Portugal',
    logo: {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/09/Portugal.webp',
    },
    competition: 'PPL',
    emblem: 'https://crests.football-data.org/PPL.png',
  },
  {
    id: '2',
    name: 'EURO',
    logo: {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/09/Euro.webp',
    },
    competition: 'EC',
    emblem: 'https://crests.football-data.org/ec.png',
  },
  {
    id: '2',
    name: 'World Cup',
    logo: {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/09/World-Cup.webp',
    },
    competition: 'WC',
    emblem: 'https://crests.football-data.org/qatar.png',
  },
];

const competitions = [
  {
    id: '0',
    name: 'UEFA Champions League',
    logo: {uri: 'https://crests.football-data.org/ELC.png'},
    competition: 'CL',
    emblem: 'https://crests.football-data.org/CL.png',
  },

  {
    id: '1',
    name: 'Premier League',
    logo: {
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/09/346131255_640826274619971_8606878868970350039_n.jpg',
    },
    competition: 'PL',
    emblem: 'https://crests.football-data.org/PL.png',
  },
];
const Competitions = () => {
  const {colors} = useTheme();
  const navigation = useNavigation();
  const {t} = useTranslation();

  const renderCompetition = ({item, index}) => {
    return (
      <TouchableOpacity
        style={[
          styles.card,
          {
            shadowColor: 'white',
            shadowOffset: {
              width: 0,
              height: 2,
            },
            shadowOpacity: 0.25,
            shadowRadius: 3.84,
            elevation: 5,
            backgroundColor: colors.card,
          },
        ]}
        onPress={() =>
          navigation.navigate('CompetitionDetails', {
            competitionId: item.competition,
            emblem: item.emblem,
            name: item.name,
          })
        }>
        <Image
          source={item.logo}
          style={[styles.logo, {shadowColor: colors.text}]}
        />
      </TouchableOpacity>
    );
  };

  const renderChampionsLeague = () => {
    return (
      <Block margin={10}>
        {competitions.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.fullWidthCard}
            onPress={() =>
              navigation.navigate('CompetitionDetails', {
                competitionId: item.competition,
                emblem: item.emblem,
                name: item.name,
              })
            }>
            {index === 0 ? (
              <Video
                source={require('../assets/videos/UEFA.mp4')}
                style={styles.fullWidthVideo}
                resizeMode="cover"
                shouldPlay
                isLooping
                isMuted
              />
            ) : (
              <Image
                resizeMode="stretch"
                source={item.logo}
                style={[styles.logo, {marginTop: 20}]}
              />
            )}
          </TouchableOpacity>
        ))}
      </Block>
    );
  };

  return (
    <Block>
      <FlatList
        data={competitions2}
        renderItem={renderCompetition}
        keyExtractor={(item) => item.id}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        columnWrapperStyle={styles.row}
        ListHeaderComponent={() => renderChampionsLeague()}
        ListFooterComponent={() => {
          return (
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
          );
        }}
      />
    </Block>
  );
};

const styles = StyleSheet.create({
  row: {
    flex: 1,
    justifyContent: 'space-between',
    marginVertical: 8,
  },
  card: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 8,
    borderRadius: 10,
  },
  logo: {
    width: '100%',
    height: 165,
    borderRadius: 10,
  },
  fullWidthCard: {
    width: '100%',
    borderRadius: 10,
    overflow: 'hidden',
  },
  fullWidthVideo: {
    width: '100%',
    height: 200,
    borderRadius: 10,
  },
});

export default Competitions;
