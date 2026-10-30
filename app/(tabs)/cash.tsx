import OperatorHeader from '@/components/OperatorHeader';
import AllCashiers from '@/components/AllCashiers';
import ClosingHistory from '@/components/ClosingHistory';
import { useAlert } from '@/contexts/AlertContext';
import { useUser } from '@/contexts/UserContext';
import {
  getLastClosing,
  getOccupiedCount,
  getPaymentBreakdown,
  insertClosing,
  PaymentBreakdown,
} from '@/database/database';
import { formatClock, formatCurrency, formatDateBR } from '@/lib/format';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import { useFocusEffect } from 'expo-router';
import * as Sharing from 'expo-sharing';
import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Report {
  start: Date;
  end: Date;
  breakdown: PaymentBreakdown;
  inYard: number;
  closed: boolean;
}

const METHODS = [
  { key: 'cash', label: 'Dinheiro', icon: 'cash', color: '#047857', bg: '#D1FAE5' },
  { key: 'card', label: 'Cartão', icon: 'credit-card', color: '#1D4ED8', bg: '#DBEAFE' },
  { key: 'pix', label: 'Pix', icon: 'qrcode', color: '#6D28D9', bg: '#EDE9FE' },
] as const;

const startOfToday = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

const formatStamp = (date: Date) => `${formatDateBR(date)} às ${formatClock(date)}`;

