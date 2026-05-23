# Budget Tracker — MVP v1.0

A minimal, fast daily collection tracker built with React Native + Expo.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start Expo
npx expo start

# 3. Scan QR code with Expo Go (Android/iOS)
```

---

## Folder Structure

```
budget-tracker/
├── App.js                    # Navigation root (Stack + Bottom Tabs)
├── app.json                  # Expo config
├── package.json
│
├── screens/
│   ├── DashboardScreen.js    # Main stats dashboard
│   ├── AddEntryScreen.js     # Add daily entry (fixed amount input)
│   ├── HistoryScreen.js      # Full entry list with filters
│   └── SettingsScreen.js     # Target amount + app settings
│
├── components/
│   ├── StatCard.js           # Reusable stat display block
│   ├── EntryCard.js          # Single entry row with delete
│   └── Divider.js            # Divider + SectionHeader
│
├── services/
│   └── storage.js            # AsyncStorage layer (Supabase-ready shape)
│
└── utils/
    ├── calculations.js       # Pure stats functions (no side effects)
    └── theme.js              # Design tokens: colors, spacing, fonts
```

---

## Key Fix: Amount Input

The amount TextInput was broken on Android. Root causes and fixes applied:

| Problem | Fix |
|---|---|
| `keyboardType` not set | Set to `"numeric"` → shows number pad |
| Uncontrolled input drift | State is always a `string`; `parseFloat()` only on save |
| Bad chars breaking state | `onChangeText` strips non-numeric with regex |
| Multiple decimal points | Guard: `split('.')` check before `setState` |
| Android cursor jump | Removed `selection` prop; let RN manage cursor natively |

---

## Success / Failure Logic

```js
// utils/calculations.js
export const isSuccessfulDay = (amount, targetAmount = 500) =>
  Number(amount) >= Number(targetAmount);
```

- Default target: **₹500/day**
- Configurable in Settings → saved to AsyncStorage
- Reflected immediately on Dashboard and History

---

## Storage Layer

`services/storage.js` returns `{ data, error }` on every call — same shape as Supabase.

**To migrate to Supabase later:**

1. Keep the same function signatures
2. Replace AsyncStorage calls inside each function with `supabase.from(...).select/insert/delete`
3. No changes needed in screens or components

---

## Stats Computed

| Stat | Description |
|---|---|
| Total Collection | Sum of all entry amounts |
| Successful Days | Days where amount ≥ target |
| Unsuccessful Days | Days where amount < target |
| Success Rate | (successfulDays / totalDays) × 100 |

---

## Future Expansion Checklist

- [ ] Supabase backend swap in `services/storage.js`
- [ ] Month/week filters in HistoryScreen
- [ ] Export CSV / PDF report
- [ ] Multiple collection categories
- [ ] Push notifications for daily reminder
- [ ] Charts (recharts / victory-native)
- [ ] Authentication (Supabase Auth)
