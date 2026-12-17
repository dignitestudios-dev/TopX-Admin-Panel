import { describe, it, expect, vi, beforeEach } from "vitest";
import axios from "../src/axios";
import {
  CHILD_SAFETY_CATEGORIES,
  buildChildSafetyReportQueryParams,
  getChildSafetyReports,
  getChildSafetyReport,
  updateChildSafetyReportStatus,
} from "../src/services/adminChildSafetyReportService";
import { sidebarData } from "../src/static/Sidebar";

vi.mock("../src/axios", () => ({
  default: {
    get: vi.fn(),
    patch: vi.fn(),
  },
}));

describe("Child Safety Reports Service & Navigation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("buildChildSafetyReportQueryParams", () => {
    it("defaults to page=1 and limit=20 and omits optional filters when unset", () => {
      const params = buildChildSafetyReportQueryParams();
      expect(params.toString()).toBe("page=1&limit=20");
    });

    it("omits status, category, and search when set to 'all' or whitespace", () => {
      const params = buildChildSafetyReportQueryParams({
        page: 2,
        limit: 20,
        status: "all",
        category: "all",
        search: "   ",
      });
      expect(params.toString()).toBe("page=2&limit=20");
    });

    it("serializes all optional filters when provided", () => {
      const params = buildChildSafetyReportQueryParams({
        status: "pending",
        category: "bullying",
        page: 1,
        limit: 20,
        search: "messages",
      });
      expect(params.get("status")).toBe("pending");
      expect(params.get("category")).toBe("bullying");
      expect(params.get("page")).toBe("1");
      expect(params.get("limit")).toBe("20");
      expect(params.get("search")).toBe("messages");
    });

    it("clamps page >= 1 and limit between 1 and 100", () => {
      const params = buildChildSafetyReportQueryParams({
        page: -3,
        limit: 500,
      });
      expect(params.get("page")).toBe("1");
      expect(params.get("limit")).toBe("100");
    });
  });

  describe("getChildSafetyReports", () => {
    it("requests /admin/child-safety-reports with query parameters", async () => {
      const mockResponse = { success: true, data: [], pagination: { totalItems: 0 } };
      axios.get.mockResolvedValueOnce({ data: mockResponse });

      const result = await getChildSafetyReports({
        status: "pending",
        category: "bullying",
        page: 1,
        limit: 20,
        search: "messages",
      });

      expect(axios.get).toHaveBeenCalledWith(
        "/admin/child-safety-reports?page=1&limit=20&status=pending&category=bullying&search=messages"
      );
      expect(result).toEqual(mockResponse);
    });
  });

  describe("getChildSafetyReport", () => {
    it("throws when reportId is missing", async () => {
      await expect(getChildSafetyReport("")).rejects.toThrow("reportId is required");
    });

    it("requests /admin/child-safety-reports/:reportId", async () => {
      const mockDetail = { success: true, data: { _id: "rep-123", status: "pending" } };
      axios.get.mockResolvedValueOnce({ data: mockDetail });

      const result = await getChildSafetyReport("rep-123");
      expect(axios.get).toHaveBeenCalledWith("/admin/child-safety-reports/rep-123");
      expect(result).toEqual(mockDetail);
    });
  });

  describe("updateChildSafetyReportStatus", () => {
    it("throws when reportId is missing or status is invalid", async () => {
      await expect(
        updateChildSafetyReportStatus("", { status: "resolved" })
      ).rejects.toThrow("reportId is required");

      await expect(
        updateChildSafetyReportStatus("rep-123", { status: "pending" })
      ).rejects.toThrow("status must be 'resolved' or 'rejected'");
    });

    it("sends PATCH /admin/child-safety-reports/:reportId/status for resolved", async () => {
      const mockRes = { success: true, data: { _id: "rep-123", status: "resolved" } };
      axios.patch.mockResolvedValueOnce({ data: mockRes });

      const result = await updateChildSafetyReportStatus("rep-123", {
        status: "resolved",
        resolutionNote: "  Reviewed and actioned.  ",
      });

      expect(axios.patch).toHaveBeenCalledWith(
        "/admin/child-safety-reports/rep-123/status",
        {
          status: "resolved",
          resolutionNote: "Reviewed and actioned.",
        }
      );
      expect(result).toEqual(mockRes);
    });

    it("sends PATCH /admin/child-safety-reports/:reportId/status for rejected without empty note", async () => {
      const mockRes = { success: true, data: { _id: "rep-123", status: "rejected" } };
      axios.patch.mockResolvedValueOnce({ data: mockRes });

      const result = await updateChildSafetyReportStatus("rep-123", {
        status: "rejected",
        resolutionNote: "   ",
      });

      expect(axios.patch).toHaveBeenCalledWith(
        "/admin/child-safety-reports/rep-123/status",
        {
          status: "rejected",
        }
      );
      expect(result).toEqual(mockRes);
    });
  });

  describe("Sidebar registration & categories", () => {
    it("includes Child Safety Reports navigation link", () => {
      const entry = sidebarData.find(
        (item) => item.link === "/app/child-safety-reports"
      );
      expect(entry).toBeDefined();
      expect(entry.title).toBe("Child Safety Reports");
    });

    it("exposes the exact backend-supported category enum values", () => {
      expect(CHILD_SAFETY_CATEGORIES).toEqual([
        "bullying",
        "sexual_content",
        "grooming_or_exploitation",
        "inappropriate_contact",
        "self_harm_or_safety_risk",
        "other",
      ]);
    });
  });
});
