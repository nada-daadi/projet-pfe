import React, {useEffect, useMemo, useState} from 'react';
import {StyleSheet, TouchableOpacity, View} from 'react-native';
import {FontAwesome} from '@expo/vector-icons';
import {useNavigation} from '@react-navigation/native';
import Text from './Text';
import Image from './Image';
import AppCard from './AppCard';
import {useTheme, useTranslation} from '../hooks';

const skippedLeagues = ['Campeonato Brasileiro Serie A', 'Championship'];

const FootballHome = ({reduxObject, matches, topTeams}: any) => {
  const navigation = useNavigation();
  const {t} = useTranslation();
  const {colors} = useTheme();

  const normalizedMatches = useMemo(() => {
    if (Array.isArray(matches)) return matches;
    if (matches && typeof matches === 'object') {
      return Object.values(matches).flat();
    }
    return [];
  }, [matches]);

  const groupedMatches = useMemo(() => {
    return normalizedMatches.reduce((acc: any, match: any) => {
      const league = match?.competition?.name;
      if (!league || skippedLeagues.includes(league)) return acc;

      if (!acc[league]) acc[league] = [];
      acc[league].push(match);
      return acc;
    }, {});
  }, [normalizedMatches]);

  const hasMatches = Object.keys(groupedMatches).length > 0;
  const [activeTab, setActiveTab] = useState<'matches' | 'standings'>(
    hasMatches ? 'matches' : 'standings',
  );

  useEffect(() => {
    if (!hasMatches && activeTab === 'matches') {
      setActiveTab('standings');
    }
  }, [activeTab, hasMatches]);

  const formatTime = (time: string) => {
    const date = new Date(time);
    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  };

  const renderScore = (match: any) => {
    const home = match?.score?.fullTime?.home;
    const away = match?.score?.fullTime?.away;
    if (home === null || home === undefined || away === null || away === undefined) {
      return 'vs';
    }
    return `${home} - ${away}`;
  };

  const renderMatches = () => {
    if (!hasMatches) {
      return (
        <View style={[styles.emptyState, {borderColor: colors.light}]}>
          <FontAwesome name="calendar-o" size={18} color={colors.secondary} />
          <Text marginLeft={10} semibold color={colors.secondary}>
            {t('news.Sports')}
          </Text>
        </View>
      );
    }

    return Object.entries(groupedMatches).map(([league, leagueMatches]: any) => (
      <View key={league} style={[styles.leagueCard, {backgroundColor: colors.card, borderColor: colors.light, shadowColor: colors.shadow, shadowOpacity: 0.05, shadowOffset: {width: 0, height: 2}, shadowRadius: 8, elevation: 2}]}>
        <View style={styles.leagueHeader}>
          {leagueMatches?.[0]?.competition?.emblem ? (
            <Image
              source={{uri: leagueMatches[0].competition.emblem}}
              style={styles.leagueLogo}
              resizeMode="contain"
            />
          ) : (
            <View style={[styles.leagueLogoFallback, {backgroundColor: colors.primary}]} />
          )}
          <View style={{flex: 1}}>
            <Text bold size={14} color={colors.text} numberOfLines={1}>
              {league}
            </Text>
            <Text size={11} color={colors.secondary} numberOfLines={1}>
              {leagueMatches?.[0]?.area?.name}
            </Text>
          </View>
        </View>

        {leagueMatches.slice(0, 4).map((match: any) => (
          <View key={match.id} style={styles.matchRow}>
            <Text semibold size={11} color={colors.secondary} style={styles.matchTime}>
              {formatTime(match.utcDate)}
            </Text>
            <View style={styles.teamSide}>
              <Text
                semibold
                size={12}
                color={colors.text}
                numberOfLines={1}
                style={styles.teamName}>
                {reduxObject?.dimension?.rotated
                  ? match.homeTeam.name
                  : match.homeTeam.tla || match.homeTeam.shortName}
              </Text>
              <Image source={{uri: match.homeTeam.crest}} style={styles.teamLogo} />
            </View>
            <View style={[styles.scorePill, {backgroundColor: String(colors.primary) + '14'}]}>
              <Text bold size={12} color={colors.primary}>
                {renderScore(match)}
              </Text>
            </View>
            <View style={styles.teamSide}>
              <Image source={{uri: match.awayTeam.crest}} style={styles.teamLogo} />
              <Text
                semibold
                size={12}
                color={colors.text}
                numberOfLines={1}
                style={styles.teamName}>
                {reduxObject?.dimension?.rotated
                  ? match.awayTeam.name
                  : match.awayTeam.tla || match.awayTeam.shortName}
              </Text>
            </View>
          </View>
        ))}
      </View>
    ));
  };

  const renderStandings = () => {
    const leagues = [
      {title: 'La Liga', teams: topTeams?.[0]?.teams || []},
      {title: 'EPL', teams: topTeams?.[1]?.teams || []},
    ];

    return leagues.map((league) => (
      <AppCard
        key={league.title}
        radius={22}
        onPress={() =>
          (navigation as any).navigate('FootballClassments', {
            teams: league.teams,
            title: league.title,
          })
        }
        style={styles.standingOuter}
        contentStyle={[styles.standingCard, {borderColor: colors.light}]}>
        <View style={styles.standingHeader}>
          <View>
            <Text bold size={16} color={colors.text}>
              {league.title}
            </Text>
            <Text size={11} color={colors.secondary}>
              Top table
            </Text>
          </View>
          <FontAwesome name="angle-right" size={18} color={colors.primary} />
        </View>

        {league.teams.slice(0, 5).map((item: any, index: number) => (
          <View key={`${league.title}-${item?.team?.id || index}`} style={styles.tableRow}>
            <View style={[styles.rankBadge, {backgroundColor: String(colors.primary) + '14'}]}>
              <Text bold size={11} color={colors.primary}>
                {index + 1}
              </Text>
            </View>
            <Image source={{uri: item?.team?.crest}} style={styles.tableLogo} />
            <Text semibold size={12} color={colors.text} numberOfLines={1} style={styles.tableName}>
              {reduxObject?.dimension?.rotated
                ? item?.team?.name
                : item?.team?.tla || item?.team?.shortName}
            </Text>
            <Text bold size={12} color={colors.text}>
              {item?.points || 0}
            </Text>
          </View>
        ))}
      </AppCard>
    ));
  };

  return (
    <View>
      <View style={[styles.tabs, {backgroundColor: colors.background}]}>
        {[
          {key: 'matches', label: 'Matches', disabled: !hasMatches},
          {key: 'standings', label: 'Standings', disabled: false},
        ].map((tab: any) => {
          const selected = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              disabled={tab.disabled}
              activeOpacity={0.85}
              onPress={() => setActiveTab(tab.key)}
              style={[
                styles.tabButton,
                selected && {backgroundColor: colors.card, borderColor: colors.light},
              ]}>
              <Text
                semibold
                size={12}
                color={tab.disabled ? colors.gray : selected ? colors.text : colors.secondary}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.content}>
        {activeTab === 'matches' ? renderMatches() : renderStandings()}
      </View>

      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => {
          (navigation as any).navigate('Competitions');
        }}
        style={[styles.ctaButton, {backgroundColor: colors.primary}]}>
        <Text center bold white size={12}>
          {t('common.LoadingCompetitions')}
        </Text>
        <FontAwesome
          name="long-arrow-right"
          size={13}
          color={colors.white}
          style={styles.ctaIcon}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  tabs: {
    height: 44,
    borderRadius: 18,
    padding: 4,
    flexDirection: 'row',
  },
  tabButton: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    marginTop: 14,
  },
  emptyState: {
    minHeight: 86,
    borderWidth: 1,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  leagueCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 12,
    marginBottom: 12,
  },
  leagueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  leagueLogo: {
    width: 34,
    height: 34,
    marginRight: 10,
  },
  leagueLogoFallback: {
    width: 34,
    height: 34,
    borderRadius: 17,
    marginRight: 10,
  },
  matchRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
  },
  matchTime: {
    width: 42,
  },
  teamSide: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  teamName: {
    maxWidth: 66,
    marginHorizontal: 5,
  },
  teamLogo: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  scorePill: {
    minWidth: 48,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 6,
    paddingHorizontal: 8,
  },
  standingOuter: {
    marginBottom: 12,
  },
  standingCard: {
    padding: 14,
  },
  standingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  tableRow: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
  },
  rankBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tableLogo: {
    width: 26,
    height: 26,
    borderRadius: 13,
    marginLeft: 8,
    marginRight: 8,
  },
  tableName: {
    flex: 1,
  },
  ctaButton: {
    minHeight: 44,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    marginTop: 2,
  },
  ctaIcon: {
    marginLeft: 8,
  },
});

export default FootballHome;
