import React, {useCallback, useEffect, useState} from 'react';
import {Linking, Platform, StyleSheet, TextInput, TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/core';
import {CommonActions} from '@react-navigation/native';
import {FontAwesome} from '@expo/vector-icons';
import {LinearGradient} from 'expo-linear-gradient';
import {useDispatch} from 'react-redux';

import {useData, useTheme, useTranslation} from '../hooks/';
import {Block, Button, Image, Text, Checkbox} from '../components/';
import {BRAND_COLORS, BRAND_GRADIENTS, BRAND_RADIUS} from '../constants/brandDesign';
import * as regex from '../constants/regex';
import * as authActions from '../redux/actions/auth/index';

const isAndroid = Platform.OS === 'android';

interface IRegistration {
  name: string;
  email: string;
  password: string;
  agreed: boolean;
}

interface IRegistrationValidation {
  name: boolean;
  email: boolean;
  password: boolean;
  agreed: boolean;
}

type AuthFieldProps = {
  icon: React.ComponentProps<typeof FontAwesome>['name'];
  label: string;
  placeholder: string;
  value: string;
  valid?: boolean;
  invalid?: boolean;
  onChangeText: (value: string) => void;
  secureTextEntry?: boolean;
};

const AuthField = ({
  icon,
  label,
  placeholder,
  value,
  valid,
  invalid,
  onChangeText,
  secureTextEntry,
}: AuthFieldProps) => {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View
        style={[
          styles.field,
          focused && styles.fieldFocused,
          valid && styles.fieldSuccess,
          invalid && styles.fieldDanger,
        ]}>
        <FontAwesome
          name={icon}
          color={focused ? '#3B82F6' : '#6B7280'}
          size={18}
        />
        <TextInput
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          secureTextEntry={secureTextEntry}
          placeholder={placeholder}
          placeholderTextColor="rgba(26, 31, 54, 0.42)"
          value={value}
          onChangeText={onChangeText}
          style={styles.fieldInput}
          selectionColor="#3B82F6"
        />
        {valid && <FontAwesome name="check" color="#10B981" size={16} />}
        {invalid && (
          <FontAwesome name="exclamation-circle" color="#EF4444" size={16} />
        )}
      </View>
    </View>
  );
};

const Register = () => {
  const {isDark} = useData();
  const {t} = useTranslation();
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const {assets, colors} = useTheme();

  const [isValid, setIsValid] = useState<IRegistrationValidation>({
    name: false,
    email: false,
    password: false,
    agreed: false,
  });

  const [registration, setRegistration] = useState<IRegistration>({
    name: '',
    email: '',
    password: '',
    agreed: false,
  });

  const [loading, setLoading] = useState(false);

  const handleChange = useCallback(
    (value: Partial<IRegistration>) => {
      setRegistration((state) => ({...state, ...value}));
    },
    [],
  );

  const handleSignUp = useCallback(async () => {
    if (Object.values(isValid)?.includes(false) || loading) return;

    setLoading(true);
    try {
      await (dispatch as any)(authActions.register(registration));
      setLoading(false);
      (navigation as any).dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{name: 'Main'}],
        }),
      );
    } catch (err) {
      setLoading(false);
      console.log('Register error:', err);
    }
  }, [isValid, registration, loading, dispatch, navigation]);

  useEffect(() => {
    setIsValid((state) => ({
      ...state,
      name: regex.name.test(registration.name),
      email: regex.email.test(registration.email),
      password: regex.password.test(registration.password),
      agreed: registration.agreed,
    }));
  }, [registration]);

  return (
    <Block safe style={[styles.root, {backgroundColor: isDark ? '#0D1117' : '#F5F7FA'}]}>
      <LinearGradient
        colors={isDark ? ['#0D1117', '#111827', '#161D2F'] : ['#F8F9FB', '#F5F7FA', '#F0F3F8']}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
        style={StyleSheet.absoluteFill}
      />

      <Block
        scroll
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.topBar}>
          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.75}
            onPress={() => navigation.goBack()}
            style={[styles.backButton, {backgroundColor: isDark ? '#1C2333' : '#FFFFFF', borderColor: isDark ? '#2D3748' : '#E5E7EB'}]}>
            <FontAwesome name="angle-left" color={isDark ? '#F9FAFB' : '#1A1F36'} size={24} />
          </TouchableOpacity>
        </View>

        <View style={styles.hero}>
          <View style={styles.ripple} />
          <View style={[styles.logoCard, {backgroundColor: isDark ? '#1C2333' : '#FFFFFF', borderColor: isDark ? '#2D3748' : '#E5E7EB'}]}>
            <Image source={assets.logo} style={styles.logo} resizeMode="contain" />
          </View>
          <Text style={[styles.kicker, {color: isDark ? colors.primary : '#3B82F6'}]}>RADIO OXYGENE FM</Text>
          <Text center style={[styles.heroTitle, {color: isDark ? '#F9FAFB' : '#1A1F36'}]}>
            {t('register.title')}
          </Text>
          <Text center style={[styles.heroSubtitle, {color: isDark ? '#9CA3AF' : '#6B7280'}]}>
            {t('register.subtitle') || 'Rejoignez la communaute de Radio Oxygene.'}
          </Text>
        </View>

        <View style={[styles.authPanel, {backgroundColor: isDark ? '#1C2333' : '#FFFFFF', borderColor: isDark ? '#2D3748' : '#E5E7EB'}]}>
          <View style={styles.panelHeader}>
            <Text style={[styles.panelTitle, {color: isDark ? '#F9FAFB' : '#1A1F36'}]}>{t('register.title')}</Text>
            <Text style={[styles.panelSubtitle, {color: isDark ? '#9CA3AF' : '#6B7280'}]}>{t('register.subtitle')}</Text>
          </View>

          <AuthField
            icon="user"
            label={t('common.name')}
            placeholder={t('common.namePlaceholder')}
            value={registration.name}
            valid={Boolean(registration.name && isValid.name)}
            invalid={Boolean(registration.name && !isValid.name)}
            onChangeText={(value) => handleChange({name: value})}
          />

          <AuthField
            icon="envelope"
            label={t('common.email')}
            placeholder={t('common.emailPlaceholder')}
            value={registration.email}
            valid={Boolean(registration.email && isValid.email)}
            invalid={Boolean(registration.email && !isValid.email)}
            onChangeText={(value) => handleChange({email: value})}
          />

          <AuthField
            icon="lock"
            label={t('common.password')}
            placeholder={t('common.passwordPlaceholder')}
            value={registration.password}
            secureTextEntry
            valid={Boolean(registration.password && isValid.password)}
            invalid={Boolean(registration.password && !isValid.password)}
            onChangeText={(value) => handleChange({password: value})}
          />

          {registration.password && !isValid.password && (
            <Text style={styles.errorText}>
              {t('common.passwordError')}
            </Text>
          )}

          <View style={styles.termsRow}>
            <Checkbox
              checked={registration?.agreed}
              onPress={(value) => handleChange({agreed: value})}
            />
            <Text style={styles.termsText}>
              {t('common.agree')}
              <Text
                style={styles.termsLink}
                onPress={() => {
                  Linking.openURL('https://www.radiooxygene.tn/terms');
                }}>
                {t('common.terms')}
              </Text>
            </Text>
          </View>

          {/* Submit */}
          <Button
            onPress={handleSignUp}
            gradient={BRAND_GRADIENTS.primary}
            style={styles.primaryButton}
            disabled={Object.values(isValid)?.includes(false) || loading}>
            <Text bold white style={styles.primaryButtonText}>
              {loading ? (t('common.loading') || 'Inscription...') : t('common.signup')}
            </Text>
          </Button>

          <View style={styles.switchRow}>
            <Text style={[styles.switchText, {color: isDark ? '#9CA3AF' : '#6B7280'}]}>{t('login.alreadyHaveAccount') || 'Vous avez deja un compte?'}</Text>
            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.75}
              onPress={() => navigation.navigate('Login')}>
              <Text style={styles.switchLink}>{t('common.signin')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Block>
    </Block>
  );
};