export default function CashScreen() {
  const { user } = useUser();
  const { alert } = useAlert();
  const insets = useSafeAreaInsets();
  const [report, setReport] = useState<Report | null>(null);
  const [view, setView] = useState<'mine' | 'all' | 'history'>('mine');
  const isAdmin = user?.role === 'admin';

  // O período vai do último fechamento até agora (ou desde o início do dia, no primeiro fechamento)
  const loadReport = useCallback(() => {
    if (!user) return;
    try {
      const last = getLastClosing(user.registration);
      const start = last ? new Date(last.closed_at) : startOfToday();
      const end = new Date();
      // +1 ms para incluir pagamentos feitos neste instante (intervalo é aberto no fim)
      const breakdown = getPaymentBreakdown(
        start.toISOString(),
        new Date(end.getTime() + 1).toISOString(),
        user.registration
      );
      setReport({ start, end, breakdown, inYard: getOccupiedCount(), closed: false });
    } catch (error) {
      console.error('Erro ao gerar relatório de caixa:', error);
      alert('Erro', 'Não foi possível gerar o relatório do caixa');
    }
  }, [alert, user]);

  useFocusEffect(
    useCallback(() => {
      loadReport();
    }, [loadReport])
  );

  const buildHtml = (r: Report) => `
    <!DOCTYPE html><html><head><meta charset="utf-8">
    <style>
      body { font-family: Arial, sans-serif; padding: 24px; color: #1F2937; }
      h1 { font-size: 22px; margin: 0 0 4px; }
      p { margin: 2px 0; font-size: 13px; color: #4B5563; }
      table { width: 100%; border-collapse: collapse; margin-top: 18px; }
      th, td { text-align: left; padding: 10px 6px; border-bottom: 1px solid #E5E7EB; font-size: 14px; }
      td.r, th.r { text-align: right; }
      tr.total td { font-weight: bold; font-size: 16px; border-bottom: 0; }
    </style></head><body>
      <h1>ParkCar — Fechamento de Caixa</h1>
      <p>Operador: ${user?.name ?? '-'} (Mat: ${user?.registration ?? '-'})</p>
      <p>Período: ${formatStamp(r.start)} até ${formatStamp(r.end)}</p>
      <table>
        <tr><th>Forma de pagamento</th><th class="r">Veículos</th><th class="r">Total</th></tr>
        ${METHODS.map(
          (m) =>
            `<tr><td>${m.label}</td><td class="r">${r.breakdown[m.key].count}</td><td class="r">${formatCurrency(r.breakdown[m.key].total)}</td></tr>`
        ).join('')}
        <tr class="total"><td>Total</td><td class="r">${r.breakdown.count}</td><td class="r">${formatCurrency(r.breakdown.total)}</td></tr>
      </table>
    </body></html>`;

  const printReport = async () => {
    if (!report) return;
    try {
      await Print.printAsync({ html: buildHtml(report) });
    } catch (error) {
      console.error('Erro ao imprimir relatório:', error);
      alert('Erro', 'Não foi possível imprimir o relatório');
    }
  };

  const shareReport = async () => {
    if (!report) return;
    try {
      const { base64 } = await Print.printToFileAsync({ html: buildHtml(report), base64: true });
      if (!base64) throw new Error('PDF vazio');

      const file = new File(Paths.cache, `caixa-${report.end.getTime()}.pdf`);
      if (file.exists) file.delete();
      file.create();
      file.write(base64, { encoding: 'base64' });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Compartilhar relatório do caixa',
          UTI: 'com.adobe.pdf',
        });
      } else {
        alert('Erro', 'Compartilhamento não disponível neste dispositivo');
      }
    } catch (error) {
      console.error('Erro ao compartilhar relatório:', error);
      alert('Erro', 'Não foi possível gerar o PDF do relatório');
    }
  };

  const confirmClose = () => {
    if (!report || !user) return;
    alert(
      'Fechar caixa?',
      `Serão registrados ${formatCurrency(report.breakdown.total)} em ${report.breakdown.count} pagamento(s). O próximo relatório começa a partir de agora.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Fechar caixa',
          onPress: () => {
            try {
              insertClosing(report.end, report.start, user.name, user.registration, report.breakdown);
              setReport({ ...report, closed: true });
            } catch (error) {
              console.error('Erro ao fechar caixa:', error);
              alert('Erro', 'Não foi possível fechar o caixa');
            }
          },
        },
      ],
      'warning'
    );
  };

  return (
    <View style={styles.container}>
      <OperatorHeader title="Caixa" />

      <ScrollView
        style={styles.content}
        contentContainerStyle={{ padding: 16, paddingBottom: 24 + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        {isAdmin && (
          <View style={styles.segment}>
            {(['mine', 'all', 'history'] as const).map((v) => (
              <TouchableOpacity
                key={v}
                style={[styles.segmentItem, view === v && styles.segmentItemActive]}
                onPress={() => setView(v)}
                accessibilityRole="button"
                accessibilityState={{ selected: view === v }}
              >
                <Text style={[styles.segmentText, view === v && styles.segmentTextActive]}>
                  {v === 'mine' ? 'Meu caixa' : v === 'all' ? 'Operadores' : 'Histórico'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {isAdmin && view === 'all' && <AllCashiers />}
        {isAdmin && view === 'history' && <ClosingHistory />}

        {report && (view === 'mine' || !isAdmin) && (
          <>
            {report.closed && (
              <View style={styles.closedBanner}>
                <Ionicons name="checkmark-circle" size={22} color="#047857" />
                <Text style={styles.closedText}>Caixa fechado em {formatStamp(report.end)}</Text>
              </View>
            )}

            <View style={styles.periodCard}>
              <Text style={styles.periodLabel}>Período do relatório</Text>
              <Text style={styles.periodValue}>
                {formatStamp(report.start)} → {formatStamp(report.end)}
              </Text>
            </View>

            <View style={styles.totalCard}>
              <Text style={styles.totalLabel}>Total recebido</Text>
              <Text style={styles.totalValue}>{formatCurrency(report.breakdown.total)}</Text>
              <Text style={styles.totalSub}>{report.breakdown.count} veículo(s) finalizado(s)</Text>
            </View>

            <Text style={styles.sectionTitle}>Por forma de pagamento</Text>
            {METHODS.map((m) => (
              <View key={m.key} style={styles.methodRow}>
                <View style={[styles.methodIcon, { backgroundColor: m.bg }]}>
                  <MaterialCommunityIcons name={m.icon} size={24} color={m.color} />
                </View>
                <View style={styles.methodInfo}>
                  <Text style={styles.methodLabel}>{m.label}</Text>
                  <Text style={styles.methodCount}>{report.breakdown[m.key].count} pagamento(s)</Text>
                </View>
                <Text style={[styles.methodTotal, { color: m.color }]}>
                  {formatCurrency(report.breakdown[m.key].total)}
                </Text>
              </View>
            ))}

            {report.inYard > 0 && !report.closed && (
              <View style={styles.warningCard}>
                <Ionicons name="alert-circle" size={20} color="#B45309" />
                <Text style={styles.warningText}>
                  {report.inYard} veículo(s) ainda no pátio. Eles não entram neste relatório até serem finalizados.
                </Text>
              </View>
            )}

            <View style={styles.actionsRow}>
              <TouchableOpacity style={styles.secondaryButton} onPress={printReport}>
                <Ionicons name="print-outline" size={20} color="#1D4ED8" />
                <Text style={styles.secondaryText}>Imprimir</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.secondaryButton} onPress={shareReport}>
                <Ionicons name="share-outline" size={20} color="#1D4ED8" />
                <Text style={styles.secondaryText}>Compartilhar</Text>
              </TouchableOpacity>
            </View>

            {!report.closed && (
              <TouchableOpacity style={styles.primaryButton} onPress={confirmClose}>
                <Ionicons name="lock-closed-outline" size={20} color="#FFFFFF" />
                <Text style={styles.primaryText}>Fechar caixa</Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerText: { flex: 1 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#1F2937' },
  subtitle: { fontSize: 14, color: '#4B5563', marginTop: 2 },
  content: { flex: 1 },
  segment: {
    flexDirection: 'row',
    backgroundColor: '#E5E7EB',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  segmentItem: { flex: 1, minHeight: 40, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  segmentItemActive: { backgroundColor: '#FFFFFF' },
  segmentText: { fontSize: 14, fontWeight: '600', color: '#4B5563' },
  segmentTextActive: { color: '#1D4ED8' },
  closedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  closedText: { flex: 1, fontSize: 14, fontWeight: '600', color: '#065F46' },
  periodCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  periodLabel: { fontSize: 13, color: '#4B5563' },
  periodValue: { fontSize: 14, fontWeight: '600', color: '#1F2937', marginTop: 4 },
  totalCard: {
    backgroundColor: '#1E3A5F',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
  },
  totalLabel: { fontSize: 14, color: '#BFDBFE' },
  totalValue: { fontSize: 36, fontWeight: '700', color: '#FFFFFF', marginVertical: 4 },
  totalSub: { fontSize: 14, color: '#BFDBFE' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1F2937', marginBottom: 10 },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    gap: 12,
  },
  methodIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  methodInfo: { flex: 1 },
  methodLabel: { fontSize: 16, fontWeight: '600', color: '#1F2937' },
  methodCount: { fontSize: 13, color: '#4B5563', marginTop: 2 },
  methodTotal: { fontSize: 18, fontWeight: '700' },
  warningCard: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 12,
    padding: 14,
    marginTop: 6,
  },
  warningText: { flex: 1, fontSize: 13, lineHeight: 18, color: '#92400E' },
  actionsRow: { flexDirection: 'row', gap: 10, marginTop: 20 },
  secondaryButton: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1D4ED8',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryText: { fontSize: 15, fontWeight: '600', color: '#1D4ED8' },
  primaryButton: {
    height: 54,
    borderRadius: 12,
    backgroundColor: '#1D4ED8',
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryText: { fontSize: 16, fontWeight: '600', color: '#FFFFFF' },
});
