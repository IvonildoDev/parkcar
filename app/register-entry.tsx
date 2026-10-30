import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { PaymentOption } from '@/components/ui/PaymentOption';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function RegisterEntryScreen() {
  const [plate, setPlate] = useState('');
  const [entryTime, setEntryTime] = useState('10:30');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'pix'>('cash');

  const handleConfirm = () => {
    // Aqui você pode adicionar a lógica para registrar a entrada
    console.log({ plate, entryTime, paymentMethod });
    router.back();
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
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={28} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Registrar Entrada</Text>
        <View style={{ width: 28 }} />
      </View>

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
            />

            <View style={styles.timeInputContainer}>
              <Text style={styles.label}>Horário de Entrada</Text>
              <View style={styles.timeInput}>
                <Text style={styles.timeText}>{entryTime}</Text>
                <Ionicons name="time-outline" size={24} color="#6B7280" />
              </View>
            </View>
          </Card>

          <View style={styles.paymentSection}>
            <Text style={styles.sectionTitle}>Forma de Pagamento Preferencial</Text>
            <View style={styles.paymentOptions}>
              <PaymentOption
                title="Dinheiro"
                selected={paymentMethod === 'cash'}
                onPress={() => setPaymentMethod('cash')}
              />
              <PaymentOption
                title="Cartão"
                selected={paymentMethod === 'card'}
                onPress={() => setPaymentMethod('card')}
              />
              <PaymentOption
                title="PIX"
                selected={paymentMethod === 'pix'}
                onPress={() => setPaymentMethod('pix')}
              />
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
  },
  content: {
    flex: 1,
  },
  formCard: {
    margin: 16,
    marginBottom: 0,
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
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  paymentOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  confirmButton: {
    marginHorizontal: 16,
    marginTop: 24,
    marginBottom: 32,
  },
});
