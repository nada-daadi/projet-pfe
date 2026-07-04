import {applyMiddleware, compose} from 'redux';
import {thunk} from 'redux-thunk';
import rootReducer from './reducers';
import {createStore} from 'redux';
import {persistStore, persistReducer} from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';

console.log('createStore(rootReducer):', createStore(rootReducer()).getState());

const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
};

export const configureStore = () => {
  const middlewares = [thunk];
  const composeEnhancers =
    process.env.NODE_ENV !== 'production'
      ? window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ || compose
      : compose;

  const persistedReducer = persistReducer(persistConfig, rootReducer());

  const store = createStore(
    persistedReducer,
    composeEnhancers(applyMiddleware(...middlewares)),
  );
  const persistor = persistStore(store);

  return {store, persistor};
};
