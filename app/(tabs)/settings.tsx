import OperatorHeader from '@/components/OperatorHeader';
import { useUser } from '@/contexts/UserContext';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function SettingsScreen() {
  const { user, setUser } = useUser();

  return (
    <View style={styles.container}>
      <OperatorHeader title="Sobre" />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* App Logo */}
        <View style={styles.logoSection}>
          <View style={styles.appLogo}>
            <Ionicons name="car-sport" size={48} color="#1D4ED8" />
          </View>
          <Text style={styles.appName}>ParkCar</Text>
          <Text style={styles.appVersion}>Versão 1.0.0</Text>
        </View>

        {/* App Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sobre o Aplicativo</Text>
          <View style={styles.card}>
            <Text style={styles.descriptionText}>
              O <Text style={styles.bold}>ParkCar</Text> é um sistema completo de gestão de estacionamento que facilita o controle de entrada e saída de veículos, gerenciamento de pagamentos e análise de dados em tempo real.
            </Text>
            <View style={styles.divider} />
            <Text style={styles.featuresTitle}>Funcionalidades:</Text>
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={20} color="#10B981" />
              <Text style={styles.featureText}>Registro rápido de entradas e saídas</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={20} color="#10B981" />
              <Text style={styles.featureText}>Dashboard com métricas em tempo real</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={20} color="#10B981" />
              <Text style={styles.featureText}>Histórico completo de transações</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={20} color="#10B981" />
              <Text style={styles.featureText}>Múltiplas formas de pagamento</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={20} color="#10B981" />
              <Text style={styles.featureText}>Relatórios de faturamento</Text>
            </View>
          </View>
        </View>

        {/* Developer Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Desenvolvedor</Text>
          <View style={styles.card}>
            <View style={styles.developerHeader}>
              <View style={styles.developerAvatar}>
                <MaterialCommunityIcons name="account-tie" size={32} color="#1D4ED8" />
              </View>
              <View style={styles.developerInfo}>
                <Text style={styles.developerName}>Ivonildo Lima</Text>
                <Text style={styles.developerRole}>Desenvolvedor Full Stack</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <TouchableOpacity style={styles.contactItem}>
              <Ionicons name="mail-outline" size={20} color="#6B7280" />
              <Text style={styles.contactText}>ivonildoDev@gmail.com</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.contactItem}>
              <Ionicons name="logo-github" size={20} color="#6B7280" />
              <Text style={styles.contactText}>github.com/ivonildolima</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.contactItem}>
              <Ionicons name="logo-linkedin" size={20} color="#6B7280" />
              <Text style={styles.contactText}>linkedin.com/in/ivonildolima</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Additional Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informações</Text>
          <View style={styles.card}>
            <View style={styles.infoItem}>
              <Ionicons name="calendar-outline" size={20} color="#1D4ED8" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Lançamento</Text>
                <Text style={styles.infoValue}>Novembro 2025</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoItem}>
              <Ionicons name="code-slash-outline" size={20} color="#1D4ED8" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Tecnologias</Text>
                <Text style={styles.infoValue}>React Native, Expo, TypeScript</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoItem}>
              <Ionicons name="shield-checkmark-outline" size={20} color="#1D4ED8" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Licença</Text>
                <Text style={styles.infoValue}>MIT License</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Logout Button */}
        <TouchableOpacity 
          style={styles.logoutButtonBottom}
          onPress={() => {
            setUser(null);
            router.replace('/(auth)/login');
          }}
        >
          <Ionicons name="log-out-outline" size={20} color="#EF4444" />
          <Text style={styles.logoutText}>Sair da Conta</Text>
        </TouchableOpacity>

        <Text style={styles.copyright}>© 2025 ParkCar. Todos os direitos reservados.</Text>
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
  logoSection: {
    alignItems: 'center',
    paddingVertical: 32,
    backgroundColor: '#FFFFFF',
    marginBottom: 16,
  },
  appLogo: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  appName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  appVersion: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
    marginHorizontal: 16,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  descriptionText: {
    fontSize: 15,
    lineHeight: 24,
    color: '#4B5563',
    marginBottom: 16,
  },
  bold: {
    fontWeight: 'bold',
    color: '#1D4ED8',
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 16,
  },
  featuresTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureText: {
    fontSize: 14,
    color: '#4B5563',
    marginLeft: 12,
  },
  developerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  developerAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  developerInfo: {
    flex: 1,
  },
  developerName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  developerRole: {
    fontSize: 14,
    color: '#6B7280',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  contactText: {
    fontSize: 14,
    color: '#4B5563',
    marginLeft: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoContent: {
    marginLeft: 12,
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '500',
  },
  logoutButtonBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF4444',
    marginLeft: 8,
  },
  copyright: {
    textAlign: 'center',
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 120,
  },
});
