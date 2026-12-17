import axios from "../axios";

/**
 * Admin Child Safety Report Review API Service
 * Interacts with TopX backend child safety report endpoints
 */

export const CHILD_SAFETY_CATEGORIES = [
  "bullying",
  "sexual_content",
  "grooming_or_exploitation",
  "inappropriate_contact",
  "self_harm_or_safety_risk",
  "other",
];

/**
 * Build URLSearchParams for listing child safety reports.
 * Filters (status, category, search) are optional and omitted when unset or "all".
 * @param {Object} params - { page, limit, search, status, category }
 * @returns {URLSearchParams}
 */
export const buildChildSafetyReportQueryParams = ({
  page = 1,
  limit = 20,
  search = "",
  status = "",
  category = "",
} = {}) => {
  const queryParams = new URLSearchParams();
  queryParams.append("page", Math.max(1, parseInt(page, 10) || 1));
  queryParams.append("limit", Math.min(100, Math.max(1, parseInt(limit, 10) || 20)));

  if (status && status !== "all" && status.trim()) {
    queryParams.append("status", status.trim());
  }

  if (category && category !== "all" && category.trim()) {
    queryParams.append("category", category.trim());
  }

  if (search && search.trim()) {
    queryParams.append("search", search.trim());
  }

  return queryParams;
};

/**
 * Get paginated list of child safety reports
 * @param {Object} params - { page, limit, search, status, category }
 */
export const getChildSafetyReports = async (params = {}) => {
  const queryParams = buildChildSafetyReportQueryParams(params);
  const queryString = queryParams.toString();
  const url = queryString
    ? `/admin/child-safety-reports?${queryString}`
    : "/admin/child-safety-reports";
  const response = await axios.get(url);
  return response.data;
};

/**
 * Get single child safety report for detailed review
 * @param {string} reportId - Report identifier
 */
export const getChildSafetyReport = async (reportId) => {
  if (!reportId) {
    throw new Error("reportId is required");
  }
  const response = await axios.get(
    `/admin/child-safety-reports/${encodeURIComponent(reportId)}`
  );
  return response.data;
};

/**
 * Update child safety report status (mark resolved or rejected)
 * @param {string} reportId
 * @param {Object} data - { status: 'resolved' | 'rejected', resolutionNote?: string }
 */
export const updateChildSafetyReportStatus = async (
  reportId,
  { status, resolutionNote } = {}
) => {
  if (!reportId) {
    throw new Error("reportId is required");
  }
  if (!status || !["resolved", "rejected"].includes(status)) {
    throw new Error("status must be 'resolved' or 'rejected'");
  }

  const payload = {
    status,
  };

  if (resolutionNote !== undefined && resolutionNote !== null) {
    const trimmed = String(resolutionNote).trim().slice(0, 1000);
    if (trimmed) {
      payload.resolutionNote = trimmed;
    }
  }

  const response = await axios.patch(
    `/admin/child-safety-reports/${encodeURIComponent(reportId)}/status`,
    payload
  );
  return response.data;
};
