import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_STORAGE_KEY = 'bank_analyzer_user'; // Key for localStorage

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  // Using a Map to simulate user storage, where key is email and value is {passwordHash, name}
  // For persistent storage, this would be replaced by a backend API call.
  const [registeredUsers, setRegisteredUsers] = useState<Map<string, { passwordHash: string, name: string }>>(new Map());

  // Initialize with a demo user on component mount if the map is empty
  useEffect(() => {
    if (registeredUsers.size === 0) {
      setRegisteredUsers(prev => {
        const newMap = new Map(prev);
        newMap.set("user@example.com", { passwordHash: "password123", name: "Demo User" });
        return newMap;
      });
    }

    // Attempt to load user from localStorage on initial mount
    const storedUser = localStorage.getItem(USER_STORAGE_KEY);
    if (storedUser) {
      try {
        const parsedUser: User = JSON.parse(storedUser);
        setUser(parsedUser);
      } catch (error) {
        console.error("Failed to parse user from localStorage:", error);
        localStorage.removeItem(USER_STORAGE_KEY); // Clear invalid data
      }
    }
  }, []); // Empty dependency array means this runs once on mount

  const login = async (email: string, password: string) => {
    // Simulate an API call for authentication
    return new Promise<void>((resolve, reject) => {
      setTimeout(() => {
        const storedUser = registeredUsers.get(email);
        if (storedUser && storedUser.passwordHash === password) {
          // In a real app, you would compare hashed passwords, not plain text
          const authenticatedUser: User = {
            name: storedUser.name,
            email: email,
          };
          setUser(authenticatedUser);
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(authenticatedUser)); // Persist user
          resolve();
        } else {
          reject(new Error("Invalid email or password."));
        }
      }, 500); // Simulate network latency
    });
  };

  const register = async (email: string, password: string, name: string) => {
    return new Promise<void>((resolve, reject) => {
      setTimeout(() => {
        if (registeredUsers.has(email)) {
          reject(new Error("Email already registered. Please log in or use a different email."));
          return;
        }

        setRegisteredUsers(prev => {
          const newMap = new Map(prev);
          newMap.set(email, { passwordHash: password, name: name }); // In a real app, hash the password before storing
          return newMap;
        });

        // Automatically log in the user after successful registration
        const authenticatedUser: User = { name: name, email: email };
        setUser(authenticatedUser);
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(authenticatedUser)); // Persist user
        resolve();
      }, 1000); // Simulate network latency for registration
    });
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(USER_STORAGE_KEY); // Remove user from localStorage on logout
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};