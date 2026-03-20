import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';

export default function ReferralScreen() {
  const { user } = useAuth();

  const shareReferralCode = async () => {
    try {
      await Share.share({
        message: `Join Induo and get amazing discounts on group buying! Use my referral code: ${user?.referral_code}\n\nDownload: https://group-buying-hub-2.preview.emergentagent.com`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const copyCode = async () => {
    if (user?.referral_code) {
      await Clipboard.setStringAsync(user.referral_code);
      alert('Referral code copied!');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.rewardIcon}>
            <Ionicons name="gift" size={48} color="#FF6B35" />
          </View>
          <Text style={styles.headerTitle}>Refer & Earn</Text>
          <Text style={styles.headerSubtitle}>Invite friends and earn rewards together!</Text>
        </View>

        <View style={styles.codeCard}>
          <Text style={styles.codeLabel}>Your Referral Code</Text>
          <View style={styles.codeBox}>
            <Text style={styles.code}>{user?.referral_code}</Text>
            <TouchableOpacity style={styles.copyButton} onPress={copyCode}>
              <Ionicons name="copy" size={20} color="#FF6B35" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.rewardsCard}>
          <View style={styles.rewardsHeader}>
            <Ionicons name="wallet" size={24} color="#4CAF50" />
            <Text style={styles.rewardsTitle}>Your Rewards</Text>
          </View>
          <Text style={styles.rewardsAmount}>₹{user?.rewards || 0}</Text>
          <Text style={styles.rewardsSubtext}>Available Balance</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>How it Works</Text>
          
          <View style={styles.stepCard}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Share Your Code</Text>
              <Text style={styles.stepDescription}>Send your referral code to friends and family</Text>
            </View>
          </View>

          <View style={styles.stepCard}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>2</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>They Sign Up</Text>
              <Text style={styles.stepDescription}>Your friend joins using your referral code</Text>
            </View>
          </View>

          <View style={styles.stepCard}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>3</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Complete First Order</Text>
              <Text style={styles.stepDescription}>When they complete their first order, you both get rewards!</Text>
            </View>
          </View>
        </View>

        <View style={styles.benefitsCard}>
          <Text style={styles.benefitsTitle}>Benefits</Text>
          <View style={styles.benefitRow}>
            <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
            <Text style={styles.benefitText}>Earn ₹50 per successful referral</Text>
          </View>
          <View style={styles.benefitRow}>
            <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
            <Text style={styles.benefitText}>Your friend gets ₹50 welcome bonus</Text>
          </View>
          <View style={styles.benefitRow}>
            <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
            <Text style={styles.benefitText}>Unlimited referrals, unlimited earnings!</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.shareButton} onPress={shareReferralCode}>
          <Ionicons name="share-social" size={24} color="#fff" />
          <Text style={styles.shareButtonText}>Share Now</Text>
        </TouchableOpacity>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8' },
  header: { alignItems: 'center', padding: 32, backgroundColor: '#fff', borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  rewardIcon: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#FFF5F2', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  headerSubtitle: { fontSize: 16, color: '#666', textAlign: 'center' },
  codeCard: { margin: 16, padding: 24, backgroundColor: '#fff', borderRadius: 16, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
  codeLabel: { fontSize: 14, color: '#666', marginBottom: 12, textAlign: 'center' },
  codeBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF5F2', padding: 16, borderRadius: 12, borderWidth: 2, borderColor: '#FF6B35', borderStyle: 'dashed' },
  code: { fontSize: 32, fontWeight: 'bold', color: '#FF6B35', letterSpacing: 4, marginRight: 12 },
  copyButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' },
  rewardsCard: { margin: 16, marginTop: 0, padding: 24, backgroundColor: '#E8F5E9', borderRadius: 16, alignItems: 'center' },
  rewardsHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  rewardsTitle: { fontSize: 16, fontWeight: '600', color: '#333' },
  rewardsAmount: { fontSize: 48, fontWeight: 'bold', color: '#4CAF50' },
  rewardsSubtext: { fontSize: 14, color: '#666', marginTop: 4 },
  section: { margin: 16, marginTop: 0 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 16 },
  stepCard: { flexDirection: 'row', backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 12, elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 },
  stepNumber: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FF6B35', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  stepNumberText: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  stepContent: { flex: 1 },
  stepTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  stepDescription: { fontSize: 14, color: '#666', lineHeight: 20 },
  benefitsCard: { margin: 16, marginTop: 0, padding: 20, backgroundColor: '#fff', borderRadius: 16 },
  benefitsTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 16 },
  benefitRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  benefitText: { flex: 1, fontSize: 14, color: '#666' },
  shareButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: '#FF6B35', height: 56, borderRadius: 12, marginHorizontal: 16, elevation: 4, shadowColor: '#FF6B35', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  shareButtonText: { fontSize: 18, fontWeight: '600', color: '#fff' },
});