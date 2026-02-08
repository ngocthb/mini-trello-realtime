export const colors = [
    { key: "blue", class: "bg-blue-500" },
    { key: "purple", class: "bg-purple-500" },
    { key: "orange", class: "bg-orange-500" },
    { key: "teal", class: "bg-teal-500" },
    { key: "gray", class: "bg-gray-500" }
];
export const colorsTask = [
    { key: "Blue", class: "bg-blue-100" },
    { key: "Red", class: "bg-red-50" },
    { key: "Orange", class: "bg-orange-50" },
    { key: "Green", class: "bg-green-50" },
    { key: "Purple", class: "bg-purple-50" },

];

export const formatColor = (colorKey) => {
    const colorsData = [...colors, ...colorsTask];
    return colorsData.find((c) => c.key === colorKey)?.class || "bg-primary-500";
}

export const getKeyByClass = (className) => {
    const colorsData = [...colors, ...colorsTask];
    const color = colorsData.find((c) => c.class === className);
    return color ? color.key : null;
}

export const firestoreToDate = (ts) => {
    if (!ts) return null;
    return new Date(ts._seconds * 1000);
}

export const timeAgo = (createdAt) => {
    const date = firestoreToDate(createdAt);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);

    if (seconds < 60) return "just now";

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;

    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} day${days > 1 ? "s" : ""} ago`;

    const weeks = Math.floor(days / 7);
    if (weeks < 4) return `${weeks} week${weeks > 1 ? "s" : ""} ago`;

    const months = Math.floor(days / 30);
    if (months < 12) return `${months} month${months > 1 ? "s" : ""} ago`;

    const years = Math.floor(days / 365);
    return `${years} year${years > 1 ? "s" : ""} ago`;
};


export const formatDateTime = (isoString) => {
    const date = new Date(isoString);

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");

    return `${day}/${month}/${year} ${hours}:${minutes}`;
};


export const formatExpirationTime = (expiresAt) => {
    if (!expiresAt) return "";
    const timestamp = expiresAt._seconds ? expiresAt._seconds * 1000 : new Date(expiresAt).getTime();
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

export const formatTimestamp = (ts) => {
    const date = new Date(ts.seconds * 1000 + ts.nanoseconds / 1e6);

    return date.toLocaleString("vi-VN", {
        hour12: false,
        timeZone: "Asia/Ho_Chi_Minh"
    });
}