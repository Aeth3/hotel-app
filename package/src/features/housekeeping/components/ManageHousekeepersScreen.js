import React from "react";
import {
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { ChevronLeft } from "lucide-react-native";
import Screen from "../../../../components/layout/Screen";
import { useManageHousekeepersController } from "../controllers/ManageHousekeepersController";
import { GlobalStyleValues } from "../../../../theme/GlobalStyles";

export default function ManageHousekeepersScreen() {
    const {
        housekeepers,
        newName,
        isSaving,
        activeCount,
        handleBack,
        handleNameChange,
        handleAddHousekeeper,
        handleToggleActive,
    } = useManageHousekeepersController();

    return (
        <Screen style={styles.screenContainer}>
            <SafeAreaView style={styles.safeArea}>
                <LinearGradient colors={["#2E2F7E", "#3A46B3"]} style={styles.header}>
                    <TouchableOpacity onPress={handleBack} style={styles.backButtonContainer}>
                        <ChevronLeft size={16} color="#FFFFFF" strokeWidth={2.75} />
                        <Text style={styles.backButton}>Back</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Housekeepers</Text>
                    <Text style={styles.headerSubtitle}>{activeCount} active staff</Text>
                </LinearGradient>

                <ScrollView style={styles.scrollView} contentContainerStyle={styles.container}>
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Add Housekeeper</Text>
                        <View style={styles.addRow}>
                            <TextInput
                                style={styles.input}
                                value={newName}
                                onChangeText={handleNameChange}
                                placeholder="Full name"
                                placeholderTextColor="#A0A5B8"
                            />
                            <TouchableOpacity
                                style={[styles.addButton, (!newName.trim() || isSaving) && styles.addButtonDisabled]}
                                onPress={handleAddHousekeeper}
                                disabled={!newName.trim() || isSaving}
                            >
                                <Text style={styles.addButtonText}>Add</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Team List</Text>
                        {housekeepers.map((item) => {
                            const isActive = Boolean(item.is_active);
                            return (
                                <View key={String(item.local_id)} style={styles.listRow}>
                                    <View style={styles.listLeft}>
                                        <Text style={[styles.nameText, !isActive && styles.nameTextInactive]}>
                                            {item.name}
                                        </Text>
                                        <Text style={styles.statusText}>{isActive ? "Active" : "Inactive"}</Text>
                                    </View>
                                    <TouchableOpacity
                                        style={[styles.toggleButton, isActive ? styles.deactivateButton : styles.activateButton]}
                                        onPress={() => handleToggleActive(item)}
                                        disabled={isSaving}
                                    >
                                        <Text style={styles.toggleButtonText}>{isActive ? "Deactivate" : "Activate"}</Text>
                                    </TouchableOpacity>
                                </View>
                            );
                        })}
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
    },
    backButtonContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 14,
    },
    backButton: {
        fontSize: 16,
        color: "#FFFFFF",
        fontWeight: "600",
        marginLeft: 2,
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
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 32,
    },
    card: {
        ...GlobalStyleValues.elevatedCard,
        borderRadius: 12,
        padding: 16,
        marginBottom: 14,
    },
    cardTitle: {
        ...GlobalStyleValues.sectionTitleSm,
        marginBottom: 10,
    },
    addRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    input: {
        ...GlobalStyleValues.textInput,
        flex: 1,
        paddingHorizontal: 10,
        marginRight: 10,
    },
    addButton: {
        backgroundColor: "#2EAE7E",
        borderRadius: 8,
        paddingHorizontal: 14,
        paddingVertical: 10,
    },
    addButtonDisabled: {
        backgroundColor: "#B9C1D6",
    },
    addButtonText: {
        color: "#FFFFFF",
        fontSize: 12,
        fontWeight: "700",
    },
    listRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: "#EEF0FA",
    },
    listLeft: {
        flex: 1,
        paddingRight: 12,
    },
    nameText: {
        color: "#1E2238",
        fontSize: 14,
        fontWeight: "600",
    },
    nameTextInactive: {
        color: "#7A7F9A",
    },
    statusText: {
        marginTop: 2,
        color: "#7A7F9A",
        fontSize: 11,
        fontWeight: "600",
    },
    toggleButton: {
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    deactivateButton: {
        backgroundColor: "#FEF2F2",
    },
    activateButton: {
        backgroundColor: "#EEF8F3",
    },
    toggleButtonText: {
        color: "#1E2238",
        fontSize: 11,
        fontWeight: "700",
    },
});
