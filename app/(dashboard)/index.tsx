import { StatCard } from '@/components/ui/StatCard';
import { TransactionItem } from '@/components/ui/TransactionItem';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const [selectedPeriod, setSelectedPeriod] = useState('Hoje');

  const periods = ['Hoje', 'Esta Semana', 'Este Mês', 'Personalizado'];

  return (
    <ScrollView style={styles.container}>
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
            onPress={() => setSelectedPeriod(period)}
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
            value="R$ 1.250"
            change="+5,2%"
            style={styles.statCard}
          />
          <StatCard
            title="Total de Veículos"
            value="83"
            change="+10,1%"
            style={styles.statCard}
          />
        </View>
        <View style={styles.statsRow}>
          <StatCard
            title="Ticket Médio"
            value="R$ 15,07"
            change="-1,5%"
            isPositive={false}
            style={styles.statCard}
          />
          <StatCard
            title="Taxa de Ocupação"
            value="75%"
            change="+2,0%"
            style={styles.statCard}
          />
        </View>
      </View>

      {/* Daily Revenue */}
      <View style={styles.revenueCard}>
        <Text style={styles.revenueTitle}>Faturamento por Dia</Text>
        <Text style={styles.revenueValue}>R$ 1.250,75</Text>
        <Text style={styles.revenueSubtitle}>Últimos 7 dias <Text style={styles.revenueChange}>+5.2%</Text></Text>
      </View>

      {/* Report Section */}
      <View style={styles.reportCard}>
        <View style={styles.reportHeader}>
          <Ionicons name="chevron-back" size={24} color="#1F2937" />
          <Text style={styles.reportTitle}>Relatório Gerencial</Text>
        </View>
        <View style={styles.reportDays}>
          {['S', 'Q', 'S', 'D'].map((day, index) => (
            <View key={index} style={styles.dayCircle}>
              <Text style={styles.dayText}>{day}</Text>
            </View>
          ))}
        </View>
        <View style={styles.reportDays}>
          {['T', 'Q', 'S'].map((day, index) => (
            <View key={index} style={styles.dayCircle}>
              <Text style={styles.dayText}>{day}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Payment Methods */}
      <View style={styles.paymentCard}>
        <Text style={styles.sectionTitle}>Formas de Pagamento</Text>
        <View style={styles.chartContainer}>
          <View style={styles.chartCircle}>
            <Text style={styles.chartNumber}>83</Text>
            <Text style={styles.chartLabel}>pagamentos</Text>
          </View>
          <View style={styles.legendContainer}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#6366F1' }]} />
              <Text style={styles.legendText}>PIX (40%)</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#10B981' }]} />
              <Text style={styles.legendText}>Dinheiro (30%)</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#F59E0B' }]} />
              <Text style={styles.legendText}>Cartão (20%)</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#E5E7EB' }]} />
              <Text style={styles.legendText}>Outros (10%)</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Recent Transactions */}
      <View style={styles.transactionsCard}>
        <Text style={styles.sectionTitle}>Últimas Transações</Text>
        <TransactionItem plate="BRA2E19" time="14:32-15:45" amount="R$ 12,00" />
        <TransactionItem plate="XYZ7890" time="14:15-16:20" amount="R$ 18,50" />
        <TransactionItem plate="ABC1234" time="13:58-14:30" amount="R$ 8,00" />
        <TransactionItem plate="PQR5678" time="13:40-17:00" amount="R$ 25,00" />
      </View>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/register-entry')}
      >
        <Ionicons name="share-outline" size={24} color="#FFFFFF" />
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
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
  revenueCard: {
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
  revenueTitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  revenueValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  revenueSubtitle: {
    fontSize: 13,
    color: '#6B7280',
  },
  revenueChange: {
    color: '#10B981',
    fontWeight: '600',
  },
  reportCard: {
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
  reportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  reportTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
    textAlign: 'center',
    marginRight: 24,
  },
  reportDays: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  dayCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  paymentCard: {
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
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chartCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 20,
    borderColor: '#E5E7EB',
    borderTopColor: '#6366F1',
    borderRightColor: '#10B981',
    borderBottomColor: '#F59E0B',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 24,
  },
  chartNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  chartLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  legendContainer: {
    flex: 1,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    fontSize: 14,
    color: '#1F2937',
  },
  transactionsCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 80,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1D4ED8',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
