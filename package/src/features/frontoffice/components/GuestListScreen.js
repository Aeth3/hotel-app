import React from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { ChevronLeft } from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";
import Screen from "../../../../components/layout/Screen";
import { useGuestListController } from "../controllers/GuestListController";
import { GlobalStyleValues } from "../../../../theme/GlobalStyles";

const SCREEN_CONFIGS = {
    ActiveGuests: {
        title: "Active Guests",
        subtitle: "All currently checked-in guests",
        emptyMessage: "No active guests right now.",
        emptyHint: "New check-ins will appear here.",
    },
    OccupiedRooms: {
        title: "Occupied Rooms",
        subtitle: "Rooms currently in use",
        emptyMessage: "No occupied rooms right now.",
        emptyHint: "Check-in a guest to mark a room as occupied.",
    },
    VacantRooms: {
        title: "Vacant Rooms",
        subtitle: "Available rooms ready for check-in",
        emptyMessage: "No vacant rooms available.",
        emptyHint: "All rooms are currently occupied or out of service.",
    },
    DueCheckOut: {
        title: "Due Check-Out",
        subtitle: "Guests checking out today or overdue",
        emptyMessage: "No pending check-outs.",
        emptyHint: "Guests with upcoming check-outs will appear here.",
    },
};

const isGuestType = (type) => type === "ActiveGuests" || type === "DueCheckOut";

