/**
 * 衣物详情页面
 */

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../styles/theme';
import { globalStyles } from '../styles/globalStyles';
import { clothesDao } from '../database';
import { deleteImage } from '../services/imageService';
import { formatPrice } from '../utils/helpers';
import { SEASON_ICONS, SCENE_ICONS } from '../utils/constants';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import Loading from '../components/common/Loading';

const ClothDetailScreen = ({ route, navigation }) => {
  const { clothId } = route.params;
  const [cloth, setCloth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showBackImage, setShowBackImage] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadClothData();
    });
    return unsubscribe;
  }, [clothId, navigation]);

  const loadClothData = async () => {
    try {
      setLoading(true);
      const data = await clothesDao.getById(clothId);
      setCloth(data);
    } catch (error) {
      console.error('Load cloth detail error:', error);
      Alert.alert('错误', '加载衣物详情失败');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleDirty = async () => {
    try {
      setUpdatingStatus(true);
      const newStatus = !cloth.is_dirty;
      await clothesDao.markDirty(clothId, newStatus);
      setCloth((prev) => ({ ...prev, is_dirty: newStatus }));
    } catch (error) {
      console.error('Toggle dirty status error:', error);
      Alert.alert('错误', '更新状态失败');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      '确认删除',
      '确定要删除这件衣物吗？此操作不可撤销。',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: async () => {
            try {
              if (cloth.front_image) {
                await deleteImage(cloth.front_image);
              }
              if (cloth.back_image) {
                await deleteImage(cloth.back_image);
              }
              await clothesDao.delete(clothId);
              navigation.goBack();
            } catch (error) {
              console.error('Delete cloth error:', error);
              Alert.alert('错误', '删除失败');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return <Loading message="加载中..." />;
  }

  if (!cloth) {
    return (
      <SafeAreaView style={globalStyles.container}>
        <View style={globalStyles.centerContainer}>
          <Text>衣物不存在</Text>
          <Button
            title="返回"
            variant="secondary"
            onPress={() => navigation.goBack()}
          />
        </View>
      </SafeAreaView>
    );
  }

  const currentImage = showBackImage && cloth.back_image
    ? cloth.back_image
    : cloth.front_image;

  return (
    <SafeAreaView style={globalStyles.container} edges={['top']}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: currentImage }}
            style={styles.image}
            resizeMode="cover"
          />

          {cloth.back_image && (
            <View style={styles.imageToggleContainer}>
              <TouchableOpacity
                style={[styles.imageToggle, !showBackImage && styles.imageToggleActive]}
                onPress={() => setShowBackImage(false)}
              >
                <Text style={[styles.imageToggleText, !showBackImage && styles.imageToggleTextActive]}>
                  正面
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.imageToggle, showBackImage && styles.imageToggleActive]}
                onPress={() => setShowBackImage(true)}
              >
                <Text style={[styles.imageToggleText, showBackImage && styles.imageToggleTextActive]}>
                  反面
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <Button
            title="返回"
            variant="text"
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          />
        </View>

        <View style={styles.content}>
          <View style={styles.headerRow}>
            <Text style={styles.name}>{cloth.name}</Text>
            <View style={[styles.statusBadge, cloth.is_dirty ? styles.dirtyBadge : styles.cleanBadge]}>
              <Text style={styles.statusText}>
                {cloth.is_dirty ? '脏' : '干净'}
              </Text>
            </View>
          </View>

          <Card style={styles.infoCard}>
            <View style={styles.infoSection}>
              <Text style={styles.sectionTitle}>季节标签</Text>
              <View style={styles.tagsRow}>
                {cloth.season_tags.map((tag, index) => (
                  <View key={index} style={styles.tagPill}>
                    <Text style={styles.tagEmoji}>{SEASON_ICONS[tag] || ''}</Text>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoSection}>
              <Text style={styles.sectionTitle}>场景标签</Text>
              <View style={styles.tagsRow}>
                {cloth.scene_tags.map((tag, index) => (
                  <View key={index} style={styles.tagPill}>
                    <Text style={styles.tagEmoji}>{SCENE_ICONS[tag] || ''}</Text>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>颜色</Text>
              <Text style={styles.infoValue}>{cloth.color_tag}</Text>
            </View>

            {cloth.material_tag && (
              <>
                <View style={styles.divider} />
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>材质</Text>
                  <Text style={styles.infoValue}>{cloth.material_tag}</Text>
                </View>
              </>
            )}

            {cloth.price && (
              <>
                <View style={styles.divider} />
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>价格</Text>
                  <Text style={styles.infoValue}>{formatPrice(cloth.price)}</Text>
                </View>
              </>
            )}

            {cloth.purchase_date && (
              <>
                <View style={styles.divider} />
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>购买日期</Text>
                  <Text style={styles.infoValue}>{cloth.purchase_date}</Text>
                </View>
              </>
            )}

            {cloth.remark && (
              <>
                <View style={styles.divider} />
                <View style={styles.infoSection}>
                  <Text style={styles.sectionTitle}>备注</Text>
                  <Text style={styles.remarkText}>{cloth.remark}</Text>
                </View>
              </>
            )}
          </Card>

          <Button
            title={cloth.is_dirty ? '标记为已洗' : '标记为脏衣'}
            variant={cloth.is_dirty ? 'secondary' : 'primary'}
            onPress={handleToggleDirty}
            loading={updatingStatus}
            style={styles.actionButton}
          />

          <Button
            title="编辑衣物"
            variant="secondary"
            onPress={() => navigation.navigate('EditCloth', { clothId })}
            style={styles.actionButton}
          />

          <Button
            title="删除衣物"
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
  scrollView: {
    flex: 1,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageToggleContainer: {
    position: 'absolute',
    bottom: SPACING.lg,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  imageToggle: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: BORDER_RADIUS.md,
  },
  imageToggleActive: {
    backgroundColor: COLORS.primary,
  },
  imageToggleText: {
    color: COLORS.background,
    fontSize: FONTS.sizes.sm,
  },
  imageToggleTextActive: {
    fontWeight: FONTS.weights.medium,
  },
  backButton: {
    position: 'absolute',
    top: SPACING.lg,
    left: SPACING.lg,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: BORDER_RADIUS.round,
  },
  content: {
    padding: SPACING.lg,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  name: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.text,
    flex: 1,
    marginRight: SPACING.md,
  },
  statusBadge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.round,
  },
  cleanBadge: {
    backgroundColor: COLORS.success,
  },
  dirtyBadge: {
    backgroundColor: COLORS.laundry,
  },
  statusText: {
    color: COLORS.background,
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.medium,
  },
  infoCard: {
    marginBottom: SPACING.lg,
  },
  infoSection: {
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
    fontWeight: FONTS.weights.medium,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  tagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundSecondary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.round,
  },
  tagEmoji: {
    fontSize: 14,
    marginRight: SPACING.xs,
  },
  tagText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.text,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderLight,
    marginVertical: SPACING.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    fontWeight: FONTS.weights.medium,
  },
  infoValue: {
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
  },
  remarkText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
    lineHeight: 22,
  },
  actionButton: {
    marginBottom: SPACING.md,
  },
  deleteButtonText: {
    color: COLORS.error,
  },
});

export default ClothDetailScreen;
