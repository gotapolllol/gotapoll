//src/page/administrator/CreateCategory.jsx

"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  X,
  Tag,
  RefreshCw,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { getCategories,createCategory, updateCategory, deleteCategory } from "@/api/category.api";


const CreateCategory = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [statusModal, setStatusModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [statusLoading, setStatusLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    isActive: true,
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch categories
  const fetchCategories = async () => {
    try {
      setLoading(true);

      const response = await 
      getCategories();

      const data = response.data;

      // Supports either an array or { categories: [] }
      const categoryList = Array.isArray(data)
        ? data
        : data.categories || data.data || [];

      setCategories(categoryList);
    } catch (err) {
      console.error("Fetch categories error:", err);

      setError(err.response?.data?.message || "Failed to load categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Open create modal
  const handleCreate = () => {
    setEditingCategory(null);

    setFormData({
      name: "",
      isActive: true,
    });

    setError("");
    setSuccess("");
    setModalOpen(true);
  };

  // Open edit modal
  const handleEdit = (category) => {
    setEditingCategory(category);

    setFormData({
      name: category.name,
      isActive: category.isActive,
    });

    setError("");
    setSuccess("");
    setModalOpen(true);
  };

  // Form input
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Create or update category
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const name = formData.name.trim();

    if (!name) {
      setError("Please enter a category name.");
      return;
    }

    try {
      setSaving(true);

      if (editingCategory) {
        await updateCategory(editingCategory._id, {
          name,
          isActive: formData.isActive,
        });

        setSuccess("Category updated successfully.");
      } else {
        await createCategory({
          name,
        });

        setSuccess("Category created successfully.");
      }

      await fetchCategories();

      setModalOpen(false);

      setFormData({
        name: "",
        isActive: true,
      });
    } catch (err) {
      console.error("Category save error:", err);

      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

// Open status confirmation modal
const handleToggleStatus = (category) => {
  setSelectedCategory(category);
  setStatusModal(true);
};

// Confirm status change
const confirmStatusChange = async () => {
  if (!selectedCategory) return;

  try {
    setStatusLoading(true);

    await deleteCategory(selectedCategory._id, {
      name: selectedCategory.name,
      isActive: !selectedCategory.isActive,
    });

    setStatusModal(false);
    setSelectedCategory(null);

    await fetchCategories();

  } catch (err) {
    console.error("Category status error:", err);

    setError(
      err.response?.data?.message ||
      "Failed to update category status."
    );

  } finally {
    setStatusLoading(false);
  }
};

  // Search
  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(search.toLowerCase()),
  );

  const activeCount = categories.filter((category) => category.isActive).length;

  const inactiveCount = categories.length - activeCount;

  return (
    <>
      <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <Tag className="text-indigo-600" size={24} />

                <span className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
                  Administrator Panel
                </span>
              </div>

              <h1 className="text-3xl font-bold text-slate-900">
                Category Management
              </h1>

              <p className="mt-2 text-slate-500">
                Create, update and manage your poll categories.
              </p>
            </div>

            <button
              onClick={handleCreate}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Plus size={19} />
              Create Category
            </button>
          </div>

          {/* Statistics */}
          <div className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Total Categories</p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {categories.length}
              </h2>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Active Categories</p>

              <h2 className="mt-2 text-3xl font-bold text-green-600">
                {activeCount}
              </h2>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Inactive Categories</p>

              <h2 className="mt-2 text-3xl font-bold text-red-500">
                {inactiveCount}
              </h2>
            </div>
          </div>

          {/* Search */}
          <div className="mb-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                placeholder="Search categories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <button
              onClick={fetchCategories}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>

          {/* Category Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <h2 className="font-bold text-slate-900">All Categories</h2>

              <span className="rounded-lg bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700">
                {filteredCategories.length} Categories
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Index</th>
                    <th className="px-6 py-4">Category Name</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Created Date</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="px-6 py-12 text-center text-slate-500"
                      >
                        Loading categories...
                      </td>
                    </tr>
                  ) : filteredCategories.length === 0 ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="px-6 py-12 text-center text-slate-500"
                      >
                        No categories found.
                      </td>
                    </tr>
                  ) : (
                    filteredCategories.map((category) => (
                      <tr
                        key={category._id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="whitespace-nowrap px-6 py-4 text-sm font-semibold text-slate-500">
                          {category.index}
                        </td>

                        <td className="whitespace-nowrap px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                              <Tag size={19} />
                            </div>

                            <span className="font-semibold text-slate-800">
                              {category.name}
                            </span>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-6 py-4">
                          {category.isActive ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1.5 text-xs font-semibold text-green-700">
                              <CheckCircle size={14} />
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1.5 text-xs font-semibold text-red-700">
                              <XCircle size={14} />
                              Inactive
                            </span>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">
                          {category.createdAt
                            ? new Date(category.createdAt).toLocaleDateString()
                            : "-"}
                        </td>

                        <td className="whitespace-nowrap px-6 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleEdit(category)}
                              title="Edit Category"
                              className="rounded-lg border border-indigo-100 p-2 text-indigo-600 hover:bg-indigo-50"
                            >
                              <Pencil size={17} />
                            </button>

                            <button
                              onClick={() => handleToggleStatus(category)}
                              title={
                                category.isActive ? "Deactivate" : "Activate"
                              }
                              className={`rounded-lg border p-2 ${
                                category.isActive
                                  ? "border-red-100 text-red-600 hover:bg-red-50"
                                  : "border-green-100 text-green-600 hover:bg-green-50"
                              }`}
                            >
                              {category.isActive ? (
                                <XCircle size={17} />
                              ) : (
                                <CheckCircle size={17} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Create / Edit Modal */}
        {modalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {editingCategory ? "Edit Category" : "Create Category"}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {editingCategory
                      ? "Update your category information."
                      : "Add a new poll category."}
                  </p>
                </div>

                <button
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                {/* Category Name */}
                <div className="mb-5">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Category Name
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter category name"
                    maxLength={100}
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                {/* Active Status - Edit only */}
                {editingCategory && (
                  <label className="mb-5 flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-4">
                    <input
                      type="checkbox"
                      name="isActive"
                      checked={formData.isActive}
                      onChange={handleChange}
                      className="h-4 w-4 accent-indigo-600"
                    />

                    <span className="text-sm font-medium text-slate-700">
                      Category is active
                    </span>
                  </label>
                )}

                {/* Error */}
                {error && (
                  <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                    {error}
                  </div>
                )}

                {/* Buttons */}
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving
                      ? "Saving..."
                      : editingCategory
                        ? "Update Category"
                        : "Create Category"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
      {/* Activate / Deactivate Confirmation Modal */}
      {statusModal && selectedCategory && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            {/* Icon */}
            <div
              className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full ${
                selectedCategory.isActive
                  ? "bg-red-100 text-red-600"
                  : "bg-green-100 text-green-600"
              }`}
            >
              {selectedCategory.isActive ? (
                <XCircle size={28} />
              ) : (
                <CheckCircle size={28} />
              )}
            </div>

            {/* Title */}
            <h2 className="text-center text-xl font-bold text-slate-900">
              {selectedCategory.isActive
                ? "Deactivate Category?"
                : "Activate Category?"}
            </h2>

            {/* Description */}
            <p className="mt-3 text-center text-sm leading-6 text-slate-500">
              Are you sure you want to{" "}
              <span
                className={`font-semibold ${
                  selectedCategory.isActive ? "text-red-600" : "text-green-600"
                }`}
              >
                {selectedCategory.isActive ? "deactivate" : "activate"}
              </span>{" "}
              the category{" "}
              <span className="font-semibold text-slate-800">
                "{selectedCategory.name}"
              </span>
              ?
            </p>

            <p className="mt-3 text-center text-xs text-slate-400">
              {selectedCategory.isActive
                ? "Inactive categories may no longer be available for new polls."
                : "This category will become available again."}
            </p>

            {/* Buttons */}
            <div className="mt-7 flex gap-3">
              <button
                type="button"
                disabled={statusLoading}
                onClick={() => {
                  setStatusModal(false);
                  setSelectedCategory(null);
                }}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={statusLoading}
                onClick={confirmStatusChange}
                className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                  selectedCategory.isActive
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-green-600 hover:bg-green-700"
                }`}
              >
                {statusLoading
                  ? "Please wait..."
                  : selectedCategory.isActive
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

export default CreateCategory;