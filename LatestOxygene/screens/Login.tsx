import React, {memo, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from 'react-native';
import {useNavigation} from '@react-navigation/core';
import {CommonActions} from '@react-navigation/native';
import {FontAwesome} from '@expo/vector-icons';
import {LinearGradient} from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import Constants from 'expo-constants';
import { useGoogleAuth } from '../hooks';

const _webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
console.log('[GoogleSignin] webClientId at configure:', _webClientId ?? 'MISSING!');

GoogleSignin.configure({
  webClientId: _webClientId,
});

WebBrowser.maybeCompleteAuthSession();



import {Block, Button, Image, Text} from '../components';
import {useData, useTheme, useTranslation} from '../hooks';
import * as regex from '../constants/regex';
import {useDispatch, useSelector} from 'react-redux';
import {logout} from '../redux/actions/auth';
import * as loginActions from '../redux/actions/auth/index';

// ─── Design Tokens ────────────────────────────────────────────────────────────
const C = {
  red: '#EF1C1C',
  redLight: '#FF6B6B',
  redFaint: 'rgba(239,28,28,0.08)',
  blue: '#3B82F6',
  blueFaint: 'rgba(59,130,246,0.08)',
  bg: '#F8F9FB',
  card: '#FFFFFF',
  text: '#1A1F36',
  sub: '#6B7280',
  border: '#E5E7EB',
  borderFocus: '#3B82F6',
  borderSuccess: '#10B981',
  borderError: '#EF4444',
  inputBg: '#F9FAFB',
  shadow: '#000000',
};

// ─── Audio Wave decoration ─────────────────────────────────────────────────
const WAVE = [6,12,20,9,26,16,22,8,18,28,12,22,7,18,14];
const AudioWave = ({color = C.red, opacity = 0.18}: {color?: string; opacity?: number}) => (
  <View style={{flexDirection:'row', alignItems:'center', gap: 3}}>
    {WAVE.map((h, i) => (
      <View key={i} style={{
        width: 3,
        height: h,
        borderRadius: 2,
        backgroundColor: color,
        opacity: opacity + (i % 3) * 0.04,
      }} />
    ))}
  </View>
);

// ─── Floating Auth Field ───────────────────────────────────────────────────
interface AuthFieldProps extends TextInputProps {
  icon: React.ComponentProps<typeof FontAwesome>['name'];
  label: string;
  valid?: boolean;
  invalid?: boolean;
  inputRef?: React.Ref<TextInput>;
}

const AuthField = memo(({
  icon,
  label,
  valid,
  invalid,
  inputRef,
  onFocus,
  onBlur,
  style,
  accessibilityLabel,
  ...props
}: AuthFieldProps) => {
  const [focused, setFocused] = useState(false);
  const labelAnim = useRef(new Animated.Value(props.value ? 1 : 0)).current;
  const borderAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(labelAnim, {
      toValue: focused || props.value ? 1 : 0,
      duration: 180,
      useNativeDriver: false,
    }).start();
  }, [focused, props.value]);

  useEffect(() => {
    Animated.timing(borderAnim, {
      toValue: focused ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [focused]);

  const borderColor = invalid
    ? C.borderError
    : valid
    ? C.borderSuccess
    : borderAnim.interpolate({inputRange:[0,1], outputRange:[C.border, C.borderFocus]});

  const labelY = labelAnim.interpolate({inputRange:[0,1], outputRange:[17, 0]});
  const labelSize = labelAnim.interpolate({inputRange:[0,1], outputRange:[14, 11]});
  const labelColor = labelAnim.interpolate({
    inputRange:[0,1],
    outputRange:[C.sub, focused ? C.blue : C.sub],
  });

  const handleFocus = useCallback<NonNullable<TextInputProps['onFocus']>>(
    event => {
      setFocused(true);
      onFocus?.(event);
    },
    [onFocus],
  );

  const handleBlur = useCallback<NonNullable<TextInputProps['onBlur']>>(
    event => {
      setFocused(false);
      onBlur?.(event);
    },
    [onBlur],
  );

  return (
    <View style={s.fieldWrap}>
      <Animated.Text
        pointerEvents="none"
        style={[s.floatLabel, {
          transform:[{translateY: labelY}],
          fontSize: labelSize,
          color: labelColor,
        }]}>
        {label}
      </Animated.Text>
      <Animated.View style={[s.field, {borderColor}]}>
        <FontAwesome
          name={icon}
          color={focused ? C.blue : C.sub}
          size={16}
          style={s.fieldIcon}
        />
        <TextInput
          ref={inputRef}
          {...props}
          onFocus={handleFocus}
          onBlur={handleBlur}
          style={[s.fieldInput, style]}
          placeholderTextColor="transparent"
          selectionColor={C.blue}
          accessibilityLabel={accessibilityLabel || label}
        />
        <View style={s.fieldBadgeSlot}>
          {valid && (
            <View style={s.fieldBadge}>
              <FontAwesome name="check" color={C.borderSuccess} size={12} />
            </View>
          )}
          {invalid && (
            <View style={[s.fieldBadge, {backgroundColor: 'rgba(239,68,68,0.08)'}]}>
              <FontAwesome name="times" color={C.borderError} size={12} />
            </View>
          )}
        </View>
      </Animated.View>
    </View>
  );
});

const getAuthErrorMessage = (err: any, fallback: string) => {
  const data = err?.response?.data;
  const detail = data?.detail;

  if (Array.isArray(detail)) {
    return detail
      .map(item => item?.msg || item?.message || String(item))
      .join('\n');
  }

  if (typeof detail === 'string') return detail;
  if (detail && typeof detail === 'object') {
    return detail.msg || detail.message || fallback;
  }
  if (typeof data?.message === 'string') return data.message;
  if (typeof data?.error === 'string') return data.error;
  if (!err?.response && err?.message) return `${fallback}\n${err.message}`;

  return fallback;
};

// ─── Social Button ─────────────────────────────────────────────────────────
const SocialBtn = ({icon, onPress}: {icon: string; onPress: () => void}) => {
  const scale = useRef(new Animated.Value(1)).current;
  const onIn = () => Animated.spring(scale, {toValue: 0.93, useNativeDriver: true}).start();
  const onOut = () => Animated.spring(scale, {toValue: 1, useNativeDriver: true, friction: 4}).start();

  return (
    <Animated.View style={{transform:[{scale}]}}>
      <TouchableOpacity
        accessibilityRole="button"
        activeOpacity={1}
        onPressIn={onIn}
        onPressOut={onOut}
        onPress={onPress}
        style={s.socialBtn}>
        <FontAwesome name={icon as any} color={C.text} size={18} />
      </TouchableOpacity>
    </Animated.View>
  );
};

// ─── Screen ────────────────────────────────────────────────────────────────
const Login = () => {
  const {t} = useTranslation();
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const rotated = useSelector((state: any) => state.languageReducer.dimension.rotated);
  const auth = useSelector((state: any) => state.authReducer);
  const {assets, colors} = useTheme();
  const {isDark} = useData();

  const heroOpacity = useRef(new Animated.Value(0)).current;
  const heroY = useRef(new Animated.Value(16)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardY = useRef(new Animated.Value(28)).current;
  const logoScale = useRef(new Animated.Value(0.82)).current;
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);

  const [registration, setRegistration] = useState({email: '', password: ''});
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);




  const handleChange = useCallback(
    (value: Partial<typeof registration>) => {
      setAuthError(null);
      setRegistration(s => ({...s, ...value}));
    },
    [],
  );

  const handleEmailChange = useCallback(
    (email: string) => handleChange({email}),
    [handleChange],
  );

  const handlePasswordChange = useCallback(
    (password: string) => handleChange({password}),
    [handleChange],
  );

  const focusPassword = useCallback(() => {
    passwordRef.current?.focus();
  }, []);

  useEffect(() => {
    if (auth.logout) {
      (dispatch as any)(logout({value: false, token: null}));
    }
  }, [dispatch, auth.logout]);

  useEffect(() => {
    Animated.stagger(120, [
      Animated.parallel([
        Animated.timing(heroOpacity, {toValue:1, duration:480, easing:Easing.out(Easing.cubic), useNativeDriver:true}),
        Animated.timing(heroY, {toValue:0, duration:480, easing:Easing.out(Easing.cubic), useNativeDriver:true}),
        Animated.spring(logoScale, {toValue:1, friction:5, tension:80, useNativeDriver:true}),
      ]),
      Animated.parallel([
        Animated.timing(cardOpacity, {toValue:1, duration:420, easing:Easing.out(Easing.cubic), useNativeDriver:true}),
        Animated.timing(cardY, {toValue:0, duration:420, easing:Easing.out(Easing.cubic), useNativeDriver:true}),
      ]),
    ]).start();
  }, []);

  useEffect(() => {
    if (auth.token !== null) {
      (navigation as any).dispatch(CommonActions.reset({index:0, routes:[{name:'Main'}]}));
    }
  }, [auth.token, navigation]);

  const isEmailValid = useMemo(
    () => regex.email.test(registration.email),
    [registration.email],
  );
  const isFormValid = isEmailValid && registration.password.length > 0;

  const { handleGooglePress, googleLoading } = useGoogleAuth({ setError: setAuthError });

  const sendData = useCallback(async () => {

    if (!isFormValid || loading) return;

    setLoading(true);
    setAuthError(null);
    try {
      const result = await (dispatch as any)(loginActions.login(registration));
      if (!result?.access_token) {
        throw new Error('Invalid authentication response');
      }
    } catch (err) {
      console.log('Login error:', err);
      setAuthError(
        getAuthErrorMessage(
          err,
          "Connexion échouée: Nous n'avons pas pu établir de connexion pour le moment. Veuillez vérifier votre connexion Internet et réessayer plus tard.",
        ),
      );
    } finally {
      setLoading(false);
    }
  }, [dispatch, isFormValid, loading, registration]);

  return (
    <Block safe style={[s.root, {backgroundColor: isDark ? '#0D1117' : C.bg}, { paddingTop: insets.top }]}>
      {/* Background */}
      <LinearGradient
        colors={isDark ? ['#0D1117', '#111827'] : ['#F8F9FB', '#F4F6FA']}
        start={{x:0, y:0}} end={{x:1, y:1}}
        style={StyleSheet.absoluteFill}
      />

      {/* Decorative blobs */}
      <View style={[s.blob, {top: -40, right: -60, backgroundColor: isDark ? 'rgba(239,28,28,0.08)' : 'rgba(239,28,28,0.06)'}]} />
      <View style={[s.blob, {top: 120, left: -80, width:200, height:200, backgroundColor: isDark ? 'rgba(59,130,246,0.07)' : 'rgba(59,130,246,0.05)'}]} />

      <KeyboardAvoidingView
        style={s.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[s.scroll, rotated && {paddingTop: 4}]}>

        {/* Top bar */}
        <Animated.View style={[s.topBar, {opacity: heroOpacity, transform:[{translateY: heroY}]}]}>
          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.7}
            onPress={() => navigation.goBack()}
            style={[s.backBtn, {backgroundColor: isDark ? '#1C2333' : C.card, borderColor: isDark ? '#2D3748' : C.border}]}>
            <FontAwesome name="angle-left" color={isDark ? '#F9FAFB' : C.text} size={20} />
          </TouchableOpacity>
        </Animated.View>

        {/* Hero */}
        <Animated.View style={[s.hero, {opacity: heroOpacity, transform:[{translateY: heroY}]}]}>
          <Animated.View style={[s.logoCard, {transform:[{scale: logoScale}]}]}>
            <LinearGradient
              colors={['rgba(239,28,28,0.07)', 'rgba(239,28,28,0.02)']}
              style={StyleSheet.absoluteFill}
              borderRadius={28}
            />
            <Image source={assets.logo} style={s.logo} resizeMode="contain" />
          </Animated.View>

          <View style={s.waveDecor}>
            <AudioWave color={C.red} opacity={0.22} />
          </View>

          <Text style={s.brand}>RADIO OXYGÈNE FM</Text>
          <Text style={[s.heroTitle, {color: isDark ? '#F9FAFB' : C.text}]}>
            {t('login.heroTitle') || 'Bienvenue sur Oxygène FM'}
          </Text>
          <Text style={[s.heroSub, {color: isDark ? '#9CA3AF' : C.sub}]}>
            {t('login.heroSub') || "Connectez-vous pour accéder à votre univers radio."}
          </Text>
        </Animated.View>

        {/* Auth Card */}
        <Animated.View style={[s.card, {opacity: cardOpacity, transform:[{translateY: cardY}], backgroundColor: isDark ? '#1C2333' : C.card, borderColor: isDark ? '#2D3748' : C.border}]}>

          {/* Social row */}
          <Text style={s.socialLabel}>{t('login.continueWith') || 'Continuer avec'}</Text>
          <View style={s.socialRow}>
            <SocialBtn icon="google" onPress={handleGooglePress} />
          </View>


          {/* Divider */}
          <View style={s.divRow}>
            <View style={[s.div, {backgroundColor: isDark ? '#2D3748' : C.border}]} />
            <Text style={[s.divTxt, {color: isDark ? '#6B7280' : C.sub}]}>{t('login.orByEmail') || 'ou par email'}</Text>
            <View style={[s.div, {backgroundColor: isDark ? '#2D3748' : C.border}]} />
          </View>

          {/* Fields */}
          <AuthField
            autoCapitalize="none"
            keyboardType="email-address"
            label={t('common.email')}
            icon="envelope-o"
            placeholder={t('common.emailPlaceholder')}
            inputRef={emailRef}
            returnKeyType="next"
            textContentType="emailAddress"
            autoComplete="email"
            autoCorrect={false}
            value={registration.email}
            valid={Boolean(registration.email && isEmailValid)}
            invalid={Boolean(registration.email && !isEmailValid)}
            onChangeText={handleEmailChange}
            onSubmitEditing={focusPassword}
            blurOnSubmit={false}
          />

          <AuthField
            inputRef={passwordRef}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="password"
            autoComplete="password"
            returnKeyType="done"
            label={t('common.password')}
            icon="lock"
            placeholder={t('common.passwordPlaceholder')}
            value={registration.password}
            onChangeText={handlePasswordChange}
            onSubmitEditing={sendData}
          />

          {/* Forgot */}
          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.7}
            onPress={() => (navigation as any).navigate('ForgotPassword')}
            style={s.forgotBtn}>
            <Text style={s.forgotTxt}>{t('common.forgotPassword')}</Text>
          </TouchableOpacity>

          {authError && (
            <Text accessibilityRole="alert" style={s.formError}>
              {authError}
            </Text>
          )}

          {/* Submit */}
          <Button
            onPress={sendData}
            gradient={['#EF1C1C', '#C70000']}
            style={[s.submitBtn, (!isFormValid || loading) && s.submitDisabled]}
            disabled={!isFormValid || loading}>
            <View style={s.submitInner}>
              <Text bold white style={s.submitTxt}>
                {loading ? (t('common.loading') || 'Connexion...') : t('common.signin')}
              </Text>
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <View style={s.submitArrow}>
                  <FontAwesome name="arrow-right" color="#fff" size={13} />
                </View>
              )}
            </View>
          </Button>

          {/* Switch */}
          <View style={s.switchRow}>
            <Text style={[s.switchTxt, {color: isDark ? '#9CA3AF' : C.sub}]}>{t('login.newUser') || 'Nouveau sur Oxygène?'}</Text>
            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.7}
              onPress={() => (navigation as any).navigate('Signup')}>
              <Text style={s.switchLink}> {t('common.signup')}</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Block>
  );
};

