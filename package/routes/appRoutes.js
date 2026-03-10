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
];

