import { useMemo, useState, useEffect, useCallback } from "react";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useGlobal } from "../../../../context/context";
import { createRoom, deleteRoomByNumber, getAllRooms } from "../../../../lib/dbQueries";
import { ShowSnackbarError, ShowSnackbarSuccess } from "../../../../lib/helpers";
import { ROOM_STATUS, getRoomStatusColor } from "../../../constants/roomStatus";

const defaultMetrics = [
    { label: "Total Rooms", value: "0", delta: "No data", icon: "grid" },
    { label: "Occupied", value: "0", delta: "No data", icon: "bed" },
    { label: "Cleaning in Progress", value: "0", delta: "No data", icon: "clean" },
    { label: "Out of Service", value: "0", delta: "No data", icon: "alert" },
];

const defaultRooms = [
    { number: "---", type: "N/A", status: "N/A", color: "#CCCCCC" },
];

const computeMetrics = (rooms) => [
    { label: "Total Rooms", value: String(rooms.length), delta: "From database", icon: "grid", status: "All" },
    { label: "Occupied", value: String(rooms.filter((r) => r.status === ROOM_STATUS.OCCUPIED).length), delta: "From database", icon: "bed", status: "Occupied" },
    { label: "Cleaning in Progress", value: String(rooms.filter((r) => r.status === ROOM_STATUS.CLEANING).length), delta: "From database", icon: "clean", status: "Cleaning" },
    { label: "Out of Service", value: String(rooms.filter((r) => r.status === ROOM_STATUS.OUT_OF_SERVICE).length), delta: "From database", icon: "alert", status: "Out of Service" },
];

const mapDbRoom = (row) => ({
    number: row.number,
    type: row.type,
    status: row.status,
    color: row.color ?? getRoomStatusColor(row.status),
    lastEditedAt: row.last_edited_at ?? row.updated_at ?? null,
    lastInspectedAt: row.last_inspected_at ?? null,
    reason: row.reason ?? null,
    expectedReturn: row.expected_return ?? null,
    assignedTo: row.assigned_to ?? "",
    roomNotes: row.room_notes ?? "",
    notifyMaintenance: Boolean(row.notify_maintenance),
});

