/**
 * 衣物卡片组件
 * 用于在衣橱列表中展示衣物缩略图
 */

import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../styles/theme';
import { SEASON_ICONS, SCENE_ICONS } from '../../utils/constants';
import Card from '../common/Card';
import DirtyBadge from './DirtyBadge';

const ClothCard = ({ cloth, onPress }) => {
  return (
    <Card style={styles.card} elevation="sm" padding={false} onPress={onPress}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: cloth.front_image }}
          style={styles.image}
          resizeMode="cover"
        />
        {cloth.is_dirty && (
          <View style={styles.dirtyBadge}>
            <DirtyBadge small />
          </View>
        )}
      </View>
      <View style={styles.infoContainer}>
        <Text style={styles.name} numberOfLines={1}>
          {cloth.name}
        </Text>
        <View style={styles.tagsRow}>
          <Text style={styles.colorTag}>{cloth.color_tag}</Text>
          {cloth.season_tags.slice(0, 2).map((season, index) => (
            <Text key={index} style={styles.seasonIcon}>
              {SEASON_ICONS[season] || season}
            </Text>
          ))}
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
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
  dirtyBadge: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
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
  tagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  colorTag: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    backgroundColor: COLORS.backgroundSecondary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    marginRight: SPACING.sm,
  },
  seasonIcon: {
    fontSize: 12,
    marginRight: SPACING.xs,
  },
});

export default ClothCard;
