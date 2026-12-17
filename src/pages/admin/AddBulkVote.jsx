//src/pages/admin/AddBulkVote.jsx

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useParams } from "next/navigation";

import {
  ArrowLeft,
  Save,
  Users,
  Loader2,
  LockKeyhole,
  ShoppingCart,
  ArrowRight,
  Trash2,
} from "lucide-react";

import {
  addAdminBulkVote,
  deleteAdminBulkVote,
  getAdminBulkVote,
} from "@/api/adminVote.api";
import useAuth from "@/hooks/useAuth";
import { useToast } from "@/context/ToastContext";

const TOTAL_VOTES = 100;

const AddBulkVote = () => {
  const { showToast } = useToast();
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();

  const pollId = params.pollId;
  const [optionStats, setOptionStats] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [bulkVote, setBulkVote] = useState({
    batches: [],
    page: 1,
    limit: 2,
    total: 0,
    totalPages: 0,
  });
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchbulkVote = async (page = 1, append = false) => {
    try {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await getAdminBulkVote(pollId, page, 2);

      if (response.success) {
        setBulkVote((prev) => ({
          ...response.data,
          batches: append
            ? [...prev.batches, ...response.data.batches]
            : response.data.batches,
        }));
        setOptionStats(response.data.options);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load poll statistics");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchbulkVote(1, false);
  }, [pollId]);

  const [percentages, setPercentages] = useState(optionStats?.map(() => 0));

  const totalPercentage = percentages.reduce(
    (sum, value) => sum + Number(value || 0),
    0,
  );

  // Calculate integer votes using the largest remainder method
  const voteDistribution = useMemo(() => {
    const rawVotes = percentages.map(
      (percentage) => (Number(percentage || 0) / 100) * TOTAL_VOTES,
    );

    const votes = rawVotes.map(Math.floor);

    let remaining = TOTAL_VOTES - votes.reduce((sum, value) => sum + value, 0);

    const remainders = rawVotes
      .map((value, index) => ({
        index,
        remainder: value - Math.floor(value),
      }))
      .sort((a, b) => b.remainder - a.remainder);

    for (let i = 0; i < remaining; i++) {
      if (remainders[i]) {
        votes[remainders[i].index]++;
      }
    }

    return votes;
  }, [percentages]);

  const handlePercentageChange = (index, value) => {
    const updated = [...percentages];
    updated[index] =
      value === "" ? "" : Math.min(100, Math.max(0, Number(value)));

    setPercentages(updated);
  };

  const handleSave = async () => {
    if (Math.abs(totalPercentage - 100) > 0.001) {
      showToast("Please distribute exactly 100% of votes.", "error");
      return;
    }

    if (Number(bulkVote?.limitSystemVotes || 0) <= 0) {
      showToast("No system votes available. Please buy more votes.", "warning");
      return;
    }

    const payload = {
      options: optionStats.map((option, index) => ({
        optionId: option.optionId,
        percentage: Number(percentages[index]) || 0,
        votes: voteDistribution[index] || 0,
      })),
    };

    try {
      setLoading(true);

      const response = await addAdminBulkVote(pollId, payload);
      setBulkVote(response.data);
      setPercentages(optionStats.map(() => "0"));
      fetchbulkVote();

      showToast(
        response?.data?.message || "Bulk votes added successfully!",
        "success",
      );
    } catch (error) {
      showToast(
        error.response?.data?.message || "Failed to add bulk votes",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBatch = async (voterKey) => {
    try {
      setLoading(true);

      const data = {
        voterKey: voterKey,
        voterType: "system",
      };

      const response = await deleteAdminBulkVote(pollId, data);
      setBulkVote(response.data);
      fetchbulkVote();

      showToast(
        response?.data?.message || "100 votes added successfully!",
        "success",
      );
    } catch (error) {
      showToast(
        error.response?.data?.message || "Failed to delete bulk votes",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-blue-500"></span>
        Loading poll options details...
      </div>
    );
  } else if (!optionStats?.length) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6">
        <h2 className="text-xl font-bold text-slate-800">
          Poll options not found
        </h2>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 text-indigo-600 font-medium"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600 mb-3"
            >
              <ArrowLeft size={16} />
              Back
            </button>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Add Bulk Votes
            </h1>

            <p className="text-slate-500 mt-1">
              Get up to 500 free votes across 100 lots. Need more votes?
              Purchase additional votes anytime.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-3 rounded-xl font-semibold">
            <Users size={20} />
            500 Free Votes
          </div>
        </div>
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-blue-500"></span>
            Loading poll options details...
          </div>
        ) : (
          <>
            {/* Bulk Upload History */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-6">
              <div className="flex flex-col sm:flex-row justify-between gap-3 mb-5">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    Bulk Upload History
                  </h2>

                  <p className="text-sm text-slate-500 mt-1">
                    Previously uploaded system votes.
                  </p>
                </div>

                <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl">
                  <p className="text-sm font-semibold">
                    {bulkVote?.limitSystemVotes} / {bulkVote?.total || 0}{" "}
                    Uploads
                  </p>

                  <p className="text-xs">
                    {bulkVote?.limitSystemVotes ?? 5} uploads remaining
                  </p>
                </div>
              </div>

              {bulkVote?.batches?.length > 0 ? (
                <>
                  <div className="space-y-4">
                    {bulkVote?.batches.map((batch, index) => (
                      <div
                        key={`${batch.voterKey}-${index}`}
                        className="border border-slate-200 rounded-xl p-4"
                      >
                        <div className="flex flex-col sm:flex-row justify-between gap-3">
                          <div>
                            <h3 className="font-semibold text-slate-800">
                              Bulk Upload #{bulkVote?.total - index}
                            </h3>

                            <p className="text-xs text-slate-400 mt-1 break-all">
                              Batch ID: {batch.voterKey}
                            </p>

                            <p className="text-xs text-slate-500 mt-2">
                              {new Date(batch.createdAt).toLocaleString()}
                            </p>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            {/* Total Votes */}
                            <div className="min-w-[100px] bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2 text-center">
                              <p className="text-xs font-medium text-emerald-600">
                                Total Votes
                              </p>
                              <p className="text-xl font-bold text-emerald-700">
                                {batch.count}
                              </p>
                            </div>

                            {/* Delete Button */}
                            <button
                              type="button"
                              onClick={() => handleDeleteBatch(batch.voterKey)}
                              disabled={loading}
                              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-red-200 bg-white text-red-600 hover:bg-red-50 hover:border-red-300 hover:text-red-700 font-semibold text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <Trash2 size={17} />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>

                        {/* Option-wise votes */}
                        <div className="mt-4 pt-3 border-t border-slate-100">
                          <p className="text-sm font-semibold text-slate-700 mb-2">
                            Vote Distribution
                          </p>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {Object.entries(batch.options).map(
                              ([optionId, count]) => {
                                const option = optionStats.find(
                                  (item) => item.optionId === optionId,
                                );

                                return (
                                  <div
                                    key={optionId}
                                    className="flex justify-between bg-slate-50 rounded-lg p-3 text-sm"
                                  >
                                    <span className="text-slate-600">
                                      {option?.text || "Unknown option"}
                                    </span>

                                    <span className="font-bold text-indigo-600">
                                      {count} votes
                                    </span>
                                  </div>
                                );
                              },
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  {bulkVote?.batches?.length > 0 && (
                    <div className="flex flex-col items-center gap-2 pt-4">
                      <p className="text-xs text-slate-500">
                        Showing {bulkVote.batches.length} of {bulkVote.total}{" "}
                        batches
                      </p>
                      {bulkVote.page < bulkVote.totalPages && (
                        <button
                          type="button"
                          onClick={() => fetchbulkVote(bulkVote.page + 1, true)}
                          disabled={loadingMore}
                          className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {loadingMore ? (
                            <span className="flex items-center gap-2">
                              <Loader2 size={16} className="animate-spin" />
                              Loading...
                            </span>
                          ) : (
                            "View More"
                          )}
                        </button>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-8 text-slate-400">
                  No previous bulk uploads found.
                </div>
              )}
            </div>

            {/* System Vote Limit */}
            {Number(bulkVote?.limitSystemVotes || 0) <= 0 ? (
              <div className="bg-white rounded-2xl border border-amber-200 shadow-sm overflow-hidden">
                <div className="p-6 sm:p-8 text-center">
                  <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                    <LockKeyhole size={30} />
                  </div>

                  <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mt-5">
                    System Vote Limit Reached
                  </h2>

                  <p className="text-sm sm:text-base text-slate-500 max-w-lg mx-auto mt-3 leading-relaxed">
                    You have used all your available system votes. Purchase
                    additional votes to continue distributing votes across your
                    poll options.
                  </p>

                  <div className="max-w-md mx-auto mt-6 bg-amber-50 border border-amber-100 rounded-xl p-4">
                    <p className="text-sm text-amber-700 font-medium">
                      Available System Votes
                    </p>

                    <p className="text-3xl font-bold text-amber-700 mt-1">
                      {bulkVote?.limitSystemVotes || 0}
                    </p>
                  </div>

                  {user.role !== "administrator" && (
                    <div className="flex flex-col sm:flex-row justify-center gap-3 mt-7">
                      <button
                        type="button"
                        onClick={() =>
                          router.push(`/admin/buy-votes/${pollId}`)
                        }
                        className="flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-lg shadow-indigo-200 transition"
                      >
                        <ShoppingCart size={18} />
                        Buy More Votes
                        <ArrowRight size={18} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <>
                {/* Poll Options */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  {/* Header */}
                  <div className="p-6 border-b border-slate-100">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h2 className="text-xl font-bold text-slate-800">
                          Vote Distribution
                        </h2>
                        <p className="text-sm text-slate-500 mt-1">
                          Distribute additional votes across your poll options.
                        </p>
                      </div>

                      <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl text-sm font-semibold">
                        {optionStats?.length} Options
                      </div>
                    </div>

                    {/* Percentage Progress */}
                    <div className="mt-6">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-slate-600">
                          Distribution Progress
                        </span>

                        <span
                          className={`text-sm font-bold ${
                            Math.abs(totalPercentage - 100) < 0.001
                              ? "text-emerald-600"
                              : "text-indigo-600"
                          }`}
                        >
                          {totalPercentage.toFixed(2)}%
                        </span>
                      </div>

                      <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            totalPercentage > 100
                              ? "bg-red-500"
                              : "bg-indigo-600"
                          }`}
                          style={{
                            width: `${Math.min(totalPercentage, 100)}%`,
                          }}
                        />
                      </div>

                      <p className="text-xs text-slate-400 mt-2">
                        {Math.abs(totalPercentage - 100) < 0.001
                          ? "Your distribution is ready to save."
                          : `${Math.max(0, 100 - totalPercentage).toFixed(2)}% remaining`}
                      </p>
                    </div>
                  </div>

                  {/* Options */}
                  <div className="divide-y divide-slate-100">
                    {optionStats?.map((option, index) => (
                      <div
                        key={option.optionId}
                        className="p-5 sm:p-6 hover:bg-slate-50/70 transition"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                          {/* Option Information */}
                          <div className="flex-1 flex items-center gap-3 min-w-0">
                            <div className="w-11 h-11 shrink-0 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                              {index + 1}
                            </div>

                            <div className="min-w-0">
                              <h3 className="font-semibold text-slate-800 break-words">
                                {option.text}
                              </h3>

                              <p className="text-sm text-slate-500 mt-1">
                                Existing votes: {option.votes}
                              </p>
                            </div>
                          </div>

                          {/* Percentage Input */}
                          <div className="w-full sm:w-36">
                            <label className="text-xs font-semibold text-slate-500 mb-2 block">
                              Distribution
                            </label>

                            <div className="relative">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                step="0"
                                value={percentages[index] ?? "0"}
                                onChange={(e) =>
                                  handlePercentageChange(index, e.target.value)
                                }
                                className="w-full border border-slate-200 bg-white rounded-xl px-4 py-3 pr-10 font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                                placeholder="0"
                              />

                              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium">
                                %
                              </span>
                            </div>
                          </div>

                          {/* New Votes */}
                          <div className="w-full sm:w-36 bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-center">
                            <p className="text-xs font-medium text-emerald-700">
                              Additional Votes
                            </p>

                            <p className="text-xl font-bold text-emerald-700 mt-1">
                              +{voteDistribution[index] || 0}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Summary Footer */}
                  <div className="bg-slate-50 border-t border-slate-100 p-5 sm:p-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white rounded-xl border border-slate-200 p-4">
                        <div className="flex items-center gap-2 text-slate-500 mb-2">
                          <span className="text-xs font-medium">
                            Total Additional Votes
                          </span>
                        </div>

                        <p className="text-2xl font-bold text-slate-900">
                          {bulkVote?.total}
                        </p>
                      </div>

                      <div className="bg-white rounded-xl border border-slate-200 p-4">
                        <div className="flex items-center gap-2 text-slate-500 mb-2">
                          <span className="text-xs font-medium">
                            Remaining Percentage
                          </span>
                        </div>

                        <p
                          className={`text-2xl font-bold ${
                            Math.abs(totalPercentage - 100) < 0.001
                              ? "text-emerald-600"
                              : "text-indigo-600"
                          }`}
                        >
                          {(100 - totalPercentage).toFixed(2)}%
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col-reverse sm:flex-row justify-between items-center gap-4 mt-6">
                  <button
                    type="button"
                    onClick={() => router.back()}
                    disabled={loading}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 font-semibold transition disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={
                      loading ||
                      Math.abs(totalPercentage - 100) > 0.001 ||
                      optionStats.length === 0
                    }
                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-lg shadow-indigo-200 transition disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Saving Votes...
                      </>
                    ) : (
                      <>
                        <Save size={18} />
                        Save Bulk Votes
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AddBulkVote;
