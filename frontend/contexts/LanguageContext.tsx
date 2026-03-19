import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Language = 'en' | 'hi';

interface Translations {
  [key: string]: {
    en: string;
    hi: string;
  };
}

const translations: Translations = {
  welcome: { en: 'Welcome to Induo', hi: 'इंडुओ में आपका स्वागत है' },
  phoneNumber: { en: 'Phone Number', hi: 'फ़ोन नंबर' },
  enterPhone: { en: 'Enter your phone number', hi: 'अपना फ़ोन नंबर दर्ज करें' },
  sendOTP: { en: 'Send OTP', hi: 'OTP भेजें' },
  verifyOTP: { en: 'Verify OTP', hi: 'OTP सत्यापित करें' },
  enterOTP: { en: 'Enter OTP', hi: 'OTP दर्ज करें' },
  enterName: { en: 'Enter your name', hi: 'अपना नाम दर्ज करें' },
  name: { en: 'Name', hi: 'नाम' },
  selectLanguage: { en: 'Select Language', hi: 'भाषा चुनें' },
  english: { en: 'English', hi: 'अंग्रेज़ी' },
  hindi: { en: 'Hindi', hi: 'हिंदी' },
  continue: { en: 'Continue', hi: 'जारी रखें' },
  home: { en: 'Home', hi: 'होम' },
  myGroups: { en: 'My Groups', hi: 'मेरे ग्रुप' },
  orders: { en: 'Orders', hi: 'ऑर्डर' },
  profile: { en: 'Profile', hi: 'प्रोफ़ाइल' },
  buyTogether: { en: 'Buy Together, Save More!', hi: 'साथ खरीदें, ज़्यादा बचाएं!' },
  normalPrice: { en: 'Normal Price', hi: 'सामान्य कीमत' },
  groupPrice: { en: 'Group Price', hi: 'ग्रुप कीमत' },
  save: { en: 'Save', hi: 'बचत' },
  joinGroup: { en: 'Join Group', hi: 'ग्रुप जॉइन करें' },
  createGroup: { en: 'Create Group', hi: 'ग्रुप बनाएं' },
  shareOnWhatsApp: { en: 'Share on WhatsApp', hi: 'WhatsApp पर शेयर करें' },
  membersJoined: { en: 'members joined', hi: 'सदस्य जुड़े' },
  moreNeeded: { en: 'more needed', hi: 'और चाहिए' },
  expiresIn: { en: 'Expires in', hi: 'समाप्ति' },
  hours: { en: 'hours', hi: 'घंटे' },
  payment: { en: 'Payment', hi: 'भुगतान' },
  upi: { en: 'UPI', hi: 'UPI' },
  cod: { en: 'Cash on Delivery', hi: 'डिलीवरी पर भुगतान' },
  selectPayment: { en: 'Select Payment Method', hi: 'भुगतान विधि चुनें' },
  placeOrder: { en: 'Place Order', hi: 'ऑर्डर करें' },
  orderPlaced: { en: 'Order Placed!', hi: 'ऑर्डर हो गया!' },
  pending: { en: 'Pending', hi: 'लंबित' },
  verified: { en: 'Verified', hi: 'सत्यापित' },
  delivered: { en: 'Delivered', hi: 'डिलीवर हुआ' },
  admin: { en: 'Admin', hi: 'एडमिन' },
  dashboard: { en: 'Dashboard', hi: 'डैशबोर्ड' },
  totalUsers: { en: 'Total Users', hi: 'कुल उपयोगकर्ता' },
  totalOrders: { en: 'Total Orders', hi: 'कुल ऑर्डर' },
  revenue: { en: 'Revenue', hi: 'राजस्व' },
  addProduct: { en: 'Add Product', hi: 'उत्पाद जोड़ें' },
  manageOrders: { en: 'Manage Orders', hi: 'ऑर्डर प्रबंधन' },
  pickupPoints: { en: 'Pickup Points', hi: 'पिकअप पॉइंट' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    loadLanguage();
  }, []);

  const loadLanguage = async () => {
    try {
      const savedLang = await AsyncStorage.getItem('language');
      if (savedLang === 'en' || savedLang === 'hi') {
        setLanguageState(savedLang);
      }
    } catch (error) {
      console.error('Error loading language:', error);
    }
  };

  const setLanguage = async (lang: Language) => {
    try {
      await AsyncStorage.setItem('language', lang);
      setLanguageState(lang);
    } catch (error) {
      console.warn('AsyncStorage not available for language, using memory only');
      setLanguageState(lang); // Still set the language in state even if storage fails
    }
  };

  const t = (key: string): string => {
    return translations[key]?.[language] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
};
