import React from 'react';
import {FlatList} from 'react-native';

import {Block} from '../components';
import {useTheme} from '../hooks';
import Pub from '../components/Pub';

const Publicity = () => {
  const {sizes} = useTheme();
  const articles = [{id: 1, text: 'test'}];

  return (
    <Block>
      <FlatList
        data={articles.slice(0, 1)} // Use slice(0, 1) to get only the first element
        showsVerticalScrollIndicator={false}
        keyExtractor={(item) => `${item?.id}`}
        contentContainerStyle={{paddingBottom: sizes.l}}
        renderItem={({item}) => {
          return <Pub />;
        }}
      />
    </Block>
  );
};
export default Publicity;
