/**
 * 日历星期标题组件
 * 显示周一到周日的标题
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, SPACING } from '../../styles/theme';

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

const WeekdayHeader = () => {
  return (
    <View style={styles.container}>
      {WEEKDAYS.map((day, index) => (
        <View key={index} style={styles.dayContainer}>
          <Text style={[
            styles.dayText,
            index === 0 && styles.sundayText,
            index === 6 && styles.saturdayText,
          ]}>
            {day}
          </Text>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginBottom: SPACING.xs,
  },
  dayContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
  },
  dayText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    fontWeight: FONTS.weights.medium,
  },
  sundayText: {
    color: COLORS.error,
  },
  saturdayText: {
    color: COLORS.info,
  },
});

export default WeekdayHeader;
