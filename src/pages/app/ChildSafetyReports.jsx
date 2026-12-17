/* eslint-disable react/prop-types */
import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  X,
  AlertTriangle,
  Loader2,
  RefreshCw,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  UserX,
  UserCheck,
  ExternalLink,
  ShieldAlert,
  Tag,
  MessageSquare,
  FileText,
} from "lucide-react";
import {
  CHILD_SAFETY_CATEGORIES,
  getChildSafetyReports,
  getChildSafetyReport,
  updateChildSafetyReportStatus,
} from "../../services/adminChildSafetyReportService";
import { setAdminUserSuspension } from "../../services/adminUserService";
import { SuccessToast, ErrorToast } from "../../components/global/Toaster";
import UserAvatar from "../../components/common/UserAvatar";

const CATEGORY_STYLES = {
  bullying: "bg-amber-50 text-amber-800 border-amber-200",
  sexual_content: "bg-red-100 text-red-900 border-red-300",
  grooming_or_exploitation: "bg-rose-50 text-rose-800 border-rose-200",
  inappropriate_contact: "bg-orange-50 text-orange-800 border-orange-200",
  self_harm_or_safety_risk: "bg-purple-50 text-purple-800 border-purple-200",
  other: "bg-gray-100 text-gray-700 border-gray-200",
};

const formatCategoryLabel = (category) => {
  if (!category) return "Uncategorized";
  return String(category)
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
};

const getReportId = (report) => report?._id || report?.id;

const getReporter = (report) => report?.reportedBy || report?.reporter || null;

const getReportedUser = (report) =>
  report?.reportedUser || report?.targetUser || report?.offender || null;

const getReportedUserId = (report) =>
  report?.reportedUserId || getReportedUser(report)?._id || getReportedUser(report)?.id;

const getReportSummaryText = (report) =>
  report?.description ||
  report?.reason ||
  report?.details ||
  report?.message ||
  "No details provided";

const getReportAttachments = (report) => {
  const raw =
    report?.evidence || report?.attachments || report?.screenshots || report?.media;
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item, idx) => {
      if (typeof item === "string") {
        return { id: idx, url: item };
      }
      return {
        id: item?._id || item?.id || idx,
        url: item?.fileUrl || item?.url || item?.uri || "",
      };
    })
    .filter((item) => Boolean(item.url));
};

const ReportStatusBadge = ({ status }) => {
  const normalized = (status || "pending").toLowerCase();
  if (normalized === "resolved") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
        Resolved
      </span>
    );
  }
  if (normalized === "rejected") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
        <XCircle className="w-3.5 h-3.5 text-rose-600" />
        Rejected
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
      <Clock className="w-3.5 h-3.5 text-amber-600" />
      Pending Review
    </span>
  );
};

const CategoryBadge = ({ category }) => {
  const key = (category || "other").toLowerCase();
  const style =
    CATEGORY_STYLES[key] || "bg-orange-50 text-orange-800 border-orange-200";
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border ${style}`}
    >
      <Tag className="w-3 h-3" />
      {formatCategoryLabel(category)}
    </span>
  );
};

const UserSummaryCard = ({
  title,
  user,
  fallbackName,
  userId,
  onViewProfile,
  onToggleSuspend,
}) => (
  <div className="p-4 rounded-2xl border border-gray-200 bg-gray-50/50 flex flex-col justify-between">
    <div>
      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-3">
        {title}
      </span>
      {user ? (
        <div className="flex items-start gap-3">
          <UserAvatar
            src={user.profilePicture}
            name={user.name || fallbackName}
            size="md"
          />
          <div className="min-w-0 flex-1">
            <div className="font-semibold text-gray-900 text-sm truncate">
              {user.name || fallbackName}
            </div>
            {user.username && (
              <div className="text-xs text-orange-600 font-medium truncate">
                @{user.username}
              </div>
            )}
            <div className="text-xs text-gray-500 truncate mt-0.5">
              {user.email || "No email"}
            </div>
          </div>
        </div>
      ) : (
        <p className="text-xs text-gray-500 italic">No user information available</p>
      )}
    </div>

    {(userId || (user && onToggleSuspend)) && (
      <div className="mt-4 pt-3 border-t border-gray-200 flex items-center justify-between gap-2">
        {userId ? (
          <button
            type="button"
            onClick={() => onViewProfile(userId)}
            className="text-xs font-semibold text-[#DE4B12] hover:underline inline-flex items-center gap-1"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Full Profile</span>
          </button>
        ) : (
          <span />
        )}

        {user && onToggleSuspend && (
          <button
            type="button"
            onClick={() => onToggleSuspend(user)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition inline-flex items-center gap-1.5 shadow-sm ${
              user.isSuspended
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                : "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
            }`}
          >
            {user.isSuspended ? (
              <>
                <UserCheck className="w-3.5 h-3.5" />
                <span>Restore User</span>
              </>
            ) : (
              <>
                <UserX className="w-3.5 h-3.5" />
                <span>Suspend User</span>
              </>
            )}
          </button>
        )}
      </div>
    )}
  </div>
);

