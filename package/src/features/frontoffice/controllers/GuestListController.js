import { useState, useEffect, useCallback, useMemo } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useGlobal } from "../../../../context/context";
import { getAllCheckIns, getAllRooms, checkOutCheckIn, updateRoomStatus } from "../../../../lib/dbQueries";
import { ROOM_STATUS, ROOM_STATUS_TAGS, getRoomStatusColor } from "../../../constants/roomStatus";

const parseDbDate = (rawDate) => {
    if (!rawDate) return null;
    const date = new Date(rawDate);
    return Number.isNaN(date.getTime()) ? null : date;
};

const toDateKey = (rawDate) => {
    const date = parseDbDate(rawDate);
    if (!date) return null;
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

const isCheckOutSoon = (rawDate) => {
    const checkOutDate = parseDbDate(rawDate);
    if (!checkOutDate) return false;
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    return checkOutDate <= tomorrow;
};

const formatDisplayDate = (rawDate) => {
    const date = parseDbDate(rawDate);
    if (!date) return "N/A";
    return date.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
};

const mapCheckInToGuest = (row, roomMap) => {
    const roomNumber = String(row.room_number ?? "N/A");
    const room = roomMap.get(roomNumber);
    const roomStatus = room?.status ?? row.room_status ?? "N/A";
    const roomType = room?.type ?? row.type ?? "";

    return {
        id: `checkin-${row.local_id ?? row.id ?? row.guest_name}-${roomNumber}`,
        checkInId: row.local_id ?? row.id ?? null,
        checkInStatus: row.status ?? "checked_in",
        name: row.guest_name ?? "Unknown Guest",
        room: roomNumber + (roomType ? ` – ${roomType}` : ""),
        roomNumber,
        roomType,
        tag: ROOM_STATUS_TAGS[roomStatus] ?? { label: roomStatus, color: room?.color ?? row.room_color ?? "#9AA1B3" },
        checkInDate: row.check_in_date ?? null,
        checkInDateDisplay: formatDisplayDate(row.check_in_date),
        checkOutDate: row.check_out_date ?? null,
        checkOutDateDisplay: formatDisplayDate(row.check_out_date),
        roomPayload: {
            number: roomNumber,
            type: roomType || "N/A",
            status: roomStatus,
            color: room?.color ?? row.room_color ?? "#9AA1B3",
            reason: room?.reason ?? null,
            expectedReturn: room?.expected_return ?? null,
            assignedTo: room?.assigned_to ?? "",
            roomNotes: room?.room_notes ?? "",
            notifyMaintenance: Boolean(room?.notify_maintenance),
            lastInspectedAt: room?.last_inspected_at ?? null,
            lastEditedAt: room?.last_edited_at ?? room?.updated_at ?? null,
        },
    };
};

const mapRoomItem = (room, allGuests) => {
    const roomNumber = String(room.number);
    const currentGuest = allGuests.find(
        (g) => g.roomNumber === roomNumber && g.checkInStatus === "checked_in"
    ) ?? null;

    return {
        id: `room-${roomNumber}`,
        roomNumber,
        roomType: room.type ?? "",
        status: room.status,
        color: room.color ?? ROOM_STATUS_TAGS[room.status]?.color ?? "#9AA1B3",
        assignedTo: room.assigned_to ?? "",
        currentGuest,
        roomPayload: {
            number: roomNumber,
            type: room.type || "N/A",
            status: room.status,
            color: room.color ?? "#9AA1B3",
            reason: room.reason ?? null,
            expectedReturn: room.expected_return ?? null,
            assignedTo: room.assigned_to ?? "",
            roomNotes: room.room_notes ?? "",
            notifyMaintenance: Boolean(room.notify_maintenance),
            lastInspectedAt: room.last_inspected_at ?? null,
            lastEditedAt: room.last_edited_at ?? room.updated_at ?? null,
        },
    };
};

export const useGuestListController = (type) => {
    const { isDbReady } = useGlobal();
    const [allGuests, setAllGuests] = useState([]);
    const [allRooms, setAllRooms] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [checkingOutGuestId, setCheckingOutGuestId] = useState(null);

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [checkInRows, roomRows] = await Promise.all([getAllCheckIns(), getAllRooms()]);
            const roomMap = new Map(roomRows.map((row) => [String(row.number), row]));
            setAllRooms(roomRows);
            setAllGuests(checkInRows.map((row) => mapCheckInToGuest(row, roomMap)));
        } catch (err) {
            console.error("[GuestListController] loadData error:", err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (isDbReady) loadData();
    }, [isDbReady, loadData]);

    useFocusEffect(
        useCallback(() => {
            if (isDbReady) loadData();
        }, [isDbReady, loadData])
    );

    const items = useMemo(() => {
        switch (type) {
            case "ActiveGuests":
                return allGuests.filter((g) => g.checkInStatus === "checked_in");
            case "DueCheckOut":
                return allGuests.filter(
                    (g) => g.checkInStatus === "checked_in" && isCheckOutSoon(g.checkOutDate)
                );
            case "OccupiedRooms":
                return allRooms
                    .filter((r) => r.status === ROOM_STATUS.OCCUPIED)
                    .map((room) => mapRoomItem(room, allGuests));
            case "VacantRooms":
                return allRooms
                    .filter((r) => r.status === ROOM_STATUS.VACANT)
                    .map((room) => mapRoomItem(room, allGuests));
            default:
                return [];
        }
    }, [type, allGuests, allRooms]);

    const handleGuestCheckOut = useCallback(async (guest) => {
        if (!guest?.checkInId) return false;
        try {
            setCheckingOutGuestId(guest.id);
            await Promise.all([
                checkOutCheckIn(guest.checkInId),
                updateRoomStatus(
                    guest.roomNumber,
                    ROOM_STATUS.VACANT,
                    getRoomStatusColor(ROOM_STATUS.VACANT),
                    null,
                    null
                ),
            ]);
            await loadData();
            return true;
        } catch (error) {
            console.error("[GuestListController] handleGuestCheckOut error:", error);
            return false;
        } finally {
            setCheckingOutGuestId(null);
        }
    }, [loadData]);

    return {
        items,
        isLoading,
        checkingOutGuestId,
        handleGuestCheckOut,
        refresh: loadData,
    };
};
