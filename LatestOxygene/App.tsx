import 'react-native-gesture-handler';
import 'react-native-reanimated';
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import { DataProvider } from './hooks';
import AppNavigation from './navigation/App';

import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000,
    },
  },
});

import { configureStore } from './redux/store';
const { store, persistor } = configureStore();
console.log('store: ', store.getState());
import { LogBox } from 'react-native';


import { LogLevel, OneSignal } from 'react-native-onesignal';
import { ONESIGNAL_APP_ID } from './config/onesignal';
import { navigateTo } from './navigation/navigationRef';
import { navigationRef } from './navigation/navigationRef';

// OneSignal Initialization
OneSignal.initialize(ONESIGNAL_APP_ID);
OneSignal.Notifications.requestPermission(true);
// Tag for external automation targeting
OneSignal.User.addTag('subscribed_news', 'true');

OneSignal.Notifications.addEventListener('click', (event) => {
  const additionalData = event.notification.additionalData;
  console.log('[OneSignal] Notification Clicked - additionalData:', additionalData);

  const data = additionalData as any;
  const link = data?.postLink || data?.type; // Support new and old formats

  if (link && typeof link === 'string' && link.startsWith('https://')) {
    // In OneSignal v5, this single 'click' event handles foreground, background, AND cold-launch.
    if (navigationRef.isReady()) {
      navigateTo('Details', { postLink: link });
    } else {
      // The app was cold-launched; the navigator is not ready yet.
      // Poll until the navigation stack is fully mounted, then navigate.
      let retries = 0;
      const interval = setInterval(() => {
        if (navigationRef.isReady()) {
          clearInterval(interval);
          navigateTo('Details', { postLink: link });
        } else if (retries >= 50) {
          clearInterval(interval);
          console.warn('[OneSignal] Navigation container never became ready.');
        }
        retries++;
      }, 100);
    }
  }
});


export default function App() {
  LogBox.ignoreLogs([
    "EventEmitter.removeListener('change', ...): Method has been deprecated.",
  ]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardProvider>
        <Provider store={store}>
          <PersistGate loading={null} persistor={persistor}>
            <DataProvider>
              <QueryClientProvider client={queryClient}>
                <AppNavigation />
              </QueryClientProvider>
            </DataProvider>
          </PersistGate>
        </Provider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
