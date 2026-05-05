/**
 * 天气服务
 * 使用和风天气免费 API 获取天气信息，辅助穿搭决策
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// 和风天气免费版配置
// 注册地址：https://dev.qweather.com/
const QWEATHER_BASE_URL = 'https://devapi.qweather.com/v7';
const QWEATHER_GEO_URL = 'https://geoapi.qweather.com/v2';
const API_KEY_STORAGE_KEY = 'qweather_api_key';

// 获取 API Key
export const getApiKey = async () => {
  try {
    const key = await AsyncStorage.getItem(API_KEY_STORAGE_KEY);
    return key || null;
  } catch (error) {
    console.error('Get API key error:', error);
    return null;
  }
};

// 保存 API Key
export const saveApiKey = async (key) => {
  try {
    if (key && key.trim()) {
      await AsyncStorage.setItem(API_KEY_STORAGE_KEY, key.trim());
    } else {
      await AsyncStorage.removeItem(API_KEY_STORAGE_KEY);
    }
  } catch (error) {
    console.error('Save API key error:', error);
  }
};

// 演示模式下的 Mock 数据
const MOCK_WEATHER_DATA = {
  current: {
    temperature: 22,
    feelsLike: 21,
    condition: '多云',
    iconCode: '101',
    icon: '🌤️',
    humidity: 65,
    windDir: '东南风',
    windScale: '2级',
    windSpeed: 5,
    obsTime: new Date().toISOString(),
    isOffline: false,
    isDemo: true,
  },
  today: {
    date: new Date().toISOString().split('T')[0],
    high: 26,
    low: 18,
    conditionDay: '多云',
    conditionNight: '晴',
    iconDay: '🌤️',
    iconNight: '☀️',
    windDir: '南风',
    windScale: '2-3级',
  },
  forecast: [
    {
      date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      high: 28,
      low: 20,
      conditionDay: '晴',
      conditionNight: '晴',
      iconDay: '☀️',
      iconNight: '☀️',
      windDir: '南风',
      windScale: '2级',
    },
    {
      date: new Date(Date.now() + 172800000).toISOString().split('T')[0],
      high: 25,
      low: 19,
      conditionDay: '小雨',
      conditionNight: '阴',
      iconDay: '🌧️',
      iconNight: '☁️',
      windDir: '东北风',
      windScale: '3-4级',
    },
  ],
};

const MOCK_CITY_RESULTS = [
  { id: 'mock_1', name: '北京', country: '中国', adm1: '北京市', adm2: '北京市' },
  { id: 'mock_2', name: '上海', country: '中国', adm1: '上海市', adm2: '上海市' },
  { id: 'mock_3', name: '广州', country: '中国', adm1: '广东省', adm2: '广州市' },
];

// 检查是否使用演示模式
const isDemoMode = async () => {
  const key = await getApiKey();
  return !key || key === 'YOUR_API_KEY';
};

// 缓存键
const CACHE_KEYS = {
  WEATHER: 'weather_data',
  CITY: 'user_city',
};

// 缓存有效期：2小时
const CACHE_DURATION = 2 * 60 * 60 * 1000;

/**
 * 天气图标映射（和风天气图标代码 -> emoji）
 */
