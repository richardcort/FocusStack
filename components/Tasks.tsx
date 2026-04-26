"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, Reorder } from "motion/react";
import { CheckCircle2, Circle, Plus, Trash2, GripVertical, ChevronDown, ChevronUp, ArrowLeft, Check } from "lucide-react";

interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
}

export function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState("");
  const [isMounted, setIsMounted] = useState(false);
  const [editingTask, setEditingTask] = useState<string | null>(null);
  const [expandedTask, setExpandedTask] = useState<string | null>(null);

  useEffect(() => {
    setTimeout(() => setIsMounted(true), 0);
    const saved = localStorage.getItem("zenith-tasks");
    if (saved) {
      try { 
        const parsed = JSON.parse(saved);
        setTimeout(() => setTasks(parsed), 0);
      } catch (e) {}
    } else {
      setTimeout(() => setTasks([
        { id: '1', title: "Review pull requests", description: "Look out for memory leaks.", completed: false },
        { id: '2', title: "Prepare weekly update", completed: false },
        { id: '3', title: "Daily standup notes", completed: true },
      ]), 0);
    }
  }, []);

  useEffect(() => {
    if (isMounted) localStorage.setItem("zenith-tasks", JSON.stringify(tasks));
  }, [tasks, isMounted]);

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    setTasks([{ id: Date.now().toString(), title: newTask.trim(), description: "", completed: false }, ...tasks]);
    setNewTask("");
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
    if (expandedTask === id) setExpandedTask(null);
    if (editingTask === id) setEditingTask(null);
  };

  const clearCompleted = () => {
    setTasks(tasks.filter(t => !t.completed));
  };

  const saveTaskDetails = (id: string, title: string, description: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, title, description } : t));
  };

  const completedCount = tasks.filter(t => t.completed).length;
  const progress = tasks.length === 0 ? 0 : (completedCount / tasks.length) * 100;

  if (!isMounted) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 sm:p-6 md:p-8 flex flex-col h-full overflow-hidden shadow-sm dark:shadow-none transition-colors duration-300"
    >
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white flex items-center gap-3 transition-colors duration-300">
          Today&apos;s Tasks
        </h2>
        <div className="flex items-center gap-4">
          <span className="text-zinc-400 text-sm font-medium tabular-nums">{completedCount} / {tasks.length}</span>
          <div className="w-16 md:w-24 h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden hidden sm:block">
            <motion.div 
              className="h-full bg-blue-500 rounded-full" 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>
          {completedCount > 0 && (
            <button
              onClick={clearCompleted}
              className="text-xs font-bold px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 transition-colors border border-zinc-200 dark:border-zinc-700 active:scale-95"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <form onSubmit={addTask} className="relative mb-6">
        <input
          type="text"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder="What needs to be done?"
          className="w-full bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-zinc-800 focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 rounded-2xl py-4 pl-5 pr-14 text-zinc-900 dark:text-white placeholder:text-zinc-500 dark:placeholder:text-zinc-600 outline-none transition-all"
        />
        <button 
          type="submit" 
          disabled={!newTask.trim()}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 disabled:bg-zinc-100 dark:disabled:bg-zinc-800 disabled:text-zinc-400 dark:disabled:text-zinc-600 text-white dark:text-black rounded-xl transition-all font-bold active:scale-95"
        >
          <Plus className="w-5 h-5" />
        </button>
      </form>

      <div className="flex-1 overflow-y-auto px-2 -mx-2 stylish-scrollbar pb-10">
        <AnimatePresence mode="popLayout">
          {tasks.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col items-center justify-center h-full text-zinc-600 space-y-4 py-16"
            >
              <div className="w-16 h-16 rounded-full bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 stroke-[1.5]" />
              </div>
              <p className="text-sm font-medium">You&apos;re all caught up!</p>
            </motion.div>
          )}
        </AnimatePresence>

        <Reorder.Group axis="y" values={tasks} onReorder={setTasks} className="space-y-3 pb-2 z-10" layoutScroll>
          <AnimatePresence>
            {tasks.map(task => (
              <TaskItem 
                key={task.id} 
                task={task} 
                toggleTask={() => toggleTask(task.id)}
                deleteTask={() => deleteTask(task.id)}
                isExpanded={expandedTask === task.id}
                setExpanded={(val) => setExpandedTask(val ? task.id : null)}
                setEditing={(val) => setEditingTask(val ? task.id : null)}
              />
            ))}
          </AnimatePresence>
        </Reorder.Group>
      </div>
      <EditModal 
        task={tasks.find(t => t.id === editingTask)} 
        onClose={() => setEditingTask(null)} 
        onSave={(title, desc) => {
          if (editingTask) saveTaskDetails(editingTask, title, desc);
        }} 
        onDelete={() => {
          if (editingTask) deleteTask(editingTask);
        }}
      />
    </motion.div>
  );
}

