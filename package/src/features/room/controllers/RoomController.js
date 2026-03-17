import { useCallback, useEffect, useMemo, useState } from "react";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useGlobal } from "../../../../context/context";
import { getAllHousekeepers, getRoomHistoryByNumber, updateRoomDetails, getRoomAttention, insertRoomAttention, updateAttentionStatus, deleteRoomAttention, getRoomNotes, insertRoomNote, deleteRoomNote, updateRoomNote } from "../../../../lib/dbQueries";
import { ShowSnackbarError, ShowSnackbarSuccess } from "../../../../lib/helpers";
import {
    ROOM_STATUS,
    ROOM_STATUS_LIST,
    getRoomStatusColor,
    isServiceRoomStatus,
} from "../../../constants/roomStatus";

const HOUSEKEEPERS = [
    "Julia O.",
    "Maria S.",
    "Kris T.",
    "Ana P.",
    "Leo R.",
    "Carla M.",
];


const HISTORY_LABELS = {
    status: "Status",
    color: "Color",
    reason: "Reason",
    expected_return: "Expected Return",
    assigned_to: "Assigned To",
    room_notes: "Room Notes",
    notify_maintenance: "Notify Maintenance",
    last_inspected_at: "Last Inspected",
};

const HISTORY_ACTION_LABELS = {
    created: "Room Created",
    deleted: "Room Deleted",
    status_update: "Status Updated",
    details_update: "Details Updated",
};

const parseJson = (raw, fallback) => {
    if (!raw) return fallback;
    try {
        return JSON.parse(raw);
    } catch {
        return fallback;
    }
};

const formatHistoryValue = (key, value) => {
    if (value === null || value === undefined || value === "") return "—";
    if (key === "notify_maintenance") return Number(value) ? "On" : "Off";
    return String(value);
};

