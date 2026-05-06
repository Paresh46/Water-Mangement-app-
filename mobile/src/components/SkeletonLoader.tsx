import React, { useEffect } from 'react';
import { View, StyleSheet, Animated, ViewStyle } from 'react-native';
import { COLORS, BORDER_RADIUS } from '../constants/theme';

interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  style?: ViewStyle;
  borderRadius?: number;
}

export const Skeleton = ({ width = '100%', height = 20, style, borderRadius = BORDER_RADIUS.sm }: SkeletonProps) => {
  const opacity = new Animated.Value(0.3);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View 
      style={[
        styles.skeleton, 
        { width, height, borderRadius, opacity }, 
        style
      ]} 
    />
  );
};

export const DashboardSkeleton = () => (
  <View style={styles.container}>
    <View style={styles.header}>
      <Skeleton width={150} height={30} />
      <Skeleton width={40} height={40} borderRadius={20} />
    </View>
    <View style={styles.metrics}>
      <Skeleton width="48%" height={100} borderRadius={16} />
      <Skeleton width="48%" height={100} borderRadius={16} />
    </View>
    <Skeleton width="100%" height={200} borderRadius={24} style={{ marginTop: 24 }} />
  </View>
);

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: '#E2E8F0',
  },
  container: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  metrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  }
});
