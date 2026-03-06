import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { updateUserProfile } from '../services/firestore';
import { Card } from '../components/Card';
import { CURRENCIES } from '../constants/categories';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';

export const ProfileScreen = () => {
  const { user, userProfile, logout, refreshProfile } = useAuth();
  const [selectedCurrency, setSelectedCurrency] = useState(userProfile?.currency || 'USD');
  const [showCurrencies, setShowCurrencies] = useState(false);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  const handleCurrencyChange = async (currency: string) => {
    if (!user) return;
    setSelectedCurrency(currency);
    setShowCurrencies(false);
    try {
      await updateUserProfile(user.uid, { currency });
      await refreshProfile();
    } catch (error) {
      Alert.alert('Error', 'Failed to update currency.');
    }
  };

  const initial = userProfile?.displayName?.charAt(0)?.toUpperCase() || '?';

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Profile</Text>

        {/* Profile Card */}
        <Card style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
          <Text style={styles.name}>{userProfile?.displayName || 'User'}</Text>
          <Text style={styles.email}>{userProfile?.email}</Text>
        </Card>

        {/* Settings */}
        <Text style={styles.sectionTitle}>Settings</Text>

        {/* Currency */}
        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => setShowCurrencies(!showCurrencies)}
        >
          <View style={styles.settingLeft}>
            <View style={[styles.settingIcon, { backgroundColor: COLORS.infoLight }]}>
              <MaterialIcons name="attach-money" size={20} color={COLORS.info} />
            </View>
            <View>
              <Text style={styles.settingLabel}>Currency</Text>
              <Text style={styles.settingValue}>
                {CURRENCIES.find((c) => c.value === selectedCurrency)?.label || selectedCurrency}
              </Text>
            </View>
          </View>
          <MaterialIcons
            name={showCurrencies ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
            size={24}
            color={COLORS.textSecondary}
          />
        </TouchableOpacity>

        {showCurrencies && (
          <Card style={styles.currencyList}>
            {CURRENCIES.map((cur) => (
              <TouchableOpacity
                key={cur.value}
                style={[
                  styles.currencyItem,
                  selectedCurrency === cur.value && styles.currencyItemActive,
                ]}
                onPress={() => handleCurrencyChange(cur.value)}
              >
                <Text
                  style={[
                    styles.currencyText,
                    selectedCurrency === cur.value && styles.currencyTextActive,
                  ]}
                >
                  {cur.label}
                </Text>
                {selectedCurrency === cur.value && (
                  <MaterialIcons name="check" size={20} color={COLORS.primary} />
                )}
              </TouchableOpacity>
            ))}
          </Card>
        )}

        {/* About Section */}
        <Text style={styles.sectionTitle}>About</Text>

        <View style={styles.settingItem}>
          <View style={styles.settingLeft}>
            <View style={[styles.settingIcon, { backgroundColor: COLORS.primaryLight + '20' }]}>
              <MaterialIcons name="info" size={20} color={COLORS.primary} />
            </View>
            <View>
              <Text style={styles.settingLabel}>Version</Text>
              <Text style={styles.settingValue}>1.0.0</Text>
            </View>
          </View>
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <MaterialIcons name="logout" size={20} color={COLORS.expense} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <View style={{ height: SPACING.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: SPACING.md,
    marginBottom: SPACING.lg,
  },
  profileCard: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textOnPrimary,
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.sm,
    ...SHADOWS.small,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.text,
  },
  settingValue: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  currencyList: {
    marginBottom: SPACING.md,
    padding: SPACING.sm,
  },
  currencyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: RADIUS.sm,
  },
  currencyItemActive: {
    backgroundColor: COLORS.primaryLight + '15',
  },
  currencyText: {
    fontSize: 15,
    color: COLORS.text,
  },
  currencyTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.expenseLight,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginTop: SPACING.lg,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.expense,
  },
});
