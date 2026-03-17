import { useCallback, useEffect, useMemo, useState } from "react";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useGlobal } from "../../../../context/context";
import {
    getAllHousekeepersForManage,
    insertHousekeeper,
    setHousekeeperActive,
} from "../../../../lib/dbQueries";

export const useManageHousekeepersController = () => {
    const navigation = useNavigation();
    const { isDbReady } = useGlobal();
    const [housekeepers, setHousekeepers] = useState([]);
    const [newName, setNewName] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    const loadHousekeepers = useCallback(async () => {
        try {
            const rows = await getAllHousekeepersForManage();
            setHousekeepers(rows);
        } catch (error) {
            console.error("[ManageHousekeepersController] loadHousekeepers error:", error);
        }
    }, []);

    useEffect(() => {
        if (isDbReady) {
            loadHousekeepers();
        }
    }, [isDbReady, loadHousekeepers]);

    useFocusEffect(
        useCallback(() => {
            if (isDbReady) {
                loadHousekeepers();
            }
        }, [isDbReady, loadHousekeepers])
    );

    const activeCount = useMemo(
        () => housekeepers.filter((item) => Boolean(item.is_active)).length,
        [housekeepers]
    );

    const handleBack = () => navigation.goBack();

    const handleNameChange = (value) => setNewName(value);

    const handleAddHousekeeper = async () => {
        const trimmedName = newName.trim();
        if (!trimmedName || isSaving) return;

        setIsSaving(true);
        try {
            await insertHousekeeper(trimmedName);
            setNewName("");
            await loadHousekeepers();
        } catch (error) {
            console.error("[ManageHousekeepersController] handleAddHousekeeper error:", error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleToggleActive = async (housekeeper) => {
        if (!housekeeper || isSaving) return;

        setIsSaving(true);
        try {
            await setHousekeeperActive(housekeeper.local_id, !Boolean(housekeeper.is_active));
            await loadHousekeepers();
        } catch (error) {
            console.error("[ManageHousekeepersController] handleToggleActive error:", error);
        } finally {
            setIsSaving(false);
        }
    };

    return {
        housekeepers,
        newName,
        isSaving,
        activeCount,
        handleBack,
        handleNameChange,
        handleAddHousekeeper,
        handleToggleActive,
    };
};
