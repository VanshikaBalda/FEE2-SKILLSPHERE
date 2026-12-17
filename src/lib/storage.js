import { initialData } from "../data/data.js";

const KEY_PREFIX = "skillsphereData_";
const LEGACY_KEY = "skillsphereData";
const LEGACY_MIGRATED_KEY = "skillsphereData_legacy_migrated_uid";

const REFLECTIONS_KEY_PREFIX = "skillsphere_reflections_";
const LEGACY_REFLECTIONS_KEY = "skillsphere_reflections";
const LEGACY_REFLECTIONS_MIGRATED_KEY = "skillsphere_reflections_legacy_migrated_uid";

export function cloneInitialData() {
  return JSON.parse(JSON.stringify(initialData));
}

export function getStorageKey(uid) {
  if (!uid) return null;
  return `${KEY_PREFIX}${uid}`;
}

export function getReflectionsStorageKey(uid) {
  if (!uid) return null;
  return `${REFLECTIONS_KEY_PREFIX}${uid}`;
}

function mergeGoogleProfile(data, user) {
  const base = data && typeof data === "object" ? data : cloneInitialData();
  const baseProfile = base.profile && typeof base.profile === "object" ? base.profile : {};

  if (!user) {
    return base;
  }

  const shouldReplaceDefaultName =
    !baseProfile.name || baseProfile.name === initialData.profile.name;
  const shouldReplaceDefaultEmail =
    !baseProfile.email || baseProfile.email === initialData.profile.email;

  return {
    ...base,
    profile: {
      ...initialData.profile,
      ...baseProfile,
      name: shouldReplaceDefaultName
        ? user.displayName || baseProfile.name || "Learner"
        : baseProfile.name,
      email: shouldReplaceDefaultEmail ? user.email || baseProfile.email || "" : baseProfile.email,
      photoURL: user.photoURL || baseProfile.photoURL || "",
    },
  };
}

export function saveData(data, uid) {
  const key = getStorageKey(uid);
  if (!key) return;

  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error("Failed to save user SkillSphere data:", error);
  }
}

export function loadData(uid, user = null) {
  if (!uid) {
    return cloneInitialData();
  }

  const key = getStorageKey(uid);

  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      return mergeGoogleProfile(parsed, user);
    }

    // One-time safe migration of pre-auth global data to the very first account only
    const legacyRaw = localStorage.getItem(LEGACY_KEY);
    const alreadyMigrated = localStorage.getItem(LEGACY_MIGRATED_KEY);

    if (legacyRaw && !alreadyMigrated) {
      const parsedLegacy = JSON.parse(legacyRaw);
      const migratedData = mergeGoogleProfile(parsedLegacy, user);
      localStorage.setItem(key, JSON.stringify(migratedData));
      localStorage.setItem(LEGACY_MIGRATED_KEY, uid);
      return migratedData;
    }
  } catch (error) {
    console.error("Failed to load user SkillSphere data:", error);
  }

  return mergeGoogleProfile(cloneInitialData(), user);
}

export function clearData(uid) {
  const key = getStorageKey(uid);
  if (!key) return;
  localStorage.removeItem(key);
}

export function loadReflections(uid, fallbackReflections = []) {
  if (!uid) {
    return JSON.parse(JSON.stringify(fallbackReflections));
  }

  const key = getReflectionsStorageKey(uid);

  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }

    const legacyRaw = localStorage.getItem(LEGACY_REFLECTIONS_KEY);
    const alreadyMigrated = localStorage.getItem(LEGACY_REFLECTIONS_MIGRATED_KEY);

    if (legacyRaw && !alreadyMigrated) {
      const parsedLegacy = JSON.parse(legacyRaw);
      if (Array.isArray(parsedLegacy)) {
        localStorage.setItem(key, JSON.stringify(parsedLegacy));
        localStorage.setItem(LEGACY_REFLECTIONS_MIGRATED_KEY, uid);
        return parsedLegacy;
      }
    }
  } catch (error) {
    console.error("Failed to load user reflections:", error);
  }

  return JSON.parse(JSON.stringify(fallbackReflections));
}

export function saveReflections(reflections, uid) {
  const key = getReflectionsStorageKey(uid);
  if (!key) return;

  try {
    localStorage.setItem(key, JSON.stringify(reflections));
  } catch (error) {
    console.error("Failed to save user reflections:", error);
  }
}

export { KEY_PREFIX as STORAGE_KEY_PREFIX, LEGACY_KEY as STORAGE_KEY };
