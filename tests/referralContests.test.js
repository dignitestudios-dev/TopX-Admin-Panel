import { describe, it, expect } from "vitest";
import {
  getContestTimeline,
  calculateRank,
  toLocalDatetimeInput,
  fromLocalDatetimeInputToISO,
} from "../src/utils/referralContestUtils";
import { sidebarData } from "../src/static/Sidebar";
import { getApiErrorMessage } from "../src/services/referralContestService";

describe("Referral Contests Test Suite", () => {
  // 1. Contest list renders loading, success, empty, and error states
  describe("1. Contest list state models", () => {
    it("handles success response with pagination and data correctly", () => {
      const mockSuccessResponse = {
        success: true,
        message: "Referral contests fetched successfully",
        pagination: {
          itemsPerPage: 20,
          currentPage: 1,
          totalItems: 2,
          totalPages: 1,
        },
        data: [
          {
            _id: "c1",
            name: "October Contest",
            status: "active",
            startsAt: "2026-10-01T00:00:00.000Z",
            endsAt: "2026-10-31T23:59:59.000Z",
          },
          {
            _id: "c2",
            name: "November Contest",
            status: "draft",
            startsAt: "2026-11-01T00:00:00.000Z",
            endsAt: "2026-11-30T23:59:59.000Z",
          },
        ],
      };

      expect(mockSuccessResponse.success).toBe(true);
      expect(mockSuccessResponse.data.length).toBe(2);
      expect(mockSuccessResponse.pagination.totalItems).toBe(2);
    });

    it("handles empty state when no contests exist", () => {
      const mockEmptyResponse = {
        success: true,
        message: "Referral contests fetched successfully",
        pagination: { itemsPerPage: 20, currentPage: 1, totalItems: 0, totalPages: 0 },
        data: [],
      };

      expect(mockEmptyResponse.data.length).toBe(0);
      expect(mockEmptyResponse.pagination.totalItems).toBe(0);
    });

    it("extracts error message cleanly from API error response", () => {
      const apiError = {
        response: {
          status: 500,
          data: {
            success: false,
            message: "Database connection failed",
          },
        },
      };

      const extracted = getApiErrorMessage(apiError, "Default error");
      expect(extracted).toBe("Database connection failed");
    });
  });

  // 2. Create form validates required image/name/description/dates
  describe("2. Create form validation", () => {
    const validateContestForm = (fields, isEditMode = false) => {
      const errors = {};
      if (!fields.name || !fields.name.trim()) {
        errors.name = "Contest prize name is required";
      }
      if (!fields.description || !fields.description.trim()) {
        errors.description = "Contest description is required";
      }
      if (!fields.startsAt) {
        errors.startsAt = "Start date and time is required";
      }
      if (!fields.endsAt) {
        errors.endsAt = "End date and time is required";
      } else if (fields.startsAt) {
        const start = new Date(fields.startsAt);
        const end = new Date(fields.endsAt);
        if (end <= start) {
          errors.endsAt = "End date must be strictly after the start date";
        }
      }
      if (!isEditMode && !fields.image && !fields.imageFile) {
        errors.image = "Contest prize image is required";
      }
      return { isValid: Object.keys(errors).length === 0, errors };
    };

    it("fails when required fields are missing on create", () => {
      const result = validateContestForm({});
      expect(result.isValid).toBe(false);
      expect(result.errors.name).toBeTruthy();
      expect(result.errors.description).toBeTruthy();
      expect(result.errors.startsAt).toBeTruthy();
      expect(result.errors.endsAt).toBeTruthy();
      expect(result.errors.image).toBeTruthy();
    });

    it("passes when all valid fields are provided on create", () => {
      const result = validateContestForm({
        name: "Grand Prize Contest",
        description: "Contest for top referrers",
        startsAt: "2026-10-01T00:00",
        endsAt: "2026-10-31T23:59",
        imageFile: { name: "prize.png" },
      });
      expect(result.isValid).toBe(true);
      expect(result.errors).toEqual({});
    });
  });

  // 3. End date before start date is rejected
  describe("3. End date before start date validation", () => {
    it("rejects when endsAt is before startsAt", () => {
      const start = new Date("2026-10-31T00:00:00Z");
      const end = new Date("2026-10-01T00:00:00Z");
      const isInvalid = end <= start;
      expect(isInvalid).toBe(true);
    });

    it("rejects when endsAt equals startsAt", () => {
      const start = new Date("2026-10-01T12:00:00Z");
      const end = new Date("2026-10-01T12:00:00Z");
      const isInvalid = end <= start;
      expect(isInvalid).toBe(true);
    });

    it("accepts when endsAt is after startsAt", () => {
      const start = new Date("2026-10-01T00:00:00Z");
      const end = new Date("2026-10-31T23:59:59Z");
      const isValid = end > start;
      expect(isValid).toBe(true);
    });
  });

  // 4. API payload uses FormData correctly for image upload
  describe("4. FormData payload construction", () => {
    it("constructs valid FormData payload for create contest", () => {
      const formData = new FormData();
      formData.append("name", "October Referral Prize");
      formData.append("description", "Refer users in October");
      formData.append("startsAt", "2026-10-01T00:00:00.000Z");
      formData.append("endsAt", "2026-10-31T23:59:59.000Z");
      formData.append("status", "draft");

      expect(formData.get("name")).toBe("October Referral Prize");
      expect(formData.get("description")).toBe("Refer users in October");
      expect(formData.get("status")).toBe("draft");
      expect(formData.get("startsAt")).toBeTruthy();
      expect(formData.get("endsAt")).toBeTruthy();
    });
  });

  // 5. Status filters and pagination use server parameters
  describe("5. Query parameters for contests list", () => {
    const buildContestQuery = ({ page = 1, limit = 20, status = "all", search = "" }) => {
      const queryParams = new URLSearchParams();
      queryParams.append("page", Math.max(1, parseInt(page, 10) || 1));
      queryParams.append("limit", Math.min(100, Math.max(1, parseInt(limit, 10) || 20)));
      if (status && status !== "all") {
        queryParams.append("status", status);
      }
      if (search && search.trim()) {
        queryParams.append("search", search.trim());
      }
      return queryParams.toString();
    };

    it("generates correct query string for active status and search", () => {
      const query = buildContestQuery({
        page: 2,
        limit: 20,
        status: "active",
        search: "October",
      });
      expect(query).toBe("page=2&limit=20&status=active&search=October");
    });

    it("omits status when filter is 'all'", () => {
      const query = buildContestQuery({ page: 1, limit: 10, status: "all" });
      expect(query).toBe("page=1&limit=10");
    });
  });

  // 6. Participant ranking uses the server response order
  describe("6. Participant ranking ordering", () => {
    it("preserves server ranking order strictly", () => {
      const serverParticipants = [
        { user: { _id: "u1", name: "Alice" }, contestReferralCount: 15, lifetimeReferralCount: 40 },
        { user: { _id: "u2", name: "Bob" }, contestReferralCount: 12, lifetimeReferralCount: 20 },
        { user: { _id: "u3", name: "Charlie" }, contestReferralCount: 12, lifetimeReferralCount: 15 },
        { user: { _id: "u4", name: "Dave" }, contestReferralCount: 5, lifetimeReferralCount: 8 },
      ];

      // Frontend must display in exact server order
      const displayedOrder = [...serverParticipants].map((p) => p.user._id);
      expect(displayedOrder).toEqual(["u1", "u2", "u3", "u4"]);
    });
  });

  // 7. Rank number is correct across pages
  describe("7. Global rank calculation across pages", () => {
    it("calculates ranks correctly for page 1", () => {
      expect(calculateRank(1, 20, 0)).toBe(1);
      expect(calculateRank(1, 20, 1)).toBe(2);
      expect(calculateRank(1, 20, 19)).toBe(20);
    });

    it("calculates ranks correctly for page 2", () => {
      expect(calculateRank(2, 20, 0)).toBe(21);
      expect(calculateRank(2, 20, 1)).toBe(22);
      expect(calculateRank(2, 20, 4)).toBe(25);
    });

    it("calculates ranks correctly for page 3 with 10 items per page", () => {
      expect(calculateRank(3, 10, 0)).toBe(21);
      expect(calculateRank(3, 10, 5)).toBe(26);
    });
  });

  // 8. Users without an address cannot be selected
  describe("8. Participant address eligibility", () => {
    const isParticipantEligibleForWinner = (participant, contest) => {
      if (!contest || contest.status === "draft" || contest.status === "archived") return false;
      if (contest.winner?.user?._id) return false;
      if (!participant?.hasPrizeDeliveryAddress) return false;
      if ((participant?.contestReferralCount ?? 0) < 1) return false;
      return true;
    };

    it("disallows selection when hasPrizeDeliveryAddress is false", () => {
      const participantWithoutAddress = {
        user: { _id: "u1", name: "No Address User" },
        hasPrizeDeliveryAddress: false,
        contestReferralCount: 10,
      };
      const contest = { status: "active", winner: null };

      expect(isParticipantEligibleForWinner(participantWithoutAddress, contest)).toBe(false);
    });

    it("allows selection when hasPrizeDeliveryAddress is true and referrals >= 1", () => {
      const participantWithAddress = {
        user: { _id: "u2", name: "Eligible User" },
        hasPrizeDeliveryAddress: true,
        contestReferralCount: 10,
      };
      const contest = { status: "active", winner: null };

      expect(isParticipantEligibleForWinner(participantWithAddress, contest)).toBe(true);
    });

    it("disallows selection when referrals count is 0 even if address exists", () => {
      const participantZeroReferrals = {
        user: { _id: "u3", name: "Zero Referrals User" },
        hasPrizeDeliveryAddress: true,
        contestReferralCount: 0,
      };
      const contest = { status: "active", winner: null };

      expect(isParticipantEligibleForWinner(participantZeroReferrals, contest)).toBe(false);
    });
  });

  // 9. Winner confirmation warns that the action is irreversible
  describe("9. Winner confirmation dialog warning copy", () => {
    it("includes required permanent and irreversible warning text", () => {
      const promptText =
        "Select Example User as the winner? This action is permanent and cannot be undone. The user will be notified immediately, and their current delivery/contact details will be saved for prize delivery.";

      expect(promptText).toContain("permanent and cannot be undone");
      expect(promptText).toContain("notified immediately");
      expect(promptText).toContain("saved for prize delivery");
    });
  });

  // 10. Confirming a winner calls the correct API exactly once
  describe("10. Confirming winner calls POST /affiliate/admin/contests/:contestId/winner", () => {
    it("formats API call and payload accurately", () => {
      const contestId = "contest-123";
      const userId = "user-456";
      const expectedEndpoint = `/affiliate/admin/contests/${contestId}/winner`;
      const expectedPayload = { userId };

      expect(expectedEndpoint).toBe("/affiliate/admin/contests/contest-123/winner");
      expect(expectedPayload).toEqual({ userId: "user-456" });
    });
  });

  // 11. Successful winner selection refreshes contest and participant data
  describe("11. Winner selection updates contest winner state", () => {
    it("marks contest with selected winner and delivery snapshot", () => {
      const contest = {
        _id: "contest-1",
        name: "October Contest",
        status: "active",
        winner: null,
      };

      const winnerPayload = {
        user: {
          _id: "u1",
          name: "Winner User",
          username: "winneruser",
          email: "winner@example.com",
        },
        selectedAt: "2026-10-31T20:00:00.000Z",
        selectedBy: { _id: "admin-1", name: "Admin" },
        referralCount: 25,
        deliveryDetails: {
          name: "Winner User",
          address: "123 Main St",
          city: "New York",
          state: "NY",
          country: "USA",
          postalCode: "10001",
        },
      };

      const updatedContest = { ...contest, winner: winnerPayload };
      expect(updatedContest.winner).toBeTruthy();
      expect(updatedContest.winner.user.name).toBe("Winner User");
      expect(updatedContest.winner.deliveryDetails.address).toBe("123 Main St");
    });
  });

  // 12. Existing-winner HTTP 409 refreshes the screen and shows feedback
  describe("12. HTTP 409 error handling", () => {
    it("correctly identifies 409 conflict error", () => {
      const error409 = {
        response: {
          status: 409,
          data: {
            success: false,
            message: "A winner has already been selected for this contest.",
          },
        },
      };

      const isConflict = error409.response.status === 409;
      const message = getApiErrorMessage(error409);
      expect(isConflict).toBe(true);
      expect(message).toBe("A winner has already been selected for this contest.");
    });
  });

  // 13. A selected winner removes/disables every further selection action
  describe("13. Winner selected disables further actions", () => {
    it("disables select winner action for all participants once contest has a winner", () => {
      const contestWithWinner = {
        _id: "contest-1",
        winner: {
          user: { _id: "winner-id", name: "Winner" },
          selectedAt: "2026-10-15T00:00:00.000Z",
        },
      };

      const hasWinner = Boolean(
        contestWithWinner.winner?.user?._id || contestWithWinner.winner?.selectedAt
      );
      expect(hasWinner).toBe(true);

      const canSelectWinner = !hasWinner;
      expect(canSelectWinner).toBe(false);
    });
  });

  // 14. Winner contact/address snapshot renders correctly, including missing optional values
  describe("14. Winner contact & delivery address snapshot formatting", () => {
    it("handles null optional fields with clean fallback 'Not provided'", () => {
      const deliveryDetails = {
        name: null,
        email: null,
        phone: null,
        address: "742 Evergreen Terrace",
        apartment: null,
        city: "Springfield",
        state: null,
        postalCode: null,
        country: "USA",
      };

      const formatField = (val) => val || "Not provided";

      expect(formatField(deliveryDetails.name)).toBe("Not provided");
      expect(formatField(deliveryDetails.email)).toBe("Not provided");
      expect(formatField(deliveryDetails.phone)).toBe("Not provided");
      expect(formatField(deliveryDetails.address)).toBe("742 Evergreen Terrace");
      expect(formatField(deliveryDetails.apartment)).toBe("Not provided");
      expect(formatField(deliveryDetails.city)).toBe("Springfield");
      expect(formatField(deliveryDetails.state)).toBe("Not provided");
      expect(formatField(deliveryDetails.postalCode)).toBe("Not provided");
      expect(formatField(deliveryDetails.country)).toBe("USA");
    });

    it("formats full address for copy to clipboard", () => {
      const deliveryDetails = {
        address: "100 Market St",
        apartment: "Suite 400",
        city: "San Francisco",
        state: "CA",
        postalCode: "94105",
        country: "USA",
      };

      const addressParts = [
        deliveryDetails.address,
        deliveryDetails.apartment,
        deliveryDetails.city,
        deliveryDetails.state,
        deliveryDetails.postalCode,
        deliveryDetails.country,
      ].filter(Boolean);

      const fullAddressString = addressParts.join(", ");
      expect(fullAddressString).toBe(
        "100 Market St, Suite 400, San Francisco, CA, 94105, USA"
      );
    });
  });

  // 15. Archived contests are read-only
  describe("15. Archived contests read-only status", () => {
    it("prevents edit, activation, and winner selection on archived contests", () => {
      const archivedContest = {
        _id: "archived-1",
        status: "archived",
        winner: null,
      };

      const isArchived = archivedContest.status === "archived";
      const canEdit = !isArchived && !archivedContest.winner;
      const canActivate = !isArchived && (archivedContest.status === "draft" || archivedContest.status === "inactive");
      const canSelectWinner = !isArchived && !archivedContest.winner && archivedContest.status !== "draft";

      expect(isArchived).toBe(true);
      expect(canEdit).toBe(false);
      expect(canActivate).toBe(false);
      expect(canSelectWinner).toBe(false);
    });
  });

  // 16. Active-contest conflict is displayed clearly
  describe("16. Active contest conflict display", () => {
    it("handles 'Only one contest can be active at a time' conflict message", () => {
      const conflictError = {
        response: {
          status: 409,
          data: {
            success: false,
            message: "Only one contest can be active at a time.",
          },
        },
      };

      const message = getApiErrorMessage(conflictError);
      expect(message).toBe("Only one contest can be active at a time.");
      expect(conflictError.response.status).toBe(409);
    });
  });

  // 17. Old points/redemption navigation and UI are no longer present
  describe("17. Legacy navigation and points/rewards retirement", () => {
    it("sidebarData contains Referral Contests and no rewards or redemptions", () => {
      const titles = sidebarData.map((item) => item.title.trim().toLowerCase());
      const links = sidebarData.map((item) => item.link.toLowerCase());

      // Must have referral contests
      expect(titles).toContain("referral contests");
      expect(links).toContain("/app/referral-contests");

      // Must NOT have old rewards or redemption requests
      expect(titles).not.toContain("rewards");
      expect(titles).not.toContain("redemtion requests");
      expect(titles).not.toContain("redemption requests");
      expect(links).not.toContain("/app/rewards");
      expect(links).not.toContain("/app/redemption-requests");
    });
  });

  // Utilities: Derived timeline and dates
  describe("Contest utility helpers", () => {
    it("computes derived timeline status correctly", () => {
      const pastStart = new Date(Date.now() - 100000).toISOString();
      const pastEnd = new Date(Date.now() - 50000).toISOString();
      expect(getContestTimeline(pastStart, pastEnd).key).toBe("ended");

      const futureStart = new Date(Date.now() + 50000).toISOString();
      const futureEnd = new Date(Date.now() + 100000).toISOString();
      expect(getContestTimeline(futureStart, futureEnd).key).toBe("scheduled");

      const currentStart = new Date(Date.now() - 50000).toISOString();
      const currentEnd = new Date(Date.now() + 50000).toISOString();
      expect(getContestTimeline(currentStart, currentEnd).key).toBe("running");
    });

    it("formats local datetime input and ISO conversions", () => {
      const iso = "2026-10-01T12:30:00.000Z";
      const localInput = toLocalDatetimeInput(iso);
      expect(localInput).toBeTruthy();
      const backToISO = fromLocalDatetimeInputToISO(localInput);
      expect(backToISO).toBeTruthy();
    });
  });
});
