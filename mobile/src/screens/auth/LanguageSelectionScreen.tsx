import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Animated } from 'react-native';
import { COLORS, BORDER_RADIUS, SPACING } from '../../constants/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Check, Globe } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

interface LanguageOptionProps {
  id: string;
  label: string;
  nativeLabel: string;
  selected: boolean;
  onSelect: (id: string) => void;
}

const LanguageOption = ({ id, label, nativeLabel, selected, onSelect }: LanguageOptionProps) => (
  <TouchableOpacity 
    style={[styles.optionCard, selected && styles.optionCardSelected]} 
    onPress={() => onSelect(id)}
    activeOpacity={0.8}
  >
    <View style={styles.optionContent}>
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected && <Check size={14} color="#FFF" />}
      </View>
      <View style={styles.textContainer}>
        <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>{label}</Text>
        <Text style={styles.optionNativeLabel}>{nativeLabel}</Text>
      </View>
    </View>
    {selected && (
      <LinearGradient
        colors={[COLORS.secondary + '20', 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
    )}
  </TouchableOpacity>
);

export const LanguageSelectionScreen = ({ onComplete }: { onComplete: () => void }) => {
  const { i18n, t } = useTranslation();
  const [selectedLanguage, setSelectedLanguage] = useState(i18n.language || 'en');

  const handleLanguageSelect = (lang: string) => {
    setSelectedLanguage(lang);
  };

  const handleContinue = async () => {
    await i18n.changeLanguage(selectedLanguage);
    await AsyncStorage.setItem('user-language', selectedLanguage);
    await AsyncStorage.setItem('has-selected-language', 'true');
    onComplete();
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#020617', '#0F172A']} style={StyleSheet.absoluteFill} />
      
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Globe size={40} color={COLORS.secondary} />
          </View>
          <Text style={styles.title}>{t('common.select_language')}</Text>
          <Text style={styles.subtitle}>Please choose your preferred language to continue</Text>
        </View>

        <View style={styles.optionsContainer}>
          <LanguageOption 
            id="en" 
            label="English" 
            nativeLabel="ENG" 
            selected={selectedLanguage === 'en'} 
            onSelect={handleLanguageSelect} 
          />
          <LanguageOption 
            id="gu" 
            label="ગુજરાતી" 
            nativeLabel="ગુજરાતી (Gujarati)" 
            selected={selectedLanguage === 'gu'} 
            onSelect={handleLanguageSelect} 
          />
        </View>

        <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
          <LinearGradient
            colors={[COLORS.secondary, COLORS.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradientButton}
          >
            <Text style={styles.continueText}>{t('common.continue')}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFF',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
    lineHeight: 22,
  },
  optionsContainer: {
    gap: 16,
    marginBottom: 48,
  },
  optionCard: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
    height: 80,
  },
  optionCardSelected: {
    borderColor: COLORS.secondary,
    backgroundColor: 'rgba(56, 189, 248, 0.05)',
  },
  optionContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 1,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
    marginRight: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioSelected: {
    borderColor: COLORS.secondary,
    backgroundColor: COLORS.secondary,
  },
  textContainer: {
    flex: 1,
  },
  optionLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.7)',
  },
  optionLabelSelected: {
    color: '#FFF',
  },
  optionNativeLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.4)',
    marginTop: 2,
  },
  continueButton: {
    height: 60,
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: COLORS.secondary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
  },
  gradientButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  continueText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 1,
  },
});
