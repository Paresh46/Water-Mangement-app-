import React from 'react';
import { View, StyleSheet, ViewProps, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { BORDER_RADIUS } from '../constants/theme';

interface GlassViewProps extends ViewProps {
  intensity?: number;
  tint?: 'light' | 'dark' | 'default';
  children: React.ReactNode;
}

export const GlassView: React.FC<GlassViewProps> = ({ 
  intensity = 40, 
  tint = 'light', 
  children, 
  style, 
  ...props 
}) => {
  return (
    <View style={[styles.container, style]} {...props}>
      {Platform.OS === 'ios' ? (
        <BlurView intensity={intensity} tint={tint} style={styles.blur}>
          {children}
        </BlurView>
      ) : (
        <View style={[styles.androidGlass, { backgroundColor: tint === 'light' ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.5)' }]}>
          {children}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  blur: {
    padding: 20,
    width: '100%',
  },
  androidGlass: {
    padding: 20,
    width: '100%',
  },
});
