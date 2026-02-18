"use client";

import { useState } from "react";
import ExamFinder from "./components/ExamFinder";
import ProblemViewer from "./components/ProblemViewer";

export default function Home() {
  const [tab, setTab] = useState<"problem" | "exam">("problem");

  return (
    <div className="min-h-screen bg-[#f8f8f6]">
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-5 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-lg font-black tracking-tight text-gray-900">수학 기출 아카이브</span>
            <span className="text-[10px] font-semibold bg-gray-900 text-white px-1.5 py-0.5 rounded">BETA</span>
          </div>
          <nav className="flex gap-1 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setTab("problem")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                tab === "problem" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              문제 해설
            </button>
            <button
              onClick={() => setTab("exam")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                tab === "exam" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              시험지
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-5 py-6">
        {tab === "problem" ? <ProblemViewer /> : <ExamFinder />}
      </main>
    </div>
  );
}
