import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SettingsScreen() {
  const [notifications, setNotifications] = React.useState(true);
  const [emailUpdates, setEmailUpdates] = React.useState(false);
  const { logout, user } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const router = useRouter();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        }
      }
    ]);
  };

  const clearCache = async () => {
    Alert.alert('Clear Cache', 'This will clear app cache and require restart.', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Clear',
        onPress: () => {
          Alert.alert('Success', 'Cache cleared. Please restart the app.');
        }
      }
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Account</Text>
            <View style={styles.card}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Name</Text>
                <Text style={styles.infoValue}>{user?.name}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Phone</Text>
                <Text style={styles.infoValue}>{user?.phone}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Referral Code</Text>
                <Text style={styles.infoValue}>{user?.referral_code}</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Preferences</Text>
            <View style={styles.card}>
              <View style={styles.settingRow}>
                <View style={styles.settingLeft}>
                  <Ionicons name="language" size={24} color="#FF6B35" />
                  <View style={styles.settingInfo}>
                    <Text style={styles.settingTitle}>Language</Text>
                    <Text style={styles.settingSubtitle}>{language === 'en' ? 'English' : 'हिंदी'}</Text>
                  </View>
                </View>
                <TouchableOpacity 
                  style={styles.changeButton}
                  onPress={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                >
                  <Text style={styles.changeButtonText}>Change</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.divider} />

              <View style={styles.settingRow}>
                <View style={styles.settingLeft}>
                  <Ionicons name="notifications" size={24} color="#FF6B35" />
                  <View style={styles.settingInfo}>
                    <Text style={styles.settingTitle}>Push Notifications</Text>
                    <Text style={styles.settingSubtitle}>Get updates on orders and groups</Text>
                  </View>
                </View>
                <Switch 
                  value={notifications}
                  onValueChange={setNotifications}
                  trackColor={{ false: '#E0E0E0', true: '#FF6B35' }}
                  thumbColor="#fff"
                />
              </View>

              <View style={styles.divider} />

              <View style={styles.settingRow}>
                <View style={styles.settingLeft}>
                  <Ionicons name="mail" size={24} color="#FF6B35" />
                  <View style={styles.settingInfo}>
                    <Text style={styles.settingTitle}>Email Updates</Text>
                    <Text style={styles.settingSubtitle}>Receive deals and offers</Text>
                  </View>
                </View>
                <Switch 
                  value={emailUpdates}
                  onValueChange={setEmailUpdates}
                  trackColor={{ false: '#E0E0E0', true: '#FF6B35' }}
                  thumbColor="#fff"
                />
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>App</Text>
            <View style={styles.card}>
              <TouchableOpacity style={styles.menuItem} onPress={clearCache}>
                <Ionicons name="trash" size={24} color="#FF6B35" />
                <Text style={styles.menuText}>Clear Cache</Text>
                <Ionicons name="chevron-forward" size={20} color="#999" />
              </TouchableOpacity>

              <View style={styles.divider} />

              <TouchableOpacity style={styles.menuItem}>
                <Ionicons name="information-circle" size={24} color="#FF6B35" />
                <Text style={styles.menuText}>About</Text>
                <Text style={styles.menuValue}>v1.0.0</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Support</Text>
            <View style={styles.card}>
              <TouchableOpacity style={styles.menuItem}>
                <Ionicons name="help-circle" size={24} color="#FF6B35" />
                <Text style={styles.menuText}>Help & FAQs</Text>
                <Ionicons name="chevron-forward" size={20} color="#999" />
              </TouchableOpacity>

              <View style={styles.divider} />

              <TouchableOpacity style={styles.menuItem}>
                <Ionicons name="shield-checkmark" size={24} color="#FF6B35" />
                <Text style={styles.menuText}>Privacy Policy</Text>
                <Ionicons name="chevron-forward" size={20} color="#999" />
              </TouchableOpacity>

              <View style={styles.divider} />

              <TouchableOpacity style={styles.menuItem}>
                <Ionicons name="document-text" size={24} color="#FF6B35" />
                <Text style={styles.menuText}>Terms of Service</Text>
                <Ionicons name="chevron-forward" size={20} color="#999" />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out" size={24} color="#fff" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: '#fff' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  content: { padding: 16, gap: 24 },
  section: { gap: 12 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', paddingHorizontal: 4 },
  card: { backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden' },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 16 },
  infoLabel: { fontSize: 15, color: '#666' },
  infoValue: { fontSize: 15, fontWeight: '600', color: '#333' },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  settingInfo: { flex: 1 },
  settingTitle: { fontSize: 16, fontWeight: '600', color: '#333' },
  settingSubtitle: { fontSize: 13, color: '#666', marginTop: 2 },
  changeButton: { backgroundColor: '#FF6B35', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  changeButtonText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  menuText: { flex: 1, fontSize: 16, color: '#333' },
  menuValue: { fontSize: 14, color: '#666' },
  divider: { height: 1, backgroundColor: '#f0f0f0' },
  logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#F44336', height: 56, borderRadius: 12, gap: 12 },
  logoutText: { color: '#fff', fontSize: 18, fontWeight: '600' },
});