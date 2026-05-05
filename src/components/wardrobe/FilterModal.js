/**
 * 筛选模态框组件
 */

import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../styles/theme';
import { SEASONS, SCENES, COLORS_LIST, MATERIALS } from '../../utils/constants';
import Button from '../common/Button';
import TagSelector from './TagSelector';

const FilterModal = ({ visible, onClose, filters, onApply }) => {
  const [localFilters, setLocalFilters] = React.useState(filters);

  React.useEffect(() => {
    setLocalFilters(filters);
  }, [visible, filters]);

  const handleReset = () => {
    setLocalFilters({
      seasons: [],
      scenes: [],
      colors: [],
      materials: [],
    });
  };

  const handleApply = () => {
    onApply(localFilters);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>筛选条件</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollContent}>
            <TagSelector
              label="季节"
              options={SEASONS}
              selectedValues={localFilters.seasons || []}
              onSelect={(values) => setLocalFilters({ ...localFilters, seasons: values })}
              mode="multiple"
            />

            <TagSelector
              label="场景"
              options={SCENES}
              selectedValues={localFilters.scenes || []}
              onSelect={(values) => setLocalFilters({ ...localFilters, scenes: values })}
              mode="multiple"
            />

            <TagSelector
              label="颜色"
              options={COLORS_LIST}
              selectedValues={localFilters.colors || []}
              onSelect={(values) => setLocalFilters({ ...localFilters, colors: values })}
              mode="multiple"
            />

            <TagSelector
              label="材质"
              options={MATERIALS}
              selectedValues={localFilters.materials || []}
              onSelect={(values) => setLocalFilters({ ...localFilters, materials: values })}
              mode="multiple"
            />
          </ScrollView>

          <View style={styles.modalFooter}>
            <Button
              title="重置"
              variant="secondary"
              style={styles.footerButton}
              onPress={handleReset}
            />
            <Button
              title="应用"
              style={styles.footerButton}
              onPress={handleApply}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  modalTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.medium,
    color: COLORS.text,
  },
  closeButton: {
    fontSize: 24,
    color: COLORS.textSecondary,
    padding: SPACING.sm,
  },
  scrollContent: {
    padding: SPACING.lg,
  },
  modalFooter: {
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

export default FilterModal;
