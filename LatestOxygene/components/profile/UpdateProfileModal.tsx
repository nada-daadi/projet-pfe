import React, {useState, useEffect} from 'react';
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
import {useDispatch, useSelector} from 'react-redux';
import {useData, useTheme, useTranslation} from '../../hooks';
import * as authActions from '../../redux/actions/auth/index';
import {Toast} from '@ant-design/react-native';

interface UpdateProfileModalProps {
  visible: boolean;
  onClose: () => void;
}

const UpdateProfileModal = ({visible, onClose}: UpdateProfileModalProps) => {
  const {t} = useTranslation();
  const {colors} = useTheme();
  const {isDark} = useData();
  const dispatch = useDispatch();
  const user = useSelector((state: any) => state.authReducer.user);

  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible && user) {
      setName(user.name || '');
      setBio(user.bio || '');
    }
  }, [visible, user]);

  const handleSave = async () => {
    if (!name.trim()) {
      Toast.fail(t('profile.fillFields') || 'Veuillez remplir tous les champs obligatoires');
      return;
    }
    setLoading(true);
    try {
      await dispatch(authActions.editUser({data: {name, bio}}) as any);
      onClose();
    } catch (e) {
      console.log('UpdateProfile error:', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        {/* Dim overlay — tapping closes modal */}
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.overlay} />
        </TouchableWithoutFeedback>

        {/* Sheet */}
        <View style={[styles.sheet, {backgroundColor: colors.card}]}>
          {/* Handle bar */}
          <View style={[styles.handleBar, {backgroundColor: isDark ? '#3D4A60' : '#CCCCCC'}]} />

          <Text style={[styles.title, {color: colors.text}]}>
            {t('profile.updateProfile') || 'Mettre à jour le profil'}
          </Text>

          {/* Name field */}
          <Text style={[styles.label, {color: colors.text}]}>
            {t('profile.name') || 'Nom'}
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                borderColor: isDark ? '#3D4A60' : colors.gray,
                color: colors.text,
                backgroundColor: isDark ? '#0F1923' : '#ffffff',
              },
            ]}
            value={name}
            onChangeText={setName}
            placeholder={t('profile.namePlaceholder') || 'Votre nom'}
            placeholderTextColor={colors.secondary}
          />

          {/* Bio field */}
          <Text style={[styles.label, {color: colors.text}]}>
            {t('profile.bio') || 'Bio'}
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                height: 80,
                textAlignVertical: 'top',
                paddingTop: 14,
                borderColor: isDark ? '#3D4A60' : colors.gray,
                color: colors.text,
                backgroundColor: isDark ? '#0F1923' : '#ffffff',
              },
            ]}
            value={bio}
            onChangeText={setBio}
            placeholder={t('profile.bioPlaceholder') || 'Parlez-nous de vous...'}
            placeholderTextColor={colors.secondary}
            multiline
            maxLength={500}
          />

          {/* Buttons */}
          <View style={styles.btnRow}>
            <TouchableOpacity
              style={[styles.btn, styles.btnCancel, {backgroundColor: isDark ? '#2D3748' : '#E5E7EB'}]}
              onPress={onClose}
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
                  {t('common.save') || 'Enregistrer'}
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
    marginBottom: 14,
  },
  btnRow: {
    flexDirection: 'row',
    marginTop: 8,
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

export default UpdateProfileModal;
