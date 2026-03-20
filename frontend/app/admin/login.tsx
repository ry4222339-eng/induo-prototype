import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, Alert, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ADMIN_CREDENTIALS = {
  email: 'admin@induo.com',
  password: 'admin123'
};

export default function AdminLoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    setLoading(true);
    try {
      if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
        await AsyncStorage.setItem('admin_logged_in', 'true');
        Alert.alert('Success', 'Welcome Admin!', [
          { text: 'OK', onPress: () => router.replace('/admin/dashboard' as any) }
        ]);
      } else {
        Alert.alert('Error', 'Invalid credentials');
      }
    } catch (error) {
      Alert.alert('Error', 'Login failed');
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
          <Image 
            source={require('../../assets/images/induo-logo.png')} 
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.adminTitle}>Admin Portal</Text>
          <Text style={styles.subtitle}>Manage your Induo platform</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="admin@induo.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter password"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>
          
          <TouchableOpacity 
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            <Text style={styles.buttonText}>{loading ? 'Logging in...' : 'Login as Admin'}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.back()} style={styles.backLink}>
            <Text style={styles.backLinkText}>← Back to Customer App</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.infoText}>Default Credentials:</Text>
          <Text style={styles.infoDetail}>Email: admin@induo.com</Text>
          <Text style={styles.infoDetail}>Password: admin123</Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { flex: 1, padding: 24, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 48 },
  logo: { width: 150, height: 90, marginBottom: 16 },
  adminTitle: { fontSize: 28, fontWeight: 'bold', color: '#FF6B35', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#666' },
  form: { gap: 16 },
  inputGroup: { gap: 8 },
  label: { fontSize: 14, fontWeight: '600', color: '#333' },
  input: { height: 56, borderWidth: 2, borderColor: '#FF6B35', borderRadius: 12, paddingHorizontal: 16, fontSize: 16, backgroundColor: '#FFF5F2' },
  button: { backgroundColor: '#FF6B35', height: 56, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 8 },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  backLink: { alignItems: 'center', marginTop: 16 },
  backLinkText: { fontSize: 16, color: '#FF6B35', fontWeight: '600' },
  infoBox: { marginTop: 32, padding: 16, backgroundColor: '#FFF5F2', borderRadius: 12, borderWidth: 1, borderColor: '#FF6B35', borderStyle: 'dashed' },
  infoText: { fontSize: 14, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  infoDetail: { fontSize: 13, color: '#666', marginBottom: 4 },
});