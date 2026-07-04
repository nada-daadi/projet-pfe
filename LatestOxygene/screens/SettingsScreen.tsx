import React, {useEffect, useMemo, useState, useCallback} from 'react';
import {
  ActivityIndicator,
  Alert,
  LayoutAnimation,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  UIManager,
  View,
  I18nManager,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {FontAwesome} from '@expo/vector-icons';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';

import {Block, Image, Switch, Text} from '../components';
import CustomAlert from '../components/Alert';
import FAQScreen from './FAQScreen';
import {useData, useTheme, useTranslation} from '../hooks';
import * as performanceActions from '../redux/actions/Language/index';
import * as loginActions from '../redux/actions/auth/index';
import {resetToMain, navigateTo} from '../navigation/navigationRef';
import {getActiveLanguage} from '../services/languageService';
import * as Updates from 'expo-updates';

// Profile reusable components for App Info
import ProfileSection from '../components/profile/ProfileSection';
import ProfileInfoRow from '../components/profile/ProfileInfoRow';

const SettingsScreen = () => {
  const {t} = useTranslation();
  const {isDark, themeMode, handleThemeMode, languageMode, handleLanguageMode} = useData();
  const {assets, colors, sizes} = useTheme();
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const dispatch = useDispatch();

  const performance = useSelector((state: any) => state.languageReducer.performance);
  const auth = useSelector((state: any) => state.authReducer);

  // States
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const [warning, setWarning] = useState(false);
  const [isChangingLanguage, setIsChangingLanguage] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'android') {
      UIManager.setLayoutAnimationEnabledExperimental?.(true);
    }
  }, []);

  useEffect(() => {
    const warningRequest = async () => {
      const live = await AsyncStorage.getItem('live');
      setWarning(live === 'true');
    };

    warningRequest();
  }, [isFocused]);

  const themeOptions = useMemo(
    () => [
      { key: 'system', label: t('common.systemDefault') || 'Système par défaut', icon: 'mobile' },
      { key: 'light', label: t('common.lightMode') || 'Mode Clair', icon: 'sun-o' },
      { key: 'dark', label: t('common.darkMode') || 'Mode Sombre', icon: 'moon-o' },
    ],
    [t],
  );

  const languageOptions = useMemo(
    () => [
      {key: 'system', label: t('common.systemDefault') || 'Système par défaut', faIcon: 'globe'},
      {key: 'en', label: 'English', icon: require('../assets/icons/gb.png')},
      {key: 'fr', label: 'Français', icon: require('../assets/icons/fr.png')},
      {key: 'ar', label: 'العربية', icon: require('../assets/icons/tn.png')},
    ],
    [t],
  );

  const moreLanguageOptions = useMemo(
    () => [
      {key: 'al', label: t('germany'), icon: require('../assets/icons/de.png')},
      {key: 'rs', label: t('russia'), icon: require('../assets/icons/ru.png')},
      {key: 'it', label: t('italy'), icon: require('../assets/icons/it.png')},
      {key: 'sp', label: t('Spain'), icon: require('../assets/icons/es.png')},
      {key: 'pt', label: t('Portugal'), icon: require('../assets/icons/pt.png')},
    ],
    [t],
  );

  const performanceOptions = useMemo(
    () => [
      {
        key: 'performance',
        label: t('performance.performance'),
        icon: assets.performance,
        badgeColor: colors.primary,
      },
      {
        key: 'balanced',
        label: t('performance.balanced'),
        icon: assets.balanced,
        badgeColor: colors.info,
      },
      {
        key: 'low',
        label: t('performance.low'),
        icon: assets.low,
        badgeColor: colors.warning,
      },
    ],
    [assets.balanced, assets.low, assets.performance, colors.info, colors.primary, colors.warning, t],
  );

  const faqData = useMemo(
    () => [
      {id: 1, question: t('FAQ.question_1'), answer: t('FAQ.answer_1')},
      {id: 2, question: t('FAQ.question_2'), answer: t('FAQ.answer_2')},
      {id: 3, question: t('FAQ.question_3'), answer: t('FAQ.answer_3')},
    ],
    [t],
  );

  const showAlert = () => setIsAlertVisible(true);

  const closeAlert = () => {
    setIsAlertVisible(false);
    (navigation as any).navigate(t('screens.components'));
  };

  const toggleMore = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowMore((current) => !current);
  };

  const changeLanguageSmooth = async (nextLanguageMode: string) => {
    if (isChangingLanguage || languageMode === nextLanguageMode) return;

    if (warning) {
      showAlert();
      return;
    }

    setIsChangingLanguage(true);
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

    setTimeout(async () => {
      const computedLang = getActiveLanguage(nextLanguageMode as any);
      const isRTL = computedLang === 'ar';

      // ── Save BOTH keys to storage BEFORE any reload so the app wakes
      // up with the correct language. handleLanguageMode is fire-and-forget,
      // so we write the keys explicitly and await them here.
      await AsyncStorage.setItem('languageMode', JSON.stringify(nextLanguageMode));
      await AsyncStorage.setItem('locale', computedLang);

      // Now update in-memory state (this also triggers the redux dispatch chain)
      if (handleLanguageMode) {
        handleLanguageMode(nextLanguageMode as any);
      }

      if (isRTL !== I18nManager.isRTL) {
        I18nManager.forceRTL(isRTL);
        // Automatically reload the JS bundle so RTL + new locale both apply
        Updates.reloadAsync().catch(() => {
          Alert.alert(
            t('common.restartRequired') || 'Redémarrage requis',
            t('common.rtlRestartMsg') || "L'application doit être redémarrée.",
          );
        });
        return;
      }

      setTimeout(() => setIsChangingLanguage(false), 220);
    }, 120);
  };

  const openLink = (url: string) => {
    Linking.openURL(url).catch(() => {});
  };


  const renderLanguageOption = ({key, label, icon, faIcon}: {key: string, label: string, icon?: any, faIcon?: any}) => {
    const selected = languageMode === key;

    return (
      <TouchableOpacity
        key={key}
        activeOpacity={0.85}
        onPress={() => changeLanguageSmooth(key)}
        style={[
          styles.languageRow,
          {
            backgroundColor: selected ? String(colors.primary) + '16' : colors.background,
            borderColor: selected ? colors.primary : colors.light,
          },
        ]}>
        <View style={styles.languageLeft}>
          {faIcon ? (
            <FontAwesome name={faIcon as any} size={20} color={selected ? colors.primary : colors.secondary} style={{width: 20, textAlign: 'center'}} />
          ) : (
            <Image height={20} width={20} source={icon} />
          )}
          <Text marginLeft={10} semibold color={colors.text}>
            {label}
          </Text>
        </View>

        <View
          style={[
            styles.radioOuter,
            {borderColor: selected ? colors.primary : colors.gray},
          ]}>
          {selected ? <View style={[styles.radioInner, {backgroundColor: colors.primary}]} /> : null}
        </View>
      </TouchableOpacity>
    );
  };

  const renderPerformanceOption = ({key, label, icon, badgeColor}: {key: string, label: string, icon: any, badgeColor: any}) => {
    const selected = performance === key;

    return (
      <TouchableOpacity
        key={key}
        activeOpacity={0.85}
        onPress={() => dispatch(performanceActions.performance(key) as any)}
        style={[
          styles.performanceRow,
          {
            backgroundColor: selected ? badgeColor + '16' : colors.background,
            borderColor: selected ? badgeColor : colors.light,
          },
        ]}>
        <View style={styles.languageLeft}>
          <Image height={18} width={18} source={icon} />
          <Text marginLeft={10} semibold size={13} color={colors.text}>
            {label}
          </Text>
        </View>

        <View
          style={[
            styles.radioOuterCompact,
            {borderColor: selected ? badgeColor : colors.gray},
          ]}>
          {selected ? <View style={[styles.radioInnerCompact, {backgroundColor: badgeColor}]} /> : null}
        </View>
      </TouchableOpacity>
    );
  };

  // Reusable setting card style matching existing UI
  const cardBgStyle = {
    backgroundColor: colors.card,
    borderColor: colors.light,
  };

  return (
    <View style={{backgroundColor: colors.background, flex: 1}}>
      {isAlertVisible && (
        <CustomAlert
          visible={isAlertVisible}
          title={t('alert.title')}
          message={t('alert.message')}
          buttonText={t('alert.buttonText')}
          onClose={closeAlert}
        />
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{padding: sizes.sm}}>

        {/* App Settings (Theme and Languages) */}
        <View style={[styles.headerCard, cardBgStyle]}>
          <View style={styles.headerRow}>
            <View style={[styles.iconBadge, {backgroundColor: colors.primary}]}>
              <Image radius={0} width={14} height={14} source={assets.settings} color="white" />
            </View>
            <View style={{flex: 1}}>
              <Text semibold color={colors.text}>
                {t('common.importantTitle')}
              </Text>
              <Text size={12} color={colors.secondary}>
                {t('common.importantSubTitle')}
              </Text>
            </View>
          </View>

          <View style={styles.sectionDivider} />

          <Text bold transform="uppercase" color={colors.text} marginBottom={8}>
            {t('common.themeMode') || 'Thème'}
          </Text>
          {themeOptions.map(({key, label, icon}) => {
            const selected = themeMode === key;
            return (
              <TouchableOpacity
                key={key}
                activeOpacity={0.85}
                onPress={() => {
                  LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                  if (handleThemeMode) handleThemeMode(key as any);
                }}
                style={[
                  styles.languageRow,
                  {
                    backgroundColor: selected ? String(colors.primary) + '16' : colors.background,
                    borderColor: selected ? colors.primary : colors.light,
                  },
                ]}>
                <View style={styles.languageLeft}>
                  <FontAwesome name={icon as any} size={20} color={selected ? colors.primary : colors.secondary} style={{width: 20, textAlign: 'center'}} />
                  <Text marginLeft={12} semibold color={colors.text}>
                    {label}
                  </Text>
                </View>
                <View
                  style={[
                    styles.radioOuter,
                    {borderColor: selected ? colors.primary : colors.gray},
                  ]}>
                  {selected ? <View style={[styles.radioInner, {backgroundColor: colors.primary}]} /> : null}
                </View>
              </TouchableOpacity>
            )
          })}

          <View style={styles.sectionDivider} />

          <View style={styles.languageHeaderRow}>
            <Text bold transform="uppercase" color={colors.text}>
              {t('languageLabel')}
            </Text>
            {isChangingLanguage ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text size={11} marginLeft={6} color={colors.secondary}>
                  {t('common.loading')}
                </Text>
              </View>
            ) : null}
          </View>

          {languageOptions.map(renderLanguageOption)}

          {!showMore ? (
            <TouchableOpacity activeOpacity={0.8} onPress={toggleMore} style={styles.moreToggle}>
              <Text style={{textDecorationLine: 'underline'}} bold size={12} color={colors.info}>
                {t('common.showMore') + ' '}
                <FontAwesome name="arrow-down" />
              </Text>
            </TouchableOpacity>
          ) : null}

          {showMore ? (
            <View>
              <View style={styles.sectionDivider} />
              {moreLanguageOptions.map(renderLanguageOption)}
              <TouchableOpacity activeOpacity={0.8} onPress={toggleMore} style={styles.moreToggle}>
                <Text style={{textDecorationLine: 'underline'}} bold size={12} color={colors.info}>
                  {t('common.showLess') + ' '}
                  <FontAwesome name="arrow-up" />
                </Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>

        {/* Existing: Performance Settings */}
        <View style={[styles.headerCard, cardBgStyle]}>
          <View style={styles.headerRow}>
            <View style={[styles.iconBadge, {backgroundColor: colors.primary}]}>
              <Image radius={0} width={14} height={14} source={assets.documentation} color="white" />
            </View>
            <Text semibold color={colors.text}>
              {t('performance.title')}
            </Text>
          </View>

          <Text bold transform="uppercase" color={colors.text} marginBottom={8}>
            {t('performance.subTitle')}
          </Text>

          {performanceOptions.map(renderPerformanceOption)}
        </View>


        {/* THIRD CARD: About & Legal */}
        <View style={[styles.headerCard, cardBgStyle]}>
          <View style={styles.headerRow}>
            <View style={[styles.iconBadge, {backgroundColor: colors.primary}]}>
              <FontAwesome name="info" size={16} color="white" />
            </View>
            <Text semibold color={colors.text}>
              {t('common.appInfo')}
            </Text>
          </View>
          
          <TouchableOpacity activeOpacity={0.7} onPress={() => openLink('https://www.radiooxygene.tn/')} style={styles.modernLinkRow}>
            <View style={styles.modernLinkIcon}>
              <FontAwesome name="info-circle" size={18} color={colors.primary} />
            </View>
            <Text color={colors.text} style={styles.modernLinkText}>{t('common.appInfo')}</Text>
            <FontAwesome name="angle-right" size={16} color={colors.gray} />
          </TouchableOpacity>

          <TouchableOpacity activeOpacity={0.7} onPress={() => navigateTo('Privacy')} style={styles.modernLinkRow}>
            <View style={styles.modernLinkIcon}>
              <FontAwesome name="lock" size={18} color={colors.primary} />
            </View>
            <Text color={colors.text} style={styles.modernLinkText}>{t('settings.privacyPolicy')}</Text>
            <FontAwesome name="angle-right" size={16} color={colors.gray} />
          </TouchableOpacity>

          <TouchableOpacity activeOpacity={0.7} onPress={() => navigateTo('Privacy')} style={styles.modernLinkRow}>
            <View style={styles.modernLinkIcon}>
              <FontAwesome name="file-text-o" size={16} color={colors.primary} />
            </View>
            <Text color={colors.text} style={styles.modernLinkText}>{t('navigation.agreement')}</Text>
            <FontAwesome name="angle-right" size={16} color={colors.gray} />
          </TouchableOpacity>
        </View>

        {/* FOURTH CARD: Connect & Support */}
        <View style={[styles.headerCard, cardBgStyle]}>
          <View style={styles.headerRow}>
            <View style={[styles.iconBadge, {backgroundColor: colors.primary}]}>
              <FontAwesome name="headphones" size={16} color="white" />
            </View>
            <Text semibold color={colors.text}>
              {t('settings.connectSupport')}
            </Text>
          </View>

          {/* Subsection A: Socials */}
          <Text bold transform="uppercase" color={colors.secondary} size={11} marginBottom={10} marginTop={4}>
            {t('settings.socials')}
          </Text>
          
          <TouchableOpacity activeOpacity={0.7} onPress={() => openLink('https://www.facebook.com/oxygenebizerte')} style={styles.modernLinkRow}>
            <View style={styles.modernLinkIcon}>
              <FontAwesome name="facebook-official" size={18} color={colors.primary} />
            </View>
            <Text color={colors.text} style={styles.modernLinkText}>{t('settings.facebook')}</Text>
            <FontAwesome name="angle-right" size={16} color={colors.gray} />
          </TouchableOpacity>

          <TouchableOpacity activeOpacity={0.7} onPress={() => openLink('https://www.instagram.com/oxygenefm/')} style={styles.modernLinkRow}>
            <View style={styles.modernLinkIcon}>
              <FontAwesome name="instagram" size={18} color={colors.primary} />
            </View>
            <Text color={colors.text} style={styles.modernLinkText}>{t('settings.instagram')}</Text>
            <FontAwesome name="angle-right" size={16} color={colors.gray} />
          </TouchableOpacity>

          <TouchableOpacity activeOpacity={0.7} onPress={() => openLink('https://www.radiooxygene.tn/')} style={styles.modernLinkRow}>
            <View style={styles.modernLinkIcon}>
              <FontAwesome name="globe" size={18} color={colors.primary} />
            </View>
            <Text color={colors.text} style={styles.modernLinkText}>{t('settings.radioStreaming')}</Text>
            <FontAwesome name="angle-right" size={16} color={colors.gray} />
          </TouchableOpacity>

          <View style={styles.sectionDivider} />

          {/* Subsection B: Inquiries */}
          <Text bold transform="uppercase" color={colors.secondary} size={11} marginBottom={10}>
            {t('settings.inquiries')}
          </Text>

          {/* General Contact */}
          <View style={styles.inquiryBlock}>
            <View style={styles.inquiryHeader}>
              <View style={styles.modernLinkIcon}>
                <FontAwesome name="envelope" size={15} color={colors.info} />
              </View>
              <Text semibold size={13} color={colors.text}>{t('settings.generalContact')}</Text>
            </View>
            <TouchableOpacity activeOpacity={0.7} onPress={() => openLink('mailto:studio@radiooxygene.tn')} style={styles.inquiryEmailRow}>
              <FontAwesome name="at" size={12} color={colors.info} />
              <Text size={12} color={colors.info} style={styles.inquiryEmail}>studio@radiooxygene.tn</Text>
            </TouchableOpacity>
            <View style={styles.chipRow}>
              <TouchableOpacity activeOpacity={0.7} onPress={() => openLink('tel:+21631108090')} style={[styles.phoneChip, {borderColor: String(colors.info) + '55'}]}>
                <FontAwesome name="phone" size={11} color={colors.info} />
                <Text size={11} color={colors.text} style={styles.chipText}>(+216) 31 108 090</Text>
              </TouchableOpacity>
              <TouchableOpacity activeOpacity={0.7} onPress={() => openLink('tel:+21672462880')} style={[styles.phoneChip, {borderColor: String(colors.info) + '55'}]}>
                <FontAwesome name="fax" size={11} color={colors.info} />
                <Text size={11} color={colors.text} style={styles.chipText}>(+216) 72 462 880</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.sectionDivider} />

          {/* Commercial Inquiries */}
          <View style={styles.inquiryBlock}>
            <View style={styles.inquiryHeader}>
              <View style={styles.modernLinkIcon}>
                <FontAwesome name="envelope" size={15} color={colors.warning} />
              </View>
              <Text semibold size={13} color={colors.text}>{t('settings.commercialInquiries')}</Text>
            </View>
            <TouchableOpacity activeOpacity={0.7} onPress={() => openLink('mailto:commercial@radiooxygene.tn')} style={styles.inquiryEmailRow}>
              <FontAwesome name="at" size={12} color={colors.warning} />
              <Text size={12} color={colors.warning} style={styles.inquiryEmail}>commercial@radiooxygene.tn</Text>
            </TouchableOpacity>
            <View style={styles.chipRow}>
              <TouchableOpacity activeOpacity={0.7} onPress={() => openLink('tel:+21658552000')} style={[styles.phoneChip, {borderColor: String(colors.warning) + '55'}]}>
                <FontAwesome name="phone" size={11} color={colors.warning} />
                <Text size={11} color={colors.text} style={styles.chipText}>(+216) 58 55 2000</Text>
              </TouchableOpacity>
              <TouchableOpacity activeOpacity={0.7} onPress={() => openLink('tel:+21658552001')} style={[styles.phoneChip, {borderColor: String(colors.warning) + '55'}]}>
                <FontAwesome name="phone" size={11} color={colors.warning} />
                <Text size={11} color={colors.text} style={styles.chipText}>(+216) 58 55 2001</Text>
              </TouchableOpacity>
              <TouchableOpacity activeOpacity={0.7} onPress={() => openLink('tel:+21658552002')} style={[styles.phoneChip, {borderColor: String(colors.warning) + '55'}]}>
                <FontAwesome name="phone" size={11} color={colors.warning} />
                <Text size={11} color={colors.text} style={styles.chipText}>(+216) 58 55 2002</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* FAQ */}
        <FAQScreen faqData={faqData} />

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  headerCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  sectionDivider: {
    height: 1,
    marginVertical: 12,
    backgroundColor: 'rgba(127,127,127,0.18)',
  },
  settingRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 8,
  },
  languageHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  languageRow: {
    width: '100%',
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  languageLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  moreToggle: {
    marginTop: 4,
    marginBottom: 4,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  linkText: {
    marginLeft: 10,
    textDecorationLine: 'underline',
  },
  performanceRow: {
    width: '100%',
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  radioOuterCompact: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInnerCompact: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  modernLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    backgroundColor: 'rgba(127,127,127,0.06)',
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  modernLinkIcon: {
    width: 28,
    alignItems: 'flex-start',
  },
  modernLinkText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  inquiryBlock: {
    marginBottom: 4,
  },
  inquiryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  inquiryEmailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 28,
    marginBottom: 10,
    gap: 6,
  },
  inquiryEmail: {
    marginLeft: 4,
    textDecorationLine: 'underline',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginLeft: 28,
    marginBottom: 4,
  },
  phoneChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 20,
    borderWidth: 1,
    backgroundColor: 'rgba(127,127,127,0.07)',
  },
  chipText: {
    fontSize: 11,
  },
});

export default SettingsScreen;
