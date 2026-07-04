import React, {useState, useCallback, useRef} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import BottomSheet from '@gorhom/bottom-sheet';
import {useTranslation} from '../hooks';

const FAQBottomSheet = ({faqData}) => {
  const {t} = useTranslation();
  const [expandedIds, setExpandedIds] = useState([]);
  const [open, setOpen] = useState(false);

  const renderHeader = useCallback(
    () => (
      <View style={styles.header}>
        <Text style={styles.headerText}>{t('faqScreen.title')}</Text>
      </View>
    ),
    [t],
  );

  const renderContent = useCallback(
    () => (
      <View style={styles.content}>
        {faqData.map((faq) => {
          const isExpanded = expandedIds?.includes(faq.id);
          return (
            <TouchableOpacity
              key={faq.id}
              onPress={() =>
                setExpandedIds((prev) => [
                  ...prev.filter((id) => id !== faq.id),
                  ...(isExpanded ? [] : [faq.id]),
                ])
              }
              style={styles.questionContainer}>
              <Text style={styles.questionText}>{faq.question}</Text>
              {isExpanded && (
                <View style={styles.answerContainer}>
                  <Text style={styles.answerText}>{faq.answer}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    ),
    [expandedIds, faqData],
  );

  const sheetRef = useRef(null);

  const handleOpenChanger = () => {
    if (open === true) {
      if (sheetRef.current) {
        sheetRef.current.close(); // Close the BottomSheet
      }
    } else setOpen((prev) => !prev);
  };

  return (
    <>
      <TouchableOpacity
        style={styles.button}
        onPress={() => handleOpenChanger()}>
        <Text style={styles.buttonText}>{t('faqScreen.title')}</Text>
      </TouchableOpacity>
      <BottomSheet
        enablePanDownToClose
        ref={sheetRef}
        index={open ? 0 : -1} // Use index prop to control visibility
        snapPoints={[
          Dimensions.get('window').height * 0.35,
          Dimensions.get('window').height * 0.6,
          Dimensions.get('window').height * 0.8,
        ]}
        borderRadius={10}
        handleComponent={renderHeader}
        backgroundStyle={styles.background}
        onChange={(index) => {
          if (index === -1 && open === true) {
            setOpen(false); // Close the BottomSheet when index is -1
          }
        }}>
        {renderContent()}
      </BottomSheet>
    </>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  headerText: {
    fontWeight: 'bold',
    fontSize: 20,
  },
  content: {
    backgroundColor: '#fff',
    padding: 20,
  },
  questionContainer: {
    marginBottom: 20,
  },
  questionText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  answerContainer: {
    backgroundColor: '#f5f5f5',
    padding: 10,
    borderRadius: 5,
  },
  answerText: {
    fontSize: 14,
  },
  button: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    bottom: 30,
    right: 30,
    zIndex: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  background: {
    backgroundColor: '#fff',
  },
});

export default FAQBottomSheet;
