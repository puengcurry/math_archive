"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/lib/supabase";
import Image from "next/image";

interface Comment {
  id: number;
  problem_id: number;
  author: string;
  content: string;
  likes: number;
  created_at: string;
  file_url: string | null;
  file_type: string | null;
  file_name: string | null;
  liked?: boolean;
}

function getSessionId() {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem("session_id");
  if (!id) {
    id = Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem("session_id", id);
  }
  return id;
}

export default function CommentSection({ problemId }: { problemId: number }) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [author, setAuthor] = useState("");
  const [content, setContent] = useState("");
  const [sortBy, setSortBy] = useState<"latest" | "likes">("likes");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sessionId = typeof window !== "undefined" ? getSessionId() : "";

  const fetchComments = useCallback(async () => {
    setLoading(true);
    const { data: rows } = await supabase
      .from("comments")
      .select("*")
      .eq("problem_id", problemId)
      .order(sortBy === "likes" ? "likes" : "created_at", { ascending: false });

    const { data: likedRows } = await supabase
      .from("comment_likes")
      .select("comment_id")
      .eq("session_id", sessionId);

    const likedSet = new Set((likedRows ?? []).map((r) => r.comment_id as number));
    setComments((rows ?? []).map((c) => ({ ...c, liked: likedSet.has(c.id) })));
    setLoading(false);
  }, [problemId, sortBy, sessionId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  // 파일 선택 처리
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    if (f.type.startsWith("image/")) {
      setFilePreview(URL.createObjectURL(f));
    } else {
      setFilePreview(null);
    }
  };

  const removeFile = () => {
    setFile(null);
    setFilePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // 댓글 등록
  const handleSubmit = async () => {
    if (!content.trim() || submitting) return;
    setSubmitting(true);

    let file_url = null;
    let file_type = null;
    let file_name = null;

    // 파일 업로드
    if (file) {
      const ext = file.name.split(".").pop();
      const path = `${problemId}/${Date.now()}.${ext}`;
      const { data: uploaded, error: uploadErr } = await supabase.storage
        .from("comment-files")
        .upload(path, file);

      if (!uploadErr && uploaded) {
        const { data: { publicUrl } } = supabase.storage
          .from("comment-files")
          .getPublicUrl(uploaded.path);
        file_url = publicUrl;
        file_name = file.name;
        file_type = file.type.startsWith("image/") ? "image"
          : file.type === "application/pdf" ? "pdf"
          : "other";
      }
    }

    await supabase.from("comments").insert({
      problem_id: problemId,
      author: author.trim() || "익명",
      content: content.trim(),
      likes: 0,
      file_url,
      file_type,
      file_name,
    });

    setContent("");
    setAuthor("");
    setFile(null);
    setFilePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    await fetchComments();
    setSubmitting(false);
  };

  const handleLike = async (commentId: number, currentLikes: number, liked: boolean) => {
    // 낙관적 업데이트 (UI 즉시 반영)
    setComments((prev) =>
      prev.map((c) =>
        c.id === commentId
          ? { ...c, likes: liked ? c.likes - 1 : c.likes + 1, liked: !liked }
          : c
      )
    );

    if (liked) {
      await supabase.from("comment_likes").delete()
        .eq("comment_id", commentId).eq("session_id", sessionId);
      const { error } = await supabase.from("comments")
        .update({ likes: currentLikes - 1 }).eq("id", commentId);
      if (error) console.error("likes 업데이트 실패:", error);
    } else {
      const { error: likeErr } = await supabase.from("comment_likes")
        .insert({ comment_id: commentId, session_id: sessionId });
      if (!likeErr) {
        const { error } = await supabase.from("comments")
          .update({ likes: currentLikes + 1 }).eq("id", commentId);
        if (error) console.error("likes 업데이트 실패:", error);
      }
    }
    await fetchComments();
  };

  const sorted = [...comments].sort((a, b) =>
    sortBy === "likes"
      ? b.likes - a.likes
      : new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* 헤더 */}
      <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
        <h3 className="font-semibold text-gray-700 text-sm">
          💬 커뮤니티 해설 ({comments.length})
        </h3>
        <div className="flex gap-1">
          {(["likes", "latest"] as const).map((s) => (
            <button key={s} onClick={() => setSortBy(s)}
              className={`text-xs px-2 py-1 rounded-lg transition-all ${
                sortBy === s ? "bg-blue-100 text-blue-600 font-semibold" : "text-gray-400 hover:text-gray-600"
              }`}>
              {s === "likes" ? "추천순" : "최신순"}
            </button>
          ))}
        </div>
      </div>

      {/* 댓글 목록 */}
      <div className="divide-y divide-gray-50">
        {loading ? (
          <p className="text-center text-gray-300 text-sm py-8 animate-pulse">불러오는 중...</p>
        ) : sorted.length === 0 ? (
          <p className="text-center text-gray-400 text-sm py-8">
            아직 해설이 없어요. 첫 번째로 해설을 달아보세요! 🎉
          </p>
        ) : (
          sorted.map((c) => (
            <div key={c.id} className="px-5 py-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold text-gray-700">{c.author}</span>
                <span className="text-xs text-gray-300 ml-auto">
                  {new Date(c.created_at).toLocaleDateString("ko-KR")}
                </span>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">{c.content}</p>

              {/* 첨부 파일 */}
              {c.file_url && (
                <div className="mt-3">
                  {c.file_type === "image" ? (
                    <a href={c.file_url} target="_blank" rel="noopener noreferrer">
                      <Image
                        src={c.file_url}
                        alt={c.file_name ?? "첨부 이미지"}
                        width={400} height={300}
                        className="rounded-xl border border-gray-200 max-w-full h-auto hover:opacity-90 transition-opacity cursor-zoom-in"
                      />
                    </a>
                  ) : c.file_type === "pdf" ? (
                    <a href={c.file_url} target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg text-xs font-medium hover:bg-red-100 transition-all">
                      📄 {c.file_name ?? "PDF 파일"} 열기
                    </a>
                  ) : (
                    <a href={c.file_url} target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3 py-2 bg-gray-50 text-gray-600 border border-gray-200 rounded-lg text-xs font-medium hover:bg-gray-100 transition-all">
                      📎 {c.file_name ?? "파일"} 다운로드
                    </a>
                  )}
                </div>
              )}

              <button onClick={() => handleLike(c.id, c.likes, !!c.liked)}
                className={`mt-2 flex items-center gap-1 text-xs transition-all ${
                  c.liked ? "text-red-500" : "text-gray-400 hover:text-red-400"
                }`}>
                {c.liked ? "❤️" : "🤍"} {c.likes}
              </button>
            </div>
          ))
        )}
      </div>

      {/* 해설 작성 */}
      <div className="px-5 py-4 bg-gray-50 border-t border-gray-100">
        <p className="text-xs font-medium text-gray-500 mb-2">해설 작성</p>
        <input
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="닉네임 (비워두면 익명)"
          className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-xs mb-2 focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white"
        />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="풀이 방법을 공유해 주세요!"
          rows={3}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white resize-none mb-2"
        />

        {/* 파일 첨부 */}
        <div className="mb-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,.pdf,.doc,.docx"
            onChange={handleFileChange}
            className="hidden"
            id="file-upload"
          />
          {!file ? (
            <label htmlFor="file-upload"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs text-gray-500 cursor-pointer hover:border-blue-300 hover:text-blue-500 transition-all">
              📎 파일 첨부 (이미지, PDF 등)
            </label>
          ) : (
            <div className="flex items-center gap-2">
              {filePreview ? (
                <Image src={filePreview} alt="미리보기" width={60} height={60}
                  className="rounded-lg border border-gray-200 object-cover w-14 h-14" />
              ) : (
                <span className="text-xs bg-gray-100 px-2 py-1 rounded-lg text-gray-600">
                  📄 {file.name}
                </span>
              )}
              <button onClick={removeFile}
                className="text-xs text-red-400 hover:text-red-600 transition-all">
                ✕ 제거
              </button>
            </div>
          )}
        </div>

        <button onClick={handleSubmit} disabled={!content.trim() || submitting}
          className="w-full py-2 bg-blue-500 text-white text-sm font-semibold rounded-lg hover:bg-blue-600 disabled:bg-gray-200 disabled:text-gray-400 transition-all">
          {submitting ? "등록 중..." : "해설 등록"}
        </button>
      </div>
    </div>
  );
}
