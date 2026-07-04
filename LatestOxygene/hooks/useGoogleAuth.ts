import { useCallback, useState } from 'react';
import { useDispatch } from 'react-redux';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import * as loginActions from '../redux/actions/auth/index';

interface UseGoogleAuthOptions {
  /** Called to set an error message string in the parent component */
  setError: (msg: string | null) => void;
}

export const useGoogleAuth = ({ setError }: UseGoogleAuthOptions) => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);

  const handleGooglePress = useCallback(async () => {
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      // Sign out first so the native account chooser always appears
      // This prevents the SDK from silently reusing a cached session
      try {
        await GoogleSignin.signOut();
      } catch (_) {
        // Ignore – user may not have a cached session
      }

      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();

      const idToken = userInfo?.data?.idToken ?? (userInfo as any).idToken;

      if (!idToken) {
        setError('Erreur de connexion Google: Jeton manquant.');
        setLoading(false);
        return;
      }

      const authResponse = await (dispatch as any)(loginActions.googleLogin(idToken));

      if (authResponse?.access_token) {
        (navigation as any).dispatch(
          CommonActions.reset({ index: 0, routes: [{ name: 'Main' }] }),
        );
      }
    } catch (error: any) {
      setLoading(false);
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        // User cancelled — no error message needed
      } else if (error.code === statusCodes.IN_PROGRESS) {
        // Already in progress — ignore
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        setError('Les services Google Play ne sont pas disponibles.');
      } else {
        console.log('[useGoogleAuth] Google Signin Error:', error);
        setError(
          "Connexion Google échouée: Nous n'avons pas pu valider votre connexion Google. Veuillez réessayer.",
        );
      }
    } finally {
      setLoading(false);
    }
  }, [loading, dispatch, navigation, setError]);

  return { handleGooglePress, googleLoading: loading };
};
