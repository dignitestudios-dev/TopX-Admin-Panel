import { SuccessToast, ErrorToast } from "../components/global/Toaster";

/**
 * Status visual configurations for contests
 */
export const STATUS_CONFIG = {
  active: {
    label: "Active",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotClass: "bg-emerald-500",
    description: "Contest is currently active in the system.",
  },
  draft: {
    label: "Draft",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    dotClass: "bg-amber-500",
    description: "Contest is being prepared and is not yet live.",
  },
  inactive: {
    label: "Inactive",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-300",
    dotClass: "bg-slate-400",
    description: "Contest has been deactivated administratively.",
  },
  archived: {
    label: "Archived",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
    dotClass: "bg-purple-500",
    description: "Contest is archived and kept for historical record only.",
  },
};

/**
 * Get derived timeline status based on startsAt and endsAt dates
 * @param {string} startsAt
 * @param {string} endsAt
 * @returns {{ key: string, label: string, badgeClass: string, description: string }}
 */
export const getContestTimeline = (startsAt, endsAt) => {
  if (!startsAt || !endsAt) {
    return {
      key: "unknown",
      label: "Dates Unset",
      badgeClass: "bg-gray-100 text-gray-600 border-gray-200",
      description: "Contest schedule has not been configured.",
    };
  }

  const now = Date.now();
  const startTime = new Date(startsAt).getTime();
  const endTime = new Date(endsAt).getTime();

  if (isNaN(startTime) || isNaN(endTime)) {
    return {
      key: "invalid",
      label: "Invalid Dates",
      badgeClass: "bg-red-50 text-red-600 border-red-200",
      description: "Date values could not be parsed.",
    };
  }

  if (now < startTime) {
    return {
      key: "scheduled",
      label: "Scheduled",
      badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
      description: "Contest start date is in the future.",
    };
  }

  if (now > endTime) {
    return {
      key: "ended",
      label: "Date Range Ended",
      badgeClass: "bg-gray-100 text-gray-700 border-gray-300",
      description: "Contest end date has passed.",
    };
  }

  return {
    key: "running",
    label: "Currently Running",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    description: "Contest is currently within its active date window.",
  };
};

/**
 * Format ISO datetime string to local display datetime
 * @param {string} isoString
 * @returns {string}
 */
export const formatDateTime = (isoString) => {
  if (!isoString) return "N/A";
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return "N/A";

  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

/**
 * Format ISO datetime string to local display date only
 * @param {string} isoString
 * @returns {string}
 */
export const formatDate = (isoString) => {
  if (!isoString) return "N/A";
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return "N/A";

  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

/**
 * Convert ISO string to format suitable for <input type="datetime-local" />
 * Format: YYYY-MM-DDTHH:mm
 * @param {string} isoString
 * @returns {string}
 */
export const toLocalDatetimeInput = (isoString) => {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return "";

  const pad = (n) => String(n).padStart(2, "0");
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());

  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

/**
 * Convert local datetime-local input string to standard ISO-8601 UTC string
 * @param {string} localString - "YYYY-MM-DDTHH:mm"
 * @returns {string}
 */
export const fromLocalDatetimeInputToISO = (localString) => {
  if (!localString) return "";
  const date = new Date(localString);
  if (isNaN(date.getTime())) return "";
  return date.toISOString();
};

/**
 * Calculate 1-indexed global ranking for a paginated list
 * @param {number} currentPage
 * @param {number} itemsPerPage
 * @param {number} index
 * @returns {number}
 */
export const calculateRank = (currentPage, itemsPerPage, index) => {
  const page = Math.max(1, parseInt(currentPage, 10) || 1);
  const limit = Math.max(1, parseInt(itemsPerPage, 10) || 20);
  return (page - 1) * limit + index + 1;
};

/**
 * Copy text to clipboard and display user feedback toast
 * @param {string} text
 * @param {string} label
 */
export const copyToClipboard = async (text, label = "Item") => {
  if (!text) {
    ErrorToast(`No ${label.toLowerCase()} available to copy`);
    return;
  }

  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      // Fallback for older environments
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    SuccessToast(`${label} copied to clipboard!`);
  } catch (err) {
    console.error("Clipboard copy failed:", err);
    ErrorToast(`Failed to copy ${label.toLowerCase()}`);
  }
};
