import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { format, subDays } from 'date-fns';

export default function AnalyticsScreen() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();
  const API_URL = 'https://group-buying-hub-2.preview.emergentagent.com';

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const response = await fetch(`${API_URL}/api/admin/stats`);
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#FF6B35" />
      </View>
    );
  }

  const conversionRate = stats?.total_users ? ((stats.completed_groups / stats.total_users) * 100).toFixed(1) : 0;
  const avgOrderValue = stats?.total_orders ? (stats.total_revenue / stats.total_orders).toFixed(0) : 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Analytics</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadAnalytics} colors={['#FF6B35']} />}
      >
        <View style={styles.content}>
          <View style={styles.revenueCard}>
            <Text style={styles.revenueLabel}>Total Revenue</Text>
            <Text style={styles.revenueAmount}>₹{stats?.total_revenue || 0}</Text>
            <Text style={styles.revenueSubtext}>{stats?.total_orders || 0} orders completed</Text>
          </View>

          <View style={styles.metricsGrid}>
            <View style={styles.metricCard}>
              <View style={styles.metricIcon}>
                <Ionicons name="people" size={32} color="#2196F3" />
              </View>
              <Text style={styles.metricValue}>{stats?.total_users || 0}</Text>
              <Text style={styles.metricLabel}>Total Users</Text>
            </View>

            <View style={styles.metricCard}>
              <View style={styles.metricIcon}>
                <Ionicons name="cart" size={32} color="#4CAF50" />
              </View>
              <Text style={styles.metricValue}>{stats?.total_orders || 0}</Text>
              <Text style={styles.metricLabel}>Total Orders</Text>
            </View>

            <View style={styles.metricCard}>
              <View style={styles.metricIcon}>
                <Ionicons name="trending-up" size={32} color="#FF6B35" />
              </View>
              <Text style={styles.metricValue}>{conversionRate}%</Text>
              <Text style={styles.metricLabel}>Conversion</Text>
            </View>

            <View style={styles.metricCard}>
              <View style={styles.metricIcon}>
                <Ionicons name="cash" size={32} color="#9C27B0" />
              </View>
              <Text style={styles.metricValue}>₹{avgOrderValue}</Text>
              <Text style={styles.metricLabel}>Avg Order</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Group Activity</Text>
            <View style={styles.activityCard}>
              <View style={styles.activityRow}>
                <Text style={styles.activityLabel}>Active Groups</Text>
                <Text style={styles.activityValue}>{stats?.active_groups || 0}</Text>
              </View>
              <View style={styles.activityRow}>
                <Text style={styles.activityLabel}>Completed Groups</Text>
                <Text style={styles.activityValue}>{stats?.completed_groups || 0}</Text>
              </View>
              <View style={styles.activityRow}>
                <Text style={styles.activityLabel}>Success Rate</Text>
                <Text style={styles.activityValue}>
                  {stats?.active_groups ? ((stats.completed_groups / (stats.active_groups + stats.completed_groups)) * 100).toFixed(0) : 0}%
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Product Performance</Text>
            <View style={styles.productCard}>
              <View style={styles.productRow}>
                <Text style={styles.productLabel}>Total Products</Text>
                <Text style={styles.productValue}>{stats?.total_products || 0}</Text>
              </View>
              <View style={styles.productRow}>
                <Text style={styles.productLabel}>Products in Stock</Text>
                <Text style={styles.productValue}>{stats?.total_products || 0}</Text>
              </View>
            </View>
          </View>

          <View style={styles.insightCard}>
            <Ionicons name="bulb" size={24} color="#FF6B35" />
            <View style={styles.insightContent}>
              <Text style={styles.insightTitle}>Business Insight</Text>
              <Text style={styles.insightText}>
                Your group completion rate is strong! Focus on increasing WhatsApp shares to grow faster.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: '#fff' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  content: { padding: 16, gap: 16 },
  revenueCard: { backgroundColor: '#FF6B35', borderRadius: 16, padding: 24, alignItems: 'center' },
  revenueLabel: { fontSize: 16, color: '#fff', opacity: 0.9 },
  revenueAmount: { fontSize: 48, fontWeight: 'bold', color: '#fff', marginVertical: 8 },
  revenueSubtext: { fontSize: 14, color: '#fff', opacity: 0.9 },
  metricsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  metricCard: { flex: 1, minWidth: '47%', backgroundColor: '#fff', borderRadius: 12, padding: 16, alignItems: 'center' },
  metricIcon: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#f0f0f0', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  metricValue: { fontSize: 28, fontWeight: 'bold', color: '#333' },
  metricLabel: { fontSize: 13, color: '#666', marginTop: 4 },
  section: { gap: 12 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  activityCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16 },
  activityRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  activityLabel: { fontSize: 15, color: '#666' },
  activityValue: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  productCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16 },
  productRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  productLabel: { fontSize: 15, color: '#666' },
  productValue: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  insightCard: { flexDirection: 'row', backgroundColor: '#FFF5F2', borderRadius: 12, padding: 16, gap: 12, borderWidth: 1, borderColor: '#FF6B35' },
  insightContent: { flex: 1 },
  insightTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  insightText: { fontSize: 14, color: '#666', lineHeight: 20 },
});