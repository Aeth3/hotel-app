import { db, createTable } from "./dbCreator";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const run = (query, params = []) =>
    new Promise((resolve, reject) =>
        db.transaction((tx) =>
            tx.executeSql(
                query,
                params,
                (_, result) => resolve(result),
                (_, error) => { reject(error); return true; }
            )
        )
    );

const countRows = async (tableName) => {
    const result = await run(`SELECT COUNT(*) as cnt FROM ${tableName}`);
    return result.rows.item(0).cnt;
};

// ─── Rooms seed ───────────────────────────────────────────────────────────────

const ROOMS_SEED = [
    { number: "101", type: "King", status: "Occupied", color: "#3B3E9F", last_edited_at: "2026-03-11T08:30:00Z" },
    { number: "102", type: "Twin", status: "Cleaning", color: "#2EAE7E", last_edited_at: "2026-03-11T09:05:00Z" },
    { number: "103", type: "Queen", status: "Vacant", color: "#8ADCC1", last_edited_at: "2026-03-10T16:20:00Z" },
    { number: "104", type: "Suite", status: "Out of Order", color: "#F39B3D", last_edited_at: "2026-03-09T12:15:00Z" },
    { number: "105", type: "Deluxe King", status: "Occupied", color: "#3B3E9F", last_edited_at: "2026-03-11T10:10:00Z" },
    { number: "106", type: "Twin", status: "Vacant", color: "#8ADCC1", last_edited_at: "2026-03-10T11:40:00Z" },
    { number: "107", type: "Junior Suite", status: "Cleaning", color: "#2EAE7E", last_edited_at: "2026-03-11T07:55:00Z" },
    { number: "108", type: "Queen", status: "Occupied", color: "#3B3E9F", last_edited_at: "2026-03-08T18:05:00Z" },
    { number: "109", type: "Accessible King", status: "Vacant", color: "#8ADCC1", last_edited_at: "2026-03-11T09:40:00Z" },
    { number: "110", type: "Presidential Suite", status: "Out of Order", color: "#F39B3D", last_edited_at: "2026-03-07T14:25:00Z" },
    { number: "111", type: "King", status: "Out of Service", color: "#C0392B", last_edited_at: "2026-03-10T08:00:00Z" },
    { number: "112", type: "Twin", status: "Out of Service", color: "#C0392B", last_edited_at: "2026-03-09T15:30:00Z" },
    { number: "113", type: "Queen", status: "Out of Service", color: "#C0392B", last_edited_at: "2026-03-08T11:45:00Z" },
];

const seedRooms = async () => {
    const count = await countRows("tbl_rooms");
    if (count > 0) {
        console.log("[dbSeed] tbl_rooms already seeded, skipping.");
        return;
    }
    for (const room of ROOMS_SEED) {
        await run(
            `INSERT OR IGNORE INTO tbl_rooms
             (number, type, status, color, last_edited_at, sync_status)
             VALUES (?, ?, ?, ?, ?, 'seeded')`,
            [room.number, room.type, room.status, room.color, room.last_edited_at]
        );
    }
    console.log(`[dbSeed] tbl_rooms seeded with ${ROOMS_SEED.length} rows.`);
};

// ─── Check-ins seed ───────────────────────────────────────────────────────────
// Derived from the Front Office guest list

const CHECK_INS_SEED = [
    { guest_name: "Catherine Myers", room_number: "203", check_in_date: "2026-03-10", check_out_date: "2026-03-12", status: "checked_in", notes: "Departs Tomorrow" },
    { guest_name: "James Lee", room_number: "214", check_in_date: "2026-03-09", check_out_date: null, status: "checked_in", notes: "Inspected" },
    { guest_name: "Amy Wright", room_number: "405", check_in_date: "2026-03-08", check_out_date: null, status: "checked_in", notes: "Balance Due" },
    { guest_name: "Lisa Chen", room_number: "102", check_in_date: "2026-03-10", check_out_date: "2026-03-11", status: "checked_in", notes: "Late Check-Out" },
];

const seedCheckIns = async () => {
    const count = await countRows("tbl_check_ins");
    if (count > 0) {
        console.log("[dbSeed] tbl_check_ins already seeded, skipping.");
        return;
    }
    for (const ci of CHECK_INS_SEED) {
        await run(
            `INSERT INTO tbl_check_ins
             (guest_name, room_number, check_in_date, check_out_date, status, notes, sync_status)
             VALUES (?, ?, ?, ?, ?, ?, 'seeded')`,
            [ci.guest_name, ci.room_number, ci.check_in_date, ci.check_out_date ?? null, ci.status, ci.notes ?? null]
        );
    }
    console.log(`[dbSeed] tbl_check_ins seeded with ${CHECK_INS_SEED.length} rows.`);
};

