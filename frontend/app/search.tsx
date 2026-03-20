import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../contexts/LanguageContext';

interface Product {
  id: string;
  name_en: string;
  name_hi: string;
  image_base64: string;
  normal_price: number;
  group_price: number;
  category: string;
  unit: string;
}

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [filtered, setFiltered] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const { language } = useLanguage();
  const router = useRouter();
  const API_URL = 'https://group-buying-hub-2.preview.emergentagent.com';

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [query, selectedCategory, products]);

  const loadProducts = async () => {
    try {
      const response = await fetch(`${API_URL}/api/products`);
      if (response.ok) {
        const data = await response.json();
        setProducts(data);
        setFiltered(data);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const filterProducts = () => {
    let results = products;
    
    if (selectedCategory !== 'all') {
      results = results.filter(p => p.category === selectedCategory);
    }
    
    if (query) {
      results = results.filter(p => 
        p.name_en.toLowerCase().includes(query.toLowerCase()) ||
        p.name_hi.includes(query)
      );
    }
    
    setFiltered(results);
  };

  const renderProduct = ({ item }: { item: Product }) => {
    const name = language === 'hi' ? item.name_hi : item.name_en;
    const savings = Math.round(((item.normal_price - item.group_price) / item.normal_price) * 100);

    return (
      <TouchableOpacity 
        style={styles.productCard}
        onPress={() => router.push(`/product/${item.id}` as any)}
      >
        <Image source={{ uri: item.image_base64 }} style={styles.productImage} />
        <View style={styles.productInfo}>
          <Text style={styles.productName}>{name}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.normalPrice}>₹{item.normal_price}</Text>
            <Text style={styles.groupPrice}>₹{item.group_price}</Text>
            <View style={styles.savingsBadge}>
              <Text style={styles.savingsText}>{savings}%</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const categories = ['all', 'vegetables', 'fruits', 'grocery'];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color="#999" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search products..."
            value={query}
            onChangeText={setQuery}
            autoFocus
          />
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.categoryChip, selectedCategory === cat && styles.categoryChipActive]}
            onPress={() => setSelectedCategory(cat)}
          >
            <Text style={[styles.categoryText, selectedCategory === cat && styles.categoryTextActive]}>
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filtered}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="search-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No products found</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#fff', gap: 12 },
  searchBox: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#f0f0f0', borderRadius: 12, paddingHorizontal: 12, height: 48 },
  searchInput: { flex: 1, fontSize: 16, marginLeft: 8 },
  categoryScroll: { backgroundColor: '#fff', paddingVertical: 12, paddingHorizontal: 16, maxHeight: 60 },
  categoryChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#f0f0f0', marginRight: 8 },
  categoryChipActive: { backgroundColor: '#FF6B35' },
  categoryText: { fontSize: 14, color: '#666' },
  categoryTextActive: { color: '#fff', fontWeight: '600' },
  list: { padding: 16, gap: 16 },
  productCard: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden', elevation: 2 },
  productImage: { width: 100, height: 100 },
  productInfo: { flex: 1, padding: 12, justifyContent: 'space-between' },
  productName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  normalPrice: { fontSize: 14, color: '#999', textDecorationLine: 'line-through' },
  groupPrice: { fontSize: 18, fontWeight: 'bold', color: '#FF6B35' },
  savingsBadge: { backgroundColor: '#FFF5F2', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  savingsText: { fontSize: 12, fontWeight: 'bold', color: '#FF6B35' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 64 },
  emptyText: { fontSize: 18, color: '#999', marginTop: 16 },
});