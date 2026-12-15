//src/pages/public/ContactUs.jsx

"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Mail,
  MessageCircle,
  Send,
  User,
  AtSign,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Headphones,
  Globe2,
  Loader2,
  AlertCircle,
} from "lucide-react";
import useAuth from "@/hooks/useAuth";
import { contactUs } from "@/api/user.api";

const ContactUs = () => {
    const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: user?.email || "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  setError("");
  setSuccess("");

  const name = formData.name.trim();
  const email = formData.email.trim();
  const message = formData.message.trim();

  if (!name || !email || !message) {
    setError("Please fill in all fields.");
    return;
  }

  setLoading(true);

  try {
    const response = await contactUs({
      name,
      email,
      message,
    });

    setSuccess(
      response?.data?.message ||
        "Your message has been sent successfully. Please check your email for acknowledgement."
    );

    setFormData({
      name: "",
      email: "",
      message: "",
    });

  } catch (err) {
    setError(
      err?.response?.data?.message ||
        "Something went wrong. Please try again."
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <main className="overflow-hidden bg-white text-slate-900">
      {/* HERO SECTION */}
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#101936] via-[#172554] to-[#312E81] text-white">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-indigo-500/20 blur-[120px]" />
          <div className="absolute -right-40 top-20 h-[450px] w-[450px] rounded-full bg-blue-500/20 blur-[120px]" />
          <div className="absolute bottom-0 left-1/2 h-72 w-96 -translate-x-1/2 rounded-full bg-purple-500/20 blur-[100px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-5 py-28 text-center sm:py-32">
          <div className="mx-auto mb-8 inline-flex items-center gap-2 rounded-full border border-indigo-300/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-indigo-200">
            <Sparkles size={17} className="text-yellow-300" />
            Contact Gotapoll
          </div>

          <h1 className="mx-auto max-w-5xl text-4xl font-black sm:text-6xl lg:text-7xl">
            Let's Start a
            <span className="mt-2 block bg-gradient-to-r from-indigo-300 via-blue-300 to-purple-300 bg-clip-text text-transparent">
              Conversation.
            </span>
          </h1>

          <p className="mx-auto mt-8 max-w-3xl text-base leading-8 text-slate-300 sm:text-xl">
            Have a question, suggestion or feedback? We'd love to hear from you.
            Get in touch with our team and let us know how we can help.
          </p>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="mx-auto max-w-7xl px-5 py-20">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-600">
            Get in Touch
          </span>

          <h2 className="mt-4 text-3xl font-black sm:text-4xl">
            We'd Love to Hear From You
          </h2>

          <p className="mt-6 text-lg leading-8 text-slate-600">
            Whether you have questions about creating polls, participating in
            voting, sharing feedback or exploring Gotapoll, feel free to send us
            a message.
          </p>
        </div>
      </section>

      {/* CONTACT FORM */}
      <section className="bg-slate-50 px-5 py-20">
        <div className="mx-auto grid max-w-7xl items-start gap-12 lg:grid-cols-5">
          {/* CONTACT INFORMATION */}
          <div className="lg:col-span-2">
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-600">
              Contact Information
            </span>

            <h2 className="mt-4 text-3xl font-black leading-tight sm:text-4xl">
              Let's Make Your Experience Better.
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              Your feedback helps us improve Gotapoll. Share your thoughts,
              report an issue or ask us anything about our platform.
            </p>

            <div className="mt-10 space-y-6">
              {[
                {
                  icon: Mail,
                  title: "Email Support",
                  description: "Send us your questions and enquiries.",
                  color: "bg-indigo-100 text-indigo-600",
                },
                {
                  icon: MessageCircle,
                  title: "Feedback & Suggestions",
                  description: "Share your ideas to improve Gotapoll.",
                  color: "bg-blue-100 text-blue-600",
                },
                {
                  icon: Headphones,
                  title: "User Assistance",
                  description: "Get help using our polling platform.",
                  color: "bg-purple-100 text-purple-600",
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                  >
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${item.color}`}
                    >
                      <Icon size={23} />
                    </div>

                    <div>
                      <h3 className="font-bold">{item.title}</h3>
                      <p className="mt-1 text-sm leading-6 text-slate-500">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* FORM */}
          <div className="lg:col-span-3">
            <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-xl sm:p-10">
              <h2 className="text-2xl font-black sm:text-3xl">
                Send Us a Message
              </h2>

              <p className="mt-3 text-sm text-slate-500">
                Fill out the form below and we'll get back to you.
              </p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                {/* NAME */}
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm font-bold text-slate-700"
                  >
                    Full Name
                  </label>

                  <div className="relative">
                    <User
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="text"
                      id="name"
                      name="name"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={handleChange}
                      maxLength={100}
                      autoComplete="name"
                      required
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                    />
                  </div>
                </div>

                {/* EMAIL */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-bold text-slate-700"
                  >
                    Email Address
                  </label>

                  <div className="relative">
                    <AtSign
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="email"
                      id="email"
                      name="email"
                      placeholder="Enter your email address"
                      value={formData.email}
                      onChange={handleChange}
                      maxLength={254}
                      autoComplete="email"
                      required
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                    />
                  </div>
                </div>

                {/* MESSAGE */}
                <div>
                  <label
                    htmlFor="message"
                    className="mb-2 block text-sm font-bold text-slate-700"
                  >
                    Your Message
                  </label>

                  <textarea
                    id="message"
                    name="message"
                    rows={6}
                    placeholder="Tell us how we can help you..."
                    value={formData.message}
                    onChange={handleChange}
                    maxLength={5000}
                    required
                    className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                  />

                  <p className="mt-2 text-right text-xs text-slate-400">
                    {formData.message.length}/5000 characters
                  </p>
                </div>

                {/* ERROR */}
                {error && (
                  <div
                    role="alert"
                    className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                  >
                    <AlertCircle size={20} />
                    {error}
                  </div>
                )}

                {/* SUCCESS */}
                {success && (
                  <div
                    role="status"
                    className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
                  >
                    <CheckCircle2 size={20} />
                    {success}
                  </div>
                )}

                {/* SUBMIT */}
                <button
                  type="submit"
                  disabled={loading}
                  className="group flex w-full items-center justify-center gap-3 rounded-xl bg-indigo-600 px-7 py-4 font-bold text-white shadow-lg transition hover:-translate-y-1 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />
                      Sending Message...
                    </>
                  ) : (
                    <>
                      <Send size={19} />
                      Send Message
                      <ArrowRight
                        size={19}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </>
                  )}
                </button>

                <p className="text-center text-xs leading-6 text-slate-400">
                  Your information will be used to respond to your enquiry.
                </p>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* WHY CONTACT US */}
      <section className="mx-auto max-w-7xl px-5 py-20">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-600">
            We're Listening
          </span>

          <h2 className="mt-4 text-3xl font-black sm:text-4xl">
            Every Message Matters to Us
          </h2>

          <p className="mt-5 leading-8 text-slate-500">
            Your questions, ideas and feedback help us make online polling and
            voting more accessible and engaging.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {[
            {
              icon: Globe2,
              title: "Open Communication",
              description: "We welcome questions and ideas from our community.",
            },
            {
              icon: MessageCircle,
              title: "Your Feedback",
              description: "Your suggestions help improve Gotapoll.",
            },
            {
              icon: Headphones,
              title: "User Support",
              description: "We're here to help with your platform questions.",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-100 p-7 text-center transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
                  <Icon size={27} />
                </div>

                <h3 className="mt-5 text-lg font-bold">{item.title}</h3>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-5 pb-20">
        <div className="mx-auto max-w-7xl rounded-3xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-blue-600 px-7 py-16 text-center text-white sm:px-14">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
            <MessageCircle size={32} />
          </div>

          <h2 className="mt-7 text-3xl font-black sm:text-4xl">
            Have Something to Share?
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-indigo-100">
            Your voice matters at Gotapoll. Whether it's an idea, question or
            suggestion, we're always happy to listen.
          </p>

          <Link
            href="/polls"
            className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-4 font-bold !text-indigo-700 transition hover:bg-indigo-50"
          >
            <span className="!text-indigo-700">Explore Gotapoll</span>
            <ArrowRight size={19} className="!text-indigo-700" />
          </Link>
        </div>
      </section>
    </main>
  );
};

export default ContactUs;
