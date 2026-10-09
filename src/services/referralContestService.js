import axios from "../axios";

/**
 * Referral Contest Admin API Service
 * Interacts with TopX backend affiliate/contest admin endpoints.
 */

/**
 * Extract user-friendly error message from Axios error
 * @param {Error} error
 * @param {string} fallback
 * @returns {string}
 */
export const getApiErrorMessage = (error, fallback = "An unexpected error occurred.") => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.message) {
    return error.message;
  }
  return fallback;
};

/**
 * List referral contests with pagination, status filter, and search
 * @param {Object} params
 * @param {number} [params.page=1]
 * @param {number} [params.limit=20]
 * @param {string} [params.status] - "draft" | "active" | "inactive" | "archived" | "all"
 * @param {string} [params.search] - contest name search
 * @returns {Promise<{ success: boolean, message: string, pagination: Object, data: Array }>}
 */
export const getContests = async ({
  page = 1,
  limit = 20,
  status = "all",
  search = "",
} = {}) => {
  const queryParams = new URLSearchParams();
  queryParams.append("page", Math.max(1, parseInt(page, 10) || 1));
  queryParams.append("limit", Math.min(100, Math.max(1, parseInt(limit, 10) || 20)));

  if (status && status !== "all") {
    queryParams.append("status", status);
  }

  if (search && search.trim()) {
    queryParams.append("search", search.trim());
  }

  const response = await axios.get(`/affiliate/admin/contests?${queryParams.toString()}`);
  return response.data;
};

/**
 * Get a single referral contest by ID
 * @param {string} contestId
 * @returns {Promise<{ success: boolean, message: string, data: Object }>}
 */
export const getContestById = async (contestId) => {
  if (!contestId) {
    throw new Error("contestId is required");
  }
  const response = await axios.get(`/affiliate/admin/contests/${encodeURIComponent(contestId)}`);
  return response.data;
};

/**
 * Create a new referral contest
 * Accepts either FormData (when image is a local File) or a plain JS object
 * @param {FormData|Object} contestData
 * @returns {Promise<{ success: boolean, message: string, data: Object }>}
 */
export const createContest = async (contestData) => {
  // Let axios handle headers and boundary automatically for FormData
  const response = await axios.post("/affiliate/admin/contests", contestData);
  return response.data;
};

/**
 * Update contest details (name, image, description, startsAt, endsAt)
 * Note: Status MUST NOT be sent here; use updateContestStatus instead.
 * Archived contests and contests with winners cannot be edited.
 * @param {string} contestId
 * @param {FormData|Object} updateData
 * @returns {Promise<{ success: boolean, message: string, data: Object }>}
 */
export const updateContest = async (contestId, updateData) => {
  if (!contestId) {
    throw new Error("contestId is required");
  }
  const response = await axios.put(
    `/affiliate/admin/contests/${encodeURIComponent(contestId)}`,
    updateData
  );
  return response.data;
};

/**
 * Update contest lifecycle status (draft, active, inactive)
 * @param {string} contestId
 * @param {"draft"|"active"|"inactive"} status
 * @returns {Promise<{ success: boolean, message: string, data: Object }>}
 */
export const updateContestStatus = async (contestId, status) => {
  if (!contestId) {
    throw new Error("contestId is required");
  }
  if (!["draft", "active", "inactive"].includes(status)) {
    throw new Error(`Invalid status: ${status}. Allowed values: draft, active, inactive`);
  }
  const response = await axios.patch(
    `/affiliate/admin/contests/${encodeURIComponent(contestId)}/status`,
    { status }
  );
  return response.data;
};

/**
 * Archive a contest (soft delete, retains historical records and winner snapshot)
 * @param {string} contestId
 * @returns {Promise<{ success: boolean, message: string, data: Object }>}
 */
export const archiveContest = async (contestId) => {
  if (!contestId) {
    throw new Error("contestId is required");
  }
  const response = await axios.delete(
    `/affiliate/admin/contests/${encodeURIComponent(contestId)}`
  );
  return response.data;
};

/**
 * List contest participants with server-side ranking and pagination
 * @param {string} contestId
 * @param {Object} params
 * @param {number} [params.page=1]
 * @param {number} [params.limit=20]
 * @param {string} [params.search] - search across name, username, or email
 * @returns {Promise<{ success: boolean, message: string, pagination: Object, data: Array }>}
 */
export const getContestParticipants = async (
  contestId,
  { page = 1, limit = 20, search = "" } = {}
) => {
  if (!contestId) {
    throw new Error("contestId is required");
  }
  const queryParams = new URLSearchParams();
  queryParams.append("page", Math.max(1, parseInt(page, 10) || 1));
  queryParams.append("limit", Math.min(100, Math.max(1, parseInt(limit, 10) || 20)));

  if (search && search.trim()) {
    queryParams.append("search", search.trim());
  }

  const response = await axios.get(
    `/affiliate/admin/contests/${encodeURIComponent(contestId)}/participants?${queryParams.toString()}`
  );
  return response.data;
};

/**
 * Select a winner for a contest (irreversible action)
 * @param {string} contestId
 * @param {string} userId - User Object ID
 * @returns {Promise<{ success: boolean, message: string, data: Object }>}
 */
export const selectContestWinner = async (contestId, userId) => {
  if (!contestId) {
    throw new Error("contestId is required");
  }
  if (!userId) {
    throw new Error("userId is required");
  }
  const response = await axios.post(
    `/affiliate/admin/contests/${encodeURIComponent(contestId)}/winner`,
    { userId }
  );
  return response.data;
};
