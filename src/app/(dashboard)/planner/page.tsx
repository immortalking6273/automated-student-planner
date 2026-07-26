"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Calendar as CalendarIcon,
  Plus,
  Clock,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  CheckSquare,
  ListTodo,
  Columns,
  List as ListIcon,
  CalendarDays,
  Sparkles,
  ArrowRight,
  X,
  AlertCircle,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface TaskItem {
  id: string;
  title: string;
  courseName?: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  status: "TODO" | "IN_PROGRESS" | "COMPLETED";
  dueDate?: string;
}

export default function PlannerPage() {
  const [tasks, setTasks] = useState<TaskItem[]>([
    {
      id: "t1",
      title: "Complete Operating Systems Virtual Memory Lab",
      courseName: "CS101 - Operating Systems",
      priority: "HIGH",
      status: "IN_PROGRESS",
      dueDate: "Tomorrow",
    },
    {
      id: "t2",
      title: "Read Data Structures Red-Black Trees chapter",
      courseName: "CS102 - Data Structures",
      priority: "MEDIUM",
      status: "TODO",
      dueDate: "Jul 29",
    },
    {
      id: "t3",
      title: "Solve Linear Algebra Problem Set 4",
      courseName: "MATH201 - Linear Algebra",
      priority: "URGENT",
      status: "TODO",
      dueDate: "Jul 28",
    },
    {
      id: "t4",
      title: "Review Page Fault Interrupt handling",
      courseName: "CS101 - Operating Systems",
      priority: "LOW",
      status: "COMPLETED",
      dueDate: "Yesterday",
    },
  ]);

  const [viewMode, setViewMode] = useState<"kanban" | "list" | "timeline">("kanban");

  // Pomodoro Timer State
  const [pomodoroMins, setPomodoroMins] = useState(25);
  const [pomodoroSecs, setPomodoroSecs] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [sessionCount, setSessionCount] = useState(2);

  // New Task Modal State
  const [showNewTaskModal, setShowNewTaskModal] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskCourse, setNewTaskCourse] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState<"LOW" | "MEDIUM" | "HIGH" | "URGENT">("MEDIUM");

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning) {
      interval = setInterval(() => {
        if (pomodoroSecs > 0) {
          setPomodoroSecs((prev) => prev - 1);
        } else if (pomodoroMins > 0) {
          setPomodoroMins((prev) => prev - 1);
          setPomodoroSecs(59);
        } else {
          setIsTimerRunning(false);
          setSessionCount((prev) => prev + 1);
          alert("🎉 Pomodoro Session Completed! Take a 5-minute break.");
          setPomodoroMins(25);
          setPomodoroSecs(0);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, pomodoroMins, pomodoroSecs]);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const task: TaskItem = {
      id: `t-${Date.now()}`,
      title: newTaskTitle,
      courseName: newTaskCourse || "General",
      priority: newTaskPriority,
      status: "TODO",
      dueDate: "This week",
    };

    setTasks([task, ...tasks]);
    setNewTaskTitle("");
    setNewTaskCourse("");
    setShowNewTaskModal(false);
  };

  const moveTaskStatus = (id: string, newStatus: "TODO" | "IN_PROGRESS" | "COMPLETED") => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, status: newStatus } : t)));
  };

  const completedCount = tasks.filter((t) => t.status === "COMPLETED").length;
  const progressPercent = Math.round((completedCount / (tasks.length || 1)) * 100);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-24 md:pb-8">
      {/* 1. Header with Controls & View Toggles */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2 font-display">
            <CalendarIcon className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            Todoist-Style Study Planner
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Organize course assignments, deadlines, Kanban boards, and Pomodoro focus sessions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* View Toggles */}
          <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-xs font-semibold">
            <button
              onClick={() => setViewMode("kanban")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors",
                viewMode === "kanban"
                  ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
              )}
            >
              <Columns className="w-3.5 h-3.5" />
              <span>Board</span>
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors",
                viewMode === "list"
                  ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
              )}
            >
              <ListIcon className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
            <button
              onClick={() => setViewMode("timeline")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors",
                viewMode === "timeline"
                  ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
              )}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Timeline</span>
            </button>
          </div>

          <Button
            size="md"
            className="gap-2 bg-emerald-600 hover:bg-emerald-500 text-white border-0 shadow-lg shadow-emerald-600/30"
            onClick={() => setShowNewTaskModal(true)}
          >
            <Plus className="w-4 h-4" />
            Add Task
          </Button>
        </div>
      </motion.div>

      {/* 2. Top Widgets: Pomodoro & Workload Target */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Pomodoro Timer Widget */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <Card variant="glass" className="border-indigo-200 dark:border-indigo-500/30 rounded-3xl h-full shadow-xs">
            <CardContent className="p-5 flex flex-col justify-between h-full space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 dark:text-indigo-300 uppercase tracking-wider font-display">
                  <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Pomodoro Focus Timer</span>
                </div>
                <Badge variant="violet" className="text-[10px]">
                  Session #{sessionCount + 1}
                </Badge>
              </div>

              <div className="text-center my-2">
                <div className="text-4xl font-extrabold font-mono text-slate-900 dark:text-slate-100 tracking-wider">
                  {String(pomodoroMins).padStart(2, "0")}:{String(pomodoroSecs).padStart(2, "0")}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">25-min Focus • 5-min Break</p>
              </div>

              <div className="flex items-center justify-center gap-3">
                <Button
                  size="sm"
                  className={cn(
                    "gap-1.5 border-0 text-white shadow-md",
                    isTimerRunning ? "bg-amber-500 hover:bg-amber-600" : "bg-indigo-600 hover:bg-indigo-500"
                  )}
                  onClick={() => setIsTimerRunning(!isTimerRunning)}
                >
                  {isTimerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {isTimerRunning ? "Pause Focus" : "Start Focus"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsTimerRunning(false);
                    setPomodoroMins(25);
                    setPomodoroSecs(0);
                  }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Workload Completion Target */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="md:col-span-2">
          <Card variant="default" className="rounded-3xl h-full shadow-xs">
            <CardContent className="p-5 flex flex-col justify-between h-full space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-slate-100 font-display">
                  <CheckSquare className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <span>Workload Completion Progress</span>
                </div>
                <Badge variant="emerald" className="text-[10px]">
                  {progressPercent}% Completed
                </Badge>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400 font-semibold">
                  <span>Target: {completedCount} of {tasks.length} tasks completed today</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">{progressPercent}%</span>
                </div>
                <Progress value={progressPercent} indicatorClassName="bg-gradient-to-r from-emerald-500 to-indigo-500" />
              </div>

              <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400 font-medium">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> {tasks.filter(t => t.status === "TODO").length} To-Do</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> {tasks.filter(t => t.status === "IN_PROGRESS").length} In Progress</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> {completedCount} Completed</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* 3. Main Views: Board vs List vs Timeline */}
      {viewMode === "kanban" ? (
        /* Kanban Board View */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* TO-DO Column */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 space-y-3 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-2 font-display">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> To-Do ({tasks.filter((t) => t.status === "TODO").length})
              </span>
            </div>

            <div className="space-y-3">
              {tasks
                .filter((t) => t.status === "TODO")
                .map((task) => (
                  <motion.div key={task.id} whileHover={{ y: -2 }}>
                    <Card variant="default" className="p-4 space-y-3 hover:border-amber-400 rounded-2xl shadow-xs">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">{task.title}</h4>
                        <Badge variant={task.priority === "URGENT" || task.priority === "HIGH" ? "rose" : "amber"} className="text-[10px] shrink-0">
                          {task.priority}
                        </Badge>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between font-medium">
                        <span>{task.courseName}</span>
                        <span>📅 {task.dueDate}</span>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full text-xs mt-2"
                        onClick={() => moveTaskStatus(task.id, "IN_PROGRESS")}
                      >
                        Start Task →
                      </Button>
                    </Card>
                  </motion.div>
                ))}
            </div>
          </div>

          {/* IN PROGRESS Column */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 space-y-3 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-2 font-display">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> In Progress ({tasks.filter((t) => t.status === "IN_PROGRESS").length})
              </span>
            </div>

            <div className="space-y-3">
              {tasks
                .filter((t) => t.status === "IN_PROGRESS")
                .map((task) => (
                  <motion.div key={task.id} whileHover={{ y: -2 }}>
                    <Card variant="default" className="p-4 space-y-3 border-indigo-300 dark:border-indigo-500/40 rounded-2xl shadow-xs">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">{task.title}</h4>
                        <Badge variant="default" className="text-[10px] shrink-0">
                          {task.priority}
                        </Badge>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between font-medium">
                        <span>{task.courseName}</span>
                        <span>📅 {task.dueDate}</span>
                      </div>
                      <Button
                        size="sm"
                        className="w-full text-xs mt-2 bg-emerald-600 hover:bg-emerald-500 text-white border-0"
                        onClick={() => moveTaskStatus(task.id, "COMPLETED")}
                      >
                        Mark Complete ✓
                      </Button>
                    </Card>
                  </motion.div>
                ))}
            </div>
          </div>

          {/* COMPLETED Column */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 space-y-3 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-2 font-display">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Completed ({tasks.filter((t) => t.status === "COMPLETED").length})
              </span>
            </div>

            <div className="space-y-3">
              {tasks
                .filter((t) => t.status === "COMPLETED")
                .map((task) => (
                  <Card key={task.id} variant="default" className="p-4 space-y-2 opacity-75 rounded-2xl">
                    <div className="flex items-start justify-between">
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400 line-through">{task.title}</span>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    </div>
                    <p className="text-[11px] text-slate-400">{task.courseName}</p>
                  </Card>
                ))}
            </div>
          </div>
        </div>
      ) : viewMode === "list" ? (
        /* List View */
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden shadow-xs">
          {tasks.map((task) => (
            <div key={task.id} className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => moveTaskStatus(task.id, task.status === "COMPLETED" ? "TODO" : "COMPLETED")}
                  className={cn(
                    "w-5 h-5 rounded-full border flex items-center justify-center transition-colors",
                    task.status === "COMPLETED"
                      ? "bg-emerald-500 border-emerald-500 text-white"
                      : "border-slate-300 dark:border-slate-700 hover:border-emerald-500"
                  )}
                >
                  {task.status === "COMPLETED" && <CheckCircle2 className="w-3.5 h-3.5" />}
                </button>
                <div>
                  <h4 className={cn("text-xs font-bold text-slate-900 dark:text-slate-100", task.status === "COMPLETED" && "line-through text-slate-400")}>
                    {task.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{task.courseName} • Due {task.dueDate}</p>
                </div>
              </div>
              <Badge variant={task.priority === "URGENT" || task.priority === "HIGH" ? "rose" : "default"} className="text-[10px]">
                {task.priority}
              </Badge>
            </div>
          ))}
        </div>
      ) : (
        /* Timeline View */
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-xs">
          <div className="space-y-4">
            {tasks.map((task, idx) => (
              <div key={task.id} className="flex items-start gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 rounded-full bg-emerald-500 ring-4 ring-emerald-50 dark:ring-emerald-500/10" />
                  {idx !== tasks.length - 1 && <div className="w-0.5 h-12 bg-slate-200 dark:bg-slate-800 my-1" />}
                </div>
                <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex-1 space-y-1">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">{task.title}</h4>
                    <span className="text-[10px] text-slate-400 font-mono">📅 {task.dueDate}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{task.courseName}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Add Task Modal */}
      <AnimatePresence>
        {showNewTaskModal && (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 font-display">
                  Create Assignment / Task
                </h3>
                <button
                  onClick={() => setShowNewTaskModal(false)}
                  className="p-1 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddTask} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Task Title</label>
                  <input
                    type="text"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder="e.g. Read Chapter 5 Operating Systems"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Course Name</label>
                  <input
                    type="text"
                    value={newTaskCourse}
                    onChange={(e) => setNewTaskCourse(e.target.value)}
                    placeholder="e.g. CS101 - Operating Systems"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Priority Level</label>
                  <select
                    value={newTaskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 cursor-pointer"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <Button variant="secondary" size="sm" type="button" onClick={() => setShowNewTaskModal(false)}>
                    Cancel
                  </Button>
                  <Button size="sm" type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white border-0">
                    Save Assignment
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
