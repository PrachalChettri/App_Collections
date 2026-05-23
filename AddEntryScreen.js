/**
 * screens/AddEntryScreen.js
 *
 * Fix notes:
 * - Amount uses keyboardType="numeric" and value is always a string in state
 * - onChangeText strips non-numeric chars to prevent bad state
 * - Controlled TextInput with string state avoids Android cursor jump bug
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { addEntry, getSettings } from './storage';
import { isSuccessfulDay, todayISO, formatRupees } from './calculations';
import { colors, fontSize, radius, spacing } from './theme';

const AddEntryScreen = ({ navigation }) => {
  // ── State ──────────────────────────────────────────────────────────────────
  // Amount is always a STRING in state to avoid controlled-input issues on Android
  const [amountStr, setAmountStr] = useState('');
  const [date, setDate] = useState(todayISO());
  const [notes, setNotes] = useState('');
  const [targetAmount, setTargetAmount] = useState(500);
  const [loading, setSaving] = useState(false);

  const amountRef = useRef(null);

  useEffect(() => {
    getSettings().then(({ data }) => {
      if (data?.targetAmount) setTargetAmount(data.targetAmount);
    });
  }, []);

  // ── Amount input handler ───────────────────────────────────────────────────
  /**
   * Only allow digits and a single decimal point.
   * This prevents the "can't type" bug on Android Expo Go.
   */
  const handleAmountChange = (text) => {
    // Allow: digits + at most one decimal point
    const cleaned = text.replace(/[^0-9.]/g, '');

    // Prevent multiple decimal points
    const parts = cleaned.split('.');
    if (parts.length > 2) return;

    // Limit decimal places to 2
    if (parts[1] && parts[1].length > 2) return;

    setAmountStr(cleaned);
  };

  // ── Date input handler ─────────────────────────────────────────────────────
  const handleDateChange = (text) => {
    // Auto-insert hyphens: YYYY-MM-DD
    const digits = text.replace(/[^0-9]/g, '');
    let formatted = digits;
    if (digits.length > 4) formatted = digits.slice(0, 4) + '-' + digits.slice(4);
    if (digits.length > 6) formatted = digits.slice(0, 4) + '-' + digits.slice(4, 6) + '-' + digits.slice(6, 8);
    setDate(formatted);
  };

  // ── Validation ─────────────────────────────────────────────────────────────
  const validate = () => {
    const amount = parseFloat(amountStr);

    if (!amountStr || isNaN(amount) || amount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount greater than 0.');
      return false;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      Alert.alert('Invalid Date', 'Please enter date in YYYY-MM-DD format.');
      return false;
    }

    const d = new Date(date + 'T00:00:00');
    if (isNaN(d.getTime())) {
      Alert.alert('Invalid Date', 'Please enter a valid date.');
      return false;
    }

    return true;
  };

  // ── Save ───────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!validate()) return;

    setSaving(true);
    const amount = parseFloat(amountStr);
    const { error } = await addEntry({ date, amount, notes });
    setSaving(false);

    if (error) {
      Alert.alert('Error', 'Could not save entry. Please try again.');
      return;
    }

    navigation.goBack();
  };

  // ── Preview ────────────────────────────────────────────────────────────────
  const amount = parseFloat(amountStr) || 0;
  const hasAmount = amountStr.length > 0 && amount > 0;
  const willSucceed = hasAmount && isSuccessfulDay(amount, targetAmount);
  const shortfall = targetAmount - amount;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Screen Title ── */}
          <View style={styles.titleRow}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <Text style={styles.backBtnText}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.title}>Add Entry</Text>
            <View style={styles.backBtn} />
          </View>

          {/* ── Amount Field (primary / fixed) ── */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>AMOUNT  (₹)</Text>
            <View style={styles.amountInputWrapper}>
              <Text style={styles.currencySymbol}>₹</Text>
              <TextInput
                ref={amountRef}
                style={styles.amountInput}
                value={amountStr}
                onChangeText={handleAmountChange}
                placeholder="0"
                placeholderTextColor={colors.border}
                // ── The critical fixes ──
                keyboardType="numeric"          // Shows number pad on Android & iOS
                returnKeyType="done"
                maxLength={10}
                autoFocus={true}
                selectTextOnFocus={false}
                // Prevent Android TextInput weirdness
                contextMenuHidden={false}
                caretHidden={false}
              />
            </View>

            {/* Live preview under amount */}
            {hasAmount ? (
              <View style={[
                styles.preview,
                willSucceed ? styles.previewSuccess : styles.previewError,
              ]}>
                <Text style={[
                  styles.previewText,
                  willSucceed ? styles.previewTextSuccess : styles.previewTextError,
                ]}>
                  {willSucceed
                    ? `✓  Target met  ·  ${formatRupees(amount - targetAmount)} over`
                    : `✗  ₹${shortfall.toFixed(0)} below target of ${formatRupees(targetAmount)}`}
                </Text>
              </View>
            ) : (
              <Text style={styles.targetHint}>Target: {formatRupees(targetAmount)} / day</Text>
            )}
          </View>

          {/* ── Date Field ── */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>DATE</Text>
            <TextInput
              style={styles.input}
              value={date}
              onChangeText={handleDateChange}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              maxLength={10}
              returnKeyType="next"
            />
            <Text style={styles.fieldHint}>Format: YYYY-MM-DD  (e.g. 2024-01-15)</Text>
          </View>

          {/* ── Notes Field ── */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>NOTES  (optional)</Text>
            <TextInput
              style={[styles.input, styles.notesInput]}
              value={notes}
              onChangeText={setNotes}
              placeholder="Add a note..."
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              returnKeyType="default"
              maxLength={200}
            />
          </View>

          {/* ── Save Button ── */}
          <TouchableOpacity
            style={[styles.saveButton, loading && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={loading}
            activeOpacity={0.85}
          >
            <Text style={styles.saveButtonText}>
              {loading ? 'Saving...' : 'Save Entry'}
            </Text>
          </TouchableOpacity>

          <View style={styles.bottomPad} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  container: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },

  // Title row
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  backBtn: {
    width: 70,
  },
  backBtnText: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },

  // Field groups
  fieldGroup: {
    marginBottom: spacing.xl,
  },
  fieldLabel: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.textMuted,
    letterSpacing: 1,
    marginBottom: spacing.sm,
  },
  fieldHint: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    marginTop: 4,
  },

  // Amount input — special large style
  amountInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.text,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.background,
  },
  currencySymbol: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.text,
    marginRight: spacing.xs,
    paddingVertical: spacing.md,
  },
  amountInput: {
    flex: 1,
    fontSize: 42,
    fontWeight: '800',
    color: colors.text,
    paddingVertical: spacing.md,
    // Explicit height avoids Android clipping
    minHeight: 72,
    letterSpacing: -1,
  },

  // Preview row under amount
  preview: {
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  previewSuccess: {
    backgroundColor: colors.successBg,
    borderColor: colors.successBorder,
  },
  previewError: {
    backgroundColor: colors.errorBg,
    borderColor: colors.errorBorder,
  },
  previewText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  previewTextSuccess: {
    color: colors.success,
  },
  previewTextError: {
    color: colors.error,
  },
  targetHint: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },

  // Standard input
  input: {
    borderWidth: 1,
    borderColor: colors.borderDark,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: fontSize.lg,
    color: colors.text,
    backgroundColor: colors.background,
  },
  notesInput: {
    minHeight: 90,
    fontSize: fontSize.md,
  },

  // Save button
  saveButton: {
    backgroundColor: colors.text,
    borderRadius: radius.md,
    paddingVertical: spacing.md + 2,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: colors.white,
    fontSize: fontSize.lg,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  bottomPad: {
    height: spacing.xxl,
  },
});

export default AddEntryScreen;
