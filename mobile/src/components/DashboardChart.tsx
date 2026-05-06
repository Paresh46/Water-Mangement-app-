import React from 'react';
import { View, Dimensions, Text } from 'react-native';
import { COLORS, BORDER_RADIUS } from '../constants/theme';

const { width } = Dimensions.get('window');

const defaultData = [
  { day: 0, consumption: 1200, x: 0, y: 1200 },
  { day: 1, consumption: 1500, x: 1, y: 1500 },
  { day: 2, consumption: 1100, x: 2, y: 1100 },
  { day: 3, consumption: 1800, x: 3, y: 1800 },
  { day: 4, consumption: 1600, x: 4, y: 1600 },
  { day: 5, consumption: 2100, x: 5, y: 2100 },
  { day: 6, consumption: 1900, x: 6, y: 1900 },
];

interface DashboardChartProps {
  data?: any;
}

import BaseChart from './charts/BaseChart';

export const DashboardChart = React.memo<DashboardChartProps>(({ data = defaultData }) => {

  // Defensive guard for data
  if (!data || typeof data !== "object") {
    return (
      <View style={{ height: 220, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: COLORS.textLight }}>
          {!data ? 'Loading chart...' : 'Invalid data format'}
        </Text>
      </View>
    );
  }

  const chartData = Array.isArray(data) ? data.map((d, i) => ({
    ...d,
    x: typeof d.day === 'number' ? d.day : i,
    y: d.consumption || 0
  })) : defaultData;

  return (
    <View style={{ height: 220, width: width - 40, marginTop: 10 }}>
      <BaseChart data={chartData} />
    </View>
  );
});

