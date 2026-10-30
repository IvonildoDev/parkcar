import { useAlert } from '@/contexts/AlertContext';
import OperatorHeader from '@/components/OperatorHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useUser } from '@/contexts/UserContext';
import { Config, getConfig, hasPendingPlate, insertEntry } from '@/database/database';
import { formatClock, formatCurrency, isValidPlate } from '@/lib/format';
import { getUnitPrice, VehicleType } from '@/lib/pricing';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { router } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function RegisterScreen() {
  const { alert } = useAlert();
  const [plate, setPlate] = useState('');
  const [now, setNow] = useState(new Date());
  const [vehicleType, setVehicleType] = useState<VehicleType>('car');
  const [config, setConfig] = useState<Config | null>(null);
  const { user, setUser } = useUser();

  useFocusEffect(
    useCallback(() => {
      try {
        setConfig(getConfig());
      } catch (error) {
        console.error('Erro ao carregar configurações:', error);
      }
      setNow(new Date());
    }, [])
  );

  const estimatedValue = config
    ? formatCurrency(getUnitPrice(config, vehicleType)).replace('R$ ', '')
    : '0,00';

  const handleVehicleTypeChange = (type: VehicleType) => {
    setVehicleType(type);
  };

  const handleConfirm = () => {
    if (!plate.trim()) {
      alert('Erro', 'Por favor, informe a placa do veículo');
      return;
    }

    if (!isValidPlate(plate)) {
      alert('Placa inválida', 'Use o formato AAA-1234 ou AAA-1A23');
      return;
    }

    if (!user) {
      alert('Erro', 'Usuário não identificado');
      return;
    }

    try {
      if (hasPendingPlate(plate)) {
        alert('Veículo já registrado', 'Esta placa já está no pátio e ainda não foi finalizada.');
        return;
      }
      insertEntry(plate, vehicleType, user.name, user.registration);
      alert('Sucesso', 'Entrada registrada com sucesso!');
      setPlate('');
      setNow(new Date());
    } catch (error) {
      console.error('Erro ao registrar entrada:', error);
      alert('Erro', 'Não foi possível registrar a entrada');
    }
  };

  const formatPlate = (text: string) => {
    // Remove caracteres não alfanuméricos
    let formatted = text.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    
    // Adiciona o hífen no formato AAA-0A00
    if (formatted.length > 3) {
      formatted = formatted.slice(0, 3) + '-' + formatted.slice(3, 7);
    }
    
    return formatted;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <OperatorHeader title="Registrar Entrada" />

      <KeyboardAvoidingView 
        style={styles.content}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Card style={styles.formCard}>
            <Input
              label="Placa do Veículo"
              placeholder="AAA-0A00"
              value={plate}
              onChangeText={(text) => setPlate(formatPlate(text))}
              autoCapitalize="characters"
              maxLength={8}
              style={{ fontSize: 24, fontWeight: '700', letterSpacing: 2 }}
            />

            <View style={styles.entryTimeRow}>
              <Ionicons name="time-outline" size={20} color="#6B7280" />
              <Text style={styles.entryTimeText}>
                Entrada registrada ao confirmar (agora: {formatClock(now)})
              </Text>
            </View>
          </Card>

          {/* Vehicle Type Section */}
          <View style={styles.vehicleSection}>
            <Text style={styles.sectionTitle}>Tipo de Veículo</Text>
            <View style={styles.vehicleOptions}>
              <TouchableOpacity
                style={[
                  styles.vehicleOption,
                  vehicleType === 'car' && styles.vehicleOptionActive,
                ]}
                onPress={() => handleVehicleTypeChange('car')}
                activeOpacity={0.7}
              >
                <View style={[
                  styles.vehicleIconContainer,
                  vehicleType === 'car' && styles.vehicleIconContainerActive,
                ]}>
                  <Ionicons 
                    name="car-sport" 
                    size={28} 
                    color={vehicleType === 'car' ? '#1D4ED8' : '#6B7280'} 
                  />
                </View>
                <Text style={[
                  styles.vehicleLabel,
                  vehicleType === 'car' && styles.vehicleLabelActive,
                ]}>Carro</Text>
                {vehicleType === 'car' && (
                  <Ionicons name="checkmark-circle" size={20} color="#1D4ED8" style={styles.checkIcon} />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.vehicleOption,
                  vehicleType === 'moto' && styles.vehicleOptionActive,
                ]}
                onPress={() => handleVehicleTypeChange('moto')}
                activeOpacity={0.7}
              >
                <View style={[
                  styles.vehicleIconContainer,
                  vehicleType === 'moto' && styles.vehicleIconContainerActive,
                ]}>
                  <Ionicons 
                    name="bicycle" 
                    size={28} 
                    color={vehicleType === 'moto' ? '#10B981' : '#6B7280'} 
                  />
                </View>
                <Text style={[
                  styles.vehicleLabel,
                  vehicleType === 'moto' && styles.vehicleLabelActive,
                ]}>Moto</Text>
                {vehicleType === 'moto' && (
                  <Ionicons name="checkmark-circle" size={20} color="#10B981" style={styles.checkIcon} />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.vehicleOption,
                  vehicleType === 'truck' && styles.vehicleOptionActive,
                ]}
                onPress={() => handleVehicleTypeChange('truck')}
                activeOpacity={0.7}
              >
                <View style={[
                  styles.vehicleIconContainer,
                  vehicleType === 'truck' && styles.vehicleIconContainerActive,
                ]}>
                  <Ionicons 
                    name="bus" 
                    size={28} 
                    color={vehicleType === 'truck' ? '#EF4444' : '#6B7280'} 
                  />
                </View>
                <Text style={[
                  styles.vehicleLabel,
                  vehicleType === 'truck' && styles.vehicleLabelActive,
                ]}>Caminhão</Text>
                {vehicleType === 'truck' && (
                  <Ionicons name="checkmark-circle" size={20} color="#EF4444" style={styles.checkIcon} />
                )}
              </TouchableOpacity>
            </View>

            {/* Estimated Value */}
            <View style={styles.estimatedValueCard}>
              <View style={styles.estimatedValueRow}>
                <Text style={styles.estimatedLabel}>Valor Estimado</Text>
                <Text style={styles.estimatedValue}>R$ {estimatedValue}</Text>
              </View>
              <Text style={styles.estimatedNote}>* Valor pode variar conforme tempo de permanência</Text>
            </View>
          </View>

          <Button
            title="Confirmar Entrada"
            onPress={handleConfirm}
            style={styles.confirmButton}
          />
        </ScrollView>
      </KeyboardAvoidingView>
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
  formCard: {
    margin: 16,
    marginBottom: 0,
  },
  entryTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  entryTimeText: {
    fontSize: 14,
    color: '#6B7280',
    flex: 1,
  },
  currentTimeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  currentTimeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1D4ED8',
    marginLeft: 6,
  },
  timeInputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  timeInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 56,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  timeText: {
    fontSize: 16,
    color: '#1F2937',
  },
  paymentSection: {
    padding: 16,
    paddingTop: 0,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  vehicleSection: {
    padding: 16,
  },
  vehicleOptions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  vehicleOption: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  vehicleOptionActive: {
    borderColor: '#1D4ED8',
    backgroundColor: '#EFF6FF',
  },
  vehicleIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  vehicleIconContainerActive: {
    backgroundColor: '#FFFFFF',
  },
  vehicleLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  vehicleLabelActive: {
    color: '#1D4ED8',
  },
  checkIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  estimatedValueCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  estimatedValueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  estimatedLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  estimatedValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#047857',
  },
  estimatedNote: {
    fontSize: 12,
    color: '#6B7280',
    fontStyle: 'italic',
  },
  paymentOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  paymentCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  paymentCardActive: {
    borderColor: '#1D4ED8',
    backgroundColor: '#EFF6FF',
  },
  paymentLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 8,
  },
  paymentLabelActive: {
    color: '#1D4ED8',
  },
  confirmButton: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 120,
  },
});
