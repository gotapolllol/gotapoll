//src/page/admin/CreatePoll.jsx

"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";

import { Plus, Trash2, ArrowLeft, Save } from "lucide-react";

import { createPoll, getPollById, updatePoll } from "@/api/poll.api";
import useAuth from "@/hooks/useAuth";
import { getCategoryOptions } from "@/api/category.api";

const CreatePoll = () => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const pollId = params?.pollId;
  const isEdit = pollId;

  const [form, setForm] = useState({
    categoryId: null,
    title: "",
    description: "",
    pollType: "ip",
    options: [
      { order: 1, text: "", image: "" },
      { order: 2, text: "", image: "" },
    ],
    bgColor: "#312E81",
    fontColor: "#FFFFFF",
    visibility: "public",
    expiresAt: null,
    createdBy: user?._id,
  });

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [categoryOptions, setCategoryOptions] = useState([]);

  const fetchCategories = async () => {
    try {
      const response = await getCategoryOptions();

      const data = response.data;

      setCategoryOptions(data);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    // Wait for authentication to finish
    if (authLoading) return;

    if (!isEdit || !pollId) return;

    // Wait until user is available
    if (!user) return;

    const fetchPoll = async () => {
      setLoading(true);

      try {
        const response = await getPollById(pollId);
        const poll = response.data;

        setForm({
          categoryId: poll.categoryId,
          title: poll.title,
          description: poll.description || "",
          pollType: poll.pollType || "ip",
          options: poll.options || [],
          bgColor: poll.bgColor || "#312E81",
          fontColor: poll.fontColor || "#FFFFFF",
          visibility: poll.visibility || "public",
          expiresAt: poll.expiresAt
            ? new Date(poll.expiresAt).toISOString().slice(0, 16)
            : null,
          createdBy: user._id,
        });
      } catch (error) {
        setError("Unable to load poll.");
      } finally {
        setLoading(false);
      }
    };

    fetchPoll();
  }, [pollId, isEdit]);

  //console.log(form);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleOptionChange = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      options: prev.options.map((option, i) =>
        i === index ? { ...option, [field]: value } : option,
      ),
    }));
  };

  const addOption = () => {
    setForm((prev) => ({
      ...prev,
      options: [
        ...prev.options,
        {
          order: prev.options.length + 1,
          text: "",
          image: "",
        },
      ],
    }));
  };

  const removeOption = (index) => {
    setForm((prev) => {
      if (prev.options.length <= 2) return prev;

      const updatedOptions = prev.options
        .filter((_, i) => i !== index)
        .map((option, i) => ({
          ...option,
          order: i + 1,
        }));

      return {
        ...prev,
        options: updatedOptions,
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Extract and validate option text
    const cleanOptions = form.options
      .map((option) => option.text.trim())
      .filter(Boolean);

    if (form.options.length < 2) {
      setError("Please enter at least two options.");
      return;
    }

    if (cleanOptions.length !== form.options.length) {
      setError("Please complete or remove empty options.");
      return;
    }

    // console.log(form.options);

    const optionsOrder = form.options.map((option, index) =>
      Number(option.order ?? index + 1),
    );

    const hasDuplicateOrders =
      new Set(optionsOrder).size !== optionsOrder.length;

    const hasInvalidOrders = optionsOrder.some(
      (order) => !Number.isInteger(order) || order < 1,
    );

    if (hasDuplicateOrders || hasInvalidOrders) {
      setError("Duplicate option orders are not allowed");
      return;
    }

    // console.log(hasDuplicateOrders);
    // console.log(optionsOrder);

    // return;

    // Prepare payload
    const payload = {
      ...form,
      options: form.options.map((option, index) => ({
        ...(isEdit && option._id ? { _id: option._id } : {}),
        order: option.order,
        text: option.text.trim(),
        image: option.image || "",
      })),
      expiresAt:
        form.expiresAt === null ? null : new Date(form.expiresAt).toISOString(),
    };

    setSaving(true);

    try {
      if (isEdit) {
        await updatePoll(pollId, payload);
      } else {
        await createPoll(payload);
      }

      router.push("/admin/polls");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save poll.");
    } finally {
      setSaving(false);
    }
  };

  const formatDateTimeLocal = (date) => {
    if (!date) return "";

    const d = new Date(date);
    const offset = d.getTimezoneOffset();

    return new Date(d.getTime() - offset * 60000).toISOString().slice(0, 16);
  };

  if (loading) {
    return <div className="p-20 text-center">Loading poll...</div>;
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <button
        onClick={() => router.push("/admin/polls")}
        className="mb-7 flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600"
      >
        <ArrowLeft size={17} />
        Back to polls
      </button>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6"
        >
          <div>
            <h1 className="text-2xl font-black text-slate-900">
              {isEdit ? "Edit Poll" : "Create New Poll"}
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Configure your poll and customize its appearance.
            </p>
          </div>

          {/* Category */}
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Select Category
            </label>

            <select
              name="category"
              value={form.categoryId || ""}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  categoryId: e.target.value || null,
                }))
              }
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-indigo-500"
            >
              <option value="">Select Category</option>

              {categoryOptions.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* Poll Title */}
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Poll Title
            </label>

            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              minLength={3}
              maxLength={150}
              placeholder="Enter poll title"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Description
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              maxLength={1000}
              placeholder="Describe your poll..."
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
            />
          </div>

          {/* Poll Voting Type */}
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Poll Voting Type
            </label>

            <select
              name="pollType"
              value={form.pollType}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-indigo-500"
            >
              <option value="ip">IP Based Voting</option>
              <option value="email">Email Based Voting</option>
            </select>

            <p className="mt-2 text-xs text-slate-500">
              {form.pollType === "ip"
                ? "Each IP address can vote only once in this poll."
                : "Each email address can vote only once in this poll."}
            </p>
          </div>

          {/* Poll Options */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <label className="text-sm font-semibold">Poll Options</label>

              <button
                type="button"
                onClick={addOption}
                className="flex items-center gap-1 text-sm font-bold text-indigo-600"
              >
                <Plus size={17} />
                Add Option
              </button>
            </div>

            <div className="space-y-3">
              {form.options.map((option, index) => (
                <div key={option._id || index} className="flex gap-2">
                  {/* Option Order */}
                  <input
                    type="number"
                    min="1"
                    value={option.order ?? index + 1}
                    onChange={(e) =>
                      handleOptionChange(
                        index,
                        "order",
                        e.target.value === "" ? "" : Number(e.target.value),
                      )
                    }
                    placeholder="#"
                    className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 text-center outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />

                  {/* Option Text */}
                  <input
                    value={option.text}
                    onChange={(e) =>
                      handleOptionChange(index, "text", e.target.value)
                    }
                    required
                    maxLength={100}
                    placeholder={`Option ${index + 1}`}
                    className="flex-1 min-w-0 rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
                  />

                  {/* Remove Option */}
                  <button
                    type="button"
                    onClick={() => removeOption(index)}
                    disabled={form.options.length <= 2}
                    className="rounded-xl border border-slate-200 p-3 text-red-500 disabled:opacity-30"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Expiration Date */}
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Expiration Date
            </label>

            {/* No Expiration Checkbox */}
            <label className="mb-3 flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={!form.expiresAt}
                onChange={(e) => {
                  setForm((prev) => ({
                    ...prev,
                    expiresAt: e.target.checked
                      ? null
                      : formatDateTimeLocal(new Date()),
                  }));
                }}
                className="h-4 w-4 rounded accent-indigo-600"
              />

              <span className="text-sm text-slate-600">No Expiration Date</span>
            </label>

            {/* Date Picker */}
            {form.expiresAt && (
              <input
                type="datetime-local"
                name="expiresAt"
                value={form.expiresAt}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3"
              />
            )}
          </div>

          {/* Visibility */}
          <div>
            <label className="mb-3 block text-sm font-semibold">
              Select Visibility
            </label>

            <div className="flex gap-4">
              {/* Public */}
              <label className="flex flex-1 cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-indigo-500">
                <input
                  type="radio"
                  name="visibility"
                  value="public"
                  checked={form.visibility === "public"}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      visibility: e.target.value,
                    }))
                  }
                  className="h-4 w-4 accent-indigo-600"
                />

                <div>
                  <p className="text-sm font-semibold">Public</p>
                  <p className="text-xs text-slate-500">
                    Anyone can view this poll.
                  </p>
                </div>
              </label>

              {/* Private */}
              <label className="flex flex-1 cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-indigo-500">
                <input
                  type="radio"
                  name="visibility"
                  value="private"
                  checked={form.visibility === "private"}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      visibility: e.target.value,
                    }))
                  }
                  className="h-4 w-4 accent-indigo-600"
                />

                <div>
                  <p className="text-sm font-semibold">Private</p>
                  <p className="text-xs text-slate-500">
                    Anyone with the poll link can view and access this poll.
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Background Color & Font Color */}
          <div className="grid grid-cols-2 gap-4">
            {/* Background Color */}
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Background Color
              </label>

              <div className="flex items-center gap-2">
                <input
                  type="color"
                  name="bgColor"
                  value={form.bgColor}
                  onChange={handleChange}
                  className="h-12 w-14 cursor-pointer rounded-lg border p-1"
                />

                <input
                  type="text"
                  name="bgColor"
                  value={form.bgColor}
                  onChange={handleChange}
                  placeholder="#FFFFFF"
                  maxLength={7}
                  className="h-12 w-full rounded-lg border border-slate-300 px-3 text-sm uppercase outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Font Color */}
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Font Color
              </label>

              <div className="flex items-center gap-2">
                <input
                  type="color"
                  name="fontColor"
                  value={form.fontColor}
                  onChange={handleChange}
                  className="h-12 w-14 cursor-pointer rounded-lg border p-1"
                />

                <input
                  type="text"
                  name="fontColor"
                  value={form.fontColor}
                  onChange={handleChange}
                  placeholder="#000000"
                  maxLength={7}
                  className="h-12 w-full rounded-lg border border-slate-300 px-3 text-sm uppercase outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-4 font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Save size={18} />
            {saving ? "Saving..." : isEdit ? "Update Poll" : "Create Poll"}
          </button>
        </form>

        {/* Live Preview */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-slate-500">
            Live Preview
          </p>

          <div
            className="rounded-3xl p-7 shadow-xl"
            style={{
              backgroundColor: form.bgColor,
              color: form.fontColor,
            }}
          >
            <span className="mb-6 inline-block rounded-full bg-white/20 px-3 py-1 text-xs">
              PREVIEW
            </span>

            <h2 className="text-2xl font-black">
              {form.title || "Your poll title"}
            </h2>

            <p className="mt-3 text-sm opacity-80">
              {form.description || "Your poll description"}
            </p>

            <div className="mt-7 space-y-3">
              {form.options.map((option, index) => (
                <div
                  key={option._id || `option-${index}`}
                  className="rounded-xl border border-white/20 bg-white/10 p-4"
                >
                  {option.text || `Option ${index + 1}`}
                </div>
              ))}
            </div>

            <div
              className="mt-6 rounded-xl bg-white py-3 text-center text-sm font-bold"
              style={{ color: form.bgColor }}
            >
              Submit Vote
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreatePoll;
