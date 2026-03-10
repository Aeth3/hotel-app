import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Screen from "../../../components/layout/Screen";
import { useFrontOfficeController } from "./controllers/FrontOfficeController";

export default function FrontOfficeScreen() {
    const { guests } = useFrontOfficeController();
    return (
        <Screen>
            <ScrollView style={styles.scrollView} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
                <LinearGradient colors={["#2E2F7E", "#3A46B3"]} style={styles.header}>
                    <View style={styles.brandRow}>
                        <View style={styles.brandBadge}>
                            <View style={styles.brandDot} />
                            <Text style={styles.brandText}>NOVUSOFT</Text>
                        </View>
                    </View>
                    <Text style={styles.headerTitle}>Front Office</Text>
                </LinearGradient>

                <View style={styles.section}>
                    <Text style={styles.cardSectionTitle}>Room Overview</Text>
                    <View style={styles.cardStack}>
                        <View style={styles.roomCard}>
                            <Text style={styles.roomLabel}>Room 101</Text>
                            <View style={styles.cleanBanner}>
                                <Text style={styles.cleanText}>CLEAN</Text>
                            </View>
                        </View>

                        <View style={styles.detailsCard}>
                            <Text style={styles.detailsTitle}>Details</Text>
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Assigned to</Text>
                                <Text style={styles.detailValue}>Julia O.</Text>
                            </View>
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Departs Tomorrow</Text>
                                <Text style={styles.detailValue}>10:24 AM</Text>
                            </View>
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Room Notes</Text>
                                <Text style={styles.detailValue}>VIP guest arriving at 3 PM</Text>
                            </View>
                        </View>

                        <View style={styles.searchCard}>
                            <TextInput
                                placeholder="Search guests"
                                placeholderTextColor="#9AA1B3"
                                style={styles.searchInput}
                            />
                        </View>

                        <View style={styles.guestsCard}>
                            {guests.map((guest) => (
                                <View key={guest.name} style={styles.guestRow}>
                                    <View style={styles.guestInfo}>
                                        <Text style={styles.guestName}>{guest.name}</Text>
                                        <Text style={styles.guestRoom}>{guest.room}</Text>
                                        <View style={styles.noteRow}>
                                            <View style={styles.noteDot} />
                                            <Text style={[styles.guestNote, { color: guest.noteColor }]}>
                                                {guest.note}
                                            </Text>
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
                            ))}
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
    section: {
        marginTop: 16,
        paddingHorizontal: 20,
    },
    cardSectionTitle: {
        fontSize: 16,
        color: "#1E2238",
        fontWeight: "700",
        marginBottom: 12,
        alignSelf: "flex-start",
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
    cardStack: {
        marginTop: -8,
    },
    roomCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        shadowColor: "#1E1B4B",
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
    },
    roomLabel: {
        fontSize: 13,
        color: "#5A5F7D",
        fontWeight: "600",
        marginBottom: 10,
    },
    cleanBanner: {
        backgroundColor: "#0C8A5C",
        borderRadius: 10,
        paddingVertical: 12,
        alignItems: "center",
    },
    cleanText: {
        color: "#FFFFFF",
        fontWeight: "700",
        letterSpacing: 1,
        fontSize: 15,
    },
    detailsCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        shadowColor: "#1E1B4B",
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
    },
    detailsTitle: {
        fontSize: 14,
        color: "#1E2238",
        fontWeight: "700",
        marginBottom: 10,
    },
    detailRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 6,
    },
    detailLabel: {
        fontSize: 12,
        color: "#5A5F7D",
        fontWeight: "600",
    },
    detailValue: {
        fontSize: 12,
        color: "#1E2238",
        fontWeight: "600",
    },
    searchCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginBottom: 16,
        shadowColor: "#1E1B4B",
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
    },
    searchInput: {
        fontSize: 12,
        color: "#1E2238",
        padding: 0,
    },
    guestsCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        shadowColor: "#1E1B4B",
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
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
});
