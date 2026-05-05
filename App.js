/**
 * AI 衣橱应用入口
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import AppNavigator from './src/navigation/AppNavigator';
import { useDatabase } from './src/hooks/useDatabase';
import Loading from './src/components/common/Loading';
import { COLORS } from './src/styles/theme';

export default function App() {
  const { dbInitialized, dbError } = useDatabase();

  if (!dbInitialized) {
    return <Loading message="初始化中..." fullScreen />;
  }

  if (dbError) {
    return <Loading message="数据库初始化失败，请重启应用" fullScreen />;
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="dark" backgroundColor={COLORS.background} />
        <AppNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
