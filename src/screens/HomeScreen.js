/**
 * 首页 / 日历页面
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../styles/theme';
import { globalStyles } from '../styles/globalStyles';
import Card from '../components/common/Card';
import CalendarMonth from '../components/calendar/CalendarMonth';
import Button from '../components/common/Button';
import WeatherWidget from '../components/weather/WeatherWidget';
import CitySearchModal from '../components/weather/CitySearchModal';
import { calendarDao, clothesDao, outfitsDao } from '../database';
import { getToday } from '../utils/helpers';

const HomeScreen = ({ navigation }) => {
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [monthOutfits, setMonthOutfits] = useState({});
  const [todayOutfit, setTodayOutfit] = useState(null);
  const [todayOutfitClothes, setTodayOutfitClothes] = useState([]);
  const [showCityModal, setShowCityModal] = useState(false);
  const weatherWidgetRef = useRef(null);

  useEffect(() => {
    loadMonthOutfits();
    loadTodayOutfit();
  }, [currentYear, currentMonth]);

  // 每次页面聚焦时重新加载数据
  useFocusEffect(
    useCallback(() => {
      loadMonthOutfits();
      loadTodayOutfit();
      // 刷新天气组件数据（用于设置页面切换城市后更新）
      if (weatherWidgetRef.current) {
        weatherWidgetRef.current.refresh();
      }
    }, [currentYear, currentMonth])
  );

  const loadMonthOutfits = async () => {
    try {
      const outfits = await calendarDao.getByMonth(currentYear, currentMonth);
      const outfitMap = {};
      outfits.forEach(outfit => {
        outfitMap[outfit.date] = outfit;
      });
      setMonthOutfits(outfitMap);
    } catch (error) {
      console.error('Load month outfits error:', error);
    }
  };

  const loadTodayOutfit = async () => {
    try {
      const today = getToday();
      const outfit = await calendarDao.getByDate(today);
      setTodayOutfit(outfit);

      if (outfit) {
        // 加载衣物详情
        let clothesIds = [];

        if (outfit.outfit_id) {
          const outfitData = await outfitsDao.getById(outfit.outfit_id);
          if (outfitData) {
            clothesIds = Object.values(outfitData.clothes_ids).flat();
          }
        } else {
          clothesIds = outfit.clothes_ids || [];
        }

        if (clothesIds.length > 0) {
          const clothes = await clothesDao.getByIds(clothesIds);
          setTodayOutfitClothes(clothes);
        } else {
          setTodayOutfitClothes([]);
        }
      }
    } catch (error) {
      console.error('Load today outfit error:', error);
    }
  };

  const handleDayPress = (date, outfitData) => {
    if (outfitData) {
      navigation.navigate('OutfitDayDetail', { date, outfitRecord: outfitData });
    } else {
      navigation.navigate('SelectOutfit', { date });
    }
  };

  const handleMarkAsWorn = async () => {
    try {
      await calendarDao.markAsWorn(getToday());
      // 标记已穿后重新加载所有数据，确保UI同步更新
      await loadTodayOutfit();
      await loadMonthOutfits();
      Alert.alert('成功', '已标记为已穿，相关衣物已加入脏衣篮');
    } catch (error) {
      console.error('Mark as worn error:', error);
      Alert.alert('错误', '标记失败，请重试');
    }
  };

  const handleChangeOutfit = () => {
    navigation.navigate('SelectOutfit', { date: getToday() });
  };

  return (
    <SafeAreaView style={globalStyles.container} edges={['top']}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>我的穿搭</Text>
          <Text style={styles.subtitle}>记录每一天的穿搭</Text>
        </View>

        {/* 天气组件 */}
        <WeatherWidget
          ref={weatherWidgetRef}
          onPressCity={() => setShowCityModal(true)}
        />

        {/* 今日穿搭卡片 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>今日穿搭</Text>
          {todayOutfit ? (
            <Card style={styles.todayOutfitCard}>
              <View style={styles.todayOutfitHeader}>
                <Text style={styles.todayOutfitDate}>{getToday()}</Text>
                {todayOutfit.is_worn && (
                  <View style={styles.wornBadge}>
                    <Text style={styles.wornText}>已穿</Text>
                  </View>
                )}
              </View>

              {/* 穿搭预览 */}
              <View style={styles.outfitPreview}>
                {(todayOutfitClothes || []).slice(0, 4).map((cloth) => (
                  <View key={cloth.id} style={styles.previewItem}>
                    <Image
                      source={{ uri: cloth.front_image }}
                      style={styles.previewImage}
                      resizeMode="cover"
                    />
                  </View>
                ))}
                {(todayOutfitClothes || []).length > 4 && (
                  <View style={styles.previewItem}>
                    <View style={styles.moreClothesBadge}>
                      <Text style={styles.moreClothesText}>+{(todayOutfitClothes || []).length - 4}</Text>
                    </View>
                  </View>
                )}
                {(todayOutfitClothes || []).length === 0 && (
                  <Text style={styles.noClothesText}>暂无衣物详情</Text>
                )}
              </View>

              {/* 操作按钮 */}
              <View style={styles.todayOutfitActions}>
                {!todayOutfit.is_worn && (
                  <Button
                    title="标记为已穿"
                    variant="secondary"
                    onPress={handleMarkAsWorn}
                    style={styles.smallButton}
                  />
                )}
                <Button
                  title="更换穿搭"
                  variant="text"
                  onPress={handleChangeOutfit}
                />
              </View>
            </Card>
          ) : (
            <Card style={styles.emptyTodayCard}>
              <Text style={styles.emptyTodayIcon}>👕</Text>
              <Text style={styles.emptyTodayTitle}>今天还没有穿搭</Text>
              <Text style={styles.emptyTodaySubtitle}>选择一套开始你的一天</Text>
              <Button
                title="选择今日穿搭"
                onPress={handleChangeOutfit}
                style={styles.selectButton}
              />
            </Card>
          )}
        </View>

        {/* 日历 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>日历</Text>
          <CalendarMonth
            year={currentYear}
            month={currentMonth}
            outfits={monthOutfits}
            onDayPress={handleDayPress}
            onMonthChange={(year, month) => {
              setCurrentYear(year);
              setCurrentMonth(month);
            }}
          />
        </View>

        {/* 统计卡片 */}
        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Text style={styles.statNumber}>
              {Object.values(monthOutfits).filter(o => o.is_worn).length}
            </Text>
            <Text style={styles.statLabel}>本月已穿</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statNumber}>
              {Object.keys(monthOutfits).length}
            </Text>
            <Text style={styles.statLabel}>本月记录</Text>
          </Card>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* 城市选择弹窗 */}
      <CitySearchModal
        visible={showCityModal}
        onClose={() => setShowCityModal(false)}
        onCitySelect={() => {
          // 城市切换后，强制刷新天气组件
          if (weatherWidgetRef.current) {
            weatherWidgetRef.current.refresh();
          }
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xl,
  },
  title: {
    fontSize: FONTS.sizes.xxxl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.text,
  },
  subtitle: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  section: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.bold,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  todayOutfitCard: {
    padding: SPACING.lg,
  },
  todayOutfitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  todayOutfitDate: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.medium,
    color: COLORS.text,
  },
  wornBadge: {
    backgroundColor: COLORS.success,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  wornText: {
    color: COLORS.background,
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.medium,
  },
  outfitPreview: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  previewItem: {
    width: '22%',
    aspectRatio: 1,
    borderRadius: BORDER_RADIUS.sm,
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  moreClothesBadge: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.backgroundSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreClothesText: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.medium,
    color: COLORS.textSecondary,
  },
  noClothesText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textLight,
    paddingVertical: SPACING.md,
  },
  todayOutfitActions: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  smallButton: {
    flex: 1,
  },
  emptyTodayCard: {
    alignItems: 'center',
    padding: SPACING.xl,
  },
  emptyTodayIcon: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  emptyTodayTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.bold,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  emptyTodaySubtitle: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },
  selectButton: {
    minWidth: 200,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  statNumber: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.text,
  },
  statLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  bottomPadding: {
    height: 100,
  },
});

export default HomeScreen;
