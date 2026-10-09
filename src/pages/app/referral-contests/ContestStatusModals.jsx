/* eslint-disable react/prop-types */
import { AlertTriangle, Archive, CheckCircle, Power, X, Loader2 } from "lucide-react";

/**
 * Activate Contest Confirmation Modal
 */
export const ActivateContestModal = ({
  isOpen,
  onClose,
  onConfirm,
  contest,
  isLoading = false,
}) => {
  if (!isOpen || !contest) return null;

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="activate-modal-title"
    >
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden border border-emerald-200 animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-emerald-600 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <CheckCircle className="w-5 h-5 text-white" />
            <h3 id="activate-modal-title" className="font-bold text-base">
              Activate Referral Contest
            </h3>
          </div>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-gray-700 leading-relaxed">
            Are you sure you want to activate <strong>{contest.name}</strong>?
          </p>
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 space-y-1">
            <p className="font-semibold">Activation Rules:</p>
            <ul className="list-disc list-inside space-y-0.5 text-emerald-800">
              <li>Only one contest can be active at a time on TopX.</li>
              <li>
                If the contest start date is in the future, it is scheduled administratively and will become visible to users when the start date arrives.
              </li>
            </ul>
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-3">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-xl text-sm font-semibold transition"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={isLoading}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold shadow-md transition flex items-center gap-2 disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Activating...</span>
                </>
              ) : (
                <span>Confirm Activation</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Deactivate Contest Confirmation Modal
 */
export const DeactivateContestModal = ({
  isOpen,
  onClose,
  onConfirm,
  contest,
  isLoading = false,
}) => {
  if (!isOpen || !contest) return null;

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="deactivate-modal-title"
    >
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-slate-700 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Power className="w-5 h-5 text-slate-200" />
            <h3 id="deactivate-modal-title" className="font-bold text-base">
              Deactivate Contest
            </h3>
          </div>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-gray-700 leading-relaxed">
            Mark <strong>{contest.name}</strong> as <strong>Inactive</strong>?
          </p>
          <p className="text-xs text-gray-500">
            This will end active participation. Inactive contests can still be viewed and their rankings/winner snapshot remain stored.
          </p>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-3">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-xl text-sm font-semibold transition"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={isLoading}
              className="px-5 py-2 bg-slate-700 hover:bg-slate-800 text-white rounded-xl text-sm font-semibold shadow-md transition flex items-center gap-2 disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Deactivating...</span>
                </>
              ) : (
                <span>Deactivate Contest</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Archive Contest Confirmation Modal
 */
export const ArchiveContestModal = ({
  isOpen,
  onClose,
  onConfirm,
  contest,
  isLoading = false,
}) => {
  if (!isOpen || !contest) return null;

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="archive-modal-title"
    >
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden border border-purple-200 animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-purple-700 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Archive className="w-5 h-5 text-purple-200" />
            <h3 id="archive-modal-title" className="font-bold text-base">
              Archive Contest
            </h3>
          </div>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-gray-700 leading-relaxed">
            Archive <strong>{contest.name}</strong>?
          </p>

          <div className="p-3.5 bg-purple-50 border border-purple-200 rounded-xl text-xs text-purple-900 space-y-1.5">
            <p className="font-semibold">Historical Archive Notice:</p>
            <ul className="list-disc list-inside space-y-1 text-purple-800">
              <li>
                This contest will disappear from active management views unless the <strong>Archived</strong> filter tab is selected.
              </li>
              <li>
                This is a soft archive, not permanent deletion. Contest details, participant history, and winner records will be retained.
              </li>
              <li>Archived contests become read-only and cannot be reactivated.</li>
            </ul>
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-3">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-xl text-sm font-semibold transition"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={isLoading}
              className="px-5 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-sm font-semibold shadow-md transition flex items-center gap-2 disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Archiving...</span>
                </>
              ) : (
                <span>Archive Contest</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Contest Activation Conflict Modal
 */
export const ActiveContestConflictModal = ({
  isOpen,
  onClose,
  errorMessage,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="conflict-modal-title"
    >
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden border border-amber-200 animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-amber-600 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-200" />
            <h3 id="conflict-modal-title" className="font-bold text-base">
              Active Contest Conflict
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-gray-800 font-medium">
            {errorMessage || "Only one contest can be active at a time."}
          </p>

          <p className="text-xs text-gray-600 leading-relaxed">
            To activate this contest, you must first deactivate or archive the currently active contest from the Contest List screen.
          </p>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-end">
            <button
              onClick={onClose}
              className="px-5 py-2 bg-[#DE4B12] hover:bg-[#DE4B12]/90 text-white rounded-xl text-sm font-semibold transition"
            >
              Understood
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
