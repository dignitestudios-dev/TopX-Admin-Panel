/* eslint-disable react/prop-types */
import { useState, useEffect, useRef } from "react";
import {
  X,
  Upload,
  AlertCircle,
  Loader2,
  Trophy,
} from "lucide-react";
import {
  createContest,
  updateContest,
  getApiErrorMessage,
} from "../../../services/referralContestService";
import {
  toLocalDatetimeInput,
  fromLocalDatetimeInputToISO,
} from "../../../utils/referralContestUtils";
import { SuccessToast, ErrorToast } from "../../../components/global/Toaster";

const ContestFormModal = ({ isOpen, onClose, onSuccess, contest = null }) => {
  const isEditMode = Boolean(contest && contest._id);

  // Form states
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [status, setStatus] = useState("draft");

  // Image states
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const fileInputRef = useRef(null);

  // Validation & Submission
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  // Populate form on open or contest change
  useEffect(() => {
    if (isOpen) {
      setErrors({});
      setServerError("");
      if (isEditMode && contest) {
        setName(contest.name || "");
        setDescription(contest.description || "");
        setStartsAt(toLocalDatetimeInput(contest.startsAt));
        setEndsAt(toLocalDatetimeInput(contest.endsAt));
        setImagePreview(contest.image || "");
        setImageFile(null);
      } else {
        // Defaults for Create
        setName("");
        setDescription("");
        // Default startsAt to now and endsAt to 30 days from now
        const now = new Date();
        const future = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        setStartsAt(toLocalDatetimeInput(now.toISOString()));
        setEndsAt(toLocalDatetimeInput(future.toISOString()));
        setStatus("draft");
        setImagePreview("");
        setImageFile(null);
      }
    }
  }, [isOpen, contest, isEditMode]);

  if (!isOpen) return null;

  // Handle file select
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        setErrors((prev) => ({
          ...prev,
          image: "Please select a valid image file (PNG, JPG, WebP)",
        }));
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy.image;
        return copy;
      });
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Validation
  const validateForm = () => {
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = "Contest prize name is required";
    }

    if (!description.trim()) {
      newErrors.description = "Contest description is required";
    }

    if (!startsAt) {
      newErrors.startsAt = "Start date and time is required";
    }

    if (!endsAt) {
      newErrors.endsAt = "End date and time is required";
    } else if (startsAt) {
      const startDate = new Date(startsAt);
      const endDate = new Date(endsAt);
      if (endDate <= startDate) {
        newErrors.endsAt = "End date must be strictly after the start date";
      }
    }

    if (!isEditMode && !imageFile && !imagePreview) {
      newErrors.image = "Contest prize image is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    if (!validateForm()) {
      return;
    }

    try {
      setIsSubmitting(true);

      const startsAtISO = fromLocalDatetimeInputToISO(startsAt);
      const endsAtISO = fromLocalDatetimeInputToISO(endsAt);

      if (isEditMode) {
        // Edit Contest (PUT /affiliate/admin/contests/:contestId)
        // Must NOT include status. Use FormData if replacing image, or json/FormData.
        const formData = new FormData();
        formData.append("name", name.trim());
        formData.append("description", description.trim());
        formData.append("startsAt", startsAtISO);
        formData.append("endsAt", endsAtISO);
        if (imageFile) {
          formData.append("image", imageFile);
        }

        const res = await updateContest(contest._id, formData);
        if (res && res.success) {
          SuccessToast(res.message || "Referral contest updated successfully");
          onSuccess(res.data);
          onClose();
        } else {
          setServerError(res?.message || "Failed to update contest");
        }
      } else {
        // Create Contest (POST /affiliate/admin/contests)
        const formData = new FormData();
        formData.append("name", name.trim());
        formData.append("description", description.trim());
        formData.append("startsAt", startsAtISO);
        formData.append("endsAt", endsAtISO);
        formData.append("status", status);
        if (imageFile) {
          formData.append("image", imageFile);
        } else if (imagePreview) {
          formData.append("image", imagePreview);
        }

        const res = await createContest(formData);
        if (res && res.success) {
          SuccessToast(res.message || "Referral contest created successfully");
          onSuccess(res.data);
          onClose();
        } else {
          setServerError(res?.message || "Failed to create contest");
        }
      }
    } catch (err) {
      console.error("Contest submit error:", err);
      const message = getApiErrorMessage(
        err,
        isEditMode ? "Failed to update contest." : "Failed to create contest."
      );
      setServerError(message);
      ErrorToast(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contest-modal-title"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-gray-100 my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#E56F41] to-[#DE4B12] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg">
              <Trophy className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 id="contest-modal-title" className="text-lg font-bold">
                {isEditMode ? "Edit Referral Contest" : "Create New Referral Contest"}
              </h2>
              <p className="text-xs text-orange-100">
                {isEditMode
                  ? "Update contest prize, description, or schedule"
                  : "Set up a new referral competition with prize details"}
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {serverError && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-500 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          {/* Prize Name */}
          <div>
            <label
              htmlFor="contest-name"
              className="block text-sm font-semibold text-gray-800 mb-1.5"
            >
              Prize / Contest Name <span className="text-red-500">*</span>
            </label>
            <input
              id="contest-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: null }));
              }}
              placeholder="e.g. October Grand Referral Prize"
              className={`w-full px-4 py-2.5 bg-gray-50 border rounded-xl text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-400/40 focus:border-[#DE4B12] transition ${
                errors.name ? "border-red-400 bg-red-50/30" : "border-gray-200"
              }`}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.name}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="contest-description"
              className="block text-sm font-semibold text-gray-800 mb-1.5"
            >
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              id="contest-description"
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description)
                  setErrors((prev) => ({ ...prev, description: null }));
              }}
              placeholder="Describe contest rules, prize details, and referral criteria..."
              className={`w-full px-4 py-2.5 bg-gray-50 border rounded-xl text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-400/40 focus:border-[#DE4B12] transition ${
                errors.description ? "border-red-400 bg-red-50/30" : "border-gray-200"
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.description}
              </p>
            )}
          </div>

          {/* Prize Image Upload */}
          <div>
            <label
              htmlFor="contest-image-input"
              className="block text-sm font-semibold text-gray-800 mb-1.5"
            >
              Prize Image <span className="text-red-500">*</span>
            </label>

            {imagePreview ? (
              <div className="relative rounded-xl border border-gray-200 overflow-hidden bg-gray-50 p-2 flex items-center gap-4">
                <img
                  src={imagePreview}
                  alt="Prize Preview"
                  className="w-24 h-24 object-cover rounded-lg border border-gray-200 shadow-sm"
                />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800">
                    {imageFile ? imageFile.name : "Current Prize Image"}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {imageFile
                      ? `${(imageFile.size / 1024).toFixed(1)} KB`
                      : "Hosted prize image"}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-100 transition"
                    >
                      Replace Image
                    </button>
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="px-3 py-1 bg-red-50 border border-red-200 rounded-lg text-xs font-medium text-red-600 hover:bg-red-100 transition"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer hover:bg-orange-50/40 hover:border-orange-300 transition ${
                  errors.image ? "border-red-400 bg-red-50/20" : "border-gray-300 bg-gray-50/50"
                }`}
              >
                <div className="w-12 h-12 rounded-full bg-orange-100 text-[#DE4B12] flex items-center justify-center mx-auto mb-2">
                  <Upload className="w-6 h-6" />
                </div>
                <p className="text-sm font-medium text-gray-700">
                  Click to select or drag and drop a prize image
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Supports PNG, JPG, JPEG, WebP up to 10MB
                </p>
              </div>
            )}

            <input
              id="contest-image-input"
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
            {errors.image && (
              <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.image}
              </p>
            )}
          </div>

          {/* Dates Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="contest-starts-at"
                className="block text-sm font-semibold text-gray-800 mb-1.5"
              >
                Starts At (Local Time) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="contest-starts-at"
                  type="datetime-local"
                  value={startsAt}
                  onChange={(e) => {
                    setStartsAt(e.target.value);
                    if (errors.startsAt)
                      setErrors((prev) => ({ ...prev, startsAt: null }));
                  }}
                  className={`w-full px-4 py-2.5 bg-gray-50 border rounded-xl text-sm text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-400/40 focus:border-[#DE4B12] transition ${
                    errors.startsAt ? "border-red-400 bg-red-50/30" : "border-gray-200"
                  }`}
                />
              </div>
              {errors.startsAt && (
                <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> {errors.startsAt}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="contest-ends-at"
                className="block text-sm font-semibold text-gray-800 mb-1.5"
              >
                Ends At (Local Time) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="contest-ends-at"
                  type="datetime-local"
                  value={endsAt}
                  onChange={(e) => {
                    setEndsAt(e.target.value);
                    if (errors.endsAt)
                      setErrors((prev) => ({ ...prev, endsAt: null }));
                  }}
                  className={`w-full px-4 py-2.5 bg-gray-50 border rounded-xl text-sm text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-400/40 focus:border-[#DE4B12] transition ${
                    errors.endsAt ? "border-red-400 bg-red-50/30" : "border-gray-200"
                  }`}
                />
              </div>
              {errors.endsAt && (
                <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> {errors.endsAt}
                </p>
              )}
            </div>
          </div>

          {/* Initial Status (Create mode only) */}
          {!isEditMode && (
            <div>
              <label
                htmlFor="contest-initial-status"
                className="block text-sm font-semibold text-gray-800 mb-1.5"
              >
                Initial Status
              </label>
              <select
                id="contest-initial-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-400/40 focus:border-[#DE4B12] transition"
              >
                <option value="draft">Draft (Recommended - review before activation)</option>
                <option value="active">Active (Set as currently active contest)</option>
                <option value="inactive">Inactive</option>
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Note: Only one contest can be active across the platform at a time.
              </p>
            </div>
          )}

          {/* Modal Footer */}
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
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-gradient-to-r from-[#E56F41] to-[#DE4B12] hover:opacity-95 text-white rounded-xl text-sm font-semibold shadow-md transition flex items-center gap-2 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isEditMode ? "Saving Changes..." : "Creating Contest..."}</span>
                </>
              ) : (
                <span>{isEditMode ? "Save Changes" : "Create Contest"}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ContestFormModal;
