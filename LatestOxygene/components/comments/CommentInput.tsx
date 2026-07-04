/**
 * CommentInput.tsx
 *
 * Sticky input bar at the bottom of CommentsSection.
 *  - Authenticated: real TextInput + animated send button
 *  - Guest: tapping triggers AuthGuardCommentModal (no typing allowed)
 */

import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useTheme } from '../../hooks';

const RED = '#E63946';
const SEND_BLUE = '#1877F2';
const MAX_CHARS = 1000;

interface CommentInputProps {
  isAuthenticated: boolean;
  isBanned?: boolean;
  banReason?: string;
  submitting: boolean;
  onSubmit: (content: string) => void;
  onGuestTap: () => void;
  onFocus?: () => void;
}

const CommentInput: React.FC<CommentInputProps> = ({
  isAuthenticated,
  isBanned,
  banReason,
  submitting,
  onSubmit,
  onGuestTap,
  onFocus,
}) => {
  const { colors } = useTheme();
  const [text, setText] = useState('');
  const sendScale = useRef(new Animated.Value(1)).current;

  const canSend = text.trim().length > 0 && text.trim().length <= MAX_CHARS && !submitting && !isBanned;

  const animateSend = () => {
    Animated.sequence([
      Animated.timing(sendScale, { toValue: 0.88, duration: 80, useNativeDriver: true }),
      Animated.spring(sendScale, { toValue: 1, useNativeDriver: true }),
    ]).start();
  };

  const handleSend = () => {
    if (!canSend) return;
    animateSend();
    onSubmit(text.trim());
    setText('');
  };

  const remaining = MAX_CHARS - text.length;
  const showCounter = text.length > MAX_CHARS - 100;
  const overLimit = text.length > MAX_CHARS;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.card, borderTopColor: colors.light },
      ]}>
      {/* Guest tap-blocker overlay */}
      {!isAuthenticated && (
        <TouchableOpacity
          activeOpacity={1}
          style={StyleSheet.absoluteFill}
          onPress={onGuestTap}
        />
      )}

      {/* Input row */}
      <View
        style={[
          styles.inputRow,
          {
            backgroundColor: colors.background,
            borderColor: overLimit ? RED : colors.light,
          },
        ]}>
        <TextInput
          id="comment-text-input"
          value={text}
          onChangeText={setText}
          placeholder={isBanned ? `Banni: ${banReason || 'Contactez le support'}` : isAuthenticated ? 'Ajouter un commentaire…' : 'Connectez-vous pour commenter…'}
          placeholderTextColor={isBanned ? RED : colors.secondary}
          multiline
          maxLength={MAX_CHARS + 10} // allow slight overrun so counter is visible
          editable={isAuthenticated && !submitting && !isBanned}
          onSubmitEditing={handleSend}
          onFocus={onFocus}
          style={[styles.input, { color: colors.text }]}
        />

        {showCounter && (
          <Animated.Text
            style={[
              styles.counter,
              { color: overLimit ? RED : colors.secondary },
            ]}>
            {remaining}
          </Animated.Text>
        )}
      </View>

      {/* Send button */}
      <Animated.View style={{ transform: [{ scale: sendScale }] }}>
        <TouchableOpacity
          id="comment-send-btn"
          activeOpacity={0.8}
          disabled={!canSend}
          onPress={handleSend}
          style={[
            styles.sendBtn,
            {
              backgroundColor: canSend ? SEND_BLUE : colors.light,
              opacity: canSend ? 1 : 0.5,
            },
          ]}>
          {submitting ? (
            <ActivityIndicator size={16} color="#fff" />
          ) : (
            <FontAwesome name="send" size={15} color="#fff" />
          )}
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  inputRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderWidth: 1,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 9,
    minHeight: 44,
    maxHeight: 120,
  },
  input: {
    flex: 1,
    fontFamily: 'OpenSans-Regular',
    fontSize: 14,
    lineHeight: 20,
    maxHeight: 100,
    paddingTop: 0,
    paddingBottom: 0,
  },
  counter: {
    fontFamily: 'OpenSans-Regular',
    fontSize: 11,
    marginLeft: 6,
    marginBottom: 2,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: SEND_BLUE,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
});

export default CommentInput;