export default function GuestListScreen({ route }) {
    const { type } = route.params ?? { type: "ActiveGuests" };
    const navigation = useNavigation();
    const config = SCREEN_CONFIGS[type] ?? SCREEN_CONFIGS.ActiveGuests;

    const { items, isLoading, checkingOutGuestId, handleGuestCheckOut, refresh } =
        useGuestListController(type);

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
                        const ok = await handleGuestCheckOut(guest);
                        if (ok) {
                            Alert.alert("Check-Out Complete", `${guest.name} has been checked out.`);
                        } else {
                            Alert.alert("Check-Out Failed", "Unable to complete right now. Please try again.");
                        }
                    },
                },
            ]
        );
    };

    const renderGuestItem = ({ item: guest }) => (
        <View style={styles.itemCard}>
            <View style={styles.itemHeader}>
                <View style={styles.itemInfo}>
                    <Text style={styles.itemTitle}>{guest.name}</Text>
                    <Text style={styles.itemSubtitle}>{guest.room}</Text>
                </View>
                <View style={[styles.statusPill, { backgroundColor: guest.tag.color }]}>
                    <Text style={[styles.statusPillText, guest.tag.text ? { color: guest.tag.text } : null]}>
                        {guest.tag.label}
                    </Text>
                </View>
            </View>

            <View style={styles.datesRow}>
                <View style={styles.dateBlock}>
                    <Text style={styles.dateLabel}>Check-In</Text>
                    <Text style={styles.dateValue}>{guest.checkInDateDisplay}</Text>
                </View>
                <View style={styles.dateSeparator} />
                <View style={styles.dateBlock}>
                    <Text style={styles.dateLabel}>Check-Out</Text>
                    <Text style={styles.dateValue}>{guest.checkOutDateDisplay}</Text>
                </View>
            </View>

            <View style={styles.actionsRow}>
                <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => navigation.navigate("RoomDetail", { room: guest.roomPayload })}
                >
                    <Text style={styles.actionBtnText}>View Room</Text>
                </TouchableOpacity>
                {/* <TouchableOpacity
                    style={[styles.actionBtn, styles.checkOutBtn]}
                    onPress={() => confirmCheckOut(guest)}
                    disabled={checkingOutGuestId === guest.id}
                >
                    <Text style={styles.checkOutBtnText}>
                        {checkingOutGuestId === guest.id ? "Checking Out…" : "Check-Out"}
                    </Text>
                </TouchableOpacity> */}
            </View>
        </View>
    );

    const renderRoomItem = ({ item: room }) => (
        <View style={styles.itemCard}>
            <View style={styles.itemHeader}>
                <View style={styles.itemInfo}>
                    <Text style={styles.itemTitle}>Room {room.roomNumber}</Text>
                    <Text style={styles.itemSubtitle}>{room.roomType || "Standard"}</Text>
                    {room.currentGuest ? (
                        <Text style={styles.guestTag}>Guest: {room.currentGuest.name}</Text>
                    ) : null}
                    {room.assignedTo ? (
                        <Text style={styles.assignedTag}>Assigned: {room.assignedTo}</Text>
                    ) : null}
                </View>
                <View style={[styles.statusPill, { backgroundColor: room.color }]}>
                    <Text style={styles.statusPillText}>{room.status}</Text>
                </View>
            </View>

            <View style={styles.actionsRow}>
                <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => navigation.navigate("RoomDetail", { room: room.roomPayload })}
                >
                    <Text style={styles.actionBtnText}>View Room</Text>
                </TouchableOpacity>
                {/* {type === "VacantRooms" && (
                    <TouchableOpacity
                        style={[styles.actionBtn, styles.checkInBtn]}
                        onPress={() => navigation.navigate("CheckIn", { roomNumber: room.roomNumber })}
                    >
                        <Text style={styles.checkInBtnText}>New Check-In</Text>
                    </TouchableOpacity>
                )} */}
            </View>
        </View>
    );

    const renderEmpty = () => {
        if (isLoading) return null;
        return (
            <View style={styles.emptyState}>
                <Text style={styles.emptyTitle}>{config.emptyMessage}</Text>
                <Text style={styles.emptyHint}>{config.emptyHint}</Text>
            </View>
        );
    };

    const renderItem = isGuestType(type) ? renderGuestItem : renderRoomItem;

    return (
        <Screen style={styles.screenContainer}>
            <SafeAreaView style={styles.safeArea}>
                <LinearGradient colors={["#2E2F7E", "#3A46B3"]} style={styles.header}>
                    <View>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButtonContainer}>
                            <ChevronLeft size={16} color="#FFFFFF" strokeWidth={2.75} />
                            <Text style={styles.backButton}>Back</Text>
                        </TouchableOpacity>
                        <View style={styles.headerTopSpacer} />
                    </View>
                    <View style={styles.headerTitleRow}>
                        <View style={styles.headerTitleContent}>
                            <Text style={styles.headerTitle}>{config.title}</Text>
                            <Text style={styles.headerSubtitle}>{config.subtitle}</Text>
                        </View>
                        <View style={styles.countBadge}>
                            <Text style={styles.countBadgeText}>{items.length}</Text>
                        </View>
                    </View>
                </LinearGradient>

                {isLoading && items.length === 0 ? (
                    <View style={styles.loadingState}>
                        <ActivityIndicator size="large" color="#3A46B3" />
                        <Text style={styles.loadingText}>Loading…</Text>
                    </View>
                ) : (
                    <FlatList
                        data={items}
                        keyExtractor={(item) => item.id}
                        renderItem={renderItem}
                        ListEmptyComponent={renderEmpty}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                        onRefresh={refresh}
                        refreshing={isLoading}
                    />
                )}
            </SafeAreaView>
        </Screen>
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
        ...GlobalStyleValues.heroHeader,
    },
    headerTopSpacer: {
        width: 50,
    },
    backButtonContainer: {
        flexDirection: "row",
        alignItems: "center",
        minHeight: 30,
        paddingRight: 8,
    },
    backButton: {
        fontSize: 16,
        color: "#FFFFFF",
        fontWeight: "600",
        marginLeft: 2,
        letterSpacing: 0.2,
    },
    headerTitleRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
    },
    headerTitleContent: {
        flex: 1,
        marginRight: 12,
    },
    headerTitle: {
        ...GlobalStyleValues.heroHeaderTitle,
        marginTop: 0,
        lineHeight: 32,
    },
    headerSubtitle: {
        ...GlobalStyleValues.heroHeaderSubtitle,
    },
    countBadge: {
        backgroundColor: "rgba(255,255,255,0.22)",
        borderRadius: 20,
        minWidth: 48,
        height: 48,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 10,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.35)",
    },
    countBadgeText: {
        color: "#FFFFFF",
        fontSize: 22,
        fontWeight: "700",
    },
    listContent: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 40,
        flexGrow: 1,
    },
    itemCard: {
        ...GlobalStyleValues.elevatedCard,
        borderRadius: 14,
        padding: 16,
        marginBottom: 14,
    },
    itemHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 12,
    },
    itemInfo: {
        flex: 1,
        marginRight: 10,
    },
    itemTitle: {
        fontSize: 15,
        fontWeight: "700",
        color: "#1E2238",
        marginBottom: 2,
    },
    itemSubtitle: {
        fontSize: 12,
        color: "#5A5F7D",
        fontWeight: "500",
    },
    guestTag: {
        marginTop: 4,
        fontSize: 11,
        color: "#3A46B3",
        fontWeight: "600",
    },
    assignedTag: {
        marginTop: 2,
        fontSize: 11,
        color: "#7A7F9A",
        fontWeight: "500",
    },
    statusPill: {
        borderRadius: 10,
        paddingVertical: 5,
        paddingHorizontal: 12,
        alignItems: "center",
        justifyContent: "center",
        minWidth: 80,
    },
    statusPillText: {
        color: "#FFFFFF",
        fontSize: 11,
        fontWeight: "700",
    },
    datesRow: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F7F8FE",
        borderRadius: 10,
        paddingVertical: 10,
        paddingHorizontal: 14,
        marginBottom: 12,
    },
    dateBlock: {
        flex: 1,
        alignItems: "center",
    },
    dateLabel: {
        fontSize: 10,
        color: "#7A7F9A",
        fontWeight: "600",
        textTransform: "uppercase",
        letterSpacing: 0.5,
        marginBottom: 2,
    },
    dateValue: {
        fontSize: 12,
        color: "#1E2238",
        fontWeight: "700",
    },
    dateSeparator: {
        width: 1,
        height: 26,
        backgroundColor: "#D7DBEF",
        marginHorizontal: 10,
    },
    actionsRow: {
        flexDirection: "row",
        gap: 8,
    },
    actionBtn: {
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 8,
        backgroundColor: "#EEF1FF",
    },
    actionBtnText: {
        color: "#2E2F7E",
        fontSize: 12,
        fontWeight: "700",
    },
    checkOutBtn: {
        backgroundColor: "#FDECEC",
    },
    checkOutBtnText: {
        color: "#B83535",
        fontSize: 12,
        fontWeight: "700",
    },
    checkInBtn: {
        backgroundColor: "#E8F8F2",
    },
    checkInBtnText: {
        color: "#1A7A56",
        fontSize: 12,
        fontWeight: "700",
    },
    loadingState: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
    },
    loadingText: {
        fontSize: 13,
        color: "#5A5F7D",
        fontWeight: "600",
    },
    emptyState: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 60,
        paddingHorizontal: 32,
    },
    emptyTitle: {
        fontSize: 15,
        fontWeight: "700",
        color: "#1E2238",
        textAlign: "center",
        marginBottom: 6,
    },
    emptyHint: {
        fontSize: 13,
        color: "#7A7F9A",
        fontWeight: "500",
        textAlign: "center",
    },
});
