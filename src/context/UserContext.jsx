import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const UserContext = createContext(null);

export const useUsers = () => {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUsers must be used within UserProvider');
  return ctx;
};

export const UserProvider = ({ children }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // ─── Fetch real users from API on mount ───────────────
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const token = localStorage.getItem('authToken');
        if (!token) {
          setUsers([]);
          setLoading(false);
          return;
        }
        const { data } = await api.get('/users');
        if (Array.isArray(data) && data.length > 0) {
          setUsers(data);
        } else {
          setUsers([]);
        }
      } catch (err) {
        console.error('Failed to fetch users:', err);
        setUsers([]);
      } finally {
        setLoading(false);
      }
    };
    loadUsers();
  }, []);

  // ─── Reload users (e.g. after a new signup) ───────────
  const refreshUsers = useCallback(async () => {
    try {
      const { data } = await api.get('/users');
      if (Array.isArray(data) && data.length > 0) {
        setUsers(data);
      }
    } catch {
      // silently ignore
    }
  }, []);

  // ─── Lookup helper ────────────────────────────────────
  // Handles: populated objects from API, MongoDB _id strings,
  // and legacy numeric IDs from mock data.
  const getUserById = useCallback(
    (idOrObj) => {
      if (!idOrObj) return null;

      // Already a populated user object (from Mongoose .populate())
      if (typeof idOrObj === 'object' && idOrObj.name) {
        return idOrObj;
      }

      // Lookup by _id or id
      const idStr = String(idOrObj);
      return (
        users.find(
          (u) => String(u._id || u.id) === idStr || String(u.id) === idStr
        ) || null
      );
    },
    [users]
  );

  const value = { users, loading, getUserById, refreshUsers };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};
