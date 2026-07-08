import { createContext, useContext, useEffect, useState } from 'react';
import { getSaplingUsers } from '../api/client';

const UserContext = createContext(null);
const STORAGE_KEY = 'sapling_user_id';

export function UserProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [userId, setUserIdState] = useState(() => {
    const stored = parseInt(localStorage.getItem(STORAGE_KEY), 10);
    return Number.isInteger(stored) && stored > 0 ? stored : 1;
  });

  useEffect(() => {
    getSaplingUsers()
      .then(setUsers)
      .catch((err) => console.error('Failed to load sample users', err));
  }, []);

  function setUserId(id) {
    setUserIdState(id);
    localStorage.setItem(STORAGE_KEY, String(id));
  }

  const value = { userId, setUserId, users };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within a UserProvider');
  return ctx;
}
