import React from 'react';
import { View, StyleSheet, ViewProps } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, BORDER_RADIUS } from '../constants/theme';

interface GradientCardProps extends ViewProps {
  colors?: string[];
  children: React.ReactNode;
}

export const GradientCard: React.FC<GradientCardProps> = ({ 
  colors = COLORS.gradient, 
  children, 
  style, 
  ...props 
}) => {
  return (
    <LinearGradient
      colors={colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.card, style]}
      {...props}
    >
      {children}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: BORDER_RADIUS.lg,
    padding: 20,
    boxShadow: "0px 4px 8px rgba(0,0,0,0.2)",
    elevation: 8,
  },
});
