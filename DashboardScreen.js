/**
 * screens/DashboardScreen.js
 */

import React, { useCallback, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import StatCard from './StatCard';
import { SectionHeader } from './Divider';
import EntryCard from './EntryCard';

import { deleteEntry, getAllEntries, getSettings } from './storage';
import { computeStats, formatRupees, todayISO, formatDisplayDate } from './calculations';
import { colors, fontSize, spacing } from './theme';

const DashboardScreen = ({ navigation }) => {
  const [entries, setEntries] = useState([]);
  const [settings, setSettings] = useState({ targetAmount: 500 });
  const [stats, setStats] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const [entriesRes, settingsRes] = await Promise.all([
      getAllEntries(),
      getSettings(),
    ]);

    const loadedEntries = entriesRes.data || [];
    const loadedSettings = settingsRes.data || { targetAmount: 500 };

    setEntries(loadedEntries);
    setSettings(loadedSettings);
    setStats(computeStats(loadedEntries, loadedSettings.targetAmount));
  }, []);

  // Reload every time screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleDelete = async (id) => {
    await deleteEntry(id);
    await loadData();
  };

  const recentEntries = entries.slice(0, 5);
  const today = todayISO();
  const todayEntry = entries.find((e) => e.date === today);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <View>
            <Text style={styles.appTitle}>Budget Tracker</Text>
            <Text style={styles.appSubtitle}>Daily Collection Dashboard</Text>
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => navigation.navigate('AddEntry')}
            activeOpacity={0.8}
          >
            <Text style={styles.addButtonText}>+ Add</Text>
          </TouchableOpacity>
        </View>

        {/* ── Today Status ── */}
        {todayEntry ? (
          <View style={[
            styles.todayBanner,
            todayEntry.amount >= settings.targetAmount
              ? styles.todayBannerSuccess
              : styles.todayBannerError,
          ]}>
            <Text style={styles.todayLabel}>TODAY  ·  {formatDisplayDate(today)}</Text>
            <Text style={[
              styles.todayAmount,
              todayEntry.amount >= settings.targetAmount
                ? styles.todayAmountSuccess
                : styles.todayAmountError,
            ]}>
              {formatRupees(todayEntry.amount)}
            </Text>
            <Text style={styles.todayStatus}>
              {todayEntry.amount >= settings.targetAmount
                ? `✓  Target met  (₹${settings.targetAmount})`
                : `✗  Below target  (₹${settings.targetAmount})`}
            </Text>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.todayMissing}
            onPress={() => navigation.navigate('AddEntry')}
            activeOpacity={0.8}
          >
            <Text style={styles.todayMissingText}>No entry for today — Tap to add</Text>
          </TouchableOpacity>
        )}

        {/* ── Stats Grid ── */}
        {stats ? (
          <>
            <SectionHeader title="Overview" />

            {/* Total Collection — full row */}
            <StatCard
              label="Total Collection"
              value={formatRupees(stats.totalCollection)}
              subValue={`${stats.totalDays} ${stats.totalDays === 1 ? 'day' : 'days'} recorded`}
              fullWidth
            />

            <View style={styles.row}>
              <StatCard
                label="Successful Days"
                value={stats.successfulDays}
                subValue={`${stats.successRate}% rate`}
                variant="success"
              />
              <View style={styles.gap} />
              <StatCard
                label="Missed Days"
                value={stats.unsuccessfulDays}
                variant={stats.unsuccessfulDays > 0 ? 'error' : 'default'}
              />
            </View>

            <View style={[styles.row, { marginTop: 0 }]}>
              <StatCard
                label="Daily Target"
                value={formatRupees(stats.targetAmount)}
                subValue="Tap Settings to edit"
              />
              <View style={styles.gap} />
              <StatCard
                label="Success Rate"
                value={`${stats.successRate}%`}
                variant={stats.successRate >= 70 ? 'success' : stats.successRate >= 40 ? 'default' : 'error'}
              />
            </View>
          </>
        ) : null}

        {/* ── Recent Entries ── */}
        {recentEntries.length > 0 && (
          <>
            <View style={styles.sectionRow}>
              <SectionHeader title="Recent Entries" />
              {entries.length > 5 && (
                <TouchableOpacity onPress={() => navigation.navigate('History')}>
                  <Text style={styles.seeAll}>See all →</Text>
                </TouchableOpacity>
              )}
            </View>

            {recentEntries.map((entry) => (
              <EntryCard
                key={entry.id}
                entry={entry}
                targetAmount={settings.targetAmount}
                onDelete={handleDelete}
              />
            ))}
          </>
        )}

        {entries.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No entries yet</Text>
            <Text style={styles.emptySubtitle}>
              Tap "+ Add" to record your first daily collection.
            </Text>
          </View>
        )}

        <View style={styles.bottomPad} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  container: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  appTitle: {
    fontSize: fontSize.xxl,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.5,
  },
  appSubtitle: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    marginTop: 2,
  },
  addButton: {
    backgroundColor: colors.text,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 6,
  },
  addButtonText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: fontSize.md,
  },

  // Today banner
  todayBanner: {
    borderRadius: 10,
    borderWidth: 1,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  todayBannerSuccess: {
    backgroundColor: colors.successBg,
    borderColor: colors.successBorder,
  },
  todayBannerError: {
    backgroundColor: colors.errorBg,
    borderColor: colors.errorBorder,
  },
  todayLabel: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  todayAmount: {
    fontSize: fontSize.xxxl,
    fontWeight: '800',
    letterSpacing: -1,
  },
  todayAmountSuccess: {
    color: colors.success,
  },
  todayAmountError: {
    color: colors.error,
  },
  todayStatus: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 4,
  },
  todayMissing: {
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderRadius: 10,
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  todayMissingText: {
    fontSize: fontSize.md,
    color: colors.textMuted,
  },

  // Stats
  row: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  gap: {
    width: spacing.sm,
  },

  // Section
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  seeAll: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },

  // Empty state
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyTitle: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    fontSize: fontSize.md,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 22,
  },

  bottomPad: {
    height: spacing.xxl,
  },
});

export default DashboardScreen;
