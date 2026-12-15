//src/components/poll/PollCard.jsx

"use client";

import { Clock, Users, ArrowUpRight } from "lucide-react";
import FormatNumber from "./FormatNumber";

const PollCard = ({ poll }) => {
  const neverExpires = !poll.expiresAt;
  const expired = !neverExpires && new Date(poll.expiresAt) <= new Date();

  return (
    <div
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
      style={{
        backgroundColor: poll.bgColor || "#312E81",
        color: poll.fontColor || "#FFFFFF",
      }}
    >
      <div className="mb-5 flex items-center justify-between">
        <ArrowUpRight
          size={20}
          className="transition group-hover:translate-x-1 group-hover:-translate-y-1"
        />
      </div>

      <h2 className="mb-2 text-xl font-bold">{poll.title}</h2>

      <p className="mb-6 line-clamp-2 text-sm opacity-80">
        {poll.description || "Share your opinion with us."}
      </p>

      {/* Options - Consistent height */}
      <div className="mb-5 flex min-h-[116px] flex-col gap-2">
        {poll.options?.slice(0, 2).map((option) => (
          <div
            key={option._id}
            className="flex flex-1 items-center rounded-lg border border-white/20 bg-white/10 px-3 py-3 text-sm"
          >
            {option.text}
          </div>
        ))}

        {/* Fill remaining space when fewer than 2 options */}
        {poll.options?.length === 1 && (
          <div className="flex-1 rounded-lg border border-dashed border-white/20 bg-white/5" />
        )}

        {poll.options?.length > 2 && (
          <p className="pt-1 text-xs opacity-80">
            +{poll.options.length - 2} more options
          </p>
        )}
      </div>

      {/* Push footer to bottom */}
      <div className="mt-auto">
        <div className="flex items-center justify-between gap-2 border-t border-white/20 pt-4 text-xs">
          <span className="flex items-center gap-1">
            <Users size={14} />
            <FormatNumber number={poll.votesCount ?? 0} /> votes
          </span>

          <span className="flex items-center gap-1">
            <Clock size={14} />
            {poll.expiresAt
              ? new Date(poll.expiresAt).toLocaleDateString()
              : "Infinite"}
          </span>
        </div>

        <div
          className="mt-5 block rounded-xl bg-white px-4 py-3 text-center text-sm font-bold transition hover:bg-slate-100"
          style={{
            color: poll.bgColor || "#312E81",
          }}
        >
          {expired ? "View Results" : "View & Vote"}
        </div>
      </div>
    </div>
  );
};

export default PollCard;
