import { StyleSheet } from "react-native";

export const GlobalStyleValues = {
    appScreen: {
        flex: 1,
        backgroundColor: "#F6F7FB",
    },
    appSafeArea: {
        flex: 1,
        backgroundColor: "#F6F7FB",
    },
    appScroll: {
        flex: 1,
        backgroundColor: "#F6F7FB",
    },
    appScrollContent: {
        flexGrow: 1,
        paddingBottom: 32,
        backgroundColor: "#F6F7FB",
    },
    heroBrandRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    heroBrandBadge: {
        flexDirection: "row",
        alignItems: "center",
    },
    heroBrandDot: {
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: "#55D4A2",
    },
    heroBrandText: {
        marginLeft: 10,
        color: "#FFFFFF",
        fontSize: 16,
        letterSpacing: 1.5,
        fontWeight: "700",
    },
    heroHeaderSubtitle: {
        color: "#D7DDF9",
        fontSize: 13,
        fontWeight: "500",
    },
    heroHeader: {
        paddingTop: 15,
        paddingHorizontal: 24,
        paddingBottom: 24,
        borderBottomLeftRadius: 28,
        borderBottomRightRadius: 28,
    },
    heroHeaderTitle: {
        marginTop: 5,
        color: "#FFFFFF",
        fontSize: 26,
        fontWeight: "700",
    },
    detailHeader: {
        paddingTop: 24,
        paddingHorizontal: 20,
        paddingBottom: 24,
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
    },
    detailHeaderTitle: {
        color: "#FFFFFF",
        fontSize: 28,
        lineHeight: 34,
        fontWeight: "700",
    },
    elevatedCard: {
        backgroundColor: "#FFFFFF",
        shadowColor: "#1E1B4B",
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
    },
    sectionTitleSm: {
        fontSize: 14,
        fontWeight: "700",
        color: "#1E2238",
    },
    sectionTitleMd: {
        fontSize: 16,
        fontWeight: "700",
        color: "#1E2238",
        marginBottom: 12,
    },
    fieldLabel: {
        fontSize: 12,
        color: "#5A5F7D",
        fontWeight: "600",
    },
    textInput: {
        borderWidth: 1,
        borderColor: "#E5E7F4",
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 9,
        fontSize: 13,
        color: "#1E2238",
        backgroundColor: "#F9FAFF",
    },
    centeredContent: {
        justifyContent: "center",
        alignItems: "center",
    },
};

const GlobalStyles = StyleSheet.create(GlobalStyleValues);

export default GlobalStyles;
