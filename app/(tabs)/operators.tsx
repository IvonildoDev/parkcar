import AdminOnly from '@/components/AdminOnly';
import OperatorHeader from '@/components/OperatorHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAlert } from '@/contexts/AlertContext';
import { useUser } from '@/contexts/UserContext';
import {
  countActiveAdmins,
  createOperator,
  getOperator,
  listOperators,
  Operator,
  Role,
  setOperatorActive,
  setOperatorPassword,
} from '@/database/database';
import { hashPassword, MIN_PASSWORD_LENGTH } from '@/lib/auth';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Row = Omit<Operator, 'pin_hash' | 'photo'>;

type FormState =
  | { mode: 'create' }
  | { mode: 'reset'; registration: string; name: string }
  | null;

const ROLE_LABEL: Record<Role, string> = { admin: 'Administrador', operator: 'Operador' };

function OperatorsScreen() {
  const { user } = useUser();
  const { alert } = useAlert();
  const insets = useSafeAreaInsets();
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState<FormState>(null);
  const [name, setName] = useState('');
  const [registration, setRegistration] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('operator');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    try {
      setRows(listOperators());
    } catch (e) {
      console.error('Erro ao listar operadores:', e);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const openForm = (state: FormState) => {
    setForm(state);
    setName('');
    setRegistration('');
    setPassword('');
    setRole('operator');
    setError('');
  };

  const submit = async () => {
    if (!form) return;
    setError('');

    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`A senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`);
      return;
    }

    setSaving(true);
    try {
      const hash = await hashPassword(password);
      if (form.mode === 'create') {
        const reg = registration.trim();
        if (!name.trim() || !reg) {
          setError('Informe o nome e a matrícula.');
          return;
        }
        if (getOperator(reg)?.pin_hash) {
          setError('Já existe um acesso com esta matrícula.');
          return;
        }
        createOperator(reg, name.trim(), role, hash);
        setForm(null);
        load();
        alert('Sucesso', `${ROLE_LABEL[role]} cadastrado com sucesso!`);
      } else {
        setOperatorPassword(form.registration, hash);
        setForm(null);
        alert('Sucesso', `Senha de ${form.name} redefinida.`);
      }
    } catch (e) {
      console.error('Erro ao salvar operador:', e);
      setError('Não foi possível salvar. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = (row: Row) => {
    if (row.registration === user?.registration) {
      alert('Ação não permitida', 'Você não pode desativar o seu próprio acesso.', undefined, 'warning');
      return;
    }
    const activating = !row.active;
    if (!activating && row.role === 'admin' && countActiveAdmins() <= 1) {
      alert('Ação não permitida', 'É preciso manter pelo menos um administrador ativo.', undefined, 'warning');
      return;
    }
    alert(
      activating ? 'Reativar acesso?' : 'Desativar acesso?',
      activating
        ? `${row.name} poderá entrar no app novamente.`
        : `${row.name} não conseguirá mais entrar no app.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: activating ? 'Reativar' : 'Desativar',
          style: activating ? 'default' : 'destructive',
          onPress: () => {
            setOperatorActive(row.registration, activating);
            load();
          },
        },
      ],
      'warning'
    );
  };

  return (
    <View style={styles.container}>
      <OperatorHeader title="Equipe" />

      <ScrollView
        style={styles.content}
        contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <Button title="Novo acesso" onPress={() => openForm({ mode: 'create' })} />

        <Text style={styles.sectionTitle}>Acessos cadastrados ({rows.length})</Text>
        {rows.map((row) => (
          <View key={row.registration} style={[styles.card, !row.active && styles.cardInactive]}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {row.name
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((p) => p[0]?.toUpperCase() ?? '')
                  .join('')}
              </Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.name} numberOfLines={1}>
                {row.name}
              </Text>
              <Text style={styles.meta}>Mat: {row.registration}</Text>
              <View style={styles.badges}>
                <View style={[styles.badge, row.role === 'admin' ? styles.badgeAdmin : styles.badgeOperator]}>
                  <Text style={[styles.badgeText, row.role === 'admin' ? styles.badgeTextAdmin : styles.badgeTextOperator]}>
                    {ROLE_LABEL[row.role]}
                  </Text>
                </View>
                {!row.active && (
                  <View style={[styles.badge, styles.badgeOff]}>
                    <Text style={[styles.badgeText, styles.badgeTextOff]}>Desativado</Text>
                  </View>
                )}
              </View>
            </View>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => openForm({ mode: 'reset', registration: row.registration, name: row.name })}
              accessibilityRole="button"
              accessibilityLabel={`Redefinir senha de ${row.name}`}
            >
              <Ionicons name="key-outline" size={22} color="#1D4ED8" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => toggleActive(row)}
              accessibilityRole="button"
              accessibilityLabel={row.active ? `Desativar ${row.name}` : `Reativar ${row.name}`}
            >
              <Ionicons
                name={row.active ? 'ban-outline' : 'checkmark-circle-outline'}
                size={22}
                color={row.active ? '#B91C1C' : '#047857'}
              />
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>

      <Modal visible={!!form} transparent animationType="fade" onRequestClose={() => setForm(null)}>
        <View
          style={[styles.overlay, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 }]}
        >
          <View style={styles.modalCard}>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>
                {form?.mode === 'reset' ? `Redefinir senha de ${form.name}` : 'Novo acesso'}
              </Text>

              {form?.mode === 'create' && (
                <>
                  <Input label="Nome" value={name} onChangeText={setName} autoCapitalize="words" placeholder="Nome completo" />
                  <Input
                    label="Matrícula"
                    value={registration}
                    onChangeText={setRegistration}
                    autoCapitalize="none"
                    autoCorrect={false}
                    placeholder="Ex.: 20481"
                  />
                </>
              )}

              <Input
                label={form?.mode === 'reset' ? 'Nova senha' : 'Senha'}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                placeholder={`Mínimo ${MIN_PASSWORD_LENGTH} caracteres`}
              />

              {form?.mode === 'create' && (
                <View style={styles.roleBlock}>
                  <Text style={styles.roleLabel}>Perfil</Text>
                  <View style={styles.roleRow}>
                    {(['operator', 'admin'] as Role[]).map((r) => (
                      <TouchableOpacity
                        key={r}
                        style={[styles.roleChip, role === r && styles.roleChipActive]}
                        onPress={() => setRole(r)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: role === r }}
                      >
                        <Text style={[styles.roleChipText, role === r && styles.roleChipTextActive]}>
                          {ROLE_LABEL[r]}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <Text style={styles.roleHint}>
                    {role === 'admin'
                      ? 'Vê tudo: dashboard, configurações e equipe.'
                      : 'Acessa apenas Registrar, Pendentes e Caixa.'}
                  </Text>
                </View>
              )}

              {!!error && (
                <Text style={styles.error} accessibilityRole="alert">
                  {error}
                </Text>
              )}

              <View style={styles.modalActions}>
                <Button title="Cancelar" variant="outline" onPress={() => setForm(null)} style={styles.modalButton} />
                <Button title="Salvar" onPress={submit} loading={saving} style={styles.modalButton} />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

export default function GuardedOperators() {
  return (
    <AdminOnly>
      <OperatorsScreen />
    </AdminOnly>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  content: { flex: 1 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1F2937', marginTop: 20, marginBottom: 10 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    gap: 10,
  },
  cardInactive: { opacity: 0.65 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 16, fontWeight: '700', color: '#1D4ED8' },
  info: { flex: 1, minWidth: 0 },
  name: { fontSize: 16, fontWeight: '600', color: '#1F2937' },
  meta: { fontSize: 13, color: '#4B5563', marginTop: 2 },
  badges: { flexDirection: 'row', gap: 6, marginTop: 6, flexWrap: 'wrap' },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  badgeAdmin: { backgroundColor: '#EDE9FE' },
  badgeOperator: { backgroundColor: '#DBEAFE' },
  badgeOff: { backgroundColor: '#FEE2E2' },
  badgeText: { fontSize: 12, fontWeight: '600' },
  badgeTextAdmin: { color: '#5B21B6' },
  badgeTextOperator: { color: '#1E40AF' },
  badgeTextOff: { color: '#991B1B' },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.55)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    maxHeight: '100%',
  },
  modalTitle: { fontSize: 20, fontWeight: '700', color: '#1F2937', marginBottom: 16 },
  roleBlock: { marginBottom: 12 },
  roleLabel: { fontSize: 16, fontWeight: '600', color: '#1F2937', marginBottom: 8 },
  roleRow: { flexDirection: 'row', gap: 8 },
  roleChip: {
    flex: 1,
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleChipActive: { borderColor: '#1D4ED8', backgroundColor: '#EFF6FF' },
  roleChipText: { fontSize: 14, fontWeight: '600', color: '#4B5563' },
  roleChipTextActive: { color: '#1D4ED8' },
  roleHint: { fontSize: 13, color: '#4B5563', marginTop: 8 },
  error: { color: '#B91C1C', fontSize: 14, marginBottom: 8 },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  modalButton: { flex: 1 },
});
