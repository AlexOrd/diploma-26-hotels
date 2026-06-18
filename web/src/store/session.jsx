import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { agent } from '../http/agent.js';

const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const [account, setAccount] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('gs_token');
    if (!token) {
      setReady(true);
      return;
    }
    agent
      .get('/accounts/profile')
      .then(({ data }) => setAccount(data.account))
      .catch(() => localStorage.removeItem('gs_token'))
      .finally(() => setReady(true));
  }, []);

  const value = useMemo(
    () => ({
      account,
      ready,
      isStaff: account?.role === 'staff',
      signIn(token, acc) {
        localStorage.setItem('gs_token', token);
        setAccount(acc);
      },
      signOut() {
        localStorage.removeItem('gs_token');
        setAccount(null);
      },
    }),
    [account, ready],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used within SessionProvider');
  return ctx;
}
