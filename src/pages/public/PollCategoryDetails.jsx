//src/pages/public/PollCategoryDetails.jsx

"use client";

import React, { useEffect, useState } from "react";

import {
  useParams,
} from "next/navigation";

import Link from "next/link";

import { getCategoryPolls } from "@/api/poll.api";

import PollCard from "@/components/poll/PollCard";

import GoogleAd from "@/components/ads/GoogleAd";

const getPollsPerPage = () =>
  window.innerWidth < 768 ? 2 : 6;

const PollCategoryDetails = () => {
  const { categoryId } = useParams();

  const [pollsPerPage, setPollsPerPage] = useState(getPollsPerPage);

  const [data, setData] = useState({
    polls: [],
    category: {},
    totalPolls: 0,
    limit: pollsPerPage,
    page: 1,
    search: "",
  });

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [adPositions, setAdPositions] = useState([]);
  const [search, setSearch] = useState("");

  // Responsive page size
  useEffect(() => {
    const handleResize = () => {
      setPollsPerPage(getPollsPerPage());
    };

    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Generate random ad positions
  const getRandomAdPositions = (startIndex, pollCount) => {
    const positions = new Set();

    const adsCount = Math.floor(pollCount / 2);

    // Available positions are after each poll except
    // the first poll of the entire collection.
    const availablePositions = [];

    for (let i = 0; i < pollCount; i++) {
      const position = startIndex + i;

      if (position > 0) {
        availablePositions.push(position);
      }
    }

    // Shuffle positions
    for (let i = availablePositions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));

      [availablePositions[i], availablePositions[j]] = [
        availablePositions[j],
        availablePositions[i],
      ];
    }

    // Select unique random positions
    availablePositions
      .slice(0, adsCount)
      .forEach((position) => positions.add(position));

    return [...positions];
  };

  // Fetch category polls
  useEffect(() => {
    if (!categoryId) return;

    let isMounted = true;

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getCategoryPolls(
          categoryId,
          1,
          pollsPerPage,
          search.trim()
        );

        if (!isMounted) return;

        const result = response?.data || {};
        const polls = result.polls || [];

        setData({
          polls,
          category: result.category || {},
          totalPolls: result.totalPolls || 0,
          limit: pollsPerPage,
          page: 1,
          search: search.trim(),
        });

        // Generate random ad positions
        setAdPositions(
          getRandomAdPositions(0, polls.length)
        );

      } catch (err) {
        if (!isMounted) return;

        console.error("Error fetching category polls:", err);
        setError("Unable to load polls. Please try again.");

      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }, 500);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [categoryId, search, pollsPerPage]);

  // Load more polls
  const handleViewMore = async () => {
    if (
      loadingMore ||
      data.polls.length >= data.totalPolls
    ) {
      return;
    }

    try {
      setLoadingMore(true);
      setError("");

      const nextPage = data.page + 1;

      const response = await getCategoryPolls(
        categoryId,
        nextPage,
        pollsPerPage,
        search.trim()
      );

      const result = response?.data || {};
      const newPolls = result.polls || [];

      if (!newPolls.length) return;

      const currentLength = data.polls.length;

      setData((prev) => ({
        ...prev,
        polls: [...prev.polls, ...newPolls],
        totalPolls: result.totalPolls ?? prev.totalPolls,
        page: nextPage,
      }));

      // Generate random positions for newly loaded polls
      const newAdPositions = getRandomAdPositions(
        currentLength,
        newPolls.length
      );

      setAdPositions((prev) => [
        ...prev,
        ...newAdPositions,
      ]);

    } catch (err) {
      console.error("Error loading more polls:", err);
      setError("Unable to load more polls. Please try again.");

    } finally {
      setLoadingMore(false);
    }
  };

  // Loading
  if (loading) {
    return (
      <div className="py-20 text-center">
        <p className="text-slate-500">Loading polls...</p>
      </div>
    );
  }

  // Error
  if (error && !data.polls.length) {
    return (
      <div className="py-20 text-center text-red-500">
        {error}
      </div>
    );
  }

  // Empty state
  if (!data.polls.length) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-xl font-semibold">
          No polls found
        </h2>

        <Link
          href="/polls"
          className="mt-4 inline-block text-blue-600 hover:underline"
        >
          Go Home
        </Link>
      </div>
    );
  }

  const displayedPolls = data.polls;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">

      {/* Category Heading */}
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <Link
            href="/polls"
            className="mb-3 inline-block text-sm text-blue-600 hover:underline"
          >
            ← Back to Categories
          </Link>

          <h1 className="text-3xl font-bold text-slate-900">
            {data.category?.name || "Category Polls"}
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Showing {displayedPolls.length} of {data.totalPolls} polls
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:max-w-xs">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search polls..."
            className="w-full rounded-lg border border-slate-300 bg-white py-3 pl-10 pr-10 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          <svg
            className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <circle cx="11" cy="11" r="7" strokeWidth="2" />
            <path
              d="m16 16 4 4"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Polls and Random Ads */}
      <div className="grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">

        {displayedPolls.map((poll, index) => (
          <React.Fragment key={`${poll._id}-${index}`}>

            {/* Poll Card */}
            <div className="min-w-0 h-full">
              <Link
                href={`/polls/${poll._id}`}
                className="block h-full"
              >
                <PollCard poll={poll} />
              </Link>
            </div>

            {/* Random Advertisement */}
            {adPositions.includes(index) && (
              <div
                key={`ad-${index}`}
                className="min-w-0 flex items-center justify-center"
              >
                <GoogleAd
                  slot="6355419"
                  format="mediumRectangle"
                  className="w-full"
                />
              </div>
            )}

          </React.Fragment>
        ))}

      </div>

      {/* API Error */}
      {error && (
        <p className="mt-5 text-center text-sm text-red-500">
          {error}
        </p>
      )}

      {/* View More */}
      {displayedPolls.length < data.totalPolls && (
        <div className="mt-10 flex justify-center">
          <button
            onClick={handleViewMore}
            disabled={loadingMore}
            className="rounded-lg bg-blue-600 px-8 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loadingMore ? "Loading..." : "View More Polls"}
          </button>
        </div>
      )}

    </div>
  );
};

export default PollCategoryDetails;