import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Entry } from '@/database/database';
import { formatCurrency, formatDateBR, formatDurationMinutes } from '@/lib/format';
import React from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface VehicleDetailsModalProps {
  visible: boolean;
  onClose: () => void;
  entry: Entry | null;
  onFinishPayment: (entry: Entry) => void;
}

export default function VehicleDetailsModal({
  visible,
  onClose,
  entry,
  onFinishPayment,
}: VehicleDetailsModalProps) {
  const insets = useSafeAreaInsets();
  const formatDate = (isoString: string) => formatDateBR(new Date(isoString));

  const formatTime = (timeString: string) => {
    return timeString.substring(0, 5);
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

  const calculateDuration = () => {
    if (!entry) return '0min';
    const end = entry.exit_at ? new Date(entry.exit_at) : new Date();
    const minutes = Math.max(0, Math.floor((end.getTime() - new Date(entry.entry_at).getTime()) / 60000));
    return formatDurationMinutes(minutes);
  };

  if (!entry) return null;


  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.modalContainer, { paddingBottom: insets.bottom }]}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Detalhes do Veículo</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {/* Content */}
          <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
            {/* Plate Card */}
            <View style={styles.plateCard}>
              <Ionicons name="car-sport" size={48} color="#1D4ED8" />
              <Text style={styles.plateNumber}>{entry.plate}</Text>
              {!entry.exit_time && (
                <View style={styles.activeBadge}>
                  <View style={styles.activeDot} />
                  <Text style={styles.activeText}>Em andamento</Text>
                </View>
              )}
            </View>

            {/* Time Info */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Informações de Tempo</Text>
              <View style={styles.infoCard}>
                <View style={styles.infoRow}>
                  <View style={styles.infoIconContainer}>
                    <Ionicons name="log-in-outline" size={20} color="#10B981" />
                  </View>
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Entrada</Text>
                    <Text style={styles.infoValue}>{formatTime(entry.entry_time)}</Text>
                  </View>
                </View>

                {entry.exit_time && (
                  <View style={styles.infoRow}>
                    <View style={styles.infoIconContainer}>
                      <Ionicons name="log-out-outline" size={20} color="#EF4444" />
                    </View>
                    <View style={styles.infoContent}>
                      <Text style={styles.infoLabel}>Saída</Text>
                      <Text style={styles.infoValue}>{formatTime(entry.exit_time)}</Text>
                    </View>
                  </View>
                )}

                <View style={styles.infoRow}>
                  <View style={styles.infoIconContainer}>
                    <Ionicons name="time-outline" size={20} color="#1D4ED8" />
                  </View>
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Duração</Text>
                    <Text style={styles.infoValue}>{calculateDuration()}</Text>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <View style={styles.infoIconContainer}>
                    <Ionicons name="calendar-outline" size={20} color="#8B5CF6" />
                  </View>
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Data</Text>
                    <Text style={styles.infoValue}>{formatDate(entry.entry_at)}</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Payment Info */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Informações de Pagamento</Text>
              <View style={styles.infoCard}>
                {!!entry.exit_time && (
                  <View style={styles.infoRow}>
                    <View style={styles.infoIconContainer}>
                      <MaterialCommunityIcons 
                        name={getPaymentMethodIcon(entry.payment_method)} 
                        size={20} 
                        color="#1D4ED8" 
                      />
                    </View>
                    <View style={styles.infoContent}>
                      <Text style={styles.infoLabel}>Forma de Pagamento</Text>
                      <Text style={styles.infoValue}>{getPaymentMethodLabel(entry.payment_method)}</Text>
                    </View>
                  </View>
                )}

                <View style={styles.infoRow}>
                  <View style={styles.infoIconContainer}>
                    <Ionicons name="cash-outline" size={20} color="#10B981" />
                  </View>
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Valor</Text>
                    <Text style={[styles.infoValue, styles.amountValue]}>
                      {entry.amount === null ? 'Pendente' : formatCurrency(entry.amount)}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Attendant Info */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Atendente</Text>
              <View style={styles.infoCard}>
                <View style={styles.infoRow}>
                  <View style={styles.infoIconContainer}>
                    <Ionicons name="person-outline" size={20} color="#6B7280" />
                  </View>
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Nome</Text>
                    <Text style={styles.infoValue}>{entry.user_name}</Text>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <View style={styles.infoIconContainer}>
                    <Ionicons name="card-outline" size={20} color="#6B7280" />
                  </View>
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Matrícula</Text>
                    <Text style={styles.infoValue}>{entry.user_registration}</Text>
                  </View>
                </View>
              </View>
            </View>
          </ScrollView>

          {/* Actions */}
          {!entry.exit_time && (
            <View style={styles.actions}>
              <TouchableOpacity 
                style={styles.finishButton}
                onPress={() => {
                  onClose();
                  onFinishPayment(entry);
                }}
              >
                <Ionicons name="checkmark-circle" size={24} color="#FFFFFF" />
                <Text style={styles.finishButtonText}>Finalizar Pagamento</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '90%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  plateCard: {
    backgroundColor: '#EFF6FF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 2,
    borderColor: '#BFDBFE',
  },
  plateNumber: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#1F2937',
    letterSpacing: 4,
    marginTop: 12,
  },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginTop: 12,
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F59E0B',
    marginRight: 6,
  },
  activeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#92400E',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  infoIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  amountValue: {
    color: '#10B981',
    fontSize: 18,
  },
  actions: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  finishButton: {
    backgroundColor: '#10B981',
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  finishButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});
