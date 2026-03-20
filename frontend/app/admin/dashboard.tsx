import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

interface Stats {
  total_users: number;
  total_products: number;
  total_orders: number;
  completed_groups: number;
  active_groups: number;
  total_revenue: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();
  const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const response = await fetch(`${API_URL}/api/admin/stats`);
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadStats();
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#FF6B35" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Admin Dashboard</Text>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF6B35']} />
        }
      >
        <View style={styles.content}>
          <View style={styles.statsGrid}>
            <View style={[styles.statCard, { backgroundColor: '#FFE0B2' }]}>
              <Ionicons name="people" size={32} color="#FF6B35" />
              <Text style={styles.statValue}>{stats?.total_users || 0}</Text>
              <Text style={styles.statLabel}>Total Users</Text>
            </View>

            <View style={[styles.statCard, { backgroundColor: '#C8E6C9' }]}>
              <Ionicons name="cube" size={32} color="#4CAF50" />
              <Text style={styles.statValue}>{stats?.total_products || 0}</Text>
              <Text style={styles.statLabel}>Products</Text>
            </View>

            <View style={[styles.statCard, { backgroundColor: '#BBDEFB' }]}>
              <Ionicons name="cart" size={32} color="#2196F3" />
              <Text style={styles.statValue}>{stats?.total_orders || 0}</Text>
              <Text style={styles.statLabel}>Total Orders</Text>
            </View>

            <View style={[styles.statCard, { backgroundColor: '#F8BBD0' }]}>
              <Ionicons name="cash" size={32} color="#E91E63" />
              <Text style={styles.statValue}>₹{stats?.total_revenue || 0}</Text>
              <Text style={styles.statLabel}>Revenue</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Groups</Text>
            <View style={styles.groupStats}>
              <View style={styles.groupStat}>
                <Text style={styles.groupStatValue}>{stats?.active_groups || 0}</Text>
                <Text style={styles.groupStatLabel}>Active</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.groupStat}>
                <Text style={styles.groupStatValue}>{stats?.completed_groups || 0}</Text>
                <Text style={styles.groupStatLabel}>Completed</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => router.push('/admin/add-product' as any)}
            >
              <Ionicons name="add-circle" size={24} color="#FF6B35" />
              <Text style={styles.actionText}>Add New Product</Text>
              <Ionicons name="chevron-forward" size={24} color="#999" />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => router.push('/admin/products' as any)}
            >
              <Ionicons name="cube" size={24} color="#FF6B35" />
              <Text style={styles.actionText}>Manage Products</Text>
              <Ionicons name="chevron-forward" size={24} color="#999" />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => router.push('/admin/manage-orders' as any)}
            >
              <Ionicons name="list" size={24} color="#FF6B35" />
              <Text style={styles.actionText}>Manage Orders</Text>
              <Ionicons name="chevron-forward" size={24} color="#999" />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => router.push('/admin/flash-deals' as any)}
            >
              <Ionicons name="flash" size={24} color="#FF6B35" />
              <Text style={styles.actionText}>Flash Deals</Text>
              <Ionicons name="chevron-forward" size={24} color="#999" />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => router.push('/admin/pickup-points-manage' as any)}
            >
              <Ionicons name="location" size={24} color="#FF6B35" />
              <Text style={styles.actionText}>Pickup Points</Text>
              <Ionicons name="chevron-forward" size={24} color="#999" />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    gap: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  content: {
    padding: 16,
    gap: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  groupStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  groupStat: {
    flex: 1,
    alignItems: 'center',
  },
  groupStatValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  groupStatLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  divider: {
    width: 1,
    height: 40,
    backgroundColor: '#E0E0E0',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    gap: 12,
  },
  actionText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
  },
});
