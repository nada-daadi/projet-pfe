import {Toast} from '@ant-design/react-native';
import {Text} from '../../components';
import {FontAwesome} from '@expo/vector-icons';
import {View} from 'react-native';
import api, {API_URL, clearPersistedAuthState, setAuthToken} from './api';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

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

const showErrorToast = (message) => {
  Toast.removeAll();
  Toast.info({
    content: (
      <Text color={'#FF0000'} center marginHorizontal={20} semibold>
        <FontAwesome name="exclamation-circle" size={20} />{' '}
        {' ' + message + ' '}
        <FontAwesome name="exclamation-circle" size={20} />
      </Text>
    ),
    mask: false,
  });
};

const getApiErrorMessage = (err, fallback) => {
  const data = err?.response?.data;
  const detail = err?.response?.data?.detail;

  if (Array.isArray(detail)) {
    return detail
      .map((item) => item?.msg || item?.message || String(item))
      .join('\n');
  }

  if (typeof detail === 'string') return detail;
  if (detail && typeof detail === 'object') {
    return detail.msg || detail.message || fallback;
  }
  if (typeof data?.message === 'string') return data.message;
  if (typeof data?.error === 'string') return data.error;
  if (data?.errors && typeof data.errors === 'object') {
    return Object.values(data.errors).flat().join('\n');
  }
  if (!err?.response && err?.message) return `${fallback}\n${err.message}`;

  return fallback;
};

const toFastApiRegisterPayload = (user) => ({
  name: String(user.name || '').trim(),
  email: String(user.email || '').trim().toLowerCase(),
  password: String(user.password || ''),
  // Fields from RegisterOxygene step 1:
  phone: user.phone ? String(user.phone).trim() : undefined,
  sexe: user.sexe || undefined,
  adresse: user.adresse ? String(user.adresse).trim() : undefined,
});

const toFastApiLoginPayload = (user) => ({
  email: String(user.email || '').trim().toLowerCase(),
  password: String(user.password || ''),
});

export const register = async (user) => {
  try {
    Toast.loading({
      content: 'Loading...',
      duration: 0,
    });

    const payload = toFastApiRegisterPayload(user);
    console.log('Register payload:', payload);
    console.log('Register URL:', `${API_URL}/api/auth/register`);

    const result = await api.post('/api/auth/register', payload);
    console.log('Register API response:', result);
    Toast.removeAll();
    return result.data;
  } catch (err) {
    console.log('Register API error:', err);
    console.log('Register API error response:', err?.response?.data);
    Toast.removeAll();
    showErrorToast(
      getApiErrorMessage(
        err,
        "Erreur : Impossible de terminer l'inscription. Veuillez réessayer.",
      ),
    );
    throw err;
  }
};

export const inscription = register;

export const login = async (user) => {
  let toastId = null;
  try {
    toastId = Toast.loading({
      content: 'Loading...',
      duration: 0,
    });
    const payload = toFastApiLoginPayload(user);
    console.log('Login payload:', payload);
    console.log('Login URL:', `${API_URL}/api/auth/login`);

    const result = await api.post('/api/auth/login', payload);
    console.log('API response:', result);
    const authResponse = result.data;

    if (!authResponse?.access_token || !authResponse?.user) {
      throw new Error('Invalid authentication response');
    }

    setAuthToken(authResponse.access_token);
    Toast.removeAll();
    showSuccessToast(
      "Connexion réussie : Vous êtes maintenant connecté ! Profitez d'un accès fluide à nos services.",
    );
    return authResponse;
  } catch (err) {
    console.log('API error:', err);
    console.log('API error response:', err?.response?.data);
    Toast.removeAll();
    showErrorToast(
      getApiErrorMessage(
        err,
        "Connexion échouée: Nous n'avons pas pu établir de connexion pour le moment. Veuillez vérifier votre connexion Internet et réessayer plus tard.",
      ),
    );
    throw err;
  }
};

