import { useState } from "react";
import { ScrollView, StyleSheet, Text, View, TouchableOpacity, TextInput } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import Screen from "../../../components/layout/Screen";
import CustomModal from "../../../components/ui/Modal";
import { useHousekeepingController } from "./controllers/HousekeepingController";
import { useRelativeNow } from "../../presentation/hooks/useRelativeNow";
import { formatEditedAt } from "../../../utils/formatEditedAt";
import { GlobalStyleValues } from "../../../theme/GlobalStyles";

const getQuarterStatusPillStyle = (color) => [
    styles.statusPill,
    styles.quarterWidth,
    { backgroundColor: color },
];

export default function HousekeepingScreen() {
    const navigation = useNavigation();
    const nowTimestamp = useRelativeNow();

    const {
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
        handleNewRoomNumberChange,
        handleNewRoomTypeChange,
        handleAddRoom,
        handleMetricsPress
    } = useHousekeepingController();
    console.log("metrics", metrics);

    return (
        <Screen style={styles.screenContainer}>
            <ScrollView style={styles.scrollView} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
                <LinearGradient colors={["#2E2F7E", "#3A46B3"]} style={styles.header}>
                    <TouchableOpacity
                        style={styles.historyButton}
                        onPress={() => navigation.navigate("RoomHistory")}
                    >
                        <Text style={styles.historyButtonText}>History</Text>
                    </TouchableOpacity>
                    <View style={styles.brandRow}>
                        <View style={styles.brandBadge}>
                            <View style={styles.brandDot} />
                            <Text style={styles.brandText}>NOVUSOFT</Text>
                        </View>
                    </View>
                    <Text style={styles.headerTitle}>Housekeeping</Text>
                    <Text style={styles.headerSubtitle}>Monitor room readiness, cleaning progress, and inspections.</Text>
                </LinearGradient>

                <View style={styles.cardsGrid}>
                    {metrics.map((item) => (
                        <TouchableOpacity key={item.label} style={styles.metricCard} onPress={() => handleMetricsPress(item)}>
                            <View style={styles.metricHeader}>
                                <Text style={styles.metricLabel}>{item.label}</Text>
                                <View style={[styles.metricIcon, styles[`icon_${item.icon}`]]} />
                            </View>
                            <Text style={styles.metricValue}>{item.value}</Text>
                            <View style={styles.deltaRow}>
                                <View style={styles.deltaDot} />
                                <Text style={styles.metricDelta}>{item.delta}</Text>
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={styles.tableCard}>
                    <Text style={styles.tableTitle}>Recent Changes</Text>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search recent room, type, or status"
                        placeholderTextColor="#9AA0BC"
                        value={recentSearchQuery}
                        onChangeText={handleRecentSearchChange}
                    />
                    <View style={styles.controlsRow}>
                        <View style={styles.filterRow}>
                            {recentStatusOptions.map((statusOption) => (
                                <TouchableOpacity
                                    key={`recent-${statusOption}`}
                                    style={[
                                        styles.filterChip,
                                        recentSelectedStatus === statusOption && styles.filterChipActive,
                                    ]}
                                    onPress={() => handleRecentStatusFilterChange(statusOption)}
                                >
                                    <Text
                                        style={[
                                            styles.filterChipText,
                                            recentSelectedStatus === statusOption && styles.filterChipTextActive,
                                        ]}
                                    >
                                        {statusOption}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        <TouchableOpacity style={styles.sortButton} onPress={toggleRecentSortDirection}>
                            <Text style={styles.sortButtonText}>Latest Edited {recentSortDirection === "desc" ? "↓" : "↑"}</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.tableHeader}>
                        <Text style={[styles.tableHeaderText, styles.quarterWidth]}>Room</Text>
                        <Text style={[styles.tableHeaderText, styles.quarterWidth]}>Type</Text>
                        <Text style={[styles.tableHeaderText, styles.quarterWidth]}>Status</Text>
                        <Text style={[styles.tableHeaderText, styles.quarterWidth]}>Edited At</Text>
                    </View>
                    {recentPaginatedRooms.map((room) => (
                        <View key={room.number} style={styles.tableRow}>
                            <Text style={[styles.roomNumber, styles.quarterWidth]}>{room.number}</Text>
                            <Text style={[styles.roomType, styles.quarterWidth]}>{room.type}</Text>
                            <View style={getQuarterStatusPillStyle(room.color)}>
                                <Text style={styles.statusText}>{room.status}</Text>
                            </View>
                            <Text style={styles.editedAtText}>{formatEditedAt(room.lastEditedAt || room.updatedAt, nowTimestamp)}</Text>
                        </View>
                    ))}
                    {recentPaginatedRooms.length === 0 && (
                        <View style={styles.emptyStateRow}>
                            <Text style={styles.emptyStateText}>No recent status matches your search and filters.</Text>
                        </View>
                    )}
                    <View style={styles.paginationRow}>
                        <TouchableOpacity
                            style={[styles.pageButton, recentCurrentSafePage === 1 && styles.pageButtonDisabled]}
                            onPress={goToPreviousRecentPage}
                            disabled={recentCurrentSafePage === 1}
                        >
                            <Text style={[styles.pageButtonText, recentCurrentSafePage === 1 && styles.pageButtonTextDisabled]}>Prev</Text>
                        </TouchableOpacity>
                        <Text style={styles.pageText}>Page {recentCurrentSafePage} / {recentTotalPages}</Text>
                        <TouchableOpacity
                            style={[styles.pageButton, recentCurrentSafePage === recentTotalPages && styles.pageButtonDisabled]}
                            onPress={goToNextRecentPage}
                            disabled={recentCurrentSafePage === recentTotalPages}
                        >
                            <Text style={[styles.pageButtonText, recentCurrentSafePage === recentTotalPages && styles.pageButtonTextDisabled]}>Next</Text>
                        </TouchableOpacity>
                    </View>
                </View>
                <View style={styles.tableCard}>
                    <Text style={styles.tableTitle}>Room List</Text>
                    {/* <View style={styles.addRoomRow}>
                        <TextInput
                            style={[styles.searchInput, styles.addRoomInput]}
                            placeholder="Room #"
                            placeholderTextColor="#9AA0BC"
                            value={newRoomNumber}
                            onChangeText={handleNewRoomNumberChange}
                        />
                        <TextInput
                            style={[styles.searchInput, styles.addRoomInput]}
                            placeholder="Type"
                            placeholderTextColor="#9AA0BC"
                            value={newRoomType}
                            onChangeText={handleNewRoomTypeChange}
                        />
                        <TouchableOpacity
                            style={[styles.addRoomButton, isAddingRoom && styles.addRoomButtonDisabled]}
                            onPress={handleAddRoom}
                            disabled={isAddingRoom}
                        >
                            <Text style={styles.addRoomButtonText}>{isAddingRoom ? "Adding..." : "Add"}</Text>
                        </TouchableOpacity>
                    </View> */}
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search room, type, or status"
                        placeholderTextColor="#9AA0BC"
                        value={searchQuery}
                        onChangeText={handleSearchChange}
                    />
                    <View style={styles.controlsRow}>
                        <View style={styles.filterRow}>
                            {statusOptions.map((statusOption) => (
                                <TouchableOpacity
                                    key={statusOption}
                                    style={[
                                        styles.filterChip,
                                        selectedStatus === statusOption && styles.filterChipActive,
                                    ]}
                                    onPress={() => handleStatusFilterChange(statusOption)}
                                >
                                    <Text
                                        style={[
                                            styles.filterChipText,
                                            selectedStatus === statusOption && styles.filterChipTextActive,
                                        ]}
                                    >
                                        {statusOption}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        <TouchableOpacity style={styles.sortButton} onPress={toggleSortDirection}>
                            <Text style={styles.sortButtonText}>Sort: Room {sortDirection === "asc" ? "↑" : "↓"}</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.tableHeader}>
                        <Text style={[styles.tableHeaderText, styles.quarterWidth]}>Room</Text>
                        <Text style={[styles.tableHeaderText, styles.quarterWidth]}>Type</Text>
                        <Text style={[styles.tableHeaderText, styles.quarterWidth]}>Status</Text>
                        <Text style={[styles.tableHeaderText, styles.quarterWidth]}>Action</Text>
                    </View>
                    {paginatedRooms.map((room) => (
                        <View key={room.number + "list"} style={styles.tableRow}>
                            <Text style={[styles.roomNumber, styles.quarterWidth]}>{room.number}</Text>
                            <Text style={[styles.roomType, styles.quarterWidth]}>{room.type}</Text>
                            <View style={getQuarterStatusPillStyle(room.color)}>
                                <Text style={styles.statusText}>{room.status}</Text>
                            </View>
                            <View style={styles.rowActions}>
                                <TouchableOpacity style={styles.compactActionButton} onPress={() => handleInspect(room)}>
                                    <Text style={styles.actionButtonText}>Inspect</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))}
                    {paginatedRooms.length === 0 && (
                        <View style={styles.emptyStateRow}>
                            <Text style={styles.emptyStateText}>No rooms match your search and filters.</Text>
                        </View>
                    )}
                    <View style={styles.paginationRow}>
                        <TouchableOpacity
                            style={[styles.pageButton, currentSafePage === 1 && styles.pageButtonDisabled]}
                            onPress={goToPreviousPage}
                            disabled={currentSafePage === 1}
                        >
                            <Text style={[styles.pageButtonText, currentSafePage === 1 && styles.pageButtonTextDisabled]}>Prev</Text>
                        </TouchableOpacity>
                        <Text style={styles.pageText}>Page {currentSafePage} / {totalPages}</Text>
                        <TouchableOpacity
                            style={[styles.pageButton, currentSafePage === totalPages && styles.pageButtonDisabled]}
                            onPress={goToNextPage}
                            disabled={currentSafePage === totalPages}
                        >
                            <Text style={[styles.pageButtonText, currentSafePage === totalPages && styles.pageButtonTextDisabled]}>Next</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView >
        </Screen >
    );
}

const styles = StyleSheet.create({
    screenContainer: {
        ...GlobalStyleValues.appScreen,
    },
    scrollView: {
        ...GlobalStyleValues.appScroll,
    },
    container: {
        ...GlobalStyleValues.appScrollContent,
    },
    header: {
        ...GlobalStyleValues.heroHeader,
        position: "relative",
    },
    brandRow: {
        ...GlobalStyleValues.heroBrandRow,
    },
    brandBadge: {
        ...GlobalStyleValues.heroBrandBadge,
    },
    historyButton: {
        position: "absolute",
        top: 15,
        right: 24,
        borderWidth: 1,
        borderColor: "#D7DDF9",
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: "rgba(255,255,255,0.12)",
    },
    historyButtonText: {
        color: "#FFFFFF",
        fontSize: 12,
        fontWeight: "700",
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
    cardsGrid: {
        paddingHorizontal: 20,
        marginTop: -16,
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
    },
    metricCard: {
        ...GlobalStyleValues.elevatedCard,
        borderRadius: 16,
        padding: 16,
        width: "48%",
        marginBottom: 14,
    },
    metricHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    metricLabel: {
        fontSize: 12,
        color: "#5A5F7D",
        fontWeight: "600",
        flex: 1,
        marginRight: 6,
    },
    metricIcon: {
        width: 22,
        height: 22,
        borderRadius: 6,
        backgroundColor: "#EEF0FA",
    },
    icon_grid: {
        backgroundColor: "#E8EDFF",
    },
    icon_bed: {
        backgroundColor: "#E5E9FF",
    },
    icon_clean: {
        backgroundColor: "#E1F6EE",
    },
    icon_alert: {
        backgroundColor: "#FCE8DD",
    },
    metricValue: {
        marginTop: 6,
        fontSize: 20,
        color: "#1E2238",
        fontWeight: "700",
    },
    deltaRow: {
        marginTop: 8,
        flexDirection: "row",
        alignItems: "center",
    },
    deltaDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: "#21C48B",
    },
    metricDelta: {
        marginLeft: 6,
        fontSize: 11,
        color: "#21C48B",
        fontWeight: "600",
    },
    tableCard: {
        ...GlobalStyleValues.elevatedCard,
        marginTop: 12,
        marginHorizontal: 20,
        borderRadius: 16,
        padding: 16,
    },
    tableTitle: {
        ...GlobalStyleValues.sectionTitleSm,
        marginBottom: 12,
    },
    addRoomRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10,
    },
    addRoomInput: {
        flex: 1,
        marginBottom: 0,
        marginRight: 8,
    },
    addRoomButton: {
        backgroundColor: "#3A46B3",
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
    },
    addRoomButtonDisabled: {
        backgroundColor: "#A7AEDF",
    },
    addRoomButtonText: {
        color: "#FFFFFF",
        fontSize: 12,
        fontWeight: "700",
    },
    searchInput: {
        ...GlobalStyleValues.textInput,
        borderRadius: 10,
        paddingVertical: 8,
        fontSize: 12,
        marginBottom: 10,
    },
    controlsRow: {
        marginBottom: 12,
    },
    filterRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        marginBottom: 8,
    },
    filterChip: {
        borderWidth: 1,
        borderColor: "#D7DBEF",
        borderRadius: 12,
        paddingHorizontal: 10,
        paddingVertical: 4,
        marginRight: 6,
        marginBottom: 6,
        backgroundColor: "#FFFFFF",
    },
    filterChipActive: {
        backgroundColor: "#3A46B3",
        borderColor: "#3A46B3",
    },
    filterChipText: {
        fontSize: 11,
        color: "#5A5F7D",
        fontWeight: "600",
    },
    filterChipTextActive: {
        color: "#FFFFFF",
    },
    sortButton: {
        alignSelf: "flex-start",
        borderWidth: 1,
        borderColor: "#D7DBEF",
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 6,
        backgroundColor: "#FFFFFF",
    },
    sortButtonText: {
        fontSize: 11,
        color: "#3A46B3",
        fontWeight: "700",
    },
    tableHeader: {
        flexDirection: "row",
        marginBottom: 10,
        justifyContent: "flex-start",
    },
    tableHeaderText: {
        fontSize: 11,
        color: "#7A7F9A",
        fontWeight: "600",
        width: "30%",
        textAlign: "center",
    },
    tableRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 6,
        justifyContent: "flex-start",
    },
    quarterWidth: {
        width: "25%",
    },
    quarterCenter: {
        width: "25%",
        alignItems: "center",
    },
    roomNumber: {
        width: "30%",
        fontSize: 12,
        color: "#1E2238",
        fontWeight: "700",
    },
    roomType: {
        width: "30%",
        fontSize: 12,
        color: "#5A5F7D",
        fontWeight: "600",
    },
    editedAtText: {
        width: "25%",
        fontSize: 11,
        color: "#5A5F7D",
        fontWeight: "600",
        textAlign: "center",
    },
    statusPill: {
        width: "35%",
        borderRadius: 10,
        paddingVertical: 4,
        alignItems: "center",
    },
    statusText: {
        color: "#FFFFFF",
        fontSize: 11,
        fontWeight: "700",
    },
    actionButtonText: {
        fontSize: 11,
        color: "#16A085",
        fontWeight: "600",
        paddingVertical: 4,
        paddingHorizontal: 8,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: "#16A085",
        overflow: "hidden",
    },
    rowActions: {
        width: "25%",
        alignItems: "center",
    },
    compactActionButton: {
        marginVertical: 2,
    },
    emptyStateRow: {
        paddingVertical: 12,
        ...GlobalStyleValues.centeredContent,
    },
    emptyStateText: {
        fontSize: 12,
        color: "#7A7F9A",
        fontWeight: "600",
    },
    paginationRow: {
        marginTop: 10,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    pageButton: {
        borderWidth: 1,
        borderColor: "#3A46B3",
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 6,
        backgroundColor: "#FFFFFF",
    },
    pageButtonDisabled: {
        borderColor: "#CDD1E4",
        backgroundColor: "#F1F3FA",
    },
    pageButtonText: {
        fontSize: 11,
        fontWeight: "700",
        color: "#3A46B3",
    },
    pageButtonTextDisabled: {
        color: "#A3A8C0",
    },
    pageText: {
        fontSize: 11,
        color: "#5A5F7D",
        fontWeight: "600",
    },
});
