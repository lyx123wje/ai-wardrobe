# AI 衣橱开发规范

## 1. 代码风格规范

### 1.1 缩进和格式
- 使用 2 空格缩进
- 每行最大长度建议 120 字符
- 大括号不换行
- 运算符前后加空格

### 1.2 命名规范
- **组件和类名**：PascalCase（大驼峰）
  - 例如：`ClothCard.js`, `ImageUploadModal`
- **函数和变量**：camelCase（小驼峰）
  - 例如：`getClothesList`, `isDirty`
- **常量**：UPPER_SNAKE_CASE（大写+下划线）
  - 例如：`PRIMARY_COLOR`, `MAX_IMAGE_SIZE`
- **私有函数**：下划线前缀（可选）
  - 例如：`_validateFormData`
- **文件名**：组件用 PascalCase，其他用 camelCase

### 1.3 导入规范
- 按以下顺序分组导入：
  1. React 相关
  2. 第三方库
  3. 内部组件
  4. 工具函数和 Hooks
  5. 样式和常量
- 每组之间空一行

## 2. React 组件规范

### 2.1 组件结构
- 优先使用函数组件 + Hooks
- 组件超过 300 行考虑拆分
- 保持单一职责原则

### 2.2 Props 规范
- 解构 props 到组件顶部
- 复杂 props 添加注释说明
- MVP 阶段可省略类型检查，后续可考虑 PropTypes 或 TypeScript

### 2.3 Hooks 使用规范
- 只在函数组件顶层调用 Hooks
- 按逻辑分组调用相关 Hooks
- 自定义 Hook 文件名用 camelCase，use 前缀

## 3. 样式规范

### 3.1 主题复用
- 优先使用 `src/styles/theme.js` 中的常量
- 不直接写魔法数值（如 `padding: 16`），使用 `SPACING.lg`
- 颜色统一从 `COLORS` 中取值

### 3.2 StyleSheet
- 使用 `StyleSheet.create()` 创建样式
- 复杂样式提取到组件文件底部，不内联
- 复用 `globalStyles.js` 中的通用样式

### 3.3 命名规范
- 样式对象使用 camelCase
- 容器类：`container`, `wrapper`, `card`
- 文本类：`title`, `subtitle`, `text`
- 按钮类：`button`, `buttonPrimary`, `buttonText`

## 4. 数据库规范

### 4.1 表结构
- 所有表必须包含：`id`, `created_at`, `updated_at`
- 使用 `TEXT` 存储 JSON 数据（如标签数组）
- 布尔值使用 `INTEGER`（0/1）存储

### 4.2 SQL 规范
- SQL 关键字大写（`SELECT`, `INSERT`, `UPDATE`, `DELETE`）
- 表名和字段名小写，下划线分隔
- 查询使用参数化，防止注入
- 复杂查询添加注释说明

### 4.3 DAO 层规范
- 所有数据库操作通过 DAO 层
- 统一错误处理和日志
- 异步操作使用 async/await

## 5. Git 提交规范

### 5.1 Commit Message 格式
```
<type>: <subject>

<body>
```

### 5.2 Type 类型
- `feat`: 新功能
- `fix`: 修复 bug
- `refactor`: 重构（不新增功能，不修复 bug）
- `docs`: 文档更新
- `style`: 代码格式调整
- `test`: 测试相关
- `chore`: 构建/工具相关

### 5.3 示例
```
feat: 实现衣物上传功能

- 集成图片选择器
- 添加图片压缩逻辑
- 实现数据库存储
```

## 6. 目录结构

```
src/
├── components/          # 可复用组件
│   ├── common/         # 通用基础组件
│   ├── wardrobe/       # 衣橱模块专用组件
│   ├── outfits/        # 搭配模块专用组件
│   └── calendar/       # 日历模块专用组件
├── screens/            # 页面组件（每个 Tab 一个页面）
├── database/           # 数据库层（schema + DAO）
├── services/           # 业务服务层
├── navigation/         # 导航配置
├── utils/              # 工具函数
├── hooks/              # 自定义 Hooks
└── styles/             # 样式主题
```

## 7. 性能最佳实践

### 7.1 图片处理
- 上传前必须压缩图片
- 使用懒加载优化长列表
- 避免频繁重复渲染

### 7.2 数据库
- 避免在渲染过程中查询数据库
- 大数据量使用分页查询
- 使用 useMemo/useCallback 优化重渲染

### 7.3 状态管理
- MVP 阶段使用本地组件状态
- 状态提升到合适的层级
- 避免不必要的状态共享
