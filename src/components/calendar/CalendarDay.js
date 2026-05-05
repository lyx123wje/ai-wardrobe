/**
 * 日历单日组件
 * 显示日期、穿搭标记等
 */

import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../styles/theme';
import { isToday } from '../../utils/helpers';

const CalendarDay = ({ dayData, outfitData, onPress }) => {
  const { day, currentMonth, date } = dayData;
  const hasOutfit = !!outfitData;
  const isTodayDate = isToday(date);
  const isWorn = outfitData?.is_worn;

  // 计算日期文字样式：今日优先保持白色
  const getTextStyle = () => {
    const stylesList = [styles.dayText];

    if (!currentMonth) {
      stylesList.push(styles.otherMonthText);
    } else if (isTodayDate) {
      // 今日日期保持白色背景，不被worn状态覆盖
      stylesList.push(styles.todayText);
    } else if (isWorn) {
      // 非今日的已穿日期显示绿色
      stylesList.push(styles.wornText);
    }

    return stylesList;
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress && onPress(date, outfitData)}
      activeOpacity={0.7}
    >
      <View style={[
        styles.dayWrapper,
        isTodayDate && styles.todayWrapper,
        !currentMonth && styles.otherMonthWrapper,
      ]}>
        <Text style={getTextStyle()}>
          {day}
        </Text>

        {/* 穿搭标记 */}
        {hasOutfit && (
          <View style={[
            styles.outfitMarker,
            isWorn && styles.wornMarker,
          ]} />
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayWrapper: {
    width: '80%',
    height: '80%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BORDER_RADIUS.sm,
    position: 'relative',
  },
  todayWrapper: {
    backgroundColor: COLORS.primary,
  },
  otherMonthWrapper: {
    opacity: 0.5,
  },
  dayText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
    fontWeight: FONTS.weights.regular,
  },
  todayText: {
    color: COLORS.background,
    fontWeight: FONTS.weights.bold,
  },
  otherMonthText: {
    color: COLORS.textLight,
  },
  wornText: {
    color: COLORS.success,
  },
  outfitMarker: {
    position: 'absolute',
    bottom: 4,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.primary,
  },
  wornMarker: {
    backgroundColor: COLORS.success,
  },
});

export default CalendarDay;
