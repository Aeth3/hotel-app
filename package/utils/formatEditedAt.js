export const formatEditedAt = (value, nowTimestamp) => {
    if (!value) {
        return "-";
    }

    const parsedDate = new Date(value);

    if (!Number.isFinite(parsedDate.getTime())) {
        return "-";
    }

    const diffInMs = Math.max(0, nowTimestamp - parsedDate.getTime());
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));

    if (diffInMinutes < 1) {
        return "just now";
    }

    if (diffInMinutes < 60) {
        return `${diffInMinutes}m ago`;
    }

    const diffInHours = Math.floor(diffInMinutes / 60);

    if (diffInHours < 24) {
        return `${diffInHours}h ago`;
    }

    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInDays < 7) {
        return `${diffInDays}d ago`;
    }

    const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
    const day = String(parsedDate.getDate()).padStart(2, "0");

    return `${month}/${day}`;
};
