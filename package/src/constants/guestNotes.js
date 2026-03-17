export const GUEST_NOTE = {
    DEPARTS_TOMORROW: "Departs Tomorrow",
    BALANCE_DUE: "Balance Due",
    LATE_CHECK_OUT: "Late Check-Out",
    INSPECTED: "Inspected",
};

export const GUEST_NOTE_COLORS = {
    [GUEST_NOTE.DEPARTS_TOMORROW]: "#F39B3D",
    [GUEST_NOTE.BALANCE_DUE]: "#C13B3B",
    [GUEST_NOTE.LATE_CHECK_OUT]: "#6E5AD8",
    [GUEST_NOTE.INSPECTED]: "#1E5AAE",
};

export const getGuestNoteColor = (note) => GUEST_NOTE_COLORS[note] ?? "#5A5F7D";
