import React, {useEffect, useState} from 'react';
import Text from './Text';
import Block from './Block';
import Image from './Image';
import {useTheme, useTranslation} from '../hooks';

const Article = ({image, nextPrayer, allPrayerTimes}) => {
  const {t} = useTranslation();
  const [prayerImage, setPrayerImage] = useState(image);

  const {sizes} = useTheme();
  useEffect(() => {
    if (nextPrayer) {
      switch (nextPrayer) {
        case 'sobh':
          setPrayerImage(require(`../assets/images/Prayer_Times/sobh.jpg`));
          break;
        case 'dhohr':
          setPrayerImage(require(`../assets/images/Prayer_Times/dhohr.jpg`));
          break;
        case 'aser':
          setPrayerImage(require(`../assets/images/Prayer_Times/aser.jpg`));
          break;
        case 'maghrib':
          setPrayerImage(require(`../assets/images/Prayer_Times/maghrib.jpg`));
          break;
        case 'isha':
          setPrayerImage(require(`../assets/images/Prayer_Times/isha.jpg`));
          break;
        // Add more cases for other prayers if needed
        default:
          // Handle cases where nextPrayer doesn't match any known prayer
          break;
      }
    }
  }, [nextPrayer]);
  // render card for Newest & Fashion
  const timesArray = Object.entries(allPrayerTimes).map(([name, time]) => ({
    name,
    time,
  }));
  timesArray.sort((a, b) => a.time.localeCompare(b.time));

  const capitalizeFirstLetter = (str) => {
    return str.charAt(0).toUpperCase() + str.slice(1);
  };
  const CARD_WIDTH = (sizes.width - sizes.padding * 2 - sizes.sm) / 2;

  // render card for Popular
  return (
    <Block
      card
      width={CARD_WIDTH + sizes.sm}
      white
      padding={0}
      marginTop={sizes.sm}>
      <Image
        background
        resizeMode="cover"
        height={250}
        radius={sizes.cardRadius}
        source={prayerImage}>
        <Block color={'rgba(0,0,0,0.2)'} padding={sizes.padding}>
          <Text h4 white marginBottom={sizes.sm}>
            {t('welcome.prayerTimes')}
          </Text>

          {timesArray.map((prayer, index) => (
            <Block key={index}>
              {prayer.name === nextPrayer ? (
                <Text h5 size={15} bold white>
                  {capitalizeFirstLetter(t('prayer.' + prayer.name))}{' '}
                  {prayer.time}
                </Text>
              ) : (
                <Text size={13} white>
                  {capitalizeFirstLetter(t('prayer.' + prayer.name))}{' '}
                  {prayer.time}
                </Text>
              )}
            </Block>
          ))}
        </Block>
      </Image>
    </Block>
  );
};
export default Article;
