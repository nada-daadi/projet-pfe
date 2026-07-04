import {Dimensions} from 'react-native';
import * as types from '../types/types';
import moment from 'moment';
const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const initialState = {
  language: false,
  live: false,
  prayer: '',
  liveLoading: false,
  dimension: {width: windowWidth, height: windowHeight, rotated: false},
  spinsDate: moment().format('DD/MM/YYYY'),
  news: [],
  performance: 'performance',
  emission: [],
  newsStore: {},
  categories: {},
  newsNotification: 0,
  selectedCategory: 'title1',
};
const languageReducer = (state = initialState, action) => {
  switch (action.type) {
    case types.LANGUAGE:
      return {...state, language: action.language};
    case types.NEWSNOTIFICATION:
      return {
        ...state,
        newsNotification:
          action.number === -1 ? 0 : state.newsNotification + action.number,
      };
    case types.LIVE:
      return {...state, live: action.live};
    case types.PERFORMANCE:
      return {...state, performance: action.performance};
    case types.PRAYER:
      return {...state, prayer: action.prayer};
    case types.LIVE_LOADING:
      return {...state, liveLoading: action.liveLoading};
    case types.CATEGORIES:
      const index = action.categorie.categorie;
      return {
        ...state,
        categories: {
          ...state.categories,
          [index]: action.categorie.emission, // Dynamically update the state based on the category of news
        },
      };
    case types.EMISSION:
      return {...state, emission: action.emission};
    case types.NEWS:
      return {...state, news: action.news};
    case types.DIMENSION:
      return {...state, dimension: action.width};
    case types.NEWS_STORE:
      const {type} = action.news;
      return {
        ...state,
        newsStore: {
          ...state.newsStore,
          [type]: action.news.object, // Dynamically update the state based on the category of news
        },
      };
    case types.SELECTED_CATEGORY:
      return {...state, selectedCategory: action.categoryName};
    default:
      return state;
  }
};
export default languageReducer;
