import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import SkillCard from "../components/SkillCard.jsx";

const sampleSkill = {
  id: "react-1",
  name: "React",
  status: "Learning",
  category: "Development",
  difficulty: "Beginner",
  progress: 50,
  paused: false,
  description: "Learn React fundamentals",
  tasks: [
    { id: "task-1", title: "React: Learn JSX", completed: false },
    { id: "task-2", title: "React: Learn props", completed: true }
  ]
};

const makeCallbacks = () => ({
  onEdit: jest.fn(),
  onDelete: jest.fn(),
  onToggleTask: jest.fn(),
  onTogglePause: jest.fn()
});

describe("SkillCard UI tests", () => {
  test("displays the skill name, status and progress", () => {
    render(<SkillCard skill={sampleSkill} {...makeCallbacks()} />);
    expect(screen.getByRole("heading", { name: "React" })).toBeInTheDocument();
    expect(screen.getByText("Learning")).toBeInTheDocument();
    expect(screen.getByText("50%")).toBeInTheDocument();
  });

  test("shows the full task list when View Tasks is clicked", () => {
    const tasks = Array.from({ length: 6 }, (_, index) => ({
      id: `task-${index + 1}`,
      title: `React: Task ${index + 1}`,
      completed: false
    }));

    render(<SkillCard skill={{ ...sampleSkill, tasks }} {...makeCallbacks()} />);
    expect(screen.getAllByRole("checkbox")).toHaveLength(5);
    expect(screen.queryByRole("checkbox", { name: "React: Task 6" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /view tasks/i }));
    expect(screen.getAllByRole("checkbox")).toHaveLength(6);
    expect(screen.getByRole("checkbox", { name: "React: Task 6" })).toBeInTheDocument();
  });

  test("calls the task callback with skill id and task id", () => {
    const callbacks = makeCallbacks();
    render(<SkillCard skill={sampleSkill} {...callbacks} />);
    fireEvent.click(screen.getByRole("button", { name: /view tasks/i }));
    fireEvent.click(screen.getByLabelText("React: Learn JSX"));
    expect(callbacks.onToggleTask).toHaveBeenCalledWith("react-1", "task-1");
  });

  test("calls edit and delete callbacks with the selected skill", () => {
    const callbacks = makeCallbacks();
    render(<SkillCard skill={sampleSkill} {...callbacks} />);
    fireEvent.click(screen.getByTitle("Edit"));
    fireEvent.click(screen.getByTitle("Delete"));
    expect(callbacks.onEdit).toHaveBeenCalledWith(sampleSkill);
    expect(callbacks.onDelete).toHaveBeenCalledWith("react-1");
  });

  test("shows Resume for a paused skill", () => {
    render(<SkillCard skill={{ ...sampleSkill, paused: true }} {...makeCallbacks()} />);
    expect(screen.getByRole("button", { name: /resume/i })).toBeInTheDocument();
  });
});
