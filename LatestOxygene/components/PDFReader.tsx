import React from 'react';
import {ScrollView, useWindowDimensions} from 'react-native';
import ZoomableImage from './ZoomableImage';
import Radio from './Radio';
import Block from './Block';
import Image from './Image';

const PDFReader = () => {
  const {height} = useWindowDimensions();

  return (
    <ScrollView showsVerticalScrollIndicator={true} persistentScrollbar={true}>
      <Block paddingHorizontal={5}>
        <Radio />
      </Block>
      <Block style={{backgroundColor: 'white'}}>
        <Image
          resizeMode="stretch"
          margin={22}
          height={height * 0.66}
          borderRadius={0}
          source={{
            uri: 'https://www.radiooxygene.tn/wp-content/uploads/2024/10/ANNIVERSAIRE.png',
          }}
        />
      </Block>

      <ZoomableImage source="https://www.radiooxygene.tn/wp-content/uploads/2025/07/livre-programmation-summer-2025-_page-0001.jpg"></ZoomableImage>
      <ZoomableImage source="https://www.radiooxygene.tn/wp-content/uploads/2025/07/livre-programmation-summer-2025-_page-0002.jpg"></ZoomableImage>
      <ZoomableImage source="https://www.radiooxygene.tn/wp-content/uploads/2025/07/livre-programmation-summer-2025-_page-0003.jpg"></ZoomableImage>
      <ZoomableImage source="https://www.radiooxygene.tn/wp-content/uploads/2025/07/livre-programmation-summer-2025-_page-0004.jpg"></ZoomableImage>
      <ZoomableImage source="https://www.radiooxygene.tn/wp-content/uploads/2025/07/livre-programmation-summer-2025-_page-0005.jpg"></ZoomableImage>
      <ZoomableImage source="https://www.radiooxygene.tn/wp-content/uploads/2025/07/livre-programmation-summer-2025-_page-0006.jpg"></ZoomableImage>
      <ZoomableImage source="https://www.radiooxygene.tn/wp-content/uploads/2025/07/livre-programmation-summer-2025-_page-0008.jpg"></ZoomableImage>
    </ScrollView>
  );
};

export default PDFReader;