export default Register;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 24,
  },
  topBar: {
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  hero: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 20,
  },
  ripple: {
    position: 'absolute',
    top: -60,
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.15)',
    backgroundColor: 'rgba(59, 130, 246, 0.03)',
  },
  logoCard: {
    width: 100,
    height: 100,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  logo: {
    width: 72,
    height: 72,
  },
  kicker: {
    marginTop: 16,
    color: '#3B82F6',
    fontFamily: 'OpenSans-SemiBold',
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 1.2,
  },
  heroTitle: {
    marginTop: 6,
    color: '#1A1F36',
    fontFamily: 'OpenSans-ExtraBold',
    fontSize: 28,
    lineHeight: 36,
  },
  heroSubtitle: {
    marginTop: 8,
    maxWidth: 300,
    color: '#6B7280',
    fontFamily: 'OpenSans-Regular',
    fontSize: 14,
    lineHeight: 20,
  },
  authPanel: {
    borderRadius: BRAND_RADIUS.lg,
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  panelHeader: {
    marginBottom: 20,
  },
  panelTitle: {
    color: '#1A1F36',
    fontFamily: 'OpenSans-Bold',
    fontSize: 22,
    lineHeight: 30,
  },
  panelSubtitle: {
    marginTop: 4,
    color: '#6B7280',
    fontFamily: 'OpenSans-Regular',
    fontSize: 13,
    lineHeight: 18,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  fieldLabel: {
    marginBottom: 8,
    color: '#1A1F36',
    fontFamily: 'OpenSans-SemiBold',
    fontSize: 12,
    lineHeight: 16,
  },
  field: {
    minHeight: 48,
    borderRadius: BRAND_RADIUS.md,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    gap: 10,
  },
  fieldFocused: {
    backgroundColor: '#FFFFFF',
    borderColor: '#3B82F6',
    shadowColor: '#3B82F6',
    shadowOffset: {width: 0, height: 0},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  fieldSuccess: {
    borderColor: '#10B981',
  },
  fieldDanger: {
    borderColor: '#EF4444',
  },
  fieldInput: {
    flex: 1,
    minHeight: 46,
    color: '#1A1F36',
    fontFamily: 'OpenSans-Regular',
    fontSize: 14,
  },
  errorText: {
    marginTop: -12,
    marginBottom: 12,
    color: '#EF4444',
    fontFamily: 'OpenSans-Regular',
    fontSize: 11,
    lineHeight: 14,
  },
  termsRow: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 16,
  },
  termsText: {
    flex: 1,
    color: '#6B7280',
    fontFamily: 'OpenSans-Regular',
    fontSize: 12,
    lineHeight: 18,
  },
  termsLink: {
    color: '#3B82F6',
    fontFamily: 'OpenSans-Bold',
  },
  primaryButton: {
    height: 48,
    borderRadius: BRAND_RADIUS.md,
    shadowColor: '#EF1C1C',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  primaryButtonText: {
    fontFamily: 'OpenSans-Bold',
    fontSize: 15,
    lineHeight: 20,
  },
  switchRow: {
    minHeight: 40,
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 4,
  },
  switchText: {
    color: '#6B7280',
    fontFamily: 'OpenSans-Regular',
    fontSize: 13,
    lineHeight: 18,
  },
  switchLink: {
    color: '#3B82F6',
    fontFamily: 'OpenSans-Bold',
    fontSize: 13,
    lineHeight: 18,
  },
});
