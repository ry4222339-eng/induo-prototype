import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator, Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

interface Product {
  id: string;
  name_en: string;
  name_hi: string;
  image_base64: string;
  normal_price: number;
  group_price: number;
  group_size: number;
  category: string;
  unit: string;
  stock: number;
  active: boolean;
}

export default function ProductsScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();
  const API_URL = 'https://group-buying-hub-2.preview.emergentagent.com';

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const response = await fetch(`${API_URL}/api/products?skip=0&limit=100`);
      if (response.ok) {
        const data = await response.json();
        setProducts(data);
      }
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadProducts();
  };

  const toggleProductStatus = async (productId: string, currentStatus: boolean) => {
    try {
      const response = await fetch(`${API_URL}/api/products/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !currentStatus }),
      });

      if (response.ok) {
        Alert.alert('Success', `Product ${!currentStatus ? 'activated' : 'deactivated'}`);
        loadProducts();
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update product');
    }
  };

  const renderProduct = ({ item }: { item: Product }) => {
    const savings = Math.round(((item.normal_price - item.group_price) / item.normal_price) * 100);

    return (
      <View style={styles.productCard}>
        <Image source={{ uri: item.image_base64 }} style={styles.productImage} />
        
        <View style={styles.productInfo}>
          <View style={styles.productHeader}>
            <View style={styles.productTitles}>
              <Text style={styles.productName}>{item.name_en}</Text>
              <Text style={styles.productNameHi}>{item.name_hi}</Text>
            </View>
            <View style={[styles.statusBadge, !item.active && styles.statusInactive]}>
              <Text style={styles.statusText}>{item.active ? 'Active' : 'Inactive'}</Text>
            </View>
          </View>

          <View style={styles.priceRow}>
            <View style={styles.priceBox}>
              <Text style={styles.priceLabel}>Normal</Text>
              <Text style={styles.normalPrice}>₹{item.normal_price}</Text>
            </View>
            <Ionicons name="arrow-forward" size={20} color="#FF6B35" />
            <View style={styles.priceBox}>
              <Text style={styles.priceLabel}>Group</Text>
              <Text style={styles.groupPrice}>₹{item.group_price}</Text>
            </View>
            <View style={styles.savingsBadge}>
              <Text style={styles.savingsText}>{savings}%</Text>
            </View>
          </View>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="people" size={16} color="#666" />
              <Text style={styles.metaText}>{item.group_size} people</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="cube" size={16} color="#666" />
              <Text style={styles.metaText}>{item.stock} {item.unit}</Text>
            </View>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{item.category}</Text>
            </View>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity 
              style={[styles.actionButton, styles.editButton]}
              onPress={() => router.push(`/admin/edit-product/${item.id}` as any)}
            >
              <Ionicons name="create" size={18} color="#fff" />
              <Text style={styles.actionButtonText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.actionButton, item.active ? styles.deactivateButton : styles.activateButton]}
              onPress={() => toggleProductStatus(item.id, item.active)}
            >
              <Ionicons name={item.active ? 'close-circle' : 'checkmark-circle'} size={18} color="#fff" />
              <Text style={styles.actionButtonText}>{item.active ? 'Deactivate' : 'Activate'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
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
        <Text style={styles.headerTitle}>All Products</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => router.push('/admin/add-product' as any)}
        >
          <Ionicons name="add" size={24} color="#FF6B35" />
        </TouchableOpacity>
      </View>

      <View style={styles.statsBar}>
        <Text style={styles.statsText}>
          Total: {products.length} | Active: {products.filter(p => p.active).length}
        </Text>
      </View>

      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF6B35']} />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    gap: 16,
  },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { flex: 1, fontSize: 20, fontWeight: 'bold', color: '#333' },
  addButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  statsBar: { backgroundColor: '#FFF5F2', padding: 12 },
  statsText: { fontSize: 14, color: '#FF6B35', fontWeight: '600', textAlign: 'center' },
  list: { padding: 16, gap: 16 },
  productCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  productImage: { width: '100%', height: 150, backgroundColor: '#f0f0f0' },
  productInfo: { padding: 16 },
  productHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  productTitles: { flex: 1 },
  productName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  productNameHi: { fontSize: 13, color: '#666', marginTop: 2 },
  statusBadge: { backgroundColor: '#E8F5E9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  statusInactive: { backgroundColor: '#FFEBEE' },
  statusText: { fontSize: 11, fontWeight: '600', color: '#4CAF50' },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  priceBox: { flex: 1 },
  priceLabel: { fontSize: 11, color: '#999', marginBottom: 2 },
  normalPrice: { fontSize: 16, color: '#999', textDecorationLine: 'line-through' },
  groupPrice: { fontSize: 18, fontWeight: 'bold', color: '#FF6B35' },
  savingsBadge: { backgroundColor: '#FF6B35', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  savingsText: { fontSize: 12, fontWeight: 'bold', color: '#fff' },
  metaRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12, color: '#666' },
  categoryBadge: { backgroundColor: '#f0f0f0', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  categoryText: { fontSize: 11, color: '#666', textTransform: 'capitalize' },
  actions: { flexDirection: 'row', gap: 8 },
  actionButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 40, borderRadius: 8 },
  editButton: { backgroundColor: '#2196F3' },
  deactivateButton: { backgroundColor: '#F44336' },
  activateButton: { backgroundColor: '#4CAF50' },
  actionButtonText: { color: '#fff', fontSize: 14, fontWeight: '600' },
});