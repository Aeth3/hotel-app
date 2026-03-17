import { useCallback, useEffect, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";

export const useRelativeNow = (refreshIntervalMs = 60000) => {
    const [nowTimestamp, setNowTimestamp] = useState(Date.now());

    useEffect(() => {
        const intervalId = setInterval(() => {
            setNowTimestamp(Date.now());
        }, refreshIntervalMs);

        return () => {
            clearInterval(intervalId);
        };
    }, [refreshIntervalMs]);

    useFocusEffect(
        useCallback(() => {
            setNowTimestamp(Date.now());
        }, [])
    );

    return nowTimestamp;
};
