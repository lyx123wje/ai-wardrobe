/**
 * 设置页面
 */

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, Alert, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../styles/theme';
import { globalStyles } from '../styles/globalStyles';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import CitySearchModal from '../components/weather/CitySearchModal';
import { clothesDao } from '../database';
import { getUserCity, clearWeatherCache, getApiKey, saveApiKey } from '../services/weatherService';

const SettingsScreen = () => {
  const [autoMarkDirty, setAutoMarkDirty] = useState(true);
  const [showWashConfirm, setShowWashConfirm] = useState(true);
  const [dirtyCount, setDirtyCount] = useState(0);
  const [totalClothes, setTotalClothes] = useState(0);
  const [currentCity, setCurrentCity] = useState(null);
  const [showCityModal, setShowCityModal] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [isDemoMode, setIsDemoMode] = useState(true);
  const [savingApiKey, setSavingApiKey] = useState(false);

  useEffect(() => {
    loadStats();
    loadCurrentCity();
    loadApiKey();
  }, []);

  const loadCurrentCity = async () => {
    const city = await getUserCity();
    setCurrentCity(city);
  };

  const loadApiKey = async () => {
    const key = await getApiKey();
    setApiKey(key || '');
    setIsDemoMode(!key);
  };

  const handleSaveApiKey = async () => {
    try {
      setSavingApiKey(true);
      const keyToSave = apiKey.trim() || null;
      await saveApiKey(keyToSave);
      setIsDemoMode(!keyToSave);
      Alert.alert('成功', isDemoMode ? '已启用真实天气模式' : '已切换为演示模式');
    } catch (error) {
      Alert.alert('错误', '保存失败，请重试');
    } finally {
      setSavingApiKey(false);
    }
  };

  const handleClearWeatherCache = async () => {
    Alert.alert(
      '确认清除',
      '确定要清除天气缓存数据吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定',
          onPress: async () => {
            await clearWeatherCache();
            Alert.alert('成功', '天气缓存已清除');
          },
        },
      ]
    );
  };

  const loadStats = async () => {
    try {
      const dirty = await clothesDao.getDirtyCount();
      const allClothes = await clothesDao.getAll();
      setDirtyCount(dirty);
      setTotalClothes(allClothes.length);
    } catch (error) {
      console.error('Load stats error:', error);
    }
  };

  const handleClearAllData = () => {
    Alert.alert(
      '警告',
      '确定要清空所有数据吗？此操作不可恢复。',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定清空',
          style: 'destructive',
          onPress: () => {
            Alert.alert('提示', 'MVP版本暂不支持此功能');
          },
        },
      ]
    );
  };

  const laundrySettingsItems = [
    {
      title: '标记已穿时自动设为脏衣',
      subtitle: '标记穿搭为已穿时，相关衣物自动加入脏衣篮',
      type: 'switch',
      value: autoMarkDirty,
      onValueChange: setAutoMarkDirty,
    },
    {
      title: '清洗确认对话框',
      subtitle: '一键清洗时显示确认对话框',
      type: 'switch',
      value: showWashConfirm,
      onValueChange: setShowWashConfirm,
    },
  ];

  const weatherSettingsItems = [
    {
      title: '当前城市',
      subtitle: currentCity ? `${currentCity.name}, ${currentCity.adm1}` : '未设置',
      type: 'action',
      onPress: () => setShowCityModal(true),
    },
    {
      title: '清除天气缓存',
      subtitle: '清除本地缓存的天气数据',
      type: 'action',
      onPress: handleClearWeatherCache,
    },
    {
      title: '天气数据源',
      subtitle: '和风天气 (免费版)',
      type: 'info',
    },
  ];

  // 渲染 API Key 配置项
  const renderApiKeySettings = () => (
    <Card style={styles.apiKeyCard}>
      <View style={styles.apiKeyHeader}>
        <Text style={styles.apiKeyTitle}>和风天气 API Key</Text>
        {isDemoMode ? (
          <Text style={styles.demoBadge}>演示模式</Text>
        ) : (
          <Text style={styles.activeBadge}>已启用</Text>
        )}
      </View>
      <Text style={styles.apiKeyHint}>
        请访问 https://dev.qweather.com/ 注册账号并获取免费 API Key
      </Text>
      <TextInput
        style={styles.apiKeyInput}
        value={apiKey}
        onChangeText={setApiKey}
        placeholder="输入你的 API Key，留空使用演示模式"
        autoCorrect={false}
        autoCapitalize="none"
      />
      <Button
        title={isDemoMode ? '启用真实天气' : '保存并切换'}
        onPress={handleSaveApiKey}
        loading={savingApiKey}
        style={styles.saveApiKeyButton}
      />
    </Card>
  );

  const otherItems = [
    { title: '数据管理', subtitle: '导出/导入数据', onPress: () => Alert.alert('提示', 'MVP版本暂不支持此功能') },
    { title: '清空所有数据', subtitle: '删除所有衣物和穿搭记录', onPress: handleClearAllData, danger: true },
    { title: '关于', subtitle: '版本 1.0.0' },
    { title: '帮助与反馈', subtitle: '' },
  ];

  return (
    <SafeAreaView style={globalStyles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>设置</Text>
      </View>

      <View style={styles.content}>
        {/* 统计卡片 */}
        <Card style={styles.statsCard}>
          <Text style={styles.statsTitle}>脏衣篮统计</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{dirtyCount}</Text>
              <Text style={styles.statLabel}>待清洗</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{totalClothes}</Text>
              <Text style={styles.statLabel}>总衣物</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {totalClothes > 0 ? Math.round(((totalClothes - dirtyCount) / totalClothes) * 100) : 100}%
              </Text>
              <Text style={styles.statLabel}>干净率</Text>
            </View>
          </View>
        </Card>

        {/* 脏衣篮设置 */}
        <Text style={styles.sectionTitle}>脏衣篮设置</Text>
        {laundrySettingsItems.map((item, index) => (
          <Card key={index} style={styles.settingItem} padding={false}>
            <View style={styles.settingContent}>
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>{item.title}</Text>
                {item.subtitle ? (
                  <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
                ) : null}
              </View>
              {item.type === 'switch' && (
                <Switch
                  value={item.value}
                  onValueChange={item.onValueChange}
                  trackColor={{ false: COLORS.borderLight, true: COLORS.laundry }}
                  thumbColor={COLORS.background}
                />
              )}
            </View>
          </Card>
        ))}

        {/* 天气设置 */}
        <Text style={styles.sectionTitle}>天气设置</Text>
        {weatherSettingsItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            activeOpacity={item.onPress ? 0.7 : 1}
            onPress={item.onPress}
            disabled={!item.onPress}
          >
            <Card style={styles.settingItem} padding={false}>
              <View style={styles.settingContent}>
                <View style={styles.settingText}>
                  <Text style={styles.settingTitle}>{item.title}</Text>
                  {item.subtitle ? (
                    <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
                  ) : null}
                </View>
                {item.type === 'action' && <Text style={styles.arrow}>›</Text>}
              </View>
            </Card>
          </TouchableOpacity>
        ))}

        {/* API Key 配置 */}
        {renderApiKeySettings()}

        {/* 其他设置 */}
        <Text style={styles.sectionTitle}>其他</Text>
        {otherItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            activeOpacity={0.7}
            onPress={item.onPress}
          >
            <Card style={styles.settingItem} padding={false}>
              <View style={styles.settingContent}>
                <View style={styles.settingText}>
                  <Text style={[
                    styles.settingTitle,
                    item.danger && styles.settingTitleDanger,
                  ]}>{item.title}</Text>
                  {item.subtitle ? (
                    <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
                  ) : null}
                </View>
                <Text style={styles.arrow}>›</Text>
              </View>
            </Card>
          </TouchableOpacity>
        ))}
      </View>

      {/* 城市选择弹窗 */}
      <CitySearchModal
        visible={showCityModal}
        onClose={() => {
          setShowCityModal(false);
        }}
        onCitySelect={() => {
          loadCurrentCity();
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xl,
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.text,
  },
  content: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
  },
  statsCard: {
    marginBottom: SPACING.md,
  },
  statsTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.medium,
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.laundry,
  },
  statLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.borderLight,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.bold,
    color: COLORS.text,
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
  settingItem: {
    marginBottom: 0,
  },
  settingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.lg,
  },
  settingText: {
    flex: 1,
    marginRight: SPACING.md,
  },
  settingTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.medium,
    color: COLORS.text,
  },
  settingTitleDanger: {
    color: COLORS.error,
  },
  settingSubtitle: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  arrow: {
    fontSize: FONTS.sizes.xxl,
    color: COLORS.textLight,
  },
  apiKeyCard: {
    marginBottom: SPACING.md,
  },
  apiKeyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  apiKeyTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.medium,
    color: COLORS.text,
  },
  demoBadge: {
    backgroundColor: COLORS.backgroundSecondary,
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  activeBadge: {
    backgroundColor: COLORS.primary,
    color: COLORS.background,
    fontSize: FONTS.sizes.xs,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  apiKeyHint: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  apiKeyInput: {
    backgroundColor: COLORS.backgroundSecondary,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  saveApiKeyButton: {
    alignSelf: 'flex-start',
  },
});

export default SettingsScreen;
