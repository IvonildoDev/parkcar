import { Ionicons } from '@expo/vector-icons';
import { useUser } from '@/contexts/UserContext';
import { Redirect, Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import React from 'react';

function TabBarIcon(props: {
  name: React.ComponentProps<typeof Ionicons>['name'];
  color: string;
}) {
  return <Ionicons size={24} style={{ marginBottom: -3 }} {...props} />;
}

export default function TabLayout() {
  const { user } = useUser();
  const insets = useSafeAreaInsets();
  const isAdmin = user?.role === 'admin';
  const bottomInset = Math.max(insets.bottom, 12);

  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#1D4ED8',
        tabBarInactiveTintColor: '#6B7280',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E5E7EB',
          borderTopWidth: 1,
          height: 60 + bottomInset,
          paddingBottom: bottomInset,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        headerShown: false,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          href: isAdmin ? undefined : null,
          tabBarIcon: ({ color }) => <TabBarIcon name="stats-chart" color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="register"
        options={{
          title: 'Registrar',
          tabBarIcon: ({ color }) => <TabBarIcon name="add-circle" color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'Pendentes',
          tabBarIcon: ({ color }) => <TabBarIcon name="time-outline" color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="cash"
        options={{
          title: 'Caixa',
          tabBarIcon: ({ color }) => <TabBarIcon name="wallet-outline" color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="operators"
        options={{
          title: 'Equipe',
          href: isAdmin ? undefined : null,
          tabBarIcon: ({ color }) => <TabBarIcon name="people-outline" color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="config"
        options={{
          title: 'Config.',
          href: isAdmin ? undefined : null,
          tabBarIcon: ({ color }) => <TabBarIcon name="options-outline" color={color as string} />,
        }}
      />
      <Tabs.Screen name="settings" options={{ href: null }} />
    </Tabs>
  );
}
