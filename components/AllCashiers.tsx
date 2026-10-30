import { useAlert } from '@/contexts/AlertContext';
import { useUser } from '@/contexts/UserContext';
import {
  CashClosing,
  getLastClosing,
  insertClosing,
  getPaymentBreakdown,
  listClosings,
  listOperators,
  PaymentBreakdown,
} from '@/database/database';
import { formatClock, formatCurrency, formatDateBR } from '@/lib/format';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface CashierRow {
  registration: string;
  name: string;
  role: 'admin' | 'operator';
  active: number;
  since: Date;
  hasClosing: boolean;
  open: PaymentBreakdown;
  history: CashClosing[];
}

const stamp = (iso: string | Date) => {
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  return `${formatDateBR(d)} ${formatClock(d)}`;
};

const startOfToday = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

/** Visão do administrador: caixa aberto e fechamentos de cada operador cadastrado. */
export default function AllCashiers() {
  const { user } = useUser();
  const { alert } = useAlert();
  const [rows, setRows] = useState<CashierRow[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);

  const load = useCallback(() => {
    try {
      const end = new Date(Date.now() + 1).toISOString();
      setRows(
        listOperators().map((op) => {
          const last = getLastClosing(op.registration);
          const since = last ? new Date(last.closed_at) : startOfToday();
          return {
            ...op,
            since,
            hasClosing: !!last,
            open: getPaymentBreakdown(since.toISOString(), end, op.registration),
            history: listClosings(op.registration, 5),
          };
        })
      );
    } catch (error) {
      console.error('Erro ao carregar caixas:', error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const closeFor = (row: CashierRow) => {
    if (!user) return;
    alert(
      `Fechar o caixa de ${row.name}?`,
      `Serão registrados ${formatCurrency(row.open.total)} em ${row.open.count} pagamento(s). O fechamento ficará marcado como feito por ${user.name}.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Fechar caixa',
          onPress: () => {
            try {
              // recalcula no momento da confirmação para não perder pagamentos recentes
              const end = new Date();
              const breakdown = getPaymentBreakdown(
                row.since.toISOString(),
                new Date(end.getTime() + 1).toISOString(),
                row.registration
              );
              insertClosing(end, row.since, row.name, row.registration, breakdown, user.name);
              load();
            } catch (error) {
              console.error('Erro ao fechar caixa do operador:', error);
              alert('Erro', 'Não foi possível fechar o caixa');
            }
          },
        },
      ],
      'warning'
    );
  };

  const grand = rows.reduce(
    (acc, r) => ({
      cash: acc.cash + r.open.cash.total,
      card: acc.card + r.open.card.total,
      pix: acc.pix + r.open.pix.total,
      total: acc.total + r.open.total,
      count: acc.count + r.open.count,
    }),
    { cash: 0, card: 0, pix: 0, total: 0, count: 0 }
  );

  return (
    <View>
      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>Em aberto, todos os operadores</Text>
        <Text style={styles.totalValue}>{formatCurrency(grand.total)}</Text>
        <Text style={styles.totalSub}>
          Dinheiro {formatCurrency(grand.cash)} · Cartão {formatCurrency(grand.card)} · Pix {formatCurrency(grand.pix)}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Caixa de cada operador</Text>
      {rows.map((row) => {
        const isOpen = expanded === row.registration;
        return (
          <View key={row.registration} style={[styles.card, !row.active && styles.cardInactive]}>
            <TouchableOpacity
              style={styles.cardHeader}
              onPress={() => setExpanded(isOpen ? null : row.registration)}
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
            >
              <View style={styles.cardInfo}>
                <Text style={styles.name} numberOfLines={1}>
                  {row.name}
                  {row.role === 'admin' ? ' (Admin)' : ''}
                </Text>
                <Text style={styles.meta}>
                  Mat: {row.registration} · {row.open.count} pagamento(s)
                </Text>
              </View>
              <Text style={styles.amount}>{formatCurrency(row.open.total)}</Text>
              <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={20} color="#6B7280" />
            </TouchableOpacity>

            {isOpen && (
              <View style={styles.details}>
                <Text style={styles.detailsLabel}>
                  Desde {row.hasClosing ? 'o último fechamento' : 'o início do dia'} ({stamp(row.since)})
                </Text>
                <View style={styles.methodsRow}>
                  <Text style={styles.method}>Dinheiro {formatCurrency(row.open.cash.total)}</Text>
                  <Text style={styles.method}>Cartão {formatCurrency(row.open.card.total)}</Text>
                  <Text style={styles.method}>Pix {formatCurrency(row.open.pix.total)}</Text>
                </View>

                <TouchableOpacity
                  style={[styles.closeButton, row.open.count === 0 && styles.closeButtonOff]}
                  onPress={() => closeFor(row)}
                  disabled={row.open.count === 0}
                  accessibilityRole="button"
                >
                  <Ionicons name="lock-closed-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.closeButtonText}>Fechar caixa deste operador</Text>
                </TouchableOpacity>

                <Text style={[styles.detailsLabel, styles.historyTitle]}>Últimos fechamentos</Text>
                {row.history.length === 0 ? (
                  <Text style={styles.empty}>Nenhum fechamento ainda.</Text>
                ) : (
                  row.history.map((c) => (
                    <View key={c.id} style={styles.closing}>
                      <View style={styles.closingTop}>
                        <Text style={styles.closingDate}>{stamp(c.closed_at)}</Text>
                        <Text style={styles.closingTotal}>{formatCurrency(c.total)}</Text>
                      </View>
                      <Text style={styles.closingMethods}>
                        Dinheiro {formatCurrency(c.cash_total)} · Cartão {formatCurrency(c.card_total)} · Pix{' '}
                        {formatCurrency(c.pix_total)} · {c.vehicles} veículo(s)
                        {c.forced_by ? ` · fechado por ${c.forced_by}` : ''}
                      </Text>
                    </View>
                  ))
                )}
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  totalCard: {
    backgroundColor: '#1E3A5F',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
  },
  totalLabel: { fontSize: 14, color: '#BFDBFE' },
  totalValue: { fontSize: 34, fontWeight: '700', color: '#FFFFFF', marginVertical: 4 },
  totalSub: { fontSize: 13, color: '#BFDBFE', textAlign: 'center' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1F2937', marginBottom: 10 },
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    marginBottom: 10,
    overflow: 'hidden',
  },
  cardInactive: { opacity: 0.7 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10, minHeight: 64 },
  cardInfo: { flex: 1, minWidth: 0 },
  name: { fontSize: 16, fontWeight: '600', color: '#1F2937' },
  meta: { fontSize: 13, color: '#4B5563', marginTop: 2 },
  amount: { fontSize: 17, fontWeight: '700', color: '#047857' },
  details: { paddingHorizontal: 14, paddingBottom: 14, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  detailsLabel: { fontSize: 13, color: '#4B5563', marginTop: 12 },
  methodsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  method: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1F2937',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  closeButton: {
    marginTop: 14,
    minHeight: 46,
    borderRadius: 10,
    backgroundColor: '#1E3A5F',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  closeButtonOff: { opacity: 0.4 },
  closeButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  historyTitle: { fontWeight: '700', color: '#1F2937' },
  empty: { fontSize: 13, color: '#4B5563', marginTop: 6 },
  closing: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  closingTop: { flexDirection: 'row', justifyContent: 'space-between' },
  closingDate: { fontSize: 14, fontWeight: '600', color: '#1F2937' },
  closingTotal: { fontSize: 14, fontWeight: '700', color: '#047857' },
  closingMethods: { fontSize: 12, color: '#4B5563', marginTop: 4 },
});
