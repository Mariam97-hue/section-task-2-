import { createContext, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useData } from '../hooks/useData';

export const AuthContext = createContext(null);

/**
 * Simulated authentication. We only store the logged-in user's id in
 * LocalStorage, and look the user up from DataContext so profile edits
 * (or deletion) are reflected immediately.
 */
export function AuthProvider({ children }) {
  const { users } = useData();
  const [sessionUserId, setSessionUserId] = useLocalStorage('session', null);

  const currentUser = useMemo(
    () => users.find((u) => u.id === sessionUserId) ?? null,
    [users, sessionUserId],
  );

  const login = (email, password) => {
    const user = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
    );
    if (!user) return { ok: false, message: 'Invalid email or password. Please try again.' };
    setSessionUserId(user.id);
    return { ok: true, user };
  };

  const logout = () => setSessionUserId(null);

  const value = {
    currentUser,
    isAuthenticated: Boolean(currentUser),
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
