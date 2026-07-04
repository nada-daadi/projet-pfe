import React, {useState} from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import {useDispatch} from 'react-redux';
import {useData, useTheme, useTranslation} from '../../hooks';
import * as authActions from '../../redux/actions/auth/index';
import {Toast} from '@ant-design/react-native';

interface ChangePasswordModalProps {
  visible: boolean;
  onClose: () => void;
}

const ChangePasswordModal = ({visible, onClose}: ChangePasswordModalProps) => {
  const {t} = useTranslation();
  const {colors} = useTheme();
  const {isDark} = useData();
  const dispatch = useDispatch();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const resetForm = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSave = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Toast.fail(t('profile.fillFields') || 'Veuillez remplir tous les champs');
      return;
    }
    if (newPassword !== confirmPassword) {
      Toast.fail(t('profile.passwordsMismatch') || 'Les mots de passe ne correspondent pas');
      return;
    }
    if (newPassword.length < 8) {
      Toast.fail(t('profile.passwordLength') || 'Minimum 8 caractères');
      return;
    }
    setLoading(true);
    try {
      await dispatch(authActions.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      }) as any);
      handleClose();
    } catch (e) {
      console.log('ChangePassword error:', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        {/* Dim overlay — tapping closes modal */}
        <TouchableWithoutFeedback onPress={handleClose}>
          <View style={styles.overlay} />
        </TouchableWithoutFeedback>

        {/* Sheet */}
        <View style={[styles.sheet, {backgroundColor: colors.card}]}>
          {/* Handle bar */}
          <View style={[styles.handleBar, {backgroundColor: isDark ? '#3D4A60' : '#CCCCCC'}]} />

          <Text style={[styles.title, {color: colors.text}]}>
            {t('profile.changePassword') || 'Changer le mot de passe'}
          </Text>

          {/* Current Password */}
          <Text style={[styles.label, {color: 'black'}]}>
            {t('profile.currentPassword') || 'Mot de passe actuel'}
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                borderColor: colors.gray,
                color: 'black',
                backgroundColor: 'white',
              },
            ]}
            value={currentPassword}
            onChangeText={setCurrentPassword}
            placeholder={t('profile.currentPasswordPlaceholder') || 'Entrez votre mot de passe actuel'}
            placeholderTextColor={'#666666'}
            secureTextEntry
          />

          {/* New Password */}
          <Text style={[styles.label, {color: 'black'}]}>
            {t('profile.newPassword') || 'Nouveau mot de passe'}
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                borderColor: colors.gray,
                color: 'black',
                backgroundColor: 'white',
              },
            ]}
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder={t('profile.newPasswordPlaceholder') || 'Entrez le nouveau mot de passe'}
            placeholderTextColor={'#666666'}
            secureTextEntry
          />

          {/* Confirm Password */}
          <Text style={[styles.label, {color: 'black'}]}>
            {t('profile.confirmPassword') || 'Confirmer le mot de passe'}
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                borderColor: colors.gray,
                color: 'black',
                backgroundColor: 'white',
              },
            ]}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder={t('profile.confirmPasswordPlaceholder') || 'Confirmez le nouveau mot de passe'}
            placeholderTextColor={'#666666'}
            secureTextEntry
          />

          {/* Buttons */}
          <View style={styles.btnRow}>
            <TouchableOpacity
              style={[styles.btn, styles.btnCancel, {backgroundColor: isDark ? '#2D3748' : '#E5E7EB'}]}
              onPress={handleClose}
              activeOpacity={0.8}>
              <Text style={[styles.btnCancelText, {color: isDark ? '#E2E8F0' : '#374151'}]}>
                {t('common.cancel') || 'Annuler'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btn, styles.btnSave, {backgroundColor: colors.primary}]}
              onPress={handleSave}
              disabled={loading}
              activeOpacity={0.8}>
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.btnSaveText}>
                  {t('common.modify') || 'Modifier'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.52)',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 40 : 28,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -4},
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 20,
  },
  handleBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#ccc',
    alignSelf: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 4,
  },
  input: {
    height: 48,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    marginBottom: 12,
  },
  btnRow: {
    flexDirection: 'row',
    marginTop: 10,
    gap: 12,
  },
  btn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnCancel: {
    backgroundColor: '#E5E7EB',
  },
  btnCancelText: {
    color: '#374151',
    fontWeight: '600',
    fontSize: 15,
  },
  btnSave: {},
  btnSaveText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
});

export default ChangePasswordModal;