const mapHistoryRow = (row) => {
    const changedFields = parseJson(row.changed_fields, []);
    const previousData = parseJson(row.previous_data, {});
    const newData = parseJson(row.new_data, {});
    const firstField = changedFields[0] ?? null;
    const changeLabel = firstField
        ? `${HISTORY_LABELS[firstField] ?? firstField}${changedFields.length > 1 ? ` (+${changedFields.length - 1})` : ""}`
        : (HISTORY_ACTION_LABELS[row.action_type] ?? row.action_type);

    return {
        id: row.local_id,
        change: changeLabel,
        from: firstField ? formatHistoryValue(firstField, previousData[firstField]) : "—",
        to: firstField ? formatHistoryValue(firstField, newData[firstField]) : "—",
        changedAt: row.changed_at ?? row.created_at ?? null,
    };
};
export const useRoomController = (route) => {
    const navigation = useNavigation();
    const { isDbReady } = useGlobal();
    const initialRoom = route?.params?.room || {
        number: "101",
        type: "King",
        status: ROOM_STATUS.CLEAN,
    };
    const newRoomStatus = ROOM_STATUS_LIST.filter((status) => ["Clean", "Inspected"].includes(status))
    const [currentStatus, setCurrentStatus] = useState(initialRoom.status);
    const [statusModalVisible, setStatusModalVisible] = useState(false);
    const [assignedToModalVisible, setAssignedToModalVisible] = useState(false);
    const [checkInPromptVisible, setCheckInPromptVisible] = useState(false);
    const [reason, setReason] = useState(initialRoom.reason ?? "");
    const [expectedReturn, setExpectedReturn] = useState(initialRoom.expectedReturn ?? "");
    const [assignedTo, setAssignedTo] = useState(initialRoom.assignedTo ?? "");
    const [roomNotes, setRoomNotes] = useState(initialRoom.roomNotes ?? "");
    const [notifyMaintenance, setNotifyMaintenance] = useState(Boolean(initialRoom.notifyMaintenance));
    const [housekeepers, setHousekeepers] = useState(HOUSEKEEPERS);
    const [roomHistory, setRoomHistory] = useState([]);
    const [attentionItems, setAttentionItems] = useState([]);
    const [roomNotesList, setRoomNotesList] = useState([]);
    const [pendingNotes, setPendingNotes] = useState([]);
    const [pendingNoteUpdates, setPendingNoteUpdates] = useState({});
    const [pendingNoteDeletes, setPendingNoteDeletes] = useState([]);
    const [newAttentionMessage, setNewAttentionMessage] = useState("");
    const [newAttentionModalVisible, setNewAttentionModalVisible] = useState(false);
    const [newNoteMessage, setNewNoteMessage] = useState("");
    const [newNoteAttention, setNewNoteAttention] = useState("None");
    const [newNotePicture, setNewNotePicture] = useState("");
    const [newNoteStatus, setNewNoteStatus] = useState("Pending");
    const [newNoteModalVisible, setNewNoteModalVisible] = useState(false);
    const [editNoteModalVisible, setEditNoteModalVisible] = useState(false);
    const [editNoteId, setEditNoteId] = useState(null);
    const [editNoteMessage, setEditNoteMessage] = useState("");
    const [editNoteAttention, setEditNoteAttention] = useState("None");
    const [editNotePicture, setEditNotePicture] = useState("");
    const [editNoteStatus, setEditNoteStatus] = useState("Pending");
    const [isSaving, setIsSaving] = useState(false);
    const [isCompleting, setIsCompleting] = useState(false);
    const [errors, setErrors] = useState({});

    const room = {
        ...initialRoom,
        status: currentStatus,
        reason,
        expectedReturn,
        assignedTo,
        roomNotes,
        notifyMaintenance,
    };
    const isServiceStatus = isServiceRoomStatus(currentStatus);

    const buildAttentionFields = (raw) => {
        const rawString = typeof raw === "string" ? raw.trim() : raw;

        if (rawString === "Attention") {
            return { attentionRaw: 1, attention: 1, content: null };
        }

        if (rawString === "None" || rawString === "" || rawString === null || rawString === undefined) {
            return { attentionRaw: 0, attention: 0, content: null };
        }

        const parsedNumeric = Number(rawString);
        if (!Number.isNaN(parsedNumeric)) {
            return {
                attentionRaw: parsedNumeric,
                attention: parsedNumeric,
                content: parsedNumeric > 0 ? String(parsedNumeric) : null,
            };
        }

        if (typeof rawString === "string") {
            return {
                attentionRaw: rawString,
                attention: 1,
                content: rawString,
            };
        }

        return { attentionRaw: 0, attention: 0, content: null };
    };

    const lastInspectedLabel = useMemo(() => {
        const raw = initialRoom.lastInspectedAt ?? initialRoom.lastEditedAt ?? null;
        if (!raw) return "Not yet recorded";

        const date = new Date(raw);
        if (Number.isNaN(date.getTime())) return "Not yet recorded";

        return date.toLocaleString([], {
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
        });
    }, [initialRoom.lastEditedAt, initialRoom.lastInspectedAt]);

    const handleBack = () => navigation.goBack();

    const openStatusModal = () => setStatusModalVisible(true);
    const closeStatusModal = () => setStatusModalVisible(false);
    const openAssignedToModal = () => setAssignedToModalVisible(true);
    const closeAssignedToModal = () => setAssignedToModalVisible(false);
    const closeCheckInPrompt = () => setCheckInPromptVisible(false);

    const handleCreateCheckIn = () => {
        setCheckInPromptVisible(false);
        navigation.navigate("CheckIn", { roomNumber: room.number });
    };

    const handleViewConvo = () => {
        navigation.navigate("RoomConversation", { room });
    };

    const handleOpenManageHousekeepers = () => {
        closeAssignedToModal();
        navigation.navigate("ManageHousekeepers");
    };

    const handleStatusSelect = (status) => {
        setCurrentStatus(status);
        setErrors({});
        setStatusModalVisible(false);
        if (status === ROOM_STATUS.OCCUPIED) {
            setCheckInPromptVisible(true);
        }
    };

    const handleReasonChange = (value) => {
        setReason(value);
        setErrors((prev) => ({ ...prev, reason: undefined }));
    };

    const handleExpectedReturnChange = (value) => {
        setExpectedReturn(value);
        setErrors((prev) => ({ ...prev, expectedReturn: undefined }));
    };

    const handleAssignedToChange = (value) => {
        setAssignedTo(value);
    };

    const handleAssignedToSelect = (value) => {
        setAssignedTo(value);
        closeAssignedToModal();
    };

    const handleRoomNotesChange = (value) => {
        setRoomNotes(value);
    };

    const handleToggleMaintenance = () => {
        setNotifyMaintenance((prev) => !prev);
    };

    const loadHousekeepers = useCallback(async () => {
        try {
            const rows = await getAllHousekeepers();
            if (rows.length > 0) {
                setHousekeepers(rows.map((row) => row.name).filter(Boolean));
            } else {
                setHousekeepers(HOUSEKEEPERS);
            }
        } catch (error) {
            console.error("[RoomController] loadHousekeepers error:", error);
            setHousekeepers(HOUSEKEEPERS);
        }
    }, []);

    const loadRoomHistory = useCallback(async () => {
        try {
            if (!room?.number) {
                setRoomHistory([]);
                return;
            }

            const rows = await getRoomHistoryByNumber(String(room.number));
            setRoomHistory(rows.map(mapHistoryRow));
        } catch (error) {
            console.error("[RoomController] loadRoomHistory error:", error);
            setRoomHistory([]);
        }
    }, [room?.number]);

    const loadAttentionItems = useCallback(async () => {
        try {
            if (!room?.number) {
                setAttentionItems([]);
                return;
            }
            const rows = await getRoomAttention(String(room.number));
            setAttentionItems(rows || []);
        } catch (error) {
            console.error("[RoomController] loadAttentionItems error:", error);
            setAttentionItems([]);
        }
    }, [room?.number]);

    const loadRoomNotes = useCallback(async () => {
        try {
            if (!room?.number) {
                setRoomNotesList([]);
                return;
            }
            const rows = await getRoomNotes(String(room.number));
            console.log("[RoomController] loadRoomNotes rows:",
                (rows || []).map((note) => ({
                    local_id: note?.local_id,
                    room_number: note?.room_number,
                    message: note?.message,
                    content: note?.content,
                    attention: note?.attention,
                    status: note?.status,
                    remarks: note?.remarks,
                    picture: note?.picture,
                    created_at: note?.created_at,
                    updated_at: note?.updated_at,
                    updated_by: note?.updated_by,
                }))
            );
            setRoomNotesList(rows || []);
        } catch (error) {
            console.error("[RoomController] loadRoomNotes error:", error);
            setRoomNotesList([]);
        }
    }, [room?.number]);

    const isPendingNoteId = (noteId) =>
        typeof noteId === "string" && noteId.startsWith("pending:");

    const handleAddAttention = useCallback(async () => {
        if (!newAttentionMessage.trim()) {
            ShowSnackbarError("Please enter an attention message");
            return;
        }
        try {
            await insertRoomAttention(String(room.number), newAttentionMessage.trim());
            setNewAttentionMessage("");
            setNewAttentionModalVisible(false);
            ShowSnackbarSuccess("Attention added");
            loadAttentionItems();
        } catch (error) {
            console.error("[RoomController] handleAddAttention error:", error);
            ShowSnackbarError("Failed to add attention");
        }
    }, [newAttentionMessage, room?.number, loadAttentionItems]);

    const handleUpdateAttentionStatus = useCallback(async (attentionId, newStatus) => {
        try {
            await updateAttentionStatus(attentionId, newStatus);
            ShowSnackbarSuccess("Status updated");
            loadAttentionItems();
        } catch (error) {
            console.error("[RoomController] handleUpdateAttentionStatus error:", error);
            ShowSnackbarError("Failed to update status");
        }
    }, [loadAttentionItems]);

    const handleDeleteAttention = useCallback(async (attentionId) => {
        try {
            await deleteRoomAttention(attentionId);
            ShowSnackbarSuccess("Attention removed");
            loadAttentionItems();
        } catch (error) {
            console.error("[RoomController] handleDeleteAttention error:", error);
            ShowSnackbarError("Failed to remove attention");
        }
    }, [loadAttentionItems]);

    const handleAddNote = useCallback(async () => {
        if (!newNoteMessage.trim()) {
            ShowSnackbarError("Please enter a note message");
            return;
        }
        const { attentionRaw, attention, content } = buildAttentionFields(newNoteAttention);
        console.log("[RoomController] addNote payload:", {
            room_number: String(room.number),
            message: newNoteMessage.trim(),
            attention_raw: attentionRaw,
            attention,
            content,
            picture: newNotePicture.trim() || null,
            status: newNoteStatus,
        });

        setPendingNotes((prev) => [
            {
                local_id: `pending:${Date.now()}:${Math.random().toString(16).slice(2)}`,
                message: newNoteMessage.trim(),
                attention_raw: attentionRaw,
                attention,
                content,
                picture: newNotePicture.trim() || null,
                status: newNoteStatus,
                remarks: null,
                created_at: new Date().toISOString(),
                updated_by: "Pending save",
                is_pending: true,
            },
            ...prev,
        ]);
        setNewNoteMessage("");
        setNewNoteAttention("None");
        setNewNotePicture("");
        setNewNoteStatus("Pending");
        setNewNoteModalVisible(false);
        ShowSnackbarSuccess("Note added (pending). Tap Save to store it.");
    }, [newNoteMessage, newNoteAttention, newNotePicture, newNoteStatus]);

    const handleOpenEditNote = useCallback((note) => {
        if (!note) return;
        setEditNoteId(note.local_id);
        setEditNoteMessage(note.message ?? "");
        if (note.content) {
            setEditNoteAttention(note.content);
        } else {
            const parsedAttention = Number(note.attention);
            if (!Number.isNaN(parsedAttention) && parsedAttention > 0) {
                setEditNoteAttention(parsedAttention);
            } else {
                setEditNoteAttention("None");
            }
        }
        setEditNotePicture(note.picture ?? "");
        setEditNoteStatus(note.status ?? "Pending");
        setEditNoteModalVisible(true);
    }, []);

    const handleCloseEditNote = useCallback(() => {
        setEditNoteModalVisible(false);
        setEditNoteId(null);
        setEditNoteMessage("");
        setEditNoteAttention("None");
        setEditNotePicture("");
        setEditNoteStatus("Pending");
    }, []);

    const handleSaveEditNote = useCallback(() => {
        if (!editNoteId) return;
        if (!editNoteMessage.trim()) {
            ShowSnackbarError("Please enter a note message");
            return;
        }

        const { attentionRaw, attention, content } = buildAttentionFields(editNoteAttention);
        const updatedFields = {
            message: editNoteMessage.trim(),
            attention_raw: attentionRaw,
            attention,
            content,
            picture: editNotePicture.trim() || null,
            status: editNoteStatus,
        };

        if (isPendingNoteId(editNoteId)) {
            setPendingNotes((prev) =>
                prev.map((note) =>
                    note.local_id === editNoteId
                        ? {
                            ...note,
                            ...updatedFields,
                            updated_by: "Pending save",
                        }
                        : note
                )
            );
        } else {
            setPendingNoteUpdates((prev) => ({
                ...prev,
                [editNoteId]: {
                    ...(prev[editNoteId] ?? {}),
                    ...updatedFields,
                },
            }));
            setRoomNotesList((prev) =>
                prev.map((note) =>
                    note.local_id === editNoteId
                        ? { ...note, ...updatedFields, updated_by: "Pending save" }
                        : note
                )
            );
        }

        ShowSnackbarSuccess("Note updated (pending). Tap Save to apply.");
        handleCloseEditNote();
    }, [
        editNoteId,
        editNoteMessage,
        editNoteAttention,
        editNotePicture,
        editNoteStatus,
        handleCloseEditNote,
    ]);

    const handleUpdateNoteStatus = useCallback(async (noteId, status, remarks = null) => {
        try {
            if (isPendingNoteId(noteId)) {
                setPendingNotes((prev) =>
                    prev.map((note) =>
                        note.local_id === noteId ? { ...note, status, remarks, updated_by: "Pending save" } : note
                    )
                );
                ShowSnackbarSuccess("Note status updated (pending). Tap Save to apply.");
                return;
            }
            setPendingNoteUpdates((prev) => ({
                ...prev,
                [noteId]: { ...(prev[noteId] ?? {}), status, remarks },
            }));
            setRoomNotesList((prev) =>
                prev.map((note) =>
                    note.local_id === noteId ? { ...note, status, remarks, updated_by: "Pending save" } : note
                )
            );
            ShowSnackbarSuccess("Note status updated (pending). Tap Save to apply.");
        } catch (error) {
            console.error("[RoomController] handleUpdateNoteStatus error:", error);
            ShowSnackbarError("Failed to update note status");
        }
    }, []);

    const handleDeleteNote = useCallback(async (noteId) => {
        try {
            if (isPendingNoteId(noteId)) {
                setPendingNotes((prev) => prev.filter((note) => note.local_id !== noteId));
                ShowSnackbarSuccess("Pending note removed");
                return;
            }
            setPendingNoteDeletes((prev) => (prev.includes(noteId) ? prev : [...prev, noteId]));
            setRoomNotesList((prev) => prev.filter((note) => note.local_id !== noteId));
            ShowSnackbarSuccess("Note removed (pending). Tap Save to apply.");
        } catch (error) {
            console.error("[RoomController] handleDeleteNote error:", error);
            ShowSnackbarError("Failed to remove note");
        }
    }, []);

    useEffect(() => {
        if (isDbReady) {
            loadHousekeepers();
            loadRoomHistory();
            loadAttentionItems();
            loadRoomNotes();
        }
    }, [isDbReady, loadHousekeepers, loadRoomHistory, loadAttentionItems, loadRoomNotes]);

    useFocusEffect(
        useCallback(() => {
            if (isDbReady) {
                loadHousekeepers();
                loadRoomHistory();
                loadRoomNotes();
            }
        }, [isDbReady, loadHousekeepers, loadRoomHistory, loadRoomNotes])
    );

    const handleSave = async () => {
        if (isSaving || isCompleting) return;

        if (isServiceStatus) {
            const newErrors = {};
            if (!reason.trim()) newErrors.reason = "Reason is required.";
            if (!expectedReturn.trim()) newErrors.expectedReturn = "Expected return is required.";
            if (Object.keys(newErrors).length > 0) {
                setErrors(newErrors);
                ShowSnackbarError("Please complete required fields.");
                return;
            }
        }

        try {
            setIsSaving(true);
            await updateRoomDetails({
                number: room.number,
                status: currentStatus,
                color: getRoomStatusColor(currentStatus),
                reason: isServiceStatus ? reason.trim() : null,
                expectedReturn: isServiceStatus ? expectedReturn.trim() : null,
                assignedTo: assignedTo.trim() || null,
                roomNotes: roomNotes.trim() || null,
                notifyMaintenance,
                lastInspectedAt: new Date().toISOString(),
            });
            if (pendingNoteDeletes.length > 0) {
                for (const noteId of pendingNoteDeletes) {
                    await deleteRoomNote(noteId);
                }
                setPendingNoteDeletes([]);
            }
            const updateEntries = Object.entries(pendingNoteUpdates);
            if (updateEntries.length > 0) {
                for (const [noteId, update] of updateEntries) {
                    if (pendingNoteDeletes.includes(noteId)) continue;
                    await updateRoomNote(noteId, {
                        message: update?.message,
                        attention: update?.attention,
                        content: update?.content,
                        picture: update?.picture,
                        status: update?.status,
                        remarks: update?.remarks,
                    });
                }
                setPendingNoteUpdates({});
            }
            if (pendingNotes.length > 0) {
                for (const note of pendingNotes) {
                    await insertRoomNote(
                        String(room.number),
                        note.message,
                        note.attention_raw ?? note.attention ?? 0,
                        note.content,
                        note.picture ?? null,
                        note.status ?? "Pending",
                        note.remarks ?? null
                    );
                }
                setPendingNotes([]);
                await loadRoomNotes();
            }
            await loadRoomHistory();
            ShowSnackbarSuccess("Room details saved.");
            setTimeout(() => {
                navigation.goBack();
            }, 350);
        } catch (error) {
            console.error("[RoomController] save error:", error);
            ShowSnackbarError("Failed to save room details.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleMarkComplete = async () => {
        if (isSaving || isCompleting) return;

        try {
            setIsCompleting(true);
            await updateRoomDetails({
                number: room.number,
                status: ROOM_STATUS.CLEAN,
                color: getRoomStatusColor(ROOM_STATUS.CLEAN),
                reason: null,
                expectedReturn: null,
                assignedTo: assignedTo.trim() || null,
                roomNotes: roomNotes.trim() || null,
                notifyMaintenance: false,
                lastInspectedAt: new Date().toISOString(),
            });
            await loadRoomHistory();
            ShowSnackbarSuccess("Room marked as complete.");
            setCurrentStatus(ROOM_STATUS.CLEAN);
            setReason("");
            setExpectedReturn("");
            setNotifyMaintenance(false);
            setTimeout(() => {
                navigation.goBack();
            }, 350);
        } catch (error) {
            console.error("[RoomController] mark complete error:", error);
            ShowSnackbarError("Failed to mark room as complete.");
        } finally {
            setIsCompleting(false);
        }
    };

    const combinedNotes = useMemo(
        () => [
            ...pendingNotes,
            ...roomNotesList.filter((note) => !pendingNoteDeletes.includes(note.local_id)),
        ],
        [pendingNotes, roomNotesList, pendingNoteDeletes]
    );

    return {
        room,
        currentStatus,
        statusModalVisible,
        assignedToModalVisible,
        checkInPromptVisible,
        reason,
        expectedReturn,
        assignedTo,
        roomNotes,
        notifyMaintenance,
        isSaving,
        isCompleting,
        lastInspectedLabel,
        errors,
        isServiceStatus,
        allStatuses: ROOM_STATUS_LIST,
        newRoomStatus,
        housekeepers,
        roomHistory,
        attentionItems,
        roomNotesList: combinedNotes,
        newAttentionMessage,
        newAttentionModalVisible,
        newNoteMessage,
        newNoteAttention,
        newNotePicture,
        newNoteStatus,
        newNoteModalVisible,
        editNoteMessage,
        editNoteAttention,
        editNotePicture,
        editNoteStatus,
        editNoteModalVisible,
        getStatusColor: getRoomStatusColor,
        handleBack,
        openStatusModal,
        closeStatusModal,
        openAssignedToModal,
        closeAssignedToModal,
        closeCheckInPrompt,
        handleCreateCheckIn,
        handleViewConvo,
        handleOpenManageHousekeepers,
        handleStatusSelect,
        handleReasonChange,
        handleExpectedReturnChange,
        handleAssignedToSelect,
        handleRoomNotesChange,
        handleToggleMaintenance,
        handleSave,
        handleMarkComplete,
        setNewAttentionMessage,
        setNewAttentionModalVisible,
        setNewNoteMessage,
        setNewNoteAttention,
        setNewNotePicture,
        setNewNoteStatus,
        setNewNoteModalVisible,
        setEditNoteMessage,
        setEditNoteAttention,
        setEditNotePicture,
        setEditNoteStatus,
        handleAddAttention,
        handleUpdateAttentionStatus,
        handleDeleteAttention,
        handleAddNote,
        handleUpdateNoteStatus,
        handleDeleteNote,
        handleOpenEditNote,
        handleCloseEditNote,
        handleSaveEditNote,
    };
};
