import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router";
import {
  Trophy,
  Plus,
  Search,
  X,
  RefreshCw,
  Eye,
  Edit3,
  CheckCircle,
  Power,
  Archive,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Crown,
} from "lucide-react";
import {
  getContests,
  updateContestStatus,
  archiveContest,
  getApiErrorMessage,
} from "../../../services/referralContestService";
import {
  STATUS_CONFIG,
  getContestTimeline,
  formatDate,
} from "../../../utils/referralContestUtils";
import { SuccessToast, ErrorToast } from "../../../components/global/Toaster";
import ContestFormModal from "./ContestFormModal";
import {
  ActivateContestModal,
  DeactivateContestModal,
  ArchiveContestModal,
  ActiveContestConflictModal,
} from "./ContestStatusModals";

const ReferralContests = () => {
  const navigate = useNavigate();

  // Contests data & pagination
  const [contests, setContests] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    itemsPerPage: 10,
    totalItems: 0,
    totalPages: 1,
  });

  // Loading & Error states
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  // Filters & Search
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editTargetContest, setEditTargetContest] = useState(null);

  // Status Action Modals
  const [activateModal, setActivateModal] = useState({
    isOpen: false,
    contest: null,
    loading: false,
  });
  const [deactivateModal, setDeactivateModal] = useState({
    isOpen: false,
    contest: null,
    loading: false,
  });
  const [archiveModal, setArchiveModal] = useState({
    isOpen: false,
    contest: null,
    loading: false,
  });
  const [conflictModal, setConflictModal] = useState({
    isOpen: false,
    message: "",
  });

  // Debounced search (350ms)
  const searchTimeoutRef = useRef(null);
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

  // Fetch contests from API
  const fetchContests = useCallback(
    async (page = 1) => {
      try {
        setIsLoading(true);
        setFetchError(null);

        const res = await getContests({
          page,
          limit: 10,
          status: statusFilter,
          search: debouncedSearch,
        });

        if (res && res.success) {
          setContests(res.data || []);
          setPagination(
            res.pagination || {
              currentPage: page,
              itemsPerPage: 10,
              totalItems: (res.data || []).length,
              totalPages: 1,
            }
          );
        } else {
          setFetchError(res?.message || "Failed to load referral contests");
        }
      } catch (err) {
        console.error("Error fetching contests:", err);
        const safeMessage = getApiErrorMessage(
          err,
          "Unable to load referral contests. Please check your connection and try again."
        );
        setFetchError(safeMessage);
      } finally {
        setIsLoading(false);
      }
    },
    [statusFilter, debouncedSearch]
  );

  useEffect(() => {
    fetchContests(pagination.currentPage);
  }, [fetchContests, pagination.currentPage]);

  // Status Filter tab click
  const handleStatusFilterChange = (status) => {
    setStatusFilter(status);
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  // Open Edit Modal
  const handleOpenEdit = (contest, e) => {
    if (e) e.stopPropagation();
    setEditTargetContest(contest);
  };

  // Handle Activate Contest
  const handleConfirmActivate = async () => {
    const { contest } = activateModal;
    if (!contest) return;

    try {
      setActivateModal((prev) => ({ ...prev, loading: true }));
      const res = await updateContestStatus(contest._id, "active");

      if (res && res.success) {
        SuccessToast(res.message || "Contest activated successfully");
        setActivateModal({ isOpen: false, contest: null, loading: false });
        fetchContests(pagination.currentPage);
      } else {
        ErrorToast(res?.message || "Failed to activate contest");
        setActivateModal((prev) => ({ ...prev, loading: false }));
      }
    } catch (err) {
      console.error("Activate error:", err);
      const msg = getApiErrorMessage(err, "Failed to activate contest");
      setActivateModal({ isOpen: false, contest: null, loading: false });

      if (err?.response?.status === 409) {
        setConflictModal({
          isOpen: true,
          message: msg,
        });
      } else {
        ErrorToast(msg);
      }
    }
  };

  // Handle Deactivate Contest
  const handleConfirmDeactivate = async () => {
    const { contest } = deactivateModal;
    if (!contest) return;

    try {
      setDeactivateModal((prev) => ({ ...prev, loading: true }));
      const res = await updateContestStatus(contest._id, "inactive");

      if (res && res.success) {
        SuccessToast(res.message || "Contest marked inactive");
        setDeactivateModal({ isOpen: false, contest: null, loading: false });
        fetchContests(pagination.currentPage);
      } else {
        ErrorToast(res?.message || "Failed to deactivate contest");
        setDeactivateModal((prev) => ({ ...prev, loading: false }));
      }
    } catch (err) {
      console.error("Deactivate error:", err);
      const msg = getApiErrorMessage(err, "Failed to deactivate contest");
      ErrorToast(msg);
      setDeactivateModal({ isOpen: false, contest: null, loading: false });
    }
  };

  // Handle Archive Contest
  const handleConfirmArchive = async () => {
    const { contest } = archiveModal;
    if (!contest) return;

    try {
      setArchiveModal((prev) => ({ ...prev, loading: true }));
      const res = await archiveContest(contest._id);

      if (res && res.success) {
        SuccessToast(res.message || "Contest archived successfully");
        setArchiveModal({ isOpen: false, contest: null, loading: false });
        fetchContests(pagination.currentPage);
      } else {
        ErrorToast(res?.message || "Failed to archive contest");
        setArchiveModal((prev) => ({ ...prev, loading: false }));
      }
    } catch (err) {
      console.error("Archive error:", err);
      const msg = getApiErrorMessage(err, "Failed to archive contest");
      ErrorToast(msg);
      setArchiveModal({ isOpen: false, contest: null, loading: false });
    }
  };


  return (
    <div className="p-6 min-h-screen bg-gray-50/50 font-sans pb-16">
      {/* Page Header */}
      <div className="p-6 md:p-8 rounded-2xl bg-white shadow-sm border border-orange-200/60 mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-orange-100 text-[#DE4B12] rounded-xl">
              <Trophy className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">
                Referral Contests
              </h1>
              <p className="text-gray-500 text-sm mt-0.5">
                Manage prize competitions, review participant rankings, and award contest winners.
              </p>
            </div>
          </div>
        </div>

        {/* Right Header Actions */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Active status pill */}
          <div className="px-4 py-2 bg-orange-50 border border-orange-200 rounded-xl text-center">
            <span className="text-xs text-orange-600 font-medium block">
              Total Records
            </span>
            <span className="text-lg font-bold text-[#DE4B12]">
              {pagination.totalItems || 0}
            </span>
          </div>

          {/* Refresh button */}
          <button
            onClick={() => fetchContests(pagination.currentPage)}
            disabled={isLoading}
            className="p-2.5 rounded-xl border border-gray-200 text-gray-600 hover:text-[#DE4B12] hover:border-orange-200 hover:bg-orange-50 transition shadow-sm"
            title="Refresh Contests"
            aria-label="Refresh Contests"
          >
            <RefreshCw
              className={`w-5 h-5 ${isLoading ? "animate-spin text-[#DE4B12]" : ""}`}
            />
          </button>

          {/* Primary Create Contest Button */}
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-5 py-2.5 bg-gradient-to-r from-[#E56F41] to-[#DE4B12] hover:opacity-95 text-white rounded-xl text-sm font-semibold shadow-md transition flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create Contest</span>
          </button>
        </div>
      </div>

      {/* Controls Bar: Filters & Search */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl w-full md:w-auto overflow-x-auto">
          {[
            { key: "all", label: "All" },
            { key: "active", label: "Active" },
            { key: "draft", label: "Draft" },
            { key: "inactive", label: "Inactive" },
            { key: "archived", label: "Archived" },
          ].map((tab) => {
            const isActive = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => handleStatusFilterChange(tab.key)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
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

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchInput}
            onChange={handleSearchChange}
            placeholder="Search contest name..."
            className="w-full h-10 pl-10 pr-9 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-400/40 focus:border-[#DE4B12] transition"
          />
          {searchInput && (
            <button
              onClick={handleClearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5 rounded-full"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Error State Banner */}
      {fetchError && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 text-red-500" />
            <span className="text-sm font-medium">{fetchError}</span>
          </div>
          <button
            onClick={() => fetchContests(pagination.currentPage)}
            className="px-3.5 py-1.5 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700 transition"
          >
            Retry
          </button>
        </div>
      )}

      {/* Contests Table / Empty / Loading */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50/80 text-gray-600 text-xs uppercase tracking-wider border-b border-gray-100">
              <tr>
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  Prize / Contest
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  Schedule (Local Time)
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold text-center">
                  Status
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  Winner State
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  Created
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold text-right">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                Array(5)
                  .fill(0)
                  .map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gray-200 rounded-xl"></div>
                          <div className="space-y-1.5">
                            <div className="w-40 h-4 bg-gray-200 rounded"></div>
                            <div className="w-24 h-3 bg-gray-200 rounded"></div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="w-32 h-4 bg-gray-200 rounded"></div>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <div className="w-20 h-6 bg-gray-200 rounded-full mx-auto"></div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="w-28 h-4 bg-gray-200 rounded"></div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="w-20 h-4 bg-gray-200 rounded"></div>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="w-24 h-8 bg-gray-200 rounded-lg ml-auto"></div>
                      </td>
                    </tr>
                  ))
              ) : contests.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-14 text-center">
                    <div className="w-16 h-16 bg-orange-100 text-[#DE4B12] rounded-full flex items-center justify-center mx-auto mb-4">
                      <Trophy className="w-8 h-8 opacity-75" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-800">
                      {searchInput || statusFilter !== "all"
                        ? "No referral contests match your filter"
                        : "No referral contests yet"}
                    </h3>
                    <p className="text-sm text-gray-500 max-w-md mx-auto mt-1 mb-5">
                      {searchInput || statusFilter !== "all"
                        ? "Try clearing your search query or switching to another status tab."
                        : "Create the first referral contest to motivate users and track leaderboard referrals."}
                    </p>
                    {searchInput || statusFilter !== "all" ? (
                      <button
                        onClick={() => {
                          handleClearSearch();
                          setStatusFilter("all");
                        }}
                        className="px-4 py-2 bg-orange-50 text-[#DE4B12] border border-orange-200 rounded-xl text-sm font-semibold hover:bg-orange-100 transition"
                      >
                        Clear Filters
                      </button>
                    ) : (
                      <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="px-5 py-2.5 bg-gradient-to-r from-[#E56F41] to-[#DE4B12] text-white rounded-xl text-sm font-semibold shadow-md hover:opacity-95 transition"
                      >
                        Create First Contest
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                contests.map((contest) => {
                  const statusInfo =
                    STATUS_CONFIG[contest.status] || STATUS_CONFIG.draft;
                  const timeline = getContestTimeline(
                    contest.startsAt,
                    contest.endsAt
                  );
                  const hasWinner = Boolean(
                    contest.winner?.user?._id || contest.winner?.selectedAt
                  );
                  const winnerName =
                    contest.winner?.user?.name ||
                    contest.winner?.user?.username ||
                    null;
                  const isArchived = contest.status === "archived";
                  const canEdit = !isArchived && !hasWinner;
                  const canActivate =
                    !isArchived &&
                    !hasWinner &&
                    (contest.status === "draft" ||
                      contest.status === "inactive");
                  const canDeactivate = contest.status === "active";
                  const canArchive = !isArchived;

                  return (
                    <tr
                      key={contest._id}
                      onClick={() =>
                        navigate(`/app/referral-contests/${contest._id}`)
                      }
                      className="hover:bg-orange-50/30 transition-colors cursor-pointer group"
                    >
                      {/* Prize / Contest */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3.5">
                          <img
                            src={contest.image || "/logo.png"}
                            alt={contest.name}
                            className="w-12 h-12 object-cover rounded-xl border border-gray-200 shadow-sm flex-shrink-0 bg-gray-50"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "/logo.png";
                            }}
                          />
                          <div className="min-w-0 max-w-xs">
                            <h3 className="font-bold text-gray-900 group-hover:text-[#DE4B12] transition-colors truncate">
                              {contest.name}
                            </h3>
                            <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">
                              {contest.description}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Schedule Dates */}
                      <td className="px-5 py-4 whitespace-nowrap text-xs text-gray-600">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-gray-800">
                              Start:
                            </span>
                            <span>{formatDate(contest.startsAt)}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-gray-800">
                              End:
                            </span>
                            <span>{formatDate(contest.endsAt)}</span>
                          </div>
                        </div>
                      </td>

                      {/* Status + Derived Timeline Badge */}
                      <td className="px-5 py-4 text-center whitespace-nowrap">
                        <div className="inline-flex flex-col items-center gap-1">
                          {/* Persisted Status Badge */}
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusInfo.badgeClass}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${statusInfo.dotClass}`}
                            ></span>
                            <span>{statusInfo.label}</span>
                          </span>

                          {/* Derived Timeline Badge */}
                          {timeline && (
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-md font-semibold border ${timeline.badgeClass}`}
                            >
                              {timeline.label}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Winner State */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        {hasWinner ? (
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 w-fit">
                            <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                            <span className="truncate max-w-[120px]">
                              {winnerName || "Winner Awarded"}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400 italic">
                            Not selected
                          </span>
                        )}
                      </td>

                      {/* Created Date */}
                      <td className="px-5 py-4 whitespace-nowrap text-xs text-gray-500">
                        {formatDate(contest.createdAt)}
                      </td>

                      {/* Actions */}
                      <td
                        className="px-5 py-4 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-1.5">
                          {/* View Detail */}
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/app/referral-contests/${contest._id}`)
                            }
                            className="p-1.5 text-gray-600 hover:text-[#DE4B12] hover:bg-orange-50 rounded-lg transition"
                            title="View Contest Details"
                            aria-label="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {/* Edit (only when not archived & no winner) */}
                          {canEdit && (
                            <button
                              type="button"
                              onClick={(e) => handleOpenEdit(contest, e)}
                              className="p-1.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                              title="Edit Contest"
                              aria-label="Edit Contest"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                          )}

                          {/* Activate */}
                          {canActivate && (
                            <button
                              type="button"
                              onClick={() =>
                                setActivateModal({
                                  isOpen: true,
                                  contest,
                                  loading: false,
                                })
                              }
                              className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
                              title="Activate Contest"
                              aria-label="Activate Contest"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                          )}

                          {/* Deactivate */}
                          {canDeactivate && (
                            <button
                              type="button"
                              onClick={() =>
                                setDeactivateModal({
                                  isOpen: true,
                                  contest,
                                  loading: false,
                                })
                              }
                              className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg transition"
                              title="Deactivate Contest"
                              aria-label="Deactivate Contest"
                            >
                              <Power className="w-4 h-4" />
                            </button>
                          )}

                          {/* Archive */}
                          {canArchive && (
                            <button
                              type="button"
                              onClick={() =>
                                setArchiveModal({
                                  isOpen: true,
                                  contest,
                                  loading: false,
                                })
                              }
                              className="p-1.5 text-purple-600 hover:bg-purple-50 rounded-lg transition"
                              title="Archive Contest"
                              aria-label="Archive Contest"
                            >
                              <Archive className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {pagination && pagination.totalPages > 1 && (
          <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-gray-500">
              Showing Page{" "}
              <strong className="text-gray-800 font-semibold">
                {pagination.currentPage}
              </strong>{" "}
              of{" "}
              <strong className="text-gray-800 font-semibold">
                {pagination.totalPages}
              </strong>{" "}
              ({pagination.totalItems} total contests)
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  setPagination((prev) => ({
                    ...prev,
                    currentPage: prev.currentPage - 1,
                  }))
                }
                disabled={pagination.currentPage <= 1 || isLoading}
                className="p-2 border border-gray-200 rounded-lg text-gray-600 hover:text-[#DE4B12] hover:bg-orange-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                aria-label="Previous Page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="px-3 py-1 bg-[#DE4B12] text-white rounded-lg text-xs font-bold">
                {pagination.currentPage}
              </span>

              <button
                onClick={() =>
                  setPagination((prev) => ({
                    ...prev,
                    currentPage: prev.currentPage + 1,
                  }))
                }
                disabled={
                  pagination.currentPage >= pagination.totalPages || isLoading
                }
                className="p-2 border border-gray-200 rounded-lg text-gray-600 hover:text-[#DE4B12] hover:bg-orange-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                aria-label="Next Page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create Contest Modal */}
      <ContestFormModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => {
          fetchContests(1);
        }}
      />

      {/* Edit Contest Modal */}
      {editTargetContest && (
        <ContestFormModal
          isOpen={Boolean(editTargetContest)}
          contest={editTargetContest}
          onClose={() => setEditTargetContest(null)}
          onSuccess={() => {
            fetchContests(pagination.currentPage);
          }}
        />
      )}

      {/* Activate Confirmation Modal */}
      <ActivateContestModal
        isOpen={activateModal.isOpen}
        contest={activateModal.contest}
        isLoading={activateModal.loading}
        onClose={() =>
          setActivateModal({ isOpen: false, contest: null, loading: false })
        }
        onConfirm={handleConfirmActivate}
      />

      {/* Deactivate Confirmation Modal */}
      <DeactivateContestModal
        isOpen={deactivateModal.isOpen}
        contest={deactivateModal.contest}
        isLoading={deactivateModal.loading}
        onClose={() =>
          setDeactivateModal({ isOpen: false, contest: null, loading: false })
        }
        onConfirm={handleConfirmDeactivate}
      />

      {/* Archive Confirmation Modal */}
      <ArchiveContestModal
        isOpen={archiveModal.isOpen}
        contest={archiveModal.contest}
        isLoading={archiveModal.loading}
        onClose={() =>
          setArchiveModal({ isOpen: false, contest: null, loading: false })
        }
        onConfirm={handleConfirmArchive}
      />

      {/* Active Contest Conflict Modal */}
      <ActiveContestConflictModal
        isOpen={conflictModal.isOpen}
        errorMessage={conflictModal.message}
        onClose={() => setConflictModal({ isOpen: false, message: "" })}
      />
    </div>
  );
};

export default ReferralContests;
