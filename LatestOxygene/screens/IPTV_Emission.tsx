import React, {useEffect} from 'react';
import {TouchableOpacity, StyleSheet, FlatList, View} from 'react-native';
import {Block, Image, Text} from '../components';
import {useNavigation} from '@react-navigation/native';
import * as ScreenOrientation from 'expo-screen-orientation';
import {useTheme, useTranslation} from '../hooks';
import {FontAwesome, FontAwesome5} from '@expo/vector-icons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

interface EmissionItem {
  title: string;
  count: number;
  uri: string;
  emission_url: string;
  animateur: string;
  description?: string;
  escription?: string;
  theme: string;
}

const IPTV_Emission = () => {
  const {colors, sizes, assets} = useTheme();
  const {t} = useTranslation();
  const insets = useSafeAreaInsets();

  const bottomOverlaySpace =
    70 + Math.max(insets.bottom, 16) + 60 + 12 + sizes.sm;

  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);

    return () => {
      ScreenOrientation.unlockAsync();
    };
  }, []);
  const emissions: EmissionItem[] = [
    {
      title: 'Nharek Zin',
      count: 42,
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/11/Nharek-Zin1.png',
      emission_url:
        'https://www.radiooxygene.tn/category/emissions/nharek-zin/',
      animateur: 'Chaanbi Nadia',
      description: `Un programme matinal qui présente divers sujets d'actualité et des invités spéciaux, offrant un aperçu frais et engageant pour bien commencer la journée !`,
      theme: 'Actualités Matinales',
    },
    {
      title: 'Radar',
      count: 58,
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/10/Radar.jpg',
      emission_url: 'https://www.radiooxygene.tn/category/emissions/radar/',
      animateur: 'Trabelsi Rania',
      description: `Suivi des conditions routières, de la circulation et des actualités locales, avec un focus sur les événements et enjeux régionaux.`,
      theme: 'Actualités Routières et Régionales',
    },
    {
      title: 'Sbeh lKhir',
      count: 34,
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/11/Sbeh-Lkhir.png',
      emission_url:
        'https://www.radiooxygene.tn/category/emissions/sbeh-lkhir/',
      animateur: 'Hlel Amine',
      description: `"Un programme matinal qui explore une variété de sujets captivants, invitant les téléspectateurs à découvrir les tendances, les nouvelles locales et les opportunités de la journée. Avec des segments variés et engageants, cette émission est conçue pour enrichir le début de votre journée et stimuler la curiosité !`,
      theme: 'Matinée Découverte',
    },
    {
      title: 'Lezm Lezm',
      count: 62,
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/11/lezm-lezm.png',
      emission_url:
        'https://www.radiooxygene.tn/category/emissions/ellazem-lazem/',
      animateur: 'Tayechi Hamza',
      description: `Un programme qui analyse les enjeux cruciaux à l'échelle mondiale et régionale, mettant en avant des sujets sensibles et des questions de société qui alimentent le débat public !`,
      theme: 'Enjeux Actuels',
    },
    {
      title: 'Oxy-Fact',
      count: 19,
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/11/Oxy-Fact.png',
      emission_url: 'https://www.radiooxygene.tn/category/emissions/oxy_fact/',
      animateur: 'Daghar Rania',
      description: `Une émission dédiée à la détection et à la correction des fake news, suivie d'une histoire inspirante de réussite après avoir filtré les informations erronées.`,
      theme: 'Fact-checking et Inspiration',
    },

    // {
    //   title: 'Sahtek Awla',
    //   count: 45,
    //   uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/09/Emission3.webp',
    //   emission_url:
    //     'https://www.radiooxygene.tn/category/emissions/sahtek-awla/',
    //   animateur: 'Haddouche Amina',
    //   description: `Un programme qui invite divers experts de la santé pour explorer des thématiques variées, offrant des perspectives et des conseils sur le bien-être et les soins médicaux !`,
    //   theme: 'Expertise Médicale',
    // },
    // {
    //   title: 'Fi Ayedi Amina',
    //   count: 8,
    //   uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/10/Radar.jpg',
    //   emission_url:
    //     'https://www.radiooxygene.tn/category/emissions/fi-ayedi-amina/',
    //   animateur: 'Hadouche Amina',
    //   description: `Test !`,
    //   theme: 'Actualités et Régional',
    // },
    {
      title: 'Samedi Club',
      count: 30,
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/12/Samedi-Club-1.png',
      emission_url:
        'https://www.radiooxygene.tn/category/emissions/samedi-club/',
      animateur: 'Hedhli Maram',
      description: `Une émission sportive approfondie qui analyse en détail les performances, les stratégies et les enjeux des disciplines sportives.`,
      theme: 'Analyse Sportive et Débat',
    },
    {
      title: 'Rendez-vous Visa',
      count: 0,
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2025/09/Rendez-vous-Visa.jpg',
      emission_url:
        'https://www.radiooxygene.tn/category/emissions/rendez-vous-visa/',
      animateur: 'Hassen Bali & Belkis Bouali',
      description: `Une émission captivante qui explore les voyages, la découverte de nouvelles cultures et les expériences uniques autour du monde.`,
      theme: 'Voyage et Découverte',
    },
    {
      title: 'Studio Sport',
      count: 19,
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/11/Studio-Sport.png',
      emission_url:
        'https://www.radiooxygene.tn/category/emissions/studio-sport/',
      animateur: 'Zorai Mohamed',
      description: `Une émission sportive approfondie qui analyse en détail les performances, les stratégies et les enjeux des disciplines sportives.`,
      theme: 'Analyse Sportive et Débat',
    },

    {
      title: 'Dbara',
      count: 41,
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/11/Dbara.png',
      emission_url:
        'https://www.radiooxygene.tn/category/emissions/%d8%a7%d9%84%d8%af%d8%a8%d8%a7%d8%b1%d8%a9/',
      animateur: 'Chahira',
      escription: `Une émission culinaire qui propose des recettes savoureuses et des recommandations de plats pour tous les goûts.`,
      theme: 'Cuisine et Gastronomie',
    },

    // {
    //   title: 'Matinal Sebt',
    //   count: 6,
    //   uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/06/Emission1.jpg',
    //   emission_url:'', animateur: 'Aouni Awatef',
    //   description: `Une émission du samedi qui se penche sur des sujets divers, invitant les téléspectateurs à se plonger dans les événements récents et à découvrir des idées nouvelles. Avec des segments variés et captivants, ce programme vise à apporter une touche de fraîcheur et de dynamisme à votre week-end !`,
    //   theme: 'Samedi Énergique',
    // },
    {
      title: 'Nabdh Al-Falahin',
      count: 26,
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/11/Nabdh-Al-Falahin.png',
      emission_url:
        'https://www.radiooxygene.tn/category/emissions/%d9%86%d8%a8%d8%b6-%d8%a7%d9%84%d9%81%d9%84%d8%a7%d8%ad%d9%8a%d9%86/',
      animateur: 'Berhouma Abderrahmen',
      description: `Un programme qui met en lumière les défis auxquels sont confrontés les agriculteurs, abordant des questions cruciales telles que la durabilité, les fluctuations du marché et les impacts environnementaux. Cette émission vise à sensibiliser le public aux réalités du secteur agricole et à favoriser le dialogue autour de solutions potentielles !`,
      theme: 'Défis Agricoles',
    },
    {
      title: 'Mise A Jour',
      count: 12,
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/11/Mise-A-Jour-1.png',
      emission_url:
        'https://www.radiooxygene.tn/category/emissions/mise-a-jour/',
      animateur: 'Saidani Farah',
      description: `Une émission qui offre les dernières informations et mises à jour sur divers sujets d'actualité, tant locaux qu'internationaux.`,
      theme: 'Actualités et Informations',
    },

    {
      title: 'Recap Sport',
      count: 17,
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/11/Recap-Sport.png',
      emission_url:
        'https://www.radiooxygene.tn/category/emissions/recap-sport/',
      animateur: 'Hlel Amine',
      description: `Une émission dédiée à la récapitulation des événements sportifs majeurs, avec des analyses et des temps forts des matchs.`,
      theme: 'Sport et Actualités',
    },
    {
      title: 'Matinal Sebt + Lahad',
      count: 17,
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/11/Matinal.jpg',
      emission_url:
        'https://www.radiooxygene.tn/category/emissions/matinal-lahad/',
      animateur: 'Aouni Awatef',
      description: `Un rendez-vous dominical qui aborde des thèmes variés, encourageant les spectateurs à s'informer sur les événements de la semaine écoulée et à explorer des sujets d'actualité. Avec des segments enrichissants et inspirants, cette émission vise à rendre votre dimanche à la fois relaxant et instructif !`,
      theme: 'Dimanche Inspirant',
    },
    //-----------------------
    {
      title: 'Mon Bébe Aziz&Ghali',
      count: 43,
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/12/Mon-Bebe.webp',
      emission_url:
        'https://www.radiooxygene.tn/category/emissions/mon-bebe-%d8%b9%d8%b2%d9%8a%d8%b2-%d9%88%d8%ba%d8%a7%d9%84%d9%8a/',
      animateur: 'Chaanbi Nadia',
      description: `Une émission dédiée aux jeunes parents, proposant des conseils médicaux et des astuces pratiques pour assurer la santé et le bien-être des bébés, dans une ambiance chaleureuse et conviviale.`,
      theme: 'Actualités et Informations',
    },
    {
      title: 'Hdithna Sport',
      count: 29,
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/12/Hdithna-Sport-V1.png',
      emission_url:
        'https://www.radiooxygene.tn/category/emissions/hdithna-sport/',
      animateur: 'Hlel Amine',
      description: `Un programme qui revient sur les moments forts du monde sportif, offrant des analyses approfondies et un aperçu des grandes compétitions.`,
      theme: 'Sport et Actualités',
    },
    {
      title: 'صحتك بين ايديك',
      count: 31,
      uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/11/Sahtk.webp',
      emission_url:
        'https://www.radiooxygene.tn/category/emissions/%d8%b5%d8%ad%d8%aa%d9%83-%d8%a8%d9%8a%d9%86-%d8%a7%d9%8a%d8%af%d9%8a%d9%83/',
      animateur: 'Chaanbi Nadia',
      description: `Une émission dédiée à l’importance d’une alimentation équilibrée pour la santé, animée par un spécialiste en nutrition. Elle propose des astuces, des idées de menus sains, et des conseils pour adopter de meilleures habitudes alimentaires.`,
      theme: 'Santé et Nutrition',
    },
  ];

  const navigation = useNavigation();

  const getEmissionBadge = (index: number, count: number) => {
    if (count >= 40 || index % 6 === 0) {
      return {
        label: t('iptv.live'),
        icon: 'broadcast-tower',
        iconFamily: 'fontawesome5',
      };
    }

    if (count >= 20) {
      return {
        label: t('iptv.replay'),
        icon: 'history',
        iconFamily: 'fontawesome',
      };
    }

    return {
      label: t('iptv.featured'),
      icon: 'star',
      iconFamily: 'fontawesome',
    };
  };

  const renderEmissionCard = ({
    item,
    index,
  }: {
    item: EmissionItem;
    index: number;
  }) => {
    const badge = getEmissionBadge(index, item.count);

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.light,
          },
        ]}
        onPress={() => {
          (navigation as any).navigate('IPTV_Details', {
            title: item.title,
            item,
          });
        }}>
        <View style={styles.cardLeft}>
          <Image source={{uri: item.uri}} style={styles.thumbnail} resizeMode="cover" />
          <View style={styles.titleBlock}>
            <Text semibold size={16} color={colors.text} numberOfLines={1}>
              {item.title}
            </Text>
            <View style={styles.metaRow}>
              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.light,
                  },
                ]}>
                {badge.iconFamily === 'fontawesome5' ? (
                  <FontAwesome5
                    name={badge.icon as any}
                    size={11}
                    color={colors.primary}
                  />
                ) : (
                  <FontAwesome
                    name={badge.icon as any}
                    size={11}
                    color={colors.primary}
                  />
                )}
                <Text size={11} semibold color={colors.secondary} marginLeft={6}>
                  {badge.label}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.cardRight}>
          <Text size={12} color={colors.secondary}>
            {t('iptv.episodes')}
          </Text>
          <Text h5 bold color={colors.primary}>
            {item.count}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <Block safe style={{backgroundColor: colors.background}}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.light,
            paddingTop: Math.max(insets.top, 10),
          },
        ]}>
        <Image source={assets.logo} style={styles.logo} resizeMode="contain" />
      </View>

      <FlatList
        data={emissions}
        keyExtractor={(item, index) => `${item.title}-${index}`}
        contentContainerStyle={{
          paddingHorizontal: sizes.sm,
          paddingTop: sizes.sm,
          paddingBottom: bottomOverlaySpace,
        }}
        ItemSeparatorComponent={() => <View style={{height: sizes.s}} />}
        showsVerticalScrollIndicator={false}
        renderItem={renderEmissionCard}
      />
    </Block>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  logo: {
    width: 128,
    height: 34,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  thumbnail: {
    width: 58,
    height: 58,
    borderRadius: 12,
  },
  titleBlock: {
    marginLeft: 10,
    flex: 1,
  },
  metaRow: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  cardRight: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    minWidth: 70,
  },
});

export default IPTV_Emission;
