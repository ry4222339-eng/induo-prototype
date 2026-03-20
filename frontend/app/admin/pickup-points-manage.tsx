import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal, ScrollView, Alert, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

interface PickupPoint {
  id: string;
  name: string;
  address: string;
  village: string;
  agent_name: string;
  agent_phone: string;
  active: boolean;
}

export default function PickupPointsScreen() {
  const [points, setPoints] = useState<PickupPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [village, setVillage] = useState('');
  const [agentName, setAgentName] = useState('');
  const [agentPhone, setAgentPhone] = useState('');
  const router = useRouter();
  const API_URL = 'https://group-buying-hub-2.preview.emergentagent.com';

  useEffect(() => {
    loadPoints();
  }, []);

  const loadPoints = async () => {
    try {
      const response = await fetch(`${API_URL}/api/pickup-points`);
      if (response.ok) {
        const data = await response.json();
        setPoints(data);
      }
    } catch (error) {
      console.error('Error loading pickup points:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadPoints();
  };

  const createPoint = async () => {
    if (!name || !address || !village || !agentName || !agentPhone) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    if (agentPhone.length !== 10) {
      Alert.alert('Error', 'Please enter valid 10-digit phone number');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/pickup-points`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          address,
          village,
          agent_name: agentName,
          agent_phone: '+91' + agentPhone,
        }),
      });

      if (response.ok) {
        Alert.alert('Success', 'Pickup point added!');
        setModalVisible(false);
        loadPoints();
        setName('');
        setAddress('');
        setVillage('');
        setAgentName('');
        setAgentPhone('');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to add pickup point');
    }
  };

  const renderPoint = ({ item }: { item: PickupPoint }) => {
    return (
      <View style={styles.pointCard}>
        <View style={styles.pointHeader}>
          <View style={styles.iconContainer}>
            <Ionicons name="location" size={24} color="#FF6B35" />
          </View>
          <View style={styles.pointInfo}>
            <Text style={styles.pointName}>{item.name}</Text>
            <Text style={styles.village}>{item.village}</Text>
          </View>
          <View style={[styles.statusDot, !item.active && styles.statusDotInactive]} />
        </View>

        <View style={styles.addressBox}>
          <Ionicons name="map" size={16} color="#666" />
          <Text style={styles.address}>{item.address}</Text>
        </View>

        <View style={styles.agentBox}>
          <View style={styles.agentRow}>
            <Ionicons name="person" size={16} color="#666" />
            <Text style={styles.agentName}>{item.agent_name}</Text>
          </View>
          <View style={styles.agentRow}>
            <Ionicons name="call" size={16} color="#666" />
            <Text style={styles.agentPhone}>{item.agent_phone}</Text>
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
        <Text style={styles.headerTitle}>Pickup Points</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
          <Ionicons name="add" size={24} color="#FF6B35" />
        </TouchableOpacity>
      </View>

      <View style={styles.statsBar}>
        <Text style={styles.statsText}>
          Total Points: {points.length} | Active: {points.filter(p => p.active).length}
        </Text>
      </View>

      <FlatList
        data={points}
        renderItem={renderPoint}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF6B35']} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="location-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No pickup points yet</Text>
          </View>
        }
      />

      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Pickup Point</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={28} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.form}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Point Name *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g., Main Market Pickup"
                    value={name}
                    onChangeText={setName}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Village/Area *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g., Rampur"
                    value={village}
                    onChangeText={setVillage}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Address *</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Full address with landmarks"
                    value={address}
                    onChangeText={setAddress}
                    multiline
                    numberOfLines={3}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Agent Name *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g., Raj Kumar"
                    value={agentName}
                    onChangeText={setAgentName}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Agent Phone *</Text>
                  <View style={styles.phoneInput}>
                    <Text style={styles.countryCode}>+91</Text>
                    <TextInput
                      style={styles.phoneField}
                      placeholder="9876543210"
                      keyboardType="phone-pad"
                      maxLength={10}
                      value={agentPhone}
                      onChangeText={setAgentPhone}
                    />
                  </View>
                </View>

                <TouchableOpacity style={styles.submitButton} onPress={createPoint}>
                  <Ionicons name="add-circle" size={20} color="#fff" />
                  <Text style={styles.submitButtonText}>Add Pickup Point</Text>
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
  statsBar: { backgroundColor: '#FFF5F2', padding: 12 },
  statsText: { fontSize: 14, color: '#FF6B35', fontWeight: '600', textAlign: 'center' },
  list: { padding: 16, gap: 16 },
  pointCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 },
  pointHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  iconContainer: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#FFF5F2', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  pointInfo: { flex: 1 },
  pointName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  village: { fontSize: 14, color: '#666', marginTop: 2 },
  statusDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#4CAF50' },
  statusDotInactive: { backgroundColor: '#F44336' },
  addressBox: { flexDirection: 'row', gap: 8, backgroundColor: '#f8f8f8', padding: 12, borderRadius: 8, marginBottom: 12 },
  address: { flex: 1, fontSize: 14, color: '#666' },
  agentBox: { flexDirection: 'row', justifyContent: 'space-between', gap: 16 },
  agentRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  agentName: { fontSize: 14, fontWeight: '600', color: '#333' },
  agentPhone: { fontSize: 14, color: '#FF6B35', fontWeight: '600' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32, marginTop: 100 },
  emptyText: { fontSize: 18, fontWeight: 'bold', color: '#999', marginTop: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '90%', padding: 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  form: { gap: 16 },
  inputGroup: { marginBottom: 8 },
  label: { fontSize: 14, fontWeight: '600', color: '#666', marginBottom: 8 },
  input: { height: 48, borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, paddingHorizontal: 16, fontSize: 16, backgroundColor: '#fff' },
  textArea: { height: 80, paddingTop: 12, textAlignVertical: 'top' },
  phoneInput: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, paddingHorizontal: 16, backgroundColor: '#fff' },
  countryCode: { fontSize: 16, fontWeight: '600', color: '#333', marginRight: 8 },
  phoneField: { flex: 1, height: 48, fontSize: 16 },
  submitButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#FF6B35', height: 56, borderRadius: 12, marginTop: 8 },
  submitButtonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
});