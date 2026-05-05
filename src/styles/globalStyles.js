/**
 * 全局样式
 */

import { StyleSheet } from 'react-native';
import { COLORS, SPACING, FONTS, BORDER_RADIUS } from './theme';

export const globalStyles = StyleSheet.create({
  // 容器
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  containerPadded: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.lg,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },

  // 文本
  text: {
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
  },
  textSecondary: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.text,
  },
  subtitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.medium,
    color: COLORS.text,
  },

  // 卡片
  card: {
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
  },

  // 行布局
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // 间距
  mbSm: { marginBottom: SPACING.sm },
  mbMd: { marginBottom: SPACING.md },
  mbLg: { marginBottom: SPACING.lg },
  mbXl: { marginBottom: SPACING.xl },

  mtSm: { marginTop: SPACING.sm },
  mtMd: { marginTop: SPACING.md },
  mtLg: { marginTop: SPACING.lg },
  mtXl: { marginTop: SPACING.xl },

  // 输入框
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
    backgroundColor: COLORS.background,
  },

  // 按钮
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: COLORS.background,
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.medium,
  },
  buttonSecondary: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonSecondaryText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.medium,
  },
  buttonTextOnly: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  buttonTextOnlyText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
  },
});
