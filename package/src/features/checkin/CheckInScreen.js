import { ScrollView, StyleSheet, Text, View, SafeAreaView, TouchableOpacity, TextInput } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Screen from "../../../components/layout/Screen";
import { useNavigation } from "@react-navigation/native";
import { ChevronLeft } from "lucide-react-native";
import { useCheckInController } from "./controllers/CheckInController";
import { GlobalStyleValues } from "../../../theme/GlobalStyles";

export default function CheckInScreen({ route }) {
    const navigation = useNavigation();
    const {
        guestName,
        roomNumber,
        checkInDate,
        checkOutDate,
        notes,
        errors,
        isRoomPrefilled,
        handleGuestNameChange,
        handleRoomNumberChange,
        handleCheckInDateChange,
        handleCheckOutDateChange,
        handleNotesChange,
        handleCancel,
        handleSave,
        setErrors
    } = useCheckInController(route);

    const field = (label, value, onChange, placeholder, errorKey, options = {}) => (
        <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>
                {label}
                {options.required && <Text style={styles.requiredStar}> *</Text>}
            </Text>
            <TextInput
                style={[styles.input, errors[errorKey] && styles.inputError]}
                value={value}
                onChangeText={(v) => { onChange(v); setErrors((e) => ({ ...e, [errorKey]: undefined })); }}
                placeholder={placeholder}
                placeholderTextColor="#A0A5B8"
                editable={options.editable !== false}
            />
            {errors[errorKey] && <Text style={styles.errorText}>{errors[errorKey]}</Text>}
        </View>
    );

    return (
        <Screen style={styles.screenContainer}>
            <SafeAreaView style={styles.safeArea}>
                <LinearGradient colors={["#2E2F7E", "#3A46B3"]} style={styles.header}>
                    <View style={styles.headerContent}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButtonContainer}>
                            <ChevronLeft size={16} color="#FFFFFF" strokeWidth={2.75} />
                            <Text style={styles.backButton}>Back</Text>
                        </TouchableOpacity>
                        <View style={styles.headerSpacer} />
                    </View>
                    <Text style={styles.headerTitle}>New Check-In</Text>
                    <Text style={styles.headerSubtitle}>Capture guest details, dates, and room assignment quickly.</Text>
                </LinearGradient>

                <ScrollView style={styles.scrollView} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
                    <View style={styles.formCard}>
                        <Text style={styles.sectionTitle}>Guest Details</Text>
                        {field("Guest Name", guestName, handleGuestNameChange, "e.g. John Smith", "guestName", { required: true })}
                        {field("Room Number", roomNumber, handleRoomNumberChange, "e.g. 101", "roomNumber", {
                            required: true,
                            editable: !isRoomPrefilled,
                        })}
                    </View>

                    <View style={styles.formCard}>
                        <Text style={styles.sectionTitle}>Stay Details</Text>
                        {field("Check-In Date", checkInDate, handleCheckInDateChange, "DD/MM/YYYY", "checkInDate", { required: true })}
                        {field("Check-Out Date", checkOutDate, handleCheckOutDateChange, "DD/MM/YYYY", "checkOutDate")}
                    </View>

                    <View style={styles.formCard}>
                        <Text style={styles.sectionTitle}>Notes</Text>
                        <TextInput
                            style={[styles.input, styles.notesInput]}
                            value={notes}
                            onChangeText={handleNotesChange}
                            placeholder="Any special requests or notes..."
                            placeholderTextColor="#A0A5B8"
                            multiline
                            numberOfLines={4}
                            textAlignVertical="top"
                        />
                    </View>

                    <View style={styles.buttonRow}>
                        <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
                            <Text style={styles.cancelButtonText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                            <Text style={styles.saveButtonText}>Save Check-In</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </SafeAreaView>
        </Screen>
    );
}

const styles = StyleSheet.create({
    screenContainer: { ...GlobalStyleValues.appScreen },
    safeArea: { ...GlobalStyleValues.appSafeArea },
    header: {
        ...GlobalStyleValues.heroHeader,
    },
    headerContent: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 18,
    },
    headerSpacer: { width: 50 },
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
    headerTitle: {
        ...GlobalStyleValues.heroHeaderTitle,
    },
    headerSubtitle: {
        marginTop: 6,
        color: "#D7DDF9",
        fontSize: 13,
        fontWeight: "500",
    },
    scrollView: { ...GlobalStyleValues.appScroll },
    container: {
        ...GlobalStyleValues.appScrollContent,
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 40,
    },
    formCard: {
        ...GlobalStyleValues.elevatedCard,
        borderRadius: 14,
        padding: 16,
        marginBottom: 16,
    },
    sectionTitle: {
        ...GlobalStyleValues.sectionTitleSm,
        marginBottom: 14,
    },
    fieldGroup: { marginBottom: 14 },
    fieldLabel: {
        ...GlobalStyleValues.fieldLabel,
        marginBottom: 5,
    },
    requiredStar: { color: "#E74C3C", fontWeight: "700" },
    input: {
        ...GlobalStyleValues.textInput,
    },
    inputError: {
        borderColor: "#E74C3C",
        backgroundColor: "#FFF5F5",
    },
    errorText: {
        fontSize: 11,
        color: "#E74C3C",
        fontWeight: "500",
        marginTop: 3,
    },
    notesInput: {
        height: 90,
        textAlignVertical: "top",
    },
    buttonRow: {
        flexDirection: "row",
        gap: 12,
        marginTop: 4,
    },
    cancelButton: {
        flex: 1,
        backgroundColor: "#F6F7FB",
        paddingVertical: 13,
        borderRadius: 10,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#C8CCDE",
    },
    cancelButtonText: {
        color: "#5A5F7D",
        fontSize: 14,
        fontWeight: "700",
    },
    saveButton: {
        flex: 2,
        backgroundColor: "#3A46B3",
        paddingVertical: 13,
        borderRadius: 10,
        alignItems: "center",
    },
    saveButtonText: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "700",
    },
});
