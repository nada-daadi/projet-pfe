import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/core';
import { CommonActions } from '@react-navigation/native';
import { FontAwesome } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import axios from 'axios';
import Toast from 'react-native-easy-toast';
import { useDispatch, useSelector } from 'react-redux';
import * as inscriptionAction from '../redux/actions/auth/index';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import * as WebBrowser from 'expo-web-browser';
import Constants from 'expo-constants';

const _webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
console.log('[GoogleSignin] webClientId at configure:', _webClientId ?? 'MISSING!');

GoogleSignin.configure({
  webClientId: _webClientId,
});


WebBrowser.maybeCompleteAuthSession();


import { Block, Button, Image, Text } from '../components/';
import { useData, useTheme, useTranslation, useGoogleAuth } from '../hooks/';
import * as regex from '../constants/regex';

// ─── Design Tokens (identical to Login) ──────────────────────────────────────
const C = {
  red: '#EF1C1C',
  redDeep: '#C70000',
  blue: '#3B82F6',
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

// ─── Audio Wave (identical to Login) ─────────────────────────────────────────
const WAVE = [6, 12, 20, 9, 26, 16, 22, 8, 18, 28, 12, 22, 7, 18, 14];
const AudioWave = ({ color = C.red, opacity = 0.18 }: { color?: string; opacity?: number }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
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

// ─── Step Indicator ───────────────────────────────────────────────────────────
interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
  labels: string[];
}

const StepIndicator = ({ currentStep, totalSteps, labels, isDark }: StepIndicatorProps & { isDark: boolean }) => {
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: currentStep / (totalSteps - 1),
      duration: 380,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [currentStep]);

  const lineWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={step.wrapper}>
      <View style={step.lineTrack}>
        <Animated.View style={[step.lineFill, { width: lineWidth }]} />
      </View>
      <View style={step.circles}>
        {Array.from({ length: totalSteps }).map((_, i) => {
          const done = i < currentStep;
          const active = i === currentStep;
          return (
            <View key={i} style={step.circleWrap}>
              <View style={[step.circle, done && step.circleDone, active && step.circleActive, !done && !active && { backgroundColor: isDark ? '#1C2333' : C.bg, borderColor: isDark ? '#2D3748' : C.border }]}>
                {done ? (
                  <FontAwesome name="check" color="#fff" size={11} />
                ) : (
                  <Text style={[step.circleNum, (done || active) && { color: '#fff' }, !done && !active && { color: isDark ? '#9CA3AF' : C.sub }]}>
                    {i + 1}
                  </Text>
                )}
              </View>
              <Text style={[step.circleLabel, active && { color: isDark ? '#F9FAFB' : C.text, fontFamily: 'OpenSans-Bold' }, !active && { color: isDark ? '#6B7280' : C.sub }]}>
                {labels[i]}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const step = StyleSheet.create({
  wrapper: { paddingHorizontal: 8, marginBottom: 24 },
  lineTrack: {
    position: 'absolute',
    top: 21,
    left: 40,
    right: 40,
    height: 2,
    backgroundColor: C.border,
    borderRadius: 1,
  },
  lineFill: { height: '100%', backgroundColor: C.red, borderRadius: 1 },
  circles: { flexDirection: 'row', justifyContent: 'space-between' },
  circleWrap: { alignItems: 'center', gap: 6 },
  circle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.bg,
    borderWidth: 2,
    borderColor: C.border,
  },
  circleActive: {
    backgroundColor: C.red,
    borderColor: C.red,
    shadowColor: C.red,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  circleDone: { backgroundColor: '#10B981', borderColor: '#10B981' },
  circleNum: { color: C.sub, fontFamily: 'OpenSans-Bold', fontSize: 14 },
  circleLabel: { color: C.sub, fontFamily: 'OpenSans-Regular', fontSize: 11 },
});

// ─── Floating Auth Field (memo, identical to Login) ───────────────────────────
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
      : borderAnim.interpolate({ inputRange: [0, 1], outputRange: [C.border, C.borderFocus] });

  const labelY = labelAnim.interpolate({ inputRange: [0, 1], outputRange: [17, 0] });
  const labelSize = labelAnim.interpolate({ inputRange: [0, 1], outputRange: [14, 11] });
  const labelColor = labelAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [C.sub, focused ? C.blue : C.sub],
  });

  const handleFocus = useCallback<NonNullable<TextInputProps['onFocus']>>(
    event => { setFocused(true); onFocus?.(event); },
    [onFocus],
  );

  const handleBlur = useCallback<NonNullable<TextInputProps['onBlur']>>(
    event => { setFocused(false); onBlur?.(event); },
    [onBlur],
  );

  const isMultiline = props.multiline;

  return (
    <View style={[s.fieldWrap, isMultiline && { paddingTop: 18 }]}>
      <Animated.Text
        pointerEvents="none"
        style={[s.floatLabel, {
          transform: [{ translateY: labelY }],
          fontSize: labelSize,
          color: labelColor,
        }]}>
        {label}
      </Animated.Text>
      <Animated.View style={[s.field, { borderColor }, isMultiline && s.fieldMulti]}>
        <FontAwesome
          name={icon}
          color={focused ? C.blue : C.sub}
          size={16}
          style={[s.fieldIcon, isMultiline && { marginTop: 2 }]}
        />
        <TextInput
          ref={inputRef}
          {...props}
          onFocus={handleFocus}
          onBlur={handleBlur}
          style={[s.fieldInput, style, isMultiline && s.fieldInputMulti]}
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
            <View style={[s.fieldBadge, { backgroundColor: 'rgba(239,68,68,0.08)' }]}>
              <FontAwesome name="times" color={C.borderError} size={12} />
            </View>
          )}
        </View>
      </Animated.View>
    </View>
  );
});

