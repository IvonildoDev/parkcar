import { Button } from '@/components/ui/Button';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Mostra o código de emergência uma única vez. `next` = rota seguinte ou "back". */
export default function RecoveryCodeScreen() {
  const { code, next } = useLocalSearchParams<{ code?: string; next?: string }>();
  const insets = useSafeAreaInsets();

  const shareCode = () => {
    if (!code) return;
    Share.share({ message: `Código de emergência do ParkCar: ${code}` }).catch((error) =>
      console.error('Erro ao compartilhar código:', error)
    );
  };

  const done = () => {
    if (next === 'back') {
      router.back();
    } else {
      router.replace((next || '/(tabs)') as never);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24 }]}
    >
      <View style={styles.iconCircle}>
        <Ionicons name="key" size={34} color="#B45309" />
      </View>
      <Text style={styles.title}>Código de emergência</Text>
      <Text style={styles.text}>
        Guarde este código em um local seguro. Se todos os administradores esquecerem a senha, é com ele que
        o acesso é recuperado.
      </Text>

      <View style={styles.codeBox} accessibilityLabel={`Código ${code}`}>
        <Text style={styles.code} selectable>
          {code}
        </Text>
      </View>

      <View style={styles.warning}>
        <Ionicons name="alert-circle" size={20} color="#B45309" />
        <Text style={styles.warningText}>
          Ele aparece apenas esta vez e não pode ser consultado depois. Para gerar outro, use Config. › Gerar
          código de emergência (o anterior deixa de valer).
        </Text>
      </View>

      <Button title="Compartilhar / salvar" variant="outline" onPress={shareCode} style={styles.button} />
      <Button title="Já guardei, continuar" onPress={done} style={styles.button} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  content: { paddingHorizontal: 24, alignItems: 'stretch' },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FEF3C7',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: { fontSize: 24, fontWeight: '700', color: '#1F2937', textAlign: 'center' },
  text: { fontSize: 15, lineHeight: 22, color: '#4B5563', textAlign: 'center', marginTop: 8 },
  codeBox: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#1D4ED8',
    borderRadius: 14,
    paddingVertical: 22,
    paddingHorizontal: 12,
    marginTop: 24,
    alignItems: 'center',
  },
  code: { fontSize: 24, fontWeight: '700', letterSpacing: 2, color: '#1E3A5F', fontVariant: ['tabular-nums'] },
  warning: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 12,
    padding: 14,
    marginTop: 20,
  },
  warningText: { flex: 1, fontSize: 13, lineHeight: 18, color: '#92400E' },
  button: { marginTop: 14 },
});
