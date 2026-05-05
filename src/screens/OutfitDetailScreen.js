/**
 * 套装详情页面
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../styles/theme';
import { globalStyles } from '../styles/globalStyles';
import { outfitsDao, clothesDao } from '../database';
import { CLOTHING_CATEGORY_LABELS } from '../utils/constants';
import Button from '../components/common/Button';
import Loading from '../components/common/Loading';
import Card from '../components/common/Card';

const OutfitDetailScreen = ({ navigation, route }) => {
  const { outfitId } = route.params;
  const [outfit, setOutfit] = useState(null);
  const [clothesDetails, setClothesDetails] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadOutfitDetails();
    });
    return unsubscribe;
  }, [navigation]);

  const loadOutfitDetails = async () => {
    try {
      setLoading(true);
      const data = await outfitsDao.getById(outfitId);
      setOutfit(data);

      // 加载所有衣物的详细信息（使用批量查询，优化N+1问题）
      const clothes = data.clothes_ids || {};
      const allClothIds = Object.values(clothes).flat();

      const allClothes = await clothesDao.getByIds(allClothIds);
      const details = {};
      allClothes.forEach((cloth) => {
        details[cloth.id] = cloth;
      });
      setClothesDetails(details);
    } catch (error) {
      console.error('Load outfit details error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFavorite = async () => {
    try {
      await outfitsDao.toggleFavorite(outfitId);
      setOutfit((prev) => ({ ...prev, is_favorite: !prev.is_favorite }));
    } catch (error) {
      console.error('Toggle favorite error:', error);
      Alert.alert('错误', '操作失败，请重试');
    }
  };

  const handleDelete = () => {
    Alert.alert(
      '确认删除',
      '确定要删除这套搭配吗？删除后无法恢复。',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: async () => {
            try {
              await outfitsDao.delete(outfitId);
              navigation.goBack();
            } catch (error) {
              console.error('Delete outfit error:', error);
              Alert.alert('错误', '删除失败，请重试');
            }
          },
        },
      ]
    );
  };

  const handleApplyToToday = () => {
    Alert.alert('提示', '应用到今日穿搭功能即将上线', [
      { text: '确定' },
    ]);
  };

  const renderClothesByCategory = (category, clothIds) => {
    if (!clothIds || clothIds.length === 0) return null;

    return (
      <View key={category} style={styles.categorySection}>
        <Text style={styles.categoryTitle}>
          {CLOTHING_CATEGORY_LABELS[category] || category} ({clothIds.length})
        </Text>
        <View style={styles.clothesRow}>
          {clothIds.map((clothId) => {
            const cloth = clothesDetails[clothId];
            if (!cloth) return null;

            return (
              <TouchableOpacity
                key={clothId}
                style={styles.clothItem}
                onPress={() => navigation.navigate('ClothDetail', { clothId })}
              >
                <Image
                  source={{ uri: cloth.front_image }}
                  style={styles.clothImage}
                />
                <Text style={styles.clothName} numberOfLines={1}>
                  {cloth.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  if (loading) {
    return <Loading message="加载中..." />;
  }

  if (!outfit) {
    return (
      <SafeAreaView style={globalStyles.container}>
        <View style={globalStyles.centerContainer}>
          <Text>套装不存在</Text>
          <Button
            title="返回"
            variant="secondary"
            onPress={() => navigation.goBack()}
            style={{ marginTop: SPACING.lg }}
          />
        </View>
      </SafeAreaView>
    );
  }

  const clothes = outfit.clothes_ids || {};

  return (
    <SafeAreaView style={globalStyles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← 返回</Text>
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={handleToggleFavorite}
          >
            <Text style={styles.favoriteIcon}>
              {outfit.is_favorite ? '❤️' : '🤍'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() =>
              navigation.navigate('EditOutfit', { outfitId })
            }
          >
            <Text style={styles.editButton}>编辑</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Card style={styles.infoCard}>
          <Text style={styles.outfitName}>{outfit.name}</Text>
          <View style={styles.outfitMeta}>
            <Text style={styles.metaText}>
              {Object.values(clothes).reduce((sum, arr) => sum + arr.length, 0)} 件衣物
            </Text>
            {outfit.is_favorite && (
              <Text style={styles.metaBadge}>已收藏</Text>
            )}
          </View>
        </Card>

        <View style={styles.clothesSection}>
          <Text style={styles.sectionTitle}>包含衣物</Text>
          {Object.entries(clothes).map(([category, clothIds]) =>
            renderClothesByCategory(category, clothIds)
          )}
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="应用到今日穿搭"
          onPress={handleApplyToToday}
          style={styles.applyButton}
        />
        <Button
          title="删除套装"
          variant="text"
          onPress={handleDelete}
          textStyle={styles.deleteButtonText}
        />
      </View>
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
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  backButton: {
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    marginLeft: SPACING.lg,
  },
  favoriteIcon: {
    fontSize: 20,
  },
  editButton: {
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
  infoCard: {
    marginBottom: SPACING.xl,
  },
  outfitName: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  outfitMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  metaText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
  },
  metaBadge: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.background,
    backgroundColor: COLORS.success,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.round,
  },
  clothesSection: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.medium,
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  categorySection: {
    marginBottom: SPACING.lg,
  },
  categoryTitle: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  clothesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  clothItem: {
    width: '30%',
    alignItems: 'center',
  },
  clothImage: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.xs,
  },
  clothName: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.text,
    textAlign: 'center',
  },
  bottomSpace: {
    height: 120,
  },
  footer: {
    padding: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    backgroundColor: COLORS.background,
  },
  applyButton: {
    marginBottom: SPACING.md,
  },
  deleteButtonText: {
    color: COLORS.error,
  },
});

export default OutfitDetailScreen;
