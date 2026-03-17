// context/context.js
import React, { createContext, useContext, useState, useEffect } from "react";
import { clearSession, getSession } from "../services/storageService";
import { createTable, db, dropTable } from '../lib/dbCreator';
import { insertNewHouseholds, logTableColumns } from '../lib/dbHelper';
import { seedDatabase } from '../lib/dbSeed';
import { IS_DEMO_MODE } from "../src/composition/authSession";
import { create } from "react-test-renderer";
;

const GlobalContext = createContext();

const DEFAULT_HOUSEKEEPERS = [
  "Julia O.",
  "Maria S.",
  "Kris T.",
  "Ana P.",
  "Leo R.",
  "Carla M.",
];

export const ContextProvider = ({ children }) => {
  const [auth, setAuth] = useState(undefined); // undefined until restoreSession completes
  const [loading, setLoading] = useState(true);
  const [isDbReady, setIsDbReady] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [modalInfo, setModalInfo] = useState({
    show: false,
    title: "",
    message: "",
    autoNavigate: false,
  });

  // --- Bootstrap (init DB + restore session) ---
  useEffect(() => {
    const bootstrapAsync = async () => {
      try {
        await Promise.all([initDatabase(), restoreSession()]);
      } catch (e) {
        console.error("Bootstrap failed:", e);
        setModalInfo({
          show: true,
          title: "Startup Error",
          message: "The app failed to initialize properly.",
        });
      } finally {
        setLoading(false);
      }
    };
    bootstrapAsync();
  }, []);

  const ensureTableColumns = async (tableName, columns = []) => {
    const existingColumns = await new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          `PRAGMA table_info(${tableName})`,
          [],
          (_, results) => {
            const names = [];
            for (let i = 0; i < results.rows.length; i++) {
              names.push(results.rows.item(i).name);
            }
            resolve(names);
          },
          (_, error) => {
            reject(error);
            return true;
          }
        );
      });
    });

    const missingColumns = columns.filter((column) => !existingColumns.includes(column.name));

    for (const column of missingColumns) {
      await new Promise((resolve, reject) => {
        db.transaction(tx => {
          tx.executeSql(
            `ALTER TABLE ${tableName} ADD COLUMN ${column.name} ${column.definition}`,
            [],
            () => resolve(),
            (_, error) => {
              reject(error);
              return true;
            }
          );
        });
      });
    }
  };

  const seedHousekeepersIfEmpty = async () => {
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          `SELECT COUNT(*) AS cnt FROM tbl_housekeepers`,
          [],
          (_, results) => {
            const count = results.rows.item(0)?.cnt ?? 0;
            if (count > 0) {
              resolve();
              return;
            }

            DEFAULT_HOUSEKEEPERS.forEach((name) => {
              tx.executeSql(
                `INSERT INTO tbl_housekeepers (name, is_active, sync_status) VALUES (?, 1, 'seeded')`,
                [name]
              );
            });

            resolve();
          },
          (_, error) => {
            reject(error);
            return true;
          }
        );
      });
    });
  };

  // --- Initialize SQLite ---
  const initDatabase = async () => {
    try {
      // DROP TABLE
      // dropTable('tbl_check_ins');
      // dropTable('tbl_rooms');
      // dropTable('tbl_chats');
      // dropTable('tbl_messages');

      // CREATE TABLE

      await createTable(
        'tbl_check_ins',
        `
        local_id INTEGER PRIMARY KEY AUTOINCREMENT,
        server_id TEXT,
        guest_name TEXT NOT NULL,
        room_number TEXT NOT NULL,
        check_in_date TEXT NOT NULL,
        check_out_date TEXT,
        status TEXT NOT NULL DEFAULT 'checked_in',
        notes TEXT,
        sync_status TEXT NOT NULL DEFAULT 'pending',
        sync_error TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        `
      );

      await createTable(
        'tbl_rooms',
        `
        local_id INTEGER PRIMARY KEY AUTOINCREMENT,
        server_id TEXT,
        number TEXT NOT NULL UNIQUE,
        type TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'Vacant',
        color TEXT,
        reason TEXT,
        expected_return TEXT,
        assigned_to TEXT,
        room_notes TEXT,
        notify_maintenance INTEGER NOT NULL DEFAULT 0,
        last_inspected_at TEXT,
        last_edited_at TEXT,
        sync_status TEXT NOT NULL DEFAULT 'pending',
        sync_error TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        `
      );

      await createTable(
        'tbl_room_history',
        `
        local_id INTEGER PRIMARY KEY AUTOINCREMENT,
        room_number TEXT NOT NULL,
        action_type TEXT NOT NULL,
        previous_data TEXT,
        new_data TEXT,
        changed_fields TEXT,
        changed_at TEXT NOT NULL DEFAULT (datetime('now')),
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
        `
      );

      await createTable(
        'tbl_room_attention',
        `
        local_id INTEGER PRIMARY KEY AUTOINCREMENT,
        room_number TEXT NOT NULL,
        message TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'Pending',
        updated_by TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        `
      );

      await createTable(
        'tbl_room_notes',
        `
        local_id INTEGER PRIMARY KEY AUTOINCREMENT,
        room_number TEXT NOT NULL,
        message TEXT NOT NULL,
        content TEXT,
        attention INTEGER NOT NULL DEFAULT 0,
        picture TEXT,
        status TEXT NOT NULL DEFAULT 'Pending',
        remarks TEXT,
        updated_by TEXT,
        created_by TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        `
      );

      await ensureTableColumns('tbl_rooms', [
        { name: 'assigned_to', definition: 'TEXT' },
        { name: 'room_notes', definition: 'TEXT' },
        { name: 'notify_maintenance', definition: 'INTEGER NOT NULL DEFAULT 0' },
        { name: 'last_inspected_at', definition: 'TEXT' },
      ]);

      await ensureTableColumns('tbl_room_notes', [
        { name: 'content', definition: 'TEXT' },
        { name: 'attention', definition: 'INTEGER NOT NULL DEFAULT 0' },
        { name: 'picture', definition: 'TEXT' },
        { name: 'status', definition: "TEXT NOT NULL DEFAULT 'Pending'" },
        { name: 'remarks', definition: 'TEXT' },
        { name: 'updated_by', definition: 'TEXT' },
        { name: 'created_by', definition: 'TEXT' },
        { name: 'updated_at', definition: "TEXT NOT NULL DEFAULT (datetime('now'))" },
      ]);

      await createTable(
        'tbl_housekeepers',
        `
        local_id INTEGER PRIMARY KEY AUTOINCREMENT,
        server_id TEXT,
        name TEXT NOT NULL,
        is_active INTEGER NOT NULL DEFAULT 1,
        sync_status TEXT NOT NULL DEFAULT 'pending',
        sync_error TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        `
      );

      await ensureTableColumns('tbl_housekeepers', [
        { name: 'is_active', definition: 'INTEGER NOT NULL DEFAULT 1' },
      ]);

      await seedHousekeepersIfEmpty();

      await createTable(
        'tbl_chats',
        `
        local_id INTEGER PRIMARY KEY AUTOINCREMENT,
        server_id TEXT,
        name TEXT NOT NULL,
        role TEXT,
        avatar TEXT,
        last_message TEXT,
        last_message_at TEXT,
        unread_count INTEGER NOT NULL DEFAULT 0,
        sync_status TEXT NOT NULL DEFAULT 'pending',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        `
      );

      await createTable(
        'tbl_messages',
        `
        local_id INTEGER PRIMARY KEY AUTOINCREMENT,
        server_id TEXT,
        chat_id INTEGER NOT NULL,
        sender TEXT NOT NULL,
        body TEXT NOT NULL,
        is_mine INTEGER NOT NULL DEFAULT 0,
        sent_at TEXT NOT NULL DEFAULT (datetime('now')),
        sync_status TEXT NOT NULL DEFAULT 'pending',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (chat_id) REFERENCES tbl_chats(local_id)
        `
      );

      // LOG table columns
      logTableColumns('tbl_check_ins');
      logTableColumns('tbl_rooms');
      logTableColumns('tbl_room_history');
      logTableColumns('tbl_housekeepers');
      logTableColumns('tbl_chats');
      logTableColumns('tbl_messages');
      logTableColumns('tbl_room_notes');

      // Seed sample data (runs only when tables are empty)
      // await seedDatabase();

      setIsDbReady(true);
      console.log("Database initialized.");
    } catch (error) {
      console.error("DB Init Error:", error);
    }
  };

  // --- Restore Session ---
  const restoreSession = async () => {
    try {
      const session = await getSession();
      console.log("Session restored:", session);
      const hasDemoToken =
        typeof session?.access_token === "string" &&
        session.access_token.startsWith("demo_access_");

      if (!IS_DEMO_MODE && hasDemoToken) {
        await clearSession();
        setAuth(null);
        return;
      }

      if (session?.user) {
        setAuth(session.user);
      } else {
        setAuth(null);
      }
    } catch (error) {
      console.error("Session Restore Error:", error);
      setAuth(null);
    }
  };

  return (
    <GlobalContext.Provider value={{
      auth,
      setAuth,
      loading,
      isDbReady,
      currentPage,
      setCurrentPage,
      modalInfo,
      setModalInfo,
      setLoading,
    }}>
      {children}
    </GlobalContext.Provider>
  );
};

export const useGlobal = () => useContext(GlobalContext);
