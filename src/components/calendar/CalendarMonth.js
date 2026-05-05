/**
 * 日历月视图组件
 * 显示整个月的日历
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, FONTS, SPACING } from '../../styles/theme';
import { getCalendarDays, getMonthName } from '../../utils/helpers';
import WeekdayHeader from './WeekdayHeader';
import CalendarDay from './CalendarDay';

const CalendarMonth = ({ year, month, outfits = {}, onDayPress, onMonthChange }) => {
  // 直接使用 props，不维护内部状态，避免不同步问题
  const days = getCalendarDays(year, month);

  const goToPrevMonth = () => {
    let newYear = year;
    let newMonth = month - 1;
    if (newMonth < 0) {
      newMonth = 11;
      newYear -= 1;
    }
    onMonthChange && onMonthChange(newYear, newMonth);
  };

  const goToNextMonth = () => {
    let newYear = year;
    let newMonth = month + 1;
    if (newMonth > 11) {
      newMonth = 0;
      newYear += 1;
    }
    onMonthChange && onMonthChange(newYear, newMonth);
  };

  // 按周分割日期数组
  const weeks = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  return (
    <View style={styles.container}>
      {/* 月份标题栏 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={goToPrevMonth} style={styles.navButton}>
          <Text style={styles.navButtonText}>‹</Text>
        </TouchableOpacity>

        <Text style={styles.monthTitle}>
          {getMonthName(year, month)}
        </Text>

        <TouchableOpacity onPress={goToNextMonth} style={styles.navButton}>
          <Text style={styles.navButtonText}>›</Text>
        </TouchableOpacity>
      </View>

      {/* 星期标题 */}
      <WeekdayHeader />

      {/* 日期网格 */}
      {weeks.map((week, weekIndex) => (
        <View key={`week-${weekIndex}`} style={styles.weekRow}>
          {week.map((dayData) => (
            <CalendarDay
              key={dayData.date}
              dayData={dayData}
              outfitData={outfits[dayData.date]}
              onPress={onDayPress}
            />
          ))}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  monthTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.bold,
    color: COLORS.text,
  },
  navButton: {
    padding: SPACING.md,
  },
  navButtonText: {
    fontSize: 24,
    color: COLORS.text,
    fontWeight: FONTS.weights.medium,
  },
  weekRow: {
    flexDirection: 'row',
  },
});

export default CalendarMonth;