export const useHousekeepingController = () => {
    const navigation = useNavigation();
    const { isDbReady } = useGlobal();
    const [rooms, setRooms] = useState(defaultRooms);
    const [metrics, setMetrics] = useState(defaultMetrics);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedStatus, setSelectedStatus] = useState("All");
    const [sortDirection, setSortDirection] = useState("asc");
    const [currentPage, setCurrentPage] = useState(1);
    const [recentSearchQuery, setRecentSearchQuery] = useState("");
    const [recentSelectedStatus, setRecentSelectedStatus] = useState("All");
    const [recentSortDirection, setRecentSortDirection] = useState("desc");
    const [recentCurrentPage, setRecentCurrentPage] = useState(1);
    const [newRoomNumber, setNewRoomNumber] = useState("");
    const [newRoomType, setNewRoomType] = useState("");
    const [isAddingRoom, setIsAddingRoom] = useState(false);
    const [isDeletingRoomNumber, setIsDeletingRoomNumber] = useState(null);

    const itemsPerPage = 5;

    const loadRooms = useCallback(async () => {
        try {
            const rows = await getAllRooms();
            if (rows.length > 0) {
                const mapped = rows.map(mapDbRoom);
                setRooms(mapped);
                setMetrics(computeMetrics(mapped));
            }
        } catch (err) {
            console.error("[HousekeepingController] loadRooms error:", err);
        }
    }, []);

    useEffect(() => {
        if (isDbReady) loadRooms();
    }, [isDbReady, loadRooms]);

    useFocusEffect(
        useCallback(() => {
            if (isDbReady) {
                loadRooms();
            }
        }, [isDbReady, loadRooms])
    );

    const statusOptions = useMemo(() => {
        const uniqueStatuses = [...new Set(rooms.map((room) => room.status))];
        return ["All", ...uniqueStatuses];
    }, [rooms]);

    const recentStatusOptions = useMemo(() => {
        const uniqueStatuses = [...new Set(rooms.map((room) => room.status))];
        return ["All", ...uniqueStatuses];
    }, [rooms]);

    const processedRooms = useMemo(() => {
        const normalizedQuery = searchQuery.trim().toLowerCase();

        const filteredRooms = rooms.filter((room) => {
            const matchesSearch = !normalizedQuery
                || room.number.toLowerCase().includes(normalizedQuery)
                || room.type.toLowerCase().includes(normalizedQuery)
                || room.status.toLowerCase().includes(normalizedQuery);

            const matchesStatus = selectedStatus === "All" || room.status === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        return [...filteredRooms].sort((leftRoom, rightRoom) => {
            const leftNumber = Number(leftRoom.number);
            const rightNumber = Number(rightRoom.number);
            const bothNumeric = Number.isFinite(leftNumber) && Number.isFinite(rightNumber);

            const compare = bothNumeric
                ? leftNumber - rightNumber
                : leftRoom.number.localeCompare(rightRoom.number);

            return sortDirection === "asc" ? compare : -compare;
        });
    }, [rooms, searchQuery, selectedStatus, sortDirection]);

    const totalPages = Math.max(1, Math.ceil(processedRooms.length / itemsPerPage));
    const currentSafePage = Math.min(currentPage, totalPages);
    const startIndex = (currentSafePage - 1) * itemsPerPage;
    const paginatedRooms = processedRooms.slice(startIndex, startIndex + itemsPerPage);

    const recentProcessedRooms = useMemo(() => {
        const normalizedQuery = recentSearchQuery.trim().toLowerCase();

        const roomsWithEditedOrder = rooms.map((room, index) => {
            const editedTime = room.lastEditedAt || room.updatedAt || null;
            const editedTimestamp = editedTime ? new Date(editedTime).getTime() : Number.NaN;

            return {
                ...room,
                __editedOrder: Number.isFinite(editedTimestamp) ? editedTimestamp : index,
            };
        });

        const filteredRooms = roomsWithEditedOrder.filter((room) => {
            const matchesSearch = !normalizedQuery
                || room.number.toLowerCase().includes(normalizedQuery)
                || room.type.toLowerCase().includes(normalizedQuery)
                || room.status.toLowerCase().includes(normalizedQuery);

            const matchesStatus = recentSelectedStatus === "All" || room.status === recentSelectedStatus;

            return matchesSearch && matchesStatus;
        });

        return [...filteredRooms].sort((leftRoom, rightRoom) => {
            const compare = leftRoom.__editedOrder - rightRoom.__editedOrder;
            return recentSortDirection === "desc" ? -compare : compare;
        });
    }, [rooms, recentSearchQuery, recentSelectedStatus, recentSortDirection]);

    const recentTotalPages = Math.max(1, Math.ceil(recentProcessedRooms.length / itemsPerPage));
    const recentCurrentSafePage = Math.min(recentCurrentPage, recentTotalPages);
    const recentStartIndex = (recentCurrentSafePage - 1) * itemsPerPage;
    const recentPaginatedRooms = recentProcessedRooms.slice(recentStartIndex, recentStartIndex + itemsPerPage);

    const handleInspect = (room) => {
        navigation.navigate("RoomDetail", { room });
    };

    const toggleSortDirection = () => {
        setSortDirection((previousDirection) => (previousDirection === "asc" ? "desc" : "asc"));
        setCurrentPage(1);
    };

    const handleSearchChange = (value) => {
        setSearchQuery(value);
        setCurrentPage(1);
    };

    const handleStatusFilterChange = (status) => {
        setSelectedStatus(status);
        setCurrentPage(1);
    };

    const goToPreviousPage = () => {
        setCurrentPage((previousPage) => Math.max(1, previousPage - 1));
    };

    const goToNextPage = () => {
        setCurrentPage((previousPage) => Math.min(totalPages, previousPage + 1));
    };

    const toggleRecentSortDirection = () => {
        setRecentSortDirection((previousDirection) => (previousDirection === "desc" ? "asc" : "desc"));
        setRecentCurrentPage(1);
    };

    const handleRecentSearchChange = (value) => {
        setRecentSearchQuery(value);
        setRecentCurrentPage(1);
    };

    const handleRecentStatusFilterChange = (status) => {
        console.log("status", status);

        setRecentSelectedStatus(status);
        setRecentCurrentPage(1);
    };

    const handleMetricsPress = (metric) => {
        setRecentSelectedStatus(metric.status);
        setSelectedStatus(metric.status);
    }

    const goToPreviousRecentPage = () => {
        setRecentCurrentPage((previousPage) => Math.max(1, previousPage - 1));
    };

    const goToNextRecentPage = () => {
        setRecentCurrentPage((previousPage) => Math.min(recentTotalPages, previousPage + 1));
    };

    const handleNewRoomNumberChange = (value) => {
        setNewRoomNumber(value);
    };

    const handleNewRoomTypeChange = (value) => {
        setNewRoomType(value);
    };

    const handleAddRoom = async () => {
        if (isAddingRoom) return;

        const number = newRoomNumber.trim();
        const type = newRoomType.trim();

        if (!number || !type) {
            ShowSnackbarError("Room number and type are required.");
            return;
        }

        try {
            setIsAddingRoom(true);
            await createRoom({
                number,
                type,
                status: ROOM_STATUS.VACANT,
                color: getRoomStatusColor(ROOM_STATUS.VACANT),
            });
            setNewRoomNumber("");
            setNewRoomType("");
            await loadRooms();
            ShowSnackbarSuccess("Room added.");
        } catch (error) {
            console.error("[HousekeepingController] addRoom error:", error);
            ShowSnackbarError("Failed to add room. Room number may already exist.");
        } finally {
            setIsAddingRoom(false);
        }
    };

    const handleDeleteRoom = async (roomNumber) => {
        if (!roomNumber || isDeletingRoomNumber) return;

        try {
            setIsDeletingRoomNumber(roomNumber);
            await deleteRoomByNumber(roomNumber);
            await loadRooms();
            ShowSnackbarSuccess("Room deleted.");
        } catch (error) {
            console.error("[HousekeepingController] deleteRoom error:", error);
            ShowSnackbarError("Failed to delete room.");
        } finally {
            setIsDeletingRoomNumber(null);
        }
    };

    return {
        metrics,
        rooms,
        handleInspect,
        searchQuery,
        selectedStatus,
        sortDirection,
        statusOptions,
        paginatedRooms,
        totalPages,
        currentSafePage,
        handleSearchChange,
        handleStatusFilterChange,
        toggleSortDirection,
        goToPreviousPage,
        goToNextPage,
        recentSearchQuery,
        recentSelectedStatus,
        recentSortDirection,
        recentStatusOptions,
        recentPaginatedRooms,
        recentTotalPages,
        recentCurrentSafePage,
        handleRecentSearchChange,
        handleRecentStatusFilterChange,
        toggleRecentSortDirection,
        goToPreviousRecentPage,
        goToNextRecentPage,
        newRoomNumber,
        newRoomType,
        isAddingRoom,
        isDeletingRoomNumber,
        handleNewRoomNumberChange,
        handleNewRoomTypeChange,
        handleAddRoom,
        handleDeleteRoom,
        handleMetricsPress
    };
}
