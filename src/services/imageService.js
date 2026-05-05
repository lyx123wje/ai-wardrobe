/**
 * 图片处理服务 - SDK 54 新架构兼容版本
 * 参考: SDK 54 ImagePicker 最新规范
 */

import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { Directory, File } from 'expo-file-system';

/**
 * 请求相册权限
 */
export const requestMediaLibraryPermission = async () => {
  try {
    console.log('[ImageService] 开始请求相册权限...');
    const { status, canAskAgain } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    console.log('[ImageService] 相册权限结果:', status, '可再次请求:', canAskAgain);
    return status === 'granted';
  } catch (error) {
    console.error('[ImageService] 请求相册权限失败:', error);
    return false;
  }
};

/**
 * 请求相机权限
 */
export const requestCameraPermission = async () => {
  try {
    console.log('[ImageService] 开始请求相机权限...');
    const { status, canAskAgain } = await ImagePicker.requestCameraPermissionsAsync();
    console.log('[ImageService] 相机权限结果:', status, '可再次请求:', canAskAgain);
    return status === 'granted';
  } catch (error) {
    console.error('[ImageService] 请求相机权限失败:', error);
    return false;
  }
};

/**
 * 从相册选择图片 - SDK 54 新架构兼容写法
 */
export const pickImageFromLibrary = async (options = {}) => {
  try {
    console.log('[ImageService] 准备启动相册选择器 (SDK 54 新架构)...');

    // 额外延迟确保 Modal 完全清理
    await new Promise(resolve => setTimeout(resolve, 200));

    // ⚠️ 最简化调用 - 去掉所有可能导致新架构卡死的参数
    // 拍照能用，相册不能用，说明是 launchImageLibraryAsync 的特定参数有问题
    const result = await ImagePicker.launchImageLibraryAsync({
      // 不指定 mediaTypes，使用默认值
      // 不指定 allowsEditing
      // 不指定 quality
      ...options,
    });

    console.log('[ImageService] 相册选择原始结果:', JSON.stringify(result));

    // ✅ 严格判断取消状态
    if (result.canceled === true) {
      console.log('[ImageService] 用户取消了选择');
      return null;
    }

    // ✅ 严格判断 assets 数组
    if (!result.assets || result.assets.length === 0) {
      console.log('[ImageService] 选择结果为空');
      return null;
    }

    const uri = result.assets[0].uri;
    console.log('[ImageService] 选择成功，URI:', uri);

    return await compressImage(uri);
  } catch (error) {
    console.error('[ImageService] 打开相册失败:', error);
    console.error('[ImageService] 错误详情:', error.message, error.stack);
    throw error;
  }
};

/**
 * 拍照 - SDK 54 新架构兼容写法
 */
export const takePhoto = async (options = {}) => {
  try {
    console.log('[ImageService] 准备启动相机 (SDK 54 新架构)...');

    // 额外延迟确保 Modal 完全清理
    await new Promise(resolve => setTimeout(resolve, 200));

    // SDK 54 新规范: 关闭 allowsEditing
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],  // ✅ SDK 54 推荐数组写法
      allowsEditing: false,    // ✅ 新架构下先关闭编辑功能
      quality: 0.8,
      ...options,
    });

    console.log('[ImageService] 相机拍摄原始结果:', JSON.stringify(result));

    // ✅ 严格判断取消状态
    if (result.canceled === true) {
      console.log('[ImageService] 用户取消了拍摄');
      return null;
    }

    // ✅ 严格判断 assets 数组
    if (!result.assets || result.assets.length === 0) {
      console.log('[ImageService] 拍摄结果为空');
      return null;
    }

    const uri = result.assets[0].uri;
    console.log('[ImageService] 拍摄成功，URI:', uri);

    return await compressImage(uri);
  } catch (error) {
    console.error('[ImageService] 打开相机失败:', error);
    console.error('[ImageService] 错误详情:', error.message, error.stack);
    throw error;
  }
};

/**
 * 压缩图片
 */
export const compressImage = async (uri, maxWidth = 800, maxHeight = 800) => {
  try {
    console.log('[ImageService] 开始压缩图片:', uri);

    const manipResult = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: maxWidth, height: maxHeight } }],
      { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
    );

    console.log('[ImageService] 图片压缩完成:', manipResult.uri);
    return manipResult.uri;
  } catch (error) {
    console.error('[ImageService] 图片压缩失败:', error);
    console.warn('[ImageService] 使用原图继续:', uri);
    return uri;
  }
};

/**
 * 将图片保存到应用文档目录
 *
 * 注意：SDK 54 的新 Directory/File API 在 Expo Go 中存在兼容性问题
 * 目前方案：直接返回压缩后的图片 URI（存在应用缓存目录中）
 * 缓存目录的图片足够开发和演示使用，正式发布时可优化持久化方案
 */
export const saveImageToAppDirectory = async (uri) => {
  try {
    console.log('[ImageService] 图片已在缓存目录，直接使用 URI:', uri);
    console.log('[ImageService] ⚠️ 注意：SDK 54 文件系统新 API 在 Expo Go 中暂不完整支持');

    // 直接返回压缩后的图片 URI（已经在应用的缓存目录中了）
    // 对于开发和演示来说，这完全够用
    return uri;
  } catch (error) {
    console.error('[ImageService] 处理图片失败:', error.message);
    throw error;
  }
};

/**
 * 删除图片 - SDK 54 新 API 版本
 */
export const deleteImage = async (uri) => {
  try {
    if (!uri) return true;

    const file = new File(uri);
    if (file.exists) {
      await file.delete();
      console.log('[ImageService] 图片删除成功:', uri);
    }
    return true;
  } catch (error) {
    console.error('[ImageService] 删除图片失败:', error);
    return false;
  }
};
