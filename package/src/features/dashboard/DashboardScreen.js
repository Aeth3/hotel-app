import { ScrollView, StyleSheet, Text, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Screen from "../../../components/layout/Screen";

const metrics = [
    { label: "Revenue", value: "$72,430", delta: "+4% vs last 7 days" },
    { label: "Occupancy", value: "86%", delta: "+2% vs last 7 days" },
    { label: "Arrivals", value: "120", delta: "+8% vs last 7 days" },
];

const rooms = [
    { label: "Clean", value: "85", color: "#21C48B" },
    { label: "Occupied", value: "110", color: "#F6A046" },
    { label: "Dirty", value: "20", color: "#5B54D8" },
];

const revenueBars = [
    { label: "OTA", height: 48, color: "#6C9FFF" },
    { label: "Website", height: 64, color: "#FF9B57" },
    { label: "Direct", height: 70, color: "#FF8A3D" },
    { label: "Other", height: 74, color: "#6B5BD7" },
];

export default function DashboardScreen() {
    return (
        <Screen>
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.container}
                showsVerticalScrollIndicator={false}
            >
                <LinearGradient colors={["#2E2F7E", "#3A46B3"]} style={styles.header}>
                    <View style={styles.brandRow}>
                        <View style={styles.brandBadge}>
                            <View style={styles.brandDot} />
                            <Text style={styles.brandText}>NOVUSOFT</Text>
                        </View>
                    </View>
                    <Text style={styles.headerTitle}>Dashboard</Text>
                </LinearGradient>

                <View style={styles.cardsGrid}>
                    {metrics.map((item) => (
                        <View key={item.label} style={styles.metricCard}>
                            <Text style={styles.metricLabel}>{item.label}</Text>
                            <Text style={styles.metricValue}>{item.value}</Text>
                            <View style={styles.deltaRow}>
                                <View style={styles.deltaDot} />
                                <Text style={styles.metricDelta}>{item.delta}</Text>
                            </View>
                        </View>
                    ))}

                    <View style={styles.metricCard}>
                        <Text style={styles.metricLabel}>Dirty</Text>
                        <View style={styles.roomsList}>
                            {rooms.map((item) => (
                                <View key={item.label} style={styles.roomRow}>
                                    <View style={[styles.roomDot, { backgroundColor: item.color }]} />
                                    <Text style={styles.roomLabel}>{item.label}</Text>
                                    <Text style={styles.roomValue}>{item.value}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                </View>

                <View style={styles.chartCard}>
                    <View style={styles.chartHeader}>
                        <Text style={styles.chartTitle}>Revenue Breakdown</Text>
                        <Text style={styles.chartSub}>Rooms</Text>
                    </View>
                    <View style={styles.chartBars}>
                        {revenueBars.map((bar) => (
                            <View key={bar.label} style={styles.chartItem}>
                                <View style={styles.chartTrack}>
                                    <View style={[styles.chartBar, { height: bar.height, backgroundColor: bar.color }]} />
                                </View>
                                <Text style={styles.chartLabel}>{bar.label}</Text>
                            </View>
                        ))}
                    </View>
                    <View style={styles.chartLegend}>
                        <View style={styles.legendItem}>
                            <View style={[styles.legendDot, { backgroundColor: "#6C9FFF" }]} />
                            <Text style={styles.legendLabel}>OTA</Text>
                        </View>
                        <View style={styles.legendItem}>
                            <View style={[styles.legendDot, { backgroundColor: "#FF9B57" }]} />
                            <Text style={styles.legendLabel}>Website</Text>
                        </View>
                        <View style={styles.legendItem}>
                            <View style={[styles.legendDot, { backgroundColor: "#FF8A3D" }]} />
                            <Text style={styles.legendLabel}>Direct</Text>
                        </View>
                        <View style={styles.legendItem}>
                            <View style={[styles.legendDot, { backgroundColor: "#6B5BD7" }]} />
                            <Text style={styles.legendLabel}>Other</Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </Screen>
    );
}

const styles = StyleSheet.create({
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
        borderRadius: 18,
        padding: 16,
        width: "48%",
        marginBottom: 14,
        shadowColor: "#1E1B4B",
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
    },
    metricLabel: {
        fontSize: 12,
        color: "#5A5F7D",
        fontWeight: "600",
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
    roomsList: {
        marginTop: 10,
    },
    roomRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10,
    },
    roomDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: 8,
    },
    roomLabel: {
        flex: 1,
        fontSize: 12,
        color: "#5A5F7D",
        fontWeight: "600",
    },
    roomValue: {
        fontSize: 12,
        color: "#1E2238",
        fontWeight: "700",
    },
    chartCard: {
        marginTop: 20,
        marginHorizontal: 20,
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 18,
        shadowColor: "#1E1B4B",
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
    },
    chartHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 16,
    },
    chartTitle: {
        fontSize: 14,
        color: "#1E2238",
        fontWeight: "700",
    },
    chartSub: {
        fontSize: 12,
        color: "#7A7F9A",
        fontWeight: "600",
    },
    chartBars: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-end",
    },
    chartItem: {
        alignItems: "center",
        width: "22%",
    },
    chartTrack: {
        height: 90,
        width: 22,
        borderRadius: 12,
        backgroundColor: "#F1F2F6",
        justifyContent: "flex-end",
        overflow: "hidden",
    },
    chartBar: {
        width: "100%",
        borderRadius: 12,
    },
    chartLabel: {
        marginTop: 6,
        fontSize: 11,
        color: "#7A7F9A",
        fontWeight: "600",
    },
    chartLegend: {
        marginTop: 16,
        flexDirection: "row",
        flexWrap: "wrap",
    },
    legendItem: {
        flexDirection: "row",
        alignItems: "center",
        marginRight: 14,
        marginBottom: 8,
    },
    legendDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    legendLabel: {
        marginLeft: 6,
        fontSize: 11,
        color: "#5A5F7D",
        fontWeight: "600",
    },
});
