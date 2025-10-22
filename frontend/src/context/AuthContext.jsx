import React, { createContext, useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import api from 'C:/Users/sai/Documents/vs/My Projects/OLX project/frontend/api/axios';
export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  // on mount try read cookie and load user
  useEffect(() => {
    const token = Cookies.get('token');
    if (!token) return;
    (async () => {
      try {
        const res = await api.get('/api/auth/me');
        setUser(res.data);
        Cookies.set('user', JSON.stringify(res.data));
      } catch (e) {
        setUser(null);
      }
    })();
  }, []);

  // refresh user (use after login, toggle fav, edit profile)
  async function refreshUser() {
    try {
      const res = await api.get('/api/auth/me');
      setUser(res.data);
      Cookies.set('user', JSON.stringify(res.data));
      return res.data;
    } catch (e) {
      setUser(null);
      Cookies.remove('user');
    }
  }

  // log out
  function logout() {
    Cookies.remove('token');
    Cookies.remove('user');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, setUser, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
