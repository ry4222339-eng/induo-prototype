import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';

interface FlashDeal {
  id: string;
  product_id: string;
  discount_percent: number;
  start_time: string;
  end_time: string;
  quantity_limit: number;
  active: boolean;
}

interface Product {
  id: string;
  name_en: string;
  normal_price: number;
}

export default function FlashDealsScreen() {
  const [deals, setDeals] = useState<FlashDeal[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [discount, setDiscount] = useState('');
  const [duration, setDuration] = useState('24');
  const [quantity, setQuantity] = useState('100');
  const router = useRouter();
  const API_URL = 'https://group-buying-hub-2.preview.emergentagent.com';

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [dealsRes, productsRes] = await Promise.all([
        fetch(`${API_URL}/api/flash-deals/active`),
        fetch(`${API_URL}/api/products`)
      ]);

      if (dealsRes.ok) {
        const dealsData = await dealsRes.json();
        setDeals(dealsData);
      }

      if (productsRes.ok) {
        const productsData = await productsRes.json();
        setProducts(productsData);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const createDeal = async () => {
    if (!selectedProduct || !discount || !duration || !quantity) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    try {
      const startTime = new Date();
      const endTime = new Date(startTime.getTime() + parseInt(duration) * 60 * 60 * 1000);

      const response = await fetch(`${API_URL}/api/flash-deals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: selectedProduct,
          discount_percent: parseFloat(discount),
          start_time: startTime.toISOString(),
          end_time: endTime.toISOString(),
          quantity_limit: parseInt(quantity),
        }),
      });

      if (response.ok) {
        Alert.alert('Success', 'Flash deal created!');
        setModalVisible(false);
        loadData();
        setSelectedProduct('');
        setDiscount('');
        setDuration('24');
        setQuantity('100');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to create deal');
    }
  };

  const renderDeal = ({ item }: { item: FlashDeal }) => {
    const product = products.find(p => p.id === item.product_id);
    const isActive = new Date(item.end_time) > new Date();
    const timeLeft = Math.max(0, Math.floor((new Date(item.end_time).getTime() - new Date().getTime()) / (1000 * 60 * 60)));

    return (
      <View style={styles.dealCard}>
        <View style={styles.dealHeader}>
          <View style={styles.flashIcon}>
            <Ionicons name="flash" size={24} color="#FF6B35" />
          </View>
          <View style={styles.dealInfo}>
            <Text style={styles.productName}>{product?.name_en || 'Unknown Product'}</Text>
            <Text style={styles.discountBig}>{item.discount_percent}% OFF</Text>
          </View>
          <View style={[styles.activeTag, !isActive && styles.inactiveTag]}>
            <Text style={styles.activeText}>{isActive ? 'LIVE' : 'ENDED'}</Text>
          </View>
        </View>

        <View style={styles.dealDetails}>
          <View style={styles.detailRow}>
            <Ionicons name="time" size={16} color="#666" />
            <Text style={styles.detailText}>
              {isActive ? `${timeLeft}h left` : 'Expired'}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="cube" size={16} color="#666" />
            <Text style={styles.detailText}>Limit: {item.quantity_limit}</Text>
          </View>
        </View>

        {product && (
          <View style={styles.pricePreview}>
            <Text style={styles.originalPrice}>₹{product.normal_price}</Text>
            <Ionicons name="arrow-forward" size={16} color="#FF6B35" />
            <Text style={styles.dealPrice}>
              ₹{(product.normal_price * (1 - item.discount_percent / 100)).toFixed(0)}
            </Text>
          </View>
        )}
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
        <Text style={styles.headerTitle}>Flash Deals</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
          <Ionicons name="add" size={24} color="#FF6B35" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={deals}
        renderItem={renderDeal}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="flash-off" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No flash deals yet</Text>
            <TouchableOpacity style={styles.createButton} onPress={() => setModalVisible(true)}>
              <Text style={styles.createButtonText}>Create Flash Deal</Text>
            </TouchableOpacity>
          </View>
        }
      />

      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Flash Deal</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={28} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.form}>
                <Text style={styles.label}>Select Product</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.productScroll}>
                  {products.map((product) => (
                    <TouchableOpacity
                      key={product.id}
                      style={[
                        styles.productChip,
                        selectedProduct === product.id && styles.productChipSelected
                      ]}
                      onPress={() => setSelectedProduct(product.id)}
                    >
                      <Text style={[
                        styles.productChipText,
                        selectedProduct === product.id && styles.productChipTextSelected
                      ]}>
                        {product.name_en}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                <Text style={styles.label}>Discount Percentage</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g., 20"
                  keyboardType="numeric"
                  value={discount}
                  onChangeText={setDiscount}
                />

                <Text style={styles.label}>Duration (hours)</Text>
                <View style={styles.durationButtons}>
                  {['6', '12', '24', '48'].map((hrs) => (
                    <TouchableOpacity
                      key={hrs}
                      style={[
                        styles.durationButton,
                        duration === hrs && styles.durationButtonActive
                      ]}
                      onPress={() => setDuration(hrs)}
                    >
                      <Text style={[
                        styles.durationButtonText,
                        duration === hrs && styles.durationButtonTextActive
                      ]}>
                        {hrs}h
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.label}>Quantity Limit</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g., 100"
                  keyboardType="numeric"
                  value={quantity}
                  onChangeText={setQuantity}
                />

                <TouchableOpacity style={styles.submitButton} onPress={createDeal}>
                  <Ionicons name="flash" size={20} color="#fff" />
                  <Text style={styles.submitButtonText}>Create Flash Deal</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#f0f0f0', gap: 16 },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { flex: 1, fontSize: 20, fontWeight: 'bold', color: '#333' },
  addButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 16, gap: 16 },
  dealCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 },
  dealHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  flashIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#FFF5F2', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  dealInfo: { flex: 1 },
  productName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  discountBig: { fontSize: 20, fontWeight: 'bold', color: '#FF6B35', marginTop: 2 },
  activeTag: { backgroundColor: '#4CAF50', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  inactiveTag: { backgroundColor: '#999' },
  activeText: { fontSize: 11, fontWeight: 'bold', color: '#fff' },
  dealDetails: { flexDirection: 'row', gap: 16, marginBottom: 12 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  detailText: { fontSize: 13, color: '#666' },
  pricePreview: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#FFF5F2', padding: 12, borderRadius: 8 },
  originalPrice: { fontSize: 16, color: '#999', textDecorationLine: 'line-through' },
  dealPrice: { fontSize: 24, fontWeight: 'bold', color: '#FF6B35' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32, marginTop: 100 },
  emptyText: { fontSize: 18, fontWeight: 'bold', color: '#999', marginTop: 16, marginBottom: 24 },
  createButton: { backgroundColor: '#FF6B35', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  createButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '90%', padding: 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  form: { gap: 16 },
  label: { fontSize: 16, fontWeight: '600', color: '#333' },
  productScroll: { maxHeight: 50 },
  productChip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, backgroundColor: '#f0f0f0', marginRight: 8 },
  productChipSelected: { backgroundColor: '#FF6B35' },
  productChipText: { fontSize: 14, color: '#666' },
  productChipTextSelected: { color: '#fff', fontWeight: '600' },
  input: { height: 48, borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, paddingHorizontal: 16, fontSize: 16 },
  durationButtons: { flexDirection: 'row', gap: 8 },
  durationButton: { flex: 1, height: 48, borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  durationButtonActive: { borderColor: '#FF6B35', backgroundColor: '#FFF5F2' },
  durationButtonText: { fontSize: 16, color: '#666' },
  durationButtonTextActive: { color: '#FF6B35', fontWeight: '600' },
  submitButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#FF6B35', height: 56, borderRadius: 12, marginTop: 8 },
  submitButtonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
});