import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TimeoutSchedulerService } from "./timeout-scheduler.service.js";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("TimeoutSchedulerService", () => {
  it("fires the callback after the configured delay", () => {
    const scheduler = new TimeoutSchedulerService();
    const callback = vi.fn();

    scheduler.schedule("R78Z", 1000, callback);
    vi.advanceTimersByTime(999);
    expect(callback).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(callback).toHaveBeenCalledOnce();
  });

  it("cancel prevents a pending callback from firing", () => {
    const scheduler = new TimeoutSchedulerService();
    const callback = vi.fn();

    scheduler.schedule("R78Z", 1000, callback);
    scheduler.cancel("R78Z");
    vi.advanceTimersByTime(2000);

    expect(callback).not.toHaveBeenCalled();
  });

  it("scheduling again for the same session replaces the previous callback", () => {
    const scheduler = new TimeoutSchedulerService();
    const firstCallback = vi.fn();
    const secondCallback = vi.fn();

    scheduler.schedule("R78Z", 1000, firstCallback);
    scheduler.schedule("R78Z", 1000, secondCallback);
    vi.advanceTimersByTime(1000);

    expect(firstCallback).not.toHaveBeenCalled();
    expect(secondCallback).toHaveBeenCalledOnce();
  });

  it("keeps each session's timer independent", () => {
    const scheduler = new TimeoutSchedulerService();
    const callbackA = vi.fn();
    const callbackB = vi.fn();

    scheduler.schedule("AAAA", 1000, callbackA);
    scheduler.schedule("BBBB", 1000, callbackB);
    scheduler.cancel("AAAA");
    vi.advanceTimersByTime(1000);

    expect(callbackA).not.toHaveBeenCalled();
    expect(callbackB).toHaveBeenCalledOnce();
  });

  it("hasPending reflects whether a session has a scheduled callback", () => {
    const scheduler = new TimeoutSchedulerService();

    expect(scheduler.hasPending("R78Z")).toBe(false);

    scheduler.schedule("R78Z", 1000, () => {});
    expect(scheduler.hasPending("R78Z")).toBe(true);

    vi.advanceTimersByTime(1000);
    expect(scheduler.hasPending("R78Z")).toBe(false);
  });

  it("cancelling a session with no pending timer is a safe no-op", () => {
    const scheduler = new TimeoutSchedulerService();

    expect(() => scheduler.cancel("GHOST")).not.toThrow();
  });
});
