/**
 * 数据库表结构定义
 * 所有表包含 id, created_at, updated_at 字段
 */

// 数据库版本号（用于迁移）
export const DB_VERSION = 2;
export const DB_VERSION_TABLE = 'db_version';

// 衣物表
export const CLOTHES_TABLE = 'clothes';
export const CLOTHES_SCHEMA = `
  CREATE TABLE IF NOT EXISTS ${CLOTHES_TABLE} (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    front_image TEXT NOT NULL,
    back_image TEXT,
    remark TEXT,
    season_tags TEXT NOT NULL,
    scene_tags TEXT NOT NULL,
    color_tag TEXT NOT NULL,
    material_tag TEXT,
    price REAL,
    purchase_date TEXT,
    is_dirty INTEGER DEFAULT 0,
    category TEXT DEFAULT 'tops',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`;

// 穿搭日历表
export const CALENDAR_OUTFITS_TABLE = 'calendar_outfits';

// 迁移语句: v1 -> v2，添加 category 字段
export const MIGRATION_V1_TO_V2 = [
  `ALTER TABLE ${CLOTHES_TABLE} ADD COLUMN category TEXT DEFAULT 'tops'`,
  `ALTER TABLE ${CALENDAR_OUTFITS_TABLE} ADD COLUMN is_worn INTEGER DEFAULT 0`,
];

// 穿搭日历表结构（迁移后移到下面保持顺序）
export const CALENDAR_OUTFITS_SCHEMA = `
  CREATE TABLE IF NOT EXISTS ${CALENDAR_OUTFITS_TABLE} (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL UNIQUE,
    outfit_id INTEGER,
    clothes_ids TEXT,
    is_worn INTEGER DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`;

// 搭配套装表
export const OUTFITS_TABLE = 'outfits';
export const OUTFITS_SCHEMA = `
  CREATE TABLE IF NOT EXISTS ${OUTFITS_TABLE} (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    clothes_ids TEXT NOT NULL,
    thumbnail TEXT,
    is_favorite INTEGER DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`;

// 所有表的创建语句数组
export const TABLE_SCHEMAS = [
  CLOTHES_SCHEMA,
  OUTFITS_SCHEMA,
  CALENDAR_OUTFITS_SCHEMA,
];
