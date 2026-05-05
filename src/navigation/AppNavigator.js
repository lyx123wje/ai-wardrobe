/**
 * 应用导航配置
 * 底部 Tab 导航 + 堆栈导航
 */

import React, { useState, useCallback } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, FONTS, SPACING } from '../styles/theme';
import { clothesDao } from '../database';

// 屏幕
import HomeScreen from '../screens/HomeScreen';
import SelectOutfitScreen from '../screens/SelectOutfitScreen';
import OutfitDayDetailScreen from '../screens/OutfitDayDetailScreen';
import WardrobeScreen from '../screens/WardrobeScreen';
import AddClothScreen from '../screens/AddClothScreen';
import EditClothScreen from '../screens/EditClothScreen';
import ClothDetailScreen from '../screens/ClothDetailScreen';
import OutfitsScreen from '../screens/OutfitsScreen';
import CreateOutfitScreen from '../screens/CreateOutfitScreen';
import EditOutfitScreen from '../screens/EditOutfitScreen';
import OutfitDetailScreen from '../screens/OutfitDetailScreen';
import LaundryBasketScreen from '../screens/LaundryBasketScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();
const HomeStack = createNativeStackNavigator();
const WardrobeStack = createNativeStackNavigator();
const OutfitsStack = createNativeStackNavigator();

// Tab 图标（使用文字代替图标，MVP阶段简化）
const TabIcon = ({ label, focused, badgeCount = 0 }) => {
  return (
    <View style={styles.iconContainer}>
      <Text style={[styles.iconText, focused && styles.iconTextFocused]}>
        {label}
      </Text>
      {badgeCount > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {badgeCount > 99 ? '99+' : badgeCount}
          </Text>
        </View>
      )}
    </View>
  );
};

// 首页模块堆栈导航
const HomeNavigator = () => {
  return (
    <HomeStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <HomeStack.Screen name="HomeMain" component={HomeScreen} />
      <HomeStack.Screen name="SelectOutfit" component={SelectOutfitScreen} />
      <HomeStack.Screen name="OutfitDayDetail" component={OutfitDayDetailScreen} />
    </HomeStack.Navigator>
  );
};

// 衣橱模块堆栈导航
const WardrobeNavigator = () => {
  return (
    <WardrobeStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <WardrobeStack.Screen name="WardrobeList" component={WardrobeScreen} />
      <WardrobeStack.Screen name="AddCloth" component={AddClothScreen} />
      <WardrobeStack.Screen name="EditCloth" component={EditClothScreen} />
      <WardrobeStack.Screen name="ClothDetail" component={ClothDetailScreen} />
    </WardrobeStack.Navigator>
  );
};

// 搭配模块堆栈导航
const OutfitsNavigator = () => {
  return (
    <OutfitsStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <OutfitsStack.Screen name="OutfitsList" component={OutfitsScreen} />
      <OutfitsStack.Screen name="CreateOutfit" component={CreateOutfitScreen} />
      <OutfitsStack.Screen name="EditOutfit" component={EditOutfitScreen} />
      <OutfitsStack.Screen name="OutfitDetail" component={OutfitDetailScreen} />
    </OutfitsStack.Navigator>
  );
};

const AppNavigator = () => {
  const [dirtyCount, setDirtyCount] = useState(0);

  // 监听导航焦点变化，实时更新脏衣数量
  useFocusEffect(
    useCallback(() => {
      loadDirtyCount();
    }, [])
  );

  const loadDirtyCount = async () => {
    try {
      const count = await clothesDao.getDirtyCount();
      setDirtyCount(count);
    } catch (error) {
      console.error('Load dirty count error:', error);
    }
  };

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarActiveTintColor: COLORS.text,
        tabBarInactiveTintColor: COLORS.textLight,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeNavigator}
        options={{
          tabBarLabel: '首页',
          tabBarIcon: ({ focused }) => <TabIcon label="🏠" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Wardrobe"
        component={WardrobeNavigator}
        options={{
          tabBarLabel: '衣橱',
          tabBarIcon: ({ focused }) => <TabIcon label="👕" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Outfits"
        component={OutfitsNavigator}
        options={{
          tabBarLabel: '搭配',
          tabBarIcon: ({ focused }) => <TabIcon label="👔" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Laundry"
        component={LaundryBasketScreen}
        options={{
          tabBarLabel: '脏衣篮',
          tabBarIcon: ({ focused }) => (
            <TabIcon label="🧺" focused={focused} badgeCount={dirtyCount} />
          ),
        }}
        listeners={{
          tabPress: () => loadDirtyCount(),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: '设置',
          tabBarIcon: ({ focused }) => <TabIcon label="⚙️" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    height: 60,
    paddingBottom: 8,
    paddingTop: 8,
  },
  tabBarLabel: {
    fontSize: FONTS.sizes.sm,
  },
  iconContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 20,
    opacity: 0.5,
  },
  iconTextFocused: {
    opacity: 1,
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -12,
    minWidth: 16,
    height: 16,
    backgroundColor: COLORS.laundry,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  badgeText: {
    color: COLORS.background,
    fontSize: 10,
    fontWeight: FONTS.weights.bold,
  },
});

export default AppNavigator;
