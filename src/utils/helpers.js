/**
 * 通用工具函数
 */

/**
 * 格式化日期
 */
export const formatDate = (date = new Date(), format = 'YYYY-MM-DD') => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');

  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day);
};

/**
 * 获取今天的日期字符串
 */
export const getToday = () => {
  return formatDate(new Date());
};

/**
 * 防抖函数
 */
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * 生成唯一ID（非数据库使用）
 */
export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

/**
 * 价格格式化
 */
export const formatPrice = (price) => {
  if (!price && price !== 0) return '';
  return `¥${price.toFixed(2)}`;
};

/**
 * 数组去重
 */
export const uniqueArray = (arr) => {
  return [...new Set(arr)];
};

/**
 * 获取某月的天数
 */
export const getMonthDays = (year, month) => {
  return new Date(year, month + 1, 0).getDate();
};

/**
 * 获取某月第一天是星期几 (0-6, 0是周日)
 */
export const getFirstDayOfMonth = (year, month) => {
  return new Date(year, month, 1).getDay();
};

/**
 * 获取某月的所有日期数组（用于日历渲染）
 */
export const getCalendarDays = (year, month) => {
  const firstDay = getFirstDayOfMonth(year, month);
  const daysInMonth = getMonthDays(year, month);
  const days = [];

  // 上月的天数填充（firstDay=0是周日，不需要填充；firstDay=1是周一，需要填充1天）
  const prevMonthDays = getMonthDays(year, month - 1);
  for (let i = 0; i < firstDay; i++) {
    const day = prevMonthDays - firstDay + 1 + i;
    days.push({
      day,
      currentMonth: false,
      date: formatDate(new Date(year, month - 1, day)),
    });
  }

  // 当月的日期
  for (let i = 1; i <= daysInMonth; i++) {
    days.push({
      day: i,
      currentMonth: true,
      date: formatDate(new Date(year, month, i)),
    });
  }

  // 下月的天数填充（补全6行）
  const remainingDays = 42 - days.length;
  for (let i = 1; i <= remainingDays; i++) {
    days.push({
      day: i,
      currentMonth: false,
      date: formatDate(new Date(year, month + 1, i)),
    });
  }

  return days;
};

/**
 * 获取月份显示名称
 */
export const getMonthName = (year, month) => {
  return `${year}年${month + 1}月`;
};

/**
 * 判断是否是今天
 */
export const isToday = (dateStr) => {
  return dateStr === getToday();
};
