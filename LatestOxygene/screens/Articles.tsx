import React, {useEffect, useState} from 'react';
import {useSelector} from 'react-redux';
import {useTheme} from '../hooks/';
import {Block} from '../components/';
import FacebookLive from '../components/FacebookLive';
import HomeFirstPage from '../components/HomeFirstPage';
import PDFReader from '../components/PDFReader';
import Pub from '../components/Pub';
import Games from '../components/Games';
import QuickActionBar, { QUICK_ACTION_BAR_HEIGHT } from '../components/QuickActionBar';
import {useAnimatedScrollHandler, useSharedValue} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {View} from 'react-native';

const Articles = () => {
  const dimensions = useSelector((state: any) => state.languageReducer.dimension);
  const selectedCategory = useSelector(
    (state: any) => state.languageReducer.selectedCategory,
  );
  const {colors} = useTheme();

  const insets = useSafeAreaInsets();
  const headerHeight = QUICK_ACTION_BAR_HEIGHT + insets.top;

  const [selectedMenu, setSelectedMenu] = useState('title1');
  const headerTranslateY = useSharedValue(0);
  const lastScrollY = useSharedValue(0);

  useEffect(() => {
    if (selectedCategory) {
      setSelectedMenu(selectedCategory);
    }
  }, [selectedCategory]);

  const handleScroll = useAnimatedScrollHandler({
    onScroll: event => {
      const currentScrollY = event.contentOffset.y;
      
      // Calculate delta
      const dy = currentScrollY - lastScrollY.value;
      
      // Update last scroll
      lastScrollY.value = currentScrollY;

      // Handle overscroll (iOS bounce at top)
      if (currentScrollY <= 0) {
        headerTranslateY.value = 0;
        return;
      }
      
      // diff-clamp:
      const nextTranslateY = headerTranslateY.value - dy;
      headerTranslateY.value = Math.max(-headerHeight, Math.min(0, nextTranslateY));
    },
  });

  const scrollToTop = () => {
    headerTranslateY.value = 0;
  };

  const renderContent = () => {
    switch (selectedMenu) {
      case 'title1':
        return <HomeFirstPage onScroll={handleScroll} headerHeight={headerHeight} />;
      case 'title2':
        return <View style={{ paddingTop: headerHeight, flex: 1 }}><FacebookLive /></View>;
      case 'title3':
        return <View style={{ paddingTop: headerHeight, flex: 1 }}><Games /></View>;
      case 'title4':
        return <View style={{ paddingTop: headerHeight, flex: 1 }}><PDFReader /></View>;
      case 'title5':
        return <View style={{ paddingTop: headerHeight, flex: 1 }}><Pub /></View>;
      default:
        return null;
    }
  };

  return (
    <Block>
      {/* Solid background behind the status bar so items scrolling underneath are legible */}
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top, backgroundColor: colors.card, zIndex: 99 }} />
      {!dimensions.rotated && <QuickActionBar headerTranslateY={headerTranslateY} />}

      <Block color={colors.background}>{renderContent()}</Block>
    </Block>
  );
};

export default Articles;
