//src/components/poll/PollSettingsModal.jsx

"use client";


import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { updatePoll } from "@/api/voteRequest.api";

const PollSettingsModal = ({ popup, setPopup, pollId }) => {
  if (!popup.open && popup?.source === "bulkVote") return null;

  const handleClose = () => {
    setPopup((prev) => ({
      ...prev,
      open: false,
      data: {},
      source: ""
    }));
  };

  const handleUpdatePoll = async () => {
    try {
      setPopup((prev) => ({ ...prev, loading: true }));

      const data = {
        limitSystemVotes: Number(popup.data.limitSystemVotes),
      };

      await updatePoll(pollId, data);
    } catch (error) {
      console.error("Error updating poll:", error);
    } finally {
      setPopup({ open: false, data: {}, loading: false });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Poll Settings</h2>
            <p className="mt-1 text-xs text-slate-500">
              Manage poll vote limits
            </p>
          </div>

          <button
            onClick={handleClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-5 p-5">
          {popup.loading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-blue-500"></span>
              Loading poll details...
            </div>
          ) : popup.data ? (
            <>
              {/* Poll Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Poll Name
                </label>

                <div className="rounded-lg border bg-slate-50 px-4 py-3 text-sm text-slate-700">
                  {popup.data.pollName || "N/A"}
                </div>
              </div>

              {/* Vote Limit */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  System Vote Limit
                </label>

                <input
                  type="number"
                  min="0"
                  value={popup.data.limitSystemVotes ?? ""}
                  onChange={(e) => {
                    setPopup((prev) => ({
                      ...prev,
                      data: {
                        ...prev.data,
                        limitSystemVotes:
                          e.target.value === "" ? "" : Number(e.target.value),
                      },
                    }));
                  }}
                  placeholder="Enter vote limit"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />

                <p className="mt-2 text-xs text-slate-400">
                  Set the maximum number of system votes allowed for this poll.
                </p>
              </div>
            </>
          ) : (
            <p className="py-6 text-center text-sm text-red-500">
              Unable to load poll details.
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 border-t p-5">
          <button
            onClick={handleClose}
            className="rounded-lg border px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            onClick={handleUpdatePoll}
            disabled={popup.loading || !popup.data}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {popup.loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PollSettingsModal;
