import * as types from '../../types/types';
import * as api from '../../services/auth.service';
import {Toast} from '@ant-design/react-native';
import {FontAwesome} from '@expo/vector-icons';
import {View} from 'react-native';
import {Text} from '../../../components';

const showSuccessToast = (message) => {
  Toast.removeAll();
  Toast.info({
    content: (
      <View>
        <Text color={'#00FF00'} center marginHorizontal={30} semibold>
          {message + ' '}
        </Text>
        <Text marginTop={5} color={'#00FF00'} center semibold>
          <FontAwesome name="check-circle" size={20} />
        </Text>
      </View>
    ),
    mask: false,
  });
};

export const logout = (logout) => async (dispatch) => {
  if (logout.token !== null) {
    await api.logout();
  }
  if (logout.token !== null) showSuccessToast('Déconnecté avec success');
  dispatch({
    type: types.LOGOUT,
    logout: logout.value,
  });
};

export const inscription = (user) => async (dispatch) => {
  const user1 = await api.register(user);
  dispatch({
    type: types.INSCRIPTION,
    user: user1,
  });
  return user1;
};

export const pushToken = (pushToken) => async (dispatch) => {
  const newPushToken = await api.pushToken(pushToken);
  if (newPushToken)
    dispatch({
      type: types.PUSH_TOKEN,
      pushToken: newPushToken,
    });
  else {
    dispatch({
      type: types.PUSH_TOKEN,
      pushToken: pushToken,
    });
  }
};

export const notification_redirect = (postLink) => async (dispatch) => {
  dispatch({
    type: types.NOTIFICATION_REDIRECT,
    postLink,
  });
};

export const login = (user) => async (dispatch) => {
  const authResponse = await api.login(user);
  if (authResponse?.access_token)
    dispatch({
      type: types.LOGIN,
      token: authResponse.access_token,
      tokenType: authResponse.token_type,
      user: authResponse.user,
    });

  return authResponse;
};

export const googleLogin = (id_token) => async (dispatch) => {
  const authResponse = await api.googleLogin({id_token});
  if (authResponse?.access_token)
    dispatch({
      type: types.LOGIN,
      token: authResponse.access_token,
      tokenType: authResponse.token_type,
      user: authResponse.user,
    });

  return authResponse;
};

export const register = (user) => async (dispatch) => {
  const registeredUser = await api.register(user);
  const authResponse = await api.login({
    email: user.email,
    password: user.password,
  });

  if (authResponse?.access_token)
    dispatch({
      type: types.LOGIN,
      token: authResponse.access_token,
      tokenType: authResponse.token_type,
      user: authResponse.user,
    });

  return {registeredUser, authResponse};
};

export const editUserScoreRoulette = (user) => async (dispatch) => {
  const roulette = await api.editUserScoreRoulette(user);
  if (roulette) {
    dispatch({
      type: types.ROULETTE,
      roulette,
    });
    return roulette;
  }
};

export const editUserScoreQuestions = (user) => async (dispatch) => {
  const questions = await api.editUserScoreQuestions(user);
  dispatch({
    type: types.QUESTIONS,
    questions,
  });
};

export const passwordReset = (user) => async () => {
  await api.passwordReset(user);
};

export const editUser = (user) => async (dispatch) => {
  const updatedUser = await api.editUser(user);
  if (updatedUser)
    dispatch({
      type: types.EDITUSER,
      updatedUser,
    });
};

export const changePassword = (payload) => async () => {
  await api.changePassword(payload);
};

export const roleEditUser = (user) => async () => {
  await api.editUser({data: user, _id: user._id});
};

export const deleteUser = (user) => async (dispatch) => {
  const updatedUser = await api.deleteUser(user);
  if (updatedUser)
    dispatch({
      type: types.DELETEUSER,
      updatedUser,
    });
};

export const spin = (user) => async (dispatch) => {
  const result = await api.editUserScoreRoulette(user);
  if (result) {
    dispatch({
      type: types.SPINS,
      result,
    });
    return result;
  }
};

export const resetSpin = (user) => async (dispatch) => {
  const result = await api.resetSpin(user);
  console.log(result);
  if (result)
    dispatch({
      type: types.SPINS,
      result,
    });
};

export const fetchProfile = () => async (dispatch) => {
  const result = await api.me();
  if (result) {
    dispatch({
      type: types.EDITUSER,
      updatedUser: result,
    });
    return result;
  }
};
