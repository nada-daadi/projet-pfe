import React from 'react';
import Text from './Text';
import Block from './Block';
import Image from './Image';
import {useTheme} from '../hooks';
import {TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';

const FootballRanking = ({topTeams, rotated, title}) => {
  const {sizes} = useTheme();
  const navigation = useNavigation();
  const teams = topTeams?.slice(0, 5);

  const CARD_WIDTH = (sizes.width - sizes.padding * 2 - sizes.sm) / 2;

  // Determine colors based on league and ranking
  const getTeamColor = (index) => {
    return index === 0 ? 'gold' : index < 3 ? 'red' : 'white'; // Top 3 teams in La Liga are gold, others are white
  };

  return (
    <Block
      card
      width={CARD_WIDTH + sizes.sm}
      white
      padding={0}
      marginTop={sizes.sm}>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() =>
          navigation.navigate('FootballClassments', {
            teams: topTeams,
            title,
          })
        }>
        <Image
          background
          resizeMode="cover"
          height={250}
          radius={sizes.cardRadius}
          source={{
            uri:
              title === 'La Liga'
                ? 'https://www.radiooxygene.tn/wp-content/uploads/2024/08/LaLiga.jpg'
                : 'https://www.radiooxygene.tn/wp-content/uploads/2024/08/newFile-1.webp',
          }}>
          <Block color={'rgba(0,0,0,0.3)'} padding={sizes.sm}>
            <Text h4 white marginBottom={sizes.s}>
              {title}
            </Text>
            {topTeams &&
              teams.map((team, index) => (
                <View
                  key={team.team.id}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    position: 'relative',
                    marginVertical: 2,
                  }}>
                  {index === 0 ? (
                    <Image
                      marginLeft={-8}
                      source={require('../assets/icons/Trophy.png')}
                      height={25}
                      width={25}
                    />
                  ) : index === 1 ? (
                    <Image
                      marginLeft={-7}
                      source={require('../assets/icons/Second.png')}
                      height={25}
                      width={25}
                    />
                  ) : index === 2 ? (
                    <Image
                      marginLeft={-7}
                      source={require('../assets/icons/Third.png')}
                      height={24}
                      width={24}
                    />
                  ) : (
                    <Text size={14} color={getTeamColor(index)} bold>
                      {index + 1}.
                    </Text>
                  )}

                  <Image
                    source={{uri: team.team.crest}}
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: 15,
                      marginRight: 10,
                    }}
                  />
                  <Text center size={14} color={getTeamColor(index)} bold>
                    {rotated ? team.team.name : team.team.tla}
                  </Text>
                  <Text
                    center
                    size={16}
                    color={getTeamColor(index)}
                    bold
                    style={{
                      position: 'absolute',
                      right: 0,
                    }}>
                    {'(' + team.points + ')'}
                  </Text>
                </View>
              ))}
          </Block>
        </Image>
      </TouchableOpacity>
    </Block>
  );
};

export default FootballRanking;
