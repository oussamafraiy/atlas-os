import { describe, it, expect, vi } from "vitest";
import { serviceMutation } from "@/lib/services/mutation-bridge";

describe("serviceMutation", () => {
  it("calls setLoading(true) and setError(null) before execution", async () => {
    const setLoading = vi.fn();
    const setError = vi.fn();
    const mutationFn = vi.fn().mockResolvedValue({ success: true, data: "result", error: null });

    await serviceMutation(mutationFn, { setLoading, setError });

    expect(setLoading).toHaveBeenCalledWith(true);
    expect(setError).toHaveBeenCalledWith(null);
    expect(setLoading).toHaveBeenCalledBefore(setError);
  });

  describe("on success", () => {
    it("calls onSuccess with data", async () => {
      const onSuccess = vi.fn();
      const mutationFn = vi.fn().mockResolvedValue({ success: true, data: { id: 1 }, error: null });

      await serviceMutation(mutationFn, { onSuccess });

      expect(onSuccess).toHaveBeenCalledWith({ id: 1 });
    });

    it("calls setLoading(false) after completion", async () => {
      const setLoading = vi.fn();
      const mutationFn = vi.fn().mockResolvedValue({ success: true, data: "ok", error: null });

      await serviceMutation(mutationFn, { setLoading });

      expect(setLoading).toHaveBeenCalledWith(false);
    });

    it("does not call onError on success", async () => {
      const onError = vi.fn();
      const mutationFn = vi.fn().mockResolvedValue({ success: true, data: "ok", error: null });

      await serviceMutation(mutationFn, { onError });

      expect(onError).not.toHaveBeenCalled();
    });

    it("resets setError to null on success", async () => {
      const setError = vi.fn();
      const mutationFn = vi.fn().mockResolvedValue({ success: true, data: "ok", error: null });

      await serviceMutation(mutationFn, { setError });

      expect(setError).toHaveBeenCalledWith(null);
      expect(setError).toHaveBeenCalledTimes(1);
    });
  });

  describe("on service failure", () => {
    it("calls onError with error message", async () => {
      const onError = vi.fn();
      const mutationFn = vi.fn().mockResolvedValue({ success: false, data: null, error: "Service error" });

      await serviceMutation(mutationFn, { onError });

      expect(onError).toHaveBeenCalledWith("Service error");
    });

    it("calls setError with error message when onError provided", async () => {
      const setError = vi.fn();
      const onError = vi.fn();
      const mutationFn = vi.fn().mockResolvedValue({ success: false, data: null, error: "Service error" });

      await serviceMutation(mutationFn, { setError, onError });

      expect(setError).toHaveBeenNthCalledWith(1, null);
      expect(setError).toHaveBeenNthCalledWith(2, "Service error");
    });

    it("calls setLoading(false) after failure", async () => {
      const setLoading = vi.fn();
      const mutationFn = vi.fn().mockResolvedValue({ success: false, data: null, error: "error" });

      await serviceMutation(mutationFn, { setLoading });

      expect(setLoading).toHaveBeenCalledWith(false);
    });

    it("uses fallback message when error is null", async () => {
      const onError = vi.fn();
      const mutationFn = vi.fn().mockResolvedValue({ success: false, data: null, error: null });

      await serviceMutation(mutationFn, { onError });

      expect(onError).toHaveBeenCalledWith("Operation failed");
    });

    it("does not call onSuccess on failure", async () => {
      const onSuccess = vi.fn();
      const mutationFn = vi.fn().mockResolvedValue({ success: false, data: null, error: "err" });

      await serviceMutation(mutationFn, { onSuccess });

      expect(onSuccess).not.toHaveBeenCalled();
    });
  });

  describe("on exception", () => {
    it("catches thrown error and calls setError", async () => {
      const setError = vi.fn();
      const mutationFn = vi.fn().mockRejectedValue(new Error("Network error"));

      await serviceMutation(mutationFn, { setError });

      expect(setError).toHaveBeenCalledWith("Network error");
    });

    it("catches thrown error and calls onError", async () => {
      const onError = vi.fn();
      const mutationFn = vi.fn().mockRejectedValue(new Error("Network error"));

      await serviceMutation(mutationFn, { onError });

      expect(onError).toHaveBeenCalledWith("Network error");
    });

    it("calls setLoading(false) after exception", async () => {
      const setLoading = vi.fn();
      const mutationFn = vi.fn().mockRejectedValue(new Error("err"));

      await serviceMutation(mutationFn, { setLoading });

      expect(setLoading).toHaveBeenCalledWith(false);
    });

    it("returns failure result on exception", async () => {
      const mutationFn = vi.fn().mockRejectedValue(new Error("Boom"));

      const result = await serviceMutation(mutationFn);

      expect(result.success).toBe(false);
      expect(result.data).toBeNull();
      expect(result.error).toBe("Boom");
    });

    it("handles non-Error thrown values", async () => {
      const mutationFn = vi.fn().mockRejectedValue("string error");

      const result = await serviceMutation(mutationFn);

      expect(result.error).toBe("An unexpected error occurred");
    });

    it("handles null thrown value", async () => {
      const mutationFn = vi.fn().mockRejectedValue(null);

      const result = await serviceMutation(mutationFn);

      expect(result.error).toBe("An unexpected error occurred");
    });
  });

  describe("returns the service result", () => {
    it("returns success result on success", async () => {
      const mutationFn = vi.fn().mockResolvedValue({ success: true, data: "data", error: null });

      const result = await serviceMutation(mutationFn);

      expect(result).toEqual({ success: true, data: "data", error: null });
    });

    it("returns failure result on service failure", async () => {
      const mutationFn = vi.fn().mockResolvedValue({ success: false, data: null, error: "fail" });

      const result = await serviceMutation(mutationFn);

      expect(result).toEqual({ success: false, data: null, error: "fail" });
    });
  });

  describe("no optional callbacks provided", () => {
    it("works without any callbacks", async () => {
      const mutationFn = vi.fn().mockResolvedValue({ success: true, data: "ok", error: null });

      await expect(serviceMutation(mutationFn)).resolves.toEqual({
        success: true,
        data: "ok",
        error: null,
      });
    });

    it("works without any callbacks on failure", async () => {
      const mutationFn = vi.fn().mockResolvedValue({ success: false, data: null, error: "fail" });

      await expect(serviceMutation(mutationFn)).resolves.toEqual({
        success: false,
        data: null,
        error: "fail",
      });
    });

    it("handles exception without callbacks", async () => {
      const mutationFn = vi.fn().mockRejectedValue(new Error("crash"));

      const result = await serviceMutation(mutationFn);
      expect(result.success).toBe(false);
      expect(result.error).toBe("crash");
    });
  });

  describe("call order", () => {
    it("calls callbacks in correct order on success", async () => {
      const calls: string[] = [];
      const setLoading = vi.fn((val: boolean) => calls.push(`loading:${val}`));
      const setError = vi.fn(() => calls.push("setError"));
      const onSuccess = vi.fn(() => calls.push("onSuccess"));
      const mutationFn = vi.fn().mockResolvedValue({ success: true, data: "ok", error: null });

      await serviceMutation(mutationFn, { setLoading, setError, onSuccess });

      expect(calls).toEqual(["loading:true", "setError", "onSuccess", "loading:false"]);
    });

    it("calls callbacks in correct order on failure", async () => {
      const calls: string[] = [];
      const setLoading = vi.fn((val: boolean) => calls.push(`loading:${val}`));
      const setError = vi.fn(() => calls.push("setError"));
      const onError = vi.fn(() => calls.push("onError"));
      const mutationFn = vi.fn().mockResolvedValue({ success: false, data: null, error: "err" });

      await serviceMutation(mutationFn, { setLoading, setError, onError });

      expect(calls).toEqual(["loading:true", "setError", "onError", "setError", "loading:false"]);
    });

    it("calls callbacks in correct order on exception", async () => {
      const calls: string[] = [];
      const setLoading = vi.fn((val: boolean) => calls.push(`loading:${val}`));
      const setError = vi.fn(() => calls.push("setError"));
      const onError = vi.fn(() => calls.push("onError"));
      const mutationFn = vi.fn().mockRejectedValue(new Error("crash"));

      await serviceMutation(mutationFn, { setLoading, setError, onError });

      expect(calls).toEqual(["loading:true", "setError", "setError", "onError", "loading:false"]);
    });
  });
});
