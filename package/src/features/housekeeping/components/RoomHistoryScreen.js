import React, { useCallback, useEffect, useState } from "react";
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { ChevronLeft } from "lucide-react-native";
import Screen from "../../../../components/layout/Screen";
import { useGlobal } from "../../../../context/context";
import { getAllRoomHistory } from "../../../../lib/dbQueries";
import { GlobalStyleValues } from "../../../../theme/GlobalStyles";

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

function parseJson(raw, fallback) {
    if (!raw) return fallback;
    try {
        return JSON.parse(raw);
    } catch (error) {
        return fallback;
    }
}

function formatValue(key, value) {
    if (value === null || value === undefined || value === "") return "—";
    if (key === "notify_maintenance") return Number(value) ? "On" : "Off";
    return String(value);
}

function formatWhen(raw) {
    if (!raw) return "—";
    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleString([], {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
}

function mapHistory(row) {
    const changedFields = parseJson(row.changed_fields, []);
    const previousData = parseJson(row.previous_data, {});
    const newData = parseJson(row.new_data, {});
    const firstField = changedFields.length > 0 ? changedFields[0] : null;
    const baseLabel = firstField ? (HISTORY_LABELS[firstField] || firstField) : (HISTORY_ACTION_LABELS[row.action_type] || row.action_type);
    const suffix = firstField && changedFields.length > 1 ? " (+" + String(changedFields.length - 1) + ")" : "";
    const fromValue = firstField ? formatValue(firstField, previousData[firstField]) : "—";
    const toValue = firstField ? formatValue(firstField, newData[firstField]) : "—";

    return {
        id: row.local_id,
        roomNumber: row.room_number,
        change: baseLabel + suffix,
        from: fromValue,
        to: toValue,
        when: row.changed_at || row.created_at || null,
    };
}

export default function RoomHistoryScreen() {
    const navigation = useNavigation();
    const { isDbReady } = useGlobal();
    const [rows, setRows] = useState([]);

    const loadHistory = useCallback(async () => {
        try {
            const result = await getAllRoomHistory();
            setRows(result.map(mapHistory));
        } catch (error) {
            console.error("[RoomHistoryScreen] loadHistory error:", error);
            setRows([]);
        }
    }, []);

    useEffect(() => {
        if (isDbReady) {
            loadHistory();
        }
    }, [isDbReady, loadHistory]);

    useFocusEffect(
        useCallback(() => {
            if (isDbReady) {
                loadHistory();
            }
        }, [isDbReady, loadHistory])
    );

    return (
        <Screen style={styles.screenContainer}>
            <SafeAreaView style={styles.safeArea}>
                <LinearGradient colors={["#2E2F7E", "#3A46B3"]} style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButtonContainer}>
                        <ChevronLeft size={16} color="#FFFFFF" strokeWidth={2.75} />
                        <Text style={styles.backButton}>Back</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Room History</Text>
                    <Text style={styles.headerSubtitle}>All room changes and updates in one place.</Text>
                </LinearGradient>

                <ScrollView style={styles.scrollView} contentContainerStyle={styles.container}>
                    <View style={styles.tableCard}>
                        <View style={styles.tableHeader}>
                            <Text style={[styles.tableHeaderText, styles.colRoom]}>Room</Text>
                            <Text style={[styles.tableHeaderText, styles.colChange]}>Change</Text>
                            <Text style={[styles.tableHeaderText, styles.colValue]}>From</Text>
                            <Text style={[styles.tableHeaderText, styles.colValue]}>To</Text>
                            <Text style={[styles.tableHeaderText, styles.colWhen]}>When</Text>
                        </View>

                        {rows.map((entry) => (
                            <View key={String(entry.id)} style={styles.tableRow}>
                                <Text style={[styles.tableCellText, styles.colRoom]} numberOfLines={1}>{entry.roomNumber}</Text>
                                <Text style={[styles.tableCellText, styles.colChange]} numberOfLines={1}>{entry.change}</Text>
                                <Text style={[styles.tableCellText, styles.colValue]} numberOfLines={1}>{entry.from}</Text>
                                <Text style={[styles.tableCellText, styles.colValue]} numberOfLines={1}>{entry.to}</Text>
                                <Text style={[styles.tableCellText, styles.colWhen]} numberOfLines={1}>{formatWhen(entry.when)}</Text>
                            </View>
                        ))}

                        {rows.length === 0 ? (
                            <View style={styles.emptyRow}>
                                <Text style={styles.emptyText}>No room history recorded yet.</Text>
                            </View>
                        ) : null}
                    </View>
                </ScrollView>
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
        paddingBottom: 20,
    },
    backButtonContainer: {
        flexDirection: "row",
        alignItems: "center",
        minHeight: 22,
    },
    backButton: {
        fontSize: 16,
        color: "#FFFFFF",
        fontWeight: "600",
        marginLeft: 2,
        letterSpacing: 0.2,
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
        ...GlobalStyleValues.appScrollContent,
        padding: 20,
    },
    tableCard: {
        ...GlobalStyleValues.elevatedCard,
        borderRadius: 16,
        padding: 12,
    },
    tableHeader: {
        flexDirection: "row",
        borderBottomWidth: 1,
        borderBottomColor: "#EEF0FA",
        paddingBottom: 8,
        marginBottom: 6,
    },
    tableHeaderText: {
        fontSize: 11,
        color: "#7A7F9A",
        fontWeight: "700",
    },
    tableRow: {
        flexDirection: "row",
        borderBottomWidth: 1,
        borderBottomColor: "#F5F6FB",
        paddingVertical: 8,
    },
    tableCellText: {
        fontSize: 11,
        color: "#1E2238",
        fontWeight: "500",
    },
    colRoom: {
        flex: 0.7,
        paddingRight: 6,
    },
    colChange: {
        flex: 1.3,
        paddingRight: 6,
    },
    colValue: {
        flex: 1,
        paddingRight: 6,
    },
    colWhen: {
        flex: 1,
    },
    emptyRow: {
        paddingVertical: 12,
        ...GlobalStyleValues.centeredContent,
    },
    emptyText: {
        fontSize: 12,
        color: "#7A7F9A",
        fontWeight: "600",
    },
});
