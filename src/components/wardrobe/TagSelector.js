/**
 * 标签选择组件
 * 支持多选和单选模式
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../styles/theme';

const TagSelector = ({
  label,
  options,
  optionLabels = {}, // 选项值到显示文本的映射
  selectedValues = [],
  onSelect,
  mode = 'multiple', // 'multiple' | 'single'
}) => {
  const handlePress = (value) => {
    if (mode === 'single') {
      // 单选模式下，点击已选中的标签则取消选择
      if (selectedValues.includes(value)) {
        onSelect([]);
      } else {
        onSelect([value]);
      }
      return;
    }

    if (selectedValues.includes(value)) {
      onSelect(selectedValues.filter((v) => v !== value));
    } else {
      onSelect([...selectedValues, value]);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.tagsContainer}>
        {options.map((option, index) => {
          const isSelected = selectedValues.includes(option);
          return (
            <TouchableOpacity
              key={index}
              style={[styles.tag, isSelected && styles.tagSelected]}
              onPress={() => handlePress(option)}
            >
              <Text style={[styles.tagText, isSelected && styles.tagTextSelected]}>
                {optionLabels[option] || option}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.lg,
  },
  label: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
    fontWeight: FONTS.weights.medium,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  tag: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.background,
  },
  tagSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  tagText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
  },
  tagTextSelected: {
    color: COLORS.background,
  },
});

export default TagSelector;
