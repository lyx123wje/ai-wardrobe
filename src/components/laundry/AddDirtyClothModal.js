/**
 * 添加脏衣弹窗组件
 * 显示所有干净衣物供用户选择并标记为脏
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  FlatList,
  Image,
} from 'react-native';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../styles/theme';
import { clothesDao } from '../../database';
import Button from '../common/Button';
import Card from '../common/Card';

const AddDirtyClothModal = ({ visible, onClose, onConfirm }) => {
  const [cleanClothes, setCleanClothes] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      loadCleanClothes();
      setSelectedIds([]);
    }
  }, [visible]);

  const loadCleanClothes = async () => {
    try {
      setLoading(true);
      const clothes = await clothesDao.getCleanClothes();
      setCleanClothes(clothes);
    } catch (error) {
      console.error('Load clean clothes error:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(item => item !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === cleanClothes.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(cleanClothes.map(c => c.id));
    }
  };

  const handleConfirm = async () => {
    if (selectedIds.length === 0) return;
    await onConfirm(selectedIds);
    onClose();
  };

  const renderItem = ({ item }) => {
    const isSelected = selectedIds.includes(item.id);
    return (
      <TouchableOpacity
        style={[styles.item, isSelected && styles.itemSelected]}
        onPress={() => toggleSelect(item.id)}
      activeOpacity={0.7}
    >
      <Image
        source={{ uri: item.front_image }}
        style={styles.itemImage}
        resizeMode="cover"
      />
      <Text style={styles.itemName} numberOfLines={1}>
        {item.name}
      </Text>
      {isSelected && (
        <View style={styles.checkmark}>
          <Text style={styles.checkmarkText}>✓</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>添加脏衣</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.selectAllRow}>
            <TouchableOpacity onPress={toggleSelectAll} style={styles.selectAllButton}>
              <Text style={styles.selectAllText}>
                {selectedIds.length === cleanClothes.length && cleanClothes.length > 0
                  ? '取消全选'
                  : '全选'}
              </Text>
            </TouchableOpacity>
            <Text style={styles.selectedCount}>
              已选择 {selectedIds.length} 件
            </Text>
          </View>

          {cleanClothes.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>✨</Text>
              <Text style={styles.emptyText}>所有衣物都是干净的</Text>
            </View>
          ) : (
            <FlatList
              data={cleanClothes}
              renderItem={renderItem}
              keyExtractor={(item) => item.id.toString()}
              numColumns={3}
              contentContainerStyle={styles.listContent}
              columnWrapperStyle={styles.columnWrapper}
            />
          )}

          <View style={styles.footer}>
            <Button
              title="取消"
              variant="secondary"
              onPress={onClose}
              style={styles.footerButton}
            />
            <Button
              title={`标记为脏 (${selectedIds.length})`}
              onPress={handleConfirm}
              disabled={selectedIds.length === 0}
              style={styles.footerButton}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  title: {
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.text,
  },
  closeButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.textLight,
  },
  selectAllRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  selectAllButton: {
    paddingVertical: SPACING.xs,
  },
  selectAllText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.primary,
  },
  selectedCount: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
  },
  listContent: {
    padding: SPACING.lg,
  },
  columnWrapper: {
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  item: {
    flex: 1,
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
    backgroundColor: COLORS.backgroundSecondary,
    position: 'relative',
  },
  itemSelected: {
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  itemImage: {
    width: '100%',
    aspectRatio: 1,
  },
  itemName: {
    padding: SPACING.xs,
    fontSize: FONTS.sizes.xs,
    color: COLORS.text,
  },
  checkmark: {
    position: 'absolute',
    top: SPACING.xs,
    right: SPACING.xs,
    backgroundColor: COLORS.primary,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmarkText: {
    color: COLORS.background,
    fontSize: 12,
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxl * 2,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  emptyText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
  },
  footer: {
    flexDirection: 'row',
    gap: SPACING.md,
    padding: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  footerButton: {
    flex: 1,
  },
});

export default AddDirtyClothModal;
