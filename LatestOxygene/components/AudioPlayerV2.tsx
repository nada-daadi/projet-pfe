import React from 'react';
import {View} from 'react-native';
import {WebView} from 'react-native-webview';
import {useDispatch} from 'react-redux';
import * as liveActions from '../redux/actions/Language/index';

const AudioPlayer = () => {
  const dispatch = useDispatch();

  const handleLoadEnd = async () => {
    await dispatch(liveActions.liveLoading(false));
  };

  return (
    <View>
      <WebView
        source={{
          uri: 'https://streaming.radiooxygene.tn/oxygenefm',
        }}
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
        onLoadEnd={handleLoadEnd}
      />
    </View>
  );
};

export default AudioPlayer;
