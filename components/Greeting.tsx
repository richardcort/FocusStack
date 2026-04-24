"use client";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useTheme } from "./ThemeProvider";
import { Moon, Sun } from "lucide-react";

export function Greeting() {
  const { theme, toggleTheme } = useTheme();
  // Prevent hydration mismatch
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="flex items-center justify-between w-full h-16"
    >
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-zinc-900 dark:bg-white rounded-2xl shadow-[0_4px_10px_rgba(0,0,0,0.05)] dark:shadow-[0_0_20px_rgba(255,255,255,0.1)] flex items-center justify-center transition-colors duration-300">
          <div className="w-5 h-5 bg-white dark:bg-black rounded-md relative flex items-center justify-center">
            <div className="w-1.5 h-1.5 bg-zinc-900 dark:bg-white rounded-sm"></div>
          </div>
        </div>
        <span className="text-2xl font-black tracking-tighter text-zinc-900 dark:text-white transition-colors duration-300">
          FocusStack<span className="text-blue-500">_</span>
        </span>
      </div>
      
      <div className="flex items-center">
        {mounted && (
          <button
            onClick={toggleTheme}
            className="p-3 rounded-xl bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-300 dark:hover:bg-zinc-700 transition-colors"
            title="Toggle Theme"
          >
            {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        )}
      </div>
    </motion.div>
  );
}
