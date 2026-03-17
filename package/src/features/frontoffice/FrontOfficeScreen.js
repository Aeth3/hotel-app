import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
    TouchableOpacity,
    RefreshControl,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Screen from "../../../components/layout/Screen";
import { useNavigation } from "@react-navigation/native";
import { useFrontOfficeController } from "./controllers/FrontOfficeController";
import { GlobalStyleValues } from "../../../theme/GlobalStyles";

export default function FrontOfficeScreen() {
    const navigation = useNavigation();
    const {
        guests,
        summary,
        recentActivity,
        quickFilterOptions,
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
        refreshFrontOfficeData,
    } = useFrontOfficeController();

    const confirmCheckOut = (guest) => {
        Alert.alert(
            "Confirm Check-Out",
            `Check out ${guest.name} from room ${guest.roomNumber}?`,
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Check-Out",
                    style: "destructive",
                    onPress: async () => {
                        const isSuccess = await handleGuestCheckOut(guest);
                        if (isSuccess) {
                            Alert.alert("Check-Out Complete", `${guest.name} has been checked out successfully.`);
                        } else {
                            Alert.alert("Check-Out Failed", "Unable to complete check-out right now. Please try again.");
                        }
                    },
                },
            ]
        );
    };

    return (
        <Screen style={styles.screenContainer}>
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.container}
                showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refreshFrontOfficeData} />}
            >
                <LinearGradient colors={["#2E2F7E", "#3A46B3"]} style={styles.header}>
                    <View style={styles.brandRow}>
                        <View style={styles.brandBadge}>
                            <View style={styles.brandDot} />
                            <Text style={styles.brandText}>NOVUSOFT</Text>
                        </View>
                    </View>
                    <Text style={styles.headerTitle}>Front Office</Text>
                    <Text style={styles.headerSubtitle}>Manage arrivals, in-house guests, and departures efficiently.</Text>

                    {/* <View style={styles.quickActionsRow}>
                        <TouchableOpacity style={styles.newCheckInButton} onPress={() => navigation.navigate("CheckIn")}>
                            <Text style={styles.newCheckInText}>+ New Check-In</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.secondaryActionButton, styles.secondaryActionButtonSpacing]} onPress={() => navigation.navigate("Housekeeping")}>
                            <Text style={styles.secondaryActionText}>Housekeeping</Text>
                        </TouchableOpacity>
                    </View> */}
                </LinearGradient>

                <View style={styles.cardsGrid}>
                    <View style={styles.summaryRow}>
                        <TouchableOpacity
                            style={[styles.metricCard, styles.metricCardSpacing]}
                            onPress={() => navigation.navigate("GuestList", { type: "ActiveGuests" })}
                            activeOpacity={0.75}
                        >
                            <Text style={styles.metricLabel}>Active Guests</Text>
                            <Text style={styles.metricValue}>{summary.activeGuests}</Text>
                            <Text style={styles.metricTap}>Tap to view →</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.metricCard}
                            onPress={() => navigation.navigate("GuestList", { type: "OccupiedRooms" })}
                            activeOpacity={0.75}
                        >
                            <Text style={styles.metricLabel}>Occupied Rooms</Text>
                            <Text style={styles.metricValue}>{summary.occupiedRooms}</Text>
                            <Text style={styles.metricTap}>Tap to view →</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.summaryRow}>
                        <TouchableOpacity
                            style={[styles.metricCard, styles.metricCardSpacing]}
                            onPress={() => navigation.navigate("GuestList", { type: "VacantRooms" })}
                            activeOpacity={0.75}
                        >
                            <Text style={styles.metricLabel}>Vacant Rooms</Text>
                            <Text style={styles.metricValue}>{summary.vacantRooms}</Text>
                            <Text style={styles.metricTap}>Tap to view →</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.metricCard}
                            onPress={() => navigation.navigate("GuestList", { type: "DueCheckOut" })}
                            activeOpacity={0.75}
                        >
                            <Text style={styles.metricLabel}>Due Check-Out</Text>
                            <Text style={styles.metricValue}>{summary.dueCheckOut}</Text>
                            <Text style={styles.metricTap}>Tap to view →</Text>
                        </TouchableOpacity>
                    </View>

                    {/* <View style={styles.operationsCard}>
                        <Text style={styles.detailsTitle}>Today’s Operations</Text>
                        <View style={styles.operationsRow}>
                            <View style={[styles.operationItem, styles.operationItemSpacing]}>
                                <Text style={styles.operationLabel}>Arrivals Today</Text>
                                <Text style={styles.operationValue}>{summary.arrivalsToday}</Text>
                            </View>
                            <View style={styles.operationItem}>
                                <Text style={styles.operationLabel}>Departures Today</Text>
                                <Text style={styles.operationValue}>{summary.departuresToday}</Text>
                            </View>
                        </View>
                    </View> */}

                    <View style={styles.filtersCard}>
                        {/* <View style={styles.filterHeaderRow}>
                            <Text style={styles.detailsTitle}>Shift View</Text>

                        </View>
                        <View style={styles.quickFilterRow}>
                            {quickFilterOptions.map((filter) => {
                                const isActive = selectedQuickFilter === filter;
                                return (
                                    <TouchableOpacity
                                        key={filter}
                                        style={[
                                            styles.quickFilterChip,
                                            isActive ? styles.quickFilterChipActive : null,
                                        ]}
                                        onPress={() => handleQuickFilterChange(filter)}
                                    >
                                        <Text style={[styles.quickFilterText, isActive ? styles.quickFilterTextActive : null]}>{filter}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View> */}
                        <View style={styles.filterHeaderRow}>
                            <Text style={styles.detailsTitle}>Guest Search</Text>
                            <TouchableOpacity style={styles.clearFiltersButton} onPress={handleClearFilters}>
                                <Text style={styles.clearFiltersText}>Clear Filters</Text>
                            </TouchableOpacity>
                        </View>
                        <TextInput
                            placeholder="Search by guest, room, or note"
                            placeholderTextColor="#9AA1B3"
                            style={styles.searchInput}
                            value={searchQuery}
                            onChangeText={handleSearchChange}
                        />

                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.statusTabsRow}>
                            {statusOptions.map((status) => {
                                const isActive = selectedStatus === status;
                                return (
                                    <TouchableOpacity
                                        key={status}
                                        style={[styles.statusFilterChip, isActive ? styles.statusFilterChipActive : null]}
                                        onPress={() => handleStatusFilterChange(status)}
                                    >
                                        <Text style={[styles.statusFilterText, isActive ? styles.statusFilterTextActive : null]}>{status}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </ScrollView>
                    </View>

                    <View style={styles.guestsCard}>
                        <View style={styles.guestListHeader}>
                            <Text style={styles.detailsTitle}>Current Guests</Text>
                            {isLoading ? <ActivityIndicator size="small" color="#3A46B3" /> : null}
                        </View>

                        {guests.length === 0 ? (
                            <View style={styles.emptyState}>
                                <Text style={styles.emptyStateTitle}>No guests found</Text>
                                <Text style={styles.emptyStateBody}>Try another search/filter or create a new check-in.</Text>
                            </View>
                        ) : (
                            guests.map((guest) => (
                                <View key={guest.id} style={styles.guestRow}>
                                    <View style={styles.guestInfo}>
                                        <Text style={styles.guestName}>{guest.name}</Text>
                                        <Text style={styles.guestRoom}>{guest.room}</Text>
                                        <View style={styles.noteRow}>
                                            <View style={styles.noteDot} />
                                            <Text style={[styles.guestNote, { color: guest.noteColor }]}>
                                                {guest.note || "No notes"}
                                            </Text>
                                        </View>

                                        <View style={styles.guestActionsRow}>
                                            <TouchableOpacity
                                                style={[styles.guestActionButton, styles.guestActionButtonSpacing]}
                                                onPress={() => navigation.navigate("RoomDetail", { room: guest.roomPayload })}
                                            >
                                                <Text style={styles.guestActionText}>View Room</Text>
                                            </TouchableOpacity>
                                            {/* <TouchableOpacity
                                                style={styles.guestActionButton}
                                                onPress={() => navigation.navigate("CheckIn", { roomNumber: guest.roomNumber })}
                                            >
                                                <Text style={styles.guestActionText}>New Check-In</Text>
                                            </TouchableOpacity> */}
                                            {/* <TouchableOpacity
                                                style={[styles.guestActionButton, styles.checkoutActionButton]}
                                                onPress={() => confirmCheckOut(guest)}
                                                disabled={checkingOutGuestId === guest.id}
                                            >
                                                <Text style={styles.checkoutActionText}>
                                                    {checkingOutGuestId === guest.id ? "Checking Out..." : "Check-Out"}
                                                </Text>
                                            </TouchableOpacity> */}
                                        </View>
                                    </View>
                                    <View
                                        style={[
                                            styles.statusPill,
                                            { backgroundColor: guest.tag.color },
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.statusText,
                                                guest.tag.text ? { color: guest.tag.text } : null,
                                            ]}
                                        >
                                            {guest.tag.label}
                                        </Text>
                                    </View>
                                </View>
                            ))
                        )}
                    </View>

                    <View style={styles.activityCard}>
                        <Text style={styles.detailsTitle}>Front Office Activity</Text>
                        {recentActivity.length === 0 ? (
                            <Text style={styles.activityEmptyText}>No recent activity available.</Text>
                        ) : (
                            recentActivity.map((entry) => (
                                <View key={entry.id} style={styles.activityRow}>
                                    <View style={styles.activityLeft}>
                                        <Text style={styles.activityTitle}>{entry.action}</Text>
                                        <Text style={styles.activityMeta}>{entry.guestName} • Room {entry.roomNumber}</Text>
                                    </View>
                                    <Text style={styles.activityDate}>{entry.displayDate}</Text>
                                </View>
                            ))
                        )}
                    </View>
                </View>
            </ScrollView>
        </Screen>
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
    cardsGrid: {
        paddingHorizontal: 20,
        marginTop: -16,
    },
    header: {
        ...GlobalStyleValues.heroHeader,
    },
    brandRow: {
        ...GlobalStyleValues.heroBrandRow,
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
    newCheckInButton: {
        backgroundColor: "rgba(255,255,255,0.2)",
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.4)",
    },
    newCheckInText: {
        color: "#FFFFFF",
        fontSize: 12,
        fontWeight: "700",
    },
    headerTitle: {
        ...GlobalStyleValues.heroHeaderTitle,
    },
    headerSubtitle: {
        ...GlobalStyleValues.heroHeaderSubtitle,
    },
    quickActionsRow: {
        marginTop: 14,
        flexDirection: "row",
        alignItems: "center",
    },
    secondaryActionButtonSpacing: {
        marginLeft: 10,
    },
    secondaryActionButton: {
        backgroundColor: "rgba(255,255,255,0.1)",
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.3)",
    },
    secondaryActionText: {
        color: "#FFFFFF",
        fontSize: 12,
        fontWeight: "700",
    },
    summaryRow: {
        flexDirection: "row",
        marginBottom: 12,
    },
    metricCardSpacing: {
        marginRight: 12,
    },
    metricCard: {
        ...GlobalStyleValues.elevatedCard,
        borderRadius: 16,
        padding: 16,
        flex: 1,
    },
    metricLabel: {
        fontSize: 12,
        color: "#5A5F7D",
        fontWeight: "600",
    },
    metricValue: {
        marginTop: 6,
        color: "#1E2238",
        fontSize: 22,
        fontWeight: "700",
    },
    metricTap: {
        marginTop: 4,
        fontSize: 10,
        color: "#3A46B3",
        fontWeight: "600",
    },
    operationsCard: {
        ...GlobalStyleValues.elevatedCard,
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
    },
    operationsRow: {
        flexDirection: "row",
    },
    operationItem: {
        flex: 1,
        borderRadius: 12,
        padding: 12,
        backgroundColor: "#F7F8FE",
    },
    operationItemSpacing: {
        marginRight: 10,
    },
    operationLabel: {
        color: "#5A5F7D",
        fontSize: 12,
        fontWeight: "600",
    },
    operationValue: {
        marginTop: 6,
        color: "#2E2F7E",
        fontSize: 20,
        fontWeight: "700",
    },
    filtersCard: {
        ...GlobalStyleValues.elevatedCard,
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
    },
    detailsTitle: {
        ...GlobalStyleValues.sectionTitleSm,
        marginBottom: 10,
    },
    filterHeaderRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    clearFiltersButton: {
        marginBottom: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#D8DEEF",
        paddingHorizontal: 10,
        paddingVertical: 5,
        backgroundColor: "#F7F8FE",
    },
    clearFiltersText: {
        fontSize: 11,
        fontWeight: "700",
        color: "#2E2F7E",
    },
    searchInput: {
        fontSize: 12,
        color: "#1E2238",
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderWidth: 1,
        borderColor: "#E3E7F2",
        borderRadius: 12,
    },
    quickFilterRow: {
        flexDirection: "row",
        marginBottom: 12,
    },
    quickFilterChip: {
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#D8DEEF",
        paddingHorizontal: 12,
        paddingVertical: 7,
        marginRight: 8,
    },
    quickFilterChipActive: {
        backgroundColor: "#2E2F7E",
        borderColor: "#2E2F7E",
    },
    quickFilterText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#5A5F7D",
    },
    quickFilterTextActive: {
        color: "#FFFFFF",
    },
    statusTabsRow: {
        marginTop: 12,
        paddingRight: 8,
    },
    statusFilterChip: {
        borderWidth: 1,
        borderColor: "#D8DEEF",
        borderRadius: 18,
        paddingHorizontal: 12,
        paddingVertical: 7,
        marginRight: 8,
    },
    statusFilterChipActive: {
        backgroundColor: "#3A46B3",
        borderColor: "#3A46B3",
    },
    statusFilterText: {
        color: "#5A5F7D",
        fontSize: 12,
        fontWeight: "600",
    },
    statusFilterTextActive: {
        color: "#FFFFFF",
    },
    guestsCard: {
        ...GlobalStyleValues.elevatedCard,
        borderRadius: 16,
        padding: 16,
    },
    guestListHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    guestRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 14,
    },
    guestInfo: {
        flex: 1,
        marginRight: 10,
    },
    guestName: {
        fontSize: 13,
        color: "#1E2238",
        fontWeight: "700",
        marginBottom: 2,
    },
    guestRoom: {
        fontSize: 12,
        color: "#5A5F7D",
        fontWeight: "600",
    },
    noteRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 4,
    },
    noteDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: "#F39B3D",
        marginRight: 6,
    },
    guestNote: {
        fontSize: 11,
        fontWeight: "600",
    },
    guestActionsRow: {
        flexDirection: "row",
        marginTop: 10,
        gap: 5
    },
    guestActionButton: {
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 6,
        backgroundColor: "#EEF1FF",
    },
    guestActionText: {
        color: "#2E2F7E",
        fontSize: 11,
        fontWeight: "700",
    },
    checkoutActionButton: {
        backgroundColor: "#FDECEC",
    },
    checkoutActionText: {
        color: "#B83535",
        fontSize: 11,
        fontWeight: "700",
    },
    statusPill: {
        borderRadius: 10,
        paddingVertical: 6,
        paddingHorizontal: 12,
        minWidth: 86,
        alignItems: "center",
    },
    statusText: {
        color: "#FFFFFF",
        fontSize: 11,
        fontWeight: "700",
    },
    emptyState: {
        borderWidth: 1,
        borderColor: "#E3E7F2",
        borderRadius: 12,
        padding: 14,
        ...GlobalStyleValues.centeredContent,
    },
    emptyStateTitle: {
        fontSize: 13,
        fontWeight: "700",
        color: "#1E2238",
    },
    emptyStateBody: {
        fontSize: 12,
        fontWeight: "500",
        color: "#5A5F7D",
        marginTop: 4,
        textAlign: "center",
    },
    activityCard: {
        ...GlobalStyleValues.elevatedCard,
        borderRadius: 16,
        padding: 16,
        marginTop: 16,
    },
    activityEmptyText: {
        fontSize: 12,
        color: "#5A5F7D",
        fontWeight: "500",
    },
    activityRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: "#EEF1F8",
    },
    activityLeft: {
        flex: 1,
        marginRight: 10,
    },
    activityTitle: {
        fontSize: 12,
        fontWeight: "700",
        color: "#1E2238",
    },
    activityMeta: {
        marginTop: 2,
        fontSize: 11,
        color: "#5A5F7D",
        fontWeight: "500",
    },
    activityDate: {
        fontSize: 11,
        color: "#5A5F7D",
        fontWeight: "600",
    },
});
