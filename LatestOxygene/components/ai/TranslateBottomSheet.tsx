/**
 * TranslateBottomSheet — language picker + translated article viewer.
 *
 * Flow:
 *   1. User opens sheet → picks Arabic / French / English
 *   2. Loading indicator while backend translates
 *   3. Result shown with Original / Translated tab toggle
 *   4. Cached results are returned instantly from backend
 */

import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '..';
import { useTheme } from '../../hooks';
import { SupportedLanguage } from '../../services/aiService';

interface LanguageOption {
  code: SupportedLanguage;
  label: string;
  flag: string;
}

const LANGUAGES: LanguageOption[] = [
  { code: 'ar', label: 'العربية', flag: '🇸🇦' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
];

type ViewTab = 'original' | 'translated';

interface Props {
  visible: boolean;
  onClose: () => void;
  originalText: string;
  translatedText: string;
  selectedLanguage: SupportedLanguage | null;
  loading: boolean;
  error: string | null;
  cached?: boolean;
  onLanguageSelect: (lang: SupportedLanguage) => void;
}

const TranslateBottomSheet: React.FC<Props> = ({
  visible,
  onClose,
  originalText,
  translatedText,
  selectedLanguage,
  loading,
  error,
  cached = false,
  onLanguageSelect,
}) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<ViewTab>('original');

  const hasTranslation = !!translatedText && !loading && !error;

  // When a new language is selected reset to original tab so the user
  // watches the translation appear in the Translated tab
  const handleLanguageSelect = (lang: SupportedLanguage) => {
    setActiveTab('original');
    onLanguageSelect(lang);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      {/* ── Backdrop ─── */}
      <Pressable style={styles.backdrop} onPress={onClose} />

      {/* ── Sheet ─── */}
      <View
        style={[
          styles.sheet,
          {
            backgroundColor: colors.card,
            paddingBottom: Math.max(insets.bottom, 16),
          },
        ]}
      >
        {/* ── Drag handle ─── */}
        <View style={[styles.handle, { backgroundColor: colors.light }]} />

        {/* ── Header ─── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={[styles.iconBadge, { backgroundColor: '#E63946' }]}>
              <FontAwesome name="language" size={14} color="#FFFFFF" />
            </View>
            <Text bold size={17} color={colors.text} marginLeft={10}>
              ترجمة المقال
            </Text>
            {cached && hasTranslation && (
              <View style={[styles.cachedBadge, { borderColor: colors.light }]}>
                <FontAwesome name="bolt" size={9} color={colors.secondary} />
                <Text size={10} color={colors.secondary} marginLeft={3}>
                  مخزّن
                </Text>
              </View>
            )}
          </View>
          <TouchableOpacity
            onPress={onClose}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={[styles.closeBtn, { backgroundColor: colors.background }]}
          >
            <FontAwesome name="times" size={14} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* ── Language Picker ─── */}
        <View style={styles.langRow}>
          {LANGUAGES.map((lang) => {
            const isActive = selectedLanguage === lang.code;
            return (
              <TouchableOpacity
                key={lang.code}
                onPress={() => handleLanguageSelect(lang.code)}
                style={[
                  styles.langBtn,
                  {
                    backgroundColor: isActive ? '#E63946' : colors.background,
                    borderColor: isActive ? '#E63946' : colors.light,
                  },
                ]}
              >
                <Text size={18}>{lang.flag}</Text>
                <Text
                  size={12}
                  semibold
                  color={isActive ? '#FFFFFF' : colors.text}
                  marginLeft={6}
                >
                  {lang.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ── State: no language selected yet ─── */}
        {!selectedLanguage && !loading && (
          <View style={styles.placeholder}>
            <FontAwesome name="globe" size={36} color={colors.secondary} />
            <Text
              size={13}
              color={colors.secondary}
              style={{ marginTop: 12, textAlign: 'center' }}
            >
              اختر لغة للترجمة
            </Text>
          </View>
        )}

        {/* ── Loading ─── */}
        {loading && (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#E63946" />
            <Text size={13} color={colors.secondary} style={{ marginTop: 14 }}>
              جارٍ الترجمة…
            </Text>
          </View>
        )}

        {/* ── Error ─── */}
        {error && !loading && (
          <View style={styles.center}>
            <FontAwesome name="exclamation-circle" size={38} color="#E63946" />
            <Text
              size={13}
              color={colors.secondary}
              style={{ marginTop: 12, textAlign: 'center', lineHeight: 20 }}
            >
              {error}
            </Text>
          </View>
        )}

        {/* ── Tabs + Content ─── */}
        {hasTranslation && (
          <>
            {/* Tab bar */}
            <View
              style={[styles.tabBar, { borderColor: colors.light }]}
            >
              {(['original', 'translated'] as ViewTab[]).map((tab) => (
                <TouchableOpacity
                  key={tab}
                  onPress={() => setActiveTab(tab)}
                  style={[
                    styles.tab,
                    activeTab === tab && { borderBottomColor: '#E63946', borderBottomWidth: 2 },
                  ]}
                >
                  <Text
                    size={13}
                    semibold
                    color={activeTab === tab ? '#E63946' : colors.secondary}
                  >
                    {tab === 'original' ? 'الأصلي' : 'المترجم'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Content */}
            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              <Text
                size={14}
                color={colors.text}
                style={[
                  styles.bodyText,
                  {
                    textAlign:
                      activeTab === 'original' ||
                      selectedLanguage === 'ar'
                        ? 'right'
                        : 'left',
                    writingDirection:
                      activeTab === 'original' ||
                      selectedLanguage === 'ar'
                        ? 'rtl'
                        : 'ltr',
                  },
                ]}
              >
                {activeTab === 'original' ? originalText : translatedText}
              </Text>
            </ScrollView>
          </>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '85%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 20,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cachedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 10,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  langBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
    paddingHorizontal: 20,
  },
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    marginHorizontal: 20,
    marginBottom: 4,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
  },
  scroll: {
    maxHeight: 380,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  bodyText: {
    lineHeight: 26,
    fontFamily: 'OpenSans-Regular',
  },
});

export default TranslateBottomSheet;
