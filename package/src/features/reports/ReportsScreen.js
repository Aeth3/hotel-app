import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Dimensions } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { LineChart } from "react-native-chart-kit";
import { DollarSign, Percent, ArrowUpRight, ArrowDownRight } from "lucide-react-native";
import Screen from "../../../components/layout/Screen";
import { GlobalStyleValues } from "../../../theme/GlobalStyles";

const getMetricCardStyle = (backgroundColor) => [styles.metricCard, { backgroundColor }];
const getRoomStatusFillStyle = (percentage, backgroundColor) => [
    styles.roomStatusFill,
    { width: `${percentage}%`, backgroundColor },
];
const getRevenueBarStyle = (height, backgroundColor) => [styles.revenueBar, { height, backgroundColor }];

const dailyMetrics = [
    { label: "Revenue", value: "$72,430", icon: DollarSign, bgColor: "#21C48B", iconColor: "#FFFFFF" },
    { label: "Occupancy", value: "86%", icon: Percent, bgColor: "#F6A046", iconColor: "#FFFFFF" },
    { label: "Arrivals", value: "120", icon: ArrowUpRight, bgColor: "#FF8A3D", iconColor: "#FFFFFF" },
    { label: "Departures", value: "95", icon: ArrowDownRight, bgColor: "#E0A800", iconColor: "#FFFFFF" },
];

const trendData = [
    { day: "M", value: 50 },
    { day: "T", value: 45 },
    { day: "W", value: 60 },
    { day: "T", value: 55 },
    { day: "F", value: 70 },
    { day: "S", value: 65 },
    { day: "S", value: 75 },
];

const roomStatus = [
    { label: "Clean", value: 85, color: "#21C48B", percentage: 85 },
    { label: "Dirty", value: 20, color: "#FF6B6B", percentage: 20 },
    { label: "Out of Order", value: 10, color: "#FFD93D", percentage: 10 },
    { label: "Out of Service", value: 5, color: "#FFA500", percentage: 5 },
];

const revenueSources = [
    { label: "OTA", height: 60, color: "#334155" },
    { label: "Website", height: 75, color: "#21C48B" },
    { label: "Direct", height: 50, color: "#F6A046" },
    { label: "Other", height: 40, color: "#FFD93D" },
];

export default function ReportsScreen() {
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
                    <Text style={styles.headerTitle}>Reports</Text>
                    <Text style={styles.headerSubtitle}>Review revenue, occupancy, and operational performance insights.</Text>
                </LinearGradient>

                <View style={styles.cardsGrid}>
                    <Text style={styles.cardSectionTitle}>Daily Report</Text>
                    <View style={styles.metricsGrid}>
                        {dailyMetrics.map((item) => {
                            const Icon = item.icon;
                            return (
                                <View key={item.label} style={getMetricCardStyle(item.bgColor)}>
                                    <View style={styles.iconBadge}>
                                        <Icon size={18} color={item.iconColor} strokeWidth={2.5} />
                                    </View>
                                    <Text style={styles.metricValue}>{item.value}</Text>
                                    <Text style={styles.metricLabel}>{item.label}</Text>
                                </View>
                            );
                        })}
                    </View>
                </View>

                <View style={styles.section}>
                    <View style={styles.chartCard}>
                        <Text style={styles.cardSectionTitle}>7-Day Trend</Text>
                        <LineChart
                            data={{
                                labels: trendData.map(d => d.day),
                                datasets: [
                                    {
                                        data: trendData.map(d => d.value),
                                    }
                                ]
                            }}
                            width={Dimensions.get("window").width - 40}
                            height={300}
                            chartConfig={{
                                backgroundColor: "#FFFFFF",
                                backgroundGradientFrom: "#FFFFFF",
                                backgroundGradientTo: "#FFFFFF",
                                decimalPlaces: 0,
                                color: (opacity = 1) => `rgba(33, 196, 139, ${opacity})`,
                                labelColor: (opacity = 1) => `rgba(122, 127, 154, ${opacity})`,
                                style: {
                                    borderRadius: 16
                                },
                                propsForDots: {
                                    r: "4",
                                    strokeWidth: "2",
                                    stroke: "#21C48B"
                                }
                            }}
                            bezier
                            style={styles.trendChart}
                        />
                    </View>
                </View>

                <View style={styles.twoColumnSection}>
                    <View style={styles.column}>
                        <View style={styles.chartCardStretch}>
                            <Text style={styles.cardSectionTitle}>Room Status</Text>
                            {roomStatus.map((room) => (
                                <View key={room.label} style={styles.roomStatusRow}>
                                    <View style={styles.roomStatusHeader}>
                                        <Text style={styles.roomStatusLabel}>{room.label}</Text>
                                        <Text style={styles.roomStatusValue}>{room.value}</Text>
                                    </View>

                                    <View style={styles.roomStatusBar}>
                                        <View style={getRoomStatusFillStyle(room.percentage, room.color)} />
                                    </View>
                                </View>
                            ))}
                        </View>
                    </View>

                    <View style={styles.column}>
                        <View style={styles.chartCard}>
                            <Text style={styles.cardSectionTitle}>Revenue by source</Text>
                            <View style={styles.revenueChart}>
                                {revenueSources.map((source) => (
                                    <View key={source.label} style={styles.revenueItem}>
                                        <View style={styles.revenueBarContainer}>
                                            <View style={getRevenueBarStyle(source.height, source.color)} />
                                        </View>
                                    </View>
                                ))}
                            </View>
                            <View style={styles.revenueLabels}>
                                {revenueSources.map((source) => (
                                    <Text key={source.label} style={styles.revenueLabel}>
                                        {source.label}
                                    </Text>
                                ))}
                            </View>
                        </View>
                    </View>
                </View>

                <View style={styles.buttonRow}>
                    <TouchableOpacity style={styles.primaryButton}>
                        <Text style={styles.primaryButtonText}>Export PDF</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.secondaryButton}>
                        <Text style={styles.secondaryButtonText}>Share report</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </Screen>
    );
}

