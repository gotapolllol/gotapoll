//src/pages/public/PollList.jsx

"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import Link from "next/link";

import { getActivePolls } from "@/api/poll.api";
import PollSlider from "@/components/poll/PollSlider";

const PollList = ({ compact = 2, viewMore = true }) => {
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pagation, setPagation] = useState({
    page: 1,
    limit: compact,
    totalPage: 1,
    loadingMore: false,
  });

  const fetchPolls = async (page = 1, limit = 2) => {
    try {
      const response = await getActivePolls(page, limit);
      setPolls([...polls, ...response?.data?.category] || []);
      setPagation(response?.data?.pagation);
    } catch {
      setError("Unable to load polls. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPolls();
  }, []);

  const handleViewMore = (page) => {
    fetchPolls(page + 1);
  };

  return (
    <section className="mx-auto max-w-7xl px-5 py-12">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <p className="mb-2 text-sm font-bold uppercase tracking-widest text-indigo-600">
            Community Polls
          </p>

          <h2 className="text-3xl font-black text-slate-900">
            {compact ? "Trending Polls" : "Explore Polls"}
          </h2>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-500">Loading polls...</div>
      ) : error ? (
        <div className="py-20 flex flex-col items-center justify-center text-center">
          <p className="text-red-600 mb-4">{error}</p>

          <button
            onClick={() => {
              setError("");
              setLoading(true);
              fetchPolls();
            }}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-semibold transition"
          >
            <RefreshCw size={18} />
            Refresh Page
          </button>
        </div>
      ) : polls.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 py-20 text-center">
          <h3 className="text-lg font-bold text-slate-800">
            No polls available
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            New polls will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-10">
            {Array.isArray(polls) &&
              polls.map((category) => {
                const categoryPolls = Array.isArray(category.polls)
                  ? category.polls
                  : [];

                const displayedPolls = compact
                  ? categoryPolls.slice(0, 3)
                  : categoryPolls;

                if (!displayedPolls.length) return null;

                return (
                  <section key={category._id}>
                    <div className="mb-5 flex items-center justify-between">
                      <h2 className="text-2xl font-bold text-slate-900">
                        {category.name}
                      </h2>

                      <Link
                        href={`/polls/category/${category._id}`}
                        className="text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline"
                      >
                        See More Polls →
                      </Link>
                    </div>

                    <PollSlider displayedPolls={displayedPolls} />
                  </section>
                );
              })}
          </div>
          {/* View More */}
          {viewMore && (pagation.page < pagation.totalPage) && (
            <div className="mt-10 flex justify-center">
              <button
                onClick={() => {
                  handleViewMore(pagation.page);
                }}
                disabled={pagation?.loadingMore}
                className="rounded-lg bg-blue-600 px-8 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {pagation?.loadingMore ? "Loading..." : "View More Polls"}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default PollList;
