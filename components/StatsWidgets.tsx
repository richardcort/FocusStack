"use client";

import { useEffect, useState } from "react";
import { Flame, PenLine, Edit2, Settings, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export function StatsWidgets() {
  const [stats, setStats] = useState({ cycles: 0, focusTime: 0 });
  const [isMounted, setIsMounted] = useState(false);
  const [note, setNote] = useState("");
  const [goal, setGoal] = useState(1);
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [tempGoal, setTempGoal] = useState<number | string>(1);

  useEffect(() => {
    setIsMounted(true);
    const loadStats = () => {
      const saved = localStorage.getItem('zenith-stats');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          const today = new Date().toDateString();
          if (parsed.date === today) {
            setStats({ cycles: parsed.cycles, focusTime: parsed.focusTime });
          } else {
            setStats({ cycles: 0, focusTime: 0 });
          }
        } catch (e) {}
      }
    };
    
    loadStats();
    
    const savedNote = localStorage.getItem('zenith-note');
    if (savedNote) setNote(savedNote);

    const savedGoal = localStorage.getItem('zenith-goal');
    if (savedGoal) {
      setGoal(Number(savedGoal));
      setTempGoal(Number(savedGoal));
    }

    window.addEventListener('zenith-stats-updated', loadStats);
    return () => window.removeEventListener('zenith-stats-updated', loadStats);
  }, []);

  const handleNoteChange = (val: string) => {
    setNote(val);
    localStorage.setItem('zenith-note', val);
  };

  const saveGoal = () => {
    let parsed = parseInt(tempGoal.toString());
    if (isNaN(parsed) || parsed <= 0) parsed = 1;
    setGoal(parsed);
    setTempGoal(parsed);
    localStorage.setItem('zenith-goal', parsed.toString());
    setIsEditingGoal(false);
  };

  if (!isMounted) return null;

  return (
    <>
      <div className="lg:col-span-1 lg:row-span-2 bg-gradient-to-br from-blue-500 to-indigo-600 dark:from-blue-600 dark:to-indigo-800 rounded-3xl p-4 sm:p-5 flex flex-col shadow-xl shadow-blue-500/20 dark:shadow-blue-900/20 relative group overflow-hidden">
        <AnimatePresence mode="wait">
          {!isEditingGoal ? (
            <motion.div
              key="view"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col justify-between h-full"
            >
              <div className="flex items-start justify-between">
                <div className="relative w-14 h-14 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90 absolute inset-0" viewBox="0 0 50 50">
                    <circle className="text-white/20" strokeWidth="4" stroke="currentColor" fill="transparent" r="20" cx="25" cy="25" />
                    <circle
                      className="text-white transition-all duration-1000 ease-out"
                      strokeWidth="4"
                      strokeDasharray={126}
                      strokeDashoffset={126 - (Math.min(stats.cycles / goal, 1) * 126)}
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="transparent"
                      r="20"
                      cx="25"
                      cy="25"
                    />
                  </svg>
                  <Flame className="w-5 h-5 text-white animate-pulse" />
                </div>
                <button
                  onClick={() => { setTempGoal(goal); setIsEditingGoal(true); }}
                  className="w-8 h-8 rounded-xl bg-white/20 hover:bg-white/30 dark:bg-black/10 dark:hover:bg-black/20 flex items-center justify-center text-white/90 dark:text-white/70 hover:text-white transition-colors"
                  title="Edit goal"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </div>
              
              <div className="mt-4 h-16 flex flex-col justify-end pl-2 -ml-2">
                <div className="flex items-baseline gap-1 mb-1">
                  <h3 className="text-4xl font-bold leading-none text-white">{stats.cycles}</h3>
                  <span className="text-xl text-blue-200/70 font-bold">
                    / {goal}
                  </span>
                </div>
                <p className="text-blue-200 text-xs font-bold uppercase tracking-widest mt-1">Daily Goal</p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="edit"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col h-full"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-white font-bold tracking-tight">Edit Goal</h3>
                <button 
                  type="button"
                  onClick={() => setIsEditingGoal(false)}
                  className="p-1.5 rounded-lg bg-white/20 hover:bg-white/30 dark:bg-black/10 dark:hover:bg-black/20 text-white/90 dark:text-white/70 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              
              <form onSubmit={(e) => { e.preventDefault(); saveGoal(); }} className="flex flex-col flex-1 gap-4">
                <div className="flex flex-col gap-2 flex-1">
                  <label className="text-[10px] font-bold text-blue-200 uppercase tracking-widest pl-1">Target Pomodoros</label>
                  <input 
                    type="number" 
                    autoFocus
                    min="1"
                    max="99"
                    value={tempGoal} 
                    onChange={(e) => {
                      if (e.target.value === "") {
                        setTempGoal("");
                      } else {
                        const v = parseInt(e.target.value);
                        if (!isNaN(v)) {
                          setTempGoal(v === 0 ? 1 : v);
                        }
                      }
                    }}
                    className="w-full bg-white/20 dark:bg-black/20 border border-white/20 dark:border-white/10 focus:border-white/50 dark:focus:border-white/30 rounded-xl py-3 px-4 text-white font-bold text-lg outline-none transition-all placeholder:text-white/50"
                  />
                </div>
                <button type="submit" className="w-full py-3 bg-white text-blue-600 dark:text-blue-900 font-bold rounded-xl hover:bg-blue-50 transition-colors shadow-lg active:scale-[0.98]">
                  Save
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      <div className="lg:col-span-1 lg:row-span-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-4 sm:p-5 flex flex-col shadow-sm dark:shadow-none transition-colors duration-300">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center flex-shrink-0">
            <PenLine className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
          </div>
          <p className="text-zinc-600 dark:text-zinc-500 text-xs font-bold uppercase tracking-widest">Brain Dump</p>
        </div>
        <textarea 
          value={note}
          onChange={(e) => handleNoteChange(e.target.value)}
          placeholder="Write down any distractions here..."
          className="w-full flex-1 bg-transparent border-none focus:outline-none text-sm text-zinc-700 dark:text-zinc-300 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 resize-none stylish-scrollbar"
        />
      </div>
    </>
  );
}