// ─── Chats + Messages seed ───────────────────────────────────────────────────

const CHATS_SEED = [
    {
        name: "Catherine Myers", role: "Guest", avatar: "👩‍🦱",
        unread_count: 2, last_message_at: "2026-03-11T10:58:00Z",
        messages: [
            { sender: "Catherine Myers", body: "Hi, I just checked in to room 203.", is_mine: 0, sent_at: "2026-03-11T10:50:00Z" },
            { sender: "Front Desk", body: "Welcome, Ms. Myers! Let us know if you need anything.", is_mine: 1, sent_at: "2026-03-11T10:52:00Z" },
            { sender: "Catherine Myers", body: "Could you please send extra towels to room 203?", is_mine: 0, sent_at: "2026-03-11T10:58:00Z" },
        ],
    },
    {
        name: "James Lee", role: "Guest", avatar: "👨‍💼",
        unread_count: 1, last_message_at: "2026-03-11T10:45:00Z",
        messages: [
            { sender: "James Lee", body: "Hello! What time is checkout tomorrow?", is_mine: 0, sent_at: "2026-03-11T10:45:00Z" },
        ],
    },
    {
        name: "Amy Wright", role: "Guest", avatar: "👩‍🦰",
        unread_count: 0, last_message_at: "2026-03-11T09:30:00Z",
        messages: [
            { sender: "Amy Wright", body: "The WiFi was not working in my room.", is_mine: 0, sent_at: "2026-03-11T09:00:00Z" },
            { sender: "Front Desk", body: "We are sorry about that! Our team is on it.", is_mine: 1, sent_at: "2026-03-11T09:10:00Z" },
            { sender: "Amy Wright", body: "Thanks for fixing the WiFi!", is_mine: 0, sent_at: "2026-03-11T09:30:00Z" },
            { sender: "Front Desk", body: "Happy to help! Enjoy your stay.", is_mine: 1, sent_at: "2026-03-11T09:32:00Z" },
        ],
    },
    {
        name: "Lisa Chen", role: "Guest", avatar: "👨",
        unread_count: 0, last_message_at: "2026-03-11T07:20:00Z",
        messages: [
            { sender: "Lisa Chen", body: "Can I extend my stay by one more night?", is_mine: 0, sent_at: "2026-03-11T07:15:00Z" },
            { sender: "Front Desk", body: "Let me check availability for you.", is_mine: 1, sent_at: "2026-03-11T07:18:00Z" },
            { sender: "Front Desk", body: "Room 102 is available for one more night. Shall I extend?", is_mine: 1, sent_at: "2026-03-11T07:20:00Z" },
        ],
    },
    {
        name: "Front Desk", role: "Department", avatar: "🛎️",
        unread_count: 0, last_message_at: "2026-03-11T06:00:00Z",
        messages: [
            { sender: "Front Desk", body: "Good morning team! All rooms checked in for today.", is_mine: 1, sent_at: "2026-03-11T06:00:00Z" },
        ],
    },
];

const seedChats = async () => {
    const count = await countRows("tbl_chats");
    if (count > 0) {
        console.log("[dbSeed] tbl_chats already seeded, skipping.");
        return;
    }
    for (const chat of CHATS_SEED) {
        const lastMsg = chat.messages[chat.messages.length - 1];
        const chatResult = await run(
            `INSERT INTO tbl_chats (name, role, avatar, last_message, last_message_at, unread_count, sync_status)
             VALUES (?, ?, ?, ?, ?, ?, 'seeded')`,
            [chat.name, chat.role, chat.avatar, lastMsg.body, chat.last_message_at, chat.unread_count]
        );
        const chatId = chatResult.insertId;
        for (const msg of chat.messages) {
            await run(
                `INSERT INTO tbl_messages (chat_id, sender, body, is_mine, sent_at, sync_status)
                 VALUES (?, ?, ?, ?, ?, 'seeded')`,
                [chatId, msg.sender, msg.body, msg.is_mine ? 1 : 0, msg.sent_at]
            );
        }
    }
    console.log(`[dbSeed] tbl_chats seeded with ${CHATS_SEED.length} chats.`);
};

// ─── Entry point ──────────────────────────────────────────────────────────────

export const seedDatabase = async () => {
    try {
        await seedRooms();
        await seedCheckIns();
        await seedChats();
        console.log("[dbSeed] Seeding complete.");
    } catch (error) {
        console.error("[dbSeed] Seeding failed:", error);
    }
};