export default Login;

// ─── Styles ────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: {flex:1, backgroundColor: C.bg},
  keyboard: {flex: 1},
  scroll: {flexGrow:1, paddingHorizontal:24, paddingTop:12, paddingBottom:36},
  blob: {
    position:'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
  },

  // Top bar
  topBar: {minHeight:52, justifyContent:'center', marginBottom:4},
  backBtn: {
    width:44, height:44,
    borderRadius:22,
    alignItems:'center', justifyContent:'center',
    backgroundColor: C.card,
    borderWidth:1, borderColor: C.border,
    shadowColor: C.shadow,
    shadowOffset:{width:0, height:2},
    shadowOpacity:0.06, shadowRadius:6,
    elevation:2,
  },

  // Hero
  hero: {alignItems:'center', paddingTop:8, paddingBottom:28},
  logoCard: {
    width:108, height:108,
    borderRadius:28,
    alignItems:'center', justifyContent:'center',
    backgroundColor: C.card,
    borderWidth:1.5, borderColor:'rgba(239,28,28,0.12)',
    shadowColor: C.red,
    shadowOffset:{width:0, height:8},
    shadowOpacity:0.18, shadowRadius:20,
    elevation:8,
    overflow:'hidden',
  },
  logo: {width:76, height:76},
  waveDecor: {marginTop:16, marginBottom:6},
  brand: {
    color: C.red,
    fontFamily:'OpenSans-Bold',
    fontSize:10,
    letterSpacing:2.2,
    marginBottom:10,
  },
  heroTitle: {
    color: C.text,
    fontFamily:'OpenSans-ExtraBold',
    fontSize:30,
    lineHeight:38,
    textAlign:'center',
    marginBottom:8,
  },
  heroSub: {
    color: C.sub,
    fontFamily:'OpenSans-Regular',
    fontSize:14,
    lineHeight:22,
    textAlign:'center',
    maxWidth:260,
  },

  // Card
  card: {
    backgroundColor: C.card,
    borderRadius:24,
    padding:28,
    borderWidth:1, borderColor: C.border,
    shadowColor: C.shadow,
    shadowOffset:{width:0, height:8},
    shadowOpacity:0.07, shadowRadius:20,
    elevation:5,
  },

  // Social
  socialLabel: {
    color: C.sub,
    fontFamily:'OpenSans-SemiBold',
    fontSize:12,
    textAlign:'center',
    marginBottom:14,
  },
  socialRow: {
    flexDirection:'row',
    justifyContent:'center',
    gap:16,
    marginBottom:20,
  },
  socialBtn: {
    width:52, height:52,
    borderRadius:26,
    alignItems:'center', justifyContent:'center',
    backgroundColor: C.bg,
    borderWidth:1.5, borderColor: C.border,
    shadowColor: C.shadow,
    shadowOffset:{width:0, height:2},
    shadowOpacity:0.05, shadowRadius:4,
    elevation:1,
  },

  // Divider
  divRow: {flexDirection:'row', alignItems:'center', gap:10, marginBottom:20},
  div: {flex:1, height:1, backgroundColor: C.border},
  divTxt: {color: C.sub, fontFamily:'OpenSans-Regular', fontSize:12},

  // Fields
  fieldWrap: {marginBottom:20, position:'relative', paddingTop:18},
  floatLabel: {
    position:'absolute',
    left:16,
    fontFamily:'OpenSans-SemiBold',
    zIndex:1,
  },
  field: {
    minHeight:54,
    borderRadius:14,
    paddingHorizontal:16,
    flexDirection:'row',
    alignItems:'center',
    backgroundColor: C.inputBg,
    borderWidth:1.5,
    gap:10,
  },
  fieldIcon: {opacity:0.7},
  fieldInput: {
    flex:1,
    height:54,
    color: C.text,
    fontFamily:'OpenSans-Regular',
    fontSize:14,
  },
  fieldBadgeSlot: {
    width:24,
    height:24,
    alignItems:'center',
    justifyContent:'center',
  },
  fieldBadge: {
    width:24, height:24,
    borderRadius:12,
    alignItems:'center', justifyContent:'center',
    backgroundColor:'rgba(16,185,129,0.08)',
  },

  // Forgot
  forgotBtn: {alignSelf:'flex-end', paddingVertical:4, marginTop:-8, marginBottom:20},
  forgotTxt: {color: C.blue, fontFamily:'OpenSans-SemiBold', fontSize:13},

  // Submit
  formError: {
    color: C.borderError,
    fontFamily:'OpenSans-SemiBold',
    fontSize:12,
    lineHeight:18,
    textAlign:'center',
    marginBottom:14,
  },
  submitBtn: {
    height:54,
    borderRadius:16,
    shadowColor: C.red,
    shadowOffset:{width:0, height:8},
    shadowOpacity:0.28, shadowRadius:16,
    elevation:6,
    marginBottom:20,
  },
  submitDisabled: {opacity:0.55, shadowOpacity:0.05},
  submitInner: {flexDirection:'row', alignItems:'center', justifyContent:'center', gap:10},
  submitTxt: {fontFamily:'OpenSans-Bold', fontSize:16},
  submitArrow: {
    width:28, height:28,
    borderRadius:14,
    backgroundColor:'rgba(255,255,255,0.22)',
    alignItems:'center', justifyContent:'center',
  },

  // Switch
  switchRow: {flexDirection:'row', justifyContent:'center', alignItems:'center'},
  switchTxt: {color: C.sub, fontFamily:'OpenSans-Regular', fontSize:13},
  switchLink: {color: C.red, fontFamily:'OpenSans-Bold', fontSize:13},
});
