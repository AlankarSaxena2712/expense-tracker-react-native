import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import {
  getTransactions,
  getBudgets,
  setBudget,
  deleteBudget,
} from '../services/firestore';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Budget, Transaction } from '../types';
import { formatCurrency, getMonthKey, getMonthLabel } from '../utils/helpers';
import { DEFAULT_EXPENSE_CATEGORIES, ALL_CATEGORIES } from '../constants/categories';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';

export const BudgetScreen = ({ navigation }: any) => {
  const { user, userProfile } = useAuth();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [budgetAmount, setBudgetAmount] = useState('');
  const [saving, setSaving] = useState(false);

  const currency = userProfile?.currency || 'USD';
  const currentMonth = getMonthKey(new Date());

  const fetchData = async () => {
    if (!user) return;
    try {
      const [b, t] = await Promise.all([
        getBudgets(user.uid, currentMonth),
        getTransactions(user.uid, currentMonth),
      ]);
      setBudgets(b);
      setTransactions(t);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [user])
  );

  const getSpentForCategory = (categoryName: string): number => {
    return transactions
      .filter((t) => t.type === 'expense' && t.category === categoryName)
      .reduce((s, t) => s + t.amount, 0);
  };

  const handleAddBudget = async () => {
    if (!selectedCategory || !budgetAmount || parseFloat(budgetAmount) <= 0) {
      Alert.alert('Error', 'Please select a category and enter a valid amount.');
      return;
    }
    if (!user) return;
    setSaving(true);
    try {
      await setBudget(user.uid, {
        category: selectedCategory,
        limit: parseFloat(budgetAmount),
        month: currentMonth,
      });
      setShowAddModal(false);
      setSelectedCategory('');
      setBudgetAmount('');
      fetchData();
    } catch (error) {
      Alert.alert('Error', 'Failed to save budget.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBudget = (budget: Budget) => {
    if (!user) return;
    Alert.alert('Delete Budget', `Remove budget for ${budget.category}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteBudget(user.uid, budget.id);
          fetchData();
        },
      },
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Budget</Text>
        <TouchableOpacity onPress={() => setShowAddModal(true)} style={styles.addBtn}>
          <MaterialIcons name="add" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <Text style={styles.monthLabel}>{getMonthLabel(currentMonth)}</Text>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {budgets.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="account-balance-wallet" size={56} color={COLORS.textLight} />
            <Text style={styles.emptyText}>No budgets set</Text>
            <Text style={styles.emptySubtext}>
              Set budgets per category to control your spending
            </Text>
            <Button
              title="Add Budget"
              onPress={() => setShowAddModal(true)}
              style={{ marginTop: SPACING.lg }}
            />
          </View>
        ) : (
          budgets.map((budget) => {
            const spent = getSpentForCategory(budget.category);
            const progress = Math.min(spent / budget.limit, 1);
            const isOverBudget = spent > budget.limit;
            const cat = ALL_CATEGORIES.find((c) => c.name === budget.category);

            return (
              <TouchableOpacity
                key={budget.id}
                onLongPress={() => handleDeleteBudget(budget)}
                activeOpacity={0.7}
              >
                <Card style={styles.budgetCard}>
                  <View style={styles.budgetHeader}>
                    <View style={styles.budgetInfo}>
                      <View
                        style={[
                          styles.budgetIcon,
                          { backgroundColor: (cat?.color || '#6B7280') + '20' },
                        ]}
                      >
                        <MaterialIcons
                          name={(cat?.icon as any) || 'category'}
                          size={20}
                          color={cat?.color || '#6B7280'}
                        />
                      </View>
                      <Text style={styles.budgetCategory}>{budget.category}</Text>
                    </View>
                    {isOverBudget && (
                      <View style={styles.overBadge}>
                        <Text style={styles.overBadgeText}>Over</Text>
                      </View>
                    )}
                  </View>

                  {/* Progress Bar */}
                  <View style={styles.progressContainer}>
                    <View style={styles.progressBar}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width: `${progress * 100}%`,
                            backgroundColor: isOverBudget
                              ? COLORS.expense
                              : progress > 0.8
                              ? COLORS.warning
                              : COLORS.income,
                          },
                        ]}
                      />
                    </View>
                  </View>

                  <View style={styles.budgetFooter}>
                    <Text style={styles.budgetSpent}>
                      {formatCurrency(spent, currency)} spent
                    </Text>
                    <Text style={styles.budgetLimit}>
                      of {formatCurrency(budget.limit, currency)}
                    </Text>
                  </View>
                </Card>
              </TouchableOpacity>
            );
          })
        )}
        <View style={{ height: SPACING.xxl }} />
      </ScrollView>

      {/* Add Budget Modal */}
      <Modal visible={showAddModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Budget</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <MaterialIcons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionLabel}>Category</Text>
            <View style={styles.categoryGrid}>
              {DEFAULT_EXPENSE_CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat.name;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.categoryItem,
                      isSelected && { borderColor: cat.color, borderWidth: 2 },
                    ]}
                    onPress={() => setSelectedCategory(cat.name)}
                  >
                    <MaterialIcons name={cat.icon as any} size={20} color={cat.color} />
                    <Text style={styles.categoryName}>{cat.name}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Input
              label="Monthly Limit"
              leftIcon="attach-money"
              placeholder="Enter amount"
              value={budgetAmount}
              onChangeText={setBudgetAmount}
              keyboardType="decimal-pad"
            />

            <Button title="Save Budget" onPress={handleAddBudget} loading={saving} />
          </View>
        </View>
      </Modal>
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
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  addBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthLabel: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: SPACING.md,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  budgetCard: {
    marginBottom: SPACING.md,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  budgetInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  budgetIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  budgetCategory: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  overBadge: {
    backgroundColor: COLORS.expenseLight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  overBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.expense,
  },
  progressContainer: {
    marginBottom: SPACING.sm,
  },
  progressBar: {
    height: 8,
    backgroundColor: COLORS.borderLight,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  budgetFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  budgetSpent: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.text,
  },
  budgetLimit: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.lg,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    borderWidth: 2,
    borderColor: 'transparent',
    ...SHADOWS.small,
  },
  categoryName: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.text,
  },
});