const WEATHER_ICONS = {
  100: '☀️', // 晴
  101: '🌤️', // 多云
  102: '⛅', // 少云
  103: '🌥️', // 晴间多云
  104: '☁️', // 阴
  150: '🌫️', // 雾
  300: '🌦️', // 阵雨
  301: '🌧️', // 强阵雨
  302: '⛈️', // 雷阵雨
  303: '⛈️', // 强雷阵雨
  304: '🌨️', // 雷阵雨伴冰雹
  305: '🌧️', // 小雨
  306: '🌧️', // 中雨
  307: '🌧️', // 大雨
  308: '🌧️', // 极端降雨
  309: '🌧️', // 毛毛雨
  310: '🌧️', // 暴雨
  311: '🌧️', // 大暴雨
  312: '🌧️', // 特大暴雨
  313: '🌧️', // 冻雨
  314: '🌧️', // 小到中雨
  315: '🌧️', // 中到大雨
  316: '🌧️', // 大到暴雨
  317: '🌧️', // 暴雨到大暴雨
  318: '🌧️', // 大暴雨到特大暴雨
  350: '💧', // 雨
  351: '🌧️', // 雨雪天气
  352: '🌧️', // 阵雨夹雪
  353: '🌧️', // 雨夹雪
  400: '🌨️', // 小雪
  401: '🌨️', // 中雪
  402: '❄️', // 大雪
  403: '❄️', // 暴雪
  404: '🌨️', // 雨夹雪
  405: '🌨️', // 雨雪天气
  406: '🌨️', // 阵雨夹雪
  407: '🌨️', // 阵雪
  408: '🌨️', // 小到中雪
  409: '🌨️', // 中到大雪
  410: '❄️', // 大到暴雪
  456: '🌨️', // 雪
  457: '🌨️', // 阵雪
  500: '🌫️', // 薄雾
  501: '🌫️', // 雾
  502: '🌫️', // 霾
  503: '🌫️', // 扬沙
  504: '🌫️', // 浮尘
  507: '🌫️', // 沙尘暴
  508: '🌫️', // 强沙尘暴
  509: '🌫️', // 热
  510: '🌫️', // 冷
  511: '🌫️', // 未知
  512: '🌫️', // 未知
  513: '🌫️', // 未知
  514: '🌫️', // 未知
  515: '🌫️', // 未知
  800: '🌪️', // 飓风
  801: '🌪️', // 热带风暴
  802: '🌪️', // 台风
  803: '🌪️', // 强台风
  804: '🌪️', // 超强台风
  805: '🌪️', // 热带低压
  806: '🌪️', // 风暴
  807: '🌪️', // 龙卷风
  900: '🌪️', // 未知
  901: '🌪️', // 未知
  999: '🌪️', // 未知
};

/**
 * 获取天气图标
 */
const getWeatherIcon = (iconCode) => {
  return WEATHER_ICONS[iconCode] || '🌤️';
};

/**
 * 缓存天气数据
 */
const cacheWeatherData = async (data, locationId) => {
  try {
    const cacheData = {
      data,
      locationId,
      timestamp: Date.now(),
    };
    await AsyncStorage.setItem(CACHE_KEYS.WEATHER, JSON.stringify(cacheData));
  } catch (error) {
    console.error('Cache weather error:', error);
  }
};

// 后台刷新标志，不阻塞当前请求
let backgroundRefreshPromise = null;

/**
 * 后台静默刷新天气数据
 */
const backgroundRefreshWeather = async (locationId) => {
  // 如果已经在刷新中，不重复请求
  if (backgroundRefreshPromise) {
    return;
  }

  try {
    backgroundRefreshPromise = fetchCurrentWeather(locationId);
    await backgroundRefreshPromise;
  } catch (error) {
    console.error('Background refresh error:', error);
  } finally {
    backgroundRefreshPromise = null;
  }
};

/**
 * 获取缓存的天气数据
 */
const getCachedWeatherData = async (locationId) => {
  try {
    const cached = await AsyncStorage.getItem(CACHE_KEYS.WEATHER);
    if (!cached) return null;

    const cacheData = JSON.parse(cached);
    const isExpired = Date.now() - cacheData.timestamp > CACHE_DURATION;
    const isSameLocation = cacheData.locationId === locationId;

    if (isSameLocation && !isExpired) {
      return cacheData.data;
    }

    // 如果过期但还是同一个位置，返回旧数据并在后台触发刷新
    if (isSameLocation && isExpired) {
      // 后台刷新获取最新数据
      backgroundRefreshWeather(locationId);
      return { ...cacheData.data, isOffline: true };
    }

    return null;
  } catch (error) {
    console.error('Get cached weather error:', error);
    return null;
  }
};

