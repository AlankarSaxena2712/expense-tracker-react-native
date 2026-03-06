import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { PieChart, BarChart } from 'react-native-chart-kit';
import { useAuth } from '../contexts/AuthContext';
import { getTransactions } from '../services/firestore';
import { Card } from '../components/Card';
import { Transaction } from '../types';
import {
  formatCurrency,
  getMonthKey,
  getMonthLabel,
  getLast6Months,
  getShortMonthName,
} from '../utils/helpers';
import { ALL_CATEGORIES } from '../constants/categories';
import { COLORS, SPACING, RADIUS } from '../constants/theme';

const screenWidth = Dimensions.get('window').width - SPACING.lg * 2;

export const AnalyticsScreen = () => {
  const { user, userProfile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(getMonthKey(new Date()));
  const [monthlyTransactions, setMonthlyTransactions] = useState<Transaction[]>([]);
  const [sixMonthData, setSixMonthData] = useState<
    { month: string; income: number; expense: number }[]
  >([]);

  const currency = userProfile?.currency || 'USD';

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // Current month data
      const txns = await getTransactions(user.uid, currentMonth);
      setMonthlyTransactions(txns);

      // Last 6 months data
      const months = getLast6Months();
      const monthData = await Promise.all(
        months.map(async (m) => {
          const mTxns = await getTransactions(user.uid, m);
          const income = mTxns
            .filter((t) => t.type === 'income')
            .reduce((s, t) => s + t.amount, 0);
          const expense = mTxns
            .filter((t) => t.type === 'expense')
            .reduce((s, t) => s + t.amount, 0);
          return { month: m, income, expense };
        })
      );
      setSixMonthData(monthData);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [user, currentMonth])
  );

  const changeMonth = (delta: number) => {
    const [year, month] = currentMonth.split('-').map(Number);
    const d = new Date(year, month - 1 + delta, 1);
    setCurrentMonth(getMonthKey(d));
  };

  const expenses = monthlyTransactions.filter((t) => t.type === 'expense');
  const totalExpense = expenses.reduce((s, t) => s + t.amount, 0);
  const totalIncome = monthlyTransactions
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + t.amount, 0);

  // Category breakdown for pie chart
  const categoryMap = new Map<string, number>();
  expenses.forEach((t) => {
    categoryMap.set(t.category, (categoryMap.get(t.category) || 0) + t.amount);
  });

  const pieData = Array.from(categoryMap.entries())
    .map(([name, amount]) => {
      const cat = ALL_CATEGORIES.find((c) => c.name === name);
      return {
        name,
        amount,
        color: cat?.color || '#6B7280',
        legendFontColor: COLORS.textSecondary,
        legendFontSize: 12,
      };
    })
    .sort((a, b) => b.amount - a.amount);

  // Bar chart data
  const barData = {
    labels: sixMonthData.map((d) => getShortMonthName(d.month)),
    datasets: [
      {
        data: sixMonthData.map((d) => d.expense || 0),
        color: () => COLORS.expense,
      },
      {
        data: sixMonthData.map((d) => d.income || 0),
        color: () => COLORS.income,
      },
    ],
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
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Analytics</Text>

        {/* Month Selector */}
        <View style={styles.monthSelector}>
          <TouchableOpacity onPress={() => changeMonth(-1)} style={styles.monthBtn}>
            <MaterialIcons name="chevron-left" size={28} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.monthLabel}>{getMonthLabel(currentMonth)}</Text>
          <TouchableOpacity onPress={() => changeMonth(1)} style={styles.monthBtn}>
            <MaterialIcons name="chevron-right" size={28} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          <Card style={{ ...styles.summaryCard, borderLeftColor: COLORS.income, borderLeftWidth: 3 }}>
            <Text style={styles.summaryLabel}>Income</Text>
            <Text style={[styles.summaryAmount, { color: COLORS.income }]}>
              {formatCurrency(totalIncome, currency)}
            </Text>
          </Card>
          <Card style={{ ...styles.summaryCard, borderLeftColor: COLORS.expense, borderLeftWidth: 3 }}>
            <Text style={styles.summaryLabel}>Expense</Text>
            <Text style={[styles.summaryAmount, { color: COLORS.expense }]}>
              {formatCurrency(totalExpense, currency)}
            </Text>
          </Card>
        </View>

        {/* Expense by Category */}
        {pieData.length > 0 && (
          <Card title="Expense by Category" style={styles.chartCard}>
            <PieChart
              data={pieData}
              width={screenWidth - SPACING.lg * 2}
              height={200}
              chartConfig={{
                color: () => COLORS.primary,
              }}
              accessor="amount"
              backgroundColor="transparent"
              paddingLeft="0"
              absolute={false}
            />
            {/* Category List */}
            <View style={styles.categoryList}>
              {pieData.map((item) => (
                <View key={item.name} style={styles.categoryRow}>
                  <View style={styles.categoryInfo}>
                    <View style={[styles.categoryDot, { backgroundColor: item.color }]} />
                    <Text style={styles.categoryName}>{item.name}</Text>
                  </View>
                  <View style={styles.categoryAmountContainer}>
                    <Text style={styles.categoryAmount}>
                      {formatCurrency(item.amount, currency)}
                    </Text>
                    <Text style={styles.categoryPercent}>
                      {totalExpense > 0
                        ? `${Math.round((item.amount / totalExpense) * 100)}%`
                        : '0%'}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </Card>
        )}

        {/* 6 Month Trend */}
        {sixMonthData.some((d) => d.income > 0 || d.expense > 0) && (
          <Card title="6-Month Trend" style={styles.chartCard}>
            <BarChart
              data={barData}
              width={screenWidth - SPACING.lg * 2}
              height={220}
              yAxisLabel="$"
              yAxisSuffix=""
              chartConfig={{
                backgroundColor: COLORS.surface,
                backgroundGradientFrom: COLORS.surface,
                backgroundGradientTo: COLORS.surface,
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(108, 99, 255, ${opacity})`,
                labelColor: () => COLORS.textSecondary,
                barPercentage: 0.4,
                propsForBackgroundLines: {
                  strokeDasharray: '',
                  stroke: COLORS.borderLight,
                },
              }}
              fromZero
              showBarTops={false}
              style={{ borderRadius: RADIUS.md }}
            />
            <View style={styles.legendRow}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: COLORS.expense }]} />
                <Text style={styles.legendText}>Expense</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: COLORS.income }]} />
                <Text style={styles.legendText}>Income</Text>
              </View>
            </View>
          </Card>
        )}

        {pieData.length === 0 && (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="bar-chart" size={56} color={COLORS.textLight} />
            <Text style={styles.emptyText}>No data yet</Text>
            <Text style={styles.emptySubtext}>
              Add some transactions to see your analytics
            </Text>
          </View>
        )}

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
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: SPACING.md,
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
  },
  monthBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  summaryCard: {
    flex: 1,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
  },
  summaryLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  summaryAmount: {
    fontSize: 18,
    fontWeight: '700',
  },
  chartCard: {
    marginBottom: SPACING.md,
  },
  categoryList: {
    marginTop: SPACING.md,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: SPACING.sm,
  },
  categoryName: {
    fontSize: 14,
    color: COLORS.text,
  },
  categoryAmountContainer: {
    alignItems: 'flex-end',
  },
  categoryAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  categoryPercent: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.lg,
    marginTop: SPACING.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: SPACING.xs,
  },
  legendText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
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
  },
});
