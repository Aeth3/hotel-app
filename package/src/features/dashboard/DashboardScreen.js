import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Dimensions } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { LineChart } from "react-native-chart-kit";
import Screen from "../../../components/layout/Screen";
import { useDashboardController } from "./controllers/DashboardController";
import { GlobalStyleValues } from "../../../theme/GlobalStyles";

const getMetricCardStyle = (backgroundColor) => [styles.metricCard, { backgroundColor }];
const getRoomStatusFillStyle = (percentage, backgroundColor) => [
    styles.roomStatusFill,
    { width: `${percentage}%`, backgroundColor },
];
const getRevenueBarStyle = (height, backgroundColor) => [styles.revenueBar, { height, backgroundColor }];

export default function DashboardScreen() {
    const { dailyMetrics, trendData, roomStatus, revenueSources } = useDashboardController();
    const trendValues = trendData.map((item) => item.value);
    const latestTrendValue = trendValues[trendValues.length - 1] ?? 0;
    const previousTrendValue = trendValues[trendValues.length - 2] ?? latestTrendValue;
    const trendDelta = latestTrendValue - previousTrendValue;
    const highestTrendValue = trendValues.length > 0 ? Math.max(...trendValues) : 0;
    const averageTrendValue = trendValues.length > 0
        ? Math.round(trendValues.reduce((sum, value) => sum + value, 0) / trendValues.length)
        : 0;
    const isUpwardTrend = trendDelta >= 0;
    const trendDirectionLabel = isUpwardTrend ? "Upward trend" : "Cooling trend";
    const trendDeltaLabel = `${isUpwardTrend ? "+" : ""}${trendDelta}`;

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
                    <Text style={styles.headerSubtitle}>Monitor hotel performance, occupancy, and daily trends.</Text>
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
                        <View style={styles.trendHeaderRow}>
                            <View style={{ flex: 1, marginRight: 12 }}>
                                <Text style={styles.cardSectionTitle}>7-Day Trend</Text>
                                <Text style={styles.trendSubtext}>Daily performance movement for the current week</Text>
                            </View>
                            <View style={[
                                styles.trendBadge,
                                isUpwardTrend ? styles.trendBadgeUp : styles.trendBadgeDown,
                            ]}>
                                <Text style={[
                                    styles.trendBadgeLabel,
                                    isUpwardTrend ? styles.trendBadgeLabelUp : styles.trendBadgeLabelDown,
                                ]}>{trendDirectionLabel}</Text>
                                <Text style={[
                                    styles.trendBadgeValue,
                                    isUpwardTrend ? styles.trendBadgeValueUp : styles.trendBadgeValueDown,
                                ]}>{trendDeltaLabel}</Text>
                            </View>
                        </View>

                        <View style={styles.trendHighlightsRow}>
                            <View style={[styles.trendHighlightCard, styles.trendHighlightSpacing]}>
                                <Text style={styles.trendHighlightLabel}>Latest</Text>
                                <Text style={styles.trendHighlightValue}>{latestTrendValue}</Text>
                            </View>
                            <View style={[styles.trendHighlightCard, styles.trendHighlightSpacing]}>
                                <Text style={styles.trendHighlightLabel}>Peak</Text>
                                <Text style={styles.trendHighlightValue}>{highestTrendValue}</Text>
                            </View>
                            <View style={styles.trendHighlightCard}>
                                <Text style={styles.trendHighlightLabel}>Average</Text>
                                <Text style={styles.trendHighlightValue}>{averageTrendValue}</Text>
                            </View>
                        </View>

                        <View style={styles.chartSurface}>
                            <LineChart
                                data={{
                                    labels: trendData.map(d => d.day),
                                    datasets: [
                                        {
                                            data: trendData.map(d => d.value),
                                            color: (opacity = 1) => `rgba(46, 174, 126, ${opacity})`,
                                            strokeWidth: 3,
                                        }
                                    ]
                                }}
                                width={Dimensions.get("window").width - 88}
                                height={250}
                                withInnerLines={true}
                                withOuterLines={false}
                                withVerticalLines={false}
                                withShadow={false}
                                fromZero
                                chartConfig={{
                                    backgroundColor: "#F8FAFF",
                                    backgroundGradientFrom: "#F8FAFF",
                                    backgroundGradientTo: "#F8FAFF",
                                    decimalPlaces: 0,
                                    color: (opacity = 1) => `rgba(46, 174, 126, ${opacity})`,
                                    labelColor: (opacity = 1) => `rgba(90, 95, 125, ${opacity})`,
                                    propsForBackgroundLines: {
                                        stroke: "#E6EBF7",
                                        strokeDasharray: "0",
                                        strokeWidth: 1,
                                    },
                                    propsForDots: {
                                        r: "5",
                                        strokeWidth: "3",
                                        stroke: "#FFFFFF",
                                        fill: "#2EAE7E",
                                    },
                                    propsForLabels: {
                                        fontSize: 11,
                                        fontWeight: "600",
                                    },
                                    style: {
                                        borderRadius: 18
                                    },
                                }}
                                bezier
                                style={styles.trendChart}
                            />
                        </View>
                    </View>
                </View>

                <View style={styles.stackedSection}>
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

                    <View style={styles.revenueCardSpacing}>
                        <View style={styles.chartCard}>
                            <Text style={styles.cardSectionTitle}>Revenue by source</Text>
                            <View style={styles.revenueChart}>
                                {revenueSources.map((source) => (
                                    <View key={source.label} style={styles.revenueItem}>
                                        <Text style={styles.revenueValue}>{source.displayValue}</Text>
                                        <View style={styles.revenueBarContainer}>
                                            <View style={getRevenueBarStyle(source.height, source.color)} />
                                        </View>
                                        <Text style={styles.revenueLabelInline}>{source.label}</Text>
                                        <Text style={styles.revenueShare}>{source.shareLabel}</Text>
                                    </View>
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
        marginVertical: 4,
        borderRadius: 18,
        alignSelf: "center",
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
    trendHeaderRow: {
        width: "100%",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 14,
    },
    trendSubtext: {
        fontSize: 12,
        color: "#7A7F9A",
        fontWeight: "500",
        marginTop: -2,

    },
    trendBadge: {
        borderRadius: 14,
        paddingHorizontal: 12,
        paddingVertical: 8,
        minWidth: 94,
        alignItems: "center",
        borderWidth: 1,

    },
    trendBadgeUp: {
        backgroundColor: "#EEF8F3",
        borderColor: "#C5E8D8",
    },
    trendBadgeDown: {
        backgroundColor: "#FEF2F2",
        borderColor: "#FECACA",
    },
    trendBadgeLabel: {
        fontSize: 10,
        fontWeight: "600",
    },
    trendBadgeLabelUp: {
        color: "#4F7B68",
    },
    trendBadgeLabelDown: {
        color: "#9B3A3A",
    },
    trendBadgeValue: {
        fontSize: 18,
        fontWeight: "700",
        marginTop: 2,
    },
    trendBadgeValueUp: {
        color: "#1F9D6A",
    },
    trendBadgeValueDown: {
        color: "#E05353",
    },
    trendHighlightsRow: {
        width: "100%",
        flexDirection: "row",
        marginBottom: 16,
    },
    trendHighlightCard: {
        flex: 1,
        backgroundColor: "#F8FAFF",
        borderRadius: 14,
        paddingVertical: 12,
        paddingHorizontal: 12,
    },
    trendHighlightSpacing: {
        marginRight: 10,
    },
    trendHighlightLabel: {
        fontSize: 11,
        color: "#7A7F9A",
        fontWeight: "600",
    },
    trendHighlightValue: {
        marginTop: 4,
        fontSize: 20,
        color: "#1E2238",
        fontWeight: "700",
    },
    chartSurface: {
        width: "100%",
        backgroundColor: "#F8FAFF",
        borderRadius: 18,
        paddingTop: 8,
        paddingBottom: 4,
        paddingHorizontal: 8,
        borderWidth: 1,
        borderColor: "#EEF2FB",
    },
    stackedSection: {
        marginTop: 20,
        paddingHorizontal: 20,
    },
    revenueCardSpacing: {
        marginTop: 16,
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
        height: 130,
    },
    revenueItem: {
        flex: 1,
        alignItems: "center",
        justifyContent: "flex-end",
    },
    revenueValue: {
        fontSize: 10,
        color: "#1E2238",
        fontWeight: "700",
        marginBottom: 8,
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
    revenueLabelInline: {
        fontSize: 10,
        color: "#7A7F9A",
        fontWeight: "600",
        textAlign: "center",
        marginTop: 8,
    },
    revenueShare: {
        marginTop: 2,
        fontSize: 10,
        color: "#21C48B",
        fontWeight: "700",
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