import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';

interface Order {
  id: string;
  user_id: string;
  group_id: string;
  product_id: string;
  amount: number;
  quantity: number;
  payment_method: string;
  payment_status: string;
  delivery_status: string;
  pickup_point_id?: string;
  created_at: string;
}

interface Product {
  name_en: string;
  unit: string;
  image_base64: string;
}

interface PickupPoint {
  name: string;
  address: string;
  village: string;
  agent_name: string;
  agent_phone: string;
}

export default function OrderDetailScreen() {
  const { orderId } = useLocalSearchParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [pickupPoint, setPickupPoint] = useState<PickupPoint | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const API_URL = 'https://group-buying-hub-2.preview.emergentagent.com';

  useEffect(() => {
    loadOrderDetails();
  }, [orderId]);

  const loadOrderDetails = async () => {
    try {
      const orderRes = await fetch(`${API_URL}/api/orders/${orderId}`);
      if (orderRes.ok) {
        const orderData = await response.json();
        setOrder(orderData);

        const productRes = await fetch(`${API_URL}/api/products/${orderData.product_id}`);
        if (productRes.ok) {
          setProduct(await productRes.json());
        }

        if (orderData.pickup_point_id) {
          const pointRes = await fetch(`${API_URL}/api/pickup-points/${orderData.pickup_point_id}`);
          if (pointRes.ok) {
            setPickupPoint(await pointRes.json());
          }
        }
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#FF6B35" />
      </View>
    );
  }

  if (!order) return null;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified': case 'delivered': return 'checkmark-circle';
      case 'pending': return 'time';
      case 'assigned': return 'car';
      default: return 'alert-circle';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified': case 'delivered': return '#4CAF50';
      case 'pending': return '#FF9800';
      case 'assigned': return '#2196F3';
      default: return '#F44336';
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order Details</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <View style={styles.orderIdCard}>
            <Text style={styles.orderIdLabel}>Order ID</Text>
            <Text style={styles.orderId}>#{order.id.substring(0, 12)}</Text>
            <Text style={styles.orderDate}>
              {format(new Date(order.created_at), 'dd MMM yyyy, hh:mm a')}
            </Text>
          </View>

          {product && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Product</Text>
              <View style={styles.productCard}>
                <Image source={{ uri: product.image_base64 }} style={styles.productImage} />
                <View style={styles.productInfo}>
                  <Text style={styles.productName}>{product.name_en}</Text>
                  <Text style={styles.productQuantity}>{order.quantity} {product.unit}</Text>
                  <Text style={styles.productPrice}>₹{order.amount}</Text>
                </View>
              </View>
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payment</Text>
            <View style={styles.statusCard}>
              <View style={styles.statusRow}>
                <View style={styles.statusLeft}>
                  <Ionicons 
                    name={order.payment_method === 'upi' ? 'card' : 'cash'} 
                    size={24} 
                    color="#666" 
                  />
                  <Text style={styles.statusLabel}>
                    {order.payment_method === 'upi' ? 'UPI Payment' : 'Cash on Delivery'}
                  </Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.payment_status) }]}>
                  <Ionicons name={getStatusIcon(order.payment_status)} size={16} color="#fff" />
                  <Text style={styles.statusText}>{order.payment_status}</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Delivery</Text>
            <View style={styles.deliveryCard}>
              <View style={styles.statusRow}>
                <View style={styles.statusLeft}>
                  <Ionicons name="location" size={24} color="#666" />
                  <Text style={styles.statusLabel}>Delivery Status</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.delivery_status) }]}>
                  <Ionicons name={getStatusIcon(order.delivery_status)} size={16} color="#fff" />
                  <Text style={styles.statusText}>{order.delivery_status}</Text>
                </View>
              </View>

              {pickupPoint && (
                <View style={styles.pickupInfo}>
                  <View style={styles.pickupHeader}>
                    <Ionicons name="pin" size={20} color="#FF6B35" />
                    <Text style={styles.pickupTitle}>Pickup Location</Text>
                  </View>
                  <Text style={styles.pickupName}>{pickupPoint.name}</Text>
                  <Text style={styles.pickupAddress}>{pickupPoint.address}, {pickupPoint.village}</Text>
                  <View style={styles.agentInfo}>
                    <Ionicons name="person" size={16} color="#666" />
                    <Text style={styles.agentText}>{pickupPoint.agent_name}</Text>
                    <Ionicons name="call" size={16} color="#666" style={{ marginLeft: 12 }} />
                    <Text style={styles.agentText}>{pickupPoint.agent_phone}</Text>
                  </View>
                </View>
              )}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Order Timeline</Text>
            <View style={styles.timeline}>
              <View style={styles.timelineItem}>
                <View style={styles.timelineDotActive} />
                <View style={styles.timelineContent}>
                  <Text style={styles.timelineTitle}>Order Placed</Text>
                  <Text style={styles.timelineDate}>{format(new Date(order.created_at), 'dd MMM, HH:mm')}</Text>
                </View>
              </View>

              <View style={styles.timelineLine} />

              <View style={styles.timelineItem}>
                <View style={[styles.timelineDot, order.payment_status === 'verified' && styles.timelineDotActive]} />
                <View style={styles.timelineContent}>
                  <Text style={styles.timelineTitle}>Payment {order.payment_status === 'verified' ? 'Verified' : 'Pending'}</Text>
                  {order.payment_status === 'verified' && (
                    <Text style={styles.timelineDate}>Verified</Text>
                  )}
                </View>
              </View>

              <View style={styles.timelineLine} />

              <View style={styles.timelineItem}>
                <View style={[styles.timelineDot, order.delivery_status === 'delivered' && styles.timelineDotActive]} />
                <View style={styles.timelineContent}>
                  <Text style={styles.timelineTitle}>Delivered</Text>
                  {order.delivery_status === 'delivered' && (
                    <Text style={styles.timelineDate}>Completed</Text>
                  )}
                </View>
              </View>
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
  orderIdCard: { backgroundColor: '#FF6B35', borderRadius: 16, padding: 24, alignItems: 'center' },
  orderIdLabel: { fontSize: 14, color: '#fff', opacity: 0.9 },
  orderId: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginVertical: 8 },
  orderDate: { fontSize: 14, color: '#fff', opacity: 0.9 },
  section: { gap: 12 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  productCard: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 12, padding: 16, gap: 16 },
  productImage: { width: 80, height: 80, borderRadius: 8 },
  productInfo: { flex: 1, justifyContent: 'center' },
  productName: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  productQuantity: { fontSize: 14, color: '#666', marginBottom: 4 },
  productPrice: { fontSize: 20, fontWeight: 'bold', color: '#FF6B35' },
  statusCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16 },
  deliveryCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16 },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  statusLabel: { fontSize: 16, color: '#333', fontWeight: '600' },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  statusText: { color: '#fff', fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  pickupInfo: { marginTop: 16, padding: 16, backgroundColor: '#FFF5F2', borderRadius: 12 },
  pickupHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  pickupTitle: { fontSize: 16, fontWeight: 'bold', color: '#FF6B35' },
  pickupName: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 4 },
  pickupAddress: { fontSize: 14, color: '#666', marginBottom: 12 },
  agentInfo: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  agentText: { fontSize: 14, color: '#666' },
  timeline: { backgroundColor: '#fff', borderRadius: 12, padding: 16 },
  timelineItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  timelineDot: { width: 16, height: 16, borderRadius: 8, backgroundColor: '#E0E0E0', marginTop: 2 },
  timelineDotActive: { width: 16, height: 16, borderRadius: 8, backgroundColor: '#4CAF50', marginTop: 2 },
  timelineContent: { flex: 1 },
  timelineTitle: { fontSize: 16, fontWeight: '600', color: '#333' },
  timelineDate: { fontSize: 13, color: '#666', marginTop: 2 },
  timelineLine: { width: 2, height: 24, backgroundColor: '#E0E0E0', marginLeft: 7, marginVertical: 4 },
});