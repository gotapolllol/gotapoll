//src/pages/admin/PollDashbord.jsx

"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import axios from "axios";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import {
  Vote,
  UserCheck,
  UserRound,
  RefreshCw,
  CalendarDays,
  BarChart3,
  Clock,
  ArrowLeft,
  Settings,
  Plus,
  Eye,
  Search,
} from "lucide-react";

import useAuth from "@/hooks/useAuth";

import PollSettingsModal from "@/components/poll/PollSettingsModal";
import FormatNumber from "@/components/poll/FormatNumber";
import { getPollDetails } from "@/api/voteRequest.api";
import { getAdminPollVoteStats } from "@/api/adminVote.api";
import PollSEOKeywords from "@/components/poll/PollSEOKeywords";

const COLORS = [
  "#6366f1",
  "#06b6d4",
  "#f59e0b",
  "#10b981",
  "#ec4899",
  "#8b5cf6",
];

const PollDashbord = () => {
  const params = useParams();
  const pollId = params?.pollId;

  const { user } = useAuth();
  const router = useRouter();

  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [popup, setPopup] = useState({
    open: false,
    data: {},
    loading: false,
    source: "",
  });

  const fetchStatistics = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminPollVoteStats(pollId);
      if (response.success) {
        setStatistics(response.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load poll statistics");
    } finally {
      setLoading(false);
    }
  };

  // console.log(statistics)

  useEffect(() => {
    fetchStatistics();
  }, [pollId]);

  if (loading && !statistics) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin text-indigo-600 mx-auto" />
          <p className="mt-3 text-slate-500">Loading poll statistics...</p>
        </div>
      </div>
    );
  }

  if (error && !statistics) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-5">
        <div className="bg-white rounded-2xl p-8 shadow-sm text-center max-w-md w-full">
          <p className="text-red-500 font-semibold">{error}</p>

          <button
            onClick={fetchStatistics}
            className="mt-5 bg-indigo-600 text-white px-5 py-2 rounded-lg"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!statistics) return null;

  const { poll, overview, optionStats, votingActivity } = statistics;

  const handleOpenPollPopup = async () => {
    setPopup({ open: true, data: {}, loading: true, source: "bulkVote" });

    try {
      const response = await getPollDetails(pollId);

      const data = response?.data || {};

      setPopup((prev) => ({
        ...prev,
        data: { ...data, pollName: poll.title },
        loading: false,
      }));
    } catch (error) {
      setPopup((prev) => ({ ...prev, loading: false }));
      console.error("Error fetching poll details:", error);
    }
  };


  const statCards = [
    {
      title: "Total Votes",
      value: overview.totalVotes,
      icon: Vote,
      color: "bg-indigo-100 text-indigo-600",
    },
    {
      title: "Registered Users",
      value: overview.registeredVotes,
      icon: UserCheck,
      color: "bg-emerald-100 text-emerald-600",
    },
    {
      title: "Guest Voters",
      value: overview.guestVotes,
      icon: UserRound,
      color: "bg-amber-100 text-amber-600",
    },
    {
      title: "System Votes",
      value: overview.systemVotes,
      icon: Settings,
      color: "bg-purple-100 text-purple-600",
    },
  ];

  const pieData = optionStats.map((option) => ({
    name: option.text,
    value: option.votes,
  }));

  const neverExpires = !poll.expiresAt;
  const expired = !neverExpires && new Date(poll.expiresAt) <= new Date();

  return (
    <>
      <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <button
                onClick={() => router.push("/admin/polls")}
                className="flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600 mb-3"
              >
                <ArrowLeft size={16} />
                Back to Polls
              </button>

              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Poll Analytics
              </h1>

              <p className="text-slate-500 mt-1">
                Monitor and analyze your poll performance.
              </p>
            </div>

            <div className="flex items-center gap-3">
              {user?.role == "administrator" && (
                <button
                  onClick={handleOpenPollPopup}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 transition"
                  title="View poll details"
                >
                  <Eye size={20} />
                </button>
              )}
              {!expired &&
                statistics?.poll?.visibility === "public" &&
                statistics?.poll?.isActive && (
                  <button
                    onClick={() => {
                      setPopup({
                        open: true,
                        data: poll,
                        loading: true,
                        source: "seoKeywords",
                      });
                    }}
                    className="flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-700 hover:to-teal-700 text-white px-5 py-3 rounded-xl font-semibold transition shadow-sm shadow-teal-200"
                  >
                    <Search size={17} />
                    SEO Keywords
                  </button>
                )}

              {!expired &&
                statistics?.poll?.visibility === "public" &&
                statistics?.poll?.isActive && (
                  <button
                    onClick={() => {
                      router.push(`/admin/bulkvote/${pollId}`);
                    }}
                    className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-xl font-semibold transition shadow-sm"
                  >
                    <Plus size={17} />
                    Add Bulk Vote
                  </button>
                )}

              <button
                onClick={fetchStatistics}
                disabled={loading}
                className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl transition disabled:opacity-60"
              >
                <RefreshCw
                  size={17}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>

          {/* Poll Information */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-indigo-50 text-indigo-700">
                    {poll.pollType.toUpperCase()} POLL
                  </span>

                  <span
                    className={`text-xs font-semibold px-3 py-1 rounded-full ${
                      poll.isActive && (neverExpires || !expired)
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-600"
                    }`}
                  >
                    {poll.isActive && (neverExpires || !expired)
                      ? "Active"
                      : "Inactive"}
                  </span>

                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-600">
                    {poll.visibility}
                  </span>
                </div>

                <h2 className="text-xl font-bold text-slate-900">
                  {poll.title}
                </h2>

                <p className="text-sm text-slate-500 mt-2">
                  {poll.description || "No description available"}
                </p>
              </div>

              <div className="text-sm text-slate-500 space-y-2">
                <div className="flex items-center gap-2">
                  <CalendarDays size={16} />
                  Created: {new Date(poll.createdAt).toLocaleDateString()}
                </div>

                <div className="flex items-center gap-2">
                  <Clock size={16} />
                  Expires:{" "}
                  {poll.expiresAt == null
                    ? "Infinite"
                    : new Date(poll.expiresAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>

          {/* Overview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {statCards.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div
                  key={index}
                  className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500">{stat.title}</p>

                      <h3 className="text-3xl font-bold text-slate-900 mt-2">
                        <FormatNumber number={stat.value} />
                      </h3>
                    </div>

                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}
                    >
                      <Icon size={23} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pie Chart */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="mb-5">
                <h3 className="font-bold text-slate-900 text-lg">
                  Vote Distribution
                </h3>
                <p className="text-sm text-slate-500">
                  Votes received by each option
                </p>
              </div>

              <div className="h-80">
                {overview.totalVotes > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={105}
                        innerRadius={60}
                        paddingAngle={3}
                      >
                        {pieData.map((entry, index) => (
                          <Cell
                            key={index}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>

                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-slate-400">
                    No votes available yet
                  </div>
                )}
              </div>
            </div>

            {/* Activity Chart */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="mb-5">
                <h3 className="font-bold text-slate-900 text-lg">
                  Voting Activity
                </h3>
                <p className="text-sm text-slate-500">Daily voting trends</p>
              </div>

              <div className="h-80">
                {votingActivity.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={votingActivity}>
                      <defs>
                        <linearGradient
                          id="voteGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#6366f1"
                            stopOpacity={0.3}
                          />
                          <stop
                            offset="95%"
                            stopColor="#6366f1"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>

                      <CartesianGrid strokeDasharray="3 3" vertical={false} />

                      <XAxis dataKey="date" tick={{ fontSize: 11 }} />

                      <YAxis allowDecimals={false} />

                      <Tooltip />

                      <Area
                        type="monotone"
                        dataKey="votes"
                        stroke="#6366f1"
                        strokeWidth={3}
                        fill="url(#voteGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-slate-400">
                    No activity available yet
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Option Results */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-slate-900">
                Option-wise Results
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                Detailed breakdown of all poll options
              </p>
            </div>

            <div className="space-y-6">
              {optionStats.map((option, index) => (
                <div key={option.optionId}>
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-8 h-8 shrink-0 rounded-lg flex items-center justify-center text-white text-sm font-bold"
                        style={{
                          backgroundColor: COLORS[index % COLORS.length],
                        }}
                      >
                        {index + 1}
                      </span>

                      <div className="min-w-0">
                        <h4 className="font-semibold text-slate-800 truncate">
                          {option.text}
                        </h4>
                        <p className="text-xs text-slate-400">
                          {option.votes} votes
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-bold text-slate-900">
                        {option.votes !== 0
                          ? (
                              (option.votes / overview.totalVotes) *
                              100
                            ).toFixed(0) || 0
                          : 0}
                        %
                      </p>
                    </div>
                  </div>

                  <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${
                          overview.totalVotes > 0
                            ? (option.votes / overview.totalVotes) * 100
                            : 0
                        }%`,
                        backgroundColor: COLORS[index % COLORS.length],
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Summary */}
          <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-5">
            <div className="flex items-center gap-3">
              <BarChart3 className="text-indigo-600" size={24} />

              <div>
                <h3 className="font-bold text-indigo-900">
                  Poll Performance Summary
                </h3>

                <p className="text-sm text-indigo-700 mt-1">
                  {overview.totalVotes} total votes received across{" "}
                  {overview.totalOptions} options.
                  {overview.totalVotes > 0
                    ? ` The leading option is ${
                        [...optionStats].sort((a, b) => b.votes - a.votes)[0]
                          ?.text
                      }.`
                    : " Waiting for the first vote."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {popup?.source === "bulkVote" && (
        <PollSettingsModal popup={popup} setPopup={setPopup} pollId={pollId} />
      )}

      {popup?.source === "seoKeywords" && (
        <PollSEOKeywords popup={popup} setPopup={setPopup} pollId={pollId} />
      )}
    </>
  );
};

export default PollDashbord;