const styles = StyleSheet.create({
    scrollView: {
        ...GlobalStyleValues.appScroll,
    },
    container: {
        ...GlobalStyleValues.appScrollContent,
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
    headerTitle: {
        ...GlobalStyleValues.heroHeaderTitle,
    },
    headerSubtitle: {
        ...GlobalStyleValues.heroHeaderSubtitle,
    },
    section: {
        marginTop: 20,
        paddingHorizontal: 20,
    },
    sectionTitle: {
        ...GlobalStyleValues.sectionTitleMd,
    },
    cardSectionTitle: {
        ...GlobalStyleValues.sectionTitleMd,
        alignSelf: "flex-start",
    },
    trendChart: {
        marginVertical: 8,
        borderRadius: 16,
    },
    metricsGrid: {
        flexDirection: "row",
        justifyContent: "space-between",
        flexWrap: "wrap",
    },
    metricCard: {
        ...GlobalStyleValues.elevatedCard,
        borderRadius: 16,
        padding: 14,
        width: "23%",
        alignItems: "center",
    },
    iconBadge: {
        width: 38,
        height: 38,
        borderRadius: 10,
        backgroundColor: "rgba(255, 255, 255, 0.3)",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 8,
    },
    metricValue: {
        fontSize: 16,
        color: "#FFFFFF",
        fontWeight: "700",
        marginBottom: 2,
    },
    metricLabel: {
        fontSize: 11,
        color: "rgba(255, 255, 255, 0.9)",
        fontWeight: "600",
    },
    chartCard: {
        ...GlobalStyleValues.elevatedCard,
        borderRadius: 16,
        padding: 16,
        alignItems: "center",
    },
    twoColumnSection: {
        marginTop: 20,
        paddingHorizontal: 20,
        flexDirection: "row",
        justifyContent: "space-between",
    },
    column: {
        width: "48%",
    },
    roomStatusRow: {
        marginBottom: 14,
    },

    roomStatusHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 6,
    },

    roomStatusLabel: {
        fontSize: 12,
        color: "#5A5F7D",
        fontWeight: "600",
    },

    roomStatusValue: {
        fontSize: 12,
        color: "#1E2238",
        fontWeight: "700",
    },

    roomStatusBar: {
        width: "100%",
        height: 10,
        backgroundColor: "#F1F2F6",
        borderRadius: 8,
        overflow: "hidden",
    },

    roomStatusFill: {
        height: "100%",
        borderRadius: 8,
    },
    revenueChart: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-end",
        height: 90,
        marginBottom: 8,
    },
    revenueItem: {
        flex: 1,
        alignItems: "center",
    },
    revenueBarContainer: {
        width: 24,
        height: 80,
        justifyContent: "flex-end",
    },
    revenueBar: {
        width: "100%",
        borderRadius: 6,
    },
    revenueLabels: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    revenueLabel: {
        flex: 1,
        fontSize: 10,
        color: "#7A7F9A",
        fontWeight: "600",
        textAlign: "center",
    },
    buttonRow: {
        marginTop: 24,
        paddingHorizontal: 20,
        flexDirection: "row",
        justifyContent: "space-between",
    },
    primaryButton: {
        flex: 1,
        backgroundColor: "#21C48B",
        paddingVertical: 14,
        borderRadius: 12,
        marginRight: 8,
        alignItems: "center",
        shadowColor: "#21C48B",
        shadowOpacity: 0.3,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 4,
    },
    chartCardStretch: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 18,
        shadowColor: "#1E1B4B",
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
        alignItems: "stretch",
    },
    primaryButtonText: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "700",
    },
    secondaryButton: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        paddingVertical: 14,
        borderRadius: 12,
        marginLeft: 8,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#E5E7EB",
        shadowColor: "#1E1B4B",
        shadowOpacity: 0.05,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 2,
    },
    secondaryButtonText: {
        color: "#1E2238",
        fontSize: 14,
        fontWeight: "700",
    },
    cardsGrid: {
        marginTop: -16,
        flexDirection: "column",
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 16,
        shadowColor: "#1E1B4B",
        shadowOpacity: 0.08,
        shadowOffset: { width: 0, height: 6 },
        shadowRadius: 12,
        elevation: 3,
        marginHorizontal: 20,
    },
});