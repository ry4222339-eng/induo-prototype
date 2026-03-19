import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

export default function AddProductScreen() {
  const [nameEn, setNameEn] = useState('');
  const [nameHi, setNameHi] = useState('');
  const [descEn, setDescEn] = useState('');
  const [descHi, setDescHi] = useState('');
  const [normalPrice, setNormalPrice] = useState('');
  const [groupPrice, setGroupPrice] = useState('');
  const [groupSize, setGroupSize] = useState('');
  const [category, setCategory] = useState('vegetables');
  const [unit, setUnit] = useState('kg');
  const [stock, setStock] = useState('');
  const [imageBase64, setImageBase64] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const API_URL = 'https://group-buying-hub-2.preview.emergentagent.com';

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please allow access to your photos');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      const base64Image = `data:image/jpeg;base64,${result.assets[0].base64}`;
      setImageBase64(base64Image);
    }
  };

  const handleSubmit = async () => {
    if (!nameEn || !nameHi || !normalPrice || !groupPrice || !groupSize || !stock || !imageBase64) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name_en: nameEn,
          name_hi: nameHi,
          description_en: descEn || nameEn,
          description_hi: descHi || nameHi,
          normal_price: parseFloat(normalPrice),
          group_price: parseFloat(groupPrice),
          group_size: parseInt(groupSize),
          category,
          unit,
          stock: parseInt(stock),
          image_base64: imageBase64,
        }),
      });

      if (response.ok) {
        Alert.alert('Success', 'Product added successfully!', [
          { text: 'OK', onPress: () => router.back() }
        ]);
      } else {
        throw new Error('Failed to add product');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add New Product</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={styles.imagePickerButton} onPress={pickImage}>
          {imageBase64 ? (
            <Image source={{ uri: imageBase64 }} style={styles.previewImage} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="camera" size={48} color="#999" />
              <Text style={styles.imagePlaceholderText}>Tap to add product image</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Basic Information</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Product Name (English) *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Fresh Potatoes"
              value={nameEn}
              onChangeText={setNameEn}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Product Name (Hindi) *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., ताज़ा आलू"
              value={nameHi}
              onChangeText={setNameHi}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Description (English)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Premium quality farm-fresh potatoes"
              value={descEn}
              onChangeText={setDescEn}
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Description (Hindi)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="प्रीमियम गुणवत्ता ताज़ा आलू"
              value={descHi}
              onChangeText={setDescHi}
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pricing & Group</Text>
          
          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.flex]}>
              <Text style={styles.label}>Normal Price (₹) *</Text>
              <TextInput
                style={styles.input}
                placeholder="50"
                keyboardType="numeric"
                value={normalPrice}
                onChangeText={setNormalPrice}
              />
            </View>

            <View style={[styles.inputGroup, styles.flex]}>
              <Text style={styles.label}>Group Price (₹) *</Text>
              <TextInput
                style={styles.input}
                placeholder="35"
                keyboardType="numeric"
                value={groupPrice}
                onChangeText={setGroupPrice}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Group Size (People needed) *</Text>
            <TextInput
              style={styles.input}
              placeholder="5"
              keyboardType="numeric"
              value={groupSize}
              onChangeText={setGroupSize}
            />
          </View>

          {normalPrice && groupPrice && (
            <View style={styles.savingsPreview}>
              <Text style={styles.savingsText}>
                Savings: ₹{parseFloat(normalPrice) - parseFloat(groupPrice)} 
                ({Math.round(((parseFloat(normalPrice) - parseFloat(groupPrice)) / parseFloat(normalPrice)) * 100)}%)
              </Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Stock & Category</Text>
          
          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.flex]}>
              <Text style={styles.label}>Unit</Text>
              <View style={styles.unitButtons}>
                <TouchableOpacity 
                  style={[styles.unitButton, unit === 'kg' && styles.unitButtonActive]}
                  onPress={() => setUnit('kg')}
                >
                  <Text style={[styles.unitButtonText, unit === 'kg' && styles.unitButtonTextActive]}>kg</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.unitButton, unit === 'piece' && styles.unitButtonActive]}
                  onPress={() => setUnit('piece')}
                >
                  <Text style={[styles.unitButtonText, unit === 'piece' && styles.unitButtonTextActive]}>piece</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.unitButton, unit === 'liter' && styles.unitButtonActive]}
                  onPress={() => setUnit('liter')}
                >
                  <Text style={[styles.unitButtonText, unit === 'liter' && styles.unitButtonTextActive]}>L</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={[styles.inputGroup, styles.flex]}>
              <Text style={styles.label}>Stock *</Text>
              <TextInput
                style={styles.input}
                placeholder="1000"
                keyboardType="numeric"
                value={stock}
                onChangeText={setStock}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Category</Text>
            <View style={styles.categoryButtons}>
              <TouchableOpacity 
                style={[styles.categoryButton, category === 'vegetables' && styles.categoryButtonActive]}
                onPress={() => setCategory('vegetables')}
              >
                <Text style={[styles.categoryButtonText, category === 'vegetables' && styles.categoryButtonTextActive]}>
                  Vegetables
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.categoryButton, category === 'fruits' && styles.categoryButtonActive]}
                onPress={() => setCategory('fruits')}
              >
                <Text style={[styles.categoryButtonText, category === 'fruits' && styles.categoryButtonTextActive]}>
                  Fruits
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.categoryButton, category === 'grocery' && styles.categoryButtonActive]}
                onPress={() => setCategory('grocery')}
              >
                <Text style={[styles.categoryButtonText, category === 'grocery' && styles.categoryButtonTextActive]}>
                  Grocery
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <TouchableOpacity 
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.submitButtonText}>
            {loading ? 'Adding Product...' : 'Add Product'}
          </Text>
        </TouchableOpacity>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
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
    flex: 1,
    padding: 16,
  },
  imagePickerButton: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
    borderRadius: 12,
  },
  imagePlaceholderText: {
    marginTop: 8,
    fontSize: 14,
    color: '#999',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  textArea: {
    height: 80,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  flex: {
    flex: 1,
  },
  savingsPreview: {
    backgroundColor: '#FFF5F2',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  savingsText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF6B35',
    textAlign: 'center',
  },
  unitButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  unitButton: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  unitButtonActive: {
    borderColor: '#FF6B35',
    backgroundColor: '#FFF5F2',
  },
  unitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  unitButtonTextActive: {
    color: '#FF6B35',
  },
  categoryButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  categoryButtonActive: {
    borderColor: '#FF6B35',
    backgroundColor: '#FFF5F2',
  },
  categoryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  categoryButtonTextActive: {
    color: '#FF6B35',
  },
  submitButton: {
    backgroundColor: '#FF6B35',
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
});
