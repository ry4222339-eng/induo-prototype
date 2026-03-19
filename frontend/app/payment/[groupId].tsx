import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';

const UPI_ID = 'ry4222339@okicici';

interface Group {
  id: string;
  product_id: string;
  current_count: number;
  required_count: number;
  status: string;
}

interface Product {
  id: string;
  name_en: string;
  name_hi: string;
  group_price: number;
  unit: string;
}

export default function PaymentScreen() {
  const { groupId } = useLocalSearchParams();
  const [group, setGroup] = useState<Group | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'cod'>('upi');
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const router = useRouter();
  const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

  useEffect(() => {
    loadData();
  }, [groupId]);

  const loadData = async () => {
    try {
      const groupRes = await fetch(`${API_URL}/api/groups/${groupId}`);
      if (groupRes.ok) {
        const groupData = await groupRes.json();
        setGroup(groupData);

        const productRes = await fetch(`${API_URL}/api/products/${groupData.product_id}`);
        if (productRes.ok) {
          const productData = await productRes.json();
          setProduct(productData);
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!user || !group || !product) return;

    setPlacing(true);
    try {
      const response = await fetch(`${API_URL}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          group_id: groupId,
          product_id: product.id,
          quantity: 1,
          amount: product.group_price,
          payment_method: paymentMethod,
        }),
      });

      if (response.ok) {
        const order = await response.json();
        Alert.alert(
          'Order Placed!',
          paymentMethod === 'upi' 
            ? 'Please complete the UPI payment. Your order will be confirmed once payment is verified.'
            : 'Your order has been placed! Pay when you receive the product.',
          [
            {
              text: 'View Orders',
              onPress: () => router.replace('/(tabs)/orders')
            }
          ]
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#FF6B35" />
      </View>
    );
  }

  if (!group || !product) {
    return (
      <View style={styles.centerContainer}>
        <Text>Data not found</Text>
      </View>
    );
  }

  const productName = language === 'hi' ? product.name_hi : product.name_en;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('payment')}</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <View style={styles.orderSummary}>
            <Text style={styles.sectionTitle}>Order Summary</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Product:</Text>
              <Text style={styles.summaryValue}>{productName}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Price:</Text>
              <Text style={styles.summaryValue}>₹{product.group_price}/{product.unit}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Quantity:</Text>
              <Text style={styles.summaryValue}>1 {product.unit}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total:</Text>
              <Text style={styles.totalValue}>₹{product.group_price}</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('selectPayment')}</Text>
            
            <TouchableOpacity 
              style={[styles.paymentOption, paymentMethod === 'upi' && styles.paymentOptionActive]}
              onPress={() => setPaymentMethod('upi')}
            >
              <View style={styles.paymentLeft}>
                <View style={[styles.radio, paymentMethod === 'upi' && styles.radioActive]}>
                  {paymentMethod === 'upi' && <View style={styles.radioDot} />}
                </View>
                <Ionicons name="card" size={24} color={paymentMethod === 'upi' ? '#FF6B35' : '#666'} />
                <Text style={[styles.paymentText, paymentMethod === 'upi' && styles.paymentTextActive]}>
                  {t('upi')}
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.paymentOption, paymentMethod === 'cod' && styles.paymentOptionActive]}
              onPress={() => setPaymentMethod('cod')}
            >
              <View style={styles.paymentLeft}>
                <View style={[styles.radio, paymentMethod === 'cod' && styles.radioActive]}>
                  {paymentMethod === 'cod' && <View style={styles.radioDot} />}
                </View>
                <Ionicons name="cash" size={24} color={paymentMethod === 'cod' ? '#FF6B35' : '#666'} />
                <Text style={[styles.paymentText, paymentMethod === 'cod' && styles.paymentTextActive]}>
                  {t('cod')}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {paymentMethod === 'upi' && (
            <View style={styles.upiDetails}>
              <Text style={styles.upiTitle}>Pay using UPI</Text>
              <Text style={styles.upiSubtitle}>Scan QR code or use UPI ID</Text>
              
              <View style={styles.qrContainer}>
                <QRCode
                  value={`upi://pay?pa=${UPI_ID}&pn=Induo&am=${product.group_price}&cu=INR`}
                  size={200}
                />
              </View>

              <View style={styles.upiIdContainer}>
                <Text style={styles.upiIdLabel}>UPI ID:</Text>
                <Text style={styles.upiId}>{UPI_ID}</Text>
              </View>

              <Text style={styles.upiNote}>
                ⚠️ After payment, your order will be verified by admin and confirmed within 24 hours.
              </Text>
            </View>
          )}

          {paymentMethod === 'cod' && (
            <View style={styles.codDetails}>
              <Ionicons name="information-circle" size={48} color="#FF6B35" />
              <Text style={styles.codTitle}>Cash on Delivery</Text>
              <Text style={styles.codDescription}>
                Pay ₹{product.group_price} when you receive the product at pickup point.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.placeOrderButton, placing && styles.buttonDisabled]}
          onPress={handlePlaceOrder}
          disabled={placing}
        >
          <Text style={styles.placeOrderText}>
            {placing ? 'Placing Order...' : `${t('placeOrder')} - ₹${product.group_price}`}
          </Text>
        </TouchableOpacity>
      </View>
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
  orderSummary: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 16,
    color: '#666',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  divider: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginVertical: 12,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  totalValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
  },
  paymentOption: {
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  paymentOptionActive: {
    borderColor: '#FF6B35',
    backgroundColor: '#FFF5F2',
  },
  paymentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioActive: {
    borderColor: '#FF6B35',
  },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FF6B35',
  },
  paymentText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  paymentTextActive: {
    color: '#FF6B35',
  },
  upiDetails: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
  },
  upiTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  upiSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 24,
  },
  qrContainer: {
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginBottom: 24,
  },
  upiIdContainer: {
    backgroundColor: '#FFF5F2',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  upiIdLabel: {
    fontSize: 14,
    color: '#666',
  },
  upiId: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  upiNote: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  codDetails: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
  },
  codTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  codDescription: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
  footer: {
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  placeOrderButton: {
    backgroundColor: '#FF6B35',
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  placeOrderText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
});