/**
 * 保存用户选择的城市
 */
export const saveUserCity = async (city) => {
  try {
    await AsyncStorage.setItem(CACHE_KEYS.CITY, JSON.stringify(city));
  } catch (error) {
    console.error('Save user city error:', error);
  }
};

/**
 * 获取用户保存的城市
 */
export const getUserCity = async () => {
  try {
    const city = await AsyncStorage.getItem(CACHE_KEYS.CITY);
    return city ? JSON.parse(city) : null;
  } catch (error) {
    console.error('Get user city error:', error);
    return null;
  }
};

/**
 * 清除天气缓存
 */
export const clearWeatherCache = async () => {
  try {
    await AsyncStorage.removeItem(CACHE_KEYS.WEATHER);
  } catch (error) {
    console.error('Clear weather cache error:', error);
  }
};

/**
 * 搜索城市
 */
export const searchCity = async (keyword) => {
  try {
    if (!keyword || keyword.trim() === '') {
      return [];
    }

    // 演示模式下返回匹配的 mock 数据
    if (await isDemoMode()) {
      return MOCK_CITY_RESULTS.filter(city =>
        city.name.includes(keyword) || city.adm1.includes(keyword)
      );
    }

    const apiKey = await getApiKey();
    const response = await fetch(
      `${QWEATHER_GEO_URL}/city/lookup?location=${encodeURIComponent(keyword)}&key=${apiKey}&number=10`
    );
    const result = await response.json();

    if (result.code !== '200') {
      return [];
    }

    return result.location.map((city) => ({
      id: city.id,
      name: city.name,
      country: city.country,
      adm1: city.adm1, // 省级
      adm2: city.adm2, // 市级
      fullName: `${city.county === city.name ? '' : city.county} ${city.adm2} ${city.adm1} ${city.country}`.trim(),
    }));
  } catch (error) {
    console.error('Search city error:', error);
    return [];
  }
};

/**
 * 根据经纬度获取城市信息
 */
export const getCityByLocation = async (latitude, longitude) => {
  try {
    // 演示模式下返回默认城市
    if (await isDemoMode()) {
      return { id: '101010100', name: '北京', adm1: '北京市', adm2: '北京市', country: '中国' };
    }

    const apiKey = await getApiKey();
    const response = await fetch(
      `${QWEATHER_GEO_URL}/city/lookup?location=${longitude},${latitude}&key=${apiKey}&number=1`
    );
    const result = await response.json();

    if (result.code !== '200' || !result.location || result.location.length === 0) {
      return null;
    }

    const city = result.location[0];
    return {
      id: city.id,
      name: city.name,
      adm1: city.adm1,
      adm2: city.adm2,
      country: city.country,
    };
  } catch (error) {
    console.error('Get city by location error:', error);
    return null;
  }
};

/**
 * 内部函数：从 API 获取实时天气（不检查缓存，用于后台刷新）
 */
const fetchCurrentWeather = async (locationId) => {
  // 演示模式下直接返回 mock 数据
  if (await isDemoMode()) {
    const mockData = {
      ...MOCK_WEATHER_DATA.current,
      obsTime: new Date().toISOString(),
    };
    await cacheWeatherData(mockData, locationId);
    return mockData;
  }

  const apiKey = await getApiKey();
  const response = await fetch(
    `${QWEATHER_BASE_URL}/weather/now?location=${locationId}&key=${apiKey}`
  );
  const result = await response.json();

  if (result.code !== '200') {
    throw new Error('获取天气失败');
  }

  const weatherData = {
    temperature: parseInt(result.now.temp),
    feelsLike: parseInt(result.now.feelsLike),
    condition: result.now.text,
    iconCode: result.now.icon,
    icon: getWeatherIcon(result.now.icon),
    humidity: parseInt(result.now.humidity),
    windDir: result.now.windDir,
    windScale: result.now.windScale,
    windSpeed: parseInt(result.now.windSpeed),
    obsTime: result.now.obsTime,
    isOffline: false,
    isDemo: false,
  };

  // 缓存数据
  await cacheWeatherData(weatherData, locationId);

  return weatherData;
};

