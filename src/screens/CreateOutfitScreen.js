/**
 * 创建搭配套装页面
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
import { CLOTHING_CATEGORIES, CLOTHING_CATEGORY_LABELS } from '../utils/constants';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import Loading from '../components/common/Loading';
import ClothCard from '../components/wardrobe/ClothCard';

const CreateOutfitScreen = ({ navigation, route }) => {
  const isEditing = route.params?.isEditing || false;
  const editOutfitId = route.params?.outfitId || null;

  const [name, setName] = useState('');
  const [selectedClothes, setSelectedClothes] = useState({
    tops: [],
    bottoms: [],
    outerwear: [],
    shoes: [],
    accessories: [],
  });
  const [activeCategory, setActiveCategory] = useState('tops');
  const [clothes, setClothes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEditing && editOutfitId) {
      loadOutfitData();
    } else {
      loadClothes();
    }
  }, []);

  const loadOutfitData = async () => {
    try {
      setLoading(true);
      const outfit = await outfitsDao.getById(editOutfitId);
      if (outfit) {
        setName(outfit.name);
        setSelectedClothes(outfit.clothes_ids || {
          tops: [],
          bottoms: [],
          outerwear: [],
          shoes: [],
          accessories: [],
        });
      }
      await loadClothes();
    } catch (error) {
      console.error('Load outfit data error:', error);
      setLoading(false);
    }
  };

  const loadClothes = async () => {
    try {
      // 按当前选中的分类过滤衣物
      const data = await clothesDao.getAll({ category: activeCategory });
      setClothes(data);
    } catch (error) {
      console.error('Load clothes error:', error);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = '请输入套装名称';
    }

    const hasSelectedClothes = Object.values(selectedClothes).some(
      (arr) => arr.length > 0
    );
    if (!hasSelectedClothes) {
      newErrors.clothes = '请至少选择一件衣物';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 获取所有选中衣物的详情（使用批量查询，优化N+1问题）
  const getAllSelectedClothesDetails = async () => {
    const allSelectedIds = Object.values(selectedClothes).flat();
    return await clothesDao.getByIds(allSelectedIds);
  };

  // 获取套装缩略图（第一件选中衣物的正面图片）
  const getOutfitThumbnail = (allClothes) => {
    for (const category of CLOTHING_CATEGORIES) {
      const clothesInCategory = selectedClothes[category];
      if (clothesInCategory && clothesInCategory.length > 0) {
        const firstClothId = clothesInCategory[0];
        const cloth = allClothes.find((c) => c.id === firstClothId);
        if (cloth && cloth.front_image) {
          return cloth.front_image;
        }
      }
    }
    return null;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      setSaving(true);

      // 获取所有选中衣物详情用于生成缩略图
      const allSelectedClothes = await getAllSelectedClothesDetails();
      const thumbnail = getOutfitThumbnail(allSelectedClothes);

      if (isEditing) {
        await outfitsDao.update(editOutfitId, {
          name,
          clothes_ids: selectedClothes,
          thumbnail,
        });
        Alert.alert('成功', '套装已更新', [
          { text: '确定', onPress: () => navigation.goBack() },
        ]);
      } else {
        await outfitsDao.create({
          name,
          clothes_ids: selectedClothes,
          thumbnail,
        });
        Alert.alert('成功', '套装创建成功', [
          { text: '确定', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (error) {
      console.error('Save outfit error:', error);
      Alert.alert('错误', '保存失败，请重试');
    } finally {
      setSaving(false);
    }
  };

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
    // 切换分类时重新加载对应分类的衣物
    loadClothesByCategory(category);
  };

  const loadClothesByCategory = async (category) => {
    try {
      setLoading(true);
      const data = await clothesDao.getAll({ category });
      setClothes(data);
    } catch (error) {
      console.error('Load clothes by category error:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleClothSelection = (clothId) => {
    const isSelected = selectedClothes[activeCategory]?.includes(clothId);

    setSelectedClothes((prev) => ({
      ...prev,
      [activeCategory]: isSelected
        ? prev[activeCategory].filter((id) => id !== clothId)
        : [...(prev[activeCategory] || []), clothId],
    }));
  };

  const isClothSelected = (clothId) => {
    // 只检查当前分类的选中状态
    return selectedClothes[activeCategory]?.includes(clothId);
  };

  const getSelectedCount = () => {
    return Object.values(selectedClothes).reduce((sum, arr) => sum + arr.length, 0);
  };

  // 获取已选中衣物的详细信息用于预览
  const getSelectedClothesDetails = () => {
    const allSelectedIds = Object.values(selectedClothes).flat();
    return clothes.filter((cloth) => allSelectedIds.includes(cloth.id));
  };

  if (loading) {
    return <Loading message="加载中..." />;
  }

  return (
    <SafeAreaView style={globalStyles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← 取消</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{isEditing ? '编辑套装' : '创建套装'}</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Input
          label="套装名称"
          value={name}
          onChangeText={setName}
          placeholder="例如：休闲出行、商务通勤"
          error={errors.name}
        />

        {/* 已选预览 */}
        <View style={styles.previewSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>已选衣物</Text>
            <Text style={styles.sectionCount}>{getSelectedCount()} 件</Text>
          </View>
          {getSelectedCount() === 0 ? (
            <Text style={styles.emptyPreview}>
              {errors.clothes || '请在下方选择衣物'}
            </Text>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.previewScroll}>
              {getSelectedClothesDetails().map((cloth) => (
                <View key={cloth.id} style={styles.previewItem}>
                  <Image
                    source={{ uri: cloth.front_image }}
                    style={styles.previewImage}
                  />
                </View>
              ))}
            </ScrollView>
          )}
        </View>

        {/* 分类切换 */}
        <View style={styles.categorySection}>
          <Text style={styles.sectionTitle}>选择衣物</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
            {CLOTHING_CATEGORIES.map((category) => (
              <TouchableOpacity
                key={category}
                style={[
                  styles.categoryButton,
                  activeCategory === category && styles.categoryButtonActive,
                ]}
                onPress={() => handleCategoryChange(category)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    activeCategory === category && styles.categoryTextActive,
                  ]}
                >
                  {CLOTHING_CATEGORY_LABELS[category]}
                </Text>
                {selectedClothes[category]?.length > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {selectedClothes[category].length}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* 衣物列表 */}
        <View style={styles.clothesList}>
          {clothes.length === 0 ? (
            <Text style={styles.emptyClothes}>
              衣橱中还没有衣物，请先添加衣物
            </Text>
          ) : (
            <View style={styles.clothesGrid}>
              {clothes.map((cloth) => (
                <TouchableOpacity
                  key={cloth.id}
                  style={[
                    styles.clothCardWrapper,
                    isClothSelected(cloth.id) && styles.clothCardSelected,
                  ]}
                  onPress={() => toggleClothSelection(cloth.id)}
                >
                  <ClothCard cloth={cloth} onPress={null} />
                  {isClothSelected(cloth.id) && (
                    <View style={styles.selectionBadge}>
                      <Text style={styles.selectionCheck}>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title={isEditing ? '保存修改' : '创建套装'}
          onPress={handleSave}
          loading={saving}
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
  title: {
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.text,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
  previewSection: {
    marginBottom: SPACING.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.medium,
    color: COLORS.text,
  },
  sectionCount: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
  },
  emptyPreview: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.error,
    textAlign: 'center',
    padding: SPACING.lg,
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: BORDER_RADIUS.md,
  },
  previewScroll: {
    flexGrow: 0,
  },
  previewItem: {
    marginRight: SPACING.md,
  },
  previewImage: {
    width: 60,
    height: 60,
    borderRadius: BORDER_RADIUS.sm,
  },
  categorySection: {
    marginBottom: SPACING.lg,
  },
  categoryScroll: {
    marginTop: SPACING.md,
    flexGrow: 0,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    marginRight: SPACING.md,
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: BORDER_RADIUS.round,
  },
  categoryButtonActive: {
    backgroundColor: COLORS.primary,
  },
  categoryText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
  },
  categoryTextActive: {
    color: COLORS.background,
  },
  badge: {
    marginLeft: SPACING.xs,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 10,
    color: COLORS.background,
    fontWeight: FONTS.weights.bold,
  },
  clothesList: {
    marginBottom: SPACING.lg,
  },
  emptyClothes: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    padding: SPACING.xl,
  },
  clothesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.lg,
  },
  clothCardWrapper: {
    width: '47%',
    position: 'relative',
  },
  clothCardSelected: {
    opacity: 0.8,
  },
  selectionBadge: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectionCheck: {
    color: COLORS.background,
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.bold,
  },
  bottomSpace: {
    height: 100,
  },
  footer: {
    padding: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    backgroundColor: COLORS.background,
  },
});

export default CreateOutfitScreen;
