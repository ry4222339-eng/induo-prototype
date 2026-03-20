import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, Image, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

export default function EditProductScreen() {
  const { id } = useLocalSearchParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [nameEn, setNameEn] = useState('');
  const [nameHi, setNameHi] = useState('');
  const [descEn, setDescEn] = useState('');
  const [descHi, setDescHi] = useState('');
  const [normalPrice, setNormalPrice] = useState('');
  const [groupPrice, setGroupPrice] = useState('');
  const [groupSize, setGroupSize] = useState('');
  const [stock, setStock] = useState('');
  const [imageBase64, setImageBase64] = useState('');
  const [category, setCategory] = useState('vegetables');
  const [unit, setUnit] = useState('kg');
  const router = useRouter();
  const API_URL = 'https://group-buying-hub-2.preview.emergentagent.com';

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    try {
      const response = await fetch(`${API_URL}/api/products/${id}`);
      if (response.ok) {
        const product = await response.json();
        setNameEn(product.name_en);
        setNameHi(product.name_hi);
        setDescEn(product.description_en);
        setDescHi(product.description_hi);
        setNormalPrice(product.normal_price.toString());
        setGroupPrice(product.group_price.toString());
        setGroupSize(product.group_size.toString());
        setStock(product.stock.toString());
        setImageBase64(product.image_base64);
        setCategory(product.category);
        setUnit(product.unit);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      setImageBase64(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch(`${API_URL}/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name_en: nameEn,
          name_hi: nameHi,
          description_en: descEn,
          description_hi: descHi,
          normal_price: parseFloat(normalPrice),
          group_price: parseFloat(groupPrice),
          group_size: parseInt(groupSize),
          stock: parseInt(stock),
          image_base64: imageBase64,
          category,
          unit,
        }),
      });

      if (response.ok) {
        Alert.alert('Success', 'Product updated!', [
          { text: 'OK', onPress: () => router.back() }
        ]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update product');
    } finally {
      setSaving(false);
    }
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
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Product</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
          <Image source={{ uri: imageBase64 }} style={styles.image} />
          <View style={styles.imageOverlay}>
            <Ionicons name="camera" size={32} color="#fff" />
            <Text style={styles.imageOverlayText}>Change Image</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.section}>
          <Text style={styles.label}>Product Name (English)</Text>
          <TextInput style={styles.input} value={nameEn} onChangeText={setNameEn} />
          
          <Text style={styles.label}>Product Name (Hindi)</Text>
          <TextInput style={styles.input} value={nameHi} onChangeText={setNameHi} />
          
          <Text style={styles.label}>Description (English)</Text>
          <TextInput style={[styles.input, styles.textArea]} value={descEn} onChangeText={setDescEn} multiline />
          
          <Text style={styles.label}>Description (Hindi)</Text>
          <TextInput style={[styles.input, styles.textArea]} value={descHi} onChangeText={setDescHi} multiline />
          
          <View style={styles.row}>
            <View style={styles.flex}>
              <Text style={styles.label}>Normal Price</Text>
              <TextInput style={styles.input} value={normalPrice} onChangeText={setNormalPrice} keyboardType="numeric" />
            </View>
            <View style={styles.flex}>
              <Text style={styles.label}>Group Price</Text>
              <TextInput style={styles.input} value={groupPrice} onChangeText={setGroupPrice} keyboardType="numeric" />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.flex}>
              <Text style={styles.label}>Group Size</Text>
              <TextInput style={styles.input} value={groupSize} onChangeText={setGroupSize} keyboardType="numeric" />
            </View>
            <View style={styles.flex}>
              <Text style={styles.label}>Stock</Text>
              <TextInput style={styles.input} value={stock} onChangeText={setStock} keyboardType="numeric" />
            </View>
          </View>

          <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={saving}>
            <Text style={styles.saveButtonText}>{saving ? 'Saving...' : 'Save Changes'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#fff', gap: 16 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  content: { flex: 1 },
  imageButton: { width: '100%', height: 200, position: 'relative' },
  image: { width: '100%', height: '100%' },
  imageOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  imageOverlayText: { color: '#fff', fontSize: 14, marginTop: 8 },
  section: { padding: 16, gap: 12 },
  label: { fontSize: 14, fontWeight: '600', color: '#333' },
  input: { height: 48, borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, paddingHorizontal: 16, fontSize: 16, backgroundColor: '#fff' },
  textArea: { height: 80, paddingTop: 12, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: 12 },
  flex: { flex: 1 },
  saveButton: { backgroundColor: '#FF6B35', height: 56, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 16 },
  saveButtonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
});