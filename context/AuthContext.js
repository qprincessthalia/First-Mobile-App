import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

const SESSION_KEY = 'auth:user'; 
const ACCOUNTS_KEY = 'auth:accounts'; 
const AuthContext = createContext(null);


async function hashPassword(salt, password) {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);
}


async function readAccounts() {
  const raw = await AsyncStorage.getItem(ACCOUNTS_KEY);
  return raw ? JSON.parse(raw) : {};
}


export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); 
  const [loading, setLoading] = useState(true); 

  useEffect(() => {
    let active = true;

    AsyncStorage.getItem(SESSION_KEY)
      .then((raw) => {
        if (active && raw) {
          setUser(JSON.parse(raw));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  
  const startSession = async (student) => {
    setUser(student);
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(student));
  };

 
  const register = async ({ studentNumber, username, password }) => {
    try {
      const id = studentNumber.trim().toLowerCase();
      const accounts = await readAccounts();

      if (accounts[id]) {
        return { ok: false, error: 'An account with this student number already exists. Please log in.' };
      }

      const salt = Crypto.randomUUID();
      accounts[id] = {
        username: username.trim(),
        salt,
        hash: await hashPassword(salt, password),
      };
      await AsyncStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));

      await startSession({ studentNumber: id, username: username.trim() });
      return { ok: true };
    } catch (error) {
      return { ok: false, error: 'Something went wrong. Please try again.' };
    }
  };

 
  const login = async ({ studentNumber, password }) => {
    try {
      const id = studentNumber.trim().toLowerCase();
      const accounts = await readAccounts();
      const account = accounts[id];

      if (!account) {
        return { ok: false, error: 'No account found for this student number. Tap "Create account" below.' };
      }

      const hash = await hashPassword(account.salt, password);
      if (hash !== account.hash) {
        return { ok: false, error: 'Wrong password. Please try again.' };
      }

      await startSession({ studentNumber: id, username: account.username });
      return { ok: true };
    } catch (error) {
      return { ok: false, error: 'Something went wrong. Please try again.' };
    }
  };

  
  const logout = async () => {
    setUser(null);
    await AsyncStorage.removeItem(SESSION_KEY);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return context;
}