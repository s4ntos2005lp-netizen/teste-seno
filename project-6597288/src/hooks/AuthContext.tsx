import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { useAuth, type UserProfile } from '../hooks/useAuth';

interface AuthContextType {
  user: UserProfile | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<{ user: UserProfile; profile: UserProfile }>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Carregar usuário do localStorage ao iniciar
    const currentUser = auth.getCurrentUser();
    setUser(currentUser);
    setLoading(false);
  }, []);

  const signIn = async (email: string, password: string) => {
    const result = await auth.signIn(email, password);
    setUser(result.user);
    return result;
  };

  const signUp = async (email: string, password: string, name: string) => {
    await auth.signUp(email, password, name);
  };

  const signOut = async () => {
    await auth.signOut();
    setUser(null);
  };

  const contextValue: AuthContextType = {
    user,
    profile: user,
    loading,
    isAdmin: user?.role === 'admin',
    signIn,
    signUp,
    signOut,
  };

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext deve ser usado dentro de AuthProvider');
  }
  return context;
}
