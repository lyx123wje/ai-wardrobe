/**
 * 编辑衣物页面
 */

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING } from '../styles/theme';
import { globalStyles } from '../styles/globalStyles';
import { clothesDao } from '../database';
import ClothForm from '../components/wardrobe/ClothForm';
import Button from '../components/common/Button';
import Loading from '../components/common/Loading';

const EditClothScreen = ({ route, navigation }) => {
  const { clothId } = route.params;
  const [clothData, setClothData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadClothData();
  }, [clothId]);

  const loadClothData = async () => {
    try {
      const data = await clothesDao.getById(clothId);
      setClothData(data);
    } catch (error) {
      console.error('Load cloth error:', error);
      Alert.alert('错误', '加载衣物数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data) => {
    try {
      setSubmitting(true);
      await clothesDao.update(clothId, data);
      Alert.alert('成功', '衣物信息更新成功', [
        { text: '确定', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      console.error('Update cloth error:', error);
      Alert.alert('错误', '更新失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loading message="加载中..." />;
  }

  return (
    <SafeAreaView style={globalStyles.container} edges={['top']}>
      <View style={styles.header}>
        <Button
          title="取消"
          variant="text"
          onPress={() => navigation.goBack()}
        />
        <Text style={styles.title}>编辑衣物</Text>
        <View style={{ width: 50 }} />
      </View>

      {clothData && (
        <ClothForm
          initialData={clothData}
          onSubmit={handleSubmit}
          submitText="保存修改"
          loading={submitting}
        />
      )}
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

export default EditClothScreen;
