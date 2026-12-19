//src/components/poll/PollSEOKeywords.jsx

"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Trash2, Search, Save, X, Tag } from "lucide-react";
import { updatePoll } from "@/api/voteRequest.api";
import { getseoKeywords, postseoKeywords } from "@/api/adminVote.api";
import { useToast } from "@/context/ToastContext";

const PollSEOKeywords = ({ popup, setPopup, pollId }) => {
  if (!popup.open && popup?.source === "seoKeywords") return null;
  const { showToast } = useToast();

  const [keywords, setKeywords] = useState([]);
  const [newKeyword, setNewKeyword] = useState("");
  const [loading, setLoading] = useState(false);

  const getSEOKeywords = async () => {
    try {
      setLoading(true);

      const response = await getseoKeywords(pollId);

      setKeywords(response?.data?.seoKeywords || []);

      showToast(
        response?.data?.message || "SEO keywords fetched successfully!",
        "success",
      );
    } catch (error) {
      console.error("Error fetching SEO keywords:", error);

      showToast(
        error?.response?.data?.message || "Failed to fetch SEO keywords.",
        "error",
      );
    } finally {
      setPopup((prev) => ({ ...prev, loading: false }));
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pollId) {
      getSEOKeywords();
    }
  }, [pollId]);

  const handleClose = () => {
    setPopup((prev) => ({
      ...prev,
      open: false,
      data: {},
    }));
  };

  // Add SEO Keyword
  const handleAddKeyword = () => {
    const newKeywords = newKeyword
      .split("|")
      .map((keyword) => keyword.trim())
      .filter(Boolean);

    if (newKeywords.length === 0) return;

    const existingKeywords = keywords.map((item) => item.toLowerCase());

    const uniqueKeywords = newKeywords.filter(
      (keyword, index) =>
        !existingKeywords.includes(keyword.toLowerCase()) &&
        newKeywords.findIndex(
          (item) => item.toLowerCase() === keyword.toLowerCase(),
        ) === index,
    );

    if (uniqueKeywords.length === 0) {
      showToast("All keywords already exist.", "error");
      return;
    }

    setKeywords((prev) => [...prev, ...uniqueKeywords]);

    setNewKeyword("");

    showToast(
      `${uniqueKeywords.length} SEO keywords added successfully!`,
      "success",
    );
  };

  // Remove SEO Keyword
  const handleRemoveKeyword = (index) => {
    setKeywords((prev) => prev.filter((_, i) => i !== index));
  };

  // Save SEO Keywords
  const handleSave = async () => {
    try {
      setLoading(true);

      const response = await postseoKeywords(pollId, keywords);

      showToast(
        response?.data?.message || "SEO keywords updated successfully!",
        "success",
      );
    } catch (error) {
      console.error("Error updating SEO keywords:", error);

      showToast(
        error?.response?.data?.message || "Failed to update SEO keywords.",
        "error",
      );
    } finally {
      handleClose();
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
  <div className="w-full max-w-6xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-cyan-100 p-3">
              <Search size={22} className="text-cyan-700" />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-800">SEO Keywords</h2>
              <p className="mt-1 text-sm text-slate-500">
                Manage search keywords for your poll.
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              handleClose();
            }}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>
        {popup.loading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-blue-500"></span>
            Loading poll SEO Keywords...
          </div>
        ) : (
          <>
            {/* Body */}
            <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-5">
              {/* Left Section */}
              <div className="space-y-5 md:col-span-2">
                {/* Poll Information */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <Tag size={18} className="text-cyan-600" />
                    <h3 className="font-semibold text-slate-800">
                      Poll Information
                    </h3>
                  </div>

                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Poll Name
                  </p>

                  <p className="mt-2 text-sm font-semibold leading-6 text-slate-700">
                    {popup?.data?.title || "N/A"}
                  </p>
                </div>

                {/* Add Keyword */}
                <div className="rounded-xl border border-slate-200 p-4">
                  <h3 className="mb-2 font-semibold text-slate-800">
                    Add New Keyword
                  </h3>

                  <p className="mb-4 text-xs text-slate-500">
                    Add multiple SEO keywords by separating each keyword with a
                    <span className="font-bold text-cyan-600"> | (pipe)</span>.
                    Example:{" "}
                    <span className="font-medium text-slate-700">
                      {popup?.data?.title
                        ?.trim()
                        .split(/\s+/)
                        .slice(0, 3)
                        .join(" ") || "T20 cricket"}{" "}
                      | {popup?.data?.title
                        ?.trim()
                        .split(/\s+/)
                        .slice(4, 6)
                        .join(" ")} | Trending Topics
                    </span>
                  </p>
                  <input
                    type="text"
                    value={newKeyword}
                    onChange={(e) => setNewKeyword(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddKeyword();
                      }
                    }}
                    placeholder={`e.g. ${
                      popup?.data?.title
                        ?.trim()
                        .split(/\s+/)
                        .slice(0, 4)
                        .join(" ") || "T20 cricket future"
                    }`}
                    className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                  />

                  <button
                    onClick={handleAddKeyword}
                    disabled={!newKeyword.trim()}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Plus size={17} />
                    Add Keyword
                  </button>
                </div>
              </div>

              {/* Right Section */}
              <div className="flex flex-col md:col-span-3">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-800">Added Keywords</h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Manage your poll's SEO keywords.
                    </p>
                  </div>

                  <span className="rounded-full bg-cyan-50 px-3 py-1.5 text-xs font-bold text-cyan-700">
                    {keywords.length} Keywords
                  </span>
                </div>

                {/* Keywords List */}
                <div className="max-h-[340px] min-h-[250px] flex-1 space-y-2 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3">
                  {keywords.length > 0 ? (
                    keywords.map((keyword, index) => (
                      <div
                        key={`${keyword}-${index}`}
                        className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-3 transition hover:border-cyan-200"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-50 text-xs font-bold text-cyan-700">
                            {index + 1}
                          </span>

                          <span className="break-words text-sm font-medium text-slate-700">
                            {keyword}
                          </span>
                        </div>

                        <button
                          onClick={() => handleRemoveKeyword(index)}
                          className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                          title="Remove keyword"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="flex h-full min-h-[230px] flex-col items-center justify-center text-center">
                      <Search size={35} className="mb-3 text-slate-300" />

                      <p className="text-sm font-semibold text-slate-600">
                        No SEO keywords added
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Add keywords using the panel on the left.
                      </p>
                    </div>
                  )}
                </div>

                <p className="mt-3 text-xs text-slate-400">
                  <span className="font-semibold text-slate-600">Tip:</span> Use
                  relevant search phrases related to your poll topic.
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-4">
              <p className="hidden text-xs text-slate-500 sm:block">
                Total keywords: {keywords.length}
              </p>

              <div className="flex w-full justify-end gap-3 sm:w-auto">
                <button
                  onClick={() => {
                    handleClose();
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                >
                  Cancel
                </button>

                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="flex items-center gap-2 rounded-lg bg-cyan-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Save size={17} />
                  {loading ? "Saving..." : "Save Keywords"}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PollSEOKeywords;
