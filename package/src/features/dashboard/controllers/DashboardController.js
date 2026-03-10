
import { ArrowDownRight, ArrowUpRight, DollarSign, Percent } from "lucide-react-native";
import dashboardConfig from "../config.json";

const iconMap = {
    DollarSign,
    Percent,
    ArrowUpRight,
    ArrowDownRight,
};

const defaultDailyMetrics = [
    { label: "Revenue", value: "$0", icon: "DollarSign", bgColor: "#21C48B", iconColor: "#FFFFFF" },
    { label: "Occupancy", value: "0%", icon: "Percent", bgColor: "#F6A046", iconColor: "#FFFFFF" },
    { label: "Arrivals", value: "0", icon: "ArrowUpRight", bgColor: "#FF8A3D", iconColor: "#FFFFFF" },
    { label: "Departures", value: "0", icon: "ArrowDownRight", bgColor: "#E0A800", iconColor: "#FFFFFF" },
];

const defaultTrendData = [
    { day: "M", value: 0 },
    { day: "T", value: 0 },
    { day: "W", value: 0 },
    { day: "T", value: 0 },
    { day: "F", value: 0 },
    { day: "S", value: 0 },
    { day: "S", value: 0 },
];

const defaultRoomStatus = [
    { label: "Clean", value: 0, color: "#21C48B", percentage: 0 },
    { label: "Dirty", value: 0, color: "#FF6B6B", percentage: 0 },
    { label: "OOO", value: 0, color: "#FFD93D", percentage: 0 },
    { label: "OOS", value: 0, color: "#FFA500", percentage: 0 },
];

const defaultRevenueSources = [
    { label: "OTA", height: 0, color: "#334155" },
    { label: "Website", height: 0, color: "#21C48B" },
    { label: "Direct", height: 0, color: "#F6A046" },
    { label: "Other", height: 0, color: "#FFD93D" },
];

const toNumber = (value, fallback = 0) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
};

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export const useDashboardController = () => {
    const {
        dailyMetrics: rawDailyMetrics,
        trendData: rawTrendData,
        roomStatus: rawRoomStatus,
        revenueSources: rawRevenueSources,
    } = dashboardConfig || {};

    const dailyMetrics = Array.isArray(rawDailyMetrics) && rawDailyMetrics.length > 0
        ? rawDailyMetrics
        : defaultDailyMetrics;
    const trendData = Array.isArray(rawTrendData) && rawTrendData.length > 0
        ? rawTrendData
        : defaultTrendData;
    const roomStatus = Array.isArray(rawRoomStatus) && rawRoomStatus.length > 0
        ? rawRoomStatus
        : defaultRoomStatus;
    const revenueSources = Array.isArray(rawRevenueSources) && rawRevenueSources.length > 0
        ? rawRevenueSources
        : defaultRevenueSources;

    const metricsWithIcons = dailyMetrics.map((item) => ({
        ...item,
        icon: iconMap[item?.icon] || DollarSign,
    }));

    const normalizedTrendData = trendData.map((item) => ({
        day: typeof item?.day === "string" && item.day.length > 0 ? item.day : "-",
        value: clamp(toNumber(item?.value, 0), 0, 1000),
    }));

    const normalizedRoomStatus = roomStatus.map((item) => ({
        ...item,
        value: toNumber(item?.value, 0),
        percentage: clamp(toNumber(item?.percentage, 0), 0, 100),
    }));

    const normalizedRevenueSources = revenueSources.map((item) => ({
        ...item,
        height: clamp(toNumber(item?.height, 0), 0, 100),
    }));

    return {
        dailyMetrics: metricsWithIcons,
        trendData: normalizedTrendData,
        roomStatus: normalizedRoomStatus,
        revenueSources: normalizedRevenueSources,
    };
};