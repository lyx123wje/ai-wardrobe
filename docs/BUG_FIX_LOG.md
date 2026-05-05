# AI 衣橱项目 - Bug 修复日志

## 概览
本文档记录所有已发现和修复的 Bug，包括问题描述、原因分析、解决方案。

---

## 🐛 Bug #1: 图片选择器完全不弹出

### 基本信息
- **发现日期**：2024-05-05
- **影响模块**：图片上传组件 (ImageUploader)
- **影响功能**：添加衣物、编辑衣物
- **严重程度**：🔴 阻断级

### 问题描述
点击"相册"或"拍照"后：
1. 权限请求成功（granted）
2. 控制台输出"准备启动相册选择器"
3. 之后没有任何反应，相册/相机不弹出
4. 没有报错信息

### 根本原因分析
**iOS 视图控制器冲突**：
- React Native 的 `<Modal>` 组件正在关闭动画中（500ms 左右）
- 同时调用 `ImagePicker.launchImageLibraryAsync()`
- iOS 系统拒绝在一个 View Controller 过渡动画中启动另一个 View Controller
- 静默失败，Promise 永远 pending，不抛出异常

### 修复方案
**文件**：`src/components/wardrobe/ImageUploader.js`
**位置**：`handlePickImage` 函数

**修复前**：
```javascript
const handlePickImage = async (source) => {
  setShowModal(false);  // 开始关闭 Modal
  // 立即调用图片选择，与关闭动画冲突
  await requestMediaLibraryPermission();
  await pickImageFromLibrary();
};
```

**修复后**：
```javascript
const handlePickImage = async (source) => {
  setShowModal(false);

  // 等待 Modal 完全关闭（iOS 需要足够时间完成 View Controller 过渡）
  await new Promise(resolve => setTimeout(resolve, 500));

  await requestMediaLibraryPermission();
  await pickImageFromLibrary();
};
```

### 额外加固
在 `imageService.js` 中再增加 200ms 延迟，总缓冲 700ms：
```javascript
// 额外延迟确保 Modal 完全清理
await new Promise(resolve => setTimeout(resolve, 200));
```

---

## 🐛 Bug #2: SDK 54 ImagePicker 参数兼容性问题

### 基本信息
- **发现日期**：2024-05-05
- **影响模块**：图片服务 (imageService)
- **影响功能**：相册选择
- **严重程度**：🔴 阻断级

### 问题描述
- 拍照能正常弹出
- 相册选择不弹出（卡住）
- 两个函数代码几乎完全相同，只有 launchCameraAsync vs launchImageLibraryAsync

### 根本原因分析
**SDK 54 新架构参数兼容性问题**：
- `mediaTypes: ['images']` 或 `mediaTypes: ImagePicker.MediaTypeOptions.Images`
- 在 Expo Go 的新架构（Fabric）下，`launchImageLibraryAsync` 对某些参数有特定的兼容性 Bug
- 参数越多，越容易触发静默失败

### 修复方案
**文件**：`src/services/imageService.js`
**位置**：`pickImageFromLibrary` 函数

**修复前**：
```javascript
const result = await ImagePicker.launchImageLibraryAsync({
  mediaTypes: ['images'],
  allowsEditing: false,
  quality: 0.8,
  ...options,
});
```

**修复后**（最简化调用）：
```javascript
const result = await ImagePicker.launchImageLibraryAsync({
  // 不指定任何参数，全部使用默认值
  ...options,
});
```

---

## 🐛 Bug #3: FileSystem API 兼容性问题

### 基本信息
- **发现日期**：2024-05-05
- **影响模块**：图片服务 (imageService)
- **影响功能**：图片持久化保存
- **严重程度**：🟡 一般

### 问题描述
```
ERROR: Cannot read property 'uri' of undefined
```

### 根本原因分析
**SDK 54 新 FileSystem API 不完整**：
- Expo SDK 54 引入了新的 `Directory` 和 `File` 类
- 在 Expo Go 沙箱环境中，这些 API 没有完整实现
- `new File(uri)` 看似成功，但实际上对象是空的，访问 `.uri` 就报错

### 修复方案
**文件**：`src/services/imageService.js`
**位置**：`saveImageToAppDirectory` 函数

**临时方案（开发阶段）**：
```javascript
export const saveImageToAppDirectory = async (uri) => {
  // ImagePicker 和 ImageManipulator 后的图片已经在应用缓存目录中了
  // 开发阶段直接使用，不需要额外拷贝
  return uri;
};
```

**长期方案（正式发布）**：
使用 EAS Build 打独立包，那时新 API 会完整支持，可以实现真正的持久化。

---

## 🐛 Bug #4: 新旧架构混用导致死锁

### 基本信息
- **发现日期**：2024-05-05
- **影响模块**：图片上传全流程
- **影响功能**：第二次调用选择器失败
- **严重程度**：🟠 严重

### 问题描述
第一次选图成功，第二次点击后：
1. 权限请求成功
2. 输出"准备启动相册选择器"
3. 之后卡住，不再有任何输出

### 根本原因分析
**新架构 TurboModules 与旧架构 Bridge 冲突**：
- `import * as FileSystem from 'expo-file-system/legacy'` 使用旧的 Bridge 通信
- `ImagePicker` 使用新的 TurboModules 通信
- 在 iOS 主线程上，两套机制同时工作导致死锁
- Promise 永远不 resolve，也不 reject

### 修复方案
完全移除 `/legacy` 导入，避免新旧架构混用：
```javascript
// ❌ 不要这样
import * as FileSystem from 'expo-file-system/legacy';

// ✅ 要么全新 API，要么完全不依赖 FileSystem
// 我们选择了后者：直接用缓存目录 URI
```

---

## 📊 修复统计

| Bug 编号 | 类型 | 修复文件 | 修复时间 | 状态 |
|---------|------|---------|---------|------|
| #1 | iOS 视图控制器冲突 | ImageUploader.js | 2024-05-05 | ✅ 已修复 |
| #2 | SDK 54 参数兼容性 | imageService.js | 2024-05-05 | ✅ 已修复 |
| #3 | FileSystem API 不完整 | imageService.js | 2024-05-05 | ✅ 临时方案 |
| #4 | 新旧架构死锁 | 导入方式修正 | 2024-05-05 | ✅ 已修复 |

---

## 🎯 经验总结

### 关于 Expo SDK 升级
1. 偶数版本（52, 54）通常是"尝鲜版"，API 变动大，Bug 多
2. 奇数版本（51, 53）通常是"稳定版"，修复了大部分问题
3. 除非有特殊需求，否则优先选择奇数版本 SDK

### 关于 Expo Go 沙箱
1. Expo Go 是"公共沙箱"，不是完整的 iOS 应用环境
2. 新架构（Fabric）在 Expo Go 中的支持总是滞后
3. 正式发布一定要用 EAS Build 打独立包

### 关于调试
1. 没有报错 ≠ 没有错误（静默失败是最难调试的）
2. 详尽的 console.log 是 RN 开发的好朋友
3. 对比"能用的代码"和"不能用的代码"的差异
4. 每次只改一个变量，逐步定位问题

---

## 🔗 相关文档
- PRD 文档：`./PRD.md`
- 架构设计：`./docs/ARCHITECTURE.md`
- 开发规范：`./docs/CODING_GUIDELINES.md`
- 测试报告：`./docs/TEST_REPORT.md`
