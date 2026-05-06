import React from 'react';
import { View, StyleSheet, ViewStyle, TouchableOpacity } from 'react-native';
import { COLORS, BORDER_RADIUS, SHADOWS, SPACING } from '../constants/theme';

interface PremiumCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  padding?: keyof typeof SPACING;
  glass?: boolean;
}

export const PremiumCard: React.FC<PremiumCardProps> = ({ 
  children, 
  style, 
  onPress, 
  padding = 'md',
  glass = false 
}) => {
  const CardComponent = onPress ? TouchableOpacity : View;

  return (
    <CardComponent 
      onPress={onPress}
      activeOpacity={onPress ? 0.9 : 1}
      style={[
        styles.card,
        glass && styles.glass,
        { padding: SPACING[padding] },
        style
      ]}
    >
      {children}
    </CardComponent>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    ...SHADOWS.soft,
    borderWidth: 1,
    borderColor: 'rgba(226, 232, 240, 0.5)', // Subtle border for definition
  },
  glass: {
    backgroundColor: COLORS.glass,
    backdropFilter: 'blur(10px)', // Only works on web, handled by blur-view on native
  }
});