/**
 * 获取实时天气
 * @param {string} locationId - 和风天气城市ID
 */
export const getCurrentWeather = async (locationId) => {
  try {
    // 演示模式下直接返回 mock 数据
    if (await isDemoMode()) {
      return {
        ...MOCK_WEATHER_DATA.current,
        obsTime: new Date().toISOString(),
      };
    }

    // 先尝试获取缓存
    const cached = await getCachedWeatherData(locationId);
    if (cached && !cached.isOffline) {
      return cached;
    }

    return await fetchCurrentWeather(locationId);
  } catch (error) {
    console.error('Get current weather error:', error);
    // 出错时尝试返回缓存数据
    const cached = await getCachedWeatherData(locationId);
    if (cached) {
      return { ...cached, isOffline: true };
    }
    throw error;
  }
};

/**
 * 获取天气预报（3天）
 */
export const getWeatherForecast = async (locationId, days = 3) => {
  try {
    // 演示模式下返回 mock 数据
    if (await isDemoMode()) {
      return [
        MOCK_WEATHER_DATA.today,
        ...MOCK_WEATHER_DATA.forecast,
      ].slice(0, days);
    }

    const apiKey = await getApiKey();
    const response = await fetch(
      `${QWEATHER_BASE_URL}/weather/${days}d?location=${locationId}&key=${apiKey}`
    );
    const result = await response.json();

    if (result.code !== '200') {
      throw new Error('获取天气预报失败');
    }

    return result.daily.map((day) => ({
      date: day.fxDate,
      high: parseInt(day.tempMax),
      low: parseInt(day.tempMin),
      conditionDay: day.textDay,
      conditionNight: day.textNight,
      iconDay: getWeatherIcon(day.iconDay),
      iconNight: getWeatherIcon(day.iconNight),
      windDir: day.windDirDay,
      windScale: day.windScaleDay,
    }));
  } catch (error) {
    console.error('Get weather forecast error:', error);
    throw error;
  }
};

/**
 * 获取完整天气信息（实时 + 预报）
 */
export const getFullWeather = async (locationId) => {
  try {
    // 演示模式下直接返回完整 mock 数据
    if (await isDemoMode()) {
      return {
        current: {
          ...MOCK_WEATHER_DATA.current,
          obsTime: new Date().toISOString(),
        },
        today: MOCK_WEATHER_DATA.today,
        forecast: MOCK_WEATHER_DATA.forecast,
      };
    }

    const [current, forecast] = await Promise.all([
      getCurrentWeather(locationId),
      getWeatherForecast(locationId, 3),
    ]);

    return {
      current,
      today: forecast[0],
      forecast: forecast.slice(1),
    };
  } catch (error) {
    console.error('Get full weather error:', error);
    throw error;
  }
};

/**
 * 根据天气推荐穿搭类型
 */
export const getOutfitRecommendation = (weather) => {
  const { temperature, condition } = weather;

  let recommendation = '';

  if (temperature < 0) {
    recommendation = '羽绒服、厚毛衣、保暖内衣、围巾、手套';
  } else if (temperature < 10) {
    recommendation = '厚外套、毛衣、保暖衣物';
  } else if (temperature < 15) {
    recommendation = '薄外套、长袖衬衫、长裤';
  } else if (temperature < 20) {
    recommendation = '薄外套、长袖、长裤';
  } else if (temperature < 28) {
    recommendation = '短袖、轻薄衣物';
  } else {
    recommendation = '透气凉爽的衣物、短袖短裤';
  }

  // 根据天气状况补充建议
  if (condition.includes('雨')) {
    recommendation += '，携带雨具';
  } else if (condition.includes('雪')) {
    recommendation += '，注意防滑保暖';
  } else if (condition.includes('晒') || condition.includes('晴')) {
    recommendation += '，注意防晒';
  }

  return recommendation;
};