function EditModal({ task, onClose, onSave, onDelete }: { task: Task | undefined, onClose: () => void, onSave: (title: string, desc: string) => void, onDelete: () => void }) {
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDesc(task.description || "");
    }
  }, [task]);

  const isDirty = task ? title !== task.title || desc !== (task.description || "") : false;

  return (
    <AnimatePresence>
      {task && (
        <React.Fragment key="modal-wrapper">
          <motion.div 
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />
          <motion.div 
            key="modal-content"
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
            className="fixed inset-0 z-50 flex items-center justify-center sm:p-6 pointer-events-none"
          >
            <div className="w-full h-full sm:h-auto sm:max-w-lg bg-white dark:bg-zinc-900 sm:border border-zinc-200 dark:border-zinc-800 sm:rounded-3xl p-6 md:p-8 relative shadow-2xl pointer-events-auto flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <button onClick={onClose} className="p-2 -ml-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors flex items-center gap-2">
                  <ArrowLeft className="w-5 h-5" />
                  <span className="font-bold sm:hidden">Back</span>
                </button>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={onDelete}
                    className="p-2 text-zinc-500 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-colors"
                    title="Delete task"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => { if(title.trim() && isDirty) onSave(title.trim(), desc.trim()); }} 
                    className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all duration-300 ${isDirty ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/20 active:scale-95' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400'}`}
                  >
                    {isDirty ? "Save" : "Saved"}
                  </button>
                </div>
              </div>
              
              <div className="flex flex-col gap-4 flex-1">
                <div>
                  <input 
                    value={title} 
                    onChange={e => setTitle(e.target.value)}
                    className="w-full bg-transparent border-none px-0 py-2 font-bold text-2xl text-zinc-900 dark:text-white focus:outline-none focus:ring-0 placeholder:text-zinc-300 dark:placeholder:text-zinc-700"
                    placeholder="Task title"
                    autoFocus
                  />
                </div>
                
                <div className="flex-1">
                  <textarea
                    value={desc}
                    onChange={e => setDesc(e.target.value)}
                    className="w-full h-full min-h-[200px] bg-transparent border-none px-0 py-2 text-base text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-0 resize-none stylish-scrollbar placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
                    placeholder="Add details, notes, or steps..."
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </React.Fragment>
      )}
    </AnimatePresence>
  );
}

interface TaskItemProps {
  task: Task;
  toggleTask: () => void;
  deleteTask: () => void;
  isExpanded: boolean;
  setExpanded: (val: boolean) => void;
  setEditing: (val: boolean) => void;
}

function TaskItem({ task, toggleTask, deleteTask, isExpanded, setExpanded, setEditing }: TaskItemProps) {
  const hasDetails = Boolean(task.description?.trim());

  return (
    <Reorder.Item
      value={task}
      layout
      initial={{ opacity: 0, scale: 0.95, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, height: 0, marginBottom: 0, overflow: 'hidden' }}
      whileDrag={{ scale: 1.02, zIndex: 50, cursor: "grabbing" }}
      className={`group flex flex-col p-4 rounded-2xl border transition-colors relative bg-white dark:bg-zinc-900 cursor-pointer ${
        task.completed 
          ? 'bg-zinc-50 dark:bg-black/30 border-transparent text-zinc-400 dark:text-zinc-500' 
          : 'bg-zinc-50/50 dark:bg-black/50 border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 hover:border-zinc-300 dark:hover:border-zinc-700'
      }`}
      onClick={() => setEditing(true)}
    >
      <div className="flex items-center gap-3">
        {/* Drag Handle */}
        <div 
          className="cursor-grab active:cursor-grabbing text-zinc-700 hover:text-zinc-500 p-1 -ml-2 rounded-lg transition-colors flex-shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical className="w-4 h-4" />
        </div>

        <button 
          onClick={(e) => { e.stopPropagation(); toggleTask(); }}
          className="flex-shrink-0 text-zinc-500 hover:text-blue-400 transition-colors focus-visible:outline-none rounded-full w-5 h-5 relative flex items-center justify-center"
        >
          <AnimatePresence mode="wait" initial={false}>
            {task.completed ? (
              <motion.div
                key="completed"
                initial={{ scale: 0.3, opacity: 0, rotate: -45 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                exit={{ scale: 0.3, opacity: 0, rotate: 45 }}
                transition={{ type: "spring", bounce: 0, duration: 0.2 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <CheckCircle2 className="w-5 h-5 fill-blue-500/10 text-blue-500" />
              </motion.div>
            ) : (
              <motion.div
                key="uncompleted"
                initial={{ scale: 0.3, opacity: 0, rotate: 45 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                exit={{ scale: 0.3, opacity: 0, rotate: -45 }}
                transition={{ type: "spring", bounce: 0, duration: 0.2 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <Circle className="w-5 h-5 stroke-[2]" />
              </motion.div>
            )}
          </AnimatePresence>
        </button>
        
        <div className="flex-1 min-w-0 flex items-center gap-2">
          <span className={`text-base font-bold transition-all break-words whitespace-normal leading-snug w-full ${task.completed ? 'line-through text-zinc-400 dark:text-zinc-600' : 'text-zinc-900 dark:text-zinc-100'}`}>
            {task.title}
          </span>
        </div>

        <div className="ml-auto flex items-center gap-1 flex-shrink-0">
          <div className="flex items-center gap-1 transition-opacity opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
            {hasDetails && (
              <button
                onClick={(e) => { e.stopPropagation(); setExpanded(!isExpanded); }}
                className="p-2 text-zinc-600 hover:text-blue-400 hover:bg-blue-400/10 rounded-xl transition-all"
                aria-label="Toggle details"
              >
                {isExpanded ? <ChevronUp className="w-4 h-4 stroke-[2]" /> : <ChevronDown className="w-4 h-4 stroke-[2]" />}
              </button>
            )}
            <button
              onClick={(e) => { e.stopPropagation(); deleteTask(); }}
              className="p-2 text-zinc-600 hover:text-rose-400 hover:bg-rose-400/10 rounded-xl transition-all"
              aria-label="Delete task"
            >
              <Trash2 className="w-4 h-4 stroke-[2]" />
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {isExpanded && hasDetails && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
            className="overflow-hidden w-full"
          >
            <div className="pt-3 pb-2 pl-10 pr-2 mt-2 w-full">
              <p className="text-sm text-zinc-500 dark:text-zinc-400 whitespace-pre-wrap leading-relaxed break-words">{task.description}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Reorder.Item>
  );
}
