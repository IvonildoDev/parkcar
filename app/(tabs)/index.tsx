import AdminOnly from '@/components/AdminOnly';
import OperatorHeader from '@/components/OperatorHeader';
import { StatCard } from '@/components/ui/StatCard';
import { TransactionItem } from '@/components/ui/TransactionItem';
import { useUser } from '@/contexts/UserContext';
import { Entry, getAllEntries, getConfig, getOccupiedCount, getStats, Stats } from '@/database/database';
import { formatCurrency } from '@/lib/format';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Limites em horário local, convertidos para ISO (UTC) para comparar com entry_at/exit_at
const getPeriodRange = (period: string): [string, string] => {
  const now = new Date();
  let start: Date;
  let end: Date;
  if (period === 'Esta Semana') {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
    end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7);
  } else if (period === 'Este Mês') {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  } else {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  }
  return [start.toISOString(), end.toISOString()];
};

function DashboardScreen() {
  const [selectedPeriod, setSelectedPeriod] = useState('Hoje');
  const periods = ['Hoje', 'Esta Semana', 'Este Mês'];
  const { user, setUser } = useUser();
  const [stats, setStats] = useState<Stats>({ total_vehicles: 0, total_revenue: 0, avg_ticket: 0 });
  const [recentEntries, setRecentEntries] = useState<Entry[]>([]);
  const [occupied, setOccupied] = useState(0);
  const [totalSpots, setTotalSpots] = useState(100);

  const loadDashboardData = useCallback(() => {
    try {
      setStats(getStats(...getPeriodRange(selectedPeriod)));
      setOccupied(getOccupiedCount());
      setTotalSpots(getConfig()?.total_spots ?? 100);
      setRecentEntries(getAllEntries().slice(0, 4));
    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error);
    }
  }, [selectedPeriod]);

  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
    }, [loadDashboardData])
  );

  const formatTime = (timeString: string) => {
    return timeString.substring(0, 5);
  };

  const calculateOccupancyRate = () => {
    const rate = totalSpots > 0 ? (occupied / totalSpots) * 100 : 0;
    return `${Math.round(rate)}%`;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <OperatorHeader title="Dashboard" />

      <ScrollView style={styles.content}>
        {/* Period Filter */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.periodContainer}
          contentContainerStyle={styles.periodContent}
        >
          {periods.map((period) => (
            <TouchableOpacity
              key={period}
              style={[
                styles.periodButton,
                selectedPeriod === period && styles.periodButtonActive,
              ]}
              onPress={() => {
                setSelectedPeriod(period);
              }}
            >
              <Text
                style={[
                  styles.periodText,
                  selectedPeriod === period && styles.periodTextActive,
                ]}
              >
                {period}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statsRow}>
            <StatCard
              title="Faturamento Total"
              value={formatCurrency(stats.total_revenue)}
              change=""
              style={styles.statCard}
            />
            <StatCard
              title="Total de Veículos"
              value={stats.total_vehicles.toString()}
              change=""
              style={styles.statCard}
            />
          </View>
          <View style={styles.statsRow}>
            <StatCard
              title="Ticket Médio"
              value={formatCurrency(stats.avg_ticket)}
              change=""
              style={styles.statCard}
            />
            <StatCard
              title="Taxa de Ocupação"
              value={calculateOccupancyRate()}
              change=""
              style={styles.statCard}
            />
          </View>
        </View>

        <TouchableOpacity
          style={styles.closeCashButton}
          onPress={() => router.push('/(tabs)/cash')}
          activeOpacity={0.85}
          accessibilityRole="button"
        >
          <Ionicons name="wallet-outline" size={22} color="#FFFFFF" />
          <Text style={styles.closeCashText}>Fechar caixa</Text>
        </TouchableOpacity>

        {/* Recent Transactions */}
        <View style={styles.transactionsCard}>
          <Text style={styles.sectionTitle}>Últimas Transações</Text>
          {recentEntries.length > 0 ? (
            recentEntries.map((entry) => (
              <TransactionItem
                key={entry.id}
                plate={entry.plate}
                time={`${formatTime(entry.entry_time)}${entry.exit_time ? `-${formatTime(entry.exit_time)}` : ''}`}
                amount={formatCurrency(entry.amount)}
              />
            ))
          ) : (
            <Text style={styles.emptyText}>Nenhuma transação registrada</Text>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  logoutButton: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  periodContainer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
  },
  periodContent: {
    paddingHorizontal: 16,
  },
  periodButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    marginRight: 8,
  },
  periodButtonActive: {
    backgroundColor: '#1D4ED8',
  },
  periodText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  periodTextActive: {
    color: '#FFFFFF',
  },
  statsGrid: {
    padding: 16,
  },
  statsRow: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 12,
  },
  statCard: {
    flex: 1,
  },
  closeCashButton: {
    marginHorizontal: 16,
    marginBottom: 16,
    height: 54,
    borderRadius: 12,
    backgroundColor: '#1E3A5F',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  closeCashText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  transactionsCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    paddingVertical: 20,
  },
});

export default function GuardedDashboard() {
  return (
    <AdminOnly>
      <DashboardScreen />
    </AdminOnly>
  );
}
