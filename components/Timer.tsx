"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Play, Pause, RotateCcw, Settings, X, RefreshCw } from "lucide-react";

type Mode = "focus" | "shortBreak" | "longBreak";

const THEMES: Record<Mode, { label: string; theme: string; ring: string }> = {
  focus: { label: "Focus", theme: "text-blue-400 border-blue-500/20 bg-blue-500/10", ring: "text-blue-500" },
  shortBreak: { label: "Short Break", theme: "text-emerald-400 border-emerald-500/20 bg-emerald-500/10", ring: "text-emerald-500" },
  longBreak: { label: "Long Break", theme: "text-indigo-400 border-indigo-500/20 bg-indigo-500/10", ring: "text-indigo-500" },
};

export function Timer() {
  const [mode, setMode] = useState<Mode>("focus");
  const [durations, setDurations] = useState<Record<Mode, number>>({ focus: 25, shortBreak: 5, longBreak: 15 });
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    setTimeout(() => setIsMounted(true), 0);
    const saved = localStorage.getItem("zenith-timer");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setTimeout(() => {
          setDurations(parsed);
          setTimeLeft(parsed.focus * 60);
        }, 0);
      } catch (e) {}
    }
  }, []);

  useEffect(() => {
    if (isMounted) localStorage.setItem("zenith-timer", JSON.stringify(durations));
  }, [durations, isMounted]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    } else if (timeLeft === 0 && isActive) {
      setTimeout(() => setIsActive(false), 0);
      if (typeof window !== 'undefined') {
        new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg').play().catch(() => {});
        
        if (mode === 'focus') {
          const today = new Date().toDateString();
          const savedStats = localStorage.getItem('zenith-stats');
          let stats = savedStats ? JSON.parse(savedStats) : { date: today, cycles: 0, focusTime: 0 };
          
          if (stats.date !== today) {
            stats = { date: today, cycles: 0, focusTime: 0 };
          }
          
          stats.cycles += 1;
          stats.focusTime += durations.focus;
          localStorage.setItem('zenith-stats', JSON.stringify(stats));
          window.dispatchEvent(new Event('zenith-stats-updated'));
        }
      }
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, mode, durations]);

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(durations[mode] * 60);
  };

  const switchMode = (m: Mode) => {
    setIsActive(false);
    setMode(m);
    setTimeLeft(durations[m] * 60);
  };

  const saveSettings = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newDurations = {
      focus: Number(formData.get("focus")),
      shortBreak: Number(formData.get("shortBreak")),
      longBreak: Number(formData.get("longBreak")),
    };
    setDurations(newDurations);
    setShowSettings(false);
    setIsActive(false);
    setTimeLeft(newDurations[mode] * 60);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progress = timeLeft / (durations[mode] * 60);
  const strokeDasharray = 283;
  const strokeDashoffset = strokeDasharray - progress * strokeDasharray;

  if (!isMounted) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="relative overflow-hidden flex flex-col items-center justify-between p-5 sm:p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 h-[460px] sm:h-[500px] shadow-sm dark:shadow-none transition-colors duration-300"
    >
      <AnimatePresence mode="wait">
        {!showSettings ? (
          <motion.div 
            key="timer"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="w-full flex flex-col items-center flex-1 h-full"
          >
            <div className="grid grid-cols-[3rem_1fr_3rem] w-full items-center mb-8">
              <div></div>
              <div className="flex justify-center flex-wrap text-center">
                <motion.button
                  layout
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  onClick={() => {
                    const MODES: Mode[] = ["focus", "shortBreak", "longBreak"];
                    const nextMode = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
                    switchMode(nextMode);
                  }}
                  className={`group px-4 py-2 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-widest border transition-colors duration-300 relative flex items-center justify-center gap-2 ${THEMES[mode].theme}`}
                >
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      layout="position"
                      key={mode}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15, filter: "blur(4px)" }}
                      transition={{ type: "spring", bounce: 0, duration: 0.3 }}
                      className="inline-block whitespace-nowrap"
                    >
                      {THEMES[mode].label}
                    </motion.span>
                  </AnimatePresence>
                  <motion.div layout="position" className="flex items-center">
                    <RefreshCw className="w-3 h-3 opacity-60 group-hover:rotate-180 transition-transform duration-500 flex-shrink-0" />
                  </motion.div>
                </motion.button>
              </div>
              <div className="flex justify-end">
                <button 
                  onClick={() => setShowSettings(true)}
                  title="Timer Settings"
                  className="w-10 h-10 flex flex-shrink-0 items-center justify-center rounded-xl bg-zinc-100 dark:bg-black/50 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="relative flex items-center justify-center flex-1 my-4">
              <svg className="w-56 h-56 sm:w-64 sm:h-64 transform -rotate-90" viewBox="0 0 100 100">
                <circle className="text-black/50" strokeWidth="3" stroke="currentColor" fill="transparent" r="45" cx="50" cy="50" />
                <motion.circle
                  className={`transition-colors duration-500 ${THEMES[mode].ring}`}
                  strokeWidth="3"
                  strokeDasharray={strokeDasharray}
                  animate={{ strokeDashoffset }}
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="transparent"
                  r="45"
                  cx="50"
                  cy="50"
                />
              </svg>
              <div className="absolute text-5xl md:text-6xl font-bold tabular-nums tracking-normal text-zinc-900 dark:text-white transition-colors duration-300">
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
              </div>
            </div>

            <div className="grid grid-cols-[1fr_auto_1fr] w-full items-center mt-6">
              <div></div>
              <div className="flex justify-center">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={toggleTimer}
                  className="w-14 h-14 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-black flex items-center justify-center transition-all shadow-[0_0_30px_-10px_rgba(0,0,0,0.3)] dark:shadow-[0_0_30px_-10px_rgba(255,255,255,0.3)]"
                >
                  {isActive ? <Pause className="w-6 h-6 fill-white dark:fill-black" /> : <Play className="w-6 h-6 fill-white dark:fill-black ml-1" />}
                </motion.button>
              </div>
              <div className="flex justify-start pl-6">
                <button
                  onClick={resetTimer}
                  title="Reset Timer"
                  className="w-12 h-12 rounded-full bg-zinc-100 dark:bg-black/50 border border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-700 hover:text-zinc-900 dark:hover:text-white transition-all outline-none"
                >
                  <RotateCcw className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="settings"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full h-full flex flex-col"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white tracking-tight">Timer Settings</h3>
              <button 
                type="button"
                onClick={() => setShowSettings(false)}
                className="w-10 h-10 flex flex-shrink-0 items-center justify-center rounded-xl bg-zinc-100 dark:bg-black/50 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form id="settings-form" onSubmit={saveSettings} className="flex flex-col gap-6 flex-1 overflow-y-auto stylish-scrollbar">
              <div className="space-y-4">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest pl-1">Focus (min)</label>
                  <input type="number" name="focus" defaultValue={durations.focus} min="1" max="120" required className="w-full bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-zinc-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl py-3 px-4 text-zinc-900 dark:text-white outline-none transition-all placeholder:text-zinc-400 dark:placeholder:text-zinc-600" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest pl-1">Short Break (min)</label>
                  <input type="number" name="shortBreak" defaultValue={durations.shortBreak} min="1" max="60" required className="w-full bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-zinc-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl py-3 px-4 text-zinc-900 dark:text-white outline-none transition-all" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest pl-1">Long Break (min)</label>
                  <input type="number" name="longBreak" defaultValue={durations.longBreak} min="1" max="60" required className="w-full bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-zinc-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl py-3 px-4 text-zinc-900 dark:text-white outline-none transition-all" />
                </div>
              </div>
            </form>
            
            <button form="settings-form" type="submit" className="w-full py-4 mt-6 bg-zinc-900 dark:bg-white text-white dark:text-black font-bold rounded-xl hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors shadow-lg active:scale-[0.98]">
              Save & Apply
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
