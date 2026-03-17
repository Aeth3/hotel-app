import { db } from "./dbCreator";
import { logTableRows } from "./dbHelper";

const query = (sql, params = []) =>
    new Promise((resolve, reject) =>
        db.transaction((tx) =>
            tx.executeSql(
                sql,
                params,
                (_, result) => {
                    const rows = [];
                    for (let i = 0; i < result.rows.length; i++) {
                        rows.push(result.rows.item(i));
                    }
                    resolve(rows);
                },
                (_, error) => {
                    reject(error ?? new Error(`SQLite query failed: ${sql}`));
                    return true;
                }
            )
        )
    );

const extractTableName = (sql = "") => {
    const normalized = sql.trim().replace(/\s+/g, " ");
    const insertMatch = normalized.match(/insert\s+(?:or\s+replace\s+)?into\s+([^\s(]+)/i);
    if (insertMatch?.[1]) return insertMatch[1];
    const updateMatch = normalized.match(/update\s+([^\s]+)/i);
    if (updateMatch?.[1]) return updateMatch[1];
    const deleteMatch = normalized.match(/delete\s+from\s+([^\s]+)/i);
    if (deleteMatch?.[1]) return deleteMatch[1];
    return null;
};

const run = (sql, params = []) =>
    new Promise((resolve, reject) =>
        db.transaction((tx) =>
            tx.executeSql(
                sql,
                params,
                (_, result) => {
                    const tableName = extractTableName(sql);
                    const rowsAffected = result?.rowsAffected ?? 0;
                    if (tableName && rowsAffected > 0) {
                        logTableRows(tableName).catch((error) => {
                            console.error(`[DB] Failed to log ${tableName} rows:`, error);
                        });
                    }
                    resolve(result);
                },
                (_, error) => {
                    reject(error ?? new Error(`SQLite run failed: ${sql}`));
                    return true;
                }
            )
        )
    );

const TRACKED_ROOM_FIELDS = [
    "status",
    "color",
    "reason",
    "expected_return",
    "assigned_to",
    "room_notes",
    "notify_maintenance",
    "last_inspected_at",
];

const normalizeTrackedRoomValue = (key, value) => {
    if (value === undefined) return null;
    if (key === "notify_maintenance") return value ? 1 : 0;
    return value;
};

const getRoomByNumber = async (number) => {
    const rows = await query(`SELECT * FROM tbl_rooms WHERE number = ? LIMIT 1`, [number]);
    return rows[0] ?? null;
};

const buildChangedFields = (before, after) =>
    TRACKED_ROOM_FIELDS.filter((field) => normalizeTrackedRoomValue(field, before?.[field]) !== normalizeTrackedRoomValue(field, after?.[field]));

const pickTrackedFields = (row = {}) =>
    TRACKED_ROOM_FIELDS.reduce((acc, field) => {
        acc[field] = row[field] ?? null;
        return acc;
    }, {});

const insertRoomHistoryEntry = ({ roomNumber, actionType, previousData, newData, changedFields }) =>
    run(
        `INSERT INTO tbl_room_history
         (room_number, action_type, previous_data, new_data, changed_fields, changed_at)
         VALUES (?, ?, ?, ?, ?, datetime('now'))`,
        [
            roomNumber,
            actionType,
            JSON.stringify(previousData ?? {}),
            JSON.stringify(newData ?? {}),
            JSON.stringify(changedFields ?? []),
        ]
    );

const recordRoomHistory = async ({ number, actionType, beforeRow, afterPartial }) => {
    if (!beforeRow) return;

    const mergedAfter = { ...beforeRow, ...afterPartial };
    const changedFields = buildChangedFields(beforeRow, mergedAfter);

    if (changedFields.length === 0) return;

    const previousData = changedFields.reduce((acc, field) => {
        acc[field] = beforeRow[field] ?? null;
        return acc;
    }, {});

    const newData = changedFields.reduce((acc, field) => {
        acc[field] = mergedAfter[field] ?? null;
        return acc;
    }, {});

    await insertRoomHistoryEntry({
        roomNumber: number,
        actionType,
        previousData,
        newData,
        changedFields,
    });
};

// ─── Rooms ────────────────────────────────────────────────────────────────────

export const getAllRooms = () =>
    query(`SELECT * FROM tbl_rooms ORDER BY CAST(number AS INTEGER)`);

export const getRoomHistoryByNumber = (number) =>
    query(
        `SELECT *
         FROM tbl_room_history
         WHERE room_number = ?
         ORDER BY datetime(changed_at) DESC, local_id DESC`,
        [String(number)]
    );

export const getAllRoomHistory = () =>
    query(
        `SELECT *
         FROM tbl_room_history
         ORDER BY datetime(changed_at) DESC, local_id DESC`
    );

export const updateRoomStatus = (number, status, color, reason = null, expectedReturn = null) =>
    (async () => {
        const beforeRoom = await getRoomByNumber(number);
        const result = await run(
            `UPDATE tbl_rooms
             SET status = ?, color = ?, reason = ?, expected_return = ?,
                 last_edited_at = datetime('now'), updated_at = datetime('now'), sync_status = 'pending'
             WHERE number = ?`,
            [status, color, reason, expectedReturn, number]
        );

        if ((result?.rowsAffected ?? 0) > 0) {
            await recordRoomHistory({
                number,
                actionType: "status_update",
                beforeRow: beforeRoom,
                afterPartial: {
                    status,
                    color,
                    reason,
                    expected_return: expectedReturn,
                },
            });
        }

        return result;
    })();

export const createRoom = ({
    number,
    type,
    status = "Vacant",
    color = null,
    reason = null,
    expectedReturn = null,
    assignedTo = null,
    roomNotes = null,
    notifyMaintenance = false,
    lastInspectedAt = null,
}) =>
    (async () => {
        const result = await run(
            `INSERT INTO tbl_rooms
             (number, type, status, color, reason, expected_return, assigned_to, room_notes, notify_maintenance, last_inspected_at, last_edited_at, sync_status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), 'pending')`,
            [
                number,
                type,
                status,
                color,
                reason,
                expectedReturn,
                assignedTo,
                roomNotes,
                notifyMaintenance ? 1 : 0,
                lastInspectedAt,
            ]
        );

        const createdRoom = await getRoomByNumber(number);
        if (createdRoom) {
            await insertRoomHistoryEntry({
                roomNumber: number,
                actionType: "created",
                previousData: {},
                newData: pickTrackedFields(createdRoom),
                changedFields: TRACKED_ROOM_FIELDS,
            });
        }

        return result;
    })();

export const deleteRoomByNumber = (number) =>
    (async () => {
        const beforeRoom = await getRoomByNumber(number);
        const result = await run(`DELETE FROM tbl_rooms WHERE number = ?`, [number]);

        if ((result?.rowsAffected ?? 0) > 0 && beforeRoom) {
            await insertRoomHistoryEntry({
                roomNumber: number,
                actionType: "deleted",
                previousData: pickTrackedFields(beforeRoom),
                newData: {},
                changedFields: TRACKED_ROOM_FIELDS,
            });
        }

        return result;
    })();

export const updateRoomDetails = ({
    number,
    status,
    color,
    reason = null,
    expectedReturn = null,
    assignedTo = null,
    roomNotes = null,
    notifyMaintenance = false,
    lastInspectedAt = null,
}) =>
    (async () => {
        const beforeRoom = await getRoomByNumber(number);
        const result = await run(
            `UPDATE tbl_rooms
             SET status = ?,
                 color = ?,
                 reason = ?,
                 expected_return = ?,
                 assigned_to = ?,
                 room_notes = ?,
                 notify_maintenance = ?,
                 last_inspected_at = ?,
                 last_edited_at = datetime('now'),
                 updated_at = datetime('now'),
                 sync_status = 'pending'
             WHERE number = ?`,
            [
                status,
                color,
                reason,
                expectedReturn,
                assignedTo,
                roomNotes,
                notifyMaintenance ? 1 : 0,
                lastInspectedAt,
                number,
            ]
        );

        if ((result?.rowsAffected ?? 0) > 0) {
            await recordRoomHistory({
                number,
                actionType: "details_update",
                beforeRow: beforeRoom,
                afterPartial: {
                    status,
                    color,
                    reason,
                    expected_return: expectedReturn,
                    assigned_to: assignedTo,
                    room_notes: roomNotes,
                    notify_maintenance: notifyMaintenance ? 1 : 0,
                    last_inspected_at: lastInspectedAt,
                },
            });
        }

        return result;
    })();

// ─── Housekeepers ────────────────────────────────────────────────────────────

export const getAllHousekeepers = () =>
    query(
        `SELECT * FROM tbl_housekeepers WHERE is_active = 1 ORDER BY name COLLATE NOCASE ASC`
    );

export const getAllHousekeepersForManage = () =>
    query(
        `SELECT *
         FROM tbl_housekeepers
         ORDER BY is_active DESC, name COLLATE NOCASE ASC`
    );

export const insertHousekeeper = (name) =>
    run(
        `INSERT INTO tbl_housekeepers (name, is_active, sync_status)
         VALUES (?, 1, 'pending')`,
        [name]
    );

export const setHousekeeperActive = (localId, isActive) =>
    run(
        `UPDATE tbl_housekeepers
         SET is_active = ?,
             updated_at = datetime('now'),
             sync_status = 'pending'
         WHERE local_id = ?`,
        [isActive ? 1 : 0, localId]
    );

// ─── Check-ins ────────────────────────────────────────────────────────────────

export const getAllCheckIns = () =>
    query(
        `SELECT ci.*, r.status AS room_status, r.color AS room_color
         FROM tbl_check_ins ci
         LEFT JOIN tbl_rooms r ON r.number = ci.room_number
         ORDER BY ci.check_in_date DESC`
    );

export const insertCheckIn = (data) =>
    run(
        `INSERT INTO tbl_check_ins
         (guest_name, room_number, check_in_date, check_out_date, status, notes, sync_status)
         VALUES (?, ?, ?, ?, 'checked_in', ?, 'pending')`,
        [data.guestName, data.roomNumber, data.checkInDate, data.checkOutDate ?? null, data.notes ?? null]
    );

export const checkOutCheckIn = (checkInId) =>
    run(
        `UPDATE tbl_check_ins
         SET status = 'checked_out',
             check_out_date = date('now'),
             updated_at = datetime('now'),
             sync_status = 'pending'
         WHERE local_id = ?`,
        [checkInId]
    );

// ─── Chats ────────────────────────────────────────────────────────────────────

export const getAllChats = () =>
    query(
        `SELECT * FROM tbl_chats ORDER BY last_message_at DESC`
    );

export const getMessagesByChatId = (chatId) =>
    query(
        `SELECT * FROM tbl_messages WHERE chat_id = ? ORDER BY sent_at ASC`,
        [chatId]
    );

export const createChat = ({ name, role = "Guest", avatar = "💬", lastMessage = "", unreadCount = 0 }) =>
    run(
        `INSERT INTO tbl_chats (name, role, avatar, last_message, last_message_at, unread_count, sync_status)
         VALUES (?, ?, ?, ?, datetime('now'), ?, 'pending')`,
        [name, role, avatar, lastMessage, unreadCount]
    );

export const markChatAsRead = (chatId) =>
    run(
        `UPDATE tbl_chats
         SET unread_count = 0,
             updated_at = datetime('now')
         WHERE local_id = ?`,
        [chatId]
    );

export const insertMessage = (chatId, sender, body, isMine = 0) =>
    run(
        `INSERT INTO tbl_messages (chat_id, sender, body, is_mine, sent_at, sync_status)
         VALUES (?, ?, ?, ?, datetime('now'), 'pending')`,
        [chatId, sender, body, isMine ? 1 : 0]
    );

export const updateChatLastMessage = (chatId, body, unreadCount) =>
    run(
        `UPDATE tbl_chats
         SET last_message = ?, last_message_at = datetime('now'), unread_count = ?, updated_at = datetime('now')
         WHERE local_id = ?`,
        [body, unreadCount, chatId]
    );

// Room Attention/Alerts
export const insertRoomAttention = (roomNumber, message, updatedBy = "HK Staff") =>
    run(
        `INSERT INTO tbl_room_attention (room_number, message, status, updated_by, updated_at)
         VALUES (?, ?, 'Pending', ?, datetime('now'))`,
        [roomNumber, message, updatedBy]
    );

export const getRoomAttention = (roomNumber) =>
    query(
        `SELECT * FROM tbl_room_attention WHERE room_number = ? ORDER BY created_at DESC`,
        [roomNumber]
    );

export const updateAttentionStatus = (attentionId, status) =>
    run(
        `UPDATE tbl_room_attention SET status = ?, updated_at = datetime('now') WHERE local_id = ?`,
        [status, attentionId]
    );

export const deleteRoomAttention = (attentionId) =>
    run(
        `DELETE FROM tbl_room_attention WHERE local_id = ?`,
        [attentionId]
    );

// Room Notes
export const insertRoomNote = async (roomNumber, message, attention = 0, content = null, picture = null, status = "Pending", remarks = null, createdBy = "HK Staff", updatedBy = "HK Staff") => {
    const attentionText = typeof attention === "string" ? attention.trim() : "";
    const numericAttention = typeof attention === "number" ? attention : Number(attentionText);
    const hasNumericAttention = !Number.isNaN(numericAttention);
    const hasNamedAttention = Boolean(attentionText) && attentionText.toLowerCase() !== "none" && Number.isNaN(Number(attentionText));
    const attentionValue = hasNumericAttention ? numericAttention : (hasNamedAttention ? 1 : 0);
    const attentionContent = content ?? (
        hasNamedAttention
            ? attentionText
            : (attentionValue > 0 ? String(attentionValue) : null)
    );

    const tableInfo = await query(`PRAGMA table_info(tbl_room_notes)`);
    const availableColumns = new Set(tableInfo.map((row) => row.name));

    const pickFirstAvailableColumn = (candidates = []) =>
        candidates.find((name) => availableColumns.has(name)) ?? null;

    const roomNumberColumn = pickFirstAvailableColumn([
        "room_number",
        "room_no",
        "room",
        "roomNumber",
    ]);

    const messageColumn = pickFirstAvailableColumn([
        "message",
        "note",
        "notes",
        "note_message",
        "body",
        "description",
        "content",
    ]);

    const contentColumn = pickFirstAvailableColumn(["content", "note_content", "details"]);
    const attentionColumn = pickFirstAvailableColumn(["attention", "is_attention", "attention_flag"]);
    const pictureColumn = pickFirstAvailableColumn(["picture", "photo", "image", "attachment"]);
    const statusColumn = pickFirstAvailableColumn(["status", "note_status"]);
    const remarksColumn = pickFirstAvailableColumn(["remarks", "note_remarks", "status_remarks"]);
    const createdByColumn = pickFirstAvailableColumn(["created_by", "createdBy"]);
    const updatedByColumn = pickFirstAvailableColumn(["updated_by", "updatedBy"]);
    const updatedAtColumn = pickFirstAvailableColumn(["updated_at", "updatedAt"]);

    const columns = [];
    const placeholders = [];
    const params = [];

    const addParamColumn = (columnName, value) => {
        if (!availableColumns.has(columnName)) return;
        columns.push(columnName);
        placeholders.push("?");
        params.push(value);
    };

    if (roomNumberColumn) addParamColumn(roomNumberColumn, roomNumber);
    if (messageColumn) addParamColumn(messageColumn, message);

    if (contentColumn && contentColumn !== messageColumn) {
        addParamColumn(contentColumn, attentionContent);
    }

    if (attentionColumn) addParamColumn(attentionColumn, attentionValue);
    if (pictureColumn) addParamColumn(pictureColumn, picture);
    if (statusColumn) addParamColumn(statusColumn, status);
    if (remarksColumn && remarks !== null) addParamColumn(remarksColumn, remarks);
    if (createdByColumn) addParamColumn(createdByColumn, createdBy);
    if (updatedByColumn) addParamColumn(updatedByColumn, updatedBy);

    if (updatedAtColumn) {
        columns.push(updatedAtColumn);
        placeholders.push("datetime('now')");
    }

    if (columns.length < 2 || !roomNumberColumn || !messageColumn) {
        throw new Error(
            `tbl_room_notes schema missing room/message columns. Found: ${Array.from(availableColumns).join(", ")}`
        );
    }

    return run(
        `INSERT INTO tbl_room_notes (${columns.join(", ")}) VALUES (${placeholders.join(", ")})`,
        params
    );
};

export const updateRoomNote = async (
    noteId,
    { message, attention, content, picture, status, remarks, updatedBy = "HK Staff" } = {}
) => {
    if (!noteId) return null;

    const tableInfo = await query(`PRAGMA table_info(tbl_room_notes)`);
    const availableColumns = new Set(tableInfo.map((row) => row.name));

    const pickFirstAvailableColumn = (candidates = []) =>
        candidates.find((name) => availableColumns.has(name)) ?? null;

    const messageColumn = pickFirstAvailableColumn([
        "message",
        "note",
        "notes",
        "note_message",
        "body",
        "description",
        "content",
    ]);

    const contentColumn = pickFirstAvailableColumn(["content", "note_content", "details"]);
    const attentionColumn = pickFirstAvailableColumn(["attention", "is_attention", "attention_flag"]);
    const pictureColumn = pickFirstAvailableColumn(["picture", "photo", "image", "attachment"]);
    const statusColumn = pickFirstAvailableColumn(["status", "note_status"]);
    const remarksColumn = pickFirstAvailableColumn(["remarks", "note_remarks", "status_remarks"]);
    const updatedByColumn = pickFirstAvailableColumn(["updated_by", "updatedBy"]);
    const updatedAtColumn = pickFirstAvailableColumn(["updated_at", "updatedAt"]);

    const setClauses = [];
    const params = [];

    const addSet = (columnName, value) => {
        if (!availableColumns.has(columnName)) return;
        setClauses.push(`${columnName} = ?`);
        params.push(value);
    };

    if (message !== undefined && messageColumn) addSet(messageColumn, message);
    if (content !== undefined && contentColumn && contentColumn !== messageColumn) {
        addSet(contentColumn, content);
    }
    if (attention !== undefined && attentionColumn) {
        const attentionText = typeof attention === "string" ? attention.trim() : "";
        const numericAttention = typeof attention === "number" ? attention : Number(attentionText);
        const hasNumericAttention = !Number.isNaN(numericAttention);
        const hasNamedAttention = Boolean(attentionText) && attentionText.toLowerCase() !== "none" && Number.isNaN(Number(attentionText));
        const attentionValue = hasNumericAttention ? numericAttention : (hasNamedAttention ? 1 : 0);
        addSet(attentionColumn, attentionValue);
    }
    if (picture !== undefined && pictureColumn) addSet(pictureColumn, picture);
    if (status !== undefined && statusColumn) addSet(statusColumn, status);
    if (remarks !== undefined && remarksColumn) addSet(remarksColumn, remarks);
    if (updatedByColumn) addSet(updatedByColumn, updatedBy);

    if (updatedAtColumn && availableColumns.has(updatedAtColumn)) {
        setClauses.push(`${updatedAtColumn} = datetime('now')`);
    }

    if (setClauses.length === 0 || !messageColumn) {
        throw new Error(
            `tbl_room_notes schema missing message column. Found: ${Array.from(availableColumns).join(", ")}`
        );
    }

    params.push(noteId);

    return run(
        `UPDATE tbl_room_notes SET ${setClauses.join(", ")} WHERE local_id = ?`,
        params
    );
};

export const getRoomNotes = (roomNumber) =>
    query(
        `SELECT * FROM tbl_room_notes WHERE room_number = ? ORDER BY created_at DESC`,
        [roomNumber]
    );

export const updateNoteStatus = (noteId, status) =>
    run(
        `UPDATE tbl_room_notes SET status = ?, updated_at = datetime('now') WHERE local_id = ?`,
        [status, noteId]
    );

export const deleteRoomNote = (noteId) =>
    run(
        `DELETE FROM tbl_room_notes WHERE local_id = ?`,
        [noteId]
    );
