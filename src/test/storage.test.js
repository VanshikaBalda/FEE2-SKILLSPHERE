import {
  saveData, loadData, clearData, getStorageKey, cloneInitialData
} from "../lib/storage.js";

describe("user storage unit tests", () => {
  beforeEach(() => localStorage.clear());

  test("creates a separate storage key for each user", () => {
    expect(getStorageKey("user-1")).toBe("skillsphereData_user-1");
    expect(getStorageKey(null)).toBeNull();
  });

  test("saves and loads data for the same user", () => {
    saveData({ profile: { name: "Test Learner" }, skills: [] }, "user-1");
    expect(loadData("user-1").profile.name).toBe("Test Learner");
  });

  test("does not expose one user's saved data to another user", () => {
    saveData({ profile: { name: "User One" }, skills: [] }, "user-1");
    expect(loadData("user-2").profile.name).not.toBe("User One");
  });

  test("clears only the selected user's data", () => {
    saveData({ profile: {}, skills: [] }, "user-1");
    saveData({ profile: {}, skills: [] }, "user-2");
    clearData("user-1");
    expect(localStorage.getItem("skillsphereData_user-1")).toBeNull();
    expect(localStorage.getItem("skillsphereData_user-2")).not.toBeNull();
  });

  test("returns a separate clone of initial data", () => {
    const first = cloneInitialData();
    const second = cloneInitialData();
    expect(first).toEqual(second);
    expect(first).not.toBe(second);
  });
});
