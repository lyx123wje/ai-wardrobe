/**
 * 添加衣物页面
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING } from '../styles/theme';
import { globalStyles } from '../styles/globalStyles';
import { clothesDao } from '../database';
import ClothForm from '../components/wardrobe/ClothForm';
import Button from '../components/common/Button';

const AddClothScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (data) => {
    try {
      setLoading(true);
      await clothesDao.create(data);
      Alert.alert('成功', '衣物添加成功', [
        { text: '确定', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      console.error('Add cloth error:', error);
      Alert.alert('错误', '添加失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={globalStyles.container} edges={['top']}>
      <View style={styles.header}>
        <Button
          title="取消"
          variant="text"
          onPress={() => navigation.goBack()}
        />
        <Text style={styles.title}>添加衣物</Text>
        <View style={{ width: 50 }} />
      </View>

      <ClothForm onSubmit={handleSubmit} submitText="添加衣物" loading={loading} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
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
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.medium,
    color: COLORS.text,
  },
});

export default AddClothScreen;
