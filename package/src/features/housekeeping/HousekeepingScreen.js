import { ScrollView, StyleSheet, Text, View, TouchableOpacity } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Screen from "../../../components/layout/Screen";
import { useNavigation } from "@react-navigation/native";
import { useHousekeepingController } from "./controllers/HousekeepingController";

export default function HousekeepingScreen() {
    const { metrics, rooms, handleInspect } = useHousekeepingController();
    return (
        <Screen style={styles.screenContainer}>
            <ScrollView style={styles.scrollView} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
                <LinearGradient colors={["#2E2F7E", "#3A46B3"]} style={styles.header}>
                    <View style={styles.brandRow}>
                        <View style={styles.brandBadge}>
                            <View style={styles.brandDot} />
                            <Text style={styles.brandText}>NOVUSOFT</Text>
                        </View>
                    </View>
                    <Text style={styles.headerTitle}>Housekeeping</Text>
                </LinearGradient>

                <View style={styles.cardsGrid}>
                    {metrics.map((item) => (
                        <View key={item.label} style={styles.metricCard}>
                            <View style={styles.metricHeader}>
                                <Text style={styles.metricLabel}>{item.label}</Text>
                                <View style={[styles.metricIcon, styles[`icon_${item.icon}`]]} />
                            </View>
                            <Text style={styles.metricValue}>{item.value}</Text>
                            <View style={styles.deltaRow}>
                                <View style={styles.deltaDot} />
                                <Text style={styles.metricDelta}>{item.delta}</Text>
                            </View>
                        </View>
                    ))}
                </View>

                <View style={styles.tableCard}>
                    <Text style={styles.tableTitle}>Room Status</Text>
                    <View style={styles.tableHeader}>
                        <Text style={styles.tableHeaderText}>Room</Text>
                        <Text style={styles.tableHeaderText}>Type</Text>
                        <Text style={styles.tableHeaderText}>Status</Text>
                    </View>
                    {rooms.map((room) => (
                        <View key={room.number} style={styles.tableRow}>
                            <Text style={styles.roomNumber}>{room.number}</Text>
                            <Text style={styles.roomType}>{room.type}</Text>
                            <View style={[styles.statusPill, { backgroundColor: room.color }]}>
                                <Text style={styles.statusText}>{room.status}</Text>
                            </View>
                        </View>
                    ))}
                </View>
                <View style={styles.tableCard}>
                    <Text style={styles.tableTitle}>Room List</Text>
                    <View style={styles.tableHeader}>
                        <Text style={[styles.tableHeaderText, { width: "25%" }]}>Room</Text>
                        <Text style={[styles.tableHeaderText, { width: "25%" }]}>Type</Text>
                        <Text style={[styles.tableHeaderText, { width: "25%" }]}>Status</Text>
                        <Text style={[styles.tableHeaderText, { width: "25%" }]}>Action</Text>
                    </View>
                    {rooms.map((room) => (
                        <View key={room.number + "list"} style={styles.tableRow}>
                            <Text style={[styles.roomNumber, { width: "25%" }]}>{room.number}</Text>
                            <Text style={[styles.roomType, { width: "25%" }]}>{room.type}</Text>
                            <View style={[styles.statusPill, { width: "25%", backgroundColor: room.color }]}>
                                <Text style={styles.statusText}>{room.status}</Text>
                            </View>
                            <TouchableOpacity style={{ width: "25%", alignItems: "center" }} onPress={() => handleInspect(room)}>
                                <Text style={styles.actionButtonText}>Inspect</Text>
                            </TouchableOpacity>
                        </View>
                    ))}
                </View>
            </ScrollView >
        </Screen >
    );
}

const styles = StyleSheet.create({
    screenContainer: {
        flex: 1,
        backgroundColor: "#F6F7FB",
    },
    scrollView: {
        flex: 1,
        backgroundColor: "#F6F7FB",
    },
    container: {
        flexGrow: 1,
        paddingBottom: 32,
        backgroundColor: "#F6F7FB",
    },
    header: {
        paddingTop: 36,
        paddingHorizontal: 24,
        paddingBottom: 24,
        borderBottomLeftRadius: 28,
        borderBottomRightRadius: 28,
    },
    brandRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    brandBadge: {
        flexDirection: "row",
        alignItems: "center",
    },
    brandDot: {
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: "#55D4A2",
    },
    brandText: {
        marginLeft: 10,
        color: "#FFFFFF",
        fontSize: 16,
        letterSpacing: 1.5,
        fontWeight: "700",
    },
    headerTitle: {
        marginTop: 16,
        color: "#FFFFFF",
        fontSize: 26,
        fontWeight: "700",
    },
    cardsGrid: {
        paddingHorizontal: 20,
        marginTop: -16,
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
    },
    metricCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        width: "48%",
        marginBottom: 14,
        shadowColor: "#1E1B4B",
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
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
        marginTop: 12,
        marginHorizontal: 20,
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        shadowColor: "#1E1B4B",
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
    },
    tableTitle: {
        fontSize: 14,
        color: "#1E2238",
        fontWeight: "700",
        marginBottom: 12,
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
});
