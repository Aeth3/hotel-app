import { useState, useEffect, useCallback, useMemo } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useGlobal } from "../../../../context/context";
import { checkOutCheckIn, getAllCheckIns, getAllRooms, updateRoomStatus } from "../../../../lib/dbQueries";
import { ROOM_STATUS, ROOM_STATUS_TAGS, getRoomStatusColor } from "../../../constants/roomStatus";
import { getGuestNoteColor } from "../../../constants/guestNotes";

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

const formatActivityDate = (rawDate) => {
    const date = parseDbDate(rawDate);
    if (!date) return "N/A";

    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    const dateKey = toDateKey(date);
    if (dateKey === toDateKey(today)) return "Today";
    if (dateKey === toDateKey(yesterday)) return "Yesterday";

    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
    });
};

const isCheckOutSoon = (rawDate) => {
    const checkOutDate = parseDbDate(rawDate);
    if (!checkOutDate) return false;

    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);

    return checkOutDate <= tomorrow;
};

const mapCheckInToGuest = (row, roomMap) => {
    const roomNumber = String(row.room_number ?? "N/A");
    const room = roomMap.get(roomNumber);
    const roomStatus = room?.status ?? row.room_status ?? "N/A";
    const roomType = room?.type ?? row.type ?? "";
    const note = row.notes ?? "";

    return {
        id: `${row.local_id ?? row.id ?? row.guest_name}-${roomNumber}-${row.check_in_date ?? ""}`,
        checkInId: row.local_id ?? row.id ?? null,
        checkInStatus: row.status ?? "checked_in",
        name: row.guest_name ?? "Unknown Guest",
        room: roomNumber + (roomType ? ` - ${roomType}` : ""),
        roomNumber,
        tag: ROOM_STATUS_TAGS[roomStatus] ?? { label: roomStatus, color: room?.color ?? row.room_color ?? "#9AA1B3" },
        note,
        noteColor: getGuestNoteColor(note),
        checkInDate: row.check_in_date ?? null,
        checkOutDate: row.check_out_date ?? null,
        updatedAt: row.updated_at ?? null,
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

export const useFrontOfficeController = () => {
    const { isDbReady } = useGlobal();
    const [guests, setGuests] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedStatus, setSelectedStatus] = useState("All");
    const [selectedQuickFilter, setSelectedQuickFilter] = useState("In-House");
    const [isLoading, setIsLoading] = useState(false);
    const [checkingOutGuestId, setCheckingOutGuestId] = useState(null);

    const loadFrontOfficeData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [checkInRows, roomRows] = await Promise.all([getAllCheckIns(), getAllRooms()]);
            const roomMap = new Map(roomRows.map((row) => [String(row.number), row]));

            setRooms(roomRows);
            setGuests(checkInRows.map((row) => mapCheckInToGuest(row, roomMap)));
        } catch (err) {
            console.error("[FrontOfficeController] loadFrontOfficeData error:", err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (isDbReady) loadFrontOfficeData();
    }, [isDbReady, loadFrontOfficeData]);

    useFocusEffect(
        useCallback(() => {
            if (isDbReady) {
                loadFrontOfficeData();
            }
        }, [isDbReady, loadFrontOfficeData])
    );

    const statusOptions = useMemo(() => {
        const uniqueStatuses = [...new Set(guests.map((guest) => guest.tag?.label).filter(Boolean))];
        return ["All", ...uniqueStatuses];
    }, [guests]);

    const filteredGuests = useMemo(() => {
        const normalizedQuery = searchQuery.trim().toLowerCase();
        const today = toDateKey(new Date());

        return guests.filter((guest) => {
            if (guest.checkInId === null) return false;
            if (guest.checkInStatus !== "checked_in") return false;

            const isArrivalToday = toDateKey(guest.checkInDate) === today;
            const isDepartureToday = toDateKey(guest.checkOutDate) === today;
            const matchesQuickFilter = selectedQuickFilter === "In-House"
                || (selectedQuickFilter === "Arrivals" && isArrivalToday)
                || (selectedQuickFilter === "Departures" && isDepartureToday);

            if (!matchesQuickFilter) return false;

            const matchesSearch = !normalizedQuery
                || guest.name.toLowerCase().includes(normalizedQuery)
                || guest.room.toLowerCase().includes(normalizedQuery)
                || (guest.note || "").toLowerCase().includes(normalizedQuery);

            const matchesStatus = selectedStatus === "All" || guest.tag?.label === selectedStatus;

            return matchesSearch && matchesStatus;
        });
    }, [guests, searchQuery, selectedStatus, selectedQuickFilter]);

    const summary = useMemo(() => {
        const today = toDateKey(new Date());
        const activeGuests = guests.filter((guest) => guest.checkInStatus === "checked_in");
        const occupiedRooms = rooms.filter((room) => room.status === ROOM_STATUS.OCCUPIED).length;
        const vacantRooms = rooms.filter((room) => room.status === ROOM_STATUS.VACANT).length;
        const dueCheckOut = activeGuests.filter((guest) => isCheckOutSoon(guest.checkOutDate)).length;
        const arrivalsToday = activeGuests.filter((guest) => toDateKey(guest.checkInDate) === today).length;
        const departuresToday = activeGuests.filter((guest) => toDateKey(guest.checkOutDate) === today).length;

        return {
            activeGuests: activeGuests.length,
            occupiedRooms,
            vacantRooms,
            dueCheckOut,
            arrivalsToday,
            departuresToday,
        };
    }, [guests, rooms]);

    const recentActivity = useMemo(() => {
        const activity = guests.map((guest) => {
            const isCheckedOut = guest.checkInStatus === "checked_out";
            const action = isCheckedOut ? "Checked Out" : "Checked In";
            const activityDate = isCheckedOut
                ? (guest.checkOutDate || guest.updatedAt || guest.checkInDate)
                : (guest.checkInDate || guest.updatedAt);

            return {
                id: `${guest.id}-${action}`,
                action,
                guestName: guest.name,
                roomNumber: guest.roomNumber,
                date: activityDate,
                displayDate: formatActivityDate(activityDate),
            };
        });

        return activity
            .sort((left, right) => {
                const leftTime = parseDbDate(left.date)?.getTime() ?? 0;
                const rightTime = parseDbDate(right.date)?.getTime() ?? 0;
                return rightTime - leftTime;
            })
            .slice(0, 6);
    }, [guests]);

    const handleSearchChange = (value) => {
        setSearchQuery(value);
    };

    const handleStatusFilterChange = (value) => {
        setSelectedStatus(value);
    };

    const handleQuickFilterChange = (value) => {
        setSelectedQuickFilter(value);
    };

    const handleClearFilters = () => {
        setSearchQuery("");
        setSelectedStatus("All");
        setSelectedQuickFilter("In-House");
    };

    const handleGuestCheckOut = async (guest) => {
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
            await loadFrontOfficeData();
            return true;
        } catch (error) {
            console.error("[FrontOfficeController] handleGuestCheckOut error:", error);
            return false;
        } finally {
            setCheckingOutGuestId(null);
        }
    };

    return {
        guests: filteredGuests,
        summary,
        recentActivity,
        quickFilterOptions: ["Arrivals", "In-House", "Departures"],
        statusOptions,
        searchQuery,
        selectedStatus,
        selectedQuickFilter,
        isLoading,
        checkingOutGuestId,
        handleSearchChange,
        handleStatusFilterChange,
        handleQuickFilterChange,
        handleClearFilters,
        handleGuestCheckOut,
        refreshFrontOfficeData: loadFrontOfficeData,
    };
};
