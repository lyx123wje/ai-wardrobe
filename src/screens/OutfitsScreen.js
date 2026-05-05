/**
 * 搭配套装页面
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, BORDER_RADIUS, SIZES } from '../styles/theme';
import { globalStyles } from '../styles/globalStyles';
import { outfitsDao, clothesDao } from '../database';
import { debounce } from '../utils/helpers';
import OutfitCard from '../components/outfits/OutfitCard';
import EmptyState from '../components/common/EmptyState';
import Loading from '../components/common/Loading';

const OutfitsScreen = ({ navigation }) => {
  const [outfits, setOutfits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, favorite

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadOutfits();
    });
    return unsubscribe;
  }, [navigation]);

  const loadOutfits = async () => {
    try {
      setLoading(true);
      const filters = filterType === 'favorite' ? { is_favorite: true } : {};
      const data = await outfitsDao.getAll(filters);

      // 使用批量查询优化性能
      const outfitsWithImages = await getOutfitImages(data);

      setOutfits(outfitsWithImages);
    } catch (error) {
      console.error('Load outfits error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = debounce(async (text) => {
    setSearchText(text);
    if (text.trim()) {
      performSearch(text);
    } else {
      loadOutfits();
    }
  }, 300);

  // 获取套装的第一张图片（使用批量查询，优化N+1问题）
  const getOutfitImages = async (outfits) => {
    // 收集所有需要查询的衣物ID
    const allClothIds = [];
    outfits.forEach((outfit) => {
      const clothes = outfit.clothes_ids;
      if (clothes) {
        for (const category of Object.values(clothes)) {
          if (category && category.length > 0) {
            allClothIds.push(...category);
          }
        }
      }
    });

    // 批量查询所有衣物
    const allClothes = await clothesDao.getByIds(allClothIds);
    const clothesMap = new Map(allClothes.map((c) => [c.id, c]));

    // 为每个套装找到第一张图片
    return outfits.map((outfit) => {
      // 优先使用 outfit 自带的 thumbnail
      if (outfit.thumbnail) {
        return { ...outfit, firstClothImage: outfit.thumbnail };
      }

      const clothes = outfit.clothes_ids;
      let firstClothImage = null;

      if (clothes) {
        outerLoop: for (const category of Object.values(clothes)) {
          if (category && category.length > 0) {
            for (const clothId of category) {
              const cloth = clothesMap.get(clothId);
              if (cloth && cloth.front_image) {
                firstClothImage = cloth.front_image;
                break outerLoop;
              }
            }
          }
        }
      }

      return { ...outfit, firstClothImage };
    });
  };

  const performSearch = async (keyword) => {
    try {
      setLoading(true);
      // 搜索时结合当前的筛选条件
      const filters = filterType === 'favorite' ? { is_favorite: true } : {};
      const data = await outfitsDao.search(keyword, filters);

      const outfitsWithImages = await getOutfitImages(data);
      setOutfits(outfitsWithImages);
    } catch (error) {
      console.error('Search outfits error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (type) => {
    setFilterType(type);
    setTimeout(() => loadOutfits(), 0);
  };

  const renderItem = ({ item }) => (
    <View style={styles.cardWrapper}>
      <OutfitCard
        outfit={item}
        onPress={() => navigation.navigate('OutfitDetail', { outfitId: item.id })}
      />
    </View>
  );

  if (loading) {
    return <Loading message="加载中..." />;
  }

  return (
    <SafeAreaView style={globalStyles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>搭配套装</Text>
        <Text style={styles.subtitle}>共 {outfits.length} 套搭配</Text>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="搜索搭配..."
            value={searchText}
            onChangeText={handleSearch}
            placeholderTextColor={COLORS.textLight}
          />
        </View>
      </View>

      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, filterType === 'all' && styles.filterButtonActive]}
          onPress={() => handleFilterChange('all')}
        >
          <Text style={[styles.filterText, filterType === 'all' && styles.filterTextActive]}>
            全部
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filterType === 'favorite' && styles.filterButtonActive]}
          onPress={() => handleFilterChange('favorite')}
        >
          <Text style={[styles.filterText, filterType === 'favorite' && styles.filterTextActive]}>
            已收藏
          </Text>
        </TouchableOpacity>
      </View>

      {outfits.length === 0 ? (
        <EmptyState
          title="还没有搭配"
          description="从衣橱中选择衣物，创建你的第一套搭配"
          buttonTitle="创建搭配"
          onButtonPress={() => navigation.navigate('CreateOutfit')}
        />
      ) : (
        <FlatList
          data={outfits}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.listRow}
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('CreateOutfit')}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.text,
  },
  subtitle: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  searchContainer: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: SPACING.md,
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    gap: SPACING.md,
  },
  filterButton: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.backgroundSecondary,
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
  },
  filterText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
  },
  filterTextActive: {
    color: COLORS.background,
  },
  listContent: {
    padding: SPACING.lg,
    paddingBottom: SIZES.listBottomPadding,
  },
  listRow: {
    gap: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  cardWrapper: {
    flex: 1,
  },
  fab: {
    position: 'absolute',
    bottom: SPACING.xl,
    right: SPACING.xl,
    width: SIZES.fab,
    height: SIZES.fab,
    borderRadius: SIZES.fab / 2,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  fabIcon: {
    fontSize: 28,
    color: COLORS.background,
    fontWeight: FONTS.weights.light,
  },
});

export default OutfitsScreen;
