
import { ArrowDownRight, ArrowUpRight, DollarSign, Percent } from "lucide-react-native";
import { useState, useEffect } from "react";
import { ROOM_STATUS } from "../../../constants/roomStatus";
import { getAllRooms, getAllCheckIns } from "../../../../lib/dbQueries";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const toDateString = (date) => date.toISOString().split("T")[0];

const getDayLabel = (date) => ["S", "M", "T", "W", "T", "F", "S"][date.getDay()];

const getLast7Days = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        days.push(d);
    }
    return days;
};

const toPercent = (count, total) =>
    total > 0 ? Math.round((count / total) * 100) : 0;

// ─── Clean statuses (Vacant / Clean / Inspected) ──────────────────────────────
const CLEAN_STATUSES = [ROOM_STATUS.VACANT, ROOM_STATUS.CLEAN, ROOM_STATUS.INSPECTED];
const DIRTY_STATUSES = [ROOM_STATUS.CLEANING, ROOM_STATUS.DIRTY];

// ─── Initial (empty) state ────────────────────────────────────────────────────

const INITIAL_METRICS = [
    { label: "Occupancy", value: "—", icon: ArrowUpRight, bgColor: "#F6A046", iconColor: "#FFFFFF" },
    { label: "Arrivals", value: "—", icon: ArrowUpRight, bgColor: "#FF8A3D", iconColor: "#FFFFFF" },
    { label: "Departures", value: "—", icon: ArrowDownRight, bgColor: "#E0A800", iconColor: "#FFFFFF" },
    { label: "Rooms", value: "—", icon: DollarSign, bgColor: "#21C48B", iconColor: "#FFFFFF" },
];

const INITIAL_TREND = getLast7Days().map((d) => ({ day: getDayLabel(d), value: 0 }));

const INITIAL_ROOM_STATUS = [
    { label: ROOM_STATUS.CLEAN, value: 0, color: "#21C48B", percentage: 0 },
    { label: ROOM_STATUS.DIRTY, value: 0, color: "#FF6B6B", percentage: 0 },
    { label: ROOM_STATUS.OUT_OF_ORDER, value: 0, color: "#FFD93D", percentage: 0 },
    { label: ROOM_STATUS.OUT_OF_SERVICE, value: 0, color: "#FFA500", percentage: 0 },
];

// ─── Hook ─────────────────────────────────────────────────────────────────────

export const useDashboardController = () => {
    const [dailyMetrics, setDailyMetrics] = useState(INITIAL_METRICS);
    const [trendData, setTrendData] = useState(INITIAL_TREND);
    const [roomStatus, setRoomStatus] = useState(INITIAL_ROOM_STATUS);
    const [revenueSources] = useState([
        { label: "OTA", amount: 0, height: 0, color: "#334155", displayValue: "N/A", share: 0, shareLabel: "0%" },
        { label: "Website", amount: 0, height: 0, color: "#21C48B", displayValue: "N/A", share: 0, shareLabel: "0%" },
        { label: "Direct", amount: 0, height: 0, color: "#F6A046", displayValue: "N/A", share: 0, shareLabel: "0%" },
        { label: "Other", amount: 0, height: 0, color: "#FFD93D", displayValue: "N/A", share: 0, shareLabel: "0%" },
    ]);

    useEffect(() => {
        const load = async () => {
            try {
                const [rooms, checkIns] = await Promise.all([getAllRooms(), getAllCheckIns()]);
                const today = toDateString(new Date());
                const totalRooms = rooms.length;

                // ── Occupancy ─────────────────────────────────────────────────
                const occupiedCount = rooms.filter((r) => r.status === ROOM_STATUS.OCCUPIED).length;
                const occupancyPct = toPercent(occupiedCount, totalRooms);

                // ── Arrivals / Departures today ───────────────────────────────
                const arrivalsToday = checkIns.filter(
                    (ci) => ci.check_in_date === today && ci.status === "checked_in"
                ).length;
                const departuresToday = checkIns.filter(
                    (ci) => ci.check_out_date === today || ci.status === "checked_out"
                ).length;

                setDailyMetrics([
                    { label: "Occupancy", value: `${occupancyPct}%`, icon: Percent, bgColor: "#F6A046", iconColor: "#FFFFFF" },
                    { label: "Arrivals", value: String(arrivalsToday), icon: ArrowUpRight, bgColor: "#FF8A3D", iconColor: "#FFFFFF" },
                    { label: "Departures", value: String(departuresToday), icon: ArrowDownRight, bgColor: "#E0A800", iconColor: "#FFFFFF" },
                    { label: "Rooms", value: String(totalRooms), icon: DollarSign, bgColor: "#21C48B", iconColor: "#FFFFFF" },
                ]);

                // ── Room status breakdown ──────────────────────────────────────
                const cleanCount = rooms.filter((r) => CLEAN_STATUSES.includes(r.status)).length;
                const dirtyCount = rooms.filter((r) => DIRTY_STATUSES.includes(r.status)).length;
                const ooCount = rooms.filter((r) => r.status === ROOM_STATUS.OUT_OF_ORDER).length;
                const oosCount = rooms.filter((r) => r.status === ROOM_STATUS.OUT_OF_SERVICE).length;

                setRoomStatus([
                    { label: ROOM_STATUS.CLEAN, value: cleanCount, color: "#21C48B", percentage: toPercent(cleanCount, totalRooms) },
                    { label: ROOM_STATUS.DIRTY, value: dirtyCount, color: "#FF6B6B", percentage: toPercent(dirtyCount, totalRooms) },
                    { label: ROOM_STATUS.OUT_OF_ORDER, value: ooCount, color: "#FFD93D", percentage: toPercent(ooCount, totalRooms) },
                    { label: ROOM_STATUS.OUT_OF_SERVICE, value: oosCount, color: "#FFA500", percentage: toPercent(oosCount, totalRooms) },
                ]);

                // ── 7-Day trend: active occupied check-ins per day ────────────
                const trend = getLast7Days().map((date) => {
                    const ds = toDateString(date);
                    const occupied = checkIns.filter(
                        (ci) =>
                            ci.check_in_date <= ds &&
                            (ci.check_out_date == null || ci.check_out_date >= ds) &&
                            ci.status !== "cancelled"
                    ).length;
                    return { day: getDayLabel(date), value: occupied };
                });
                setTrendData(trend);

            } catch (err) {
                console.error("[DashboardController] Failed to load data:", err);
            }
        };

        load();
    }, []);

    return { dailyMetrics, trendData, roomStatus, revenueSources };
};