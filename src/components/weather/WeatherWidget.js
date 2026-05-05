/**
 * 天气展示组件
 * 在首页顶部展示天气信息
 */

import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../styles/theme';
import Card from '../common/Card';
import Loading from '../common/Loading';
import { getFullWeather, getUserCity, getCityByLocation, saveUserCity } from '../../services/weatherService';
import { getCurrentLocation, requestLocationPermission } from '../../services/locationService';

function WeatherWidget({ onPressCity }, ref) {
  const [weather, setWeather] = useState(null);
  const [city, setCity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useImperativeHandle(ref, () => ({
    refresh: loadWeatherData,
  }));

  useEffect(() => {
    loadWeatherData();
  }, []);

  const loadWeatherData = async () => {
    try {
      setLoading(true);
      setError(null);
      let savedCity = await getUserCity();

      if (!savedCity) {
        const hasPermission = await requestLocationPermission();
        if (hasPermission) {
          try {
            const location = await getCurrentLocation();
            const locationCity = await getCityByLocation(location.latitude, location.longitude);
            if (locationCity) {
              savedCity = locationCity;
            }
          } catch (locationError) {
            console.log('获取位置失败，使用默认城市');
          }
        }
      }

      if (!savedCity) {
        savedCity = { id: '101010100', name: '北京', adm1: '北京市' };
        await saveUserCity(savedCity);
      }

      setCity(savedCity);
      const weatherData = await getFullWeather(savedCity.id);
      setWeather(weatherData);
    } catch (err) {
      console.error('Load weather error:', err);
      setError('获取天气失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    loadWeatherData();
  };

  if (loading) {
    return (
      <Card style={styles.container}>
        <Loading message="加载天气中..." fullScreen={false} />
      </Card>
    );
  }

  if (error && !weather) {
    return (
      <Card style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>😔</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={handleRefresh}>
            <Text style={styles.retryText}>重试</Text>
          </TouchableOpacity>
        </View>
      </Card>
    );
  }

  return (
    <TouchableOpacity onPress={onPressCity} activeOpacity={0.7}>
      <Card style={styles.container}>
        <View style={styles.header}>
          <View style={styles.locationRow}>
            <Text style={styles.locationIcon}>📍</Text>
            <Text style={styles.cityName}>{city?.name || '未知城市'}</Text>
            {weather?.current?.isOffline && (
              <Text style={styles.offlineBadge}>离线</Text>
            )}
          </View>
          <Text style={styles.updateTime}>
            {weather?.current?.obsTime ? new Date(weather.current.obsTime).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) : ''}
          </Text>
        </View>

        <View style={styles.weatherRow}>
          <View style={styles.temperatureSection}>
            <Text style={styles.temperature}>
              {weather?.current?.temperature !== undefined ? `${weather.current.temperature}°` : '--'}
            </Text>
            <Text style={styles.condition}>{weather?.current?.condition || '未知'}</Text>
            {weather?.today && (
              <Text style={styles.tempRange}>
                {weather.today.low}° / {weather.today.high}°
              </Text>
            )}
          </View>

          <Text style={styles.weatherIcon}>{weather?.current?.icon || '🌤️'}</Text>
        </View>

        <View style={styles.detailsRow}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>体感</Text>
            <Text style={styles.detailValue}>{weather?.current?.feelsLike || '--'}°</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>湿度</Text>
            <Text style={styles.detailValue}>{weather?.current?.humidity || '--'}%</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>风力</Text>
            <Text style={styles.detailValue}>{weather?.current?.windDir || ''} {weather?.current?.windScale || '--'}级</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.tapHint}>点击切换城市</Text>
        </View>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    padding: SPACING.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationIcon: {
    fontSize: FONTS.sizes.md,
    marginRight: SPACING.xs,
  },
  cityName: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.medium,
    color: COLORS.text,
  },
  offlineBadge: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.warning,
    marginLeft: SPACING.xs,
    backgroundColor: '#FFF3E0',
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
  },
  updateTime: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textLight,
  },
  weatherRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  temperatureSection: {
    flex: 1,
  },
  temperature: {
    fontSize: 48,
    fontWeight: FONTS.weights.bold,
    color: COLORS.text,
    lineHeight: 56,
  },
  condition: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  tempRange: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textLight,
    marginTop: SPACING.xs,
  },
  weatherIcon: {
    fontSize: 72,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  detailItem: {
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textLight,
    marginBottom: SPACING.xs,
  },
  detailValue: {
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.medium,
    color: COLORS.text,
  },
  footer: {
    alignItems: 'center',
  },
  tapHint: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textLight,
  },
  errorContainer: {
    alignItems: 'center',
    padding: SPACING.xl,
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  errorText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  retryText: {
    color: COLORS.background,
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.medium,
  },
});

export default forwardRef(WeatherWidget);
