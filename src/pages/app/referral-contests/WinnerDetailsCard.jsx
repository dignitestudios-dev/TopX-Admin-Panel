/* eslint-disable react/prop-types */
import {
  Trophy,
  MapPin,
  Calendar,
  UserCheck,
  Copy,
  ShieldCheck,
} from "lucide-react";
import UserAvatar from "../../../components/common/UserAvatar";
import {
  formatDateTime,
  copyToClipboard,
} from "../../../utils/referralContestUtils";

const WinnerDetailsCard = ({ winner }) => {
  if (!winner) return null;

  const user = winner.user || {};
  const delivery = winner.deliveryDetails || {};
  const selectedBy = winner.selectedBy || {};

  // Build full address string for easy copying
  const addressParts = [
    delivery.address,
    delivery.apartment,
    delivery.city,
    delivery.state,
    delivery.postalCode,
    delivery.country,
  ].filter(Boolean);
  const fullAddressString = addressParts.join(", ");

  return (
    <div className="bg-white rounded-2xl border border-orange-200 shadow-sm overflow-hidden mb-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#E56F41] to-[#DE4B12] text-white px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-white/20 rounded-xl">
            <Trophy className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold">Contest Winner & Delivery Snapshot</h2>
              <span className="px-2.5 py-0.5 bg-white/20 text-white rounded-full text-xs font-semibold uppercase tracking-wider">
                Permanent Record
              </span>
            </div>
            <p className="text-xs text-orange-100 mt-0.5">
              Winner selected and delivery address snapshotted at time of award
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs bg-black/20 px-3 py-1.5 rounded-xl text-orange-100 self-start sm:self-auto">
          <ShieldCheck className="w-4 h-4 text-emerald-300" />
          <span>Fulfillment handled off-platform</span>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Winner Profile & Meta Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pb-6 border-b border-gray-100">
          {/* User info */}
          <div className="flex items-center gap-4 bg-orange-50/50 p-4 rounded-xl border border-orange-100">
            <UserAvatar
              src={user.profilePicture}
              name={user.name}
              size="lg"
              className="border-2 border-orange-300 shadow-sm"
            />
            <div className="min-w-0">
              <h3 className="text-base font-bold text-gray-900 truncate">
                {user.name || "Unknown User"}
              </h3>
              <p className="text-xs text-gray-500 truncate">
                {user.username ? `@${user.username}` : "No username"}
              </p>
              <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-orange-200 rounded-lg text-xs font-medium text-[#DE4B12]">
                <Trophy className="w-3.5 h-3.5" />
                <span>{winner.referralCount ?? 0} Contest Referrals</span>
              </div>
            </div>
          </div>

          {/* Selection Timestamp */}
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200/80 flex flex-col justify-between">
            <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
              <Calendar className="w-4 h-4 text-[#DE4B12]" />
              <span>Selection Date & Time</span>
            </div>
            <p className="text-sm font-semibold text-gray-800 mt-2">
              {formatDateTime(winner.selectedAt)}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Immutable timestamp recorded on backend
            </p>
          </div>

          {/* Selecting Admin */}
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200/80 flex flex-col justify-between">
            <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
              <UserCheck className="w-4 h-4 text-[#DE4B12]" />
              <span>Selecting Administrator</span>
            </div>
            <p className="text-sm font-semibold text-gray-800 mt-2 truncate">
              {selectedBy.name || selectedBy.email || "Administrator"}
            </p>
            <p className="text-xs text-gray-400 mt-1 truncate">
              {selectedBy.email || "System Verified"}
            </p>
          </div>
        </div>

        {/* Delivery Details Snapshot */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#DE4B12]" />
                Saved Prize Delivery Details
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Exact contact information and delivery address provided by the winner
              </p>
            </div>

            {fullAddressString && (
              <button
                type="button"
                onClick={() => copyToClipboard(fullAddressString, "Full Address")}
                className="px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-[#DE4B12] border border-orange-200 rounded-lg text-xs font-semibold transition flex items-center gap-1.5"
                title="Copy complete postal address"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Full Address</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Recipient Name */}
            <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200">
              <span className="text-xs text-gray-500 font-medium block">
                Recipient Name
              </span>
              <span className="text-sm font-semibold text-gray-800 mt-1 block">
                {delivery.name || "Not provided"}
              </span>
            </div>

            {/* Recipient Email */}
            <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-between">
              <div className="min-w-0 pr-2">
                <span className="text-xs text-gray-500 font-medium block">
                  Delivery Email
                </span>
                <span className="text-sm font-semibold text-gray-800 mt-1 truncate block">
                  {delivery.email || "Not provided"}
                </span>
              </div>
              {delivery.email && (
                <button
                  type="button"
                  onClick={() => copyToClipboard(delivery.email, "Email")}
                  className="p-1.5 text-gray-500 hover:text-[#DE4B12] hover:bg-orange-50 rounded-lg transition"
                  title="Copy email"
                >
                  <Copy className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Recipient Phone */}
            <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-between">
              <div className="min-w-0 pr-2">
                <span className="text-xs text-gray-500 font-medium block">
                  Delivery Phone
                </span>
                <span className="text-sm font-semibold text-gray-800 mt-1 truncate block">
                  {delivery.phone || "Not provided"}
                </span>
              </div>
              {delivery.phone && (
                <button
                  type="button"
                  onClick={() => copyToClipboard(delivery.phone, "Phone")}
                  className="p-1.5 text-gray-500 hover:text-[#DE4B12] hover:bg-orange-50 rounded-lg transition"
                  title="Copy phone"
                >
                  <Copy className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Street Address */}
            <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 sm:col-span-2 flex items-center justify-between">
              <div className="min-w-0 pr-2">
                <span className="text-xs text-gray-500 font-medium block">
                  Street Address
                </span>
                <span className="text-sm font-semibold text-gray-800 mt-1 block">
                  {delivery.address || "Not provided"}
                </span>
              </div>
              {delivery.address && (
                <button
                  type="button"
                  onClick={() => copyToClipboard(delivery.address, "Street Address")}
                  className="p-1.5 text-gray-500 hover:text-[#DE4B12] hover:bg-orange-50 rounded-lg transition"
                  title="Copy street address"
                >
                  <Copy className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Apartment / Suite */}
            <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200">
              <span className="text-xs text-gray-500 font-medium block">
                Apartment / Suite / Unit
              </span>
              <span className="text-sm font-semibold text-gray-800 mt-1 block">
                {delivery.apartment || "Not provided"}
              </span>
            </div>

            {/* City */}
            <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200">
              <span className="text-xs text-gray-500 font-medium block">City</span>
              <span className="text-sm font-semibold text-gray-800 mt-1 block">
                {delivery.city || "Not provided"}
              </span>
            </div>

            {/* State / Province */}
            <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200">
              <span className="text-xs text-gray-500 font-medium block">
                State / Province
              </span>
              <span className="text-sm font-semibold text-gray-800 mt-1 block">
                {delivery.state || "Not provided"}
              </span>
            </div>

            {/* Postal Code */}
            <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200">
              <span className="text-xs text-gray-500 font-medium block">
                Postal Code
              </span>
              <span className="text-sm font-semibold text-gray-800 mt-1 block">
                {delivery.postalCode || "Not provided"}
              </span>
            </div>

            {/* Country */}
            <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200">
              <span className="text-xs text-gray-500 font-medium block">Country</span>
              <span className="text-sm font-semibold text-gray-800 mt-1 block">
                {delivery.country || "Not provided"}
              </span>
            </div>
          </div>
        </div>

        {/* External Delivery Guidance Note */}
        <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-amber-950">
              Next Steps: Off-Platform Prize Delivery
            </p>
            <p>
              Prize shipment or delivery is performed independently outside TopX. After fulfilling the prize using the details above, you may mark this contest <strong>Inactive</strong> to conclude administration.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WinnerDetailsCard;
