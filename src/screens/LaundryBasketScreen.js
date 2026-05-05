/**
 * 脏衣篮页面
 * 管理需要清洗的衣物
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, FONTS, SPACING, BORDER_RADIUS, SIZES } from '../styles/theme';
import { globalStyles } from '../styles/globalStyles';
import EmptyState from '../components/common/EmptyState';
import ClothCard from '../components/wardrobe/ClothCard';
import AddDirtyClothModal from '../components/laundry/AddDirtyClothModal';
import { clothesDao } from '../database';

const LaundryBasketScreen = ({ navigation }) => {
  const [dirtyClothes, setDirtyClothes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [dirtyCount, setDirtyCount] = useState(0);

  // 页面聚焦时刷新数据
  useFocusEffect(
    useCallback(() => {
      loadDirtyClothes();
    }, [])
  );

  const loadDirtyClothes = async () => {
    try {
      setLoading(true);
      const clothes = await clothesDao.getDirtyClothes();
      setDirtyClothes(clothes);
      setDirtyCount(clothes.length);
    } catch (error) {
      console.error('Load dirty clothes error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClothPress = (cloth) => {
    navigation.navigate('ClothDetail', { clothId: cloth.id });
  };

  const handleClothLongPress = (cloth) => {
    Alert.alert(
      '标记为干净',
      `确定将「${cloth.name}」标记为干净吗？`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定',
          onPress: async () => {
            try {
              await clothesDao.markAsClean(cloth.id);
              await loadDirtyClothes();
            } catch (error) {
              console.error('Mark as clean error:', error);
              Alert.alert('错误', '标记失败，请重试');
            }
          },
        },
      ]
    );
  };

  const handleAddDirty = async (ids) => {
    try {
      await clothesDao.markMultipleAsDirty(ids);
      await loadDirtyClothes();
    } catch (error) {
      console.error('Mark as dirty error:', error);
      Alert.alert('错误', '标记失败，请重试');
    }
  };

  const handleWashAll = () => {
    if (dirtyClothes.length === 0) return;

    Alert.alert(
      '一键清洗',
      `确定将 ${dirtyClothes.length} 件衣物全部标记为干净吗？`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定清洗',
          onPress: async () => {
            try {
              await clothesDao.markAllAsClean();
              await loadDirtyClothes();
              Alert.alert('完成', '所有衣物已标记为干净 🎉');
            } catch (error) {
              console.error('Wash all error:', error);
              Alert.alert('错误', '清洗失败，请重试');
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => handleClothPress(item)}
      onLongPress={() => handleClothLongPress(item)}
      delayLongPress={500}
    >
      <ClothCard cloth={item} />
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <EmptyState
      icon={<Text style={styles.emptyIcon}>✨</Text>}
      title="所有衣物都是干净的"
      description="穿过的衣物可以标记为脏衣，集中在这里管理"
      buttonTitle="手动添加脏衣"
      onButtonPress={() => setShowAddModal(true)}
    />
  );

  return (
    <SafeAreaView style={globalStyles.container} edges={['top']}>
      {/* 头部统计 */}
      <View style={styles.header}>
        <Text style={styles.title}>脏衣篮</Text>
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{dirtyCount}</Text>
            <Text style={styles.statLabel}>待清洗</Text>
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddModal(true)}
          >
            <Text style={styles.addButtonText}>+ 添加</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 衣物列表 */}
      <FlatList
        data={dirtyClothes}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.columnWrapper}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
      />

      {/* 一键清洗悬浮按钮 */}
      {dirtyCount > 0 && (
        <TouchableOpacity
          style={styles.washAllButton}
          onPress={handleWashAll}
          activeOpacity={0.8}
        >
          <Text style={styles.washAllIcon}>🧺</Text>
          <Text style={styles.washAllText}>一键清洗</Text>
        </TouchableOpacity>
      )}

      {/* 添加脏衣弹窗 */}
      <AddDirtyClothModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        onConfirm={handleAddDirty}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: BORDER_RADIUS.md,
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
  addButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
  },
  addButtonText: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.medium,
    color: COLORS.background,
  },
  listContent: {
    padding: SPACING.lg,
    flexGrow: 1,
  },
  columnWrapper: {
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  emptyIcon: {
    fontSize: 64,
  },
  washAllButton: {
    position: 'absolute',
    bottom: SPACING.xl,
    right: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.laundry,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: SIZES.fab / 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  washAllIcon: {
    fontSize: 20,
    marginRight: SPACING.sm,
  },
  washAllText: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.bold,
    color: COLORS.background,
  },
});

export default LaundryBasketScreen;
