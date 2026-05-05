/**
 * 衣物表单组件
 * 用于添加和编辑衣物信息
 */

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { COLORS, FONTS, SPACING } from '../../styles/theme';
import { SEASONS, SCENES, COLORS_LIST, MATERIALS, CLOTHING_CATEGORIES, CLOTHING_CATEGORY_LABELS } from '../../utils/constants';
import Input from '../common/Input';
import Button from '../common/Button';
import ImageUploader from './ImageUploader';
import TagSelector from './TagSelector';
import { formatPrice, formatDate } from '../../utils/helpers';

const ClothForm = ({ initialData = {}, onSubmit, submitText = '保存', loading = false }) => {
  const [formData, setFormData] = useState({
    name: '',
    front_image: '',
    back_image: '',
    remark: '',
    season_tags: [],
    scene_tags: [],
    color_tag: '',
    material_tag: '',
    price: '',
    purchase_date: '',
    category: 'tops',
    ...initialData,
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData.price) {
      setFormData((prev) => ({
        ...prev,
        price: String(initialData.price),
      }));
    }
  }, [initialData.price]);

  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = '请输入衣物名称';
    }

    if (!formData.front_image) {
      newErrors.front_image = '请上传衣物正面图片';
    }

    if (formData.season_tags.length === 0) {
      newErrors.season_tags = '请至少选择一个季节标签';
    }

    if (formData.scene_tags.length === 0) {
      newErrors.scene_tags = '请至少选择一个场景标签';
    }

    if (!formData.color_tag) {
      newErrors.color_tag = '请选择颜色标签';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) {
      Alert.alert('提示', '请完善必填信息');
      return;
    }

    const submitData = {
      ...formData,
      price: formData.price ? parseFloat(formData.price) : null,
    };

    onSubmit(submitData);
  };

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
      <ImageUploader
        imageUri={formData.front_image}
        onImageSelected={(uri) => updateField('front_image', uri)}
        label="正面图片 *"
      />
      {errors.front_image ? (
        <Text style={styles.errorText}>{errors.front_image}</Text>
      ) : null}

      <ImageUploader
        imageUri={formData.back_image}
        onImageSelected={(uri) => updateField('back_image', uri)}
        label="反面图片（可选）"
      />

      <Input
        label="衣物名称 *"
        value={formData.name}
        onChangeText={(value) => updateField('name', value)}
        placeholder="如：白色棉麻衬衫"
        error={errors.name}
      />

      <TagSelector
        label="季节标签 *"
        options={SEASONS}
        selectedValues={formData.season_tags}
        onSelect={(values) => updateField('season_tags', values)}
        mode="multiple"
      />
      {errors.season_tags ? (
        <Text style={styles.errorText}>{errors.season_tags}</Text>
      ) : null}

      <TagSelector
        label="场景标签 *"
        options={SCENES}
        selectedValues={formData.scene_tags}
        onSelect={(values) => updateField('scene_tags', values)}
        mode="multiple"
      />
      {errors.scene_tags ? (
        <Text style={styles.errorText}>{errors.scene_tags}</Text>
      ) : null}

      <TagSelector
        label="颜色标签 *"
        options={COLORS_LIST}
        selectedValues={formData.color_tag ? [formData.color_tag] : []}
        onSelect={(values) => updateField('color_tag', values[0] || '')}
        mode="single"
      />
      {errors.color_tag ? (
        <Text style={styles.errorText}>{errors.color_tag}</Text>
      ) : null}

      <TagSelector
        label="衣物分类 *"
        options={CLOTHING_CATEGORIES}
        optionLabels={CLOTHING_CATEGORY_LABELS}
        selectedValues={formData.category ? [formData.category] : []}
        onSelect={(values) => updateField('category', values[0] || 'tops')}
        mode="single"
      />

      <TagSelector
        label="材质标签（可选）"
        options={MATERIALS}
        selectedValues={formData.material_tag ? [formData.material_tag] : []}
        onSelect={(values) => updateField('material_tag', values[0] || '')}
        mode="single"
      />

      <Input
        label="备注（可选）"
        value={formData.remark}
        onChangeText={(value) => updateField('remark', value)}
        placeholder="如：衣柜第二层左边"
        multiline
        numberOfLines={3}
      />

      <Input
        label="购买价格（可选）"
        value={formData.price}
        onChangeText={(value) => updateField('price', value)}
        placeholder="输入金额"
        keyboardType="numeric"
      />

      <Input
        label="购买日期（可选）"
        value={formData.purchase_date}
        onChangeText={(value) => updateField('purchase_date', value)}
        placeholder="YYYY-MM-DD"
      />

      <Button
        title={submitText}
        onPress={handleSubmit}
        loading={loading}
        style={styles.submitButton}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.lg,
  },
  submitButton: {
    marginTop: SPACING.xl,
    marginBottom: SPACING.xxl,
  },
  errorText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.error,
    marginBottom: SPACING.md,
    marginTop: -SPACING.sm,
  },
});

export default ClothForm;
