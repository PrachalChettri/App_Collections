/**
 * App.js
 *
 * Navigation architecture:
 *   Root Stack
 *   ├── MainTabs (bottom tabs)
 *   │   ├── Dashboard
 *   │   ├── History
 *   │   └── Settings
 *   └── AddEntry (modal-style, no tab bar)
 */

import React from 'react';
import { StatusBar, Text } from 'react-native';

import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import DashboardScreen from './DashboardScreen';
import HistoryScreen from './HistoryScreen';
import SettingsScreen from './SettingsScreen';
import AddEntryScreen from './AddEntryScreen';

import { colors, fontSize } from './theme';

// ─── Navigators ───────────────────────────────────────────────────────────────

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// ─── Tab icons (text-based, no extra icon library needed) ────────────────────

const TabIcon = ({ label, focused }) => (
  <Text style={{
    fontSize: focused ? 20 : 18,
    marginBottom: -2,
  }}>
    {label}
  </Text>
);

// ─── Bottom Tab Navigator ────────────────────────────────────────────────────

const MainTabs = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.text,
      tabBarInactiveTintColor: colors.textMuted,
      tabBarStyle: {
        backgroundColor: colors.background,
        borderTopColor: colors.border,
        borderTopWidth: 1,
        paddingTop: 4,
        height: 60,
      },
      tabBarLabelStyle: {
        fontSize: fontSize.xs,
        fontWeight: '600',
        letterSpacing: 0.3,
        paddingBottom: 4,
      },
    }}
  >
    <Tab.Screen
      name="Dashboard"
      component={DashboardScreen}
      options={{
        tabBarLabel: 'Dashboard',
        tabBarIcon: ({ focused }) => <TabIcon label="◻" focused={focused} />,
      }}
    />
    <Tab.Screen
      name="History"
      component={HistoryScreen}
      options={{
        tabBarLabel: 'History',
        tabBarIcon: ({ focused }) => <TabIcon label="≡" focused={focused} />,
      }}
    />
    <Tab.Screen
      name="Settings"
      component={SettingsScreen}
      options={{
        tabBarLabel: 'Settings',
        tabBarIcon: ({ focused }) => <TabIcon label="⚙" focused={focused} />,
      }}
    />
  </Tab.Navigator>
);

// ─── Root Stack ───────────────────────────────────────────────────────────────

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.background}
        translucent={false}
      />
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen
            name="AddEntry"
            component={AddEntryScreen}
            options={{
              presentation: 'card',
              animation: 'slide_from_bottom',
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
