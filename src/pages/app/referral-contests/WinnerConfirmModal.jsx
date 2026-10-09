/* eslint-disable react/prop-types */
import {
  AlertTriangle,
  Trophy,
  X,
  Loader2,
  Bell,
  MapPin,
  CheckCircle,
} from "lucide-react";
import UserAvatar from "../../../components/common/UserAvatar";

const WinnerConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  participant,
  contest,
  isSubmitting = false,
}) => {
  if (!isOpen || !participant) return null;

  const user = participant.user || {};

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="winner-confirm-title"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-red-200 my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Warning Banner Header */}
        <div className="bg-red-600 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-700 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-amber-200" />
            </div>
            <div>
              <h2 id="winner-confirm-title" className="text-lg font-bold">
                Confirm Winner Selection
              </h2>
              <p className="text-xs text-red-100">
                Permanent and irreversible action
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Selected Participant Card */}
          <div className="bg-orange-50/60 border border-orange-200 rounded-2xl p-4 flex items-center gap-4">
            <UserAvatar
              src={user.profilePicture}
              name={user.name}
              size="lg"
              className="border-2 border-orange-300"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-gray-900 truncate">
                  {user.name}
                </h3>
                <span className="px-2 py-0.5 bg-orange-100 text-[#DE4B12] rounded-full text-xs font-semibold">
                  Selected
                </span>
              </div>
              <p className="text-xs text-gray-500 truncate">
                {user.username ? `@${user.username}` : "No username"}
              </p>

              <div className="flex items-center gap-4 mt-2 text-xs">
                <div>
                  <span className="text-gray-500">Contest Referrals:</span>{" "}
                  <strong className="text-[#DE4B12] font-bold text-sm">
                    {participant.contestReferralCount}
                  </strong>
                </div>
                <div>
                  <span className="text-gray-500">Lifetime:</span>{" "}
                  <strong className="text-gray-700 font-semibold">
                    {participant.lifetimeReferralCount}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          {/* Contest Target */}
          <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-200 text-sm flex items-center gap-3">
            <Trophy className="w-5 h-5 text-[#DE4B12] flex-shrink-0" />
            <div className="min-w-0">
              <span className="text-xs text-gray-500 block">Contest Prize</span>
              <span className="font-semibold text-gray-800 truncate block">
                {contest?.name || "Referral Contest"}
              </span>
            </div>
          </div>

          {/* Stark Warnings List */}
          <div className="space-y-3 bg-red-50/60 border border-red-200/80 rounded-xl p-4 text-xs text-red-900 leading-relaxed">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <p>
                <strong>This action is permanent and cannot be undone.</strong> Once a winner is selected, they cannot be changed, removed, or replaced.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <Bell className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <p>
                <strong>Immediate notification:</strong> TopX will automatically send an in-app and push notification to the winner announcing their selection.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <p>
                <strong>Delivery snapshot:</strong> The participant&apos;s current saved prize delivery address and contact information will be permanently recorded for external prize fulfillment.
              </p>
            </div>
          </div>

          {/* Confirmation Prompt */}
          <p className="text-sm text-gray-700 font-medium">
            Select <strong>{user.name}</strong> as the winner? This action is permanent and cannot be undone. The user will be notified immediately, and their current delivery/contact details will be saved for prize delivery.
          </p>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-5 py-2.5 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-xl text-sm font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onConfirm(participant)}
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold shadow-md transition flex items-center gap-2 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Confirming Winner...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span>Confirm Winner</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WinnerConfirmModal;
