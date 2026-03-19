import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CompleteProfileScreen() {
  const [name, setName] = useState('');
  const [selectedLang, setSelectedLang] = useState('en');
  const [loading, setLoading] = useState(false);
  const { createUserProfile } = useAuth();
  const { t, setLanguage } = useLanguage();
  const router = useRouter();
  const params = useLocalSearchParams();
  const { phone } = params;

  const handleComplete = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }

    setLoading(true);
    try {
      await setLanguage(selectedLang as 'en' | 'hi');
      await createUserProfile(phone as string, name.trim(), selectedLang);
      router.replace('/(tabs)/home');
    } catch (error) {
      Alert.alert('Error', 'Failed to create profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.content}
      >
        <View style={styles.header}>
          <Text style={styles.title}>{t('welcome')}</Text>
          <Text style={styles.subtitle}>Let's complete your profile</Text>
        </View>

        <View style={styles.form}>
          <View>
            <Text style={styles.label}>{t('name')}</Text>
            <TextInput
              style={styles.input}
              placeholder={t('enterName')}
              value={name}
              onChangeText={setName}
              autoFocus
            />
          </View>

          <View>
            <Text style={styles.label}>{t('selectLanguage')}</Text>
            <View style={styles.langContainer}>
              <TouchableOpacity 
                style={[styles.langButton, selectedLang === 'en' && styles.langButtonActive]}
                onPress={() => setSelectedLang('en')}
              >
                <Text style={[styles.langText, selectedLang === 'en' && styles.langTextActive]}>English</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.langButton, selectedLang === 'hi' && styles.langButtonActive]}
                onPress={() => setSelectedLang('hi')}
              >
                <Text style={[styles.langText, selectedLang === 'hi' && styles.langTextActive]}>हिंदी</Text>
              </TouchableOpacity>
            </View>
          </View>
          
          <TouchableOpacity 
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleComplete}
            disabled={loading}
          >
            <Text style={styles.buttonText}>{loading ? 'Creating...' : t('continue')}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  form: {
    gap: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    height: 56,
    borderWidth: 2,
    borderColor: '#FF6B35',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 18,
    backgroundColor: '#FFF5F2',
  },
  langContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  langButton: {
    flex: 1,
    height: 56,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  langButtonActive: {
    borderColor: '#FF6B35',
    backgroundColor: '#FFF5F2',
  },
  langText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
  },
  langTextActive: {
    color: '#FF6B35',
  },
  button: {
    backgroundColor: '#FF6B35',
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
