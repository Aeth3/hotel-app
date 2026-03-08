export const bottomRoutes = [
    {
        name: "Dashboard",
        getComponent: () => require("@features/dashboard/DashboardScreen").default,
        options: {
            title: "Dashboard",
            headerShown: false,
        },
    },
    {
        name: "Housekeeping",
        getComponent: () => require("@features/housekeeping/HousekeepingScreen").default,
        options: {
            title: "Housekeeping",
            headerShown: false,
        },
    },
    {
        name: "Front Office",
        getComponent: () => require("@features/frontoffice/FrontOfficeScreen").default,
        options: {
            title: "Front Office",
            headerShown: false,
        },
    },
    {
        name: "Messaging",
        getComponent: () => require("../components/screens/MessagingScreen").default,
        options: {
            title: "Messaging",
            headerShown: false,
        },
    },
];