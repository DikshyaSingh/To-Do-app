import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

type LocalUser = { id: string; email: string; username: string };

type AuthContextValue = {
  user: LocalUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, username: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  deleteAccount: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<LocalUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const current = await AsyncStorage.getItem('auth_current_user');
      if (current) setUser(JSON.parse(current));
      setLoading(false);
    })();
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    async signIn(email: string, password: string) {
      const usersStr = await AsyncStorage.getItem('auth_users');
      const users: Record<string, { email: string; password: string; username: string }> = usersStr ? JSON.parse(usersStr) : {};
      const rec = users[email];
      if (!rec || rec.password !== password) throw new Error('Invalid credentials');
      const u = { id: email, email, username: rec.username };
      setUser(u);
      await AsyncStorage.setItem('auth_current_user', JSON.stringify(u));
    },
    async signUp(email: string, password: string, username: string) {
      const usersStr = await AsyncStorage.getItem('auth_users');
      const users: Record<string, { email: string; password: string; username: string }> = usersStr ? JSON.parse(usersStr) : {};
      if (users[email]) throw new Error('User already exists');
      users[email] = { email, password, username };
      await AsyncStorage.setItem('auth_users', JSON.stringify(users));
      const u = { id: email, email, username };
      setUser(u);
      await AsyncStorage.setItem('auth_current_user', JSON.stringify(u));
    },
    async signOutUser() {
      setUser(null);
      await AsyncStorage.removeItem('auth_current_user');
    },
    async deleteAccount() {
      if (!user) return;
      const usersStr = await AsyncStorage.getItem('auth_users');
      const users: Record<string, { email: string; password: string; username: string }> = usersStr ? JSON.parse(usersStr) : {};
      delete users[user.email];
      await AsyncStorage.setItem('auth_users', JSON.stringify(users));
      // Remove per-user goals
      const userKey = user.id || user.email;
      await AsyncStorage.removeItem(`learning_goals_v2_${userKey}`);
      // Sign out
      setUser(null);
      await AsyncStorage.removeItem('auth_current_user');
    },
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}


