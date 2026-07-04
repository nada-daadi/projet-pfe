import authReducer from './authReducer';
import languageReducer from './languageReducer';

import {combineReducers} from 'redux';

const rootReducer = () => {
  return combineReducers({
    languageReducer,
    authReducer,
  });
};

export default rootReducer;
