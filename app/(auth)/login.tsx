import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAlert } from '@/contexts/AlertContext';
import { useUser } from '@/contexts/UserContext';
import {
  countActiveAdmins,
  createOperator,
  getOperator,
  getSetting,
  resetOperators,
  RECOVERY_KEY,
  setOperatorPassword,
  setSetting,
} from '@/database/database';
import {
  generateRecoveryCode,
  hashPassword,
  MIN_PASSWORD_LENGTH,
  normalizeRecoveryCode,
  verifyPassword,
} from '@/lib/auth';
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function LoginScreen() {
  const [name, setName] = useState('');
  const [registration, setRegistration] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [firstAccess, setFirstAccess] = useState(false);
  const [recover, setRecover] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState('');
  const [failures, setFailures] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const { setUser } = useUser();
  const { alert } = useAlert();

  // Sem nenhum administrador cadastrado, o primeiro acesso cria o administrador
  useFocusEffect(
    useCallback(() => {
      try {
        setFirstAccess(countActiveAdmins() === 0);
      } catch (e) {
        console.error('Erro ao verificar administradores:', e);
      }
      setName('');
      setRegistration('');
      setPassword('');
      setConfirm('');
      setRecoveryCode('');
      setRecover(false);
      setError('');
    }, [])
  );

  const enter = (
    reg: string,
    userName: string,
    role: 'admin' | 'operator',
    photo: string | null,
    newRecoveryCode?: string
  ) => {
    setUser({ name: userName, registration: reg, role, photo });
    const home = role === 'admin' ? '/(tabs)' : '/(tabs)/register';
    if (newRecoveryCode) {
      // mostra o código de emergência uma única vez antes de entrar
      router.replace({ pathname: '/recovery-code', params: { code: newRecoveryCode, next: home } });
    } else {
      router.replace(home);
    }
  };

  const newRecoveryCode = async () => {
    const code = generateRecoveryCode();
    setSetting(RECOVERY_KEY, await hashPassword(normalizeRecoveryCode(code)));
    return code;
  };

  const handleRecover = async (reg: string) => {
    if (Date.now() < lockedUntil) {
      setError('Muitas tentativas. Aguarde alguns instantes e tente de novo.');
      return;
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`A nova senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`);
      return;
    }
    if (password !== confirm) {
      setError('As senhas não conferem.');
      return;
    }

    const admin = getOperator(reg);
    const valid =
      !!admin &&
      admin.role === 'admin' &&
      !!admin.active &&
      (await verifyPassword(normalizeRecoveryCode(recoveryCode), getSetting(RECOVERY_KEY)));

    if (!valid || !admin) {
      const next = failures + 1;
      setFailures(next);
      if (next >= 5) {
        setLockedUntil(Date.now() + 60_000);
        setFailures(0);
      }
      setError('Matrícula de administrador ou código de emergência incorretos.');
      return;
    }

    setOperatorPassword(admin.registration, await hashPassword(password));
    // o código é de uso único: gera outro para o administrador guardar
    enter(admin.registration, admin.name, 'admin', admin.photo, await newRecoveryCode());
  };

  const handleSubmit = async () => {
    const reg = registration.trim();
    setError('');

    if (!reg || !password) {
      setError(recover ? 'Informe a matrícula e a nova senha.' : 'Informe a matrícula e a senha.');
      return;
    }

    setLoading(true);
    try {
      if (recover) {
        await handleRecover(reg);
        return;
      }

      if (firstAccess) {
        const adminName = name.trim();
        if (!adminName) {
          setError('Informe o seu nome.');
          return;
        }
        if (password.length < MIN_PASSWORD_LENGTH) {
          setError(`A senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`);
          return;
        }
        if (password !== confirm) {
          setError('As senhas não conferem.');
          return;
        }
        createOperator(reg, adminName, 'admin', await hashPassword(password));
        enter(reg, adminName, 'admin', getOperator(reg)?.photo ?? null, await newRecoveryCode());
        return;
      }

      const operator = getOperator(reg);
      if (!operator || !(await verifyPassword(password, operator.pin_hash))) {
        setError('Matrícula ou senha incorretas.');
        return;
      }
      if (!operator.active) {
        setError('Este acesso está desativado. Fale com um administrador.');
        return;
      }
      enter(operator.registration, operator.name, operator.role, operator.photo);
    } catch (e) {
      console.error('Erro no login:', e);
      setError('Não foi possível entrar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>P</Text>
          </View>
          <Text style={styles.title}>ParkCar</Text>
          <Text style={styles.subtitle}>
            {firstAccess
              ? 'Primeiro acesso: crie o administrador'
              : recover
                ? 'Recuperar acesso de administrador'
                : 'Acesso do Funcionário'}
          </Text>
        </View>

        <View style={styles.formContainer}>
          {firstAccess && (
            <Input
              label="Nome"
              placeholder="Digite seu nome"
              value={name}
              onChangeText={setName}
              icon="person"
              autoCapitalize="words"
            />
          )}

          <Input
            label="Matrícula"
            placeholder="Digite sua matrícula"
            value={registration}
            onChangeText={setRegistration}
            icon="card"
            autoCapitalize="none"
            autoCorrect={false}
          />

          {recover && (
            <Input
              label="Código de emergência"
              placeholder="XXXX-XXXX-XXXX-XXXX"
              value={recoveryCode}
              onChangeText={setRecoveryCode}
              icon="key"
              autoCapitalize="characters"
              autoCorrect={false}
            />
          )}

          <Input
            label={recover ? 'Nova senha' : 'Senha'}
            placeholder={recover ? 'Digite a nova senha' : 'Digite sua senha'}
            value={password}
            onChangeText={setPassword}
            icon="lock-closed"
            secureTextEntry
            autoCapitalize="none"
          />

          {(firstAccess || recover) && (
            <Input
              label="Confirmar senha"
              placeholder="Repita a senha"
              value={confirm}
              onChangeText={setConfirm}
              icon="lock-closed"
              secureTextEntry
              autoCapitalize="none"
            />
          )}

          {!!error && (
            <Text style={styles.error} accessibilityRole="alert">
              {error}
            </Text>
          )}

          <Button
            title={firstAccess ? 'Criar administrador e entrar' : recover ? 'Redefinir senha e entrar' : 'Entrar'}
            onPress={handleSubmit}
            loading={loading}
            style={styles.button}
          />

          {__DEV__ && !firstAccess && (
            <TouchableOpacity
              style={styles.linkButton}
              onPress={() =>
                alert(
                  'Resetar acessos?',
                  'Modo desenvolvimento: apaga todos os usuários e o código de emergência. Veículos e caixas são mantidos. O próximo acesso cria um novo administrador.',
                  [
                    { text: 'Cancelar', style: 'cancel' },
                    {
                      text: 'Resetar acessos',
                      style: 'destructive',
                      onPress: () => {
                        try {
                          resetOperators();
                          setFirstAccess(true);
                          setRecover(false);
                          setError('');
                        } catch (e) {
                          console.error('Erro ao resetar acessos:', e);
                          alert('Erro', 'Não foi possível resetar os acessos');
                        }
                      },
                    },
                  ],
                  'warning'
                )
              }
              accessibilityRole="button"
            >
              <Text style={styles.devLinkText}>Resetar acessos (somente desenvolvimento)</Text>
            </TouchableOpacity>
          )}

          {!firstAccess && (
            <TouchableOpacity
              style={styles.linkButton}
              onPress={() => {
                setRecover(!recover);
                setError('');
                setPassword('');
                setConfirm('');
              }}
              accessibilityRole="button"
            >
              <Text style={styles.linkText}>{recover ? 'Voltar ao login' : 'Esqueci minha senha (administrador)'}</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  logoText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#1D4ED8',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#4B5563',
    textAlign: 'center',
  },
  formContainer: {
    width: '100%',
  },
  error: {
    color: '#B91C1C',
    fontSize: 14,
    marginBottom: 8,
  },
  button: {
    marginTop: 8,
  },
  linkButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  devLinkText: {
    color: '#B91C1C',
    fontSize: 14,
    fontWeight: '600',
  },
  linkText: {
    color: '#1D4ED8',
    fontSize: 15,
    fontWeight: '600',
  },
});
