/**
 * 图片上传组件 - SDK 54 新架构兼容版本
 * 最简化调用，避免复杂逻辑
 */

import React, { useState } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Alert, Modal } from 'react-native';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../styles/theme';
import {
  requestMediaLibraryPermission,
  requestCameraPermission,
  pickImageFromLibrary,
  takePhoto,
  saveImageToAppDirectory,
} from '../../services/imageService';
import Button from '../common/Button';

const ImageUploader = ({ imageUri, onImageSelected, label = '正面图片' }) => {
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const handlePickImage = async (source) => {
    try {
      // ✅ 关键修复：先关闭 Modal，等待动画完成后再继续
      setShowModal(false);

      // 等待 Modal 完全关闭（iOS 需要足够时间完成 View Controller 过渡）
      await new Promise(resolve => setTimeout(resolve, 500));

      console.log('[ImageUploader] ========== 开始选择图片 ==========');
      console.log('[ImageUploader] 来源:', source);

      // 1. 第一步：请求权限
      let hasPermission = false;
      if (source === 'library') {
        hasPermission = await requestMediaLibraryPermission();
      } else {
        hasPermission = await requestCameraPermission();
      }

      if (!hasPermission) {
        Alert.alert('提示', '需要相机/相册权限才能上传图片');
        return;
      }

      console.log('[ImageUploader] ✅ 权限获取成功，下一步打开选择器');

      // 2. 第二步：选择图片
      let tempUri = null;
      if (source === 'library') {
        tempUri = await pickImageFromLibrary();
      } else {
        tempUri = await takePhoto();
      }

      if (!tempUri) {
        console.log('[ImageUploader] ⚠️ 用户取消选择或选择为空');
        return;
      }

      console.log('[ImageUploader] ✅ 图片选择成功:', tempUri);

      // 3. 第三步：保存图片
      const savedUri = await saveImageToAppDirectory(tempUri);
      console.log('[ImageUploader] ✅ 图片保存成功:', savedUri);

      // 4. 回调上层
      onImageSelected(savedUri);

    } catch (error) {
      console.error('[ImageUploader] ❌ 发生错误:', error);
      Alert.alert('错误', '图片选择失败: ' + (error.message || '未知错误'));
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <TouchableOpacity
        style={styles.uploadArea}
        onPress={() => setShowModal(true)}
        disabled={loading}
      >
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={styles.placeholderContainer}>
            <Text style={styles.placeholderIcon}>📷</Text>
            <Text style={styles.placeholderText}>点击选择图片</Text>
          </View>
        )}
      </TouchableOpacity>

      <Modal
        visible={showModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowModal(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>选择图片来源</Text>
            <View style={styles.modalButtons}>
              <Button
                title="拍照"
                variant="secondary"
                style={styles.modalButton}
                onPress={() => handlePickImage('camera')}
              />
              <Button
                title="相册"
                variant="secondary"
                style={styles.modalButton}
                onPress={() => handlePickImage('library')}
              />
            </View>
            <Button
              title="取消"
              variant="text"
              onPress={() => setShowModal(false)}
            />
          </View>
        </TouchableOpacity>
      </Modal>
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
    marginBottom: SPACING.sm,
    fontWeight: FONTS.weights.medium,
  },
  uploadArea: {
    width: '100%',
    aspectRatio: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
    backgroundColor: COLORS.backgroundSecondary,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderIcon: {
    fontSize: 48,
    marginBottom: SPACING.sm,
  },
  placeholderText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textLight,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.background,
    padding: SPACING.lg,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
  },
  modalTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.medium,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  modalButton: {
    flex: 1,
  },
});

export default ImageUploader;
