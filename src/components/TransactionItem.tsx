import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING, SHADOWS } from '../constants/theme';
import { Transaction } from '../types';
import { formatCurrency, getRelativeDate } from '../utils/helpers';
import { ALL_CATEGORIES } from '../constants/categories';

interface TransactionItemProps {
  transaction: Transaction;
  currency: string;
  onPress?: () => void;
}

export const TransactionItem: React.FC<TransactionItemProps> = ({
  transaction,
  currency,
  onPress,
}) => {
  const category = ALL_CATEGORIES.find((c) => c.name === transaction.category);
  const isExpense = transaction.type === 'expense';

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.6}>
      <View style={[styles.iconContainer, { backgroundColor: (category?.color || '#6B7280') + '18' }]}>
        <MaterialIcons
          name={(category?.icon as any) || 'receipt'}
          size={22}
          color={category?.color || '#6B7280'}
        />
      </View>
      <View style={styles.details}>
        <Text style={styles.category}>{transaction.category}</Text>
        <Text style={styles.note} numberOfLines={1}>
          {transaction.note || getRelativeDate(transaction.date)}
        </Text>
      </View>
      <View style={styles.amountContainer}>
        <Text style={[styles.amount, { color: isExpense ? COLORS.expense : COLORS.income }]}>  
          {isExpense ? '-' : '+'}{formatCurrency(transaction.amount, currency)}
        </Text>
        <Text style={styles.date}>{getRelativeDate(transaction.date)}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.sm,
    ...SHADOWS.small,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  details: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  category: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  note: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 15,
    fontWeight: '700',
  },
  date: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 2,
  },
});
