import { useUser } from '@/contexts/UserContext';
import { Redirect } from 'expo-router';
import React, { ReactNode } from 'react';

/** Só renderiza o conteúdo para administradores; os demais voltam para o registro. */
export default function AdminOnly({ children }: { children: ReactNode }) {
  const { user } = useUser();
  if (user?.role !== 'admin') {
    return <Redirect href="/(tabs)/register" />;
  }
  return <>{children}</>;
}
