import React from 'react';
import { View, Dimensions } from 'react-native';
import { CartesianChart, Area, Line } from 'victory-native';
import { COLORS } from '../../constants/theme';

const { width } = Dimensions.get('window');

interface NativeChartProps {
  data: any[];
}

const NativeChart: React.FC<NativeChartProps> = ({ data }) => {
  return (
    <View style={{ height: 220, width: width - 40 }}>
      <CartesianChart
        data={data}
        xKey="x"
        yKeys={["y"]}
        padding={10}
        domainPadding={{ left: 20, right: 20, top: 20, bottom: 20 }}
      >
        {({ points, chartBounds }) => (
          <>
            <Area
              points={points.y}
              y0={chartBounds.bottom}
              color={COLORS.primary}
              opacity={0.2}
              curveType="natural"
            />
            <Line
              points={points.y}
              color={COLORS.primary}
              strokeWidth={3}
              curveType="natural"
            />
          </>
        )}
      </CartesianChart>
    </View>
  );
};

export default NativeChart;
