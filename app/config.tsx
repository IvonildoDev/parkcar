import { useAlert } from '@/contexts/AlertContext';
import AdminOnly from '@/components/AdminOnly';
import OperatorHeader from '@/components/OperatorHeader';
import { useUser } from '@/contexts/UserContext';
import { exportDatabaseFile, getConfig, RECOVERY_KEY, setSetting, updateConfig } from '@/database/database';
import { generateRecoveryCode, hashPassword, normalizeRecoveryCode } from '@/lib/auth';
import { formatCurrency } from '@/lib/format';
import { Ionicons } from '@expo/vector-icons';
import * as Sharing from 'expo-sharing';
import { useFocusEffect } from 'expo-router';
import { router } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

function ConfigScreen() {
  const { alert } = useAlert();
  const { user, setUser } = useUser();
  const [pricingMode, setPricingMode] = useState<'hour' | 'period'>('hour');
  
  // Preços por hora
  const [carHourPrice, setCarHourPrice] = useState('5,00');
  const [motoHourPrice, setMotoHourPrice] = useState('3,00');
  const [truckHourPrice, setTruckHourPrice] = useState('10,00');
  
  // Preços por período
  const [carPeriodPrice, setCarPeriodPrice] = useState('15,00');
  const [motoPeriodPrice, setMotoPeriodPrice] = useState('10,00');
  const [truckPeriodPrice, setTruckPeriodPrice] = useState('25,00');

  // Pátio e período
  const [totalSpots, setTotalSpots] = useState('100');
  const [periodHours, setPeriodHours] = useState('6');
  const [extraHourPrice, setExtraHourPrice] = useState('1,00');

  const loadConfig = useCallback(() => {
    try {
      const config = getConfig();
      if (config) {
        setPricingMode(config.pricing_mode as 'hour' | 'period');
        setCarHourPrice(config.car_hour_price.toFixed(2).replace('.', ','));
        setMotoHourPrice(config.moto_hour_price.toFixed(2).replace('.', ','));
        setTruckHourPrice(config.truck_hour_price.toFixed(2).replace('.', ','));
        setCarPeriodPrice(config.car_period_price.toFixed(2).replace('.', ','));
        setMotoPeriodPrice(config.moto_period_price.toFixed(2).replace('.', ','));
        setTruckPeriodPrice(config.truck_period_price.toFixed(2).replace('.', ','));
        setTotalSpots(String(config.total_spots));
        setPeriodHours(String(config.period_hours));
        setExtraHourPrice(config.extra_hour_price.toFixed(2).replace('.', ','));
      }
    } catch (error) {
      console.error('Erro ao carregar configurações:', error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadConfig();
    }, [loadConfig])
  );

  const regenerateRecoveryCode = () => {
    alert(
      'Gerar novo código de emergência?',
      'O código atual deixará de funcionar. O novo código aparece uma única vez; guarde-o em local seguro.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Gerar novo código',
          onPress: async () => {
            try {
              const code = generateRecoveryCode();
              setSetting(RECOVERY_KEY, await hashPassword(normalizeRecoveryCode(code)));
              router.push({ pathname: '/recovery-code', params: { code, next: 'back' } });
            } catch (error) {
              console.error('Erro ao gerar código de emergência:', error);
              alert('Erro', 'Não foi possível gerar o código de emergência');
            }
          },
        },
      ],
      'warning'
    );
  };

  const exportDatabase = async () => {
    try {
      const uri = exportDatabaseFile();
      if (!(await Sharing.isAvailableAsync())) {
        alert('Erro', 'Compartilhamento não disponível neste dispositivo');
        return;
      }
      await Sharing.shareAsync(uri, {
        mimeType: 'application/octet-stream',
        dialogTitle: 'Exportar banco de dados',
      });
    } catch (error) {
      console.error('Erro ao exportar banco:', error);
      alert('Erro', 'Não foi possível exportar o banco de dados');
    }
  };

  const saveConfig = () => {
    try {
      const parsePrice = (price: string) => parseFloat(price.replace(',', '.'));
      const spots = parseInt(totalSpots, 10);
      const hours = parseInt(periodHours, 10);
      const prices = [
        carHourPrice, motoHourPrice, truckHourPrice,
        carPeriodPrice, motoPeriodPrice, truckPeriodPrice, extraHourPrice,
      ].map(parsePrice);

      if (prices.some((p) => isNaN(p) || p < 0)) {
        alert('Valores inválidos', 'Preencha todos os preços com valores válidos.');
        return;
      }
      if (!(spots > 0) || !(hours > 0)) {
        alert('Valores inválidos', 'Número de vagas e horas do período devem ser maiores que zero.');
        return;
      }

      updateConfig({
        pricing_mode: pricingMode,
        car_hour_price: prices[0],
        moto_hour_price: prices[1],
        truck_hour_price: prices[2],
        car_period_price: prices[3],
        moto_period_price: prices[4],
        truck_period_price: prices[5],
        extra_hour_price: prices[6],
        total_spots: spots,
        period_hours: hours,
      });

      alert('Sucesso', 'Configurações salvas com sucesso!');
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
      alert('Erro', 'Não foi possível salvar as configurações');
    }
  };

  const formatPrice = (text: string) => {
    const numbers = text.replace(/\D/g, '');
    if (numbers.length === 0) return '';
    const value = parseInt(numbers) / 100;
    return value.toFixed(2).replace('.', ',');
  };

  return (
    <View style={styles.container}>
      <OperatorHeader title="Configurações" />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Pricing Mode Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tipo de Cobrança</Text>
          <View style={styles.card}>
            <TouchableOpacity
              style={[styles.modeOption, pricingMode === 'hour' && styles.modeOptionActive]}
              onPress={() => setPricingMode('hour')}
            >
              <View style={styles.modeIconContainer}>
                <Ionicons 
                  name="time-outline" 
                  size={24} 
                  color={pricingMode === 'hour' ? '#1D4ED8' : '#6B7280'} 
                />
              </View>
              <View style={styles.modeContent}>
                <Text style={[styles.modeTitle, pricingMode === 'hour' && styles.modeTitleActive]}>
                  Por Hora
                </Text>
                <Text style={styles.modeDescription}>
                  Cobrança baseada no tempo de permanência
                </Text>
              </View>
              {pricingMode === 'hour' && (
                <Ionicons name="checkmark-circle" size={24} color="#1D4ED8" />
              )}
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={[styles.modeOption, pricingMode === 'period' && styles.modeOptionActive]}
              onPress={() => setPricingMode('period')}
            >
              <View style={styles.modeIconContainer}>
                <Ionicons 
                  name="calendar-outline" 
                  size={24} 
                  color={pricingMode === 'period' ? '#1D4ED8' : '#6B7280'} 
                />
              </View>
              <View style={styles.modeContent}>
                <Text style={[styles.modeTitle, pricingMode === 'period' && styles.modeTitleActive]}>
                  Por Período
                </Text>
                <Text style={styles.modeDescription}>
                  {periodHours || '0'} horas + {formatCurrency(parseFloat(extraHourPrice.replace(',', '.')) || 0)} por hora adicional
                </Text>
              </View>
              {pricingMode === 'period' && (
                <Ionicons name="checkmark-circle" size={24} color="#1D4ED8" />
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Pricing by Hour */}
        {pricingMode === 'hour' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Valores por Hora</Text>
            <View style={styles.card}>
              <View style={styles.priceItem}>
                <View style={styles.vehicleInfo}>
                  <Ionicons name="car-sport" size={24} color="#1D4ED8" />
                  <Text style={styles.vehicleLabel}>Carro</Text>
                </View>
                <View style={styles.priceInputContainer}>
                  <Text style={styles.currencySymbol}>R$</Text>
                  <TextInput
                    value={carHourPrice}
                    onChangeText={(text) => setCarHourPrice(formatPrice(text))}
                    keyboardType="numeric"
                    placeholder="0,00"
                    placeholderTextColor="#9CA3AF"
                    style={styles.priceInput}
                  />
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.priceItem}>
                <View style={styles.vehicleInfo}>
                  <Ionicons name="bicycle" size={24} color="#10B981" />
                  <Text style={styles.vehicleLabel}>Moto</Text>
                </View>
                <View style={styles.priceInputContainer}>
                  <Text style={styles.currencySymbol}>R$</Text>
                  <TextInput
                    value={motoHourPrice}
                    onChangeText={(text) => setMotoHourPrice(formatPrice(text))}
                    keyboardType="numeric"
                    placeholder="0,00"
                    placeholderTextColor="#9CA3AF"
                    style={styles.priceInput}
                  />
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.priceItem}>
                <View style={styles.vehicleInfo}>
                  <Ionicons name="bus" size={24} color="#EF4444" />
                  <Text style={styles.vehicleLabel}>Caminhão</Text>
                </View>
                <View style={styles.priceInputContainer}>
                  <Text style={styles.currencySymbol}>R$</Text>
                  <TextInput
                    value={truckHourPrice}
                    onChangeText={(text) => setTruckHourPrice(formatPrice(text))}
                    keyboardType="numeric"
                    placeholder="0,00"
                    placeholderTextColor="#9CA3AF"
                    style={styles.priceInput}
                  />
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Pricing by Period */}
        {pricingMode === 'period' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Valores por Período ({periodHours || '0'} horas)</Text>
            <View style={styles.infoCard}>
              <Ionicons name="information-circle" size={20} color="#1D4ED8" />
              <Text style={styles.infoText}>
                Valor válido até {periodHours || '0'} horas. Após, adiciona {formatCurrency(parseFloat(extraHourPrice.replace(',', '.')) || 0)} por hora extra.
              </Text>
            </View>
            <View style={styles.card}>
              <View style={styles.priceItem}>
                <View style={styles.vehicleInfo}>
                  <Ionicons name="car-sport" size={24} color="#1D4ED8" />
                  <Text style={styles.vehicleLabel}>Carro</Text>
                </View>
                <View style={styles.priceInputContainer}>
                  <Text style={styles.currencySymbol}>R$</Text>
                  <TextInput
                    value={carPeriodPrice}
                    onChangeText={(text) => setCarPeriodPrice(formatPrice(text))}
                    keyboardType="numeric"
                    placeholder="0,00"
                    placeholderTextColor="#9CA3AF"
                    style={styles.priceInput}
                  />
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.priceItem}>
                <View style={styles.vehicleInfo}>
                  <Ionicons name="bicycle" size={24} color="#10B981" />
                  <Text style={styles.vehicleLabel}>Moto</Text>
                </View>
                <View style={styles.priceInputContainer}>
                  <Text style={styles.currencySymbol}>R$</Text>
                  <TextInput
                    value={motoPeriodPrice}
                    onChangeText={(text) => setMotoPeriodPrice(formatPrice(text))}
                    keyboardType="numeric"
                    placeholder="0,00"
                    placeholderTextColor="#9CA3AF"
                    style={styles.priceInput}
                  />
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.priceItem}>
                <View style={styles.vehicleInfo}>
                  <Ionicons name="bus" size={24} color="#EF4444" />
                  <Text style={styles.vehicleLabel}>Caminhão</Text>
                </View>
                <View style={styles.priceInputContainer}>
                  <Text style={styles.currencySymbol}>R$</Text>
                  <TextInput
                    value={truckPeriodPrice}
                    onChangeText={(text) => setTruckPeriodPrice(formatPrice(text))}
                    keyboardType="numeric"
                    placeholder="0,00"
                    placeholderTextColor="#9CA3AF"
                    style={styles.priceInput}
                  />
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Pátio */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pátio</Text>
          <View style={styles.card}>
            <View style={styles.priceItem}>
              <Text style={styles.vehicleLabelPlain}>Total de vagas</Text>
              <View style={styles.priceInputContainer}>
                <TextInput
                  value={totalSpots}
                  onChangeText={(text) => setTotalSpots(text.replace(/D/g, ''))}
                  keyboardType="numeric"
                  style={styles.priceInput}
                />
              </View>
            </View>
            {pricingMode === 'period' && (
              <>
                <View style={styles.divider} />
                <View style={styles.priceItem}>
                  <Text style={styles.vehicleLabelPlain}>Horas do período</Text>
                  <View style={styles.priceInputContainer}>
                    <TextInput
                      value={periodHours}
                      onChangeText={(text) => setPeriodHours(text.replace(/D/g, ''))}
                      keyboardType="numeric"
                      style={styles.priceInput}
                    />
                  </View>
                </View>
                <View style={styles.divider} />
                <View style={styles.priceItem}>
                  <Text style={styles.vehicleLabelPlain}>Hora adicional</Text>
                  <View style={styles.priceInputContainer}>
                    <Text style={styles.currencySymbol}>R$</Text>
                    <TextInput
                      value={extraHourPrice}
                      onChangeText={(text) => setExtraHourPrice(formatPrice(text))}
                      keyboardType="numeric"
                      placeholder="0,00"
                      placeholderTextColor="#9CA3AF"
                      style={styles.priceInput}
                    />
                  </View>
                </View>
              </>
            )}
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity style={styles.saveButton} onPress={saveConfig}>
          <Ionicons name="save-outline" size={20} color="#FFFFFF" />
          <Text style={styles.saveButtonText}>Salvar Configurações</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.exportButton} onPress={regenerateRecoveryCode} accessibilityRole="button">
          <Ionicons name="key-outline" size={20} color="#1D4ED8" />
          <Text style={styles.exportButtonText}>Gerar código de emergência</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.exportButton} onPress={exportDatabase} accessibilityRole="button">
          <Ionicons name="download-outline" size={20} color="#1D4ED8" />
          <Text style={styles.exportButtonText}>Exportar banco de dados (.db)</Text>
        </TouchableOpacity>

        <View style={styles.bottomSpace} />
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
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  modeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  modeOptionActive: {
    backgroundColor: '#EFF6FF',
    marginHorizontal: -20,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  modeIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  modeContent: {
    flex: 1,
  },
  modeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  modeTitleActive: {
    color: '#1D4ED8',
  },
  modeDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 16,
  },
  priceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  vehicleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  vehicleLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginLeft: 12,
  },
  vehicleLabelPlain: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  priceInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
  },
  currencySymbol: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
    marginRight: 4,
  },
  priceInput: {
    width: 80,
    height: 40,
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    paddingVertical: 8,
    paddingHorizontal: 4,
    backgroundColor: 'transparent',
  },
  infoCard: {
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  infoText: {
    fontSize: 13,
    color: '#1E40AF',
    marginLeft: 8,
    flex: 1,
  },
  saveButton: {
    backgroundColor: '#1D4ED8',
    borderRadius: 12,
    paddingVertical: 16,
    marginHorizontal: 16,
    marginTop: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1D4ED8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  exportButton: {
    marginHorizontal: 16,
    marginTop: 12,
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
  exportButtonText: { color: '#1D4ED8', fontSize: 15, fontWeight: '600' },
  bottomSpace: {
    height: 120,
  },
});

export default function GuardedConfig() {
  return (
    <AdminOnly>
      <ConfigScreen />
    </AdminOnly>
  );
}
