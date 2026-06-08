import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { defaultUsers, User } from '@/data/mockData';

interface AuthUser {
  matricula: string;
  tipo: 'aluno' | 'servidor' | 'administrador';
  nome?: string;
  email?: string;
  /** URI local da foto de perfil (file:// ou base64 data URI) */
  avatar?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  login: (matricula: string, senha: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateAvatar: (uri: string) => Promise<void>;
  removeAvatar: () => Promise<void>;
  changePassword: (senhaAtual: string, novaSenha: string) => Promise<{ success: boolean; error?: string }>;
  isAdmin: () => boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
    initializeUsers();
  }, []);

  const initializeUsers = async () => {
    const stored = await AsyncStorage.getItem('usuarios');
    if (!stored) {
      await AsyncStorage.setItem('usuarios', JSON.stringify(defaultUsers));
    }
  };

  const loadUser = async () => {
    try {
      const stored = await AsyncStorage.getItem('user');
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch (e) {
      // ignore
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (matricula: string, senha: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const stored = await AsyncStorage.getItem('usuarios');
      const users: User[] = stored ? JSON.parse(stored) : defaultUsers;
      const found = users.find(u => u.matricula === matricula && u.senha === senha);
      if (!found) {
        return { success: false, error: 'Matrícula ou senha incorretos.' };
      }
      // Preservar avatar salvo anteriormente para esta matrícula
      const avatarKey = `avatar_${matricula}`;
      const savedAvatar = await AsyncStorage.getItem(avatarKey);
      const authUser: AuthUser = {
        matricula: found.matricula,
        tipo: found.tipo,
        nome: found.nome,
        email: found.email,
        avatar: savedAvatar ?? undefined,
      };
      await AsyncStorage.setItem('user', JSON.stringify(authUser));
      setUser(authUser);
      return { success: true };
    } catch (e) {
      return { success: false, error: 'Erro ao fazer login. Tente novamente.' };
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem('user');
    setUser(null);
  };

  /** Salva o URI da nova foto de perfil no estado e no AsyncStorage */
  const updateAvatar = async (uri: string) => {
    if (!user) return;
    const updated: AuthUser = { ...user, avatar: uri };
    await AsyncStorage.setItem('user', JSON.stringify(updated));
    // Persiste separadamente por matrícula para sobreviver ao logout/login
    await AsyncStorage.setItem(`avatar_${user.matricula}`, uri);
    setUser(updated);
  };

  /** Remove a foto de perfil */
  const removeAvatar = async () => {
    if (!user) return;
    const updated: AuthUser = { ...user, avatar: undefined };
    await AsyncStorage.setItem('user', JSON.stringify(updated));
    await AsyncStorage.removeItem(`avatar_${user.matricula}`);
    setUser(updated);
  };

  /** Altera a senha do usuário logado, validando a senha atual */
  const changePassword = async (senhaAtual: string, novaSenha: string): Promise<{ success: boolean; error?: string }> => {
    if (!user) return { success: false, error: 'Nenhum usuário logado.' };
    try {
      const stored = await AsyncStorage.getItem('usuarios');
      const users: User[] = stored ? JSON.parse(stored) : defaultUsers;
      const found = users.find(u => u.matricula === user.matricula);
      if (!found) return { success: false, error: 'Usuário não encontrado.' };
      if (found.senha !== senhaAtual) return { success: false, error: 'Senha atual incorreta.' };
      // Atualiza a senha no array de usuários
      const updated = users.map(u =>
        u.matricula === user.matricula ? { ...u, senha: novaSenha } : u
      );
      await AsyncStorage.setItem('usuarios', JSON.stringify(updated));
      return { success: true };
    } catch {
      return { success: false, error: 'Erro ao alterar senha. Tente novamente.' };
    }
  };

  const isAdmin = () => user?.tipo === 'administrador';

  return (
    <AuthContext.Provider value={{ user, login, logout, updateAvatar, removeAvatar, changePassword, isAdmin, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
