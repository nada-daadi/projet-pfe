import {CommonActions, createNavigationContainerRef} from '@react-navigation/native';

export const navigationRef = createNavigationContainerRef();

/**
 * Hard-redirect to Login screen (used for forced re-auth scenarios).
 */
export const resetToLogin = (): void => {
  if (!navigationRef.isReady()) return;
  navigationRef.dispatch(
    CommonActions.reset({index: 0, routes: [{name: 'Login'}]}),
  );
};

/**
 * After logout — go back to Main (guest mode).
 * Onboarding remains completed; the user stays in the app as a guest.
 * This is correct modern mobile UX (Instagram/LinkedIn behavior).
 */
export const resetToMain = (): void => {
  if (!navigationRef.isReady()) return;
  navigationRef.dispatch(
    CommonActions.reset({index: 0, routes: [{name: 'Main'}]}),
  );
};

/**
 * Navigate to any root-level route by name from anywhere in the app.
 * Bypasses nested navigator scope — always uses the root stack.
 */
export const navigateTo = (routeName: string, params?: object): void => {
  if (!navigationRef.isReady()) return;
  navigationRef.dispatch(
    CommonActions.navigate({name: routeName, params}),
  );
};
