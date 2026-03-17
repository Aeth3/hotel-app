import { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View, SafeAreaView, TouchableOpacity, TextInput, Alert, Image, Modal, Platform } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Screen from "../../../components/layout/Screen";
import CustomModal from "../../../components/ui/Modal";
import { ChevronLeft } from "lucide-react-native";
import { launchImageLibrary } from "react-native-image-picker";
import { check, request, PERMISSIONS, RESULTS } from "react-native-permissions";
import { useRoomController } from "./controllers/RoomController";
import { GlobalStyleValues } from "../../../theme/GlobalStyles";
import config from "./config.json"

const HISTORY_ITEMS_PER_PAGE = 5;
const NOTES_ITEMS_PER_PAGE = 5;

const formatHistoryDate = (raw) => {
    if (!raw) return "—";
    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString([], {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
};

const getAttentionDepartmentName = (note) => {
    if (!note) return "";

    const content = typeof note.content === "string" ? note.content.trim() : "";
    if (content) {
        const normalizedContent = content.toLowerCase();

        const contentAsNumber = Number(content);
        if (!Number.isNaN(contentAsNumber)) {
            const byContentId = config.departments.find((department) => Number(department.id) === contentAsNumber);
            if (byContentId?.name) return byContentId.name;
        }

        const byContentName = config.departments.find(
            (department) => String(department.name).toLowerCase() === content.toLowerCase()
        );
        if (byContentName?.name) return byContentName.name;

        if (/(food|beverage|drink|meal|breakfast|lunch|dinner|snack)/i.test(normalizedContent)) {
            const foodAndBeverage = config.departments.find((department) => String(department.name).toLowerCase() === "food & beverage");
            if (foodAndBeverage?.name) return foodAndBeverage.name;
        }

        if (/(maintenance|repair|fix|broken|leak|plumb|electri|ac\b|aircon|air con)/i.test(normalizedContent)) {
            const maintenance = config.departments.find((department) => String(department.name).toLowerCase() === "maintenance");
            if (maintenance?.name) return maintenance.name;
        }

        if (/(front desk|reception|check\s?-?in|check\s?-?out|guest service)/i.test(normalizedContent)) {
            const frontDesk = config.departments.find((department) => String(department.name).toLowerCase() === "front desk");
            if (frontDesk?.name) return frontDesk.name;
        }

        if (/(security|safety|lock|door|alarm)/i.test(normalizedContent)) {
            const security = config.departments.find((department) => String(department.name).toLowerCase() === "security");
            if (security?.name) return security.name;
        }
    }

    const attentionRaw = Number(note.attention_raw);
    if (!Number.isNaN(attentionRaw)) {
        const byRawId = config.departments.find((department) => Number(department.id) === attentionRaw);
        if (byRawId?.name) return byRawId.name;
    }

    const attention = Number(note.attention);
    if (!Number.isNaN(attention) && attention > 0) {
        const byAttentionId = config.departments.find((department) => Number(department.id) === attention);
        if (byAttentionId?.name) return byAttentionId.name;
    }

    if (attention === 1 || note.attention === "1") {
        return "Attention";
    }

    return "";
};

export default function RoomDetailScreen({ route }) {
    const [previewVisible, setPreviewVisible] = useState(false);
    const [previewUri, setPreviewUri] = useState("");
    const [historyPage, setHistoryPage] = useState(1);
    const [notesPage, setNotesPage] = useState(1);
    const [attentionSelectModalVisible, setAttentionSelectModalVisible] = useState(false);
    const [noteStatusModalVisible, setNoteStatusModalVisible] = useState(false);
    const [selectedNoteId, setSelectedNoteId] = useState(null);
    const [selectedNoteStatus, setSelectedNoteStatus] = useState("");
    const [noteStatusRemarks, setNoteStatusRemarks] = useState("");

    const {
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
        allStatuses,
        housekeepers,
        roomHistory,
        attentionItems,
        roomNotesList,
        newAttentionMessage,
        newAttentionModalVisible,
        newNoteMessage,
        newNoteAttention,
        newNotePicture,
        newNoteStatus,
        newNoteModalVisible,
        getStatusColor,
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
        handleAddAttention,
        handleUpdateAttentionStatus,
        handleDeleteAttention,
        handleAddNote,
        handleUpdateNoteStatus,
        handleDeleteNote,
        newRoomStatus
    } = useRoomController(route);

    const handlePickNotePhoto = async () => {
        try {
            // Android 13+ (API 33+) uses the system photo picker — no runtime permission needed.
            // Only request READ_EXTERNAL_STORAGE for Android 12 and below.
            if (Platform.OS === "android" && Platform.Version < 33) {
                let status = await check(PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE);
                if (status !== RESULTS.GRANTED) {
                    status = await request(PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE);
                }
                if (status !== RESULTS.GRANTED) {
                    Alert.alert("Photo Upload", "Storage permission is required to open the photo library.");
                    return;
                }
            }

            const result = await launchImageLibrary({
                mediaType: "photo",
                selectionLimit: 1,
                quality: 0.85,
            });

            if (result.didCancel) return;

            if (result.errorCode) {
                Alert.alert("Photo Upload", result.errorMessage || "Failed to pick photo.");
                return;
            }

            const asset = result.assets?.[0];
            const uri = asset?.uri;
            if (!uri) {
                Alert.alert("Photo Upload", "No photo selected.");
                return;
            }

            setNewNotePicture(uri);
        } catch (error) {
            const message = error?.message || String(error) || "Unable to open photo library.";
            Alert.alert("Photo Upload", message);
            console.error("[RoomScreen] handlePickNotePhoto error:", error);
        }
    };

    const handleOpenPhotoPreview = (uri) => {
        if (!uri) return;
        setPreviewUri(uri);
        setPreviewVisible(true);
    };

    const handleClosePhotoPreview = () => {
        setPreviewVisible(false);
        setPreviewUri("");
    };

    const historyTotalPages = Math.max(1, Math.ceil(roomHistory.length / HISTORY_ITEMS_PER_PAGE));
    const historyCurrentPage = Math.min(historyPage, historyTotalPages);
    const paginatedHistory = useMemo(() => {
        const startIndex = (historyCurrentPage - 1) * HISTORY_ITEMS_PER_PAGE;
        return roomHistory.slice(startIndex, startIndex + HISTORY_ITEMS_PER_PAGE);
    }, [roomHistory, historyCurrentPage]);

    const notesTotalPages = Math.max(1, Math.ceil(roomNotesList.length / NOTES_ITEMS_PER_PAGE));
    const notesCurrentPage = Math.min(notesPage, notesTotalPages);
    const paginatedNotes = useMemo(() => {
        const startIndex = (notesCurrentPage - 1) * NOTES_ITEMS_PER_PAGE;
        return roomNotesList.slice(startIndex, startIndex + NOTES_ITEMS_PER_PAGE);
    }, [roomNotesList, notesCurrentPage]);

    useEffect(() => {
        setHistoryPage(1);
        setNotesPage(1);
    }, [room?.number]);

    useEffect(() => {
        if (historyPage > historyTotalPages) {
            setHistoryPage(historyTotalPages);
        }
    }, [historyPage, historyTotalPages]);

    useEffect(() => {
        if (notesPage > notesTotalPages) {
            setNotesPage(notesTotalPages);
        }
    }, [notesPage, notesTotalPages]);

    const handleHistoryPrevPage = () => {
        setHistoryPage((previousPage) => Math.max(1, previousPage - 1));
    };

    const handleHistoryNextPage = () => {
        setHistoryPage((previousPage) => Math.min(historyTotalPages, previousPage + 1));
    };

    const handleNotesPrevPage = () => {
        setNotesPage((previousPage) => Math.max(1, previousPage - 1));
    };

    const handleNotesNextPage = () => {
        setNotesPage((previousPage) => Math.min(notesTotalPages, previousPage + 1));
    };

    const selectedAttentionDepartmentName = useMemo(() => {
        const selectedDepartment = config.departments.find(
            (department) => String(department.id) === String(newNoteAttention)
        );
        return selectedDepartment?.name || "";
    }, [newNoteAttention]);

    const selectedNoteForStatus = useMemo(() => {
        return roomNotesList.find((note) => String(note.local_id) === String(selectedNoteId)) || null;
    }, [roomNotesList, selectedNoteId]);

    const noteStatusHasChanged = Boolean(selectedNoteForStatus)
        && Boolean(selectedNoteStatus)
        && selectedNoteStatus !== (selectedNoteForStatus.status || "Pending");

    const handleOpenNoteStatusModal = (noteId) => {
        const note = roomNotesList.find((item) => String(item.local_id) === String(noteId));
        setSelectedNoteId(noteId);
        setSelectedNoteStatus(note?.status || "Pending");
        setNoteStatusRemarks(note?.remarks || "");
        setNoteStatusModalVisible(true);
    };

    const handleCloseNoteStatusModal = () => {
        setNoteStatusModalVisible(false);
        setSelectedNoteId(null);
        setSelectedNoteStatus("");
        setNoteStatusRemarks("");
    };

    const handleSelectNoteStatus = () => {
        if (!selectedNoteForStatus) return;

        if (!noteStatusHasChanged) {
            handleCloseNoteStatusModal();
            return;
        }

        handleUpdateNoteStatus(
            selectedNoteForStatus.local_id,
            selectedNoteStatus,
            noteStatusRemarks.trim() || null
        );
        handleCloseNoteStatusModal();
    };

    const handleCloseNewNoteModal = () => {
        setNewNoteModalVisible(false);
        setAttentionSelectModalVisible(false);
    };

    const updatedRoomStatus = currentStatus === "Dirty" ? allStatuses.filter(status => status === "Clean") : currentStatus === "Clean" ? allStatuses.filter(status => status === "Inspected") : [];


    console.log("updated room status", updatedRoomStatus);

    return (
        <Screen style={styles.screenContainer}>
            <SafeAreaView style={styles.safeArea}>
                <LinearGradient colors={["#2E2F7E", "#3A46B3"]} style={styles.header}>
                    <View style={styles.headerContent}>
                        <TouchableOpacity onPress={handleBack} style={styles.backButtonContainer}>
                            <ChevronLeft size={16} color="#FFFFFF" strokeWidth={2.75} />
                            <Text style={styles.backButton}>Back</Text>
                        </TouchableOpacity>

                        <View style={styles.headerSpacer} />
                        <Text style={styles.headerTitle}>Room {room.number} - {room.type}</Text>
                    </View>

                </LinearGradient>

                <ScrollView style={styles.scrollView} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
                    <TouchableOpacity
                        style={[styles.statusBanner, { backgroundColor: getStatusColor(room.status) }]}
                        onPress={openStatusModal}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.statusBannerText}>{room.status.toUpperCase()}</Text>
                        <Text style={styles.statusBannerHint}>Tap to change</Text>
                    </TouchableOpacity>

                    <CustomModal
                        visible={checkInPromptVisible}
                        title="Create Check-In?"
                        message={`Room ${room.number} is now Occupied. Would you like to create a new check-in for this room?`}
                        onClose={closeCheckInPrompt}
                        showCancel={true}
                        cancelText="Skip"
                        confirmText="Yes, Create"
                        onConfirm={handleCreateCheckIn}
                        placement="center"
                        confirmButtonColor="#3A46B3"
                    />

                    <CustomModal
                        visible={statusModalVisible}
                        title="Select Status"
                        onClose={closeStatusModal}
                        showCancel={false}
                        placement="bottom"
                        confirmText="Close"
                        onConfirm={closeStatusModal}
                        confirmButtonColor="#3A46B3"
                    >
                        <View style={styles.statusList}>
                            {updatedRoomStatus.map((status) => (
                                <TouchableOpacity
                                    key={status}
                                    style={[
                                        styles.statusListItem,
                                        currentStatus === status && styles.statusListItemActive,
                                    ]}
                                    onPress={() => handleStatusSelect(status)}
                                >
                                    <View style={[styles.statusListDot, { backgroundColor: getStatusColor(status) }]} />
                                    <Text
                                        style={[
                                            styles.statusListText,
                                            currentStatus === status && styles.statusListTextActive,
                                        ]}
                                    >
                                        {status}
                                    </Text>
                                    {currentStatus === status && (
                                        <Text style={styles.statusListCheck}>✓</Text>
                                    )}
                                </TouchableOpacity>
                            ))}
                        </View>
                    </CustomModal>

                    <CustomModal
                        visible={assignedToModalVisible}
                        title="Assign Housekeeper"
                        onClose={closeAssignedToModal}
                        showCancel={false}
                        placement="bottom"
                        confirmText="Close"
                        onConfirm={closeAssignedToModal}
                        confirmButtonColor="#3A46B3"
                    >
                        <View style={styles.statusList}>
                            {housekeepers.map((housekeeper) => (
                                <TouchableOpacity
                                    key={housekeeper}
                                    style={[
                                        styles.statusListItem,
                                        assignedTo === housekeeper && styles.statusListItemActive,
                                    ]}
                                    onPress={() => handleAssignedToSelect(housekeeper)}
                                >
                                    <Text
                                        style={[
                                            styles.statusListText,
                                            assignedTo === housekeeper && styles.statusListTextActive,
                                        ]}
                                    >
                                        {housekeeper}
                                    </Text>
                                    {assignedTo === housekeeper && (
                                        <Text style={styles.statusListCheck}>✓</Text>
                                    )}
                                </TouchableOpacity>
                            ))}
                            <TouchableOpacity
                                style={styles.manageHousekeepersButton}
                                onPress={handleOpenManageHousekeepers}
                            >
                                <Text style={styles.manageHousekeepersButtonText}>Manage list</Text>
                            </TouchableOpacity>
                        </View>
                    </CustomModal>

                    <View style={styles.detailsCard}>
                        <Text style={styles.sectionTitle}>Details</Text>
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Assigned to</Text>
                            <TouchableOpacity style={styles.detailPickerButton} onPress={openAssignedToModal}>
                                <Text style={[styles.detailPickerText, !assignedTo && styles.detailPickerPlaceholder]}>
                                    {assignedTo || "Select housekeeper"}
                                </Text>
                            </TouchableOpacity>
                        </View>
                        <View style={styles.divider} />
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Last inspected</Text>
                            <Text style={styles.detailValue}>{lastInspectedLabel}</Text>
                        </View>
                        <View style={styles.divider} />
                        <TouchableOpacity style={styles.viewConvoButton} onPress={handleViewConvo}>
                            <Text style={styles.viewConvoButtonText}>View Convo</Text>
                        </TouchableOpacity>
                    </View>

                    {isServiceStatus && (
                        <View style={styles.reasonCard}>
                            <View style={styles.reasonRow}>
                                <View style={styles.reasonColumn}>
                                    <Text style={styles.reasonLabel}>Reason<Text style={styles.requiredStar}> *</Text></Text>
                                    <TextInput
                                        style={[styles.reasonInput, errors.reason && styles.inputError]}
                                        value={reason}
                                        onChangeText={handleReasonChange}
                                        placeholder="e.g. Renovation"
                                        placeholderTextColor="#A0A5B8"
                                    />
                                    {errors.reason && <Text style={styles.errorText}>{errors.reason}</Text>}
                                </View>
                                <View style={styles.reasonColumn}>
                                    <Text style={styles.reasonLabel}>Expected Return<Text style={styles.requiredStar}> *</Text></Text>
                                    <TextInput
                                        style={[styles.reasonInput, errors.expectedReturn && styles.inputError]}
                                        value={expectedReturn}
                                        onChangeText={handleExpectedReturnChange}
                                        placeholder="DD/MM/YYYY"
                                        placeholderTextColor="#A0A5B8"
                                    />
                                    {errors.expectedReturn && <Text style={styles.errorText}>{errors.expectedReturn}</Text>}
                                </View>
                            </View>
                        </View>
                    )}

                    <View style={styles.notesCard}>
                        <View style={styles.notesHeader}>
                            <View style={styles.notesHeaderInfo}>
                                <Text style={styles.sectionTitle}>Notes</Text>
                                <Text style={styles.notesHeaderSubtitle}>Track room requests and follow-ups</Text>
                            </View>
                            <TouchableOpacity
                                style={styles.addNoteButton}
                                onPress={() => setNewNoteModalVisible(true)}
                            >
                                <Text style={styles.addNoteButtonText}>+ Add Note</Text>
                            </TouchableOpacity>
                        </View>

                        {roomNotesList.length > 0 ? (
                            <View style={styles.notesList}>
                                {paginatedNotes.map((note) => {
                                    const attentionDepartmentName = getAttentionDepartmentName(note);
                                    const noteMessageText = typeof note.message === "string" ? note.message.trim() : "";
                                    const noteContentText = typeof note.content === "string" ? note.content.trim() : "";
                                    const isContentLikelyDepartmentMeta = /^\d+$/.test(noteContentText);
                                    const displayMessage = noteMessageText || (!isContentLikelyDepartmentMeta ? noteContentText : "");
                                    const shouldShowContentLine = Boolean(noteMessageText)
                                        && Boolean(noteContentText)
                                        && noteContentText.toLowerCase() !== noteMessageText.toLowerCase()
                                        && !isContentLikelyDepartmentMeta;

                                    return (
                                        <View key={String(note.local_id)} style={styles.noteItem}>
                                            <View style={styles.noteItemHeader}>
                                                <View style={styles.noteItemInfo}>
                                                    <View style={styles.noteAuxRow}>
                                                        {Boolean(attentionDepartmentName) && (
                                                            <Text style={styles.noteAttentionBadge}>
                                                                ⚠ {attentionDepartmentName}
                                                            </Text>
                                                        )}
                                                        <Text style={styles.noteCreatedAt}>{formatHistoryDate(note.created_at)}</Text>
                                                    </View>
                                                    <Text style={styles.noteMessage}>{displayMessage || "—"}</Text>
                                                    {shouldShowContentLine && (
                                                        <Text style={styles.noteContent}>{noteContentText}</Text>
                                                    )}


                                                </View>
                                                <TouchableOpacity
                                                    onPress={() => handleDeleteNote(note.local_id)}
                                                    style={styles.deleteNoteButton}
                                                >
                                                    <Text style={styles.deleteNoteButtonText}>✕</Text>
                                                </TouchableOpacity>
                                            </View>

                                            <View style={styles.noteMetaRow}>
                                                <View>
                                                    <Text style={styles.noteMetaLabel}>Status</Text>
                                                    <TouchableOpacity
                                                        style={styles.noteStatusButton}
                                                        onPress={() => handleOpenNoteStatusModal(note.local_id)}
                                                    >
                                                        <Text
                                                            numberOfLines={1}
                                                            style={styles.noteStatusButtonText}
                                                        >
                                                            {note.status || "Pending"}
                                                        </Text>
                                                        <Text style={styles.noteStatusButtonChevron}>▾</Text>
                                                    </TouchableOpacity>
                                                </View>

                                                <View style={[styles.noteMetaColRight]}>
                                                    <Text style={styles.noteMetaLabel}>Updated By</Text>
                                                    <Text style={styles.noteMetaValue}>{note.updated_by || "HK Staff"}</Text>
                                                </View>
                                            </View>

                                            {Boolean(note.remarks) && (
                                                <View style={styles.noteRemarksRow}>
                                                    <Text style={styles.noteRemarksLabel}>Remarks</Text>
                                                    <Text style={styles.noteRemarksText}>{note.remarks}</Text>
                                                </View>
                                            )}

                                            {note.picture && (
                                                <View style={styles.notePictureRow}>
                                                    <TouchableOpacity
                                                        activeOpacity={0.9}
                                                        onPress={() => handleOpenPhotoPreview(note.picture)}
                                                    >
                                                        <Image source={{ uri: note.picture }} style={styles.notePictureImage} resizeMode="cover" />
                                                    </TouchableOpacity>
                                                </View>
                                            )}
                                        </View>
                                    )
                                })}
                            </View>
                        ) : (
                            <Text style={styles.emptyText}>No notes yet. Add one to start tracking.</Text>
                        )}

                        {roomNotesList.length > NOTES_ITEMS_PER_PAGE && (
                            <View style={styles.notesPaginationRow}>
                                <TouchableOpacity
                                    style={[styles.notesPageButton, notesCurrentPage === 1 && styles.notesPageButtonDisabled]}
                                    onPress={handleNotesPrevPage}
                                    disabled={notesCurrentPage === 1}
                                >
                                    <Text style={[styles.notesPageButtonText, notesCurrentPage === 1 && styles.notesPageButtonTextDisabled]}>Prev</Text>
                                </TouchableOpacity>

                                <Text style={styles.notesPageText}>Page {notesCurrentPage} / {notesTotalPages}</Text>

                                <TouchableOpacity
                                    style={[styles.notesPageButton, notesCurrentPage === notesTotalPages && styles.notesPageButtonDisabled]}
                                    onPress={handleNotesNextPage}
                                    disabled={notesCurrentPage === notesTotalPages}
                                >
                                    <Text style={[styles.notesPageButtonText, notesCurrentPage === notesTotalPages && styles.notesPageButtonTextDisabled]}>Next</Text>
                                </TouchableOpacity>
                            </View>
                        )}

                    </View>

                    <CustomModal
                        visible={newNoteModalVisible}
                        title="Add New Note"
                        message="Enter note details"
                        onClose={handleCloseNewNoteModal}
                        onConfirm={handleAddNote}
                        confirmText="Add"
                        cancelText="Cancel"
                        showCancel={true}
                        placement="center"
                        confirmButtonColor="#3A46B3"

                    >
                        <View style={styles.modalField}>
                            <Text style={styles.modalFieldLabel}>Attention</Text>
                            <TouchableOpacity
                                style={styles.modalSelectButton}
                                onPress={() => setAttentionSelectModalVisible(true)}
                                activeOpacity={0.85}
                            >
                                <Text
                                    style={[
                                        styles.modalSelectButtonText,
                                        !selectedAttentionDepartmentName && styles.modalSelectButtonPlaceholder,
                                    ]}
                                >
                                    {selectedAttentionDepartmentName || "Select department"}
                                </Text>
                                <Text style={styles.modalSelectButtonChevron}>▾</Text>
                            </TouchableOpacity>
                        </View>

                        <TextInput
                            style={styles.modalInput}
                            value={newNoteMessage}
                            onChangeText={setNewNoteMessage}
                            placeholder="Enter message..."
                            placeholderTextColor="#A0A5B8"
                            multiline
                            editable={true}
                            textAlignVertical="top"
                        />

                        <View style={styles.modalField}>
                            <Text style={styles.modalFieldLabel}>Picture</Text>
                            <TouchableOpacity style={styles.addPhotoButton} onPress={handlePickNotePhoto}>
                                <Text style={styles.addPhotoText}>📷 Upload Photo</Text>
                            </TouchableOpacity>
                            <Text style={styles.photoValueText} numberOfLines={1}>
                                {newNotePicture
                                    ? `Selected: ${newNotePicture.split("/").pop()}`
                                    : "No photo selected"}
                            </Text>
                            {Boolean(newNotePicture) && (
                                <TouchableOpacity
                                    activeOpacity={0.9}
                                    onPress={() => handleOpenPhotoPreview(newNotePicture)}
                                >
                                    <Image source={{ uri: newNotePicture }} style={styles.modalPhotoPreview} resizeMode="cover" />
                                </TouchableOpacity>
                            )}
                            {Boolean(newNotePicture) && (
                                <TouchableOpacity style={styles.removePhotoButton} onPress={() => setNewNotePicture("")}>
                                    <Text style={styles.removePhotoButtonText}>Remove photo</Text>
                                </TouchableOpacity>
                            )}
                        </View>

                        <View style={styles.modalField}>
                            <Text style={styles.modalFieldLabel}>Status</Text>
                            <View style={styles.modalStatusRow}>
                                {["Pending"].map((status) => (
                                    <TouchableOpacity
                                        key={status}
                                        style={[
                                            styles.modalStatusButton,
                                            newNoteStatus === status && styles.modalStatusButtonActive,
                                        ]}
                                        onPress={() => setNewNoteStatus(status)}
                                    >
                                        <Text
                                            style={[
                                                styles.modalStatusButtonText,
                                                newNoteStatus === status && styles.modalStatusButtonTextActive,
                                            ]}
                                        >
                                            {status}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    </CustomModal>

                    <CustomModal
                        visible={noteStatusModalVisible}
                        title="Select Note Status"
                        onClose={handleCloseNoteStatusModal}
                        showCancel={true}
                        placement="bottom"
                        confirmText="Apply"
                        cancelText="Cancel"
                        onConfirm={handleSelectNoteStatus}
                        confirmButtonColor="#3A46B3"
                    >
                        <View style={styles.statusList}>
                            {["Pending", "Ongoing", "Done"].map((status) => {
                                const isSelected = selectedNoteStatus === status;

                                return (
                                    <TouchableOpacity
                                        key={status}
                                        style={[
                                            styles.statusListItem,
                                            isSelected && styles.statusListItemActive,
                                        ]}
                                        onPress={() => setSelectedNoteStatus(status)}
                                    >
                                        <Text
                                            style={[
                                                styles.statusListText,
                                                isSelected && styles.statusListTextActive,
                                            ]}
                                        >
                                            {status}
                                        </Text>
                                        {isSelected && <Text style={styles.statusListCheck}>✓</Text>}
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                        {noteStatusHasChanged && (
                            <View style={styles.noteStatusRemarksSection}>
                                <Text style={styles.modalFieldLabel}>Remarks</Text>
                                <TextInput
                                    style={[styles.modalInput, styles.noteStatusRemarksInput]}
                                    value={noteStatusRemarks}
                                    onChangeText={setNoteStatusRemarks}
                                    placeholder="Add remarks for this status change"
                                    placeholderTextColor="#A0A5B8"
                                    multiline
                                    textAlignVertical="top"
                                />
                            </View>
                        )}
                    </CustomModal>

                    <CustomModal
                        visible={attentionSelectModalVisible}
                        title="Select Attention"
                        onClose={() => setAttentionSelectModalVisible(false)}
                        showCancel={false}
                        placement="bottom"
                        confirmText="Close"
                        onConfirm={() => setAttentionSelectModalVisible(false)}
                        confirmButtonColor="#3A46B3"
                    >
                        <View style={styles.statusList}>
                            {config.departments.map((department) => {
                                const isSelected = String(newNoteAttention) === String(department.id);
                                return (
                                    <TouchableOpacity
                                        key={department.id}
                                        style={[
                                            styles.statusListItem,
                                            isSelected && styles.statusListItemActive,
                                        ]}
                                        onPress={() => {
                                            setNewNoteAttention(department.id);
                                            setAttentionSelectModalVisible(false);
                                        }}
                                    >
                                        <Text
                                            style={[
                                                styles.statusListText,
                                                isSelected && styles.statusListTextActive,
                                            ]}
                                        >
                                            {department.name}
                                        </Text>
                                        {isSelected && (
                                            <Text style={styles.statusListCheck}>✓</Text>
                                        )}
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </CustomModal>
                    {/* <View style={styles.maintenanceCard}>
                        <View style={styles.maintenanceRow}>
                            <Text style={styles.maintenanceLabel}>Notify Maintenance</Text>
                            <TouchableOpacity
                                style={[
                                    styles.toggleSwitch,
                                    notifyMaintenance ? styles.toggleSwitchOn : styles.toggleSwitchOff,
                                ]}
                                onPress={handleToggleMaintenance}
                                activeOpacity={0.85}
                            >
                                <View style={styles.toggleThumb} />
                            </TouchableOpacity>
                        </View>
                    </View> */}

                    <View style={styles.historyCard}>
                        <Text style={styles.sectionTitle}>History</Text>
                        <View style={styles.historyHeaderRow}>
                            <Text style={[styles.historyHeaderText, styles.historyChangeCol]}>Change</Text>
                            <Text style={[styles.historyHeaderText, styles.historyValueCol]}>From</Text>
                            <Text style={[styles.historyHeaderText, styles.historyValueCol]}>To</Text>
                            <Text style={[styles.historyHeaderText, styles.historyWhenCol]}>When</Text>
                        </View>

                        {paginatedHistory.map((entry) => (
                            <View key={String(entry.id)} style={styles.historyDataRow}>
                                <Text style={[styles.historyCellText, styles.historyChangeCol]} numberOfLines={1}>{entry.change}</Text>
                                <Text style={[styles.historyCellText, styles.historyValueCol]} numberOfLines={1}>{entry.from}</Text>
                                <Text style={[styles.historyCellText, styles.historyValueCol]} numberOfLines={1}>{entry.to}</Text>
                                <Text style={[styles.historyCellText, styles.historyWhenCol]} numberOfLines={1}>{formatHistoryDate(entry.changedAt)}</Text>
                            </View>
                        ))}

                        {roomHistory.length === 0 && (
                            <Text style={styles.historyEmptyText}>No room changes recorded yet.</Text>
                        )}

                        {roomHistory.length > 0 && (
                            <View style={styles.historyPaginationRow}>
                                <TouchableOpacity
                                    style={[styles.historyPageButton, historyCurrentPage === 1 && styles.historyPageButtonDisabled]}
                                    onPress={handleHistoryPrevPage}
                                    disabled={historyCurrentPage === 1}
                                >
                                    <Text style={[styles.historyPageButtonText, historyCurrentPage === 1 && styles.historyPageButtonTextDisabled]}>Prev</Text>
                                </TouchableOpacity>

                                <Text style={styles.historyPageText}>Page {historyCurrentPage} / {historyTotalPages}</Text>

                                <TouchableOpacity
                                    style={[styles.historyPageButton, historyCurrentPage === historyTotalPages && styles.historyPageButtonDisabled]}
                                    onPress={handleHistoryNextPage}
                                    disabled={historyCurrentPage === historyTotalPages}
                                >
                                    <Text style={[styles.historyPageButtonText, historyCurrentPage === historyTotalPages && styles.historyPageButtonTextDisabled]}>Next</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>


                </ScrollView>
                <View style={styles.buttonRow}>
                    <TouchableOpacity
                        style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
                        onPress={handleSave}
                        disabled={isSaving || isCompleting}
                    >
                        <Text style={styles.saveButtonText}>{isSaving ? "Saving..." : "Save"}</Text>
                    </TouchableOpacity>

                </View>
                <Modal
                    visible={previewVisible}
                    transparent
                    animationType="fade"
                    onRequestClose={handleClosePhotoPreview}
                >
                    <TouchableOpacity style={styles.previewOverlay} activeOpacity={1} onPress={handleClosePhotoPreview}>
                        {Boolean(previewUri) && (
                            <Image source={{ uri: previewUri }} style={styles.previewImage} resizeMode="contain" />
                        )}
                        <Text style={styles.previewHint}>Tap anywhere to close</Text>
                    </TouchableOpacity>
                </Modal>
            </SafeAreaView>
        </Screen >
    );
}

const styles = StyleSheet.create({
    screenContainer: {
        ...GlobalStyleValues.appScreen,
    },
    safeArea: {
        ...GlobalStyleValues.appSafeArea,
    },
    header: {
        paddingTop: 15,
        paddingHorizontal: 24,
        paddingBottom: 24,
        paddingBottom: 20,
    },
    headerContent: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    headerSpacer: {
        width: 50,
    },
    backButton: {
        fontSize: 16,
        color: "#FFFFFF",
        fontWeight: "600",
        marginLeft: 2,
        letterSpacing: 0.2,
    },
    backButtonContainer: {
        flexDirection: "row",
        alignItems: "center",
        minHeight: 22,
    },
    brandBadge: {
        ...GlobalStyleValues.heroBrandBadge,
    },
    brandDot: {
        ...GlobalStyleValues.heroBrandDot,
    },
    brandText: {
        ...GlobalStyleValues.heroBrandText,
    },
    headerTitle: {
        ...GlobalStyleValues.heroHeaderTitle,
    },
    headerSubtitle: {
        ...GlobalStyleValues.heroHeaderSubtitle,
    },
    scrollView: {
        ...GlobalStyleValues.appScroll,
    },
    container: {
        flexGrow: 1,
        paddingHorizontal: 20,
        paddingBottom: 32,
    },
    roomHeader: {
        marginBottom: 16,
    },
    roomNumberTitle: {
        fontSize: 28,
        fontWeight: "700",
        color: "#1E2238",
    },
    roomTypeText: {
        fontSize: 14,
        color: "#5A5F7D",
        fontWeight: "500",
        marginTop: 4,
    },
    statusBanner: {
        marginTop: 10,
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: "center",
        marginBottom: 20,
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 3 },
        elevation: 3,
    },
    statusBannerText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
        letterSpacing: 1,
    },
    statusBannerHint: {
        color: "rgba(255,255,255,0.75)",
        fontSize: 11,
        fontWeight: "500",
        marginTop: 2,
    },
    statusList: {
        paddingVertical: 4,
    },
    statusListItem: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 12,
        paddingHorizontal: 4,
        borderBottomWidth: 1,
        borderBottomColor: "#F0F0F8",
    },
    statusListItemActive: {
        backgroundColor: "#F5F6FF",
        borderRadius: 8,
    },
    statusListDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginRight: 12,
    },
    statusListText: {
        flex: 1,
        fontSize: 14,
        color: "#1E2238",
        fontWeight: "500",
    },
    statusListTextActive: {
        fontWeight: "700",
        color: "#3A46B3",
    },
    statusListCheck: {
        fontSize: 14,
        color: "#3A46B3",
        fontWeight: "700",
    },
    manageHousekeepersButton: {
        marginTop: 12,
        alignSelf: "flex-end",
        backgroundColor: "#EEF2FF",
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    manageHousekeepersButtonText: {
        color: "#3A46B3",
        fontSize: 12,
        fontWeight: "700",
    },
    detailsCard: {
        ...GlobalStyleValues.elevatedCard,
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },
    sectionTitle: {
        ...GlobalStyleValues.sectionTitleSm,
        marginBottom: 12,
    },
    detailRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 8,
    },
    detailLabel: {
        ...GlobalStyleValues.fieldLabel,
    },
    detailValue: {
        fontSize: 12,
        color: "#1E2238",
        fontWeight: "700",
    },
    detailPickerButton: {
        ...GlobalStyleValues.textInput,
        flex: 1,
        marginLeft: 12,
        paddingHorizontal: 10,
        paddingVertical: 8,
    },
    detailPickerText: {
        fontSize: 13,
        color: "#1E2238",
        textAlign: "right",
        fontWeight: "600",
    },
    detailPickerPlaceholder: {
        color: "#A0A5B8",
    },
    detailColumnRow: {
        paddingVertical: 8,
    },
    detailNotesInput: {
        ...GlobalStyleValues.textInput,
        marginTop: 8,
        paddingHorizontal: 10,
        paddingVertical: 10,
        minHeight: 78,
    },
    viewConvoButton: {
        marginTop: 14,
        alignSelf: "flex-start",
        backgroundColor: "#EEF2FF",
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 10,
    },
    viewConvoButtonText: {
        color: "#3A46B3",
        fontSize: 12,
        fontWeight: "700",
    },
    divider: {
        height: 1,
        backgroundColor: "#EEF0FA",
        marginVertical: 8,
    },
    reasonCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: "#1E1B4B",
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
    },
    reasonRow: {
        flexDirection: "row",
        gap: 16,
    },
    reasonColumn: {
        flex: 1,
    },
    reasonLabel: {
        fontSize: 12,
        color: "#5A5F7D",
        fontWeight: "600",
        marginBottom: 4,
    },
    reasonValue: {
        fontSize: 14,
        color: "#1E2238",
        fontWeight: "600",
    },
    reasonInput: {
        borderWidth: 1,
        borderColor: "#E5E7F4",
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 7,
        fontSize: 13,
        color: "#1E2238",
        backgroundColor: "#F9FAFF",
        marginTop: 4,
    },
    inputError: {
        borderColor: "#E74C3C",
        backgroundColor: "#FFF5F5",
    },
    errorText: {
        fontSize: 11,
        color: "#E74C3C",
        fontWeight: "500",
        marginTop: 3,
    },
    requiredStar: {
        color: "#E74C3C",
        fontWeight: "700",
    },
    attentionCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: "#1E1B4B",
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
    },
    attentionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },
    addAttentionButton: {
        backgroundColor: "#EEF2FF",
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    addAttentionButtonText: {
        color: "#3A46B3",
        fontSize: 12,
        fontWeight: "700",
    },
    attentionItem: {
        backgroundColor: "#F9FAFF",
        borderRadius: 8,
        padding: 12,
        marginBottom: 10,
        borderLeftWidth: 4,
        borderLeftColor: "#F6A623",
    },
    attentionItemHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 10,
    },
    attentionMessage: {
        flex: 1,
        fontSize: 13,
        color: "#1E2238",
        fontWeight: "600",
        paddingRight: 8,
    },
    deleteButton: {
        width: 24,
        height: 24,
        justifyContent: "center",
        alignItems: "center",
    },
    deleteButtonText: {
        fontSize: 16,
        color: "#A0A5B8",
        fontWeight: "600",
    },
    attentionRow: {
        flexDirection: "row",
        gap: 12,
    },
    attentionRowCol: {
        flex: 1,
    },
    attentionLabel: {
        fontSize: 10,
        color: "#5A5F7D",
        fontWeight: "600",
        marginBottom: 4,
    },
    attentionValue: {
        fontSize: 11,
        color: "#1E2238",
        fontWeight: "500",
    },
    statusOptionsRow: {
        flexDirection: "row",
        gap: 6,
    },
    statusOption: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E5E7F4",
        borderRadius: 6,
        paddingVertical: 4,
        paddingHorizontal: 6,
        alignItems: "center",
    },
    statusOptionActive: {
        backgroundColor: "#D4E5F7",
        borderColor: "#3A46B3",
    },
    statusOptionText: {
        fontSize: 10,
        color: "#5A5F7D",
        fontWeight: "500",
    },
    statusOptionTextActive: {
        color: "#3A46B3",
        fontWeight: "700",
    },
    notesCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: "#1E1B4B",
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
    },
    notesHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },
    notesHeaderInfo: {
        flex: 1,
        marginRight: 10,
    },
    notesHeaderSubtitle: {
        marginTop: -6,
        color: "#7A7F9A",
        fontSize: 11,
        fontWeight: "500",
    },
    addNoteButton: {
        backgroundColor: "#EEF2FF",
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    addNoteButtonText: {
        color: "#3A46B3",
        fontSize: 12,
        fontWeight: "700",
    },
    notesList: {
        marginBottom: 12,
    },
    noteItem: {
        backgroundColor: "#F8FAFF",
        borderRadius: 10,
        padding: 12,
        marginBottom: 10,
        borderLeftWidth: 4,
        borderLeftColor: "#2EAE7E",
        borderWidth: 1,
        borderColor: "#EEF2FB",
    },
    noteItemHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
    },
    noteItemInfo: {
        flex: 1,
    },
    noteMessage: {
        fontSize: 14,
        color: "#1E2238",
        fontWeight: "700",
        lineHeight: 19,
    },
    noteAuxRow: {
        marginTop: 8,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
    },
    noteAttentionBadge: {
        fontSize: 11,
        color: "#D97706",
        fontWeight: "700",
        backgroundColor: "#FFF7ED",
        borderWidth: 1,
        borderColor: "#FED7AA",
        borderRadius: 999,
        paddingHorizontal: 8,
        paddingVertical: 3,
        marginBottom: 10
    },
    noteContent: {
        marginTop: 4,
        fontSize: 12,
        color: "#4B5565",
        fontWeight: "500",
        lineHeight: 17,
    },
    noteCreatedAt: {
        fontSize: 10,
        color: "#A0A5B8",
        fontWeight: "600",
        marginRight: 10
    },
    noteMetaRow: {
        justifyContent: "space-between",
        alignItems: "flex-start",
        flexDirection: "row",
        marginTop: 10,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: "#E9EDF7",
    },
    noteMetaCol: {
        flex: 1,
    },
    noteMetaColRight: {
        alignItems: "flex-end",
    },
    noteMetaLabel: {
        fontSize: 9,
        color: "#5A5F7D",
        fontWeight: "700",
        marginBottom: 6,
    },
    noteMetaValue: {
        fontSize: 12,
        color: "#1E2238",
        fontWeight: "500",
    },
    noteRemarksRow: {
        marginTop: 10,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: "#E9EDF7",
    },
    noteRemarksLabel: {
        fontSize: 10,
        color: "#5A5F7D",
        fontWeight: "700",
        marginBottom: 4,
    },
    noteRemarksText: {
        fontSize: 12,
        color: "#1E2238",
        fontWeight: "500",
        lineHeight: 18,
    },
    noteStatusButton: {

        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E5E7F4",
        borderRadius: 7,
        paddingVertical: 4,
        paddingHorizontal: 10,
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 8,
    },
    noteStatusButtonText: {
        fontSize: 12,
        color: "#5A5F7D",
        fontWeight: "600",
    },
    noteStatusButtonChevron: {
        color: "#6F7591",
        fontSize: 12,
        fontWeight: "700",
    },
    notePictureRow: {
        marginTop: 10,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: "#EEF0FA",
    },
    notePictureLabel: {
        fontSize: 10,
        color: "#5A5F7D",
        fontWeight: "500",
        marginBottom: 6,
    },
    notePictureImage: {
        width: "100%",
        height: 140,
        borderRadius: 8,
        backgroundColor: "#EEF0FA",
    },
    deleteNoteButton: {
        width: 28,
        height: 28,
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 14,
        backgroundColor: "#EEF1FA",
    },
    deleteNoteButtonText: {
        fontSize: 14,
        color: "#7A7F9A",
        fontWeight: "700",
    },
    modalInput: {
        borderWidth: 1,
        borderColor: "#E5E7F4",
        borderRadius: 8,
        padding: 12,
        minHeight: 100,
        fontSize: 13,
        color: "#1E2238",
        backgroundColor: "#F9FAFF",
        marginBottom: 12,
    },
    noteStatusRemarksInput: {
        minHeight: 88,
        marginBottom: 0,
    },
    modalField: {
        marginBottom: 12,
    },
    modalFieldLabel: {
        fontSize: 12,
        color: "#1E2238",
        fontWeight: "600",
        marginBottom: 8,
    },
    noteStatusRemarksSection: {
        marginTop: 12,
    },
    modalSelectButton: {
        borderWidth: 1,
        borderColor: "#E5E7F4",
        borderRadius: 8,
        paddingVertical: 10,
        paddingHorizontal: 12,
        backgroundColor: "#F9FAFF",
        flexDirection: "row",
        alignItems: "center",
    },
    modalSelectButtonText: {
        flex: 1,
        color: "#1E2238",
        fontSize: 13,
        fontWeight: "600",
    },
    modalSelectButtonPlaceholder: {
        color: "#A0A5B8",
    },
    modalSelectButtonChevron: {
        color: "#7A7F9A",
        fontSize: 13,
        fontWeight: "700",
        marginLeft: 8,
    },
    noteCheckbox: {
        width: 32,
        height: 32,
        borderWidth: 2,
        borderColor: "#E5E7F4",
        borderRadius: 6,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F9FAFF",
    },
    noteCheckboxChecked: {
        borderColor: "#2EAE7E",
        backgroundColor: "#E8F7F3",
    },
    noteCheckmarkText: {
        fontSize: 18,
        color: "#2EAE7E",
        fontWeight: "700",
    },
    modalStatusRow: {
        flexDirection: "row",
        gap: 8,
        flexWrap: "wrap",
    },
    modalStatusButton: {
        minWidth: "47%",
        backgroundColor: "#F9FAFF",
        borderWidth: 1,
        borderColor: "#E5E7F4",
        borderRadius: 6,
        paddingVertical: 8,
        paddingHorizontal: 10,
        alignItems: "center",
    },
    modalStatusButtonActive: {
        backgroundColor: "#D4E5F7",
        borderColor: "#3A46B3",
    },
    modalStatusButtonText: {
        fontSize: 11,
        color: "#5A5F7D",
        fontWeight: "600",
    },
    modalStatusButtonTextActive: {
        color: "#3A46B3",
        fontWeight: "700",
    },
    emptyText: {
        fontSize: 12,
        color: "#A0A5B8",
        fontStyle: "italic",
        marginBottom: 12,
    },
    notesInput: {
        borderWidth: 1,
        borderColor: "#EEF0FA",
        borderRadius: 8,
        padding: 12,
        minHeight: 100,
        marginBottom: 12,
        fontSize: 14,
        color: "#1E2238",
        backgroundColor: "#F9FAFF",
    },
    addPhotoButton: {
        paddingVertical: 8,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#2EAE7E",
        borderRadius: 8,
        paddingHorizontal: 12,
    },
    addPhotoText: {
        color: "#2EAE7E",
        fontSize: 12,
        fontWeight: "600",
    },
    photoValueText: {
        marginTop: 8,
        fontSize: 11,
        color: "#5A5F7D",
        fontWeight: "500",
    },
    modalPhotoPreview: {
        marginTop: 8,
        width: "100%",
        height: 140,
        borderRadius: 8,
        backgroundColor: "#EEF0FA",
    },
    removePhotoButton: {
        marginTop: 8,
        alignSelf: "flex-start",
        paddingVertical: 4,
    },
    removePhotoButtonText: {
        color: "#D64B4B",
        fontSize: 12,
        fontWeight: "600",
    },
    previewOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.9)",
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 16,
    },
    previewImage: {
        width: "100%",
        height: "82%",
    },
    previewHint: {
        marginTop: 12,
        color: "#FFFFFF",
        fontSize: 12,
        fontWeight: "500",
    },
    maintenanceCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: "#1E1B4B",
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
    },
    maintenanceRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    maintenanceLabel: {
        fontSize: 14,
        color: "#1E2238",
        fontWeight: "600",
    },
    historyCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: "#1E1B4B",
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
    },
    historyHeaderRow: {
        flexDirection: "row",
        borderBottomWidth: 1,
        borderBottomColor: "#EEF0FA",
        paddingBottom: 8,
        marginBottom: 6,
    },
    historyDataRow: {
        flexDirection: "row",
        borderBottomWidth: 1,
        borderBottomColor: "#F5F6FB",
        paddingVertical: 8,
    },
    historyHeaderText: {
        fontSize: 11,
        color: "#5A5F7D",
        fontWeight: "700",
    },
    historyCellText: {
        fontSize: 11,
        color: "#1E2238",
        fontWeight: "500",
    },
    historyChangeCol: {
        flex: 1.2,
        paddingRight: 8,
    },
    historyValueCol: {
        flex: 1,
        paddingRight: 8,
    },
    historyWhenCol: {
        flex: 1.1,
    },
    historyEmptyText: {
        marginTop: 8,
        fontSize: 12,
        color: "#8B90A6",
    },
    notesPaginationRow: {
        marginTop: 12,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    notesPageButton: {
        borderWidth: 1,
        borderColor: "#3A46B3",
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 6,
        backgroundColor: "#FFFFFF",
    },
    notesPageButtonDisabled: {
        borderColor: "#CDD1E4",
        backgroundColor: "#F1F3FA",
    },
    notesPageButtonText: {
        fontSize: 11,
        fontWeight: "700",
        color: "#3A46B3",
    },
    notesPageButtonTextDisabled: {
        color: "#A3A8C0",
    },
    notesPageText: {
        fontSize: 11,
        color: "#5A5F7D",
        fontWeight: "600",
    },
    historyPaginationRow: {
        marginTop: 12,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    historyPageButton: {
        borderWidth: 1,
        borderColor: "#3A46B3",
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 6,
        backgroundColor: "#FFFFFF",
    },
    historyPageButtonDisabled: {
        borderColor: "#CDD1E4",
        backgroundColor: "#F1F3FA",
    },
    historyPageButtonText: {
        fontSize: 11,
        fontWeight: "700",
        color: "#3A46B3",
    },
    historyPageButtonTextDisabled: {
        color: "#A3A8C0",
    },
    historyPageText: {
        fontSize: 11,
        color: "#5A5F7D",
        fontWeight: "600",
    },
    toggleSwitch: {
        width: 50,
        height: 28,
        borderRadius: 14,
        justifyContent: "center",
        paddingHorizontal: 3,
    },
    toggleSwitchOn: {
        backgroundColor: "#2EAE7E",
        alignItems: "flex-end",
    },
    toggleSwitchOff: {
        backgroundColor: "#D7DDF0",
        alignItems: "flex-start",
    },
    toggleThumb: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: "#FFFFFF",
    },
    buttonRow: {
        flexDirection: "row",
        gap: 12,
        marginBottom: 20,
        marginTop: 10,
        paddingHorizontal: 20,
    },
    saveButton: {
        flex: 1,
        backgroundColor: "#2EAE7E",
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: "center",
    },
    saveButtonDisabled: {
        backgroundColor: "#9CCEBE",
    },
    saveButtonText: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "700",
    },
    completeButton: {
        flex: 1,
        backgroundColor: "#F6F7FB",
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#5A5F7D",
    },
    completeButtonDisabled: {
        borderColor: "#A7ADBE",
        backgroundColor: "#ECEEF5",
    },
    completeButtonText: {
        color: "#5A5F7D",
        fontSize: 14,
        fontWeight: "700",
    },
});

