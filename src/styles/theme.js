/**
 * 主题配置
 * 白底黑线条简约风格
 */

// 颜色系统
export const COLORS = {
  // 主色调 - 纯白背景
  background: '#FFFFFF',
  backgroundSecondary: '#F8F8F8',

  // 文字 - 纯黑
  text: '#000000',
  textSecondary: '#666666',
  textLight: '#999999',

  // 边框和分割线
  border: '#E5E5E5',
  borderLight: '#F0F0F0',

  // 状态色
  primary: '#000000',
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  info: '#2196F3',

  // 脏衣篮提示色
  laundry: '#FF5722',
};

// 间距系统
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

// 字体系统
export const FONTS = {
  sizes: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 18,
    xxl: 24,
    xxxl: 32,
  },
  weights: {
    regular: '400',
    medium: '500',
    bold: '700',
  },
};

// 圆角系统
export const BORDER_RADIUS = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  round: 9999,
};

// 尺寸常量
export const SIZES = {
  fab: 56,
  listBottomPadding: 100,
};

// 阴影系统
export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
};

// 标签选项
export const TAGS = {
  seasons: ['春', '夏', '秋', '冬'],
  scenes: ['日常', '约会', '派对', '节日'],
  colors: ['黑色', '白色', '灰色', '红色', '橙色', '黄色', '绿色', '蓝色', '紫色', '棕色', '其他'],
  materials: ['棉', '麻', '丝', '羊毛', '牛仔', '化纤', '其他'],
};
