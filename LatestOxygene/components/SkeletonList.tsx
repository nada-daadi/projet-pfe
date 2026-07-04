import React from 'react';
import {FlatList, ListRenderItem, View} from 'react-native';
import {useTheme} from '../hooks';
import SkeletonCard from './SkeletonCard';

interface SkeletonListProps {
  itemCount?: number;
  separatorHeight?: number;
  contentPaddingVertical?: number;
  contentPaddingHorizontal?: number;
  renderItemSkeleton?: ListRenderItem<number>;
  ListHeaderComponent?: React.ReactElement | null;
}

const SkeletonList = ({
  itemCount = 6,
  separatorHeight = 12,
  contentPaddingVertical = 8,
  contentPaddingHorizontal = 0,
  renderItemSkeleton,
  ListHeaderComponent = null,
}: SkeletonListProps) => {
  const {sizes} = useTheme();
  const data = Array.from({length: itemCount}, (_, index) => index);

  return (
    <FlatList
      pointerEvents="none"
      data={data}
      keyExtractor={(item) => `skeleton-list-item-${item}`}
      renderItem={
        renderItemSkeleton ||
        (() => <SkeletonCard imageHeight={170} withAvatar={false} showImage />)
      }
      ItemSeparatorComponent={() => <View style={{height: separatorHeight || sizes.s}} />}
      ListHeaderComponent={ListHeaderComponent}
      contentContainerStyle={{
        paddingVertical: contentPaddingVertical,
        paddingHorizontal: contentPaddingHorizontal,
      }}
      scrollEnabled={false}
      showsVerticalScrollIndicator={false}
    />
  );
};

export default SkeletonList;
