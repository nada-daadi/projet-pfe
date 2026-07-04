import React from 'react';
import {
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Dimensions,
} from 'react-native';
import Block from './Block';
import Text from './Text';
import {useTheme} from '../hooks';

const {width, height} = Dimensions.get('window');

interface DhikrItem {
  id: string;
  category: string;
  arabic: string;
  transliteration: string;
  translation: string;
  source: string;
  count: number | null;
}

interface DhikrModalProps {
  visible: boolean;
  dhikr: DhikrItem | null;
  onClose: () => void;
}

const DhikrModal: React.FC<DhikrModalProps> = ({visible, dhikr, onClose}) => {
  const {colors, sizes} = useTheme();

  if (!dhikr) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <Block style={styles.modalOverlay}>
          <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
            <Block style={styles.modalContainer}>
          {/* Close Button */}
          <TouchableOpacity
            style={[styles.closeButton, {backgroundColor: colors.primary}]}
            onPress={onClose}>
            <Text white bold size={18}>
              ✕
            </Text>
          </TouchableOpacity>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}>
            {/* Arabic Text */}
            <Block marginBottom={sizes.m}>
              <Text
                h3
                bold
                center
                style={styles.arabicText}
                color={colors.black}>
                {dhikr.arabic}
              </Text>
            </Block>

            {/* Count/Repetition */}
            {dhikr.count && (
              <Block
                style={[styles.countBadge, {backgroundColor: colors.primary}]}
                marginBottom={sizes.m}>
                <Text white bold size={14}>
                  {dhikr.count}×
                </Text>
              </Block>
            )}

            {/* Transliteration */}
            <Block marginBottom={sizes.m}>
              <Text
                p
                center
                gray
                style={styles.transliterationText}>
                {dhikr.transliteration}
              </Text>
            </Block>

            {/* Translation */}
            <Block
              padding={sizes.sm}
              radius={12}
              style={{backgroundColor: 'rgba(0,0,0,0.05)'}}
              marginBottom={sizes.m}>
              <Text semibold size={13} color={colors.black} center>
                {dhikr.translation}
              </Text>
            </Block>

            {/* Source */}
            <Block
              style={[styles.sourceBadge, {borderColor: colors.primary}]}
              padding={sizes.xs}
              marginTop={sizes.sm}>
              <Text size={12} semibold color={colors.primary}>
                {dhikr.source}
              </Text>
            </Block>
          </ScrollView>
            </Block>
          </TouchableWithoutFeedback>
        </Block>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: width * 0.9,
    maxHeight: height * 0.8,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  scrollContent: {
    paddingTop: 20,
    paddingBottom: 10,
  },
  arabicText: {
    fontSize: 24,
    lineHeight: 42,
    textAlign: 'right',
    fontFamily: 'System',
  },
  transliterationText: {
    fontSize: 14,
    lineHeight: 22,
    fontStyle: 'italic',
  },
  countBadge: {
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  sourceBadge: {
    alignSelf: 'center',
    borderWidth: 1.5,
    borderRadius: 15,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
});

export default DhikrModal;
