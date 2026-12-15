//src/pages/administrator/AdminMessages.jsx

"use client";

import { useState, useEffect } from "react";

import {
  Search,
  MessageSquare,
  Send,
  ArrowLeft,
  RefreshCw,
  Eye,
  X,
} from "lucide-react";

import useAuth from "@/hooks/useAuth";

import {
  formatMessageDate,
  MessageStatus,
} from "@/components/chat/ChatHelpers";

import {
  getMessages,
  getPollDetails,
  getUsers,
  sendVoteRequestMessage,
  updatePoll,
} from "@/api/voteRequest.api";
import PollSettingsModal from "@/components/poll/PollSettingsModal";

let limit = 5;

const AdminMessages = ({ chatmsg, setChatmsg }) => {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState({
    _id: "",
    email: "",
    pollId: "",
    pollName: "",
    messages: {},
    loading: true,
    msgData: [],
    page: 1,
    limit: limit,
    totalPages: 0,
    total: 0,
  });
  const [message, setMessage] = useState("");

  // Demo data - replace with API
  const [users, setUsers] = useState({
    loading: true,
    userData: [],
    page: 1,
    limit: limit,
    search: "",
    totalPages: 0,
    total: 0,
  });
  const [loadingMore, setLoadingMore] = useState(false);

  const [popup, setPopup] = useState({ open: false, data: {}, loading: false });

  // Fetch users with pagination
  const getUserList = async (pageNumber = 1, append = false) => {
    try {
      if (append) {
        setLoadingMore(true);
      } else {
        setUsers({
          loading: false,
          userData: [],
          page: 1,
          limit: limit,
          search: "",
          totalPages: 0,
          total: 0,
        });
      }

      const response = await getUsers(pageNumber, users?.limit, users.search);

      const payload = response?.data ?? response;
      setUsers((prev) => ({
        ...prev,
        ...payload,
        loading: false,
        userData: [...(prev?.userData || []), ...(payload?.userData || [])],
      }));
    } catch (error) {
      setUsers((prev) => ({ ...prev, loading: false }));
      console.error("Failed to fetch messages:", error);
    } finally {
      setSelectedUser(null);
      setLoadingMore(false);
    }
  };

  const getOneuserMessages = async (data, loadMore = false) => {
    try {
      const nextPage = loadMore ? selectedUser.page + 1 : 1;

      if (loadMore) {
        setSelectedUser((prev) => ({
          ...prev,
          loading: true,
        }));
      }

      const response = await getMessages(data._id, nextPage, limit);

      const payload = response.data;

      setSelectedUser((prev) => ({
        ...prev,
        ...payload,
        _id: data._id,
        email: data.email,
        pollId: payload.pollId,
        pollName: data.pollName,
        messages: data.messages,
        loading: false,
        msgData: loadMore
          ? [...(payload?.msgData || []), ...(prev.msgData || [])]
          : payload?.msgData || [],
      }));
    } catch (error) {
      setSelectedUser((prev) => ({
        ...prev,
        loading: false,
      }));
      //console.log(error);
    }
  };

  //console.log(selectedUser);

  useEffect(() => {
    getUserList(1);
  }, []);

  const handleSend = async () => {
    try {
      if (!message.trim() || !selectedUser) return;

      const data = {
        message: message,
        createdBy: user._id,
      };

      const response = await sendVoteRequestMessage(selectedUser.pollId, data);

      if (response) {
        setSelectedUser((prev) => ({
          ...prev,
          msgData: [
            ...prev.msgData,
            {
              ...data,
              status: "send",
              createdAt: new Date(),
            },
          ],
        }));

        setMessage("");
      }
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const getUnreadCount = (users) => {
    const msg = users.messages;

    if (!msg || !msg.message) return 0;
    if (!user && user?._id === users.createdBy) return 0;

    // A message is unread until its status becomes read or seen.
    const status = msg.status?.toLowerCase();

    return ["read"].includes(status) ? 0 : 1;
  };

  const handleOpenPollPopup = async () => {
    setPopup({ open: true, data: {}, loading: true });

    try {
      const response = await getPollDetails(selectedUser.pollId);

      const data = response?.data || {};

      setPopup((prev) => ({
        ...prev,
        data: { ...data, pollName: selectedUser?.pollName },
        loading: false,
      }));
    } catch (error) {
      setPopup((prev) => ({ ...prev, loading: false }));
      console.error("Error fetching poll details:", error);
    }
  };

  return (
    <>
      <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6">
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Messages</h1>
              <p className="mt-1 text-sm text-slate-500">
                Communicate with registered users.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {/* Refresh Button */}
              <button
                onClick={() => getUserList(1, false)}
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                <RefreshCw size={17} />
                Refresh
              </button>

              {/* Back Button */}
              <button
                onClick={() => setChatmsg(false)}
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                <ArrowLeft size={17} />
                Back
              </button>
            </div>
          </div>

          {/* Chat Layout */}
          <div className="grid h-[75vh] min-h-[500px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:grid-cols-[320px_1fr]">
            {/* Left Sidebar */}
            <div
              className={`min-h-0 flex-col border-r border-slate-200 ${
                selectedUser ? "hidden md:flex" : "flex"
              }`}
            >
              {/* Sidebar Header - Fixed */}
              <div className="shrink-0 border-b border-slate-200 p-4">
                <h2 className="mb-4 font-bold text-slate-900">
                  Users ({users?.total})
                </h2>

                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search users..."
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* User List - Scrollable */}
              <div className="min-h-0 flex-1 overflow-y-auto">
                {users?.loading ? (
                  <div className="p-6 text-center text-sm text-slate-400">
                    Loading users...
                  </div>
                ) : (
                  <>
                    {Array.isArray(users?.userData) &&
                      users.userData.map((user, index) => {
                        const unreadCount = getUnreadCount(user);

                        return (
                          <button
                            key={`${message._id}-${index}`}
                            onClick={() => {
                              getOneuserMessages(user);
                            }}
                            className={`flex w-full items-center gap-3 border-b border-slate-100 p-4 text-left transition hover:bg-slate-50 ${
                              selectedUser?._id === user._id
                                ? "bg-indigo-50"
                                : ""
                            }`}
                          >
                            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold uppercase text-indigo-700">
                              {user.email?.charAt(0) || "U"}

                              {unreadCount > 0 && (
                                <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-red-500" />
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-slate-800">
                                {user.pollName}
                              </p>

                              <p
                                className={`mt-1 truncate text-xs ${
                                  unreadCount > 0
                                    ? "font-semibold text-indigo-600"
                                    : "text-slate-500"
                                }`}
                              >
                                {user.messages?.message || "No messages yet"}
                              </p>

                              {user.email && (
                                <p className="mt-1 truncate text-xs text-slate-400">
                                  {user.email}
                                </p>
                              )}
                            </div>

                            {unreadCount > 0 && (
                              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1.5 text-xs font-bold text-white">
                                {unreadCount}
                              </span>
                            )}
                          </button>
                        );
                      })}

                    {users?.userData?.length === 0 && (
                      <p className="p-6 text-center text-sm text-slate-400">
                        No users found.
                      </p>
                    )}
                  </>
                )}
              </div>

              {/* Pagination - Always Visible */}
              <div className="shrink-0 border-t border-slate-200 bg-white p-3">
                <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
                  <span>
                    Showing {users?.userData?.length || 0} of{" "}
                    {users?.total || 0} users
                  </span>

                  <span>
                    Page {users?.page || 1} of {users?.totalPages || 1}
                  </span>
                </div>

                {users?.page < users?.totalPages ? (
                  <button
                    onClick={() => getUserList(users?.page + 1, true)}
                    disabled={loadingMore}
                    className="w-full rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-100 disabled:opacity-50"
                  >
                    {loadingMore ? "Loading..." : "Show More Users"}
                  </button>
                ) : (
                  users?.userData?.length > 0 && (
                    <p className="text-center text-xs text-slate-400">
                      All users loaded
                    </p>
                  )
                )}
              </div>
            </div>

            {/* Right Chat Section */}
            <div
              className={`flex min-h-0 flex-col ${
                selectedUser ? "flex" : "hidden md:flex"
              }`}
            >
              {selectedUser ? (
                <>
                  {/* Chat Header */}
                  <div className="flex items-center justify-between border-b border-slate-200 p-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedUser(null)}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200"
                      >
                        <ArrowLeft size={19} />
                      </button>

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold uppercase text-indigo-700">
                        {selectedUser.email?.charAt(0) || "U"}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-semibold text-slate-900">
                          {selectedUser.pollName}
                        </h3>
                        <p className="text-xs text-emerald-600">
                          {selectedUser.email}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={handleOpenPollPopup}
                      className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 transition"
                      title="View poll details"
                    >
                      <Eye size={20} />
                    </button>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50 p-5">
                    {/* Load Older Messages */}
                    {selectedUser.page < selectedUser.totalPages && (
                      <div className="flex justify-center">
                        <button
                          onClick={() => getOneuserMessages(selectedUser, true)}
                          disabled={selectedUser.loading}
                          className="rounded-full border border-indigo-200 bg-white px-4 py-2 text-xs font-semibold text-indigo-600 shadow-sm hover:bg-indigo-50 disabled:opacity-50"
                        >
                          {selectedUser.loading
                            ? "Loading..."
                            : "↑ Load Older Messages"}
                        </button>
                      </div>
                    )}

                    {selectedUser?.msgData?.length === 0 ? (
                      <div className="flex h-full items-center justify-center">
                        <p className="text-sm text-slate-400">
                          No messages yet. Start a conversation!
                        </p>
                      </div>
                    ) : (
                      selectedUser?.msgData?.map((msg) => {
                        const isMyMessage = msg.createdBy === user?._id;

                        return (
                          <div
                            key={msg._id}
                            className={`flex ${
                              isMyMessage ? "justify-end" : "justify-start"
                            }`}
                          >
                            <div
                              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                                isMyMessage
                                  ? "rounded-br-sm bg-[#DCF8C6] text-slate-800"
                                  : "rounded-bl-sm bg-white text-slate-700 shadow-sm"
                              }`}
                            >
                              <p>{msg.message}</p>

                              {isMyMessage ? (
                                <div className="mt-1 flex justify-end">
                                  <MessageStatus status={msg.status} />
                                </div>
                              ) : (
                                <div className="mt-1 text-right text-[10px] text-slate-400">
                                  {formatMessageDate(msg.createdAt)}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Message Input */}
                  <div className="border-t border-slate-200 bg-white p-4">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleSend();
                      }}
                      className="flex items-center gap-3"
                    >
                      <input
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Type your message..."
                        className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                      />

                      <button
                        type="submit"
                        disabled={!message.trim()}
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-700 disabled:opacity-40"
                      >
                        <Send size={19} />
                      </button>
                    </form>
                  </div>
                </>
              ) : (
                <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                  <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-indigo-50">
                    <MessageSquare size={35} className="text-indigo-600" />
                  </div>

                  <h2 className="text-xl font-bold text-slate-800">
                    Your Messages
                  </h2>

                  <p className="mt-2 max-w-sm text-sm text-slate-500">
                    Select a user from the left sidebar to view messages and
                    start a conversation.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <PollSettingsModal
        popup={popup}
        setPopup={setPopup}
        pollId={selectedUser?.pollId}
      />
    </>
  );
};

export default AdminMessages;