const ChildSafetyReports = () => {
  const navigate = useNavigate();

  // Reports list state
  const [reports, setReports] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    itemsPerPage: 20,
    totalItems: 0,
    totalPages: 0,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  // Filters & Search
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Review Modal State
  const [selectedReport, setSelectedReport] = useState(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [resolutionNote, setResolutionNote] = useState("");
  const [submittingAction, setSubmittingAction] = useState(null); // null | "resolved" | "rejected"
  const isSubmittingStatus = submittingAction !== null;

  // User Suspension Modal State
  const [suspensionModal, setSuspensionModal] = useState({
    isOpen: false,
    user: null,
    isSuspendedTarget: false,
    loading: false,
  });

  // Debounced search
  const searchTimeoutRef = useRef(null);
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchInput(val);
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedSearch(val);
      setPagination((prev) => ({ ...prev, currentPage: 1 }));
    }, 350);
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setDebouncedSearch("");
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  // Use the backend-supported category enum values for filtering
  const categoryOptions = CHILD_SAFETY_CATEGORIES;

  // Fetch Reports List
  const fetchReports = useCallback(
    async (page = 1) => {
      try {
        setIsLoading(true);
        setFetchError(null);

        const res = await getChildSafetyReports({
          page,
          limit: 20,
          search: debouncedSearch,
          status: statusFilter,
          category: categoryFilter,
        });

        const list = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res?.data?.reports)
          ? res.data.reports
          : Array.isArray(res?.reports)
          ? res.reports
          : null;

        if (res && res.success !== false && list !== null) {
          setReports(list);
          setPagination(
            res.pagination || {
              currentPage: page,
              itemsPerPage: 20,
              totalItems: list.length,
              totalPages: 1,
            }
          );
        } else {
          setFetchError(res?.message || "Failed to load child safety reports");
        }
      } catch (err) {
        console.error("Error fetching child safety reports:", err);
        const safeMessage =
          err?.response?.data?.message ||
          err?.message ||
          "Unable to load child safety reports. Please check your connection and try again.";
        setFetchError(safeMessage);
      } finally {
        setIsLoading(false);
      }
    },
    [debouncedSearch, statusFilter, categoryFilter]
  );

  useEffect(() => {
    fetchReports(pagination.currentPage);
  }, [fetchReports, pagination.currentPage]);

  // Open Report Review Modal
  const handleOpenReview = async (report) => {
    const reportId = getReportId(report);
    setSelectedReport(report);
    setResolutionNote(report.resolutionNote || "");

    if (!reportId) return;
    try {
      setIsDetailLoading(true);
      const res = await getChildSafetyReport(reportId);
      const detail = res?.data?.report || res?.data || null;
      if (res && res.success !== false && detail) {
        setSelectedReport(detail);
        setResolutionNote(detail.resolutionNote || "");
      }
    } catch (err) {
      console.warn("Could not refetch single child safety report detail:", err);
    } finally {
      setIsDetailLoading(false);
    }
  };

  const handleCloseReview = () => {
    if (isSubmittingStatus) return;
    setSelectedReport(null);
    setResolutionNote("");
  };

  // Handle Mark Resolved / Rejected
  const handleUpdateStatus = async (targetStatus) => {
    if (!selectedReport) return;
    const reportId = getReportId(selectedReport);
    if (!reportId) return;

    if (
      selectedReport.status === "resolved" ||
      selectedReport.status === "rejected"
    ) {
      ErrorToast("This report has already been reviewed and cannot be modified.");
      return;
    }

    try {
      setSubmittingAction(targetStatus);
      const res = await updateChildSafetyReportStatus(reportId, {
        status: targetStatus,
        resolutionNote,
      });

      if (res && res.success !== false) {
        SuccessToast(
          res.message ||
            (targetStatus === "resolved"
              ? "Child safety report marked as resolved"
              : "Child safety report marked as rejected")
        );

        const serverUpdated = res?.data?.report || res?.data;
        const updated =
          serverUpdated && typeof serverUpdated === "object"
            ? { ...selectedReport, ...serverUpdated }
            : {
                ...selectedReport,
                status: targetStatus,
                resolutionNote: resolutionNote.trim(),
                reviewedAt: new Date().toISOString(),
              };

        setSelectedReport(updated);
        setReports((prev) =>
          prev.map((r) => (getReportId(r) === reportId ? updated : r))
        );

        fetchReports(pagination.currentPage);
      } else {
        ErrorToast(res?.message || "Failed to update report status");
      }
    } catch (err) {
      console.error("Child safety status update error:", err);
      const safeMessage =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to update report status";
      ErrorToast(safeMessage);
    } finally {
      setSubmittingAction(null);
    }
  };

  // Suspend / Restore Reported User
  const openSuspensionConfirm = (userToSuspend) => {
    setSuspensionModal({
      isOpen: true,
      user: userToSuspend,
      isSuspendedTarget: !userToSuspend.isSuspended,
      loading: false,
    });
  };

  const handleConfirmSuspension = async () => {
    const { user, isSuspendedTarget } = suspensionModal;
    if (!user) return;
    const targetUserId = user._id || user.id;

    try {
      setSuspensionModal((prev) => ({ ...prev, loading: true }));
      const res = await setAdminUserSuspension(targetUserId, isSuspendedTarget);

      if (res && res.success) {
        SuccessToast(
          res.message ||
            (isSuspendedTarget
              ? "User suspended successfully"
              : "User restored successfully")
        );

        const updateUserField = (u) =>
          u && (u._id || u.id) === targetUserId
            ? {
                ...u,
                isSuspended: isSuspendedTarget,
                isDeactivatedByAdmin: isSuspendedTarget,
              }
            : u;

        if (selectedReport) {
          setSelectedReport((prev) => ({
            ...prev,
            reportedUser: updateUserField(prev.reportedUser),
            targetUser: updateUserField(prev.targetUser),
          }));
        }

        setReports((prev) =>
          prev.map((r) => ({
            ...r,
            reportedUser: updateUserField(r.reportedUser),
            targetUser: updateUserField(r.targetUser),
          }))
        );
      } else {
        ErrorToast(res?.message || "Action failed");
      }
    } catch (err) {
      console.error("Suspension error:", err);
      const safeMessage =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to update user suspension state";
      ErrorToast(safeMessage);
    } finally {
      setSuspensionModal({
        isOpen: false,
        user: null,
        isSuspendedTarget: false,
        loading: false,
      });
    }
  };

  const hasActiveFilters =
    Boolean(searchInput) || statusFilter !== "all" || categoryFilter !== "all";

  return (
    <div className="p-6 min-h-screen bg-gray-50/50 font-sans pb-20">
      {/* Header */}
      <div className="p-6 md:p-8 rounded-2xl bg-white shadow-sm border border-orange-200/60 mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 bg-orange-100 text-[#DE4B12] rounded-xl">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">
              Child Safety Reports
            </h1>
            <p className="text-gray-500 text-sm mt-0.5">
              Review child safety reports, inspect flagged details, and resolve or reject cases.
            </p>
          </div>
        </div>

        {/* Quick Stats Pill & Refresh */}
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-orange-50 border border-orange-200 rounded-xl text-center">
            <span className="text-xs text-orange-600 font-medium block">
              Total Reports
            </span>
            <span className="text-lg font-bold text-[#DE4B12]">
              {pagination.totalItems || 0}
            </span>
          </div>

          <button
            onClick={() => fetchReports(pagination.currentPage)}
            disabled={isLoading}
            className="p-2.5 rounded-xl border border-gray-200 text-gray-600 hover:text-[#DE4B12] hover:border-orange-200 hover:bg-orange-50 transition shadow-sm"
            title="Refresh Child Safety Reports"
          >
            <RefreshCw
              className={`w-5 h-5 ${isLoading ? "animate-spin text-[#DE4B12]" : ""}`}
            />
          </button>
        </div>
      </div>

      {/* Controls Bar: Status Tabs, Category Filter & Search */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm mb-6 flex flex-col lg:flex-row items-center justify-between gap-4">
        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 bg-gray-100 p-1 rounded-xl w-full lg:w-auto">
          {[
            { key: "all", label: "All Status" },
            { key: "pending", label: "Pending" },
            { key: "resolved", label: "Resolved" },
            { key: "rejected", label: "Rejected" },
          ].map((tab) => {
            const isActive = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => {
                  setStatusFilter(tab.key);
                  setPagination((prev) => ({ ...prev, currentPage: 1 }));
                }}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all text-center ${
                  isActive
                    ? "bg-[#DE4B12] text-white shadow-sm"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-200/60"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Category Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPagination((prev) => ({ ...prev, currentPage: 1 }));
            }}
            className="w-full sm:w-48 h-9 px-3 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium text-gray-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-400/40 focus:border-[#DE4B12] transition"
          >
            <option value="all">All Categories</option>
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {formatCategoryLabel(cat)}
              </option>
            ))}
          </select>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={handleSearchChange}
              placeholder="Search reports..."
              className="w-full h-9 pl-9 pr-8 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-400/40 focus:border-[#DE4B12] transition"
            />
            {searchInput && (
              <button
                onClick={handleClearSearch}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5 rounded-full"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {fetchError && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 text-red-500" />
            <span className="text-sm font-medium">{fetchError}</span>
          </div>
          <button
            onClick={() => fetchReports(pagination.currentPage)}
            className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700 transition"
          >
            Retry
          </button>
        </div>
      )}

      {/* Main Table / List */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-4">
            {Array(5)
              .fill(0)
              .map((_, i) => (
                <div
                  key={i}
                  className="h-16 bg-gray-100/70 rounded-xl animate-pulse"
                />
              ))}
          </div>
        ) : reports.length === 0 ? (
          <div className="p-16 text-center">
            <div className="w-16 h-16 bg-orange-100 text-[#DE4B12] rounded-full flex items-center justify-center mx-auto mb-4">
              <ShieldAlert className="w-8 h-8 opacity-75" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800">
              No child safety reports found
            </h3>
            <p className="text-sm text-gray-500 max-w-sm mx-auto mt-1 mb-5">
              {hasActiveFilters
                ? "No child safety reports match your current filter or search criteria."
                : "There are currently no child safety reports submitted in the system."}
            </p>
            {hasActiveFilters && (
              <button
                onClick={() => {
                  handleClearSearch();
                  setStatusFilter("all");
                  setCategoryFilter("all");
                }}
                className="px-4 py-2 bg-orange-50 text-[#DE4B12] border border-orange-200 rounded-xl text-sm font-medium hover:bg-orange-100 transition"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50/80 text-gray-600 border-b border-gray-200 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3.5 px-4">Reporter</th>
                  <th className="py-3.5 px-4">Reported User</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Details</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {reports.map((report) => {
                  const id = getReportId(report);
                  const reporter = getReporter(report);
                  const reportedUser = getReportedUser(report);
                  const reportedUserId = getReportedUserId(report);
                  const isUserSuspended = Boolean(reportedUser?.isSuspended);
                  const summaryText = getReportSummaryText(report);

                  return (
                    <tr
                      key={id}
                      className="hover:bg-orange-50/30 transition-colors"
                    >
                      {/* Reporter */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <UserAvatar
                            src={reporter?.profilePicture}
                            name={reporter?.name || "Reporter"}
                            size="sm"
                          />
                          <div className="min-w-0 max-w-[140px]">
                            <div className="font-semibold text-gray-900 truncate">
                              {reporter?.name || "Anonymous User"}
                            </div>
                            {reporter?.username && (
                              <div className="text-[11px] text-gray-400 truncate">
                                @{reporter.username}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Reported User */}
                      <td className="py-3.5 px-4">
                        {reportedUser || reportedUserId ? (
                          <div className="flex items-center gap-2.5">
                            <UserAvatar
                              src={reportedUser?.profilePicture}
                              name={reportedUser?.name || "Reported User"}
                              size="sm"
                            />
                            <div className="min-w-0 max-w-[140px]">
                              <button
                                onClick={() => {
                                  if (reportedUserId) {
                                    navigate(`/app/user-details/${reportedUserId}`);
                                  }
                                }}
                                className="font-semibold text-gray-900 hover:text-[#DE4B12] transition truncate text-left block"
                                title="Inspect User Profile"
                              >
                                {reportedUser?.name || "View User"}
                              </button>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                {isUserSuspended ? (
                                  <span className="px-1.5 py-0.2 rounded text-[10px] bg-red-100 text-red-700 font-semibold">
                                    Suspended
                                  </span>
                                ) : (
                                  <span className="px-1.5 py-0.2 rounded text-[10px] bg-emerald-100 text-emerald-700 font-medium">
                                    Active
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <span className="text-gray-400 italic">Not specified</span>
                        )}
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <CategoryBadge category={report.category} />
                      </td>

                      {/* Details */}
                      <td className="py-3.5 px-4 max-w-[260px]">
                        <span
                          className="font-medium text-gray-800 line-clamp-2"
                          title={summaryText}
                        >
                          {summaryText}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <ReportStatusBadge status={report.status} />
                      </td>

                      {/* Date */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-gray-500 text-[11px]">
                        {report.createdAt
                          ? new Date(report.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "N/A"}
                      </td>

                      {/* Action Button */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          onClick={() => handleOpenReview(report)}
                          className="px-3 py-1.5 rounded-xl bg-orange-50 hover:bg-[#DE4B12] text-[#DE4B12] hover:text-white border border-orange-200 hover:border-transparent font-semibold text-xs transition inline-flex items-center gap-1.5 shadow-sm"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Review</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination Controls */}
      {!isLoading && pagination.totalPages > 1 && (
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">
            Showing Page{" "}
            <span className="font-semibold text-gray-800">
              {pagination.currentPage}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-gray-800">
              {pagination.totalPages}
            </span>{" "}
            ({pagination.totalItems} total reports)
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() =>
                setPagination((prev) => ({
                  ...prev,
                  currentPage: Math.max(1, prev.currentPage - 1),
                }))
              }
              disabled={pagination.currentPage <= 1}
              className="p-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-orange-50 hover:text-[#DE4B12] hover:border-orange-200 disabled:opacity-40 transition shadow-sm"
              title="Previous Page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
              .filter((page) => {
                const curr = pagination.currentPage;
                return (
                  page === 1 ||
                  page === pagination.totalPages ||
                  Math.abs(page - curr) <= 1
                );
              })
              .map((page, idx, arr) => {
                const prevPage = arr[idx - 1];
                const showEllipsis = prevPage && page - prevPage > 1;

                return (
                  <div key={page} className="flex items-center">
                    {showEllipsis && (
                      <span className="px-2 text-gray-400 text-xs">...</span>
                    )}
                    <button
                      onClick={() =>
                        setPagination((prev) => ({
                          ...prev,
                          currentPage: page,
                        }))
                      }
                      className={`min-w-[36px] h-9 px-3 rounded-xl text-xs font-semibold transition shadow-sm ${
                        page === pagination.currentPage
                          ? "bg-[#DE4B12] text-white border border-[#DE4B12]"
                          : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      {page}
                    </button>
                  </div>
                );
              })}

            <button
              onClick={() =>
                setPagination((prev) => ({
                  ...prev,
                  currentPage: Math.min(
                    pagination.totalPages,
                    prev.currentPage + 1
                  ),
                }))
              }
              disabled={pagination.currentPage >= pagination.totalPages}
              className="p-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-orange-50 hover:text-[#DE4B12] hover:border-orange-200 disabled:opacity-40 transition shadow-sm"
              title="Next Page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Detailed Report Review Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 animate-scaleIn flex flex-col">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-md z-10">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-orange-100 text-[#DE4B12] rounded-xl">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg font-bold text-gray-900">
                      Child Safety Report Review
                    </h2>
                    <ReportStatusBadge status={selectedReport.status} />
                  </div>
                  {getReportId(selectedReport) && (
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Report ID: {getReportId(selectedReport)}
                    </p>
                  )}
                </div>
              </div>

              <button
                onClick={handleCloseReview}
                disabled={isSubmittingStatus}
                className="p-2 text-gray-400 hover:text-gray-700 rounded-xl hover:bg-gray-100 transition"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              {isDetailLoading && (
                <div className="flex items-center justify-center py-2 text-xs text-orange-600 gap-2 font-medium">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Refreshing latest report details...
                </div>
              )}

              {/* Report Category & Description Box */}
              <div className="p-4 rounded-2xl bg-orange-50/60 border border-orange-200 space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[11px] font-bold text-[#DE4B12] uppercase tracking-wider">
                    Report Details
                  </span>
                  <CategoryBadge category={selectedReport.category} />
                </div>
                <p className="text-sm font-semibold text-gray-900 whitespace-pre-wrap leading-relaxed">
                  {getReportSummaryText(selectedReport)}
                </p>
                {selectedReport.reason &&
                  selectedReport.description &&
                  selectedReport.reason !== selectedReport.description && (
                    <p className="text-xs text-gray-600 whitespace-pre-wrap">
                      <span className="font-semibold">Reason:</span>{" "}
                      {selectedReport.reason}
                    </p>
                  )}
                <div className="text-xs text-gray-500">
                  Reported on{" "}
                  {selectedReport.createdAt
                    ? new Date(selectedReport.createdAt).toLocaleString()
                    : "N/A"}
                </div>
              </div>

              {/* Review History (if already reviewed) */}
              {(selectedReport.reviewedAt ||
                selectedReport.resolvedAt ||
                (selectedReport.status !== "pending" &&
                  selectedReport.resolutionNote)) && (
                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 text-xs">
                  <div className="flex items-center gap-2 text-gray-700 font-semibold mb-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>
                      Reviewed by{" "}
                      {selectedReport.reviewedBy?.name ||
                        selectedReport.reviewedBy ||
                        "Admin"}{" "}
                      {(selectedReport.reviewedAt || selectedReport.resolvedAt) &&
                        `on ${new Date(
                          selectedReport.reviewedAt || selectedReport.resolvedAt
                        ).toLocaleString()}`}
                    </span>
                  </div>
                  {selectedReport.resolutionNote && (
                    <p className="text-gray-600 mt-1 italic pl-6 break-words">
                      &ldquo;{selectedReport.resolutionNote}&rdquo;
                    </p>
                  )}
                </div>
              )}

              {/* Users Grid: Reporter vs Reported User */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <UserSummaryCard
                  title="Submitted By (Reporter)"
                  user={getReporter(selectedReport)}
                  fallbackName="Anonymous User"
                  userId={
                    getReporter(selectedReport)?._id ||
                    getReporter(selectedReport)?.id
                  }
                  onViewProfile={(uid) => navigate(`/app/user-details/${uid}`)}
                />

                <UserSummaryCard
                  title="Reported User"
                  user={getReportedUser(selectedReport)}
                  fallbackName="Reported User"
                  userId={getReportedUserId(selectedReport)}
                  onViewProfile={(uid) => navigate(`/app/user-details/${uid}`)}
                  onToggleSuspend={openSuspensionConfirm}
                />
              </div>

              {/* Context / Target Metadata */}
              {(selectedReport.targetType ||
                selectedReport.contentType ||
                selectedReport.targetId ||
                selectedReport.context) && (
                <div className="border border-gray-200 rounded-2xl p-4 bg-white space-y-2 text-xs">
                  <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                    <FileText className="w-4 h-4 text-[#DE4B12]" />
                    <span className="font-bold text-gray-700 uppercase tracking-wider">
                      Context & Reference
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-gray-600">
                    {(selectedReport.targetType || selectedReport.contentType) && (
                      <div>
                        <span className="font-semibold text-gray-800">
                          Target Type:
                        </span>{" "}
                        {selectedReport.targetType || selectedReport.contentType}
                      </div>
                    )}
                    {selectedReport.targetId && (
                      <div className="truncate">
                        <span className="font-semibold text-gray-800">
                          Target ID:
                        </span>{" "}
                        {selectedReport.targetId}
                      </div>
                    )}
                  </div>
                  {selectedReport.context && (
                    <div className="pt-1 text-gray-700 flex items-start gap-2">
                      <MessageSquare className="w-3.5 h-3.5 text-gray-400 mt-0.5 flex-shrink-0" />
                      <span className="whitespace-pre-wrap">
                        {typeof selectedReport.context === "string"
                          ? selectedReport.context
                          : JSON.stringify(selectedReport.context, null, 2)}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Evidence / Attachments */}
              {getReportAttachments(selectedReport).length > 0 && (
                <div className="border border-gray-200 rounded-2xl p-4 bg-white">
                  <span className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-3">
                    Attached Evidence
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    {getReportAttachments(selectedReport).map((att) => (
                      <a
                        key={att.id}
                        href={att.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-xl overflow-hidden border border-gray-200 aspect-video bg-black/5 block hover:opacity-90 transition"
                      >
                        <img
                          src={att.url}
                          alt="Report evidence"
                          className="w-full h-full object-cover"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Resolution Note Section - only visible for pending reports */}
              {selectedReport.status === "pending" && (
                <div>
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-1.5">
                    Resolution Note (Optional)
                  </label>
                  <div className="relative">
                    <textarea
                      value={resolutionNote}
                      onChange={(e) =>
                        setResolutionNote(e.target.value.slice(0, 1000))
                      }
                      placeholder="Provide context or explanation for resolving/rejecting this report..."
                      rows={3}
                      maxLength={1000}
                      disabled={isSubmittingStatus}
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-2xl text-xs text-gray-800 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-400/40 focus:border-[#DE4B12] transition disabled:opacity-60"
                    />
                    <div className="text-[10px] text-gray-400 text-right mt-1">
                      {resolutionNote.length} / 1000 characters
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Actions Footer */}
            <div className="p-6 border-t border-gray-100 bg-gray-50/50 rounded-b-3xl flex flex-col sm:flex-row items-center justify-between gap-3 sticky bottom-0">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">Status:</span>
                <ReportStatusBadge status={selectedReport.status} />
                {selectedReport.status !== "pending" && (
                  <span className="text-xs text-gray-500 italic ml-1">
                    (This report has already been {selectedReport.status})
                  </span>
                )}
              </div>

              {selectedReport.status === "pending" ? (
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <button
                    onClick={() => handleUpdateStatus("rejected")}
                    disabled={isSubmittingStatus}
                    className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-gray-300 hover:border-rose-300 bg-white hover:bg-rose-50 text-gray-700 hover:text-rose-700 font-semibold text-xs transition shadow-sm inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    {submittingAction === "rejected" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-600" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-rose-500" />
                    )}
                    <span>Reject Report</span>
                  </button>

                  <button
                    onClick={() => handleUpdateStatus("resolved")}
                    disabled={isSubmittingStatus}
                    className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition shadow-sm shadow-emerald-600/20 inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    {submittingAction === "resolved" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    <span>Resolve Report</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleCloseReview}
                  className="px-5 py-2.5 rounded-xl border border-gray-300 bg-white hover:bg-gray-100 text-gray-700 font-semibold text-xs transition shadow-sm"
                >
                  Close
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Suspension */}
      {suspensionModal.isOpen && suspensionModal.user && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-gray-200 overflow-hidden animate-scaleIn">
            <div className="p-6">
              <div className="flex items-center gap-3">
                <div
                  className={`p-3 rounded-2xl ${
                    suspensionModal.isSuspendedTarget
                      ? "bg-red-100 text-red-600"
                      : "bg-emerald-100 text-emerald-600"
                  }`}
                >
                  {suspensionModal.isSuspendedTarget ? (
                    <AlertTriangle className="w-6 h-6" />
                  ) : (
                    <UserCheck className="w-6 h-6" />
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    {suspensionModal.isSuspendedTarget
                      ? "Suspend Reported User"
                      : "Restore Reported User"}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {suspensionModal.user.name} ({suspensionModal.user.email})
                  </p>
                </div>
              </div>

              <div className="mt-4 text-xs text-gray-600 space-y-2 bg-gray-50 p-4 rounded-xl border border-gray-200">
                {suspensionModal.isSuspendedTarget ? (
                  <>
                    <p className="font-semibold text-gray-800">
                      When you suspend this user:
                    </p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Active sessions and device tokens are revoked immediately.</li>
                      <li>Their posts are hidden from normal user-facing feeds.</li>
                      <li>Their data and posts remain available for admin review.</li>
                    </ul>
                  </>
                ) : (
                  <p>
                    Restoring this user will re-enable their account and unhide
                    their posts in user feeds.
                  </p>
                )}
              </div>

              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setSuspensionModal({
                      isOpen: false,
                      user: null,
                      isSuspendedTarget: false,
                      loading: false,
                    })
                  }
                  disabled={suspensionModal.loading}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSuspension}
                  disabled={suspensionModal.loading}
                  className={`px-5 py-2 rounded-xl text-xs font-semibold text-white shadow-md inline-flex items-center gap-2 transition ${
                    suspensionModal.isSuspendedTarget
                      ? "bg-red-600 hover:bg-red-700 disabled:bg-red-400"
                      : "bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400"
                  }`}
                >
                  {suspensionModal.loading && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  <span>
                    {suspensionModal.isSuspendedTarget
                      ? "Confirm Suspension"
                      : "Confirm Restore"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChildSafetyReports;
