import {
  createTasks, calculateProgress, getStatus, normalizeSkill, normalizeData
} from "../lib/SkillTracking.js";

describe("SkillTracking utility unit tests", () => {
  test("creates 20 tasks with the skill name in each title", () => {
    const tasks = createTasks("React");
    expect(tasks).toHaveLength(20);
    expect(tasks[0].title).toMatch(/^React:/);
    expect(tasks.every((task) => task.completed === false)).toBe(true);
  });

  test("marks the requested number of tasks completed", () => {
    const tasks = createTasks("Java", 3);
    expect(tasks.filter((task) => task.completed)).toHaveLength(3);
  });

  test("calculates progress as a rounded percentage", () => {
    expect(calculateProgress([
      { completed: true }, { completed: true }, { completed: false }
    ])).toBe(67);
  });

  test("returns zero when the task list is empty", () => {
    expect(calculateProgress([])).toBe(0);
  });

  test.each([
    [100, false, "Completed"],
    [0, true, "Paused"],
    [0, false, "Not Started"],
    [45, false, "Learning"]
  ])("returns correct status for progress %s and paused=%s", (progress, paused, expected) => {
    expect(getStatus(progress, paused)).toBe(expected);
  });

  test("normalizes an older skill and creates its learning tasks", () => {
    const skill = normalizeSkill({ id: "java", name: "Java", progress: 50 });
    expect(skill.tasks).toHaveLength(20);
    expect(skill.progress).toBe(50);
    expect(skill.status).toBe("Learning");
  });

  test("normalizes all skills in saved app data", () => {
    const data = normalizeData({
      profile: {},
      skills: [{ id: "sql", name: "SQL", progress: 0 }]
    });
    expect(data.skills).toHaveLength(1);
    expect(data.skills[0].status).toBe("Not Started");
  });
});
