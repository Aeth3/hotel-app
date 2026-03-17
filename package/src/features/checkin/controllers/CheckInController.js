import { useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { insertCheckIn } from "../../../../lib/dbQueries";

const today = () => {
    const date = new Date();
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
};

const toIsoDate = (dmy) => {
    const [day, month, year] = (dmy || "").split("/");
    return year && month && day ? `${year}-${month}-${day}` : dmy;
};

export const useCheckInController = (route) => {
    const navigation = useNavigation();
    const prefill = route?.params || {};

    const [guestName, setGuestName] = useState("");
    const [roomNumber, setRoomNumber] = useState(prefill.roomNumber || "");
    const [checkInDate, setCheckInDate] = useState(today());
    const [checkOutDate, setCheckOutDate] = useState("");
    const [notes, setNotes] = useState("");
    const [errors, setErrors] = useState({});

    const validate = () => {
        const newErrors = {};
        if (!guestName.trim()) newErrors.guestName = "Guest name is required.";
        if (!roomNumber.trim()) newErrors.roomNumber = "Room number is required.";
        if (!checkInDate.trim()) newErrors.checkInDate = "Check-in date is required.";
        return newErrors;
    };

    const clearError = (field) => {
        setErrors((previousErrors) => ({ ...previousErrors, [field]: undefined }));
    };

    const handleGuestNameChange = (value) => {
        setGuestName(value);
        clearError("guestName");
    };

    const handleRoomNumberChange = (value) => {
        setRoomNumber(value);
        clearError("roomNumber");
    };

    const handleCheckInDateChange = (value) => {
        setCheckInDate(value);
        clearError("checkInDate");
    };

    const handleCheckOutDateChange = (value) => {
        setCheckOutDate(value);
    };

    const handleNotesChange = (value) => {
        setNotes(value);
    };

    const handleCancel = () => {
        navigation.goBack();
    };

    const handleSave = async () => {
        const newErrors = validate();
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        try {
            await insertCheckIn({
                guestName: guestName.trim(),
                roomNumber: roomNumber.trim(),
                checkInDate: toIsoDate(checkInDate),
                checkOutDate: checkOutDate.trim() ? toIsoDate(checkOutDate) : null,
                notes: notes.trim() || null,
            });
            navigation.goBack();
        } catch (error) {
            console.error("[CheckInController] save error:", error);
        }
    };

    return {
        guestName,
        roomNumber,
        checkInDate,
        checkOutDate,
        notes,
        errors,
        isRoomPrefilled: Boolean(prefill.roomNumber),
        handleGuestNameChange,
        handleRoomNumberChange,
        handleCheckInDateChange,
        handleCheckOutDateChange,
        handleNotesChange,
        handleCancel,
        handleSave,
        setErrors
    };
};
