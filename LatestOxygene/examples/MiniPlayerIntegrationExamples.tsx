// Example Screen Implementations with Auto-Hide Mini Player

/*
 * EXAMPLE 1: Simple ScrollView Screen
 * Shows basic integration with auto-hide functionality
 */

import React, {useRef} from 'react';
import {ScrollView, Animated, View, StyleSheet} from 'react-native';
import {Block, Text} from '../components';
import {useTheme} from '../hooks';

export const SimpleScrollScreen = () => {
  const {sizes} = useTheme();
  const scrollY = useRef(new Animated.Value(0)).current;

  return (
    <Block safe>
      <ScrollView
        onScroll={Animated.event(
          [{nativeEvent: {contentOffset: {y: scrollY}}}],
          {useNativeDriver: false} // Required for scroll tracking
        )}
        scrollEventThrottle={16}
        contentContainerStyle={{
          paddingBottom: 180, // Space for mini player + tab bar
        }}
      >
        <Text>Your content here</Text>
      </ScrollView>
    </Block>
  );
};

/*
 * EXAMPLE 2: FlatList Screen
 * Shows integration with FlatList component
 */

import React, {useRef} from 'react';
import {FlatList, Animated, View} from 'react-native';
import {Block, Text} from '../components';

export const FlatListScreen = () => {
  const scrollY = useRef(new Animated.Value(0)).current;
  const data = Array.from({length: 20}, (_, i) => ({id: i, title: `Item ${i + 1}`}));

  return (
    <Block safe>
      <FlatList
        data={data}
        renderItem={({item}) => (
          <View style={{padding: 16}}>
            <Text>{item.title}</Text>
          </View>
        )}
        keyExtractor={(item) => item.id.toString()}
        onScroll={Animated.event(
          [{nativeEvent: {contentOffset: {y: scrollY}}}],
          {useNativeDriver: false}
        )}
        scrollEventThrottle={16}
        contentContainerStyle={{
          paddingBottom: 180,
        }}
      />
    </Block>
  );
};

/*
 * EXAMPLE 3: SectionList Screen
 * Shows integration with SectionList
 */

import React, {useRef} from 'react';
import {SectionList, Animated, View} from 'react-native';
import {Block, Text} from '../components';

export const SectionListScreen = () => {
  const scrollY = useRef(new Animated.Value(0)).current;
  
  const sections = [
    {title: 'Section 1', data: ['Item 1', 'Item 2']},
    {title: 'Section 2', data: ['Item 3', 'Item 4']},
  ];

  return (
    <Block safe>
      <SectionList
        sections={sections}
        renderItem={({item}) => (
          <View style={{padding: 16}}>
            <Text>{item}</Text>
          </View>
        )}
        renderSectionHeader={({section}) => (
          <View style={{padding: 16, backgroundColor: '#f0f0f0'}}>
            <Text bold>{section.title}</Text>
          </View>
        )}
        keyExtractor={(item, index) => item + index}
        onScroll={Animated.event(
          [{nativeEvent: {contentOffset: {y: scrollY}}}],
          {useNativeDriver: false}
        )}
        scrollEventThrottle={16}
        contentContainerStyle={{
          paddingBottom: 180,
        }}
      />
    </Block>
  );
};

/*
 * EXAMPLE 4: Advanced ScrollView with Pull-to-Refresh
 * Shows integration with RefreshControl
 */

import React, {useRef, useState} from 'react';
import {ScrollView, Animated, RefreshControl} from 'react-native';
import {Block, Text} from '../components';
import {useTheme} from '../hooks';

export const RefreshableScreen = () => {
  const {colors} = useTheme();
  const scrollY = useRef(new Animated.Value(0)).current;
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    // Fetch new data
    await new Promise(resolve => setTimeout(resolve, 2000));
    setRefreshing(false);
  };

  return (
    <Block safe>
      <ScrollView
        onScroll={Animated.event(
          [{nativeEvent: {contentOffset: {y: scrollY}}}],
          {useNativeDriver: false}
        )}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        contentContainerStyle={{
          paddingBottom: 180,
        }}
      >
        <Text>Pull down to refresh</Text>
      </ScrollView>
    </Block>
  );
};

/*
 * EXAMPLE 5: Nested ScrollView (Avoid if possible)
 * If you must use nested scrolling, only track the outer scroll
 */

import React, {useRef} from 'react';
import {ScrollView, Animated, View} from 'react-native';
import {Block, Text} from '../components';