// ─── Gender Selector ──────────────────────────────────────────────────────────
const GenderSelector = ({
  selected,
  onSelect,
  isDark,
}: {
  selected: string | null;
  onSelect: (v: string) => void;
  isDark: boolean;
}) => {
  const { t } = useTranslation();
  const options = [
    { label: t('common.male') || 'Homme', value: 'H', icon: 'mars' },
    { label: t('common.female') || 'Femme', value: 'F', icon: 'venus' },
  ];

  return (
    <View style={s.fieldWrap}>
      <Text style={[s.genderLabel, { color: isDark ? '#9CA3AF' : C.sub }]}>{t('common.gender') || 'Genre'}</Text>
      <View style={s.genderRow}>
        {options.map(opt => {
          const active = selected === opt.value;
          return (
            <TouchableOpacity
              key={opt.value}
              accessibilityRole="button"
              activeOpacity={0.8}
              onPress={() => onSelect(opt.value)}
              style={[s.genderBtn, { backgroundColor: isDark ? '#1C2333' : C.inputBg, borderColor: isDark ? '#2D3748' : C.border }, active && s.genderBtnActive]}>
              <View style={[s.genderIcon, { backgroundColor: isDark ? '#0D1117' : C.bg }, active && s.genderIconActive]}>
                <FontAwesome
                  name={opt.icon as any}
                  color={active ? '#fff' : (isDark ? '#9CA3AF' : C.sub)}
                  size={16}
                />
              </View>
              <Text style={[s.genderTxt, { color: isDark ? '#9CA3AF' : C.sub }, active && s.genderTxtActive]}>{opt.label}</Text>
              {active && (
                <View style={s.genderCheck}>
                  <FontAwesome name="check" color="#fff" size={9} />
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

// ─── Social Button (identical to Login) ──────────────────────────────────────
const SocialBtn = ({ icon, onPress }: { icon: string; onPress: () => void }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const onIn = () => Animated.spring(scale, { toValue: 0.93, useNativeDriver: true }).start();
  const onOut = () => Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 4 }).start();

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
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

// ─── Interfaces ───────────────────────────────────────────────────────────────
interface IRegistration {
  email: string;
  password: string;
  agreed: boolean;
}
interface IFirstRegistration {
  name: string;
  sexe: string;
  adresse: string;
  phone: string;
}

// ─── Screen ───────────────────────────────────────────────────────────────────
const RegisterOxygene = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const rotated = useSelector((state: any) => state.languageReducer.dimension.rotated);
  const { assets, colors } = useTheme();
  const { isDark } = useData();

  // Animations
  const heroOpacity = useRef(new Animated.Value(0)).current;
  const heroY = useRef(new Animated.Value(16)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardY = useRef(new Animated.Value(28)).current;
  const logoScale = useRef(new Animated.Value(0.82)).current;
  const stepAnim = useRef(new Animated.Value(0)).current;

  // State
  const [currentStep, setCurrentStep] = useState(0);
  const [sent, setSent] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [registration, setRegistration] = useState<IRegistration>({
    email: '', password: '', agreed: false,
  });
  const [registrationFirst, setFirstRegistration] = useState<IFirstRegistration>({
    name: '', phone: '', sexe: '', adresse: '',
  });
  const [selectedSexe, setSelectedSexe] = useState<string | null>(null);

  const toastSuccess = useRef<any>(null);
  const toastError = useRef<any>(null);



  const { handleGooglePress, googleLoading } = useGoogleAuth({ setError: setSubmitError });

  // Refs for keyboard nav
  const phoneRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);

  const handleChange = useCallback(
    (v: Partial<IRegistration>) => {
      setSubmitError(null);
      setRegistration(s => ({ ...s, ...v }));
    },
    [],
  );
  const handleFirstChange = useCallback(
    (v: Partial<IFirstRegistration>) => setFirstRegistration(s => ({ ...s, ...v })),
    [],
  );

  // Entrance animation
  useEffect(() => {
    Animated.stagger(120, [
      Animated.parallel([
        Animated.timing(heroOpacity, { toValue: 1, duration: 480, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(heroY, { toValue: 0, duration: 480, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.spring(logoScale, { toValue: 1, friction: 5, tension: 80, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(cardOpacity, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(cardY, { toValue: 0, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  const animateStep = (newStep: number) => {
    Animated.sequence([
      Animated.timing(stepAnim, { toValue: -16, duration: 150, useNativeDriver: true }),
      Animated.timing(stepAnim, { toValue: 0, duration: 280, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
    setCurrentStep(newStep);
  };

  // Validation
  const isFirstValid = useMemo(() => ({
    name: regex.name.test(registrationFirst.name),
    sexe: registrationFirst.sexe === 'H' || registrationFirst.sexe === 'F',
    adresse: regex.name.test(registrationFirst.adresse),
    phone: regex.phone.test(registrationFirst.phone),
  }), [registrationFirst]);

  const isValid = useMemo(() => ({
    email: regex.email.test(registration.email),
    password: regex.password.test(registration.password),
    agreed: registration.agreed,
  }), [registration]);

  const step1Valid = !Object.values(isFirstValid).includes(false);
  const step2Valid = !Object.values(isValid).includes(false);

  const sendData = useCallback(async () => {
    if (!step2Valid || loading) return;
    setLoading(true);
    setSubmitError(null);
    try {
      // Merge both step payloads into one object matching toFastApiRegisterPayload
      const payload = {
        ...registrationFirst,          // name, phone, sexe, adresse
        email: registration.email,
        password: registration.password,
      };
      await (dispatch as any)(inscriptionAction.register(payload));
      // register action in auth/index.ts auto-logs in and dispatches LOGIN,
      // which triggers the navigation useEffect in Login — but here we navigate manually:
      (navigation as any).dispatch(
        CommonActions.reset({ index: 0, routes: [{ name: 'Main' }] }),
      );
    } catch (err: any) {
      const msg =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        "Inscription échouée. Veuillez réessayer.";
      setSubmitError(typeof msg === 'string' ? msg : "Inscription échouée. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  }, [step2Valid, loading, registrationFirst, registration, dispatch, navigation]);

  const stepLabels = [t('register.step1') || 'Profil', t('register.step2') || 'Compte'];

  return (
    <Block safe style={[s.root, { backgroundColor: isDark ? '#0D1117' : C.bg }, { paddingTop: insets.top }]}>
      <LinearGradient
        colors={isDark ? ['#0D1117', '#111827'] : ['#F8F9FB', '#F4F6FA']}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={[s.blob, { top: -40, right: -60, backgroundColor: isDark ? 'rgba(239,28,28,0.08)' : 'rgba(239,28,28,0.06)' }]} />
      <View style={[s.blob, { top: 120, left: -80, width: 200, height: 200, backgroundColor: isDark ? 'rgba(59,130,246,0.07)' : 'rgba(59,130,246,0.05)' }]} />

      <Toast ref={toastError} style={s.toastErr} position="top" fadeInDuration={250} fadeOutDuration={7000} textStyle={s.toastTxt} />
      <Toast ref={toastSuccess} style={s.toastOk} position="top" fadeInDuration={250} fadeOutDuration={10000} textStyle={s.toastTxt} />

      <KeyboardAvoidingView
        style={s.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[s.scroll, rotated && { paddingTop: 4 }]}>

          {/* Top bar */}
          <Animated.View style={[s.topBar, { opacity: heroOpacity, transform: [{ translateY: heroY }] }]}>
            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.7}
              onPress={() => (currentStep > 0 ? animateStep(currentStep - 1) : (navigation as any).dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Main' }] })))}
              style={[s.backBtn, { backgroundColor: isDark ? '#1C2333' : C.card, borderColor: isDark ? '#2D3748' : C.border }]}>
              <FontAwesome name="angle-left" color={isDark ? '#F9FAFB' : C.text} size={20} />
            </TouchableOpacity>
          </Animated.View>

          {/* Hero */}
          <Animated.View style={[s.hero, { opacity: heroOpacity, transform: [{ translateY: heroY }] }]}>
            <Animated.View style={[s.logoCard, { transform: [{ scale: logoScale }] }]}>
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
            <Text style={[s.heroTitle, { color: isDark ? '#F9FAFB' : C.text }]}>
              {t('register.createTitle') || 'Créer votre compte'}
            </Text>
            <Text style={[s.heroSub, { color: isDark ? '#9CA3AF' : C.sub }]}>
              {t('register.heroSub') || "Rejoignez la communauté Oxygène FM en quelques étapes simples."}
            </Text>
          </Animated.View>

          {/* Card */}
          <Animated.View style={[s.card, { opacity: cardOpacity, transform: [{ translateY: cardY }], backgroundColor: isDark ? '#1C2333' : C.card, borderColor: isDark ? '#2D3748' : C.border }]}>

            {/* Step indicator */}
            <StepIndicator currentStep={currentStep} totalSteps={2} labels={[t('register.step1') || 'Profil', t('register.step2') || 'Compte']} isDark={isDark} />

            {/* Step content */}
            <Animated.View style={{ transform: [{ translateY: stepAnim }] }}>

              {currentStep === 0 ? (
                <View>
                  {/* Social sign-up row (Step 1 only) */}
                  <Text style={[s.socialLabel, { color: isDark ? '#9CA3AF' : C.sub }]}>{t('login.continueWith') || 'Continuer avec'}</Text>
                  <View style={s.socialRow}>
                    <SocialBtn icon="google" onPress={handleGooglePress} />
                  </View>

                  <View style={s.divRow}>
                    <View style={[s.div, { backgroundColor: isDark ? '#2D3748' : C.border }]} />
                    <Text style={[s.divTxt, { color: isDark ? '#6B7280' : C.sub }]}>{t('register.fillForm') || 'ou remplir le formulaire'}</Text>
                    <View style={[s.div, { backgroundColor: isDark ? '#2D3748' : C.border }]} />
                  </View>

                  <AuthField
                    autoCapitalize="words"
                    label={t('common.name')}
                    icon="user-o"
                    value={registrationFirst.name}
                    valid={Boolean(registrationFirst.name && isFirstValid.name)}
                    invalid={Boolean(registrationFirst.name && !isFirstValid.name)}
                    onChangeText={v => handleFirstChange({ name: v })}
                    returnKeyType="next"
                    onSubmitEditing={() => phoneRef.current?.focus()}
                    blurOnSubmit={false}
                  />
                  <AuthField
                    inputRef={phoneRef}
                    keyboardType="phone-pad"
                    label={t('common.phone')}
                    icon="phone"
                    value={registrationFirst.phone}
                    valid={Boolean(registrationFirst.phone && isFirstValid.phone)}
                    invalid={Boolean(registrationFirst.phone && !isFirstValid.phone)}
                    onChangeText={v => handleFirstChange({ phone: v })}
                    returnKeyType="next"
                  />
                  <GenderSelector
                    selected={selectedSexe}
                    onSelect={v => {
                      setSelectedSexe(v);
                      handleFirstChange({ sexe: v });
                    }}
                    isDark={isDark}
                  />
                  <AuthField
                    multiline
                    textAlignVertical="top"
                    label="Adresse"
                    icon="map-marker"
                    value={registrationFirst.adresse}
                    valid={Boolean(registrationFirst.adresse && isFirstValid.adresse)}
                    invalid={Boolean(registrationFirst.adresse && !isFirstValid.adresse)}
                    onChangeText={v => handleFirstChange({ adresse: v })}
                  />
                </View>
              ) : (
                <View>
                  <AuthField
                    inputRef={emailRef}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    textContentType="emailAddress"
                    autoComplete="email"
                    autoCorrect={false}
                    label={t('common.email')}
                    icon="envelope-o"
                    value={registration.email}
                    valid={Boolean(registration.email && isValid.email)}
                    invalid={Boolean(registration.email && !isValid.email)}
                    onChangeText={v => handleChange({ email: v })}
                    returnKeyType="next"
                    onSubmitEditing={() => passwordRef.current?.focus()}
                    blurOnSubmit={false}
                  />
                  <AuthField
                    inputRef={passwordRef}
                    secureTextEntry
                    autoCapitalize="none"
                    autoCorrect={false}
                    textContentType="newPassword"
                    autoComplete="new-password"
                    label={t('common.password')}
                    icon="lock"
                    value={registration.password}
                    valid={Boolean(registration.password && isValid.password)}
                    invalid={Boolean(registration.password && !isValid.password)}
                    onChangeText={v => handleChange({ password: v })}
                    returnKeyType="done"
                    onSubmitEditing={sendData}
                  />
                  {registration.password && !isValid.password && (
                    <Text style={s.pwErr}>{t('common.passwordError')}</Text>
                  )}

                  {/* Terms */}
                  <TouchableOpacity
                    accessibilityRole="button"
                    activeOpacity={0.85}
                    onPress={() => handleChange({ agreed: !registration.agreed })}
                    style={[s.termsCard, { backgroundColor: isDark ? '#0F1923' : C.bg, borderColor: isDark ? '#2D3748' : C.border }]}>
                    <View style={[s.termsCheck, { backgroundColor: isDark ? '#1C2333' : C.card, borderColor: isDark ? '#2D3748' : C.border }, registration.agreed && s.termsCheckActive]}>
                      {registration.agreed && <FontAwesome name="check" color="#fff" size={11} />}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[s.termsTxt, { color: isDark ? '#9CA3AF' : C.sub }]}>
                        {t('common.agree')}
                        <Text
                          style={s.termsLink}
                          onPress={() => Linking.openURL('https://www.fawwalha.com/')}>
                          {t('common.terms')}
                        </Text>
                      </Text>
                    </View>
                  </TouchableOpacity>

                  {submitError && (
                    <Text accessibilityRole="alert" style={s.formError}>
                      {submitError}
                    </Text>
                  )}
                </View>
              )}
            </Animated.View>

            {/* Actions */}
            {currentStep === 0 ? (
              <View style={s.actions}>
                <Button
                  onPress={() => step1Valid && animateStep(1)}
                  gradient={[C.red, C.redDeep]}
                  style={[s.submitBtn, !step1Valid && s.submitDisabled]}
                  disabled={!step1Valid}>
                  <View style={s.submitInner}>
                    <Text bold white style={s.submitTxt}>Suivant</Text>
                    <View style={s.submitArrow}>
                      <FontAwesome name="arrow-right" color="#fff" size={13} />
                    </View>
                  </View>
                </Button>
                <View style={s.switchRow}>
                  <Text style={[s.switchTxt, { color: isDark ? '#9CA3AF' : C.sub }]}>{t('login.alreadyHaveAccount') || 'Déjà un compte?'}</Text>
                  <TouchableOpacity
                    accessibilityRole="button"
                    activeOpacity={0.7}
                    onPress={() => (navigation as any).navigate('Login')}>
                    <Text style={s.switchLink}> {t('common.signin')}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View style={s.actions}>
                <Button
                  onPress={sendData}
                  gradient={[C.red, C.redDeep]}
                  style={[s.submitBtn, (!step2Valid || loading) && s.submitDisabled]}
                  disabled={!step2Valid || loading}>
                  <View style={s.submitInner}>
                    <Text bold white style={s.submitTxt}>
                      {loading ? (t('common.loading') || 'Création...') : sent ? t('register.resendEmail') || "Renvoyer l'email" : t('register.createAccount') || 'Créer mon compte'}
                    </Text>
                    {!loading && (
                      <View style={s.submitArrow}>
                        <FontAwesome name="check" color="#fff" size={12} />
                      </View>
                    )}
                  </View>
                </Button>
                <TouchableOpacity
                  accessibilityRole="button"
                  activeOpacity={0.7}
                  onPress={() => animateStep(0)}
                  style={[s.ghostBtn, { backgroundColor: isDark ? '#1C2333' : C.bg, borderColor: isDark ? '#2D3748' : C.border }]}>
                  <FontAwesome name="angle-left" color={isDark ? '#9CA3AF' : C.sub} size={14} style={{ marginRight: 4 }} />
                  <Text style={[s.ghostTxt, { color: isDark ? '#E2E8F0' : C.text }]}>{t('register.previous') || 'Précédent'}</Text>
                </TouchableOpacity>
                <View style={s.switchRow}>
                  <Text style={[s.switchTxt, { color: isDark ? '#9CA3AF' : C.sub }]}>{t('login.alreadyHaveAccount') || 'Déjà un compte?'}</Text>
                  <TouchableOpacity
                    accessibilityRole="button"
                    activeOpacity={0.7}
                    onPress={() => (navigation as any).navigate('Login')}>
                    <Text style={s.switchLink}> {t('common.signin')}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Block>
  );
};

export default RegisterOxygene;

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  keyboard: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 12, paddingBottom: 40 },
  blob: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
  },

  // Top bar
  topBar: { minHeight: 52, justifyContent: 'center', marginBottom: 4 },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },

  // Hero
  hero: { alignItems: 'center', paddingTop: 8, paddingBottom: 28 },
  logoCard: {
    width: 108,
    height: 108,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.card,
    borderWidth: 1.5,
    borderColor: 'rgba(239,28,28,0.12)',
    shadowColor: C.red,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 8,
    overflow: 'hidden',
  },
  logo: { width: 76, height: 76 },
  waveDecor: { marginTop: 16, marginBottom: 6 },
  brand: {
    color: C.red,
    fontFamily: 'OpenSans-Bold',
    fontSize: 10,
    letterSpacing: 2.2,
    marginBottom: 10,
  },
  heroTitle: {
    color: C.text,
    fontFamily: 'OpenSans-ExtraBold',
    fontSize: 28,
    lineHeight: 36,
    textAlign: 'center',
    marginBottom: 8,
  },
  heroSub: {
    color: C.sub,
    fontFamily: 'OpenSans-Regular',
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    maxWidth: 268,
  },

  // Card
  card: {
    backgroundColor: C.card,
    borderRadius: 24,
    padding: 28,
    borderWidth: 1,
    borderColor: C.border,
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.07,
    shadowRadius: 20,
    elevation: 5,
  },

  // Social (identical to Login)
  socialLabel: {
    color: C.sub,
    fontFamily: 'OpenSans-SemiBold',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 14,
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 20,
  },
  socialBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.bg,
    borderWidth: 1.5,
    borderColor: C.border,
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },

  // Divider (identical to Login)
  divRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
  div: { flex: 1, height: 1, backgroundColor: C.border },
  divTxt: { color: C.sub, fontFamily: 'OpenSans-Regular', fontSize: 12 },

  // Fields (identical to Login)
  fieldWrap: { marginBottom: 20, position: 'relative', paddingTop: 18 },
  floatLabel: {
    position: 'absolute',
    left: 16,
    fontFamily: 'OpenSans-SemiBold',
    zIndex: 1,
  },
  field: {
    minHeight: 54,
    borderRadius: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.inputBg,
    borderWidth: 1.5,
    gap: 10,
  },
  fieldMulti: {
    minHeight: 96,
    alignItems: 'flex-start',
    paddingTop: 16,
  },
  fieldIcon: { opacity: 0.7 },
  fieldInput: {
    flex: 1,
    height: 54,
    color: C.text,
    fontFamily: 'OpenSans-Regular',
    fontSize: 14,
  },
  fieldInputMulti: {
    height: 76,
    paddingTop: 0,
    textAlignVertical: 'top',
  },
  fieldBadgeSlot: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(16,185,129,0.08)',
  },

  // Gender selector
  genderLabel: {
    color: C.sub,
    fontFamily: 'OpenSans-SemiBold',
    fontSize: 11,
    marginBottom: 8,
    letterSpacing: 0.4,
  },
  genderRow: { flexDirection: 'row', gap: 12 },
  genderBtn: {
    flex: 1,
    minHeight: 64,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: C.inputBg,
    borderWidth: 1.5,
    borderColor: C.border,
    position: 'relative',
  },
  genderBtnActive: {
    backgroundColor: '#FFF5F5',
    borderColor: C.red,
    shadowColor: C.red,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 2,
  },
  genderIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.bg,
  },
  genderIconActive: { backgroundColor: C.red },
  genderTxt: { color: C.sub, fontFamily: 'OpenSans-SemiBold', fontSize: 14 },
  genderTxtActive: { color: C.red },
  genderCheck: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: C.red,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Password error
  pwErr: {
    color: '#EF4444',
    fontFamily: 'OpenSans-SemiBold',
    fontSize: 12,
    lineHeight: 18,
    marginTop: -12,
    marginBottom: 12,
  },

  // Terms
  termsCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: C.bg,
    borderWidth: 1.5,
    borderColor: C.border,
    marginBottom: 8,
    marginTop: 4,
  },
  termsCheck: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
    backgroundColor: C.card,
  },
  termsCheckActive: { backgroundColor: '#10B981', borderColor: '#10B981' },
  termsTxt: { color: C.sub, fontFamily: 'OpenSans-Regular', fontSize: 13, lineHeight: 20 },
  termsLink: { color: C.blue, fontFamily: 'OpenSans-Bold' },

  // Form error
  formError: {
    color: C.borderError,
    fontFamily: 'OpenSans-SemiBold',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginBottom: 14,
  },

  // Actions
  actions: { marginTop: 8 },
  submitBtn: {
    height: 54,
    borderRadius: 16,
    shadowColor: C.red,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 6,
    marginBottom: 12,
  },
  submitDisabled: { opacity: 0.55, shadowOpacity: 0.05 },
  submitInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  submitTxt: { fontFamily: 'OpenSans-Bold', fontSize: 16 },
  submitArrow: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ghostBtn: {
    minHeight: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.bg,
    borderWidth: 1.5,
    borderColor: C.border,
    marginBottom: 8,
  },
  ghostTxt: { color: C.text, fontFamily: 'OpenSans-SemiBold', fontSize: 14 },

  // Switch row (identical to Login)
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  switchTxt: { color: C.sub, fontFamily: 'OpenSans-Regular', fontSize: 13 },
  switchLink: { color: C.red, fontFamily: 'OpenSans-Bold', fontSize: 13 },

  // Toasts
  toastErr: { backgroundColor: '#EF4444' },
  toastOk: { backgroundColor: '#10B981' },
  toastTxt: { color: '#fff', textAlign: 'center' },
});