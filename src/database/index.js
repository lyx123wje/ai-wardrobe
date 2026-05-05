/**
 * 数据库核心操作封装
 * 提供统一的数据库初始化和CRUD操作接口
 */

import * as SQLite from 'expo-sqlite';
import {
  TABLE_SCHEMAS,
  CLOTHES_TABLE,
  OUTFITS_TABLE,
  CALENDAR_OUTFITS_TABLE,
  DB_VERSION,
  DB_VERSION_TABLE,
  MIGRATION_V1_TO_V2,
} from './schema';

// 数据库名称
const DB_NAME = 'ai_wardrobe.db';

// 数据库连接单例
let dbInstance = null;

/**
 * 初始化数据库
 * 创建所有表结构，执行版本迁移
 */
export const initDatabase = async () => {
  try {
    const db = await SQLite.openDatabaseAsync(DB_NAME);
    dbInstance = db;

    // 执行所有表创建语句
    for (const schema of TABLE_SCHEMAS) {
      await db.execAsync(schema);
    }

    // 执行数据库版本迁移
    await runMigrations(db);

    console.log('Database initialized successfully');
    return db;
  } catch (error) {
    console.error('Database initialization failed:', error);
    throw error;
  }
};

/**
 * 执行数据库版本迁移
 */
const runMigrations = async (db) => {
  try {
    // 创建版本表（如果不存在）
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS ${DB_VERSION_TABLE} (
        version INTEGER PRIMARY KEY,
        migrated_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 获取当前版本
    const result = await db.getFirstAsync(`
      SELECT version FROM ${DB_VERSION_TABLE} ORDER BY version DESC LIMIT 1;
    `);
    const currentVersion = result ? result.version : 0;

    console.log(`Current database version: ${currentVersion}, target version: ${DB_VERSION}`);

    // 执行迁移
    if (currentVersion < 1) {
      // v1 是初始版本，无需操作
      await db.runAsync(`INSERT OR IGNORE INTO ${DB_VERSION_TABLE} (version) VALUES (1)`);
    }

    if (currentVersion < 2) {
      // v1 -> v2: 添加 category 字段
      console.log('Running migration v1 -> v2');
      for (const migration of MIGRATION_V1_TO_V2) {
        try {
          await db.execAsync(migration);
        } catch (e) {
          // 字段可能已存在，忽略错误
          console.log('Migration step skipped:', e.message);
        }
      }
      await db.runAsync(`INSERT OR IGNORE INTO ${DB_VERSION_TABLE} (version) VALUES (2)`);
    }

    console.log('Database migrations completed');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
};

/**
 * 获取数据库连接（单例模式）
 */
export const getDatabase = async () => {
  if (!dbInstance) {
    dbInstance = await SQLite.openDatabaseAsync(DB_NAME);
  }
  return dbInstance;
};

/**
 * 通用查询方法
 */
export const executeQuery = async (sql, params = []) => {
  try {
    const db = await getDatabase();
    const result = await db.runAsync(sql, params);
    return result;
  } catch (error) {
    console.error('Execute query error:', error);
    throw error;
  }
};

/**
 * 查询单条记录
 */
export const getFirst = async (sql, params = []) => {
  try {
    const db = await getDatabase();
    const result = await db.getFirstAsync(sql, params);
    return result;
  } catch (error) {
    console.error('Get first error:', error);
    throw error;
  }
};

/**
 * 查询所有记录
 */
export const getAll = async (sql, params = []) => {
  try {
    const db = await getDatabase();
    const result = await db.getAllAsync(sql, params);
    return result;
  } catch (error) {
    console.error('Get all error:', error);
    throw error;
  }
};

// ==================== 衣物表操作 ====================

export const clothesDao = {
  /**
   * 新增衣物
   */
  create: async (data) => {
    const now = new Date().toISOString();
    const sql = `
      INSERT INTO ${CLOTHES_TABLE}
      (name, front_image, back_image, remark, season_tags, scene_tags, color_tag, material_tag, price, purchase_date, category, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const result = await executeQuery(sql, [
      data.name,
      data.front_image,
      data.back_image || null,
      data.remark || null,
      JSON.stringify(data.season_tags),
      JSON.stringify(data.scene_tags),
      data.color_tag,
      data.material_tag || null,
      data.price || null,
      data.purchase_date || null,
      data.category || 'tops',
      now,
      now,
    ]);
    return result.lastInsertRowId;
  },

  /**
   * 更新衣物
   * 注意：is_dirty 字段只在明确传值时才更新，避免意外重置
   */
  update: async (id, data) => {
    const now = new Date().toISOString();

    // 构建动态 SQL 和参数，只有明确传 is_dirty 时才更新
    let sql = `
      UPDATE ${CLOTHES_TABLE}
      SET name = ?, front_image = ?, back_image = ?, remark = ?, season_tags = ?,
          scene_tags = ?, color_tag = ?, material_tag = ?, price = ?, purchase_date = ?, category = ?, updated_at = ?
    `;
    const params = [
      data.name,
      data.front_image,
      data.back_image || null,
      data.remark || null,
      JSON.stringify(data.season_tags),
      JSON.stringify(data.scene_tags),
      data.color_tag,
      data.material_tag || null,
      data.price || null,
      data.purchase_date || null,
      data.category || 'tops',
      now,
    ];

    // 只有明确传 is_dirty 时才更新该字段
    if (data.is_dirty !== undefined) {
      sql = sql.replace('updated_at = ?', 'is_dirty = ?, updated_at = ?');
      params.splice(params.length - 1, 0, data.is_dirty ? 1 : 0);
    }

    sql += ' WHERE id = ?';
    params.push(id);

    const result = await executeQuery(sql, params);
    return result.changes > 0;
  },

  /**
   * 删除衣物
   */
  delete: async (id) => {
    const sql = `DELETE FROM ${CLOTHES_TABLE} WHERE id = ?`;
    const result = await executeQuery(sql, [id]);
    return result.changes > 0;
  },

  /**
   * 根据ID查询
   */
  getById: async (id) => {
    const sql = `SELECT * FROM ${CLOTHES_TABLE} WHERE id = ?`;
    const item = await getFirst(sql, [id]);
    if (item) {
      item.season_tags = JSON.parse(item.season_tags);
      item.scene_tags = JSON.parse(item.scene_tags);
      item.is_dirty = item.is_dirty === 1;
    }
    return item;
  },

  /**
   * 批量根据ID查询（解决N+1性能问题）
   */
  getByIds: async (ids) => {
    if (!ids || ids.length === 0) return [];
    const placeholders = ids.map(() => '?').join(',');
    const sql = `SELECT * FROM ${CLOTHES_TABLE} WHERE id IN (${placeholders})`;
    const items = await getAll(sql, ids);

    return items.map(item => ({
      ...item,
      season_tags: JSON.parse(item.season_tags),
      scene_tags: JSON.parse(item.scene_tags),
      is_dirty: item.is_dirty === 1,
    }));
  },

  /**
   * 查询所有衣物
   */
  getAll: async (filters = {}) => {
    let sql = `SELECT * FROM ${CLOTHES_TABLE} WHERE 1=1`;
    const params = [];

    if (filters.is_dirty !== undefined) {
      sql += ` AND is_dirty = ?`;
      params.push(filters.is_dirty ? 1 : 0);
    }

    if (filters.category) {
      sql += ` AND category = ?`;
      params.push(filters.category);
    }

    sql += ` ORDER BY created_at DESC`;
    const items = await getAll(sql, params);

    return items.map(item => ({
      ...item,
      season_tags: JSON.parse(item.season_tags),
      scene_tags: JSON.parse(item.scene_tags),
      is_dirty: item.is_dirty === 1,
    }));
  },

  /**
   * 标记为脏/干净
   */
  markDirty: async (id, isDirty) => {
    const now = new Date().toISOString();
    const sql = `UPDATE ${CLOTHES_TABLE} SET is_dirty = ?, updated_at = ? WHERE id = ?`;
    const result = await executeQuery(sql, [isDirty ? 1 : 0, now, id]);
    return result.changes > 0;
  },

  /**
   * 搜索衣物
   */
  search: async (keyword, filters = {}) => {
    let sql = `SELECT * FROM ${CLOTHES_TABLE} WHERE name LIKE ?`;
    const params = [`%${keyword}%`];

    if (filters.is_dirty !== undefined) {
      sql += ` AND is_dirty = ?`;
      params.push(filters.is_dirty ? 1 : 0);
    }

    if (filters.category) {
      sql += ` AND category = ?`;
      params.push(filters.category);
    }

    sql += ` ORDER BY created_at DESC`;
    const items = await getAll(sql, params);

    return items.map(item => ({
      ...item,
      season_tags: JSON.parse(item.season_tags),
      scene_tags: JSON.parse(item.scene_tags),
      is_dirty: item.is_dirty === 1,
    }));
  },

  /**
   * 获取所有脏衣
   */
  getDirtyClothes: async () => {
    const sql = `SELECT * FROM ${CLOTHES_TABLE} WHERE is_dirty = 1 ORDER BY updated_at DESC`;
    const items = await getAll(sql);
    return items.map(item => ({
      ...item,
      season_tags: JSON.parse(item.season_tags),
      scene_tags: JSON.parse(item.scene_tags),
      is_dirty: true,
    }));
  },

  /**
   * 获取所有干净衣物（未标记为脏的）
   */
  getCleanClothes: async () => {
    const sql = `SELECT * FROM ${CLOTHES_TABLE} WHERE is_dirty = 0 ORDER BY created_at DESC`;
    const items = await getAll(sql);
    return items.map(item => ({
      ...item,
      season_tags: JSON.parse(item.season_tags),
      scene_tags: JSON.parse(item.scene_tags),
      is_dirty: false,
    }));
  },

  /**
   * 标记单件为脏
   */
  markAsDirty: async (id) => {
    return clothesDao.markDirty(id, true);
  },

  /**
   * 批量标记为脏
   */
  markMultipleAsDirty: async (ids) => {
    if (!ids || ids.length === 0) return 0;
    const now = new Date().toISOString();
    const placeholders = ids.map(() => '?').join(',');
    const sql = `
      UPDATE ${CLOTHES_TABLE}
      SET is_dirty = 1, updated_at = ?
      WHERE id IN (${placeholders})
    `;
    const result = await executeQuery(sql, [now, ...ids]);
    return result.changes || 0;
  },

  /**
   * 标记单件为干净
   */
  markAsClean: async (id) => {
    return clothesDao.markDirty(id, false);
  },

  /**
   * 将所有脏衣标记为干净
   */
  markAllAsClean: async () => {
    const now = new Date().toISOString();
    const sql = `
      UPDATE ${CLOTHES_TABLE}
      SET is_dirty = 0, updated_at = ?
      WHERE is_dirty = 1
    `;
    const result = await executeQuery(sql, [now]);
    return result.changes || 0;
  },

  /**
   * 获取脏衣数量
   */
  getDirtyCount: async () => {
    const sql = `SELECT COUNT(*) as count FROM ${CLOTHES_TABLE} WHERE is_dirty = 1`;
    const result = await getFirst(sql);
    return result ? result.count : 0;
  },
};

// ==================== 搭配套装表操作 ====================

export const outfitsDao = {
  create: async (data) => {
    const now = new Date().toISOString();
    const sql = `
      INSERT INTO ${OUTFITS_TABLE} (name, clothes_ids, thumbnail, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?)
    `;
    const result = await executeQuery(sql, [
      data.name,
      JSON.stringify(data.clothes_ids),
      data.thumbnail || null,
      now,
      now,
    ]);
    return result.lastInsertRowId;
  },

  update: async (id, data) => {
    const now = new Date().toISOString();

    // 动态构建 SQL，只有明确传 is_favorite 时才更新
    let updateFields = ['name = ?', 'clothes_ids = ?', 'updated_at = ?'];
    const params = [
      data.name,
      JSON.stringify(data.clothes_ids),
      now,
    ];

    if (data.thumbnail !== undefined) {
      updateFields.push('thumbnail = ?');
      params.push(data.thumbnail || null);
    }

    if (data.is_favorite !== undefined) {
      updateFields.push('is_favorite = ?');
      params.push(data.is_favorite ? 1 : 0);
    }

    const sql = `
      UPDATE ${OUTFITS_TABLE}
      SET ${updateFields.join(', ')}
      WHERE id = ?
    `;
    params.push(id);

    const result = await executeQuery(sql, params);
    return result.changes > 0;
  },

  delete: async (id) => {
    const sql = `DELETE FROM ${OUTFITS_TABLE} WHERE id = ?`;
    const result = await executeQuery(sql, [id]);
    return result.changes > 0;
  },

  getById: async (id) => {
    const sql = `SELECT * FROM ${OUTFITS_TABLE} WHERE id = ?`;
    const item = await getFirst(sql, [id]);
    if (item) {
      item.clothes_ids = JSON.parse(item.clothes_ids);
      item.is_favorite = item.is_favorite === 1;
    }
    return item;
  },

  getAll: async (filters = {}) => {
    let sql = `SELECT * FROM ${OUTFITS_TABLE} WHERE 1=1`;
    const params = [];

    if (filters.is_favorite !== undefined) {
      sql += ` AND is_favorite = ?`;
      params.push(filters.is_favorite ? 1 : 0);
    }

    sql += ` ORDER BY created_at DESC`;
    const items = await getAll(sql, params);

    return items.map(item => ({
      ...item,
      clothes_ids: JSON.parse(item.clothes_ids),
      is_favorite: item.is_favorite === 1,
    }));
  },

  search: async (keyword, filters = {}) => {
    let sql = `SELECT * FROM ${OUTFITS_TABLE} WHERE name LIKE ?`;
    const params = [`%${keyword}%`];

    if (filters.is_favorite !== undefined) {
      sql += ` AND is_favorite = ?`;
      params.push(filters.is_favorite ? 1 : 0);
    }

    sql += ` ORDER BY created_at DESC`;
    const items = await getAll(sql, params);

    return items.map(item => ({
      ...item,
      clothes_ids: JSON.parse(item.clothes_ids),
      is_favorite: item.is_favorite === 1,
    }));
  },

  toggleFavorite: async (id) => {
    const sql = `UPDATE ${OUTFITS_TABLE} SET is_favorite = 1 - is_favorite WHERE id = ?`;
    const result = await executeQuery(sql, [id]);
    return result.changes > 0;
  },

};

/**
 * 获取所有套装并附带第一张衣物缩略图（解决N+1问题）
 */
outfitsDao.getAllWithThumbnails = async (filters = {}) => {
  const outfits = await outfitsDao.getAll(filters);

  // 收集所有套装的第一个衣物ID
  const firstClothIds = outfits
    .map(outfit => {
      const clothesObj = outfit.clothes_ids;
      const clothesArray = Object.values(clothesObj).flat();
      return clothesArray.length > 0 ? clothesArray[0] : null;
    })
    .filter(id => id !== null);

  // 批量查询所有需要的衣物
  const clothesMap = {};
  if (firstClothIds.length > 0) {
    const clothes = await clothesDao.getByIds(firstClothIds);
    clothes.forEach(cloth => {
      clothesMap[cloth.id] = cloth.front_image;
    });
  }

  // 为每个套装设置缩略图
  outfits.forEach(outfit => {
    // 优先使用数据库存储的缩略图
    if (outfit.thumbnail) {
      outfit.firstClothImage = outfit.thumbnail;
    } else {
      // 否则使用第一个衣物的图片
      const clothesObj = outfit.clothes_ids;
      const clothesArray = Object.values(clothesObj).flat();
      if (clothesArray.length > 0) {
        outfit.firstClothImage = clothesMap[clothesArray[0]] || null;
      } else {
        outfit.firstClothImage = null;
      }
    }
  });

  return outfits;
};

// ==================== 穿搭日历表操作 ====================

export const calendarDao = {
  /**
   * 创建日历穿搭记录
   */
  create: async (data) => {
    const now = new Date().toISOString();
    const sql = `
      INSERT INTO ${CALENDAR_OUTFITS_TABLE} (date, outfit_id, clothes_ids, is_worn, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const result = await executeQuery(sql, [
      data.date,
      data.outfit_id || null,
      JSON.stringify(data.clothes_ids || []),
      data.is_worn ? 1 : 0,
      now,
      now,
    ]);
    return result.lastInsertRowId;
  },

  /**
   * 更新日历穿搭记录
   */
  update: async (date, data) => {
    const now = new Date().toISOString();

    // 构建动态字段
    const fields = ['updated_at = ?'];
    const params = [now];

    if (data.outfit_id !== undefined) {
      fields.push('outfit_id = ?');
      params.push(data.outfit_id || null);
    }
    if (data.clothes_ids !== undefined) {
      fields.push('clothes_ids = ?');
      params.push(JSON.stringify(data.clothes_ids || []));
    }
    if (data.is_worn !== undefined) {
      fields.push('is_worn = ?');
      params.push(data.is_worn ? 1 : 0);
    }

    params.push(date);

    const sql = `
      UPDATE ${CALENDAR_OUTFITS_TABLE}
      SET ${fields.join(', ')}
      WHERE date = ?
    `;
    const result = await executeQuery(sql, params);
    return result.changes > 0;
  },

  /**
   * 创建或更新穿搭记录
   */
  upsert: async (data) => {
    const existing = await calendarDao.getByDate(data.date);
    if (existing) {
      return calendarDao.update(data.date, data);
    } else {
      return calendarDao.create(data);
    }
  },

  /**
   * 根据日期获取穿搭记录
   */
  getByDate: async (date) => {
    const sql = `SELECT * FROM ${CALENDAR_OUTFITS_TABLE} WHERE date = ?`;
    const item = await getFirst(sql, [date]);
    if (item) {
      item.clothes_ids = item.clothes_ids ? JSON.parse(item.clothes_ids) : [];
      item.is_worn = item.is_worn === 1;
    }
    return item;
  },

  /**
   * 获取某月的所有穿搭记录
   */
  getByMonth: async (year, month) => {
    const monthStr = String(month + 1).padStart(2, '0');
    const datePattern = `${year}-${monthStr}%`;
    const sql = `SELECT * FROM ${CALENDAR_OUTFITS_TABLE} WHERE date LIKE ?`;
    const items = await getAll(sql, [datePattern]);
    return items.map(item => ({
      ...item,
      clothes_ids: item.clothes_ids ? JSON.parse(item.clothes_ids) : [],
      is_worn: item.is_worn === 1,
    }));
  },

  /**
   * 根据日期范围获取穿搭记录
   */
  getByDateRange: async (startDate, endDate) => {
    const sql = `SELECT * FROM ${CALENDAR_OUTFITS_TABLE} WHERE date >= ? AND date <= ?`;
    const items = await getAll(sql, [startDate, endDate]);
    return items.map(item => ({
      ...item,
      clothes_ids: item.clothes_ids ? JSON.parse(item.clothes_ids) : [],
      is_worn: item.is_worn === 1,
    }));
  },

  /**
   * 删除穿搭记录
   */
  delete: async (date) => {
    const sql = `DELETE FROM ${CALENDAR_OUTFITS_TABLE} WHERE date = ?`;
    const result = await executeQuery(sql, [date]);
    return result.changes > 0;
  },

  /**
   * 标记为已穿（同时标记衣物为脏）
   */
  markAsWorn: async (date) => {
    // 获取当天穿搭记录
    const outfit = await calendarDao.getByDate(date);
    if (!outfit) return false;

    // 更新is_worn状态
    await calendarDao.update(date, { is_worn: true });

    // 收集所有涉及的衣物ID
    let clothesIds = [];

    // 如果是套装，获取套装中的所有衣物
    if (outfit.outfit_id) {
      const outfitData = await outfitsDao.getById(outfit.outfit_id);
      if (outfitData && outfitData.clothes_ids) {
        const clothesObj = outfitData.clothes_ids;
        Object.values(clothesObj).forEach(arr => {
          clothesIds = clothesIds.concat(arr);
        });
      }
    }

    // 如果是单件衣物
    if (outfit.clothes_ids && outfit.clothes_ids.length > 0) {
      clothesIds = clothesIds.concat(outfit.clothes_ids);
    }

    // 标记所有衣物为脏
    for (const clothId of [...new Set(clothesIds)]) {
      await clothesDao.update(clothId, { is_dirty: true });
    }

    return true;
  },
};
