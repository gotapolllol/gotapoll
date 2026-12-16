//src/pages/public/PollDetails.jsx

"use client";

import { useEffect, useState } from "react";

import { useRouter } from "next/navigation";

import {
  Clock,
  Users,
  CheckCircle2,
  BarChart3,
  Lock,
  ArrowLeft,
  Share2,
  Check,
} from "lucide-react";

import { getPublicPoll, submitVote } from "@/api/poll.api";

import useAuth from "@/hooks/useAuth";

import { getFingerprint } from "@/utils/fingerprint";

import Login from "./Login";

import getDeviceInfo from "@/utils/getDeviceInfo";

import GoogleAd from "@/components/ads/GoogleAd";

import FormatNumber from "@/components/poll/FormatNumber";
import config from "@/config/config";

const PollDetails = ({ pollId }) => {
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const deviceInfo = getDeviceInfo();

  const [poll, setPoll] = useState(null);
  const [selectedOption, setSelectedOption] = useState("");
  const [fingerprintId, setFingerprintId] = useState("");
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [error, setError] = useState("");
  const [loginOpen, setLoginOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const fetchPoll = async () => {
    try {
      const fingerprint = await getFingerprint();
      setFingerprintId(fingerprint);

      const response = await getPublicPoll(
        pollId,
        fingerprint,
        deviceInfo.platform,
      );

      const pollData = response.data;

      setPoll(pollData);

      // Check whether current voter has already voted
      const voter = pollData.voterInfo;

      const hasVoted =
        voter &&
        (voter.voterKey === fingerprint ||
          (pollData.API_ipAddress === voter.ipAddress &&
            voter.platform === deviceInfo.platform) ||
          (isAuthenticated &&
            user?._id &&
            voter.userId?.toString() === user._id.toString()));

      if (hasVoted) {
        setSelectedOption(voter.optionId);
      }
    } catch (err) {
      setError("Unable to load this poll.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPoll();
  }, [pollId]);

  const handleVote = async () => {
    if (!selectedOption || !poll) return;

    setVoting(true);
    setError("");

    try {
      await submitVote(
        poll._id,
        selectedOption,
        fingerprintId,
        user?._id || null,
        deviceInfo.platform,
      );

      await fetchPoll();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to submit your vote.");
    } finally {
      setVoting(false);
    }
  };

  const handleShare = async () => {
    const shareUrl = `${config?.APP_URL}/polls/${pollId}`;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        // Fallback for HTTP and unsupported browsers
        const textArea = document.createElement("textarea");

        textArea.value = shareUrl;
        textArea.style.position = "fixed";
        textArea.style.left = "-9999px";

        document.body.appendChild(textArea);

        textArea.focus();
        textArea.select();

        const successful = document.execCommand("copy");

        document.body.removeChild(textArea);

        if (!successful) {
          throw new Error("Copy failed");
        }
      }

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error("Unable to copy link:", error);
      alert("Unable to copy link. Please copy it manually:\n" + shareUrl);
    }
  };

  if (loading) {
    return (
      <div className="py-32 text-center text-slate-500">Loading poll...</div>
    );
  }

  if (!poll) {
    return <div className="py-32 text-center">{error || "Poll not found"}</div>;
  }

  const neverExpires = !poll.expiresAt;
  const expired = !neverExpires && new Date(poll.expiresAt) <= new Date();

  const words = poll.description?.split(/\s+/) || [];
  const shouldTruncate = words.length > 40;

  const description = isExpanded
    ? poll.description
    : words.slice(0, 40).join(" ");

  return (
    <>
      <div className="mx-auto max-w-7xl px-5 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* LEFT: POLL CONTENT */}
          <div className="lg:col-span-9">
            {/* Poll Header */}
            <div
              className="overflow-hidden rounded-3xl p-7 shadow-xl sm:p-10"
              style={{
                backgroundColor: poll.bgColor || "#312E81",
                color: poll.fontColor || "#FFFFFF",
              }}
            >
              <div className="mb-8 flex items-center justify-between gap-2">
                {/* Back Button */}
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="flex shrink-0 items-center gap-1.5 rounded-full bg-white/20 px-3 py-2 text-xs font-bold transition hover:bg-white/30 sm:gap-2 sm:px-4"
                >
                  <ArrowLeft size={16} />
                  Back
                </button>

                {/* Share and Votes */}
                <div className="flex items-center gap-2 sm:gap-4">
                  {/* Share Button */}
                  <button
                    type="button"
                    onClick={handleShare}
                    className="flex shrink-0 items-center gap-1.5 rounded-full bg-white/20 px-3 py-2 text-xs font-bold transition hover:bg-white/30 sm:gap-2 sm:px-4"
                  >
                    {copied ? (
                      <>
                        <Check size={15} />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Share2 size={15} />
                        <span>Share</span>
                      </>
                    )}
                  </button>

                  {/* Votes */}
                  <span className="flex shrink-0 items-center gap-1.5 text-xs opacity-80 sm:gap-2 sm:text-sm">
                    <Users size={16} />
                    <FormatNumber number={poll.totalVotes || 0} /> Votes
                  </span>
                </div>
              </div>

              <h1 className="text-3xl font-black sm:text-4xl">{poll.title}</h1>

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

              <div className="mt-6 flex items-center gap-2 text-xs opacity-75">
                <Clock size={15} />
                {neverExpires
                  ? "Infinite"
                  : `Expires: ${new Date(poll.expiresAt).toLocaleString()}`}
              </div>

              {/* Voting Type Information */}
              {poll.pollType === "email" && !user && (
                <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-blue-800">
                    <Lock size={17} />
                    User-Based Voting
                  </div>

                  <p className="mt-2 text-sm text-blue-700">
                    This poll requires users to log in before voting. Guests
                    must log in to participate, while authenticated users can
                    vote.
                  </p>
                </div>
              )}
            </div>

            {/* Mobile Advertisement - 970 x 90 */}
            <div className="block md:hidden my-6 w-full overflow-hidden">
              <GoogleAd format="largeLeaderboard" className="w-full" />
            </div>

            {/* PART 1: Voting Section */}
            <div
              className="mt-8 rounded-2xl border p-6"
              style={{
                backgroundColor: poll.bgColor || "#FFFFFF",
                color: poll.fontColor || "#000000",
                borderColor: poll.fontColor || "#E2E8F0",
              }}
            >
              <h2
                className="mb-2 text-xl font-bold"
                style={{ color: poll.fontColor || "#0F172A" }}
              >
                Cast Your Vote
              </h2>

              <p
                className="mb-6 text-sm"
                style={{ color: poll.fontColor || "#64748B", opacity: 0.75 }}
              >
                Select your preferred option.
              </p>

              {/* Voting Options */}
              <div
                className={`space-y-3 ${
                  poll.pollType === "email" && !user
                    ? "pointer-events-none"
                    : ""
                }`}
              >
                {poll.options.map((option) => {
                  const isSelected = selectedOption === option._id;

                  return (
                    <label
                      key={option._id}
                      className={`flex items-center gap-3 rounded-xl border p-4 transition ${
                        expired ? "cursor-not-allowed" : "cursor-pointer"
                      }`}
                      style={{
                        backgroundColor: isSelected
                          ? `${poll.fontColor || "#4F46E5"}15`
                          : "transparent",
                        borderColor: isSelected
                          ? poll.fontColor || "#4F46E5"
                          : `${poll.fontColor || "#E2E8F0"}50`,
                      }}
                    >
                      <input
                        type="radio"
                        name="pollOption"
                        value={option._id}
                        checked={isSelected}
                        onChange={() => setSelectedOption(option._id)}
                        disabled={
                          expired ||
                          voting ||
                          (poll.pollType === "email" && !user)
                        }
                        className="h-5 w-5"
                        style={{
                          accentColor: poll.fontColor || "#4F46E5",
                        }}
                      />

                      <span
                        className="flex-1 text-sm font-semibold"
                        style={{ color: poll.fontColor || "#1E293B" }}
                      >
                        {option.text}
                      </span>

                      <span
                        className="rounded-full px-3 py-1 text-xs font-bold"
                        style={{
                          backgroundColor: `${poll.fontColor || "#64748B"}15`,
                          color: poll.fontColor || "#334155",
                        }}
                      >
                        <FormatNumber number={option.totalVotes || 0} /> votes
                      </span>

                      {isSelected && (
                        <CheckCircle2
                          size={19}
                          style={{ color: poll.fontColor || "#4F46E5" }}
                        />
                      )}
                    </label>
                  );
                })}
              </div>

              {/* Submit Vote */}
              {!expired && (
                <button
                  onClick={handleVote}
                  disabled={
                    !selectedOption ||
                    voting ||
                    (poll.pollType === "email" && !user)
                  }
                  className={`mt-6 w-full rounded-xl py-4 font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    poll.pollType === "email" && !user
                      ? "blur-sm pointer-events-none"
                      : ""
                  }`}
                  style={{
                    backgroundColor: poll.fontColor || "#4F46E5",
                    color: poll.bgColor || "#FFFFFF",
                  }}
                >
                  {voting ? "Submitting..." : "Submit My Vote"}
                </button>
              )}

              {/* Login Overlay Message */}
              {poll.pollType === "email" && !user && (
                <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 p-5 text-center">
                  <Lock size={28} className="mx-auto mb-2 text-blue-600" />

                  <p className="text-sm font-bold text-blue-800">
                    Login Required to Vote
                  </p>

                  <p className="mt-2 text-sm text-blue-700">
                    Please log in to view and participate in this poll.
                  </p>

                  <button
                    onClick={() => setLoginOpen(true)}
                    className="mt-4 inline-block rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    Login to Vote
                  </button>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <p className="mt-4 rounded-xl bg-red-50 p-4 text-center text-sm text-red-600">
                  {error}
                </p>
              )}

              {/* Expired Message */}
              {expired && (
                <p className="mt-5 text-center text-sm font-semibold text-red-500">
                  This poll has expired. Voting is closed.
                </p>
              )}
            </div>

            {/* Mobile Advertisement - 970 x 90 */}
            <div className="block md:hidden my-6 w-full overflow-hidden">
              <GoogleAd format="largeLeaderboard" className="w-full" />
            </div>

            {/* PART 2: Results Section */}
            <div
              className="mt-8 rounded-2xl border p-6"
              style={{
                backgroundColor: poll.bgColor || "#FFFFFF",
                color: poll.fontColor || "#000000",
                borderColor: poll.fontColor || "#E2E8F0",
              }}
            >
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2
                    className="text-xl font-bold"
                    style={{ color: poll.fontColor || "#0F172A" }}
                  >
                    Poll Results
                  </h2>

                  <p
                    className="mt-1 text-sm"
                    style={{
                      color: poll.fontColor || "#64748B",
                      opacity: 0.75,
                    }}
                  >
                    Current voting statistics
                  </p>
                </div>

                <BarChart3
                  size={23}
                  style={{ color: poll.fontColor || "#4F46E5" }}
                />
              </div>

              <div className="space-y-6">
                {poll.options.map((option) => {
                  const votes = option.totalVotes || 0;

                  const percentage = poll.totalVotes
                    ? Math.round((votes / poll.totalVotes) * 100)
                    : 0;

                  return (
                    <div key={option._id}>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <span
                          className="text-sm font-semibold"
                          style={{ color: poll.fontColor || "#1E293B" }}
                        >
                          {option.text}
                        </span>

                        <span
                          className="whitespace-nowrap text-sm font-bold"
                          style={{ color: poll.fontColor || "#4F46E5" }}
                        >
                          {percentage}%
                        </span>
                      </div>

                      {/* Progress Bar */}
                      <div
                        className="h-3 overflow-hidden rounded-full"
                        style={{
                          backgroundColor: `${poll.fontColor || "#64748B"}20`,
                        }}
                      >
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${percentage}%`,
                            backgroundColor: poll.fontColor || "#4F46E5",
                          }}
                        />
                      </div>

                      <p
                        className="mt-1 text-xs"
                        style={{
                          color: poll.fontColor || "#64748B",
                          opacity: 0.75,
                        }}
                      >
                        <FormatNumber number={votes} />{" "}
                        {votes === 1 ? "vote" : "votes"}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Total Votes */}
              <div
                className="mt-6 border-t pt-4 text-sm font-bold"
                style={{
                  borderColor: `${poll.fontColor || "#E2E8F0"}50`,
                  color: poll.fontColor || "#334155",
                }}
              >
                Total Votes: <FormatNumber number={poll.totalVotes || 0} />
              </div>
            </div>
          </div>

          {/* RIGHT: ADVERTISEMENT SECTION */}

          <aside className="hidden md:block lg:col-span-3 space-y-6">
            {/* 336 x 280 */}
            <GoogleAd format="mediumRectangle" className="w-full" />

            {/* 336 x 280 */}
            <GoogleAd format="mediumRectangle" className="w-full" />

            {/* 300 x 600 */}
            <GoogleAd format="largeSkyscraper" className="w-full" />
          </aside>
        </div>
      </div>
      {/* Login OTP Popup */}
      <Login isOpen={loginOpen} onClose={() => setLoginOpen(false)} />
    </>
  );
};

export default PollDetails;
