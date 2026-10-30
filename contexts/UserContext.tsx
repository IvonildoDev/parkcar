import { Role, updateOperatorPhoto } from '@/database/database';
import React, { createContext, ReactNode, useCallback, useContext, useState } from 'react';

interface User {
  name: string;
  registration: string;
  role: Role;
  photo?: string | null;
}

interface UserContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  setPhoto: (photo: string | null) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const setPhoto = useCallback(
    (photo: string | null) => {
      if (!user) return;
      try {
        updateOperatorPhoto(user.registration, photo);
      } catch (error) {
        console.error('Erro ao salvar foto do operador:', error);
      }
      setUser({ ...user, photo });
    },
    [user]
  );

  return (
    <UserContext.Provider value={{ user, setUser, setPhoto }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