export const googleLogin = async ({ id_token }) => {
  try {
    Toast.loading({
      content: 'Loading...',
      duration: 0,
    });

    console.log('Google login URL:', `${API_URL}/api/auth/google`);

    const result = await api.post('/api/auth/google', { id_token });
    const authResponse = result.data;

    if (!authResponse?.access_token || !authResponse?.user) {
      throw new Error('Invalid authentication response');
    }

    setAuthToken(authResponse.access_token);
    Toast.removeAll();
    showSuccessToast(
      "Connexion réussie : Vous êtes maintenant connecté via Google !",
    );

    return authResponse;
  } catch (err) {
    Toast.removeAll();
    showErrorToast(
      getApiErrorMessage(
        err,
        "Connexion échouée: Nous n'avons pas pu valider votre connexion Google. Veuillez réessayer.",
      ),
    );
    throw err;
  }
};

export const me = async () => {
  const result = await api.get('/api/auth/me');
  return result.data;
};

export const logout = async () => {
  try {
    // Attempt to sign out of Google to clear any cached sessions
    try {
      await GoogleSignin.signOut();
    } catch (googleErr) {
      // Ignore if user wasn't signed in via Google
    }
    await api.post('/api/auth/logout');
  } catch (err) {
    if (err?.response?.status && err.response.status !== 401) {
      console.log(err);
    }
  } finally {
    await clearPersistedAuthState();
    setAuthToken(null);
  }
};

export const passwordReset = async (user) => {
  try {
    Toast.loading({
      content: 'Loading...',
      duration: 0,
    });
    const result = await api.post('/api/auth/forgot-password', user);
    showSuccessToast(
      'Un email a été envoyé pour réinitialiser votre mot de passe.\n \n Veuillez vérifier votre boîte de réception.',
    );
    return result.data.token;
  } catch (err) {
    showErrorToast("Une erreur s'est produite, veuillez réessayer plus tard.");
  }
};

// Maps to FastAPI /api/users/me PATCH
export const editUser = async (user) => {
  try {
    Toast.loading({
      content: 'Loading...',
      duration: 0,
    });
    const result = await api.patch('/api/users/me', user.data);
    showSuccessToast('Enregistrer avec Success');
    return result.data;
  } catch (err) {
    showErrorToast("Connexion échouée: Nous n'avons pas pu établir de connexion pour le moment.");
  }
};

export const changePassword = async (payload) => {
  try {
    Toast.loading({
      content: 'Loading...',
      duration: 0,
    });
    const result = await api.post('/api/auth/change-password', payload);
    showSuccessToast('Mot de passe modifié avec succès');
    return result.data;
  } catch (err) {
    showErrorToast(getApiErrorMessage(err, "Erreur : Impossible de modifier le mot de passe."));
    throw err;
  }
};

// Maps to FastAPI /api/users/me DELETE
export const deleteUser = async (user) => {
  try {
    Toast.loading({
      content: 'Loading...',
      duration: 0,
    });
    const result = await api.delete('/api/users/me');
    showSuccessToast(user.success || "Compte supprimé");
    return result.data;
  } catch (err) {
    showErrorToast(user.fail || "Échec de suppression");
  }
};

// The following game-related endpoints are routed through the new api instance
export const editUserScoreRoulette = async (user) => {
  try {
    const result = await api.put(`/api/games/roulette/${user._id}`, { score: user._id });
    return result.data;
  } catch (err) {
    showErrorToast("Connexion échouée: Nous n'avons pas pu établir de connexion pour le moment.");
  }
};

export const pushToken = async (pushToken) => {
  try {
    const result = await api.post('/api/users/pushtoken', { pushToken: pushToken.toString() });
    return result.data;
  } catch (err) {
    console.log(err);
  }
};

export const resetSpin = async (user) => {
  try {
    Toast.loading({ content: 'Loading...', duration: 0 });
    const result = await api.put(`/api/games/roulettereset/${user._id}`, { score: user._id });
    Toast.removeAll();
    return result.data;
  } catch (err) {
    showErrorToast("Connexion échouée: Nous n'avons pas pu établir de connexion pour le moment.");
  }
};

export const editUserScoreQuestions = async (user) => {
  try {
    Toast.loading({ content: 'Loading...', duration: 0 });
    const result = await api.put(`/api/games/questions/${user._id}`, { score: user.data });
    showSuccessToast('Enregistrer avec Success');
    return result.data;
  } catch (err) {
    showErrorToast("Connexion échouée: Nous n'avons pas pu établir de connexion pour le moment.");
  }
};
