/**
 * 城市搜索弹窗
 * 用于选择和切换城市
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  FlatList,
  Keyboard,
} from 'react-native';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../styles/theme';
import Button from '../common/Button';
import {
  searchCity,
  saveUserCity,
  POPULAR_CITIES,
  getCityByLocation,
} from '../../services/weatherService';
import { getCurrentLocation, requestLocationPermission } from '../../services/locationService';

const CitySearchModal = ({ visible, onClose, onCitySelect }) => {
  const [searchText, setSearchText] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    if (!visible) {
      setSearchText('');
      setSearchResults([]);
    }
  }, [visible]);

  const handleSearch = async (text) => {
    setSearchText(text);

    if (text.trim() === '') {
      setSearchResults([]);
      return;
    }

    try {
      setSearching(true);
      const results = await searchCity(text);
      setSearchResults(results);
    } catch (error) {
      console.error('Search city error:', error);
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleLocate = async () => {
    try {
      setLocating(true);
      Keyboard.dismiss();

      const hasPermission = await requestLocationPermission();
      if (!hasPermission) {
        alert('需要位置权限才能获取当前位置');
        return;
      }

      const location = await getCurrentLocation();
      const city = await getCityByLocation(location.latitude, location.longitude);

      if (city) {
        await handleSelectCity(city);
      } else {
        alert('未能识别当前位置，请手动搜索');
      }
    } catch (error) {
      console.error('Locate error:', error);
      alert('获取位置失败，请手动搜索');
    } finally {
      setLocating(false);
    }
  };

  const handleSelectCity = async (city) => {
    await saveUserCity(city);
    onCitySelect?.(city);
    onClose();
  };

  const renderCityItem = ({ item }) => (
    <TouchableOpacity
      style={styles.cityItem}
      onPress={() => handleSelectCity(item)}
    >
      <View style={styles.cityInfo}>
        <Text style={styles.cityName}>{item.name}</Text>
        <Text style={styles.cityAdm}>
          {item.adm2 && item.adm2 !== item.name ? `${item.adm2} ` : ''}
          {item.adm1} {item.country}
        </Text>
      </View>
      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );

  const renderPopularCities = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>热门城市</Text>
      <View style={styles.popularGrid}>
        {POPULAR_CITIES.slice(0, 12).map((city) => (
          <TouchableOpacity
            key={city.id}
            style={styles.popularItem}
            onPress={() => handleSelectCity(city)}
          >
            <Text style={styles.popularName}>{city.name}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderSearchResults = () => {
    if (searching) {
      return (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>搜索中...</Text>
        </View>
      );
    }

    if (searchText && searchResults.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>未找到相关城市</Text>
        </View>
      );
    }

    if (searchResults.length > 0) {
      return (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>搜索结果</Text>
          <FlatList
            data={searchResults}
            keyExtractor={(item) => item.id}
            renderItem={renderCityItem}
            scrollEnabled={false}
          />
        </View>
      );
    }

    return null;
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeText}>取消</Text>
          </TouchableOpacity>
          <Text style={styles.title}>选择城市</Text>
          <View style={styles.closeButton} />
        </View>

        <View style={styles.searchContainer}>
          <View style={styles.searchInputWrapper}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="搜索城市名称"
              value={searchText}
              onChangeText={handleSearch}
              clearButtonMode="while-editing"
              autoCorrect={false}
            />
          </View>
          <Button
            title="定位"
            variant="secondary"
            onPress={handleLocate}
            loading={locating}
            style={styles.locateButton}
            textStyle={styles.locateButtonText}
          />
        </View>

        <FlatList
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          ListHeaderComponent={
            <>
              {renderSearchResults()}
              {!searchText && renderPopularCities()}
            </>
          }
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.medium,
    color: COLORS.text,
  },
  closeButton: {
    padding: SPACING.sm,
    minWidth: 50,
  },
  closeText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
  },
  searchContainer: {
    flexDirection: 'row',
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  searchInputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
  },
  searchIcon: {
    fontSize: FONTS.sizes.md,
    marginRight: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: SPACING.md,
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
  },
  locateButton: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    minHeight: 'auto',
  },
  locateButtonText: {
    fontSize: FONTS.sizes.md,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: SPACING.xxl,
  },
  section: {
    paddingHorizontal: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.medium,
    color: COLORS.textSecondary,
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
  popularGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  popularItem: {
    backgroundColor: COLORS.backgroundSecondary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    minWidth: 80,
    alignItems: 'center',
  },
  popularName: {
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
  },
  cityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  cityInfo: {
    flex: 1,
  },
  cityName: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  cityAdm: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textLight,
  },
  arrow: {
    fontSize: FONTS.sizes.xl,
    color: COLORS.textLight,
  },
  loadingContainer: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textLight,
  },
  emptyContainer: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textLight,
  },
});

export default CitySearchModal;
