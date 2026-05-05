/**
 * 穿搭详情页面
 * 显示某一天的穿搭详情
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../styles/theme';
import { calendarDao, outfitsDao, clothesDao } from '../database';
import { globalStyles } from '../styles/globalStyles';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Loading from '../components/common/Loading';
import DirtyBadge from '../components/wardrobe/DirtyBadge';

const OutfitDayDetailScreen = ({ route, navigation }) => {
  const { date, outfitRecord: initialOutfitRecord } = route.params;
  const [outfitRecord, setOutfitRecord] = useState(initialOutfitRecord);
  const [outfitDetail, setOutfitDetail] = useState(null);
  const [clothesList, setClothesList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDetailData();
  }, [date]);

  const loadDetailData = async () => {
    try {
      setLoading(true);
      // 获取最新的穿搭记录
      const record = await calendarDao.getByDate(date);
      setOutfitRecord(record);

      if (!record) {
        setLoading(false);
        return;
      }

      // 如果是套装，加载套装详情
      if (record.outfit_id) {
        const outfit = await outfitsDao.getById(record.outfit_id);
        setOutfitDetail(outfit);

        // 加载套装中的所有衣物
        const clothesIds = Object.values(outfit.clothes_ids).flat();
        const clothes = await clothesDao.getByIds(clothesIds);
        setClothesList(clothes);
      } else {
        // 如果是单件衣物
        const clothes = await clothesDao.getByIds(record.clothes_ids);
        setClothesList(clothes);
      }
    } catch (error) {
      console.error('Load detail error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsWorn = async () => {
    Alert.alert(
      '确认标记',
      '标记为已穿后，涉及的衣物将被标记为脏衣，是否继续？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确认',
          onPress: async () => {
            try {
              await calendarDao.markAsWorn(date);
              setOutfitRecord(prev => ({ ...prev, is_worn: true }));
              // 标记成功后重新加载衣物列表，显示脏标记
              await loadDetailData();
              Alert.alert('成功', '已标记为已穿');
            } catch (error) {
              console.error('Mark as worn error:', error);
              Alert.alert('错误', '标记失败，请重试');
            }
          },
        },
      ]
    );
  };

  const handleDelete = () => {
    Alert.alert(
      '确认删除',
      '确定要删除这天的穿搭记录吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: async () => {
            try {
              await calendarDao.delete(date);
              Alert.alert('成功', '已删除穿搭记录', [
                { text: '确定', onPress: () => navigation.goBack() }
              ]);
            } catch (error) {
              console.error('Delete error:', error);
              Alert.alert('错误', '删除失败，请重试');
            }
          },
        },
      ]
    );
  };

  const handleEdit = () => {
    navigation.navigate('SelectOutfit', { date });
  };

  if (loading) {
    return <Loading />;
  }

  if (!outfitRecord) {
    return (
      <SafeAreaView style={globalStyles.container} edges={['top']}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📅</Text>
          <Text style={styles.emptyTitle}>暂无穿搭记录</Text>
          <Button
            title="添加穿搭"
            onPress={() => navigation.navigate('SelectOutfit', { date })}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={globalStyles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>穿搭详情</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.content}>
        {/* 日期信息 */}
        <Card style={styles.dateCard}>
          <View style={styles.dateRow}>
            <Text style={styles.dateText}>{date}</Text>
            {outfitRecord.is_worn && (
              <View style={styles.wornBadge}>
                <Text style={styles.wornText}>已穿</Text>
              </View>
            )}
          </View>
          {outfitDetail && (
            <Text style={styles.outfitName}>套装：{outfitDetail.name}</Text>
          )}
        </Card>

        {/* 衣物列表 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>穿搭衣物</Text>
          <View style={styles.clothesGrid}>
            {clothesList.map((cloth) => (
              <View key={cloth.id} style={styles.clothItem}>
                <Image
                  source={{ uri: cloth.front_image }}
                  style={styles.clothImage}
                  resizeMode="cover"
                />
                <Text style={styles.clothName} numberOfLines={1}>
                  {cloth.name}
                </Text>
                {cloth.is_dirty && (
                  <View style={styles.dirtyBadge}>
                    <DirtyBadge small />
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>

        {/* 操作按钮 */}
        <View style={styles.actions}>
          {!outfitRecord.is_worn && (
            <Button
              title="标记为已穿"
              onPress={handleMarkAsWorn}
              style={styles.actionButton}
            />
          )}
          <Button
            title="编辑穿搭"
            variant="secondary"
            onPress={handleEdit}
            style={styles.actionButton}
          />
          <Button
            title="删除记录"
            variant="text"
            onPress={handleDelete}
            textStyle={styles.deleteButtonText}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    fontSize: 24,
    color: COLORS.text,
  },
  title: {
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.text,
  },
  headerRight: {
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  emptyIcon: {
    fontSize: 60,
    marginBottom: SPACING.lg,
  },
  emptyTitle: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },
  dateCard: {
    marginBottom: SPACING.lg,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateText: {
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.bold,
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
  outfitName: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
  },
  section: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.bold,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  clothesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  clothItem: {
    width: '30%',
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
    backgroundColor: COLORS.background,
    position: 'relative',
  },
  clothImage: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: COLORS.backgroundSecondary,
  },
  clothName: {
    padding: SPACING.xs,
    fontSize: FONTS.sizes.xs,
    color: COLORS.text,
  },
  dirtyBadge: {
    position: 'absolute',
    top: SPACING.xs,
    right: SPACING.xs,
  },
  actions: {
    gap: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  actionButton: {
    marginBottom: SPACING.md,
  },
  deleteButtonText: {
    color: COLORS.error,
  },
});

export default OutfitDayDetailScreen;
