import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator, Alert, Modal, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';

interface Order {
  id: string;
  user_id: string;
  product_id: string;
  quantity: number;
  amount: number;
  payment_method: string;
  payment_status: string;
  delivery_status: string;
  pickup_point_id?: string;
  created_at: string;
}

interface Product {
  id: string;
  name_en: string;
  name_hi: string;
  unit: string;
}

interface User {
  id: string;
  name: string;
  phone: string;
}

interface PickupPoint {
  id: string;
  name: string;
  village: string;
}

export default function ManageOrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<{ [key: string]: Product }>({});
  const [users, setUsers] = useState<{ [key: string]: User }>({});
  const [pickupPoints, setPickupPoints] = useState<PickupPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const router = useRouter();
  const API_URL = 'https://group-buying-hub-2.preview.emergentagent.com';

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Load orders
      const ordersRes = await fetch(`${API_URL}/api/orders`);
      if (ordersRes.ok) {
        const ordersData = await ordersRes.json();
        setOrders(ordersData);

        // Load related data
        const productIds = [...new Set(ordersData.map((o: Order) => o.product_id))];
        const userIds = [...new Set(ordersData.map((o: Order) => o.user_id))];

        // Load products
        const productsMap: { [key: string]: Product } = {};
        await Promise.all(
          productIds.map(async (id) => {
            const res = await fetch(`${API_URL}/api/products/${id}`);
            if (res.ok) {
              const product = await res.json();
              productsMap[id] = product;
            }
          })
        );
        setProducts(productsMap);

        // Load users
        const usersMap: { [key: string]: User } = {};
        await Promise.all(
          userIds.map(async (id) => {
            const res = await fetch(`${API_URL}/api/users/${id}`);
            if (res.ok) {
              const user = await res.json();
              usersMap[id] = user;
            }
          })
        );
        setUsers(usersMap);
      }

      // Load pickup points
      const pointsRes = await fetch(`${API_URL}/api/pickup-points`);
      if (pointsRes.ok) {
        const pointsData = await pointsRes.json();
        setPickupPoints(pointsData);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const updatePaymentStatus = async (orderId: string, status: string) => {
    try {
      const response = await fetch(`${API_URL}/api/orders/${orderId}/payment-status?status=${status}`, {
        method: 'PUT',
      });

      if (response.ok) {
        Alert.alert('Success', `Payment ${status}`);
        loadData();
        setModalVisible(false);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update payment status');
    }
  };

  const updateDeliveryStatus = async (orderId: string, status: string, pickupPointId?: string) => {
    try {
      let url = `${API_URL}/api/orders/${orderId}/delivery-status?status=${status}`;
      if (pickupPointId) {
        url += `&pickup_point_id=${pickupPointId}`;
      }

      const response = await fetch(url, {
        method: 'PUT',
      });

      if (response.ok) {
        Alert.alert('Success', `Delivery status updated to ${status}`);
        loadData();
        setModalVisible(false);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update delivery status');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified':
      case 'delivered':
        return '#4CAF50';
      case 'pending':
        return '#FF9800';
      case 'assigned':
        return '#2196F3';
      case 'failed':
        return '#F44336';
      default:
        return '#999';
    }
  };

  const renderOrderCard = ({ item }: { item: Order }) => {
    const product = products[item.product_id];
    const user = users[item.user_id];

    return (
      <TouchableOpacity
        style={styles.orderCard}
        onPress={() => {
          setSelectedOrder(item);
          setModalVisible(true);
        }}
      >
        <View style={styles.orderHeader}>
          <View style={styles.orderIdContainer}>
            <Text style={styles.orderId}>#{item.id.substring(0, 8)}</Text>
            <Text style={styles.orderDate}>
              {format(new Date(item.created_at), 'dd MMM, HH:mm')}
            </Text>
          </View>
          <Text style={styles.orderAmount}>₹{item.amount}</Text>
        </View>

        {user && (
          <View style={styles.userInfo}>
            <Ionicons name="person" size={16} color="#666" />
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userPhone}>{user.phone}</Text>
          </View>
        )}

        {product && (
          <View style={styles.productInfo}>
            <Ionicons name="cube" size={16} color="#666" />
            <Text style={styles.productName}>{product.name_en}</Text>
            <Text style={styles.quantity}>{item.quantity} {product.unit}</Text>
          </View>
        )}

        <View style={styles.statusContainer}>
          <View style={styles.statusBadge}>
            <View style={[styles.statusDot, { backgroundColor: getStatusColor(item.payment_status) }]} />
            <Text style={styles.statusLabel}>Payment:</Text>
            <Text style={[styles.statusValue, { color: getStatusColor(item.payment_status) }]}>
              {item.payment_status}
            </Text>
          </View>

          <View style={styles.statusBadge}>
            <View style={[styles.statusDot, { backgroundColor: getStatusColor(item.delivery_status) }]} />
            <Text style={styles.statusLabel}>Delivery:</Text>
            <Text style={[styles.statusValue, { color: getStatusColor(item.delivery_status) }]}>
              {item.delivery_status}
            </Text>
          </View>
        </View>

        <View style={styles.paymentMethod}>
          <Ionicons 
            name={item.payment_method === 'upi' ? 'card' : 'cash'} 
            size={16} 
            color="#FF6B35" 
          />
          <Text style={styles.paymentMethodText}>
            {item.payment_method === 'upi' ? 'UPI Payment' : 'Cash on Delivery'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderOrderModal = () => {
    if (!selectedOrder) return null;

    const product = products[selectedOrder.product_id];
    const user = users[selectedOrder.user_id];
    const pickupPoint = pickupPoints.find(p => p.id === selectedOrder.pickup_point_id);

    return (
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Order Details</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={28} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Order Information</Text>
                <Text style={styles.modalText}>Order ID: #{selectedOrder.id.substring(0, 12)}</Text>
                <Text style={styles.modalText}>Amount: ₹{selectedOrder.amount}</Text>
                <Text style={styles.modalText}>
                  Date: {format(new Date(selectedOrder.created_at), 'dd MMM yyyy, HH:mm')}
                </Text>
              </View>

              {user && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Customer Details</Text>
                  <Text style={styles.modalText}>Name: {user.name}</Text>
                  <Text style={styles.modalText}>Phone: {user.phone}</Text>
                </View>
              )}

              {product && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Product Details</Text>
                  <Text style={styles.modalText}>{product.name_en}</Text>
                  <Text style={styles.modalText}>Quantity: {selectedOrder.quantity} {product.unit}</Text>
                </View>
              )}

              {pickupPoint && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Pickup Point</Text>
                  <Text style={styles.modalText}>{pickupPoint.name}</Text>
                  <Text style={styles.modalText}>{pickupPoint.village}</Text>
                </View>
              )}

              {selectedOrder.payment_status === 'pending' && selectedOrder.payment_method === 'upi' && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Payment Verification</Text>
                  <Text style={styles.modalNote}>Verify payment received on UPI: ry4222339@okicici</Text>
                  <View style={styles.buttonRow}>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.verifyButton]}
                      onPress={() => updatePaymentStatus(selectedOrder.id, 'verified')}
                    >
                      <Ionicons name="checkmark-circle" size={20} color="#fff" />
                      <Text style={styles.actionButtonText}>Verify Payment</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.rejectButton]}
                      onPress={() => updatePaymentStatus(selectedOrder.id, 'failed')}
                    >
                      <Ionicons name="close-circle" size={20} color="#fff" />
                      <Text style={styles.actionButtonText}>Reject</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {selectedOrder.payment_status === 'verified' && selectedOrder.delivery_status === 'pending' && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Assign Delivery</Text>
                  {pickupPoints.map((point) => (
                    <TouchableOpacity
                      key={point.id}
                      style={styles.pickupPointOption}
                      onPress={() => updateDeliveryStatus(selectedOrder.id, 'assigned', point.id)}
                    >
                      <Ionicons name="location" size={20} color="#FF6B35" />
                      <View style={styles.pickupPointInfo}>
                        <Text style={styles.pickupPointName}>{point.name}</Text>
                        <Text style={styles.pickupPointVillage}>{point.village}</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={20} color="#999" />
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {selectedOrder.delivery_status === 'assigned' && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Mark as Delivered</Text>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.deliveredButton]}
                    onPress={() => updateDeliveryStatus(selectedOrder.id, 'delivered')}
                  >
                    <Ionicons name="checkmark-done" size={20} color="#fff" />
                    <Text style={styles.actionButtonText}>Mark Delivered</Text>
                  </TouchableOpacity>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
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
        <Text style={styles.headerTitle}>Manage Orders</Text>
        <View style={styles.headerBadge}>
          <Text style={styles.headerBadgeText}>{orders.length}</Text>
        </View>
      </View>

      <View style={styles.filterBar}>
        <Text style={styles.filterLabel}>
          Pending Verification: {orders.filter(o => o.payment_status === 'pending').length}
        </Text>
      </View>

      {orders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="cart-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>No orders yet</Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          renderItem={renderOrderCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF6B35']} />
          }
        />
      )}

      {renderOrderModal()}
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
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  headerBadge: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  headerBadgeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  filterBar: {
    backgroundColor: '#FFF5F2',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  filterLabel: {
    fontSize: 14,
    color: '#FF6B35',
    fontWeight: '600',
  },
  list: {
    padding: 16,
    gap: 16,
  },
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  orderIdContainer: {
    flex: 1,
  },
  orderId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  orderDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  orderAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  userName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  userPhone: {
    fontSize: 12,
    color: '#666',
  },
  productInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  productName: {
    flex: 1,
    fontSize: 14,
    color: '#666',
  },
  quantity: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  statusContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  statusBadge: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#f8f8f8',
    padding: 8,
    borderRadius: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusLabel: {
    fontSize: 11,
    color: '#999',
  },
  statusValue: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  paymentMethodText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF6B35',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#999',
    marginTop: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  modalSection: {
    marginBottom: 24,
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  modalText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
  },
  modalNote: {
    fontSize: 13,
    color: '#FF6B35',
    backgroundColor: '#FFF5F2',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: 12,
  },
  verifyButton: {
    backgroundColor: '#4CAF50',
  },
  rejectButton: {
    backgroundColor: '#F44336',
  },
  deliveredButton: {
    backgroundColor: '#4CAF50',
    width: '100%',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  pickupPointOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    marginBottom: 12,
  },
  pickupPointInfo: {
    flex: 1,
  },
  pickupPointName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  pickupPointVillage: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
});
