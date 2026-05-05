/**
 * 地理位置服务
 * 使用 expo-location 获取用户位置，处理权限
 */

import * as Location from 'expo-location';

/**
 * 请求位置权限
 */
export const requestLocationPermission = async () => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    console.error('Request location permission error:', error);
    return false;
  }
};

/**
 * 检查位置权限状态
 */
export const checkLocationPermission = async () => {
  try {
    const { status } = await Location.getForegroundPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    console.error('Check location permission error:', error);
    return false;
  }
};

/**
 * 获取当前位置
 */
export const getCurrentLocation = async () => {
  try {
    const hasPermission = await checkLocationPermission();
    if (!hasPermission) {
      const granted = await requestLocationPermission();
      if (!granted) {
        throw new Error('位置权限被拒绝');
      }
    }

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Low,
    });

    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    };
  } catch (error) {
    console.error('Get current location error:', error);
    throw error;
  }
};

/**
 * 逆地理编码（根据经纬度获取城市名称）
 * 使用 Expo 自带的逆地理编码
 */
export const reverseGeocode = async (latitude, longitude) => {
  try {
    const results = await Location.reverseGeocodeAsync({
      latitude,
      longitude,
    });

    if (results && results.length > 0) {
      const result = results[0];
      return {
        city: result.city || result.district || result.subregion || '',
        district: result.district || '',
        region: result.region || '',
        country: result.country || '',
        street: result.street || '',
      };
    }

    return null;
  } catch (error) {
    console.error('Reverse geocode error:', error);
    return null;
  }
};

/**
 * 获取当前位置和城市信息
 * 一站式获取位置并解析城市
 */
export const getCurrentLocationWithCity = async () => {
  try {
    const location = await getCurrentLocation();
    const cityInfo = await reverseGeocode(location.latitude, location.longitude);

    return {
      ...location,
      cityInfo,
    };
  } catch (error) {
    console.error('Get current location with city error:', error);
    throw error;
  }
};
