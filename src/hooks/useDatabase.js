/**
 * 数据库初始化 Hook
 */

import { useState, useEffect } from 'react';
import { initDatabase } from '../database';

export const useDatabase = () => {
  const [dbInitialized, setDbInitialized] = useState(false);
  const [dbError, setDbError] = useState(null);

  useEffect(() => {
    const setupDatabase = async () => {
      try {
        await initDatabase();
        setDbInitialized(true);
      } catch (error) {
        console.error('Failed to initialize database:', error);
        setDbError(error);
      }
    };

    setupDatabase();
  }, []);

  return { dbInitialized, dbError };
};
