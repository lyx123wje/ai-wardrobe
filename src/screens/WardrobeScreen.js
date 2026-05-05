/**
 * 衣橱管理页面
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
import { clothesDao } from '../database';
import { debounce } from '../utils/helpers';
import ClothCard from '../components/wardrobe/ClothCard';
import EmptyState from '../components/common/EmptyState';
import Loading from '../components/common/Loading';
import FilterModal from '../components/wardrobe/FilterModal';

const WardrobeScreen = ({ navigation }) => {
  const [clothes, setClothes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filters, setFilters] = useState({
    seasons: [],
    scenes: [],
    colors: [],
    materials: [],
  });

  const hasActiveFilters =
    filters.seasons.length > 0 ||
    filters.scenes.length > 0 ||
    filters.colors.length > 0 ||
    filters.materials.length > 0;

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadClothes();
    });
    return unsubscribe;
  }, [navigation]);

  const loadClothes = async () => {
    try {
      setLoading(true);
      const data = await clothesDao.getAll();
      setClothes(data);
    } catch (error) {
      console.error('Load clothes error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = debounce(async (text) => {
    setSearchText(text);
    if (text.trim()) {
      performSearch(text);
    } else {
      loadClothes();
    }
  }, 300);

  const performSearch = async (keyword) => {
    try {
      setLoading(true);
      clothesDao.search(keyword).then((results) => {
        setClothes(results);
        setLoading(false);
      });
    } catch (error) {
      console.error('Search clothes error:', error);
      setLoading(false);
    }
  };

  const applyFilters = (newFilters) => {
    setFilters(newFilters);
  };

  // 前端筛选逻辑
  const filteredClothes = clothes.filter((cloth) => {
    if (filters.seasons.length > 0) {
      const hasSeason = filters.seasons.some((s) => cloth.season_tags.includes(s));
      if (!hasSeason) return false;
    }

    if (filters.scenes.length > 0) {
      const hasScene = filters.scenes.some((s) => cloth.scene_tags.includes(s));
      if (!hasScene) return false;
    }

    if (filters.colors.length > 0) {
      if (!filters.colors.includes(cloth.color_tag)) return false;
    }

    if (filters.materials.length > 0) {
      if (!filters.materials.includes(cloth.material_tag)) return false;
    }

    return true;
  });

  const renderItem = ({ item }) => (
    <ClothCard
      cloth={item}
      onPress={() => navigation.navigate('ClothDetail', { clothId: item.id })}
    />
  );

  if (loading) {
    return <Loading message="加载中..." />;
  }

  return (
    <SafeAreaView style={globalStyles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>我的衣橱</Text>
        <Text style={styles.subtitle}>共 {filteredClothes.length} 件衣物</Text>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="搜索衣物..."
            value={searchText}
            onChangeText={handleSearch}
            placeholderTextColor={COLORS.textLight}
          />
        </View>
        <TouchableOpacity
          style={[styles.filterButton, hasActiveFilters && styles.filterButtonActive]}
          onPress={() => setShowFilterModal(true)}
        >
          <Text style={styles.filterIcon}>筛选</Text>
        </TouchableOpacity>
      </View>

      {filteredClothes.length === 0 ? (
        <EmptyState
          title="衣橱还是空的"
          description={hasActiveFilters ? "没有符合条件的衣物" : "添加你的第一件衣物，开始管理你的衣橱"}
          buttonTitle="添加衣物"
          onButtonPress={() => navigation.navigate('AddCloth')}
        />
      ) : (
        <FlatList
          data={filteredClothes}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.listRow}
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddCloth')}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>

      <FilterModal
        visible={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        filters={filters}
        onApply={applyFilters}
      />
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
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    gap: SPACING.md,
  },
  searchInputContainer: {
    flex: 1,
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
  filterButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: BORDER_RADIUS.md,
    justifyContent: 'center',
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
  },
  filterIcon: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.text,
  },
  listContent: {
    padding: SPACING.lg,
    paddingBottom: SIZES.listBottomPadding,
  },
  listRow: {
    gap: SPACING.lg,
    marginBottom: SPACING.lg,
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

export default WardrobeScreen;
