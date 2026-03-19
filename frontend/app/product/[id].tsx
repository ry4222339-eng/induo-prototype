import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Alert, ActivityIndicator, Linking } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';

interface Product {
  id: string;
  name_en: string;
  name_hi: string;
  description_en: string;
  description_hi: string;
  image_base64: string;
  normal_price: number;
  group_price: number;
  group_size: number;
  category: string;
  unit: string;
}

interface Group {
  id: string;
  product_id: string;
  current_count: number;
  required_count: number;
  status: string;
  members: string[];
  expires_at: string;
}

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const router = useRouter();
  const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

  useEffect(() => {
    loadProductAndGroups();
  }, [id]);

  const loadProductAndGroups = async () => {
    try {
      const [productRes, groupsRes] = await Promise.all([
        fetch(`${API_URL}/api/products/${id}`),
        fetch(`${API_URL}/api/groups/product/${id}?status=active`)
      ]);

      if (productRes.ok) {
        const productData = await productRes.json();
        setProduct(productData);
      }

      if (groupsRes.ok) {
        const groupsData = await groupsRes.json();
        setGroups(groupsData);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGroup = async () => {
    if (!user) return;

    setCreating(true);
    try {
      const response = await fetch(`${API_URL}/api/groups`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: id,
          user_id: user.id
        }),
      });

      if (response.ok) {
        const newGroup = await response.json();
        Alert.alert('Success', 'Group created! Share with friends to complete it.');
        loadProductAndGroups();
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to create group');
    } finally {
      setCreating(false);
    }
  };

  const handleJoinGroup = async (groupId: string) => {
    if (!user) return;

    try {
      const response = await fetch(`${API_URL}/api/groups/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          group_id: groupId,
          user_id: user.id
        }),
      });

      if (response.ok) {
        const result = await response.json();
        if (result.group.status === 'completed') {
          Alert.alert('Group Complete!', 'You can now proceed to payment.', [
            { text: 'OK', onPress: () => router.push(`/payment/${groupId}` as any) }
          ]);
        } else {
          Alert.alert('Joined!', 'Share with more friends to complete the group.');
        }
        loadProductAndGroups();
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to join group');
    }
  };

  const handleShareWhatsApp = (group: Group) => {
    if (!product) return;
    
    const name = language === 'hi' ? product.name_hi : product.name_en;
    const message = language === 'hi' 
      ? `मुझे ${name} ₹${product.group_price}/${product.unit} पर खरीदने में शामिल हों!\n\nबचत: ₹${product.normal_price - product.group_price}\n\nJoin: https://group-buying-hub-2.preview.emergentagent.com/product/${product.id}?group=${group.id}`
      : `Join my group to buy ${name} at ₹${product.group_price}/${product.unit}!\n\nSave: ₹${product.normal_price - product.group_price}\n\nJoin: https://group-buying-hub-2.preview.emergentagent.com/product/${product.id}?group=${group.id}`;
    
    const whatsappUrl = `whatsapp://send?text=${encodeURIComponent(message)}`;
    Linking.openURL(whatsappUrl).catch(() => {
      Alert.alert('Error', 'WhatsApp is not installed');
    });
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#FF6B35" />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.centerContainer}>
        <Text>Product not found</Text>
      </View>
    );
  }

  const name = language === 'hi' ? product.name_hi : product.name_en;
  const description = language === 'hi' ? product.description_hi : product.description_en;
  const savings = Math.round(((product.normal_price - product.group_price) / product.normal_price) * 100);
  const userGroups = groups.filter(g => g.members.includes(user?.id || ''));

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Image 
          source={{ uri: product.image_base64 }} 
          style={styles.productImage}
          resizeMode="cover"
        />

        <View style={styles.content}>
          <Text style={styles.productName}>{name}</Text>
          <Text style={styles.description}>{description}</Text>

          <View style={styles.priceCard}>
            <View style={styles.priceRow}>
              <View style={styles.priceColumn}>
                <Text style={styles.priceLabel}>{t('normalPrice')}</Text>
                <Text style={styles.normalPrice}>₹{product.normal_price}/{product.unit}</Text>
              </View>
              <Ionicons name="arrow-forward" size={28} color="#FF6B35" />
              <View style={styles.priceColumn}>
                <Text style={styles.priceLabel}>{t('groupPrice')}</Text>
                <Text style={styles.groupPrice}>₹{product.group_price}/{product.unit}</Text>
              </View>
            </View>
            
            <View style={styles.savingsBanner}>
              <Text style={styles.savingsText}>{t('save')} {savings}% (₹{product.normal_price - product.group_price})</Text>
            </View>

            <View style={styles.groupInfo}>
              <Ionicons name="people" size={20} color="#666" />
              <Text style={styles.groupInfoText}>
                Need {product.group_size} people to unlock this price
              </Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Active Groups</Text>
            {groups.length === 0 ? (
              <View style={styles.emptyGroups}>
                <Text style={styles.emptyText}>No active groups yet</Text>
                <Text style={styles.emptySubtext}>Be the first to create one!</Text>
              </View>
            ) : (
              groups.map((group) => (
                <View key={group.id} style={styles.groupCard}>
                  <View style={styles.groupProgress}>
                    <View style={styles.progressBar}>
                      <View 
                        style={[
                          styles.progressFill, 
                          { width: `${(group.current_count / group.required_count) * 100}%` }
                        ]} 
                      />
                    </View>
                    <Text style={styles.progressText}>
                      {group.current_count}/{group.required_count} joined • {group.required_count - group.current_count} {t('moreNeeded')}
                    </Text>
                  </View>

                  <View style={styles.groupActions}>
                    {group.status === 'completed' && group.members.includes(user?.id || '') ? (
                      <TouchableOpacity 
                        style={styles.purchaseButton}
                        onPress={() => router.push(`/payment/${group.id}` as any)}
                      >
                        <Ionicons name="cart" size={20} color="#fff" />
                        <Text style={styles.purchaseButtonText}>Proceed to Payment</Text>
                      </TouchableOpacity>
                    ) : group.members.includes(user?.id || '') ? (
                      <>
                        <View style={styles.joinedBadge}>
                          <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                          <Text style={styles.joinedText}>Joined</Text>
                        </View>
                        <TouchableOpacity 
                          style={styles.whatsappButton}
                          onPress={() => handleShareWhatsApp(group)}
                        >
                          <Ionicons name="logo-whatsapp" size={20} color="#fff" />
                        </TouchableOpacity>
                      </>
                    ) : (
                      <TouchableOpacity 
                        style={styles.joinButton}
                        onPress={() => handleJoinGroup(group.id)}
                      >
                        <Text style={styles.joinButtonText}>{t('joinGroup')}</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.createButton, creating && styles.buttonDisabled]}
          onPress={handleCreateGroup}
          disabled={creating}
        >
          <Ionicons name="add-circle" size={24} color="#fff" />
          <Text style={styles.createButtonText}>
            {creating ? 'Creating...' : t('createGroup')}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    padding: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  productImage: {
    width: '100%',
    height: 300,
    backgroundColor: '#f0f0f0',
  },
  content: {
    padding: 16,
  },
  productName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 16,
  },
  priceCard: {
    backgroundColor: '#FFF5F2',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  priceColumn: {
    flex: 1,
  },
  priceLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  normalPrice: {
    fontSize: 20,
    color: '#999',
    textDecorationLine: 'line-through',
  },
  groupPrice: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  savingsBanner: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 12,
  },
  savingsText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
  },
  groupInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  groupInfoText: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  emptyGroups: {
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
  groupCard: {
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  groupProgress: {
    marginBottom: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FF6B35',
  },
  progressText: {
    fontSize: 14,
    color: '#666',
  },
  groupActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  joinedBadge: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
  },
  joinedText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4CAF50',
  },
  whatsappButton: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#25D366',
    justifyContent: 'center',
    alignItems: 'center',
  },
  joinButton: {
    flex: 1,
    backgroundColor: '#FF6B35',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  joinButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  purchaseButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  purchaseButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  footer: {
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF6B35',
    height: 56,
    borderRadius: 12,
    gap: 12,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  createButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
});
