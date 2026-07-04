import React from 'react';

import {DataProvider} from '../hooks';
import AppNavigation from '../navigation/App';

import {Provider} from 'react-redux';
import {PersistGate} from 'redux-persist/integration/react';

import {configureStore} from '../redux/store';
const {store, persistor} = configureStore();
console.log('store: ', store.getState());
import {LogBox} from 'react-native';
import {StatusBar} from 'expo-status-bar';

export default function App() {
  LogBox.ignoreLogs([
    "EventEmitter.removeListener('change', ...): Method has been deprecated.",
  ]);

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <DataProvider>
          <StatusBar translucent backgroundColor="rgba(0,0,0,0)" />

          <AppNavigation />
        </DataProvider>
      </PersistGate>
    </Provider>
  );
}
