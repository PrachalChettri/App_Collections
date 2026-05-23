/**
 * components/EntryCard.js
 */

import React from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { formatDisplayDate, formatRupees, isSuccessfulDay } from './calculations';
import { colors, fontSize, radius, spacing } from './theme';

/**
 * @param {{
 *   entry: { id: string, date: string, amount: number, notes: string },
 *   targetAmount: number,
 *   onDelete: (id: string) => void,
 * }} props
 */
const EntryCard = ({ entry, targetAmount, onDelete }) => {
  const success = isSuccessfulDay(entry.amount, targetAmount);

  const handleDelete = () => {
    Alert.alert(
      'Delete Entry',
      `Delete entry for ${formatDisplayDate(entry.date)}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDelete(entry.id),
        },
      ]
    );
  };

  return (
    <View style={[styles.card, success ? styles.cardSuccess : styles.cardError]}>
      {/* Status bar on left */}
      <View style={[styles.statusBar, success ? styles.barSuccess : styles.barError]} />

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.row}>
          <Text style={styles.date}>{formatDisplayDate(entry.date)}</Text>
          <Text style={[styles.amount, success ? styles.amountSuccess : styles.amountError]}>
            {formatRupees(entry.amount)}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.notes} numberOfLines={1}>
            {entry.notes || '—'}
          </Text>
          <View style={[styles.badge, success ? styles.badgeSuccess : styles.badgeError]}>
            <Text style={[styles.badgeText, success ? styles.badgeTextSuccess : styles.badgeTextError]}>
              {success ? 'SUCCESS' : 'MISSED'}
            </Text>
          </View>
        </View>
      </View>

      {/* Delete button */}
      <TouchableOpacity
        onPress={handleDelete}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        style={styles.deleteBtn}
      >
        <Text style={styles.deleteBtnText}>✕</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
    overflow: 'hidden',
  },
  cardSuccess: {
    borderColor: colors.successBorder,
  },
  cardError: {
    borderColor: colors.errorBorder,
  },
  statusBar: {
    width: 4,
    alignSelf: 'stretch',
  },
  barSuccess: {
    backgroundColor: colors.success,
  },
  barError: {
    backgroundColor: colors.error,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  date: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.text,
  },
  amount: {
    fontSize: fontSize.lg,
    fontWeight: '700',
  },
  amountSuccess: {
    color: colors.success,
  },
  amountError: {
    color: colors.error,
  },
  notes: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    marginTop: 2,
    flex: 1,
    marginRight: spacing.sm,
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.sm,
    marginTop: 2,
  },
  badgeSuccess: {
    backgroundColor: colors.successBg,
  },
  badgeError: {
    backgroundColor: colors.errorBg,
  },
  badgeText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  badgeTextSuccess: {
    color: colors.success,
  },
  badgeTextError: {
    color: colors.error,
  },
  deleteBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtnText: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    fontWeight: '600',
  },
});

export default EntryCard;
