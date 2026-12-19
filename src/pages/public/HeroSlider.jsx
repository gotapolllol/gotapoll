//src/pages/public/HeroSlider.jsx

"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Vote, ArrowRight, Users, BarChart3 } from "lucide-react";
import { getDashboardPolls } from "@/api/poll.api";
import useAuth from "@/hooks/useAuth";

// Static slides
const slides = [
  {
    type: "local",
    icon: Vote,
    badge: "Your opinion matters",
    title: "Every Vote Has A",
    highlight: "Voice That Matters.",
    description:
      "Explore exciting polls, share your opinion, and discover what people really think.",
    button: "Explore Polls",
    link: "/polls",
  },
];

export default function HeroSlider({ setLoginOpen }) {
  const { user } = useAuth();
  const [activeSlide, setActiveSlide] = useState(0);
  const [polls, setPolls] = useState([]);
  const [showAllOptions, setShowAllOptions] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  // Fetch dashboard polls
  useEffect(() => {
    const getDashboardData = async () => {
      try {
        const response = await getDashboardPolls();
        setPolls(response.data || []);
      } catch (error) {
        console.error("Unable to load dashboard polls:", error);
      }
    };

    getDashboardData();
  }, []);

  // Combine static and API slides
  const allSlides = useMemo(() => {
    const apiSlides = polls.map((poll) => ({
      type: "api",
      poll,
    }));

    return [...slides, ...apiSlides];
  }, [polls]);

  // Keep active slide within available slides
  useEffect(() => {
    setActiveSlide((prev) => Math.min(prev, allSlides.length - 1));
  }, [allSlides.length]);

  // Automatic slider
  useEffect(() => {
    if (allSlides.length <= 1) return;

    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % allSlides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [allSlides.length]);

  const slide = allSlides[activeSlide];

  if (!slide) return null;

  const isApiSlide = slide.type === "api";

  // Dynamic background colors
  const poll = isApiSlide ? slide.poll : null;

  const bgColor = isApiSlide ? poll.bgColor || "#4F46E5" : "#1e1b4b";

  const fontColor = isApiSlide ? poll.fontColor || "#FFFFFF" : "#FFFFFF";

  const totalVotes = poll?.totalVote || 0;

  const words = poll?.description?.split(/\s+/) || [];
  const shouldTruncate = words.length > 40;

  const description = isExpanded
    ? poll.description
    : words.slice(0, 40).join(" ");

  return (
    <section
      className="relative -mx-5 overflow-hidden px-5 py-[80px] transition-colors duration-500"
      style={{
        backgroundColor: bgColor,
        color: fontColor,
      }}
    >
      {/* Background decorations */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

        <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-black/10 blur-3xl" />

        {isApiSlide && (
          <div className="absolute right-10 top-10 opacity-10">
            <BarChart3 size={180} />
          </div>
        )}
      </div>

      {/* Main slider content */}
      <div
        key={`${slide.type}-${activeSlide}`}
        className="animate-fade-in relative z-10 mx-auto flex min-h-[400px] max-w-7xl flex-col justify-center pb-12"
      >
        {/* ================================= */}
        {/* API POLL SLIDE */}
        {/* ================================= */}

        {isApiSlide ? (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-8 lg:gap-12">
              
              {/* LEFT SIDE - Poll Information */}
              <div className="col-span-1 lg:col-span-7 w-full min-w-0">
                {/* Category badge */}
                <div className="mb-6 flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/10 px-4 py-2 text-sm font-semibold backdrop-blur-md">
                    <BarChart3 size={16} />
                    {poll.categoryName || "Trending Poll"}
                  </span>

                  <span className="rounded-full bg-white/20 px-3 py-1.5 text-xs font-bold uppercase tracking-wider">
                    Featured Poll
                  </span>
                </div>

                {/* Poll title */}
                <h1 className="max-w-4xl text-3xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                  {poll.title}
                </h1>

                {/* Description */}
                <p className="mt-4 max-w-2xl whitespace-pre-line leading-7 opacity-80">
                  {description}
                  {shouldTruncate && !isExpanded && "..."}
                </p>

                {shouldTruncate && (
                  <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="mt-2 text-sm font-semibold text-blue-600 hover:underline"
                  >
                    {isExpanded ? "View Less" : "View More"}
                  </button>
                )}

                {/* Total votes */}
                <div className="mt-7 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 backdrop-blur-md">
                    <Users size={21} />
                  </div>

                  <div>
                    <p className="text-xl font-black">
                      {totalVotes.toLocaleString()}
                    </p>

                    <p className="text-xs opacity-80">Total Votes</p>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    href={`/polls/${poll._id}`}
                    className="group inline-flex items-center justify-center gap-3 rounded-xl bg-white px-7 py-3.5 font-extrabold shadow-xl transition duration-300 hover:-translate-y-1 hover:shadow-2xl"
                    style={{ color: bgColor }}
                  >
                    Vote Now
                    <ArrowRight
                      size={19}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </Link>

                  {!user && (
                    <button
                      onClick={() => setLoginOpen(true)}
                      className="rounded-xl border border-white/40 bg-black/10 px-7 py-3.5 font-bold backdrop-blur-md transition hover:bg-white/20"
                    >
                      Join Gotapoll
                    </button>
                  )}
                </div>
              </div>

              {/* RIGHT SIDE - Poll Results */}
              {/* Hidden on mobile, visible on desktop */}
              <div className="hidden lg:block lg:col-span-5 w-full min-w-0">
                {/* Poll Results Header */}
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h3 className="text-lg font-bold">Poll Results</h3>

                  <span className="shrink-0 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
                    {poll.options?.length || 0} Options
                  </span>
                </div>

                {/* Poll Options */}
                <div className="space-y-4">
                  {(showAllOptions
                    ? poll.options
                    : poll.options?.slice(0, 2)
                  )?.map((option, index) => {
                    const voteCount = option.voteCount || 0;

                    const percentage =
                      totalVotes > 0
                        ? Math.round((voteCount / totalVotes) * 100)
                        : 0;

                    return (
                      <div
                        key={option._id}
                        className="relative overflow-hidden rounded-2xl border border-white/30 bg-black/10 p-4 sm:p-5 shadow-lg backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:bg-black/20"
                      >
                        <div
                          className="absolute inset-y-0 left-0 bg-white/10 transition-all duration-1000"
                          style={{ width: `${percentage}%` }}
                        />

                        <div className="relative z-10">
                          <div className="mb-5 flex items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20 text-sm font-bold">
                                {index + 1}
                              </span>

                              <span className="break-words font-bold sm:text-lg">
                                {option.text}
                              </span>
                            </div>

                            <span className="shrink-0 text-xl sm:text-2xl font-black">
                              {percentage}%
                            </span>
                          </div>

                          {/* Progress bar */}
                          <div className="h-3 overflow-hidden rounded-full bg-black/20">
                            <div
                              className="h-full rounded-full bg-white transition-all duration-1000"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>

                          {/* Vote count */}
                          <div className="mt-3 flex justify-between gap-2 text-xs opacity-80">
                            <span>Votes received</span>

                            <span className="font-bold">
                              {voteCount.toLocaleString()} votes
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Show More / Show Less */}
                {poll.options?.length > 2 && (
                  <button
                    type="button"
                    onClick={() => setShowAllOptions((prev) => !prev)}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-bold backdrop-blur-md transition hover:bg-white/20"
                  >
                    {showAllOptions
                      ? "Show Less"
                      : `Show More (${poll.options.length - 2})`}

                    <ArrowRight
                      size={16}
                      className={`transition-transform ${
                        showAllOptions ? "-rotate-90" : "rotate-90"
                      }`}
                    />
                  </button>
                )}

                {/* Total Participation */}
                <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-white/20 bg-black/10 px-4 py-3">
                  <span className="text-sm opacity-80">
                    Total participation
                  </span>

                  <span className="font-bold">
                    {totalVotes.toLocaleString()} votes
                  </span>
                </div>
             
              </div>
              
            </div>
          </>
        ) : (
          /* ================================= */
          /* STATIC LOCAL SLIDE */
          /* ================================= */

          <>
            <span className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm">
              <slide.icon size={16} />
              {slide.badge}
            </span>

            <h1 className="max-w-3xl min-h-[2.4em] text-4xl font-black leading-tight sm:text-6xl">
              {slide.title}

              <span className="text-indigo-400"> {slide.highlight}</span>
            </h1>

            <p className="mt-4 max-w-xl min-h-[56px] text-lg leading-8 text-indigo-200">
              {slide.description}
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href={slide.link}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 font-bold !text-indigo-950 shadow-md transition hover:bg-indigo-100"
              >
                {slide.button}

                <ArrowRight size={18} />
              </Link>

              {!user && (
                <button
                  onClick={() => setLoginOpen(true)}
                  className="rounded-xl border border-white/30 px-6 py-3 font-semibold transition hover:bg-white/10"
                >
                  Join Gotapoll
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {/* Slider indicators */}
      {allSlides.length > 1 && (
        <div className="absolute bottom-6 left-5 z-20 flex gap-2 sm:left-10">
          {allSlides.map((item, index) => (
            <button
              key={item.type === "api" ? item.poll._id : `local-${index}`}
              onClick={() => setActiveSlide(index)}
              className={`h-2 rounded-full transition-all duration-300 ${
                activeSlide === index
                  ? "w-8 bg-white"
                  : "w-2 bg-white/40 hover:bg-white/70"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
