/**
 * 选择穿搭页面
 * 可以选择套装或单件衣物
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SectionList,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../styles/theme';
import { calendarDao, outfitsDao, clothesDao } from '../database';
import { globalStyles } from '../styles/globalStyles';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import Loading from '../components/common/Loading';
import { CLOTHING_CATEGORY_LABELS } from '../utils/constants';

const SelectOutfitScreen = ({ route, navigation }) => {
  const { date } = route.params;
  const [activeTab, setActiveTab] = useState('outfit'); // 'outfit' or 'clothes'
  const [outfits, setOutfits] = useState([]);
  const [clothes, setClothes] = useState([]);
  const [selectedOutfit, setSelectedOutfit] = useState(null);
  const [selectedClothes, setSelectedClothes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      // 使用批量查询方法，解决N+1问题
      const outfitList = await outfitsDao.getAllWithThumbnails();
      setOutfits(outfitList);

      // 加载所有衣物
      const clothList = await clothesDao.getAll({ is_dirty: false });
      setClothes(clothList);
    } catch (error) {
      console.error('Load data error:', error);
    } finally {
      setLoading(false);
    }
  };

  // 按分类分组衣物数据
  const groupedClothes = useMemo(() => {
    const categoryOrder = ['tops', 'bottoms', 'outerwear', 'shoes', 'accessories'];
    const groups = [];

    categoryOrder.forEach(category => {
      const categoryClothes = clothes.filter(cloth => cloth.category === category);
      if (categoryClothes.length > 0) {
        groups.push({
          title: CLOTHING_CATEGORY_LABELS[category] || category,
          data: categoryClothes,
        });
      }
    });

    // 未分类的衣物
    const otherClothes = clothes.filter(cloth => !categoryOrder.includes(cloth.category));
    if (otherClothes.length > 0) {
      groups.push({
        title: '其他',
        data: otherClothes,
      });
    }

    return groups;
  }, [clothes]);

  const handleSelectOutfit = (outfit) => {
    if (selectedOutfit?.id === outfit.id) {
      setSelectedOutfit(null);
    } else {
      setSelectedOutfit(outfit);
      setSelectedClothes([]); // 清空衣物选择
    }
  };

  const handleSelectCloth = (clothId) => {
    setSelectedClothes(prev => {
      if (prev.includes(clothId)) {
        return prev.filter(id => id !== clothId);
      } else {
        setSelectedOutfit(null); // 清空套装选择
        return [...prev, clothId];
      }
    });
  };

  const handleSave = async () => {
    if (!selectedOutfit && selectedClothes.length === 0) {
      Alert.alert('提示', '请选择套装或衣物');
      return;
    }

    try {
      setSaving(true);
      await calendarDao.upsert({
        date,
        outfit_id: selectedOutfit?.id || null,
        clothes_ids: selectedClothes,
        is_worn: false,
      });

      Alert.alert('成功', '穿搭已保存', [
        { text: '确定', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      console.error('Save outfit error:', error);
      Alert.alert('错误', '保存失败，请重试');
    } finally {
      setSaving(false);
    }
  };

  const renderOutfitItem = ({ item }) => {
    const isSelected = selectedOutfit?.id === item.id;
    return (
      <TouchableOpacity
        style={[styles.outfitItem, isSelected && styles.outfitItemSelected]}
        onPress={() => handleSelectOutfit(item)}
      >
        <View style={styles.outfitImageContainer}>
          {item.firstClothImage ? (
            <Image
              source={{ uri: item.firstClothImage }}
              style={styles.outfitImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.outfitImagePlaceholder}>
              <Text style={styles.outfitImageIcon}>👔</Text>
            </View>
          )}
          {item.is_favorite && (
            <Text style={styles.favoriteIcon}>❤️</Text>
          )}
        </View>
        <Text style={styles.outfitName} numberOfLines={1}>
          {item.name}
        </Text>
        {isSelected && (
          <View style={styles.selectedCheck}>
            <Text style={styles.selectedCheckText}>✓</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderClothItem = ({ item }) => {
    const isSelected = selectedClothes.includes(item.id);
    return (
      <TouchableOpacity
        style={[styles.clothItem, isSelected && styles.clothItemSelected]}
        onPress={() => handleSelectCloth(item.id)}
      >
        <Image
          source={{ uri: item.front_image }}
          style={styles.clothImage}
          resizeMode="cover"
        />
        <Text style={styles.clothName} numberOfLines={1}>
          {item.name}
        </Text>
        {isSelected && (
          <View style={styles.selectedCheck}>
            <Text style={styles.selectedCheckText}>✓</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (loading) {
    return <Loading />;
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
        <Text style={styles.title}>选择穿搭</Text>
        <View style={styles.headerRight} />
      </View>

      {/* Tab 切换 */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'outfit' && styles.tabActive]}
          onPress={() => setActiveTab('outfit')}
        >
          <Text style={[styles.tabText, activeTab === 'outfit' && styles.tabTextActive]}>
            选择套装
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'clothes' && styles.tabActive]}
          onPress={() => setActiveTab('clothes')}
        >
          <Text style={[styles.tabText, activeTab === 'clothes' && styles.tabTextActive]}>
            选择衣物
          </Text>
        </TouchableOpacity>
      </View>

      {/* 内容区域 */}
      {activeTab === 'outfit' ? (
        <View style={styles.content}>
          {outfits.length === 0 ? (
            <EmptyState
              icon={<Text style={styles.emptyIcon}>👔</Text>}
              title="暂无套装"
              description="先去创建一些套装吧"
            />
          ) : (
            <FlatList
              data={outfits}
              renderItem={renderOutfitItem}
              keyExtractor={(item) => String(item.id)}
              numColumns={2}
              contentContainerStyle={styles.listContent}
              columnWrapperStyle={styles.row}
            />
          )}
        </View>
      ) : (
        <View style={styles.content}>
          {clothes.length === 0 ? (
            <EmptyState
              icon={<Text style={styles.emptyIcon}>👕</Text>}
              title="暂无干净衣物"
              description="所有衣物都已标记为脏了"
            />
          ) : (
            <SectionList
              sections={groupedClothes}
              keyExtractor={(item) => String(item.id)}
              renderSectionHeader={({ section: { title } }) => (
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionHeaderText}>{title}</Text>
                </View>
              )}
              renderItem={({ item, section, index }) => {
                // 每3个item组成一行
                if (index % 3 !== 0) return null;
                const rowItems = [item];
                if (section.data[index + 1]) rowItems.push(section.data[index + 1]);
                if (section.data[index + 2]) rowItems.push(section.data[index + 2]);

                return (
                  <View style={styles.row}>
                    {rowItems.map(rowItem => (
                      <View key={rowItem.id} style={styles.clothItemWrapper}>
                        {renderClothItem({ item: rowItem })}
                      </View>
                    ))}
                  </View>
                );
              }}
              contentContainerStyle={styles.listContent}
              style={styles.sectionList}
            />
          )}
        </View>
      )}

      {/* 底部保存按钮 */}
      <View style={styles.footer}>
        <Button
          title="确认选择"
          onPress={handleSave}
          loading={saving}
          disabled={!selectedOutfit && selectedClothes.length === 0}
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
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: COLORS.borderLight,
  },
  tabActive: {
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: COLORS.text,
    fontWeight: FONTS.weights.medium,
  },
  content: {
    flex: 1,
  },
  listContent: {
    padding: SPACING.lg,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  outfitItem: {
    width: '48%',
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
    position: 'relative',
  },
  outfitItemSelected: {
    borderColor: COLORS.primary,
  },
  outfitImageContainer: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: COLORS.backgroundSecondary,
    position: 'relative',
  },
  outfitImage: {
    width: '100%',
    height: '100%',
  },
  outfitImagePlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outfitImageIcon: {
    fontSize: 40,
  },
  favoriteIcon: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
  },
  outfitName: {
    padding: SPACING.sm,
    fontSize: FONTS.sizes.sm,
    color: COLORS.text,
    backgroundColor: COLORS.background,
  },
  clothItem: {
    width: '100%',
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
    position: 'relative',
  },
  clothItemSelected: {
    borderColor: COLORS.primary,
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
    backgroundColor: COLORS.background,
  },
  selectedCheck: {
    position: 'absolute',
    top: SPACING.sm,
    left: SPACING.sm,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedCheckText: {
    color: COLORS.background,
    fontSize: 14,
    fontWeight: FONTS.weights.bold,
  },
  emptyIcon: {
    fontSize: 60,
  },
  sectionList: {
    flex: 1,
  },
  sectionHeader: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.backgroundSecondary,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  sectionHeaderText: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.bold,
    color: COLORS.text,
  },
  clothItemWrapper: {
    width: '31%',
  },
  footer: {
    padding: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
});

export default SelectOutfitScreen;
