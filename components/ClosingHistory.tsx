import { useAlert } from '@/contexts/AlertContext';
import { shareHtmlAsPdf } from '@/lib/pdf';
import * as Print from 'expo-print';
import { Ionicons } from '@expo/vector-icons';
import { CashClosing, listClosingsBetween, listOperators } from '@/database/database';
import { formatClock, formatCurrency, formatDateBR } from '@/lib/format';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

type OperatorOption = { registration: string; name: string };

const maskDate = (text: string) => {
  const d = text.replace(/\D/g, '').slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
};

/** dd/mm/aaaa → Date local à meia-noite; null se inválida. */
const parseDate = (text: string): Date | null => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  if (!m) return null;
  const [day, month, year] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(year, month - 1, day);
  return date.getDate() === day && date.getMonth() === month - 1 ? date : null;
};

const daysAgo = (n: number) => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - n);
};

const PRESETS = [
  { label: 'Hoje', days: 0 },
  { label: '7 dias', days: 6 },
  { label: '30 dias', days: 29 },
] as const;

const stamp = (iso: string) => {
  const d = new Date(iso);
  return `${formatDateBR(d)} ${formatClock(d)}`;
};

/** Histórico de fechamentos de caixa de todos os operadores, com filtro por período e operador. */
export default function ClosingHistory() {
  const { alert } = useAlert();
  const [from, setFrom] = useState(formatDateBR(daysAgo(6)));
  const [to, setTo] = useState(formatDateBR(new Date()));
  const [registration, setRegistration] = useState<string | null>(null);
  const [operators, setOperators] = useState<OperatorOption[]>([]);
  const [items, setItems] = useState<CashClosing[]>([]);

  const fromDate = parseDate(from);
  const toDate = parseDate(to);
  const invalidRange = !fromDate || !toDate || fromDate > toDate;

  useFocusEffect(
    useCallback(() => {
      try {
        setOperators(listOperators().map((o) => ({ registration: o.registration, name: o.name })));
      } catch (error) {
        console.error('Erro ao listar operadores:', error);
      }
    }, [])
  );

  const search = useCallback(() => {
    if (!fromDate || !toDate || fromDate > toDate) {
      setItems([]);
      return;
    }
    try {
      const end = new Date(toDate.getFullYear(), toDate.getMonth(), toDate.getDate() + 1);
      setItems(listClosingsBetween(fromDate.toISOString(), end.toISOString(), registration));
    } catch (error) {
      console.error('Erro ao carregar histórico de caixas:', error);
    }
  }, [from, to, registration]); // eslint-disable-line react-hooks/exhaustive-deps

  useFocusEffect(
    useCallback(() => {
      search();
    }, [search])
  );

  const totals = useMemo(
    () =>
      items.reduce(
        (acc, c) => ({
          cash: acc.cash + c.cash_total,
          card: acc.card + c.card_total,
          pix: acc.pix + c.pix_total,
          total: acc.total + c.total,
        }),
        { cash: 0, card: 0, pix: 0, total: 0 }
      ),
    [items]
  );

  const operatorName = operators.find((o) => o.registration === registration)?.name ?? 'Todos';

  const buildHtml = () => `
    <!DOCTYPE html><html><head><meta charset="utf-8">
    <style>
      body { font-family: Arial, sans-serif; padding: 20px; color: #1F2937; }
      h1 { font-size: 20px; margin: 0 0 4px; }
      p { margin: 2px 0; font-size: 12px; color: #4B5563; }
      table { width: 100%; border-collapse: collapse; margin-top: 14px; }
      th, td { text-align: left; padding: 7px 4px; border-bottom: 1px solid #E5E7EB; font-size: 11px; }
      td.r, th.r { text-align: right; }
      tr.total td { font-weight: bold; font-size: 12px; border-bottom: 0; }
    </style></head><body>
      <h1>ParkCar — Histórico de Fechamentos de Caixa</h1>
      <p>Período: ${from} a ${to} · Operador: ${operatorName}</p>
      <table>
        <tr><th>Fechado em</th><th>Operador</th><th class="r">Dinheiro</th><th class="r">Cartão</th><th class="r">Pix</th><th class="r">Total</th></tr>
        ${items
          .map(
            (c) =>
              `<tr><td>${stamp(c.closed_at)}</td><td>${c.operator_name}${c.forced_by ? ` (fechado por ${c.forced_by})` : ''}</td><td class="r">${formatCurrency(c.cash_total)}</td><td class="r">${formatCurrency(c.card_total)}</td><td class="r">${formatCurrency(c.pix_total)}</td><td class="r">${formatCurrency(c.total)}</td></tr>`
          )
          .join('')}
        <tr class="total"><td colspan="2">Total (${items.length})</td><td class="r">${formatCurrency(totals.cash)}</td><td class="r">${formatCurrency(totals.card)}</td><td class="r">${formatCurrency(totals.pix)}</td><td class="r">${formatCurrency(totals.total)}</td></tr>
      </table>
    </body></html>`;

  const printHistory = async () => {
    try {
      await Print.printAsync({ html: buildHtml() });
    } catch (error) {
      console.error('Erro ao imprimir histórico:', error);
      alert('Erro', 'Não foi possível imprimir o histórico');
    }
  };

  const shareHistory = async () => {
    try {
      const shared = await shareHtmlAsPdf(buildHtml(), `historico-caixa-${Date.now()}`, 'Compartilhar histórico de caixa');
      if (!shared) alert('Erro', 'Compartilhamento não disponível neste dispositivo');
    } catch (error) {
      console.error('Erro ao compartilhar histórico:', error);
      alert('Erro', 'Não foi possível gerar o PDF do histórico');
    }
  };

  const applyPreset = (days: number) => {
    setFrom(formatDateBR(daysAgo(days)));
    setTo(formatDateBR(new Date()));
  };

  return (
    <View>
      <View style={styles.filters}>
        <View style={styles.presetRow}>
          {PRESETS.map((p) => (
            <TouchableOpacity key={p.label} style={styles.preset} onPress={() => applyPreset(p.days)} accessibilityRole="button">
              <Text style={styles.presetText}>{p.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.dateRow}>
          <View style={styles.dateField}>
            <Text style={styles.label}>De</Text>
            <TextInput
              value={from}
              onChangeText={(t) => setFrom(maskDate(t))}
              keyboardType="numeric"
              placeholder="dd/mm/aaaa"
              placeholderTextColor="#6B7280"
              maxLength={10}
              style={styles.input}
            />
          </View>
          <View style={styles.dateField}>
            <Text style={styles.label}>Até</Text>
            <TextInput
              value={to}
              onChangeText={(t) => setTo(maskDate(t))}
              keyboardType="numeric"
              placeholder="dd/mm/aaaa"
              placeholderTextColor="#6B7280"
              maxLength={10}
              style={styles.input}
            />
          </View>
        </View>
        {invalidRange && (
          <Text style={styles.error}>Informe um período válido (a data inicial não pode ser maior que a final).</Text>
        )}

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {[{ registration: null, name: 'Todos' }, ...operators].map((o) => {
            const active = registration === o.registration;
            return (
              <TouchableOpacity
                key={o.registration ?? 'all'}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setRegistration(o.registration)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{o.name}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>{items.length} fechamento(s) no período</Text>
        <Text style={styles.totalValue}>{formatCurrency(totals.total)}</Text>
        <Text style={styles.totalSub}>
          Dinheiro {formatCurrency(totals.cash)} · Cartão {formatCurrency(totals.card)} · Pix {formatCurrency(totals.pix)}
        </Text>
      </View>

      <View style={styles.exportRow}>
        <TouchableOpacity
          style={[styles.exportButton, items.length === 0 && styles.exportOff]}
          onPress={printHistory}
          disabled={items.length === 0}
          accessibilityRole="button"
        >
          <Ionicons name="print-outline" size={20} color="#1D4ED8" />
          <Text style={styles.exportText}>Imprimir</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.exportButton, items.length === 0 && styles.exportOff]}
          onPress={shareHistory}
          disabled={items.length === 0}
          accessibilityRole="button"
        >
          <Ionicons name="share-outline" size={20} color="#1D4ED8" />
          <Text style={styles.exportText}>Compartilhar PDF</Text>
        </TouchableOpacity>
      </View>

      {items.length === 0 && !invalidRange && (
        <Text style={styles.empty}>Nenhum fechamento encontrado neste período.</Text>
      )}

      {items.map((c) => (
        <View key={c.id} style={styles.card}>
          <View style={styles.cardTop}>
            <Text style={styles.name} numberOfLines={1}>
              {c.operator_name}
            </Text>
            <Text style={styles.amount}>{formatCurrency(c.total)}</Text>
          </View>
          <Text style={styles.meta}>
            Mat: {c.operator_registration} · fechado em {stamp(c.closed_at)}
          </Text>
          <Text style={styles.meta}>Período: {stamp(c.period_start)} → {stamp(c.closed_at)}</Text>
          <Text style={styles.methods}>
            Dinheiro {formatCurrency(c.cash_total)} · Cartão {formatCurrency(c.card_total)} · Pix{' '}
            {formatCurrency(c.pix_total)} · {c.vehicles} veículo(s)
          </Text>
          {!!c.forced_by && <Text style={styles.forced}>Fechado por {c.forced_by}</Text>}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  filters: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    gap: 12,
  },
  presetRow: { flexDirection: 'row', gap: 8 },
  preset: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetText: { fontSize: 13, fontWeight: '600', color: '#374151' },
  dateRow: { flexDirection: 'row', gap: 10 },
  dateField: { flex: 1 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 4 },
  input: {
    height: 46,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 16,
    color: '#1F2937',
    backgroundColor: '#F9FAFB',
  },
  error: { fontSize: 13, color: '#B91C1C' },
  chips: { gap: 8 },
  chip: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: { backgroundColor: '#1D4ED8' },
  chipText: { fontSize: 13, fontWeight: '600', color: '#374151' },
  chipTextActive: { color: '#FFFFFF' },
  totalCard: {
    backgroundColor: '#1E3A5F',
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    marginBottom: 14,
  },
  totalLabel: { fontSize: 14, color: '#BFDBFE' },
  totalValue: { fontSize: 32, fontWeight: '700', color: '#FFFFFF', marginVertical: 4 },
  totalSub: { fontSize: 13, color: '#BFDBFE', textAlign: 'center' },
  exportRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  exportButton: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1D4ED8',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  exportOff: { opacity: 0.4 },
  exportText: { fontSize: 14, fontWeight: '600', color: '#1D4ED8' },
  empty: { fontSize: 14, color: '#4B5563', textAlign: 'center', marginVertical: 20 },
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  name: { flex: 1, fontSize: 16, fontWeight: '600', color: '#1F2937' },
  amount: { fontSize: 17, fontWeight: '700', color: '#047857' },
  meta: { fontSize: 12, color: '#4B5563', marginTop: 4 },
  methods: { fontSize: 13, color: '#1F2937', marginTop: 8 },
  forced: { fontSize: 12, fontWeight: '600', color: '#92400E', marginTop: 6 },
});
