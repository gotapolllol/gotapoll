"use client";

import React, { useEffect, useState } from "react";

import {
  useParams,
} from "next/navigation";

import {
  Users,
  ArrowLeft,
  MessageCircle,
  Send,
  ShoppingCart,
  Clock,
  Loader2,
  RefreshCw,
} from "lucide-react";

import useAuth from "@/hooks/useAuth";
import { getVoteRequestMessagesService, sendVoteRequestMessage } from "@/api/voteRequest.api";
import { formatMessageDate, MessageStatus } from "@/components/chat/ChatHelpers";
import { useRouter } from "next/router";

let limit = 5;


const BuyVote = () => {
  const router = useRouter();
 const { pollId } = useParams();

  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [remainingVotes, setRemainingVotes] = useState(0);

  const [messages, setMessages] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: limit,
    total: 1,
    totalPages: 1,
    loading: false,
  });
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchVoteDetails(false);
  }, [pollId]);

  const fetchVoteDetails = async (loadMore = false) => {
    try {
      let nextPage = pagination.page;

      if (!loadMore) {
        setLoading(true);
        nextPage = 1;
      } else {
        nextPage = pagination.page + 1;
      }

      const response = await getVoteRequestMessagesService(
        pollId,
        nextPage,
        pagination.limit,
      );
      const responseData = response.data;

    //   //console.log(responseData);

      setRemainingVotes(Number(responseData?.limitSystemVotes ?? null));
      if (responseData.request.messages.length === 0) {
        let data = {
          message: `Hello! You have exhausted your free votes. We offer 100 additional votes for one lot at ₹${response?.data?.rate}. If you are interested in purchasing additional votes, please let us know. Our team will assist you.`,
          status: "read",
          createdBy: "6b003d3d4070b520c7c1ad4b",
        };
        await handleSendMessage(null, data);
        return;
      }

      const newMessages = responseData?.request?.messages || [];

      setMessages(
        (prev) =>
          loadMore
            ? [...newMessages, ...prev] // Older messages first
            : newMessages, // Initial/latest messages
      );
      setPagination(responseData?.pagination);
    } catch (error) {
      console.error("Failed to fetch vote details:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e, data) => {
    e?.preventDefault();

    const messageToSend = (message || data?.message || "").trim();

    if (!messageToSend) return;

    try {
      setSending(true);

      // Connect this to your backend chat API
      const response = await sendVoteRequestMessage(pollId, data);
      setMessages((prev) => [...prev, response?.data?.messages || []]);

      setMessage("");
    } catch (error) {
      setError(error.response?.data?.message || "Unable to load messages");
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-600" size={32} />
      </div>
    );
  }

  // System votes are still available
  if (remainingVotes > 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-sm border p-8 max-w-md w-full text-center">
          <div className="mx-auto w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mb-5">
            <Users size={30} className="text-green-600" />
          </div>

          <h2 className="text-2xl font-bold text-slate-800">
            You Still Have Free Votes!
          </h2>

          <p className="text-slate-500 mt-3">
            You can still use your available system votes. Additional votes can
            be requested after your remaining balance reaches zero.
          </p>

          <div className="bg-indigo-50 rounded-xl p-5 mt-6">
            <p className="text-sm text-indigo-600 font-medium">
              Remaining System Votes
            </p>
            <p className="text-4xl font-bold text-indigo-700 mt-2">
              {remainingVotes}
            </p>
          </div>

          <button
            onClick={() => router.back()}
            className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-3 font-semibold"
          >
            <ArrowLeft size={18} className="inline mr-2" />
            Go Back
          </button>
        </div>
      </div>
    );
  }
//   //console.log(pagination.page < pagination.totalPages);

  // No remaining system votes: show admin chat
  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 mb-6"
        >
          <ArrowLeft size={18} />
          Back
        </button>

        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              Buy Additional Votes
            </h1>
            <p className="mt-2 text-slate-500">
              You have used all your free system votes. Contact our admin to
              request additional votes for this poll.
            </p>
          </div>

          <button
            onClick={() => {
              fetchVoteDetails(false);
            }}
            disabled={loading}
            className="flex shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left Information Panel */}
          <div className="space-y-5">
            <div className="bg-white border rounded-2xl p-6 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center mb-4">
                <ShoppingCart className="text-indigo-600" />
              </div>

              <h3 className="font-bold text-lg text-slate-800">
                Need More Votes?
              </h3>

              <p className="text-sm text-slate-500 mt-2">
                Request additional votes for your poll. Our admin will assist
                you with available packages and pricing.
              </p>

              <div className="mt-5 border-t pt-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Free votes remaining</span>
                  <span className="font-bold text-red-500">0</span>
                </div>
              </div>
            </div>

            <div className="bg-indigo-600 rounded-2xl p-6 text-white">
              <Clock size={25} />
              <h3 className="font-semibold mt-3">Admin Support</h3>
              <p className="text-sm text-indigo-100 mt-2">
                Send us a message with the number of votes you need. Our admin
                will get back to you.
              </p>
            </div>
          </div>

          {/* Right Chat Panel */}
          <div className="md:col-span-2 bg-white rounded-2xl border shadow-sm overflow-hidden flex flex-col h-[600px] min-h-0">
            {/* Chat Header */}
            <div className="p-5 border-b flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-indigo-100 flex items-center justify-center">
                <MessageCircle className="text-indigo-600" />
              </div>

              <div>
                <h3 className="font-bold text-slate-800">Chat with Admin</h3>
                <p className="text-xs text-green-600">Vote Purchase Support</p>
              </div>
            </div>

            {/* Messages Container */}
            <div className="flex-1 min-h-0 bg-slate-50 overflow-hidden">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center">
                  <MessageCircle size={42} className="text-slate-300" />
                  <h3 className="font-semibold text-slate-700 mt-4">
                    Start a Conversation
                  </h3>
                  <p className="text-sm text-slate-500 mt-2">
                    Tell our admin how many additional votes you need.
                  </p>
                </div>
              ) : (
                <div className="h-full overflow-y-auto p-5 space-y-4">
                  {/* Load Older Messages */}
                  {pagination.page < pagination.totalPages && (
                    <div className="sticky top-0 z-20 flex justify-center py-2 bg-slate-50">
                      <button
                        onClick={() => fetchVoteDetails(true)}
                        disabled={pagination.loading}
                        className="rounded-full border border-indigo-200 bg-white px-4 py-2 text-xs font-semibold text-indigo-600 shadow-sm hover:bg-indigo-50 disabled:opacity-50"
                      >
                        {pagination.loading
                          ? "Loading..."
                          : "↑ Load Older Messages"}
                      </button>
                    </div>
                  )}

                  {/* Messages */}
                  {messages.map((item, index) => {
                    const isUserMessage =
                      String(item.createdBy) === String(user?._id);

                    const senderName = isUserMessage
                      ? user?.email?.split("@")[0] || "You"
                      : "Admin";

                    return (
                      <div
                        key={item._id || index}
                        className={`flex ${
                          isUserMessage ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div className="max-w-[80%]">
                          {/* Sender Name */}
                          <div
                            className={`flex items-center gap-2 mb-2 ${
                              isUserMessage ? "justify-end" : "justify-start"
                            }`}
                          >
                            {!isUserMessage && (
                              <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center">
                                <span className="text-indigo-700 text-xs font-bold">
                                  A
                                </span>
                              </div>
                            )}

                            <div
                              className={`flex flex-col ${
                                isUserMessage ? "items-end" : "items-start"
                              }`}
                            >
                              <span
                                className={`text-xs font-bold ${
                                  isUserMessage
                                    ? "text-indigo-700"
                                    : "text-slate-700"
                                }`}
                              >
                                {senderName}
                              </span>

                              <span className="text-[10px] text-slate-400 font-medium">
                                {isUserMessage ? "You" : "Support Team"}
                              </span>
                            </div>

                            {isUserMessage && (
                              <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center">
                                <span className="text-white text-xs font-bold">
                                  {senderName?.charAt(0).toUpperCase()}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Message Bubble */}
                          <div
                            className={`rounded-xl p-3 text-sm ${
                              isUserMessage
                                ? "bg-[#DCF8C6] text-slate-800"
                                : "bg-white border text-slate-700"
                            }`}
                          >
                            <p>{item.message}</p>

                            <div className="mt-2 flex items-center justify-end gap-2">
                              <span className="text-[10px] text-slate-500">
                                {formatMessageDate(item.createdAt)}
                              </span>

                              {isUserMessage && (
                                <MessageStatus status={item.status} />
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Message Input */}
            <form
              onSubmit={(e) => {
                handleSendMessage(e, {
                  message: message,
                  status: "send",
                  createdBy: user._id,
                });
              }}
              className="p-4 border-t flex gap-3"
            >
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us how many votes you need..."
                className="flex-1 min-w-0 border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
              />

              <button
                type="submit"
                disabled={!message.trim() || sending}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-5 rounded-xl"
              >
                <Send size={19} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuyVote;
