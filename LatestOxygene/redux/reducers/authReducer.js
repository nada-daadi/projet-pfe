import * as types from '../types/types';

const initialState = {
  logout: false,
  token: null,
  tokenType: null,
  pushToken: null,
  postLink: null,
  user: {},
};

const normalizeUser = (user) => {
  if (!user) return {};

  return {
    ...user,
    _id: user._id || user.id,
    updatedAt: user.updatedAt || user.updated_at,
    createdAt: user.createdAt || user.created_at,
  };
};

const authReducer = (state = initialState, action) => {
  switch (action.type) {
    case types.LOGOUT:
      return {
        ...state,
        logout: action.logout,
        token: null,
        tokenType: null,
        user: {},
      };
    case types.NOTIFICATION_REDIRECT:
      return {...state, postLink: action.postLink};
    case types.PUSH_TOKEN:
      return {...state, pushToken: action.pushToken};
    case types.ROULETTE:
      return {
        ...state,
        user: {
          ...state.user,
          score: action.roulette, // Update the score property of the user object
        },
      };
    case types.SPINS:
      return {
        ...state,
        user: normalizeUser(action.result),
      };
    case types.QUESTIONS:
      return {
        ...state,
        user: {
          ...state.user,
          score: action.questions, // Update the score property of the user object
        },
      };
    case types.LOGIN:
      return {
        ...state,
        token: action.token,
        tokenType: action.tokenType || 'bearer',
        user: normalizeUser(action.user),
      };
    case types.EDITUSER:
      return {...state, user: normalizeUser(action.updatedUser)};
    default:
      return state;
  }
};
export default authReducer;
