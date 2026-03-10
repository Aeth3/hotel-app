import { useNavigation } from "@react-navigation/native";
import housekeepingConfig from "../config.json";

const defaultMetrics = [
    { label: "Total Rooms", value: "0", delta: "No data", icon: "grid" },
    { label: "Occupied", value: "0", delta: "No data", icon: "bed" },
    { label: "Cleaning in Progress", value: "0", delta: "No data", icon: "clean" },
    { label: "Out of Service", value: "0", delta: "No data", icon: "alert" },
];

const defaultRooms = [
    { number: "---", type: "N/A", status: "N/A", color: "#CCCCCC" },
];

export const useHousekeepingController = () => {
    const navigation = useNavigation();
    const {
        metrics: rawMetrics,
        rooms: rawRooms,
    } = housekeepingConfig || {};

    const metrics = Array.isArray(rawMetrics) && rawMetrics.length > 0
        ? rawMetrics
        : defaultMetrics;

    const rooms = Array.isArray(rawRooms) && rawRooms.length > 0
        ? rawRooms
        : defaultRooms;
        
    const handleInspect = (room) => {
        navigation.navigate("RoomDetail", { room });
    };

    return {
        metrics,
        rooms,
        handleInspect
    };
}
