export const ROOM_STATUS = {
    CLEAN: "Clean",
    DIRTY: "Dirty",
    INSPECTED: "Inspected",
    OCCUPIED: "Occupied",
    VACANT: "Vacant",
    CLEANING: "Cleaning",
    OUT_OF_ORDER: "Out of Order",
    OUT_OF_SERVICE: "Out of Service",
};

export const ROOM_STATUS_COLORS = {
    [ROOM_STATUS.CLEAN]: "#2EAE7E",
    [ROOM_STATUS.DIRTY]: "#E74C3C",
    [ROOM_STATUS.INSPECTED]: "#3B3E9F",
    [ROOM_STATUS.OCCUPIED]: "#3B3E9F",
    [ROOM_STATUS.VACANT]: "#8ADCC1",
    [ROOM_STATUS.CLEANING]: "#2EAE7E",
    [ROOM_STATUS.OUT_OF_ORDER]: "#F39B3D",
    [ROOM_STATUS.OUT_OF_SERVICE]: "#C0392B",
};

export const ROOM_STATUS_TAGS = {
    [ROOM_STATUS.CLEAN]: { label: ROOM_STATUS.CLEAN, color: "#0C8A5C" },
    [ROOM_STATUS.DIRTY]: { label: ROOM_STATUS.DIRTY, color: "#C13B3B" },
    [ROOM_STATUS.INSPECTED]: { label: ROOM_STATUS.INSPECTED, color: "#3B3E9F" },
    [ROOM_STATUS.OCCUPIED]: { label: ROOM_STATUS.OCCUPIED, color: "#3B3E9F" },
    [ROOM_STATUS.CLEANING]: { label: ROOM_STATUS.CLEANING, color: "#2EAE7E" },
    [ROOM_STATUS.VACANT]: { label: ROOM_STATUS.VACANT, color: "#8ADCC1", text: "#1E2238" },
    [ROOM_STATUS.OUT_OF_ORDER]: { label: ROOM_STATUS.OUT_OF_ORDER, color: "#F39B3D" },
    [ROOM_STATUS.OUT_OF_SERVICE]: { label: ROOM_STATUS.OUT_OF_SERVICE, color: "#C0392B" },
};

export const ROOM_STATUS_LIST = Object.keys(ROOM_STATUS_COLORS);

export const getRoomStatusColor = (status) => ROOM_STATUS_COLORS[status] ?? "#7A7F9A";

export const isServiceRoomStatus = (status) =>
    status === ROOM_STATUS.OUT_OF_ORDER || status === ROOM_STATUS.OUT_OF_SERVICE;
