export const appRoutes = [
    {
        name: "Home",
        getComponent: () => require("../navigators/BottomNavigator").default,
        options: {
            title: "Home",
            headerShown: false,
        },
    },
    {
        name: "Map",
        getComponent: () => require("../components/ui/LeafletMap").default,
        options: {
            title: "Map",
            headerShown: false,
        },
    },
    {
        name: "RoomDetail",
        getComponent: () => require("../src/features/room/RoomScreen").default,
        options: {
            title: "Room Details",
            headerShown: false,
        },
    },
    {
        name: "CheckIn",
        getComponent: () => require("../src/features/checkin/CheckInScreen").default,
        options: {
            title: "New Check-In",
            headerShown: false,
        },
    },
    {
        name: "RoomConversation",
        getComponent: () => require("../src/features/messaging/RoomConversationScreen").default,
        options: {
            title: "Room Conversation",
            headerShown: false,
        },
    },
    {
        name: "ManageHousekeepers",
        getComponent: () => require("../src/features/housekeeping/components/ManageHousekeepersScreen").default,
        options: {
            title: "Manage Housekeepers",
            headerShown: false,
        },
    },
    {
        name: "RoomHistory",
        getComponent: () => require("../src/features/housekeeping/components/RoomHistoryScreen").default,
        options: {
            title: "Room History",
            headerShown: false,
        },
    },
    {
        name: "GuestList",
        getComponent: () => require("../src/features/frontoffice/components/GuestListScreen").default,
        options: {
            title: "Guest List",
            headerShown: false,
        },
    },
];

