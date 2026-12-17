import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { AppProvider, useApp } from "../AppContext.jsx";

jest.mock("../context/AuthContext.jsx", () => {
  const user = { uid: "integration-user", displayName: "Test Learner", email: "test@example.com" };
  return { useAuth: () => ({ user, loading: false }) };
});

jest.mock("../context/ThemeContext.jsx", () => ({
  useTheme: () => ({ syncLegacyTheme: jest.fn() })
}));

function ContextProbe() {
  const { data, toggleTask, togglePause, deleteSkill, isUserDataReady } = useApp();
  const skill = data.skills[0];

  if (!skill) return <p>No skills available</p>;

  return (
    <section>
      <p>Workspace ready: {String(isUserDataReady)}</p>
      <p>Skill: {skill.name}</p>
      <p>Progress: {skill.progress}%</p>
      <p>Status: {skill.status}</p>
      <button onClick={() => toggleTask(skill.id, skill.tasks[0].id)}>Complete first task</button>
      <button onClick={() => togglePause(skill.id)}>Pause skill</button>
      <button onClick={() => deleteSkill(skill.id)}>Delete skill</button>
    </section>
  );
}

describe("AppContext integration tests", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("skillsphereData_integration-user", JSON.stringify({
      profile: { name: "Test Learner" },
      skills: [{
        id: "react",
        name: "React",
        progress: 0,
        paused: false,
        tasks: [
          { id: "task-1", title: "Learn JSX", completed: false },
          { id: "task-2", title: "Learn props", completed: false }
        ]
      }]
    }));
  });

  test("loads a user's skill and recalculates progress after completing a task", async () => {
    render(<AppProvider><ContextProbe /></AppProvider>);
    await waitFor(() => expect(screen.getByText("Workspace ready: true")).toBeInTheDocument());
    expect(screen.getByText("Progress: 0%")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /complete first task/i }));

    expect(await screen.findByText("Progress: 50%")).toBeInTheDocument();
    expect(screen.getByText("Status: Learning")).toBeInTheDocument();
  });

  test("pause and delete actions update the shared app state", async () => {
    render(<AppProvider><ContextProbe /></AppProvider>);
    await waitFor(() => expect(screen.getByText("Workspace ready: true")).toBeInTheDocument());

    fireEvent.click(screen.getByRole("button", { name: /pause skill/i }));
    expect(screen.getByText("Status: Paused")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /delete skill/i }));
    expect(screen.getByText("No skills available")).toBeInTheDocument();
  });
});
