import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAlert } from '@/contexts/AlertContext';
import OperatorHeader from '@/components/OperatorHeader';
import { useUser } from '@/contexts/UserContext';
import { closeEntry, Entry, getConfig, getEntriesWithoutExit, PaymentMethod } from '@/database/database';
import { formatClock, formatCurrency, formatDateBR, formatDurationMinutes } from '@/lib/format';
import { calculateFee } from '@/lib/pricing';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { router } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { FlatList, Modal, StyleSheet, Text, TouchableOpacity, View, ScrollView } from 'react-native';
import VehicleDetailsModal from '../../components/VehicleDetailsModal';

const PAYMENT_METHODS: PaymentMethod[] = ['cash', 'card', 'pix'];
const VEHICLE_LABELS = { car: 'Carro', moto: 'Moto', truck: 'Caminhão' } as const;

const elapsedMinutes = (entry: Entry) =>
  Math.max(0, Math.floor((Date.now() - new Date(entry.entry_at).getTime()) / 60000));

export default function HistoryScreen() {
  const { alert } = useAlert();
  const insets = useSafeAreaInsets();
  const { user, setUser } = useUser();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [selectedEntry, setSelectedEntry] = useState<Entry | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [paymentData, setPaymentData] = useState<{
    item: Entry | null;
    amount: number;
    description: string;
    exitAt: Date;
    totalMinutes: number;
    method: PaymentMethod;
  }>({ item: null, amount: 0, description: '', exitAt: new Date(), totalMinutes: 0, method: 'cash' });

  const loadEntries = useCallback(() => {
    try {
      setEntries(getEntriesWithoutExit());
    } catch (error) {
      console.error('Erro ao carregar histórico:', error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadEntries();
    }, [loadEntries])
  );

  const formatDate = (isoString: string) => formatDateBR(new Date(isoString));

  const formatTime = (timeString: string) => {
    return timeString.substring(0, 5); // Remove segundos
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'cash':
        return 'cash';
      case 'card':
        return 'credit-card';
      case 'pix':
        return 'qrcode';
      default:
        return 'help-circle';
    }
  };

  const getPaymentMethodLabel = (method: string) => {
    switch (method) {
      case 'cash':
        return 'Dinheiro';
      case 'card':
        return 'Cartão';
      case 'pix':
        return 'Pix';
      default:
        return method;
    }
  };

  const handleFinishPayment = (item: Entry) => {
    try {
      const config = getConfig();
      if (!config) {
        alert('Erro', 'Configurações de preço não encontradas');
        return;
      }
      const exitAt = new Date();
      const { amount, description, totalMinutes } = calculateFee(
        new Date(item.entry_at),
        exitAt,
        item.vehicle_type,
        config
      );

      setPaymentData({ item, amount, description, exitAt, totalMinutes, method: item.payment_method });
      setPaymentModalVisible(true);
    } catch (error) {
      console.error('Erro ao calcular pagamento:', error);
      alert('Erro', 'Não foi possível calcular o valor do pagamento');
    }
  };

  const confirmPayment = () => {
    const { item, amount, exitAt, method } = paymentData;
    if (!item) return;

    try {
      closeEntry(item.id, exitAt, amount, method, user?.registration ?? '');
      loadEntries();
      setPaymentModalVisible(false);
      setModalVisible(false);

      const dateTime = `${formatDateBR(exitAt)} às ${formatClock(exitAt)}`;
      const stamp = `${formatDateBR(exitAt).split('/').reverse().join('')}${formatClock(exitAt).replace(':', '')}`;
      const transactionId = `TRX-${String(item.id).padStart(5, '0')}-${stamp}`;

      router.push({
        pathname: '/payment-confirmation',
        params: {
          amount: formatCurrency(amount),
          paymentMethod: method,
          plate: item.plate,
          dateTime,
          transactionId,
        },
      });
    } catch (error) {
      console.error('Erro ao finalizar pagamento:', error);
      alert('Erro', 'Não foi possível finalizar o pagamento');
    }
  };

  return (
    <View style={styles.container}>
      <OperatorHeader title="Veículos Pendentes">
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{entries.length}</Text>
        </View>
      </OperatorHeader>

      <View style={styles.content}>
        <FlatList
          data={entries}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.card}
              onPress={() => {
                console.log('Card clicado:', item.plate);
                setSelectedEntry(item);
                setModalVisible(true);
              }}
              activeOpacity={0.7}
            >
              <View style={styles.cardHeader}>
                <View style={styles.iconContainer}>
                  <Ionicons name="car-sport" size={24} color="#1D4ED8" />
                </View>
                <View style={styles.cardContent}>
                  <View style={styles.plateRow}>
                    <Text style={styles.plateText}>{item.plate}</Text>
                    <View style={styles.pendingBadge}>
                      <View style={styles.pendingDot} />
                      <Text style={styles.pendingText}>Aguardando</Text>
                    </View>
                  </View>
                  <View style={styles.detailsRow}>
                    <View style={styles.timeContainer}>
                      <Ionicons name="time-outline" size={16} color="#6B7280" />
                      <Text style={styles.timeText}>
                        Entrada: {formatTime(item.entry_time)} · {VEHICLE_LABELS[item.vehicle_type]}
                      </Text>
                    </View>
                    <Text style={styles.dateText}>{formatDate(item.entry_at)}</Text>
                  </View>
                  <View style={styles.paymentRow}>
                    <View style={styles.paymentContainer}>
                      <Ionicons name="hourglass-outline" size={16} color="#6B7280" />
                      <Text style={styles.paymentText}>
                        Permanência: {formatDurationMinutes(elapsedMinutes(item))}
                      </Text>
                    </View>
                    <TouchableOpacity 
                      style={styles.finishButton}
                      onPress={(e) => {
                        e.stopPropagation();
                        handleFinishPayment(item);
                      }}
                    >
                      <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />
                      <Text style={styles.finishButtonText}>Finalizar</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="checkmark-circle" size={64} color="#10B981" />
              <Text style={styles.emptyText}>Nenhum veículo pendente</Text>
              <Text style={styles.emptySubtext}>Todos os veículos foram finalizados</Text>
            </View>
          }
        />
      </View>

      <VehicleDetailsModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        entry={selectedEntry}
        onFinishPayment={handleFinishPayment}
      />

      {/* Modal de Pagamento Personalizado */}
      <Modal
        visible={paymentModalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setPaymentModalVisible(false)}
      >
        <View
          style={[
            styles.paymentModalOverlay,
            { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 },
          ]}
        >
          <View style={styles.paymentModalContainer}>
            <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
            {/* Header do Modal */}
            <View style={styles.paymentModalHeader}>
              <View style={styles.paymentModalIconContainer}>
                <Ionicons name="card" size={32} color="#1D4ED8" />
              </View>
              <Text style={styles.paymentModalTitle}>Finalizar Pagamento</Text>
            </View>

            {/* Informações do Veículo */}
            {paymentData.item && (
              <View style={styles.paymentModalContent}>
                <View style={styles.vehicleInfoBox}>
                  <Ionicons name="car-sport" size={24} color="#1E3A5F" />
                  <Text style={styles.vehiclePlate}>{paymentData.item.plate}</Text>
                </View>

                <View style={styles.paymentInfoGrid}>
                  <View style={styles.paymentInfoItem}>
                    <Ionicons name="log-in-outline" size={20} color="#10B981" />
                    <Text style={styles.paymentInfoLabel}>Entrada</Text>
                    <Text style={styles.paymentInfoValue}>{formatTime(paymentData.item.entry_time)}</Text>
                  </View>
                  <View style={styles.paymentInfoItem}>
                    <Ionicons name="log-out-outline" size={20} color="#EF4444" />
                    <Text style={styles.paymentInfoLabel}>Saída</Text>
                    <Text style={styles.paymentInfoValue}>{formatClock(paymentData.exitAt)}</Text>
                  </View>
                  <View style={styles.paymentInfoItem}>
                    <Ionicons name="time-outline" size={20} color="#F59E0B" />
                    <Text style={styles.paymentInfoLabel}>Tempo</Text>
                    <Text style={styles.paymentInfoValue}>{formatDurationMinutes(paymentData.totalMinutes)}</Text>
                  </View>
                  <View style={styles.paymentInfoItem}>
                    <MaterialCommunityIcons name={getPaymentMethodIcon(paymentData.method)} size={20} color="#8B5CF6" />
                    <Text style={styles.paymentInfoLabel}>Pagamento</Text>
                    <Text style={styles.paymentInfoValue}>{getPaymentMethodLabel(paymentData.method)}</Text>
                  </View>
                </View>

                <View style={styles.methodRow}>
                  {PAYMENT_METHODS.map((m) => (
                    <TouchableOpacity
                      key={m}
                      style={[styles.methodChip, paymentData.method === m && styles.methodChipActive]}
                      onPress={() => setPaymentData((d) => ({ ...d, method: m }))}
                    >
                      <MaterialCommunityIcons
                        name={getPaymentMethodIcon(m)}
                        size={18}
                        color={paymentData.method === m ? '#1D4ED8' : '#6B7280'}
                      />
                      <Text style={[styles.methodChipText, paymentData.method === m && styles.methodChipTextActive]}>
                        {getPaymentMethodLabel(m)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={styles.calculationBox}>
                  <Text style={styles.calculationLabel}>{paymentData.description}</Text>
                </View>

                <View style={styles.totalBox}>
                  <Text style={styles.totalLabel}>Total a Pagar</Text>
                  <Text style={styles.totalValue}>{formatCurrency(paymentData.amount)}</Text>
                </View>
              </View>
            )}

            {/* Botões */}
            <View style={styles.paymentModalActions}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => setPaymentModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.confirmButton}
                onPress={confirmPayment}
              >
                <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
                <Text style={styles.confirmButtonText}>Confirmar</Text>
              </TouchableOpacity>
            </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
  badge: {
    backgroundColor: '#B45309',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  logoutButton: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 120,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardContent: {
    flex: 1,
  },
  plateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  plateText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    letterSpacing: 1,
  },
  pendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pendingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F59E0B',
    marginRight: 4,
  },
  pendingText: {
    fontSize: 11,
    color: '#92400E',
    fontWeight: '600',
  },
  dateText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 6,
  },
  amountText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#047857',
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  paymentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  paymentText: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 4,
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#047857',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 8,
  },
  finishButton: {
    backgroundColor: '#047857',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  finishButtonText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  // Payment Modal Styles
  paymentModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  paymentModalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    width: '100%',
    maxWidth: 360,
    maxHeight: '100%',
    overflow: 'hidden',
  },
  paymentModalHeader: {
    backgroundColor: '#EFF6FF',
    padding: 24,
    alignItems: 'center',
  },
  paymentModalIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#1D4ED8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  paymentModalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E3A5F',
  },
  paymentModalContent: {
    padding: 20,
  },
  vehicleInfoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#F0F7FA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  vehiclePlate: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E3A5F',
    letterSpacing: 2,
  },
  paymentInfoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  paymentInfoItem: {
    width: '47%',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  paymentInfoLabel: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 4,
  },
  paymentInfoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 2,
  },
  methodRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  methodChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  methodChipActive: {
    borderColor: '#1D4ED8',
    backgroundColor: '#EFF6FF',
  },
  methodChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  methodChipTextActive: {
    color: '#1D4ED8',
  },
  calculationBox: {
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  calculationLabel: {
    fontSize: 13,
    color: '#92400E',
    fontWeight: '500',
  },
  totalBox: {
    backgroundColor: '#047857',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 4,
  },
  totalValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  paymentModalActions: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  confirmButton: {
    flex: 1,
    backgroundColor: '#1D4ED8',
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
