"use client";

const EXAMS = [
  {
    label: "2025년 3월 고1 수학",
    year: 2025, month: 3, grade: "고1", subject: "수학",
    problemFile: "/images/2025_고1_3모_수학문제.pdf",
    solutionFile: "/images/2025_고1_3모_수학해설.pdf",
  },
];

export default function ExamFinder() {
  return (
    <div className="space-y-4">
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-4">시험지 목록</p>
        <div className="space-y-2">
          {EXAMS.map((exam) => (
            <div key={exam.label} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
              <div>
                <p className="text-sm font-semibold text-gray-800">{exam.label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{exam.year}년 {exam.month}월 {exam.grade}</p>
              </div>
              <div className="flex gap-2">
                <a href={exam.problemFile} download
                  className="px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all">
                  문제지
                </a>
                <a href={exam.solutionFile} download
                  className="px-3 py-1.5 text-xs font-semibold border border-gray-900 bg-gray-900 rounded-lg text-white hover:bg-gray-700 transition-all">
                  해설지
                </a>
              </div>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-gray-300 mt-4">시험지는 계속 추가될 예정입니다.</p>
      </div>
    </div>
  );
}
