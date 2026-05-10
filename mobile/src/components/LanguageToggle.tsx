import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Globe } from 'lucide-react-native';
import { COLORS } from '../constants/theme';

export const LanguageToggle = () => {
  const { i18n } = useTranslation();

  const toggleLanguage = async () => {
    const newLang = i18n.language === 'en' ? 'gu' : 'en';
    await i18n.changeLanguage(newLang);
    await AsyncStorage.setItem('user-language', newLang);
  };

  return (
    <TouchableOpacity 
      onPress={toggleLanguage} 
      style={styles.container}
      activeOpacity={0.8}
    >
      <View style={styles.iconBox}>
        <Globe size={16} color={COLORS.secondary} />
      </View>
      <Text style={styles.text}>
        {i18n.language === 'en' ? 'ENG' : 'ગુજરાતી'}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.2)',
  },
  iconBox: {
    marginRight: 8,
  },
  text: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.secondary,
    letterSpacing: 0.5,
  },
});
