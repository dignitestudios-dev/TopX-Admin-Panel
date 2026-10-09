import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router";
import {
  Trophy,
  ArrowLeft,
  Clock,
  CheckCircle,
  Power,
  Archive,
  Edit3,
  AlertTriangle,
  Users,
  Crown,
  RefreshCw,
} from "lucide-react";
import {
  getContestById,
  getContestParticipants,
  selectContestWinner,
  updateContestStatus,
  archiveContest,
  getApiErrorMessage,
} from "../../../services/referralContestService";
import {
  STATUS_CONFIG,
  getContestTimeline,
  formatDateTime,
  formatDate,
} from "../../../utils/referralContestUtils";
import { SuccessToast, ErrorToast } from "../../../components/global/Toaster";
import ContestFormModal from "./ContestFormModal";
import WinnerConfirmModal from "./WinnerConfirmModal";
import WinnerDetailsCard from "./WinnerDetailsCard";
import ParticipantRankingTable from "./ParticipantRankingTable";
import {
  ActivateContestModal,
  DeactivateContestModal,
  ArchiveContestModal,
  ActiveContestConflictModal,
} from "./ContestStatusModals";

const ReferralContestDetail = () => {
  const { contestId } = useParams();
  const navigate = useNavigate();

  // Contest detail state
  const [contest, setContest] = useState(null);
  const [isLoadingContest, setIsLoadingContest] = useState(true);
  const [contestError, setContestError] = useState(null);

  // Participants ranking state
  const [participants, setParticipants] = useState([]);
  const [participantPagination, setParticipantPagination] = useState({
    currentPage: 1,
    itemsPerPage: 20,
    totalItems: 0,
    totalPages: 1,
  });
  const [isLoadingParticipants, setIsLoadingParticipants] = useState(false);
  const [participantSearch, setParticipantSearch] = useState("");
  const [debouncedParticipantSearch, setDebouncedParticipantSearch] = useState("");

  // Tabs: "overview" | "participants" | "winner"
  const [activeTab, setActiveTab] = useState("overview");

  // Edit modal
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Winner selection modal state
  const [winnerModal, setWinnerModal] = useState({
    isOpen: false,
    participant: null,
    loading: false,
  });

  // Status Action Modals
  const [activateModalOpen, setActivateModalOpen] = useState(false);
  const [deactivateModalOpen, setDeactivateModalOpen] = useState(false);
  const [archiveModalOpen, setArchiveModalOpen] = useState(false);
  const [conflictModal, setConflictModal] = useState({
    isOpen: false,
    message: "",
  });
  const [statusActionLoading, setStatusActionLoading] = useState(false);

  // Debounced search for participants (350ms)
  const searchTimeoutRef = useRef(null);
  const handleParticipantSearchChange = (e) => {
    const val = e.target.value;
    setParticipantSearch(val);
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedParticipantSearch(val);
      setParticipantPagination((prev) => ({ ...prev, currentPage: 1 }));
    }, 350);
  };

  const handleClearParticipantSearch = () => {
    setParticipantSearch("");
    setDebouncedParticipantSearch("");
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    setParticipantPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  // Fetch Contest Details
  const fetchContest = useCallback(async () => {
    if (!contestId) return;
    try {
      setIsLoadingContest(true);
      setContestError(null);
      const res = await getContestById(contestId);
      if (res && res.success && res.data) {
        setContest(res.data);
      } else {
        setContestError(res?.message || "Failed to load contest details");
      }
    } catch (err) {
      console.error("Fetch contest error:", err);
      const msg = getApiErrorMessage(err, "Failed to load contest details");
      setContestError(msg);
    } finally {
      setIsLoadingContest(false);
    }
  }, [contestId]);

  // Fetch Participants Leaderboard
  const fetchParticipants = useCallback(
    async (page = 1) => {
      if (!contestId) return;
      try {
        setIsLoadingParticipants(true);
        const res = await getContestParticipants(contestId, {
          page,
          limit: 20,
          search: debouncedParticipantSearch,
        });
        if (res && res.success) {
          setParticipants(res.data || []);
          setParticipantPagination(
            res.pagination || {
              currentPage: page,
              itemsPerPage: 20,
              totalItems: (res.data || []).length,
              totalPages: 1,
            }
          );
        }
      } catch (err) {
        console.error("Fetch participants error:", err);
      } finally {
        setIsLoadingParticipants(false);
      }
    },
    [contestId, debouncedParticipantSearch]
  );

  useEffect(() => {
    fetchContest();
  }, [fetchContest]);

  useEffect(() => {
    fetchParticipants(participantPagination.currentPage);
  }, [fetchParticipants, participantPagination.currentPage]);

  // Handle Winner Selection confirmation
  const handleConfirmSelectWinner = async (targetParticipant) => {
    if (!targetParticipant?.user?._id) return;

    try {
      setWinnerModal((prev) => ({ ...prev, loading: true }));
      const res = await selectContestWinner(contestId, targetParticipant.user._id);

      if (res && res.success) {
        SuccessToast(res.message || "Winner selected successfully!");
        setWinnerModal({ isOpen: false, participant: null, loading: false });

        // Update contest state with fresh data containing winner
        if (res.data) {
          setContest(res.data);
        } else {
          fetchContest();
        }

        // Refresh participants leaderboard
        fetchParticipants(participantPagination.currentPage);

        // Switch to Winner tab or Overview
        setActiveTab("winner");
      } else {
        ErrorToast(res?.message || "Failed to select winner");
        setWinnerModal((prev) => ({ ...prev, loading: false }));
      }
    } catch (err) {
      console.error("Select winner error:", err);
      const msg = getApiErrorMessage(err, "Failed to select contest winner");
      ErrorToast(msg);
      setWinnerModal({ isOpen: false, participant: null, loading: false });

      // If HTTP 409: another admin already selected or state conflict
      if (err?.response?.status === 409) {
        fetchContest();
        fetchParticipants(participantPagination.currentPage);
      }
    }
  };

  // Handle Activate Contest
  const handleConfirmActivate = async () => {
    try {
      setStatusActionLoading(true);
      const res = await updateContestStatus(contestId, "active");
      if (res && res.success) {
        SuccessToast(res.message || "Contest activated successfully");
        setActivateModalOpen(false);
        fetchContest();
      } else {
        ErrorToast(res?.message || "Failed to activate contest");
      }
    } catch (err) {
      console.error("Activate error:", err);
      const msg = getApiErrorMessage(err, "Failed to activate contest");
      setActivateModalOpen(false);
      if (err?.response?.status === 409) {
        setConflictModal({ isOpen: true, message: msg });
      } else {
        ErrorToast(msg);
      }
    } finally {
      setStatusActionLoading(false);
    }
  };

  // Handle Deactivate Contest
  const handleConfirmDeactivate = async () => {
    try {
      setStatusActionLoading(true);
      const res = await updateContestStatus(contestId, "inactive");
      if (res && res.success) {
        SuccessToast(res.message || "Contest deactivated");
        setDeactivateModalOpen(false);
        fetchContest();
      } else {
        ErrorToast(res?.message || "Failed to deactivate contest");
      }
    } catch (err) {
      console.error("Deactivate error:", err);
      const msg = getApiErrorMessage(err, "Failed to deactivate contest");
      ErrorToast(msg);
      setDeactivateModalOpen(false);
    } finally {
      setStatusActionLoading(false);
    }
  };

  // Handle Archive Contest
  const handleConfirmArchive = async () => {
    try {
      setStatusActionLoading(true);
      const res = await archiveContest(contestId);
      if (res && res.success) {
        SuccessToast(res.message || "Contest archived successfully");
        setArchiveModalOpen(false);
        fetchContest();
      } else {
        ErrorToast(res?.message || "Failed to archive contest");
      }
    } catch (err) {
      console.error("Archive error:", err);
      const msg = getApiErrorMessage(err, "Failed to archive contest");
      ErrorToast(msg);
      setArchiveModalOpen(false);
    } finally {
      setStatusActionLoading(false);
    }
  };

  if (isLoadingContest) {
    return (
      <div className="p-8 min-h-screen bg-gray-50/50 flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#DE4B12] border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-sm font-semibold text-gray-700">Loading contest details...</p>
      </div>
    );
  }

  if (contestError || !contest) {
    return (
      <div className="p-8 min-h-screen bg-gray-50/50 flex flex-col items-center justify-center">
        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Contest Not Found</h2>
        <p className="text-sm text-gray-500 max-w-md text-center mb-6">
          {contestError || "The requested referral contest could not be found or has been deleted."}
        </p>
        <button
          onClick={() => navigate("/app/referral-contests")}
          className="px-5 py-2.5 bg-[#DE4B12] text-white rounded-xl text-sm font-semibold hover:opacity-95 transition"
        >
          Return to Contest List
        </button>
      </div>
    );
  }

  const statusInfo = STATUS_CONFIG[contest.status] || STATUS_CONFIG.draft;
  const timeline = getContestTimeline(contest.startsAt, contest.endsAt);
  const hasWinner = Boolean(contest.winner?.user?._id || contest.winner?.selectedAt);
  const isArchived = contest.status === "archived";
  const canEdit = !isArchived && !hasWinner;
  const canActivate =
    !isArchived && !hasWinner && (contest.status === "draft" || contest.status === "inactive");
  const canDeactivate = contest.status === "active";
  const canArchive = !isArchived;

  return (
    <div className="p-6 min-h-screen bg-gray-50/50 font-sans pb-20">
      {/* Top Breadcrumb & Back */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate("/app/referral-contests")}
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-[#DE4B12] transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Referral Contests</span>
        </button>

        {/* Refresh Action */}
        <button
          onClick={() => {
            fetchContest();
            fetchParticipants(participantPagination.currentPage);
          }}
          className="p-2 border border-gray-200 text-gray-600 hover:text-[#DE4B12] hover:bg-orange-50 rounded-xl transition shadow-sm"
          title="Refresh Contest"
          aria-label="Refresh Contest"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Main Hero Card */}
      <div className="bg-white rounded-3xl border border-orange-200/80 shadow-sm overflow-hidden mb-6">
        <div className="p-6 md:p-8 flex flex-col lg:flex-row gap-8 items-start">
          {/* Large Prize Image */}
          <div className="w-full lg:w-72 h-56 lg:h-56 rounded-2xl overflow-hidden border border-gray-200 shadow-sm flex-shrink-0 bg-gray-50 relative group">
            <img
              src={contest.image || "/logo.png"}
              alt={contest.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "/logo.png";
              }}
            />
            {hasWinner && (
              <div className="absolute top-3 left-3 bg-amber-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-md flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5 fill-white" />
                <span>Winner Awarded</span>
              </div>
            )}
          </div>

          {/* Details & Actions Column */}
          <div className="flex-1 min-w-0 flex flex-col justify-between h-full space-y-4">
            <div>
              {/* Badges Bar */}
              <div className="flex items-center gap-2 flex-wrap mb-2">
                {/* Persisted Status */}
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusInfo.badgeClass}`}
                >
                  <span className={`w-2 h-2 rounded-full ${statusInfo.dotClass}`}></span>
                  <span>{statusInfo.label}</span>
                </span>

                {/* Derived Timeline Status */}
                {timeline && (
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border ${timeline.badgeClass}`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>{timeline.label}</span>
                  </span>
                )}

                {isArchived && (
                  <span className="px-2.5 py-1 bg-purple-100 text-purple-800 rounded-md text-xs font-bold border border-purple-300">
                    Historical Record
                  </span>
                )}
              </div>

              {/* Title & Description */}
              <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight">
                {contest.name}
              </h1>
              <p className="text-gray-600 text-sm mt-2 leading-relaxed whitespace-pre-line">
                {contest.description}
              </p>
            </div>

            {/* Dates & Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-gray-100">
              <div className="p-3 bg-gray-50 rounded-xl">
                <span className="text-[11px] text-gray-500 font-medium block">Starts At</span>
                <span className="text-xs font-bold text-gray-800 block mt-0.5">
                  {formatDateTime(contest.startsAt)}
                </span>
              </div>

              <div className="p-3 bg-gray-50 rounded-xl">
                <span className="text-[11px] text-gray-500 font-medium block">Ends At</span>
                <span className="text-xs font-bold text-gray-800 block mt-0.5">
                  {formatDateTime(contest.endsAt)}
                </span>
              </div>

              <div className="p-3 bg-orange-50/70 border border-orange-100 rounded-xl">
                <span className="text-[11px] text-orange-600 font-medium block">Participants</span>
                <span className="text-sm font-bold text-[#DE4B12] block mt-0.5">
                  {participantPagination.totalItems || 0}
                </span>
              </div>

              <div className="p-3 bg-gray-50 rounded-xl">
                <span className="text-[11px] text-gray-500 font-medium block">Winner State</span>
                <span className="text-xs font-bold text-gray-800 block mt-0.5">
                  {hasWinner ? "Winner Selected" : "Not Selected"}
                </span>
              </div>
            </div>

            {/* Lifecycle Action Buttons */}
            <div className="pt-2 flex items-center gap-2.5 flex-wrap">
              {/* Edit Contest */}
              {canEdit && (
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(true)}
                  className="px-4 py-2 bg-white border border-gray-200 text-gray-700 hover:text-blue-600 hover:border-blue-200 rounded-xl text-xs font-semibold shadow-sm transition flex items-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Contest</span>
                </button>
              )}

              {/* Activate */}
              {canActivate && (
                <button
                  type="button"
                  onClick={() => setActivateModalOpen(true)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm transition flex items-center gap-1.5"
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>Activate Contest</span>
                </button>
              )}

              {/* Deactivate */}
              {canDeactivate && (
                <button
                  type="button"
                  onClick={() => setDeactivateModalOpen(true)}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-sm transition flex items-center gap-1.5"
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>Deactivate Contest</span>
                </button>
              )}

              {/* Archive */}
              {canArchive && (
                <button
                  type="button"
                  onClick={() => setArchiveModalOpen(true)}
                  className="px-4 py-2 bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 rounded-xl text-xs font-semibold transition flex items-center gap-1.5"
                >
                  <Archive className="w-3.5 h-3.5" />
                  <span>Archive Contest</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-gray-200 mb-6">
        <button
          onClick={() => setActiveTab("overview")}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "overview"
              ? "border-[#DE4B12] text-[#DE4B12]"
              : "border-transparent text-gray-500 hover:text-gray-800"
          }`}
        >
          <Trophy className="w-4 h-4" />
          <span>Overview</span>
        </button>

        <button
          onClick={() => setActiveTab("participants")}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "participants"
              ? "border-[#DE4B12] text-[#DE4B12]"
              : "border-transparent text-gray-500 hover:text-gray-800"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Leaderboard Ranking ({participantPagination.totalItems || 0})</span>
        </button>

        {hasWinner && (
          <button
            onClick={() => setActiveTab("winner")}
            className={`px-5 py-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === "winner"
                ? "border-[#DE4B12] text-[#DE4B12]"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            <Crown className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span>Winner Details</span>
          </button>
        )}
      </div>

      {/* TAB CONTENT */}

      {/* Tab 1: Overview */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Winner Snapshot Summary if winner selected */}
          {hasWinner && <WinnerDetailsCard winner={contest.winner} contest={contest} />}

          {/* Quick Guide / Rules Card */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <h3 className="text-base font-bold text-gray-900 mb-3">
              Contest Administration & Rules
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-gray-600 leading-relaxed">
              <div className="p-4 bg-gray-50 rounded-xl space-y-2 border border-gray-100">
                <p className="font-semibold text-gray-900">
                  Participation & Event Counting
                </p>
                <p>
                  Participants accumulate referral events strictly between the contest&apos;s start ({formatDate(contest.startsAt)}) and end ({formatDate(contest.endsAt)}) dates.
                </p>
                <p>
                  Only users who complete at least one successful referral during this date window appear in the participant rankings.
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl space-y-2 border border-gray-100">
                <p className="font-semibold text-gray-900">
                  Winner Selection & Fulfillment
                </p>
                <p>
                  Admins manually review ranked participants and select the winner. Selection is <strong>irreversible</strong> and snapshots the user&apos;s delivery address.
                </p>
                <p>
                  Prize delivery occurs off-platform. After delivery, the admin marks the contest Inactive.
                </p>
              </div>
            </div>
          </div>

          {/* Embedded Leaderboard preview */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-gray-900">
                Top Ranked Participants
              </h3>
              <button
                onClick={() => setActiveTab("participants")}
                className="text-xs font-semibold text-[#DE4B12] hover:underline"
              >
                View full leaderboard →
              </button>
            </div>
            <ParticipantRankingTable
              participants={participants.slice(0, 5)}
              pagination={{
                currentPage: 1,
                itemsPerPage: 5,
                totalItems: participantPagination.totalItems,
                totalPages: 1,
              }}
              isLoading={isLoadingParticipants}
              onPageChange={() => setActiveTab("participants")}
              contest={contest}
              onSelectWinner={(p) =>
                setWinnerModal({ isOpen: true, participant: p, loading: false })
              }
              searchInput={participantSearch}
              onSearchChange={handleParticipantSearchChange}
              onClearSearch={handleClearParticipantSearch}
            />
          </div>
        </div>
      )}

      {/* Tab 2: Participants Ranking */}
      {activeTab === "participants" && (
        <div className="space-y-6">
          <ParticipantRankingTable
            participants={participants}
            pagination={participantPagination}
            isLoading={isLoadingParticipants}
            onPageChange={(page) =>
              setParticipantPagination((prev) => ({ ...prev, currentPage: page }))
            }
            contest={contest}
            onSelectWinner={(p) =>
              setWinnerModal({ isOpen: true, participant: p, loading: false })
            }
            searchInput={participantSearch}
            onSearchChange={handleParticipantSearchChange}
            onClearSearch={handleClearParticipantSearch}
          />
        </div>
      )}

      {/* Tab 3: Winner Details */}
      {activeTab === "winner" && (
        <div>
          {hasWinner ? (
            <WinnerDetailsCard winner={contest.winner} contest={contest} />
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center shadow-sm">
              <Trophy className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-gray-800">
                No Winner Selected Yet
              </h3>
              <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1 mb-5">
                Review the participant rankings and choose an eligible participant with a saved delivery address to award the prize.
              </p>
              <button
                onClick={() => setActiveTab("participants")}
                className="px-4 py-2 bg-[#DE4B12] text-white rounded-xl text-xs font-semibold hover:opacity-95 transition"
              >
                Go to Participant Leaderboard
              </button>
            </div>
          )}
        </div>
      )}

      {/* Edit Contest Modal */}
      {isEditModalOpen && (
        <ContestFormModal
          isOpen={isEditModalOpen}
          contest={contest}
          onClose={() => setIsEditModalOpen(false)}
          onSuccess={(updatedContest) => {
            setContest(updatedContest);
            fetchContest();
          }}
        />
      )}

      {/* Winner Confirmation Modal */}
      <WinnerConfirmModal
        isOpen={winnerModal.isOpen}
        participant={winnerModal.participant}
        contest={contest}
        isSubmitting={winnerModal.loading}
        onClose={() =>
          setWinnerModal({ isOpen: false, participant: null, loading: false })
        }
        onConfirm={handleConfirmSelectWinner}
      />

      {/* Activate Confirmation Modal */}
      <ActivateContestModal
        isOpen={activateModalOpen}
        contest={contest}
        isLoading={statusActionLoading}
        onClose={() => setActivateModalOpen(false)}
        onConfirm={handleConfirmActivate}
      />

      {/* Deactivate Confirmation Modal */}
      <DeactivateContestModal
        isOpen={deactivateModalOpen}
        contest={contest}
        isLoading={statusActionLoading}
        onClose={() => setDeactivateModalOpen(false)}
        onConfirm={handleConfirmDeactivate}
      />

      {/* Archive Confirmation Modal */}
      <ArchiveContestModal
        isOpen={archiveModalOpen}
        contest={contest}
        isLoading={statusActionLoading}
        onClose={() => setArchiveModalOpen(false)}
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

export default ReferralContestDetail;
