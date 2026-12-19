//src/page/admin/ManagePolls.jsx

"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  Plus,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Layers,
  Search,
  View,
  ArrowUpDown,
  RefreshCw,
  AlertTriangle,
  ShieldCheck,
  X,
  UserX,
  ChartNoAxesCombined,
} from "lucide-react";

import AddBulkPoll from "./AddBulkPoll";
import { getCategoryOptions } from "@/api/category.api";
import { getPolls, deletePoll } from "@/api/poll.api";

const ManagePolls = () => {
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [search, setSearch] = useState("");

  const [pagination, setPagination] = useState({
    totalPolls: 0,
    totalPages: 0,
    currentPage: 1,
    search: "",
    votesort: -1,
    isActive: "active",
  });

  const [showBulkModal, setShowBulkModal] = useState(false);
  const [category, serCategory] = useState({
    categoryData: [],
    selectedCategory: "",
  });
  const [selectedPoll, setSelectedPoll] = useState(null);

  const fetchPolls = useCallback(
    async (
      category = "",
      page = 1,
      search = "",
      votesort = -1,
      isActive = "active",
    ) => {
      try {
        setLoading(true);
        setError("");

        const response = await getPolls(
          page,
          limit,
          search,
          category,
          votesort,
          isActive,
        );

        setPolls(response?.data?.polls || []);
        //console.log(response?.data?.pagination)
        setPagination(response?.data?.pagination);
        serCategory((prev) => ({ ...prev, selectedCategory: category }));
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load polls.");
      } finally {
        setLoading(false);
      }
    },
    [page, limit],
  );

  //console.log(pagination);

  const getCategory = async () => {
    try {
      setError("");
      const getCategory = await getCategoryOptions();
      serCategory({ categoryData: getCategory.data, selectedCategory: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load polls.");
    }
  };

  useEffect(() => {
    fetchPolls(category?.selectedCategory, page);
  }, [page, limit]);

  useEffect(() => {
    getCategory();
  }, []);

  useEffect(() => {
    if (search !== "") {
      const timer = setTimeout(() => {
        fetchPolls(category?.selectedCategory || "", 1, search);
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [search]);

  const handleDelete = async (data) => {
    try {
      setSelectedPoll({ popup: true, ...data, loading: false });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete poll.");
    }
  };

  const handleDeactivate = async () => {
    try {
      await deletePoll(selectedPoll._id);

      fetchPolls(
        category?.selectedCategory || "",
        1,
        search,
        pagination.votesort,
      );
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete poll.");
    } finally {
      setSelectedPoll(null);
    }
  };

  const handleLimitChange = (e) => {
    setLimit(Number(e.target.value));
    setPage(1);
  };

  const getPageNumbers = () => {
    const total = pagination?.totalPages;
    const start = Math.max(1, page - 2);
    const end = Math.min(total, page + 2);

    return Array.from(
      { length: Math.max(0, end - start + 1) },
      (_, index) => start + index,
    );
  };

  //console.log(search);

  return (
    <>
      <div className="mx-auto max-w-7xl px-5 py-12">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-900">Manage Polls</h1>

            <p className="mt-2 text-sm text-slate-500">
              Create and manage your polls.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* SEARCH */}
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search polls..."
                value={search ?? ""}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* All Statuses DROPDOWN */}
            <select
              value={pagination.isActive}
              onChange={(e) => {
                fetchPolls(
                  category.selectedCategory,
                  1,
                  "",
                  -1,
                  e.target.value,
                );
              }}
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="latest">Recently Added</option>
              <option value="Infinite">Infinite</option>
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>

            {/* CATEGORY DROPDOWN */}
            <select
              value={category.selectedCategory}
              onChange={(e) => {
                fetchPolls(
                  e.target.value,
                  page,
                  search,
                  pagination?.votesort,
                  pagination?.isActive,
                );
              }}
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">All Categories</option>

              {category &&
                category.categoryData.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name}
                  </option>
                ))}
            </select>

            {/* Refresh */}
            <button
              onClick={() => {
                fetchPolls();
              }}
              title="Refresh"
              className="rounded-lg border border-gray-200 p-2.5 text-gray-500 transition hover:bg-gray-100 hover:text-blue-600"
            >
              <RefreshCw size={16} />
            </button>

            {/* CREATE POLL */}
            <Link
              href="/admin/polls/create"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold !text-white transition hover:bg-blue-700"
            >
              <Plus size={18} />
              Create Poll
            </Link>

            {/* BULK UPDATE */}
            <button
              onClick={() => setShowBulkModal(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-5 py-3 font-semibold text-blue-700 transition hover:bg-blue-100"
            >
              <Layers size={18} />
              Bulk Update
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Poll Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <div className="py-20 text-center text-slate-500">
              Loading polls...
            </div>
          ) : polls.length === 0 ? (
            <div className="py-20 text-center">
              <h3 className="text-lg font-bold text-slate-800">
                No polls found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Create your first poll to get started.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-4 text-xs font-bold uppercase text-slate-500">
                        Poll Title
                      </th>
                      <th className="px-6 py-4 text-xs font-bold uppercase text-slate-500">
                        <button
                          onClick={() => {
                            fetchPolls(
                              category?.selectedCategory || "",
                              page,
                              search,
                              pagination.votesort == 1 ? -1 : 1,
                            );
                          }}
                          className="flex items-center gap-2 hover:text-slate-900"
                        >
                          Vote
                          <ArrowUpDown size={14} />
                        </button>
                      </th>
                      <th className="px-6 py-4 text-xs font-bold uppercase text-slate-500">
                        Category
                      </th>
                      <th className="px-6 py-4 text-xs font-bold uppercase text-slate-500">
                        Options
                      </th>

                      <th className="px-6 py-4 text-xs font-bold uppercase text-slate-500">
                        Expiry Date
                      </th>

                      <th className="px-6 py-4 text-xs font-bold uppercase text-slate-500">
                        visibility
                      </th>

                      <th className="px-6 py-4 text-xs font-bold uppercase text-slate-500">
                        Status
                      </th>

                      <th className="px-6 py-4 text-right text-xs font-bold uppercase text-slate-500">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {polls.map((poll, index) => {
                      const neverExpires = !poll.expiresAt;
                      const expired =
                        !neverExpires &&
                        new Date(poll.expiresAt) <= new Date() &&
                        poll.isActive;

                      return (
                        <tr
                          key={poll._id}
                          className="transition hover:bg-slate-50"
                        >
                          <td className="px-6 py-4">
                            <Link
                              href={`/admin/polls/edit/${poll._id}`}
                              onClick={(e) =>
                                !poll.isActive && e.preventDefault()
                              }
                              className={`block ${poll.isActive ? "group" : "cursor-not-allowed opacity-50"}`}
                            >
                              <p className="font-semibold text-slate-800 group-hover:text-blue-600">
                                {poll.title}
                              </p>
                              <p className="mt-1 max-w-xs truncate text-xs text-slate-400 group-hover:text-blue-500">
                                {poll.description}
                              </p>
                            </Link>
                          </td>

                          <td className="px-6 py-4 text-sm text-slate-600">
                            {poll.votes || 0}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600">
                            {poll.categoryName || ""}
                          </td>

                          <td className="px-6 py-4 text-sm text-slate-600 whitespace-nowrap">
                            {poll.options || 0} opts
                          </td>

                          <td className="px-6 py-4 text-sm text-slate-600">
                            {neverExpires ? (
                              <span className="items-center px-6 py-4 text-sm text-slate-600">
                                ∞
                              </span>
                            ) : (
                              new Date(poll.expiresAt).toLocaleDateString()
                            )}
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                poll.visibility === "public"
                                  ? "bg-blue-100 text-blue-700"
                                  : "bg-purple-100 text-purple-700"
                              }`}
                            >
                              {poll.visibility === "public"
                                ? "Public"
                                : "Private"}
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                !poll.isActive
                                  ? "bg-gray-100 text-gray-600"
                                  : neverExpires
                                    ? "bg-amber-100 text-amber-600"
                                    : expired
                                      ? "bg-red-100 text-red-600"
                                      : "bg-green-100 text-green-600"
                              }`}
                            >
                              {!poll.isActive
                                ? "Inactive"
                                : neverExpires
                                  ? "Infinite"
                                  : expired
                                    ? "Expired"
                                    : "Active"}
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex justify-end gap-3">
                              {/* Preview Poll */}
                              <Link
                                href={`/polls/${poll._id}`}
                                target="_blank"
                                className="rounded-lg p-2 text-gray-700 transition hover:bg-gray-100"
                                title="Preview Poll"
                              >
                                <Eye size={18} />
                              </Link>
                              <Link
                                href={`/admin/polls/${poll._id}`}
                                className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                                title="View Poll Statistics"
                              >
                                <ChartNoAxesCombined size={18} />
                              </Link>

                              {!poll.isActive ? (
                                <span
                                  className="rounded-lg p-2 text-gray-400 cursor-not-allowed opacity-50"
                                  title="Cannot edit an active poll"
                                >
                                  <Pencil size={18} />
                                </span>
                              ) : (
                                <Link
                                  href={`/admin/polls/edit/${poll._id}`}
                                  className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                                  title="Edit Poll"
                                >
                                  <Pencil size={18} />
                                </Link>
                              )}

                              <button
                                onClick={() => handleDelete(poll)}
                                className={`rounded-lg p-2 transition ${
                                  !poll.isActive
                                    ? "text-green-600 hover:bg-green-50"
                                    : "text-red-600 hover:bg-red-50"
                                }`}
                                title={
                                  poll.isActive
                                    ? "Active Poll"
                                    : "Inactive Poll"
                                }
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 px-6 py-5">
                <div className="flex flex-wrap items-center gap-3">
                  <p className="text-sm text-slate-500">
                    Total:{" "}
                    <span className="font-bold text-slate-800">
                      {pagination?.totalPolls || 1}
                    </span>{" "}
                    polls
                  </p>

                  <select
                    value={limit}
                    onChange={handleLimitChange}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  >
                    <option value={5}>5 / page</option>
                    <option value={10}>10 / page</option>
                    <option value={20}>20 / page</option>
                    <option value={50}>50 / page</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    disabled={page <= 1 || loading}
                    onClick={() => setPage((prev) => prev - 1)}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  {getPageNumbers().map((pageNumber) => (
                    <button
                      key={pageNumber}
                      onClick={() => setPage(pageNumber)}
                      disabled={loading}
                      className={`h-9 min-w-9 rounded-lg px-3 text-sm font-semibold transition ${
                        page === pageNumber
                          ? "bg-blue-600 text-white"
                          : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {pageNumber}
                    </button>
                  ))}

                  <button
                    disabled={page >= pagination?.totalPages || loading}
                    onClick={() => setPage((prev) => prev + 1)}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      {showBulkModal && (
        <AddBulkPoll
          showBulkModal={showBulkModal}
          setShowBulkModal={setShowBulkModal}
          categoryData={category?.categoryData}
          fetchPolls={fetchPolls}
        />
      )}

      {selectedPoll?.popup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="mb-5 flex items-center justify-between">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-full ${
                  selectedPoll.isActive ? "bg-red-100" : "bg-emerald-100"
                }`}
              >
                {selectedPoll.isActive ? (
                  <AlertTriangle size={24} className="text-red-600" />
                ) : (
                  <ShieldCheck size={24} className="text-emerald-600" />
                )}
              </div>

              <button
                onClick={() => setSelectedPoll(null)}
                disabled={selectedPoll.loading}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Content */}
            <h2 className="text-xl font-bold text-slate-900">
              {selectedPoll.isActive ? "Deactivate Poll?" : "Activate Poll?"}
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              {selectedPoll.isActive
                ? "Are you sure you want to deactivate this poll? Users will no longer be able to access or vote in this poll."
                : "Are you sure you want to activate this poll? Users will be able to access and vote in this poll again."}
            </p>

            {/* Poll Details */}
            <div className="mt-4 rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">Poll Title</p>

              <p className="mt-1 font-semibold text-slate-800">
                {selectedPoll.title}
              </p>

              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs text-slate-500">Current Status</span>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    selectedPoll.isActive
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {selectedPoll.isActive ? "Active" : "Inactive"}
                </span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                onClick={() => setSelectedPoll(null)}
                disabled={selectedPoll.loading}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDeactivate}
                disabled={selectedPoll.loading}
                className={`flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  selectedPoll.isActive
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-emerald-600 hover:bg-emerald-700"
                }`}
              >
                {selectedPoll.isActive ? (
                  <UserX size={17} />
                ) : (
                  <ShieldCheck size={17} />
                )}

                {selectedPoll.loading
                  ? "Please wait..."
                  : selectedPoll.isActive
                    ? "Yes, Deactivate"
                    : "Yes, Activate"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ManagePolls;
