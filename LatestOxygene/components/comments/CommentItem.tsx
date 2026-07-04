/**
 * CommentItem.tsx
 *
 * Single comment row — Facebook-style flat list item.
 * Avatar: first 2 letters of username on a gradient circle.
 * Owner menu: Edit / Delete via long-press or 3-dot button.
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Modal,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useTheme } from '../../hooks';
import { Comment } from './useComments';

// ─── Brand palette ────────────────────────────────────────────────────────────
const RED = '#E63946';
const AVATAR_GRADIENTS = [
  ['#E63946', '#C1121F'],
  ['#1A6B9A', '#0B4F72'],
  ['#2D6A4F', '#1B4332'],
  ['#6D3B8C', '#4A2B6E'],
  ['#D4A017', '#9B7613'],
];

function pickGradient(name: string): string[] {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const idx = Math.abs(hash) % AVATAR_GRADIENTS.length;
  return AVATAR_GRADIENTS[idx];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function relativeTime(isoDate: string): string {
  const diff = Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(isoDate).toLocaleDateString();
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface CommentItemProps {
  comment: Comment;
  isOwner: boolean;
  onDelete: (id: string) => void;
  onEdit: (id: string, currentContent: string) => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

const CommentItem: React.FC<CommentItemProps> = ({
  comment,
  isOwner,
  onDelete,
  onEdit,
}) => {
  const { colors } = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const menuBtnRef = useRef<View>(null);

  const [menuState, setMenuState] = useState({ visible: false, top: 0, right: 0 });
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(comment.content);
  const [, setTick] = useState(0);

  useEffect(() => {
    // Force re-render every minute to update relative time
    const interval = setInterval(() => {
      setTick(t => t + 1);
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const [grad1, grad2] = pickGradient(comment.username || 'U');
  const initials = getInitials(comment.username || 'U');

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 320,
      useNativeDriver: true,
    }).start();
  }, []);

  const openMenu = () => {
    menuBtnRef.current?.measureInWindow((x, y, width, height) => {
      const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
      let top = y + height + 4;
      const right = screenWidth - (x + width);

      // Auto-flip direction if it overflows the bottom of the screen
      if (top + 100 > screenHeight) {
        top = y - 100 - 4;
      }

      setMenuState({ visible: true, top, right });
    });
  };

  const closeMenu = () => setMenuState({ ...menuState, visible: false });

  const handleDeletePress = () => {
    closeMenu();
    Alert.alert(
      'Delete Comment',
      'Are you sure you want to delete this comment?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDelete(comment.id),
        },
      ],
    );
  };

  const handleEditSave = () => {
    if (editText.trim() && editText.trim() !== comment.content) {
      onEdit(comment.id, editText.trim());
    }
    setIsEditing(false);
    closeMenu();
  };

  const handleEditCancel = () => {
    setEditText(comment.content);
    setIsEditing(false);
    closeMenu();
  };

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim, borderBottomColor: colors.light }]}>

      {/* ── Avatar ──────────────────────────────────────────────────────── */}
      <View style={[styles.avatar, { backgroundColor: grad1 }]}>
        <View style={[styles.avatarInner, { backgroundColor: grad2 }]}>
          <Animated.Text style={styles.avatarText}>{initials}</Animated.Text>
        </View>
      </View>

      {/* ── Body ────────────────────────────────────────────────────────── */}
      <View style={styles.body}>

        {/* ── Top row: name + badge + time + dots ── */}
        <View style={styles.topRow}>
          <View style={styles.topRowLeft}>
            <Animated.Text style={[styles.username, { color: colors.text }]}>
              {comment.username}
            </Animated.Text>
            {comment.updated_at && (
              <View style={styles.editedBadge}>
                <Animated.Text style={styles.editedBadgeText}>édité</Animated.Text>
              </View>
            )}
            {comment.status === 'pending_review' && (
              <View style={[styles.editedBadge, { backgroundColor: '#FFF3CD' }]}>
                <Animated.Text style={[styles.editedBadgeText, { color: '#856404' }]}>En révision</Animated.Text>
              </View>
            )}
            {comment.status === 'rejected' && (
              <View style={[styles.editedBadge, { backgroundColor: '#F8D7DA' }]}>
                <Animated.Text style={[styles.editedBadgeText, { color: '#721C24' }]}>Rejeté</Animated.Text>
              </View>
            )}
            <Animated.Text style={[styles.time, { color: colors.secondary }]}>
              {'  ·  '}{relativeTime(comment.created_at)}
            </Animated.Text>
          </View>

          {isOwner && (
            <TouchableOpacity
              ref={menuBtnRef}
              id={`comment-menu-${comment.id}`}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              onPress={openMenu}
              style={styles.menuBtn}>
              <FontAwesome name="ellipsis-h" size={15} color={colors.secondary} />
            </TouchableOpacity>
          )}
        </View>

        {/* ── Inline edit or content ── */}
        {isEditing ? (
          <View style={styles.editContainer}>
            <TextInput
              value={editText}
              onChangeText={setEditText}
              multiline
              maxLength={1000}
              autoFocus
              style={[
                styles.editInput,
                {
                  color: colors.text,
                  borderColor: RED,
                  backgroundColor: colors.background,
                },
              ]}
            />
            <View style={styles.editActions}>
              <TouchableOpacity onPress={handleEditCancel} style={styles.editCancelBtn}>
                <Animated.Text style={[styles.editCancelText, { color: colors.secondary }]}>
                  Cancel
                </Animated.Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleEditSave} style={styles.editSaveBtn}>
                <Animated.Text style={styles.editSaveText}>Save</Animated.Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <Animated.Text
            style={[styles.content, { color: colors.text }]}
            selectable>
            {comment.content}
          </Animated.Text>
        )}

        {/* ── Action row: Aimer + Répondre ── */}
        {!isEditing && (
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.actionBtn}>
              <FontAwesome name="thumbs-o-up" size={13} color={colors.secondary} />
              <Animated.Text style={[styles.actionText, { color: colors.secondary }]}>
                Aimer
              </Animated.Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn}>
              <FontAwesome name="reply" size={13} color={colors.secondary} />
              <Animated.Text style={[styles.actionText, { color: colors.secondary }]}>
                Répondre
              </Animated.Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Owner context menu rendered via Portal (Modal) to escape clipping */}
        <Modal
          transparent
          visible={menuState.visible}
          animationType="fade"
          onRequestClose={closeMenu}>
          <TouchableWithoutFeedback onPress={closeMenu}>
            <View style={StyleSheet.absoluteFill}>
              <View
                style={[
                  styles.menu,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.light,
                    top: menuState.top,
                    right: menuState.right,
                  },
                ]}>
                <TouchableOpacity
                  id={`comment-edit-${comment.id}`}
                  style={styles.menuItem}
                  onPress={() => {
                    closeMenu();
                    setIsEditing(true);
                  }}>
                  <FontAwesome name="pencil" size={13} color={colors.secondary} style={styles.menuIcon} />
                  <Animated.Text style={[styles.menuItemText, { color: colors.text }]}>
                    Edit
                  </Animated.Text>
                </TouchableOpacity>
                <View style={[styles.menuDivider, { backgroundColor: colors.light }]} />
                <TouchableOpacity
                  id={`comment-delete-${comment.id}`}
                  style={styles.menuItem}
                  onPress={handleDeletePress}>
                  <FontAwesome name="trash-o" size={13} color={RED} style={styles.menuIcon} />
                  <Animated.Text style={[styles.menuItemText, { color: RED }]}>
                    Delete
                  </Animated.Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
      </View>
    </Animated.View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  // ── Avatar
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    marginRight: 12,
    marginTop: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  avatarInner: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontFamily: 'OpenSans-Bold',
    letterSpacing: 0.5,
  },
  // ── Body
  body: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  topRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    flexWrap: 'wrap',
    gap: 4,
  },
  username: {
    fontFamily: 'OpenSans-Bold',
    fontSize: 13.5,
    letterSpacing: 0.1,
  },
  editedBadge: {
    backgroundColor: '#E8F0FE',
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  editedBadgeText: {
    color: '#1877F2',
    fontSize: 10,
    fontFamily: 'OpenSans-SemiBold',
  },
  time: {
    fontFamily: 'OpenSans-Regular',
    fontSize: 11.5,
  },
  menuBtn: {
    padding: 6,
    marginLeft: 4,
  },
  // ── Content
  content: {
    fontFamily: 'OpenSans-Regular',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 8,
  },
  // ── Action row
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 2,
  },
  actionText: {
    fontFamily: 'OpenSans-SemiBold',
    fontSize: 12,
  },
  // ── Inline editor
  editContainer: {
    marginTop: 4,
    marginBottom: 6,
  },
  editInput: {
    fontFamily: 'OpenSans-Regular',
    fontSize: 14,
    lineHeight: 20,
    borderWidth: 1.5,
    borderRadius: 10,
    padding: 10,
    minHeight: 64,
    textAlignVertical: 'top',
  },
  editActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
    gap: 8,
  },
  editCancelBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  editCancelText: {
    fontFamily: 'OpenSans-SemiBold',
    fontSize: 13,
  },
  editSaveBtn: {
    backgroundColor: RED,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  editSaveText: {
    color: '#fff',
    fontFamily: 'OpenSans-Bold',
    fontSize: 13,
  },
  // ── Context menu (absolute to screen)
  menu: {
    position: 'absolute',
    borderRadius: 10,
    borderWidth: 1,
    overflow: 'hidden',
    zIndex: 100,
    minWidth: 120,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 16,
  },
  menuIcon: {
    marginRight: 10,
  },
  menuItemText: {
    fontFamily: 'OpenSans-SemiBold',
    fontSize: 13,
  },
  menuDivider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: 10,
  },
});

export default CommentItem;