/**
 * 热门城市列表（供用户快速选择）
 */
export const POPULAR_CITIES = [
  { id: '101010100', name: '北京', adm1: '北京市', adm2: '北京市' },
  { id: '101020100', name: '上海', adm1: '上海市', adm2: '上海市' },
  { id: '101280101', name: '广州', adm1: '广东省', adm2: '广州市' },
  { id: '101280601', name: '深圳', adm1: '广东省', adm2: '深圳市' },
  { id: '101210101', name: '杭州', adm1: '浙江省', adm2: '杭州市' },
  { id: '101190101', name: '南京', adm1: '江苏省', adm2: '南京市' },
  { id: '101110101', name: '西安', adm1: '陕西省', adm2: '西安市' },
  { id: '101270101', name: '成都', adm1: '四川省', adm2: '成都市' },
  { id: '101200101', name: '武汉', adm1: '湖北省', adm2: '武汉市' },
  { id: '101030100', name: '天津', adm1: '天津市', adm2: '天津市' },
  { id: '101040100', name: '重庆', adm1: '重庆市', adm2: '重庆市' },
  { id: '101050101', name: '哈尔滨', adm1: '黑龙江省', adm2: '哈尔滨市' },
  { id: '101060101', name: '长春', adm1: '吉林省', adm2: '长春市' },
  { id: '101070101', name: '沈阳', adm1: '辽宁省', adm2: '沈阳市' },
  { id: '101080101', name: '呼和浩特', adm1: '内蒙古自治区', adm2: '呼和浩特市' },
  { id: '101090101', name: '石家庄', adm1: '河北省', adm2: '石家庄市' },
  { id: '101100101', name: '太原', adm1: '山西省', adm2: '太原市' },
  { id: '101120101', name: '济南', adm1: '山东省', adm2: '济南市' },
  { id: '101130101', name: '郑州', adm1: '河南省', adm2: '郑州市' },
  { id: '101140101', name: '合肥', adm1: '安徽省', adm2: '合肥市' },
  { id: '101150101', name: '福州', adm1: '福建省', adm2: '福州市' },
  { id: '101160101', name: '南昌', adm1: '江西省', adm2: '南昌市' },
  { id: '101170101', name: '长沙', adm1: '湖南省', adm2: '长沙市' },
  { id: '101180101', name: '南宁', adm1: '广西壮族自治区', adm2: '南宁市' },
  { id: '101220101', name: '贵阳', adm1: '贵州省', adm2: '贵阳市' },
  { id: '101230101', name: '昆明', adm1: '云南省', adm2: '昆明市' },
  { id: '101240101', name: '拉萨', adm1: '西藏自治区', adm2: '拉萨市' },
  { id: '101250101', name: '兰州', adm1: '甘肃省', adm2: '兰州市' },
  { id: '101260101', name: '西宁', adm1: '青海省', adm2: '西宁市' },
  { id: '101290101', name: '银川', adm1: '宁夏回族自治区', adm2: '银川市' },
  { id: '101300101', name: '乌鲁木齐', adm1: '新疆维吾尔自治区', adm2: '乌鲁木齐市' },
  { id: '101310101', name: '海口', adm1: '海南省', adm2: '海口市' },
  { id: '101320101', name: '香港', adm1: '香港特别行政区', adm2: '香港' },
  { id: '101330101', name: '澳门', adm1: '澳门特别行政区', adm2: '澳门' },
  { id: '101340101', name: '台北', adm1: '台湾省', adm2: '台北市' },
];
