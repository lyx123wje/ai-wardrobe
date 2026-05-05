/**
 * 套装卡片组件
 * 用于在搭配列表中展示套装缩略图
 */

import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../styles/theme';
import Card from '../common/Card';

const OutfitCard = ({ outfit, onPress }) => {
  // 计算衣物总数
  const getClothesCount = () => {
    const clothes = outfit.clothes_ids;
    if (!clothes) return 0;
    return Object.values(clothes).reduce((sum, arr) => sum + arr.length, 0);
  };

  // 获取缩略图：优先使用 outfit.thumbnail，其次使用通过 props 传入的 firstClothImage
  const getThumbnail = () => {
    return outfit.thumbnail || outfit.firstClothImage || null;
  };

  const thumbnail = getThumbnail();

  return (
    <Card style={styles.card} elevation="sm" padding={false} onPress={onPress}>
      <View style={styles.imageContainer}>
        {thumbnail ? (
          <Image
            source={{ uri: thumbnail }}
            style={styles.image}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.placeholderImage}>
            <Text style={styles.placeholderText}>👔</Text>
          </View>
        )}
        {outfit.is_favorite && (
          <View style={styles.favoriteBadge}>
            <Text style={styles.favoriteIcon}>❤️</Text>
          </View>
        )}
      </View>
      <View style={styles.infoContainer}>
        <Text style={styles.name} numberOfLines={1}>
          {outfit.name}
        </Text>
        <Text style={styles.count}>
          {getClothesCount()} 件衣物
        </Text>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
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
    borderTopLeftRadius: BORDER_RADIUS.md,
    borderTopRightRadius: BORDER_RADIUS.md,
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.backgroundSecondary,
    borderTopLeftRadius: BORDER_RADIUS.md,
    borderTopRightRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    fontSize: 40,
  },
  favoriteBadge: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
  },
  favoriteIcon: {
    fontSize: 16,
  },
  infoContainer: {
    padding: SPACING.md,
  },
  name: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.medium,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  count: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
  },
});

export default OutfitCard;
