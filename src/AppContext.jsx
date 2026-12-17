import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

import { useAuth } from "./context/AuthContext";
import { useTheme } from "./context/ThemeContext";
import { cloneInitialData, loadData, saveData } from "./lib/storage";
import { calculateProgress, getStatus, normalizeData } from "./lib/SkillTracking.js";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const { syncLegacyTheme } = useTheme();
  const uid = user?.uid || null;

  // Keep ownerUid paired atomically with data so one user's data is never saved under another user's UID
  const [store, setStore] = useState(() => ({
    ownerUid: null,
    data: normalizeData(cloneInitialData()),
  }));

  // Load saved data whenever authenticated UID changes
  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!uid) {
      setStore({
        ownerUid: null,
        data: normalizeData(cloneInitialData()),
      });
      return;
    }

    const savedData = loadData(uid, user);
    setStore({
      ownerUid: uid,
      data: normalizeData(savedData),
    });
  }, [authLoading, uid, user]);

  // Save data automatically only when store belongs to the currently authenticated UID
  useEffect(() => {
    if (!authLoading && uid && store.ownerUid === uid) {
      saveData(store.data, uid);
    }
  }, [authLoading, store, uid]);

  // One-time safe migration of legacy profile.darkMode without overwriting user data or ThemeContext
  useEffect(() => {
    if (uid && store.ownerUid === uid && store.data.profile?.darkMode) {
      syncLegacyTheme(true);
    }
  }, [uid, store.ownerUid, store.data.profile?.darkMode, syncLegacyTheme]);

  const setData = useCallback(
    (updater) => {
      setStore((current) => {
        if (!uid || current.ownerUid !== uid) {
          return current;
        }

        const nextData = typeof updater === "function" ? updater(current.data) : updater;
        return {
          ownerUid: current.ownerUid,
          data: nextData,
        };
      });
    },
    [uid],
  );

  // Update general data
  const update = useCallback(
    (changes) => {
      setData((oldData) => ({
        ...oldData,
        ...changes,
      }));
    },
    [setData],
  );

  // Check / uncheck a task
  const toggleTask = useCallback(
    (skillId, taskId) => {
      setData((oldData) => {
        const skills = oldData.skills.map((skill) => {
          if (skill.id !== skillId) {
            return skill;
          }

          const tasks = skill.tasks.map((task) => {
            if (task.id !== taskId) {
              return task;
            }

            return {
              ...task,
              completed: !task.completed,
            };
          });

          const progress = calculateProgress(tasks);

          return {
            ...skill,
            tasks,
            progress,
            paused: false,
            status: getStatus(progress, false),
          };
        });

        return {
          ...oldData,
          skills,
        };
      });
    },
    [setData],
  );

  // Pause / resume skill
  const togglePause = useCallback(
    (skillId) => {
      setData((oldData) => {
        const skills = oldData.skills.map((skill) => {
          if (skill.id !== skillId) {
            return skill;
          }

          const paused = !skill.paused;

          return {
            ...skill,
            paused,
            status: getStatus(skill.progress, paused),
          };
        });

        return {
          ...oldData,
          skills,
        };
      });
    },
    [setData],
  );

  // Delete skill
  const deleteSkill = useCallback(
    (skillId) => {
      setData((oldData) => ({
        ...oldData,
        skills: oldData.skills.filter((skill) => skill.id !== skillId),
      }));
    },
    [setData],
  );

  const isUserDataReady = Boolean(!authLoading && uid && store.ownerUid === uid);

  const value = {
    data: store.data,
    setData,
    update,
    toggleTask,
    togglePause,
    deleteSkill,
    isUserDataReady,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  return useContext(AppContext);
}
