import React from 'react';
import { View, Dimensions } from 'react-native';
import { VictoryChart, VictoryArea, VictoryLine, VictoryAxis } from 'victory';
import { COLORS } from '../../constants/theme';

const { width } = Dimensions.get('window');

interface WebChartProps {
  data: any[];
}

const WebChart: React.FC<WebChartProps> = ({ data }) => {
  return (
    <View style={{ height: 220, width: width - 40 }}>
      <VictoryChart
        width={width - 40}
        height={220}
        padding={{ top: 20, bottom: 40, left: 40, right: 20 }}
      >
        <VictoryAxis 
          style={{
            axis: { stroke: 'transparent' },
            tickLabels: { fill: COLORS.textLight, fontSize: 10 }
          }}
        />
        <VictoryAxis 
          dependentAxis
          style={{
            axis: { stroke: 'transparent' },
            tickLabels: { fill: COLORS.textLight, fontSize: 10 }
          }}
        />
        <VictoryArea
          data={data}
          x="x"
          y="y"
          style={{
            data: { fill: COLORS.primary, fillOpacity: 0.2 }
          }}
          interpolation="natural"
        />
        <VictoryLine
          data={data}
          x="x"
          y="y"
          style={{
            data: { stroke: COLORS.primary, strokeWidth: 3 }
          }}
          interpolation="natural"
        />
      </VictoryChart>
    </View>
  );
};

export default WebChart;
