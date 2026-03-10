import { ScrollView, StyleSheet, Text, View, SafeAreaView, TouchableOpacity } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Screen from "../../../components/layout/Screen";
import { useNavigation } from "@react-navigation/native";
import { ChevronLeft } from "lucide-react-native";

export default function RoomDetailScreen({ route }) {
    const navigation = useNavigation();
    const room = route?.params?.room || {
        number: "101",
        type: "King",
        status: "Clean",
    };

    return (
        <Screen style={styles.screenContainer}>
            <SafeAreaView style={styles.safeArea}>
                <LinearGradient colors={["#2E2F7E", "#3A46B3"]} style={styles.header}>
                    <View style={styles.headerContent}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButtonContainer}>
                            <ChevronLeft size={16} color="#FFFFFF" strokeWidth={2.75} />
                            <Text style={styles.backButton}>Back</Text>
                        </TouchableOpacity>

                        <View style={{ width: 50 }} />
                    </View>
                    <Text style={styles.headerTitle}>Room Details</Text>
                </LinearGradient>

                <ScrollView style={styles.scrollView} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
                    <View style={styles.roomHeader}>
                        <View>
                            <Text style={styles.roomNumberTitle}>Room {room.number}</Text>
                            <Text style={styles.roomTypeText}>{room.type}</Text>
                        </View>
                    </View>

                    <View style={styles.statusBanner}>
                        <Text style={styles.statusBannerText}>{room.status.toUpperCase()}</Text>
                    </View>

                    <View style={styles.detailsCard}>
                        <Text style={styles.sectionTitle}>Details</Text>
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Assigned to</Text>
                            <Text style={styles.detailValue}>Julia O.</Text>
                        </View>
                        <View style={styles.divider} />
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Last inspected</Text>
                            <Text style={styles.detailValue}>10:24 AM</Text>
                        </View>
                        <View style={styles.divider} />
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Room Notes</Text>
                            <Text style={styles.detailValue}>VIP guest arriving at 3 PM</Text>
                        </View>
                    </View>

                    <View style={styles.statusCard}>
                        <Text style={styles.sectionTitle}>Status</Text>
                        <View style={styles.statusBadgesRow}>
                            <View style={styles.statusBadge}>
                                <Text style={styles.statusBadgeText}>Clean</Text>
                            </View>
                            <View style={[styles.statusBadge, styles.statusBadgeDirty]}>
                                <Text style={styles.statusBadgeText}>Dirty</Text>
                            </View>
                            <View style={[styles.statusBadge, styles.statusBadgeInspected]}>
                                <Text style={styles.statusBadgeText}>Inspected</Text>
                            </View>
                            <View style={[styles.statusBadge, styles.statusBadgeOOS]}>
                                <Text style={styles.statusBadgeText}>OOS</Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.reasonCard}>
                        <View style={styles.reasonRow}>
                            <View style={styles.reasonColumn}>
                                <Text style={styles.reasonLabel}>Reason</Text>
                                <Text style={styles.reasonValue}>Renovation</Text>
                            </View>
                            <View style={styles.reasonColumn}>
                                <Text style={styles.reasonLabel}>Expected Return</Text>
                                <Text style={styles.reasonValue}>06/02/2024</Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.notesCard}>
                        <Text style={styles.sectionTitle}>Notes</Text>
                        <View style={styles.notesInputPlaceholder}>
                            <Text style={styles.notesPlaceholderText}></Text>
                        </View>
                        <TouchableOpacity style={styles.addPhotoButton}>
                            <Text style={styles.addPhotoText}>📷 Add Photo</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.maintenanceCard}>
                        <View style={styles.maintenanceRow}>
                            <Text style={styles.maintenanceLabel}>Notify Maintenance</Text>
                            <View style={styles.toggleSwitch}>
                                <View style={styles.toggleThumb} />
                            </View>
                        </View>
                    </View>

                    <View style={styles.buttonRow}>
                        <TouchableOpacity style={styles.saveButton}>
                            <Text style={styles.saveButtonText}>Save</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.completeButton}>
                            <Text style={styles.completeButtonText}>Mark as Complete</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </SafeAreaView>
        </Screen>
    );
}

const styles = StyleSheet.create({
    screenContainer: {
        flex: 1,
        backgroundColor: "#F6F7FB",
    },
    safeArea: {
        flex: 1,
        backgroundColor: "#F6F7FB",
    },
    header: {
        paddingTop: 24,
        paddingHorizontal: 20,
        paddingBottom: 24,
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
    },
    headerContent: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 18,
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
        minHeight: 30,
        paddingRight: 8,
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
        color: "#FFFFFF",
        fontSize: 28,
        lineHeight: 34,
        fontWeight: "700",
    },
    scrollView: {
        flex: 1,
        backgroundColor: "#F6F7FB",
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
        backgroundColor: "#2EAE7E",
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: "center",
        marginBottom: 20,
    },
    statusBannerText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
        letterSpacing: 1,
    },
    detailsCard: {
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
    sectionTitle: {
        fontSize: 14,
        fontWeight: "700",
        color: "#1E2238",
        marginBottom: 12,
    },
    detailRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 8,
    },
    detailLabel: {
        fontSize: 12,
        color: "#5A5F7D",
        fontWeight: "600",
    },
    detailValue: {
        fontSize: 12,
        color: "#1E2238",
        fontWeight: "700",
    },
    divider: {
        height: 1,
        backgroundColor: "#EEF0FA",
        marginVertical: 8,
    },
    statusCard: {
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
    statusBadgesRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10,
    },
    statusBadge: {
        backgroundColor: "#2EAE7E",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 6,
    },
    statusBadgeDirty: {
        backgroundColor: "#E74C3C",
    },
    statusBadgeInspected: {
        backgroundColor: "#3B3E9F",
    },
    statusBadgeOOS: {
        backgroundColor: "#F39B3D",
    },
    statusBadgeText: {
        color: "#FFFFFF",
        fontSize: 11,
        fontWeight: "700",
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
    notesInputPlaceholder: {
        borderWidth: 1,
        borderColor: "#EEF0FA",
        borderRadius: 8,
        padding: 12,
        height: 80,
        marginBottom: 12,
        justifyContent: "flex-start",
    },
    notesPlaceholderText: {
        color: "#A0A5B8",
        fontSize: 14,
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
    toggleSwitch: {
        width: 50,
        height: 28,
        borderRadius: 14,
        backgroundColor: "#2EAE7E",
        justifyContent: "center",
        alignItems: "flex-end",
        paddingRight: 3,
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
        marginBottom: 32,
    },
    saveButton: {
        flex: 1,
        backgroundColor: "#2EAE7E",
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: "center",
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
    completeButtonText: {
        color: "#5A5F7D",
        fontSize: 14,
        fontWeight: "700",
    },
});
