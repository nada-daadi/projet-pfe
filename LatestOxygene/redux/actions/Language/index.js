import * as types from '../../types/types';

export const language = (language) => async (dispatch) => {
  dispatch({
    type: types.LANGUAGE,
    language,
  });
};

export const live = (live) => async (dispatch) => {
  dispatch({
    type: types.LIVE,
    live,
  });
};

export const news = (news) => async (dispatch) => {
  dispatch({
    type: types.NEWS,
    news,
  });
};

export const prayer = (prayer) => async (dispatch) => {
  dispatch({
    type: types.PRAYER,
    prayer,
  });
};

export const emission = (emission) => async (dispatch) => {
  dispatch({
    type: types.EMISSION,
    emission,
  });
};

export const newsNotification = (number) => async (dispatch) => {
  dispatch({
    type: types.NEWSNOTIFICATION,
    number,
  });
};

export const performance = (performance) => async (dispatch) => {
  console.log(performance);
  dispatch({
    type: types.PERFORMANCE,
    performance,
  });
};

export const width = (width) => async (dispatch) => {
  console.log(width);
  dispatch({
    type: types.DIMENSION,
    width,
  });
};

export const newsStore = (news) => async (dispatch) => {
  dispatch({
    type: types.NEWS_STORE,
    news,
  });
};

export const liveLoading = (liveLoading) => async (dispatch) => {
  dispatch({
    type: types.LIVE_LOADING,
    liveLoading,
  });
};

export const categorie = (categorie) => async (dispatch) => {
  dispatch({
    type: types.CATEGORIES,
    categorie,
  });
};

export const selectedCategory = (categoryName) => async (dispatch) => {
  dispatch({
    type: types.SELECTED_CATEGORY,
    categoryName,
  });
};
