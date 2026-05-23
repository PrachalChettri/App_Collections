/**
 * components/StatCard.js
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, radius, spacing } from './theme';

/**
 * @param {{
 *   label: string,
 *   value: string | number,
 *   subValue?: string,
 *   variant?: 'default' | 'success' | 'error',
 *   fullWidth?: boolean,
 * }} props
 */
const StatCard = ({ label, value, subValue, variant = 'default', fullWidth = false }) => {
  const cardStyle = [
    styles.card,
    variant === 'success' && styles.cardSuccess,
    variant === 'error' && styles.cardError,
    fullWidth && styles.cardFullWidth,
  ];

  const valueStyle = [
    styles.value,
    variant === 'success' && styles.valueSuccess,
    variant === 'error' && styles.valueError,
  ];

  return (
    <View style={cardStyle}>
      <Text style={styles.label} numberOfLines={1}>{label}</Text>
      <Text style={valueStyle} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      {subValue ? (
        <Text style={styles.subValue} numberOfLines={1}>{subValue}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    minHeight: 90,
    justifyContent: 'center',
  },
  cardFullWidth: {
    flex: undefined,
    width: '100%',
  },
  cardSuccess: {
    backgroundColor: colors.successBg,
    borderColor: colors.successBorder,
  },
  cardError: {
    backgroundColor: colors.errorBg,
    borderColor: colors.errorBorder,
  },
  label: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: spacing.xs,
    fontWeight: '500',
  },
  value: {
    fontSize: fontSize.xxl,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.5,
  },
  valueSuccess: {
    color: colors.success,
  },
  valueError: {
    color: colors.error,
  },
  subValue: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    marginTop: 2,
  },
});

export default StatCard;
