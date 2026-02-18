"use client";

import { useState, useEffect, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import Image from "next/image";
import CommentSection from "./CommentSection";

interface Problem {
  id: number;
  source: string;
  question_number: number;
  question_text: string;
  type: string;
  score: number;
  answer: string;
  answer_num: number;
  page_image: string;
}

const AVAILABLE = new Set(["2025_3_고1"]);
const YEARS = Array.from({ length: 20 }, (_, i) => 2025 - i);
const MONTHS = [3, 6, 9, 11];
const GRADES = ["고1", "고2", "고3"];

export default function ProblemViewer() {
  const [year, setYear] = useState(2025);
  const [month, setMonth] = useState(3);
  const [grade, setGrade] = useState("고1");

  const [problems, setProblems] = useState<Problem[]>([]);
  const [selectedNum, setSelectedNum] = useState<number>(1);
  const [showAnswer, setShowAnswer] = useState(false);
  const [showImage, setShowImage] = useState(false);

  const dataKey = `${year}_${month}_${grade}`;
  const hasData = AVAILABLE.has(dataKey);

  useEffect(() => {
    if (!hasData) { setProblems([]); return; }
    fetch("/problems.json").then((r) => r.json()).then(setProblems);
  }, [hasData]);

  useEffect(() => {
    setSelectedNum(1);
    setShowAnswer(false);
    setShowImage(false);
  }, [year, month, grade]);

  const current = problems.find((p) => p.question_number === selectedNum);

  return (
    <div className="space-y-4">
      {/* 시험 선택 */}
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-3">시험 선택</p>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="text-[11px] text-gray-400 mb-1 block">연도</label>
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="w-full border border-gray-200 rounded-lg px-2.5 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-900 bg-white"
            >
              {YEARS.map((y) => <option key={y} value={y}>{y}년</option>)}
            </select>
          </div>
          <div>
            <label className="text-[11px] text-gray-400 mb-1 block">시행월</label>
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="w-full border border-gray-200 rounded-lg px-2.5 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-900 bg-white"
            >
              {MONTHS.map((m) => <option key={m} value={m}>{m}월</option>)}
            </select>
          </div>
          <div>
            <label className="text-[11px] text-gray-400 mb-1 block">학년</label>
            <select
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-2.5 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-900 bg-white"
            >
              {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
        </div>

        {!hasData && (
          <p className="mt-3 text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            아직 해당 시험 데이터가 없어요. 현재는 <strong>2025년 3월 고1</strong>만 제공됩니다.
          </p>
        )}
      </div>

      {hasData && (
        <>
          {/* 문제 번호 선택 */}
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-3">문제 선택</p>
            <div className="grid grid-cols-10 gap-1.5">
              {Array.from({ length: 30 }, (_, i) => i + 1).map((n) => {
                const p = problems.find((p) => p.question_number === n);
                const isShort = p?.type === "단답형";
                return (
                  <button
                    key={n}
                    onClick={() => { setSelectedNum(n); setShowAnswer(false); setShowImage(false); }}
                    className={`aspect-square rounded-lg text-xs font-bold transition-all ${
                      selectedNum === n
                        ? "bg-gray-900 text-white"
                        : isShort
                        ? "bg-orange-50 text-orange-500 border border-orange-200 hover:bg-orange-100"
                        : "bg-gray-50 text-gray-500 border border-gray-100 hover:bg-gray-100"
                    }`}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-4 mt-3">
              <span className="flex items-center gap-1.5 text-[11px] text-gray-400">
                <span className="w-3 h-3 rounded bg-gray-50 border border-gray-200 inline-block" />
                객관식 (1~21번)
              </span>
              <span className="flex items-center gap-1.5 text-[11px] text-orange-400">
                <span className="w-3 h-3 rounded bg-orange-50 border border-orange-200 inline-block" />
                단답형 (22~30번)
              </span>
            </div>
          </div>

          {/* 문제 카드 */}
          {current && (
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
              <div className="px-5 py-3 border-b border-gray-100 flex items-center gap-2.5">
                <span className="font-black text-gray-900 text-base">{current.question_number}번</span>
                <span className="text-xs font-semibold text-gray-400">{current.score}점</span>
                {current.type === "단답형" && (
                  <span className="text-[11px] font-semibold bg-orange-100 text-orange-600 px-2 py-0.5 rounded-md">
                    단답형
                  </span>
                )}
              </div>

              <div className="px-5 py-5">
                <div className="text-gray-800 text-sm leading-8 prose prose-sm max-w-none">
                  <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                    {current.question_text}
                  </ReactMarkdown>
                </div>
              </div>

              {showAnswer && (
                <div className="mx-5 mb-4 flex items-center gap-4 bg-gray-900 text-white rounded-xl px-5 py-4">
                  <span className="text-sm text-gray-400">정답</span>
                  <span className="text-3xl font-black tracking-tight">{current.answer}</span>
                  {current.type === "객관식" && (
                    <span className="text-sm text-gray-400">— {current.answer_num}번</span>
                  )}
                </div>
              )}

              <div className="px-5 pb-5 flex gap-2">
                <button
                  onClick={() => setShowAnswer(!showAnswer)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all border ${
                    showAnswer
                      ? "bg-gray-900 text-white border-gray-900"
                      : "bg-white text-gray-700 border-gray-200 hover:border-gray-900 hover:text-gray-900"
                  }`}
                >
                  {showAnswer ? "정답 닫기" : "정답 확인"}
                </button>
                <button
                  onClick={() => setShowImage(!showImage)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all border ${
                    showImage
                      ? "bg-gray-100 text-gray-700 border-gray-300"
                      : "bg-white text-gray-500 border-gray-200 hover:border-gray-400 hover:text-gray-700"
                  }`}
                >
                  {showImage ? "이미지 닫기" : "문제지 보기"}
                </button>
              </div>

              {showImage && (
                <div className="px-5 pb-5">
                  <div className="rounded-xl overflow-hidden border border-gray-200">
                    <Image
                      src={`/images/${current.page_image}`}
                      alt={`${current.question_number}번 문제 페이지`}
                      width={800} height={1100}
                      className="w-full h-auto"
                      priority
                    />
                  </div>
                  <p className="text-[11px] text-gray-400 mt-2 text-center">
                    해당 문제가 포함된 페이지 전체 이미지입니다
                  </p>
                </div>
              )}
            </div>
          )}

          {current && <CommentSection problemId={current.question_number} />}
        </>
      )}
    </div>
  );
}
