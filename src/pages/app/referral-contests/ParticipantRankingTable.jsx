/* eslint-disable react/prop-types */
import {
  Trophy,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Award,
  Crown,
  Users,
} from "lucide-react";
import UserAvatar from "../../../components/common/UserAvatar";
import { calculateRank } from "../../../utils/referralContestUtils";

const ParticipantRankingTable = ({
  participants = [],
  pagination = { currentPage: 1, itemsPerPage: 20, totalItems: 0, totalPages: 1 },
  isLoading = false,
  onPageChange,
  contest,
  onSelectWinner,
  searchInput = "",
  onSearchChange,
  onClearSearch,
}) => {
  const hasWinner = Boolean(contest?.winner?.user?._id || contest?.winner?.selectedAt);
  const isContestArchived = contest?.status === "archived";
  const isContestDraft = contest?.status === "draft";
  const canSelectWinner = !hasWinner && !isContestArchived && !isContestDraft;

  // Rank badge styling helper
  const renderRankBadge = (rank) => {
    if (rank === 1) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300 shadow-sm">
          <Crown className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
          <span>1st</span>
        </span>
      );
    }
    if (rank === 2) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-200 text-slate-700 border border-slate-300">
          <Award className="w-3.5 h-3.5 text-slate-500" />
          <span>2nd</span>
        </span>
      );
    }
    if (rank === 3) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-orange-100 text-orange-800 border border-orange-300">
          <Award className="w-3.5 h-3.5 text-orange-600" />
          <span>3rd</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
        #{rank}
      </span>
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Table Controls Header */}
      <div className="p-5 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-orange-100 text-[#DE4B12] rounded-xl">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Participant Leaderboard
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Users ordered by server ranking (contest referral count, lifetime referrals, name)
              </p>
            </div>
          </div>
        </div>

        {/* Search input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchInput}
            onChange={onSearchChange}
            placeholder="Search participant name, email..."
            className="w-full h-10 pl-10 pr-9 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-400/40 focus:border-[#DE4B12] transition"
          />
          {searchInput && (
            <button
              onClick={onClearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5 rounded-full"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Notice Banner when a winner is already selected or contest is draft/archived */}
      {hasWinner && (
        <div className="bg-emerald-50/70 border-b border-emerald-200 px-5 py-3 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>
            Winner selection is complete for this contest. Winner actions are disabled.
          </span>
        </div>
      )}

      {isContestDraft && (
        <div className="bg-amber-50/70 border-b border-amber-200 px-5 py-3 text-xs text-amber-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
          <span>
            This contest is currently in Draft status. Activate the contest before selecting a winner.
          </span>
        </div>
      )}

      {isContestArchived && (
        <div className="bg-purple-50/70 border-b border-purple-200 px-5 py-3 text-xs text-purple-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-purple-600 flex-shrink-0" />
          <span>
            This contest is archived. Historical rankings are read-only.
          </span>
        </div>
      )}

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50/80 text-gray-600 text-xs uppercase tracking-wider border-b border-gray-100">
            <tr>
              <th scope="col" className="px-5 py-3.5 font-semibold">
                Rank
              </th>
              <th scope="col" className="px-5 py-3.5 font-semibold">
                Participant
              </th>
              <th scope="col" className="px-5 py-3.5 font-semibold text-center">
                Contest Referrals
              </th>
              <th scope="col" className="px-5 py-3.5 font-semibold text-center">
                Lifetime Referrals
              </th>
              <th scope="col" className="px-5 py-3.5 font-semibold text-center">
                Prize Address
              </th>
              <th scope="col" className="px-5 py-3.5 font-semibold text-right">
                Action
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
                      <div className="w-7 h-7 bg-gray-200 rounded-full"></div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                        <div className="space-y-1.5">
                          <div className="w-32 h-4 bg-gray-200 rounded"></div>
                          <div className="w-20 h-3 bg-gray-200 rounded"></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <div className="w-10 h-6 bg-gray-200 rounded-lg mx-auto"></div>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <div className="w-8 h-4 bg-gray-200 rounded mx-auto"></div>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <div className="w-24 h-6 bg-gray-200 rounded-full mx-auto"></div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="w-24 h-8 bg-gray-200 rounded-xl ml-auto"></div>
                    </td>
                  </tr>
                ))
            ) : participants.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-5 py-12 text-center">
                  <div className="w-14 h-14 bg-orange-100 text-[#DE4B12] rounded-full flex items-center justify-center mx-auto mb-3">
                    <Users className="w-7 h-7 opacity-80" />
                  </div>
                  <h3 className="text-base font-bold text-gray-800">
                    No participants found
                  </h3>
                  <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1">
                    {searchInput
                      ? "No participants match your search criteria. Try a different query."
                      : "No users have registered successful referrals for this contest yet."}
                  </p>
                  {searchInput && (
                    <button
                      onClick={onClearSearch}
                      className="mt-4 px-3 py-1.5 bg-orange-50 text-[#DE4B12] border border-orange-200 rounded-lg text-xs font-semibold hover:bg-orange-100 transition"
                    >
                      Clear Search
                    </button>
                  )}
                </td>
              </tr>
            ) : (
              participants.map((p, index) => {
                const rank = calculateRank(
                  pagination.currentPage,
                  pagination.itemsPerPage,
                  index
                );
                const user = p.user || {};
                const isWinner = Boolean(p.isWinner);
                const addressReady = Boolean(p.hasPrizeDeliveryAddress);
                const eligibleForSelection =
                  canSelectWinner && addressReady && p.contestReferralCount > 0;

                return (
                  <tr
                    key={user._id || index}
                    className={`hover:bg-orange-50/30 transition-colors ${
                      isWinner ? "bg-amber-50/40" : ""
                    }`}
                  >
                    {/* Rank */}
                    <td className="px-5 py-4 whitespace-nowrap">
                      {renderRankBadge(rank)}
                    </td>

                    {/* Participant User */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <UserAvatar
                          src={user.profilePicture}
                          name={user.name}
                          size="md"
                          className="border border-gray-200"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-gray-900 truncate">
                              {user.name || "Anonymous User"}
                            </span>
                            {isWinner && (
                              <span className="px-2 py-0.5 bg-amber-100 text-amber-800 border border-amber-300 rounded-full text-[11px] font-bold flex items-center gap-1">
                                <Crown className="w-3 h-3 text-amber-600 fill-amber-500" />
                                Winner
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-gray-500 truncate block">
                            {user.username ? `@${user.username}` : "No username"}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Contest Referral Count (Primary Metric) */}
                    <td className="px-5 py-4 text-center whitespace-nowrap">
                      <span className="inline-flex items-center px-3 py-1 bg-orange-50 text-[#DE4B12] border border-orange-200 rounded-lg text-sm font-bold">
                        {p.contestReferralCount ?? 0}
                      </span>
                    </td>

                    {/* Lifetime Referral Count (Secondary Metric) */}
                    <td className="px-5 py-4 text-center whitespace-nowrap">
                      <span className="text-sm font-medium text-gray-600">
                        {p.lifetimeReferralCount ?? 0}
                      </span>
                    </td>

                    {/* Prize Address Readiness */}
                    <td className="px-5 py-4 text-center whitespace-nowrap">
                      {addressReady ? (
                        <span
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-semibold"
                          title="Participant has a verified saved prize delivery address"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Address ready</span>
                        </span>
                      ) : (
                        <span
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-xs font-semibold cursor-help"
                          title="User must save a delivery address in TopX before being selected as a winner"
                        >
                          <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                          <span>Address missing</span>
                        </span>
                      )}
                    </td>

                    {/* Action */}
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      {isWinner ? (
                        <span className="text-xs font-bold text-amber-700 bg-amber-100 px-3 py-1.5 rounded-xl border border-amber-300 inline-block">
                          Selected Winner
                        </span>
                      ) : canSelectWinner ? (
                        <div className="relative inline-block group">
                          <button
                            type="button"
                            onClick={() => onSelectWinner(p)}
                            disabled={!eligibleForSelection}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition shadow-sm ${
                              eligibleForSelection
                                ? "bg-gradient-to-r from-[#E56F41] to-[#DE4B12] text-white hover:opacity-95"
                                : "bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200"
                            }`}
                          >
                            Select Winner
                          </button>
                          {!addressReady && (
                            <div className="absolute right-0 bottom-full mb-1 hidden group-hover:block z-20 w-48 p-2 bg-gray-900 text-white text-[11px] rounded-lg shadow-lg text-center">
                              Cannot select: User has not saved a prize delivery address
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400 font-medium">
                          {hasWinner ? "Winner selected" : "Selection unavailable"}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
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
            ({pagination.totalItems} total participants)
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onPageChange(pagination.currentPage - 1)}
              disabled={pagination.currentPage <= 1 || isLoading}
              className="p-2 border border-gray-200 rounded-lg text-gray-600 hover:text-[#DE4B12] hover:bg-orange-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
              aria-label="Previous Page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* Page number indicators */}
            <span className="px-3 py-1 bg-[#DE4B12] text-white rounded-lg text-xs font-bold">
              {pagination.currentPage}
            </span>

            <button
              onClick={() => onPageChange(pagination.currentPage + 1)}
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
  );
};

export default ParticipantRankingTable;
