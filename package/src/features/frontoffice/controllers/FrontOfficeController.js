import frontOfficeConfig from "../config.json";

const defaultGuests = [
    {
        name: "No guests",
        room: "N/A",
        tag: { label: "N/A", color: "#CCCCCC" },
        note: "No data",
        noteColor: "#999999",
    },
];

export const useFrontOfficeController = () => {
    const { guests: rawGuests } = frontOfficeConfig || {};

    const guests = Array.isArray(rawGuests) && rawGuests.length > 0
        ? rawGuests
        : defaultGuests;

    return {
        guests,
    };
};
