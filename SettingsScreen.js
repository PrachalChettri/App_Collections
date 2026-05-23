/**
 * screens/SettingsScreen.js
 */

import React, { useCallback, useState } from 'react';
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
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { clearAllData, getSettings, updateSettings } from './storage';
import { formatRupees } from './calculations';
import { colors, fontSize, radius, spacing } from './theme';

const SettingsScreen = () => {
  const [targetStr, setTargetStr] = useState('');
  const [currentTarget, setCurrentTarget] = useState(500);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const loadSettings = useCallback(async () => {
    const { data } = await getSettings();
    if (data) {
      setCurrentTarget(data.targetAmount);
      setTargetStr(String(data.targetAmount));
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadSettings();
    }, [loadSettings])
  );

  const handleTargetChange = (text) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    setTargetStr(cleaned);
    setSaved(false);
  };

  const handleSave = async () => {
    const value = parseInt(targetStr, 10);
    if (!targetStr || isNaN(value) || value <= 0) {
      Alert.alert('Invalid Target', 'Please enter a valid target amount greater than 0.');
      return;
    }

    setSaving(true);
    const { error } = await updateSettings({ targetAmount: value });
    setSaving(false);

    if (error) {
      Alert.alert('Error', 'Could not save settings.');
      return;
    }

    setCurrentTarget(value);
    setSaved(true);
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all entries and reset settings. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Everything',
          style: 'destructive',
          onPress: async () => {
            await clearAllData();
            setTargetStr('500');
            setCurrentTarget(500);
            Alert.alert('Done', 'All data has been cleared.');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Settings</Text>
          </View>

          {/* Target Amount */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>DAILY TARGET AMOUNT</Text>
            <Text style={styles.sectionDesc}>
              Current target: {formatRupees(currentTarget)} / day{'\n'}
              Days meeting this amount count as successful.
            </Text>

            <View style={styles.inputRow}>
              <Text style={styles.rupeePrefix}>₹</Text>
              <TextInput
                style={styles.input}
                value={targetStr}
                onChangeText={handleTargetChange}
                keyboardType="numeric"
                returnKeyType="done"
                maxLength={7}
                onSubmitEditing={handleSave}
                placeholder="500"
                placeholderTextColor={colors.textMuted}
              />
            </View>

            <TouchableOpacity
              style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
              onPress={handleSave}
              disabled={saving}
              activeOpacity={0.85}
            >
              <Text style={styles.saveBtnText}>
                {saving ? 'Saving...' : saved ? '✓  Saved' : 'Save Target'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* App Info */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>APP INFO</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoKey}>Version</Text>
              <Text style={styles.infoVal}>1.0.0 MVP</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoKey}>Storage</Text>
              <Text style={styles.infoVal}>Local (AsyncStorage)</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoKey}>Default Target</Text>
              <Text style={styles.infoVal}>₹500 / day</Text>
            </View>
          </View>

          {/* Danger Zone */}
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, styles.dangerLabel]}>DANGER ZONE</Text>
            <TouchableOpacity
              style={styles.dangerBtn}
              onPress={handleClearData}
              activeOpacity={0.8}
            >
              <Text style={styles.dangerBtnText}>Clear All Data</Text>
            </TouchableOpacity>
          </View>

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
  flex: { flex: 1 },
  scroll: { flex: 1 },
  container: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  header: {
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.5,
  },
  section: {
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  sectionLabel: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 1,
    marginBottom: spacing.sm,
  },
  sectionDesc: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.borderDark,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  rupeePrefix: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.text,
    marginRight: spacing.xs,
  },
  input: {
    flex: 1,
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.text,
    paddingVertical: spacing.md,
  },
  saveBtn: {
    backgroundColor: colors.text,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  saveBtnDisabled: { opacity: 0.5 },
  saveBtnText: {
    color: colors.white,
    fontSize: fontSize.md,
    fontWeight: '700',
  },

  // Info rows
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  infoKey: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  infoVal: {
    fontSize: fontSize.md,
    color: colors.text,
    fontWeight: '500',
  },

  // Danger zone
  dangerLabel: { color: colors.error },
  dangerBtn: {
    borderWidth: 1,
    borderColor: colors.errorBorder,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    backgroundColor: colors.errorBg,
  },
  dangerBtnText: {
    color: colors.error,
    fontSize: fontSize.md,
    fontWeight: '600',
  },

  bottomPad: { height: spacing.xxl },
});

export default SettingsScreen;
