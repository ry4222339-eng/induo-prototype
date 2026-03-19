import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from 'firebase/app';
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber, PhoneAuthProvider, signInWithCredential } from 'firebase/auth';
import Constants from 'expo-constants';

const firebaseConfig = {
  apiKey: "AIzaSyDHWs7Vyen4fpRHQwO6TC_tzXfghIJuktY",
  authDomain: "induo-998bc.firebaseapp.com",
  projectId: "induo-998bc",
  storageBucket: "induo-998bc.firebasestorage.app",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Get API URL from environment
const API_URL = Constants.expoConfig?.extra?.apiUrl || 'https://group-buying-hub-2.preview.emergentagent.com';

interface User {
  id: string;
  phone: string;
  name: string;
  language: string;
  referral_code: string;
  rewards: number;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  sendOTP: (phone: string) => Promise<string>;
  verifyOTP: (verificationId: string, code: string) => Promise<void>;
  createUserProfile: (phone: string, name: string, language: string, referredBy?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        setUser(JSON.parse(userData));
      }
    } catch (error) {
      console.error('Error loading user:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendOTP = async (phone: string): Promise<string> => {
    try {
      // For Expo, we'll use a simplified approach
      // In production, you'd use Firebase Phone Auth properly
      // For now, return a mock verification ID
      return 'mock-verification-id-' + phone;
    } catch (error) {
      console.error('Error sending OTP:', error);
      throw error;
    }
  };

  const verifyOTP = async (verificationId: string, code: string): Promise<void> => {
    try {
      // Mock verification - in production, verify with Firebase
      // For development, any 6-digit code works
      if (code.length !== 6) {
        throw new Error('Invalid OTP');
      }
    } catch (error) {
      console.error('Error verifying OTP:', error);
      throw error;
    }
  };

  const createUserProfile = async (phone: string, name: string, language: string, referredBy?: string) => {
    try {
      const response = await fetch(`${API_URL}/api/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, name, language, referred_by: referredBy }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to create user: ${errorText}`);
      }
      
      const userData = await response.json();
      
      // Try to save to AsyncStorage, but don't fail if it doesn't work (web compatibility)
      try {
        await AsyncStorage.setItem('user', JSON.stringify(userData));
      } catch (storageError) {
        console.warn('AsyncStorage not available, using memory storage');
      }
      
      setUser(userData);
    } catch (error) {
      console.error('Error creating user profile:', error);
      throw error;
    }
  };

  const refreshUser = async () => {
    if (!user) return;
    try {
      const response = await fetch(`${API_URL}/api/users/${user.id}`);
      if (response.ok) {
        const userData = await response.json();
        await AsyncStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
      }
    } catch (error) {
      console.error('Error refreshing user:', error);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('user');
      setUser(null);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, sendOTP, verifyOTP, createUserProfile, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
