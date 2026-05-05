/**
 * 编辑搭配套装页面
 * 复用 CreateOutfitScreen 组件
 */

import React from 'react';
import CreateOutfitScreen from './CreateOutfitScreen';

const EditOutfitScreen = ({ navigation, route }) => {
  const newRoute = {
    ...route,
    params: {
      ...route.params,
      isEditing: true,
    },
  };

  return <CreateOutfitScreen navigation={navigation} route={newRoute} />;
};

export default EditOutfitScreen;