export const NestedScrollScreen = () => {
  const scrollY = useRef(new Animated.Value(0)).current;

  return (
    <Block safe>
      <ScrollView
        // Only track the main scroll
        onScroll={Animated.event(
          [{nativeEvent: {contentOffset: {y: scrollY}}}],
          {useNativeDriver: false}
        )}
        scrollEventThrottle={16}
        contentContainerStyle={{paddingBottom: 180}}
      >
        <Text>Outer content</Text>
        
        {/* Horizontal ScrollView - no tracking needed */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{marginVertical: 20}}
        >
          {Array.from({length: 10}).map((_, i) => (
            <View key={i} style={{width: 100, height: 100, margin: 8, backgroundColor: '#ddd'}} />
          ))}
        </ScrollView>
        
        <Text>More outer content</Text>
      </ScrollView>
    </Block>
  );
};

/*
 * EXAMPLE 6: Tab View with ScrollView
 * Each tab should have its own scroll tracking
 */

import React, {useRef} from 'react';
import {ScrollView, Animated, View, useWindowDimensions} from 'react-native';
import {TabView, SceneMap, TabBar} from 'react-native-tab-view';
import {Block, Text} from '../components';
import {useTheme} from '../hooks';

const FirstRoute = () => {
  const scrollY = useRef(new Animated.Value(0)).current;
  
  return (
    <ScrollView
      onScroll={Animated.event(
        [{nativeEvent: {contentOffset: {y: scrollY}}}],
        {useNativeDriver: false}
      )}
      scrollEventThrottle={16}
      contentContainerStyle={{paddingBottom: 180}}
    >
      <Text>First Tab Content</Text>
    </ScrollView>
  );
};

const SecondRoute = () => {
  const scrollY = useRef(new Animated.Value(0)).current;
  
  return (
    <ScrollView
      onScroll={Animated.event(
        [{nativeEvent: {contentOffset: {y: scrollY}}}],
        {useNativeDriver: false}
      )}
      scrollEventThrottle={16}
      contentContainerStyle={{paddingBottom: 180}}
    >
      <Text>Second Tab Content</Text>
    </ScrollView>
  );
};

export const TabViewScreen = () => {
  const layout = useWindowDimensions();
  const {colors} = useTheme();
  const [index, setIndex] = React.useState(0);
  const [routes] = React.useState([
    {key: 'first', title: 'First'},
    {key: 'second', title: 'Second'},
  ]);

  return (
    <TabView
      navigationState={{index, routes}}
      renderScene={SceneMap({
        first: FirstRoute,
        second: SecondRoute,
      })}
      onIndexChange={setIndex}
      initialLayout={{width: layout.width}}
      renderTabBar={props => (
        <TabBar
          {...props}
          indicatorStyle={{backgroundColor: colors.primary}}
          style={{backgroundColor: colors.card}}
        />
      )}
    />
  );
};

/*
 * BOTTOM PADDING CALCULATIONS
 * 
 * Use these values for contentContainerStyle paddingBottom:
 * 
 * - Standard (no home indicator): 146px
 *   = Tab Bar (70px) + Mini Player (60px) + Spacing (16px)
 * 
 * - iPhone X and newer: 180px
 *   = Tab Bar (70px) + Mini Player (60px) + Spacing (16px) + Safe Area (~34px)
 * 
 * - Dynamic (recommended):
 *   Use useSafeAreaInsets() and calculate:
 *   const bottomPadding = 70 + 60 + 16 + insets.bottom;
 */

// Dynamic padding example
import {useSafeAreaInsets} from 'react-native-safe-area-context';

export const DynamicPaddingScreen = () => {
  const scrollY = useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();
  
  // Calculate dynamic bottom padding
  const PILL_HEIGHT = 70; // Tab bar
  const MINI_PLAYER_HEIGHT = 60;
  const SPACING = 16;
  const bottomPadding = PILL_HEIGHT + MINI_PLAYER_HEIGHT + SPACING + insets.bottom;

  return (
    <ScrollView
      onScroll={Animated.event(
        [{nativeEvent: {contentOffset: {y: scrollY}}}],
        {useNativeDriver: false}
      )}
      scrollEventThrottle={16}
      contentContainerStyle={{
        paddingBottom: bottomPadding,
      }}
    >
      <Text>Content with dynamic padding</Text>
    </ScrollView>
  );
};

/*
 * PERFORMANCE TIPS
 * 
 * 1. Always use scrollEventThrottle={16} for smooth 60fps tracking
 * 2. Use useNativeDriver: false for scroll tracking (required for layout changes)
 * 3. Avoid re-creating scroll handlers on every render (use useRef for scrollY)
 * 4. Memoize list items with React.memo for better performance
 * 5. Use getItemLayout for FlatList when items have fixed heights
 * 6. Consider virtualization for very long lists
 */
