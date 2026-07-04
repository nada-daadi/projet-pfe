import React, {useState} from 'react';
import {StyleSheet, TouchableOpacity, ScrollView} from 'react-native';
import Block from './Block';
import Text from './Text';
import DhikrModal from './DhikrModal';
import {useTheme} from '../hooks';
import dhikrData from '../constants/dhikr.json';

interface DhikrItem {
  id: string;
  category: string;
  arabic: string;
  transliteration: string;
  translation: string;
  source: string;
  count: number | null;
}

const DhikrList: React.FC = () => {
  const {colors, sizes} = useTheme();
  const [selectedDhikr, setSelectedDhikr] = useState<DhikrItem | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const handleDhikrPress = (dhikr: DhikrItem) => {
    setSelectedDhikr(dhikr);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedDhikr(null);
  };

  // Group dhikr by category
  const categories = [
    {key: 'morning', title: 'أذكار الصباح', titleEn: 'Morning Adhkar'},
    {key: 'evening', title: 'أذكار المساء', titleEn: 'Evening Adhkar'},
    {key: 'bedtime', title: 'أذكار النوم', titleEn: 'Bedtime Adhkar'},
    {key: 'after_prayer', title: 'أذكار بعد الصلاة', titleEn: 'After Prayer Adhkar'},
    {key: 'general', title: 'أذكار عامة', titleEn: 'General Adhkar'},
  ];

  return (
    <Block flex={1}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {categories.map((category) => {
          const categoryDhikr = (dhikrData as DhikrItem[]).filter(
            (item) => item.category === category.key,
          );

          if (categoryDhikr.length === 0) return null;

          return (
            <Block key={category.key} marginBottom={sizes.sm}>
              {/* Category Header */}
              <Block
                padding={sizes.sm}
                marginBottom={sizes.xs}
                style={[
                  styles.categoryHeader,
                  {backgroundColor: colors.primary},
                ]}>
                <Text h5 bold white>
                  {category.title}
                </Text>
                <Text size={11} white opacity={0.9}>
                  {category.titleEn}
                </Text>
              </Block>

              {/* Dhikr Items */}
              {categoryDhikr.map((dhikr, index) => (
                <TouchableOpacity
                  key={dhikr.id}
                  onPress={() => handleDhikrPress(dhikr)}
                  activeOpacity={0.7}>
                  <Block
                    style={[
                      styles.dhikrCard,
                      {borderColor: 'rgba(255, 255, 255, 0.3)'},
                    ]}
                    padding={sizes.sm}
                    marginBottom={sizes.xs}
                    radius={12}>
                    <Block row align="center" justify="space-between">
                      <Block flex={1} marginRight={sizes.sm}>
                        <Text
                          white
                          semibold
                          size={16}
                          style={styles.arabicText}
                          numberOfLines={2}>
                          {dhikr.arabic}
                        </Text>
                      </Block>

                      <Block row align="center">
                        {/* Count Badge */}
                        {dhikr.count && (
                          <Block
                            style={[
                              styles.countBadge,
                              {backgroundColor: colors.primary},
                            ]}
                            marginRight={sizes.xs}>
                            <Text white bold size={11}>
                              {dhikr.count}×
                            </Text>
                          </Block>
                        )}

                        {/* Info Icon */}
                        <Block
                          style={[
                            styles.infoIcon,
                            {
                              backgroundColor: 'rgba(255, 255, 255, 0.2)',
                              borderColor: colors.primary,
                            },
                          ]}>
                          <Text bold color={colors.primary} size={14}>
                            ℹ
                          </Text>
                        </Block>
                      </Block>
                    </Block>
                  </Block>
                </TouchableOpacity>
              ))}
            </Block>
          );
        })}

        {/* Footer spacing */}
        <Block height={sizes.xxl} />
      </ScrollView>

      {/* Dhikr Modal */}
      <DhikrModal
        visible={modalVisible}
        dhikr={selectedDhikr}
        onClose={closeModal}
      />
    </Block>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingTop: 16,
    paddingBottom: 20,
  },
  categoryHeader: {
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  dhikrCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 1,
  },
  arabicText: {
    textAlign: 'right',
    lineHeight: 24,
  },
  countBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  infoIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
  },
});

export default React.memo(DhikrList);
