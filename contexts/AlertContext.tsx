import { Ionicons } from '@expo/vector-icons';
import React, { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export type AlertVariant = 'success' | 'error' | 'warning' | 'info';

export interface AlertButton {
  text: string;
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void;
}

interface AlertState {
  title: string;
  message?: string;
  buttons: AlertButton[];
  variant: AlertVariant;
}

type ShowAlert = (
  title: string,
  message?: string,
  buttons?: AlertButton[],
  variant?: AlertVariant
) => void;

const AlertContext = createContext<ShowAlert | undefined>(undefined);

const VARIANTS: Record<AlertVariant, { icon: keyof typeof Ionicons.glyphMap; color: string; bg: string }> = {
  success: { icon: 'checkmark', color: '#047857', bg: '#D1FAE5' },
  error: { icon: 'close', color: '#B91C1C', bg: '#FEE2E2' },
  warning: { icon: 'alert', color: '#B45309', bg: '#FEF3C7' },
  info: { icon: 'information', color: '#1D4ED8', bg: '#DBEAFE' },
};

// Mantém a assinatura parecida com Alert.alert: o tipo é deduzido do título quando não informado
const inferVariant = (title: string): AlertVariant => {
  if (/^sucesso/i.test(title)) return 'success';
  if (/^erro/i.test(title)) return 'error';
  if (/inválid|já registrado|permissão/i.test(title)) return 'warning';
  return 'info';
};

export function AlertProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AlertState | null>(null);
  const anim = useRef(new Animated.Value(0)).current;

  const show = useCallback<ShowAlert>((title, message, buttons, variant) => {
    setState({
      title,
      message,
      buttons: buttons && buttons.length > 0 ? buttons : [{ text: 'OK' }],
      variant: variant ?? inferVariant(title),
    });
  }, []);

  useEffect(() => {
    if (state) {
      anim.setValue(0);
      Animated.spring(anim, { toValue: 1, useNativeDriver: true, friction: 8, tension: 90 }).start();
    }
  }, [state, anim]);

  const close = (button?: AlertButton) => {
    setState(null);
    button?.onPress?.();
  };

  const cancelButton = state?.buttons.find((b) => b.style === 'cancel');
  const palette = state ? VARIANTS[state.variant] : VARIANTS.info;
  const stacked = (state?.buttons.length ?? 0) > 2;

  return (
    <AlertContext.Provider value={show}>
      {children}
      <Modal
        visible={!!state}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => close(cancelButton)}
      >
        <Pressable style={styles.overlay} onPress={() => cancelButton && close(cancelButton)}>
          <Animated.View
            style={[
              styles.card,
              {
                opacity: anim,
                transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }],
              },
            ]}
          >
            <Pressable accessibilityRole="alert">
              <View style={[styles.iconCircle, { backgroundColor: palette.bg }]}>
                <Ionicons name={palette.icon} size={34} color={palette.color} />
              </View>
              <Text style={styles.title}>{state?.title}</Text>
              {!!state?.message && <Text style={styles.message}>{state.message}</Text>}

              <View style={[styles.actions, stacked && styles.actionsStacked]}>
                {state?.buttons.map((button, index) => {
                  const isCancel = button.style === 'cancel';
                  const isDestructive = button.style === 'destructive';
                  return (
                    <TouchableOpacity
                      key={`${button.text}-${index}`}
                      style={[
                        styles.button,
                        !stacked && styles.buttonInline,
                        isCancel && styles.buttonCancel,
                        isDestructive && styles.buttonDestructive,
                        !isCancel && !isDestructive && { backgroundColor: palette.color },
                      ]}
                      onPress={() => close(button)}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.buttonText, isCancel && styles.buttonTextCancel]}>
                        {button.text}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </Pressable>
          </Animated.View>
        </Pressable>
      </Modal>
    </AlertContext.Provider>
  );
}

export function useAlert() {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlert must be used within an AlertProvider');
  }
  return { alert: context };
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 12,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    textAlign: 'center',
  },
  message: {
    fontSize: 15,
    lineHeight: 21,
    color: '#4B5563',
    textAlign: 'center',
    marginTop: 8,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 22,
  },
  actionsStacked: {
    flexDirection: 'column',
  },
  button: {
    minHeight: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  buttonInline: {
    flex: 1,
  },
  buttonCancel: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  buttonDestructive: {
    backgroundColor: '#B91C1C',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  buttonTextCancel: {
    color: '#374151',
  },
});
