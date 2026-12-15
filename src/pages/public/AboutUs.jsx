//src/pages/public/AboutUs.jsx

"use client";

import Link from "next/link";
import {
  Vote,
  Users,
  BarChart3,
  MessageCircle,
  Lightbulb,
  Target,
  Globe2,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  Heart,
  Sparkles,
  ChartNoAxesCombined,
  CircleHelp,
} from "lucide-react";

const features = [
  {
    icon: Vote,
    title: "Create Your Own Polls",
    description:
      "Create interesting questions, add voting options and invite people to share their opinions.",
    color: "bg-indigo-100 text-indigo-600",
  },
  {
    icon: Users,
    title: "Participate in Polls",
    description:
      "Explore public polls, select your preferred options and make your voice count.",
    color: "bg-blue-100 text-blue-600",
  },
  {
    icon: BarChart3,
    title: "Real-Time Voting Results",
    description:
      "Explore voting statistics, percentages and results to understand what people think.",
    color: "bg-purple-100 text-purple-600",
  },
  {
    icon: Globe2,
    title: "Explore Multiple Categories",
    description:
      "Discover polls about sports, politics, entertainment, technology, education and lifestyle.",
    color: "bg-pink-100 text-pink-600",
  },
  {
    icon: MessageCircle,
    title: "Share Your Perspective",
    description:
      "Express your opinions and discover different viewpoints from other participants.",
    color: "bg-orange-100 text-orange-600",
  },
  {
    icon: ShieldCheck,
    title: "Flexible Voting Options",
    description:
      "Poll creators can configure participation requirements and voting preferences.",
    color: "bg-emerald-100 text-emerald-600",
  },
];

const steps = [
  {
    number: "01",
    icon: CircleHelp,
    title: "Discover a Poll",
    description:
      "Browse interesting questions and trending public polls across different categories.",
  },
  {
    number: "02",
    icon: Vote,
    title: "Cast Your Vote",
    description:
      "Choose your preferred option and participate in the conversation.",
  },
  {
    number: "03",
    icon: ChartNoAxesCombined,
    title: "Explore Results",
    description:
      "Discover voting percentages and see how other participants voted.",
  },
];

const categories = [
  { icon: "🏏", name: "Sports", description: "Matches, teams and players" },
  { icon: "🌍", name: "Politics", description: "Public issues and opinions" },
  {
    icon: "🎬",
    name: "Entertainment",
    description: "Movies, music and celebrities",
  },
  { icon: "📚", name: "Education", description: "Learning and opportunities" },
  {
    icon: "💻",
    name: "Technology",
    description: "Innovation and digital trends",
  },
  { icon: "❤️", name: "Lifestyle", description: "Everyday choices and trends" },
];

const AboutUs = () => {
  return (
    <main className="overflow-hidden bg-white text-slate-900">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#111B38] text-white">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />

        {/* HERO SECTION */}
        <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#101936] via-[#172554] to-[#312E81] text-white">
          {/* Background Decorations */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-indigo-500/20 blur-[120px]" />
            <div className="absolute -right-40 top-20 h-[450px] w-[450px] rounded-full bg-blue-500/20 blur-[120px]" />
            <div className="absolute bottom-0 left-1/2 h-72 w-96 -translate-x-1/2 rounded-full bg-purple-500/20 blur-[100px]" />

            {/* Decorative Grid */}
            <div
              className="absolute inset-0 opacity-[0.07]"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
                backgroundSize: "45px 45px",
              }}
            />
          </div>

          <div className="relative mx-auto max-w-7xl px-5 py-24 text-center sm:py-32 lg:py-36">
            {/* Badge */}
            <div className="mx-auto mb-8 inline-flex items-center gap-2 rounded-full border border-indigo-300/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-indigo-200 shadow-lg backdrop-blur-md">
              <Sparkles size={17} className="text-yellow-300" />
              Welcome to Gotapoll
              <span className="ml-1 rounded-full bg-indigo-400/20 px-2 py-0.5 text-xs text-indigo-100">
                Your Voice Matters
              </span>
            </div>

            {/* Main Heading */}
            <h1 className="mx-auto max-w-5xl text-4xl font-black leading-[1.15] tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
              Every Opinion
              <span className="mt-2 block bg-gradient-to-r from-indigo-300 via-blue-300 to-purple-300 bg-clip-text text-transparent">
                Deserves a Voice.
              </span>
            </h1>

            {/* Description */}
            <p className="mx-auto mt-8 max-w-3xl text-base leading-8 text-slate-300 sm:text-lg lg:text-xl">
              Gotapoll is your destination for online polls and voting. Create
              questions, share your opinions, participate in interesting polls
              and discover what people really think. Because every opinion has
              the power to start a conversation.
            </p>

            {/* CTA Buttons */}
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/polls"
                className="group inline-flex w-full items-center justify-center gap-3 rounded-xl bg-white px-8 py-4 font-bold !text-indigo-700 shadow-xl shadow-indigo-950/20 transition duration-300 hover:-translate-y-1 hover:bg-indigo-50 sm:w-auto"
              >
                <Vote size={20} />
                <span className="!text-indigo-700">Explore Public Polls</span>
                <ArrowRight
                  size={19}
                  className="!text-indigo-700 transition-transform group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-8 py-4 font-bold text-white backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:bg-white/20 sm:w-auto"
              >
                Discover Gotapoll
                <ArrowRight size={19} />
              </Link>
            </div>

            {/* Feature Highlights */}
            <div className="mx-auto mt-16 flex max-w-3xl flex-wrap items-center justify-center gap-x-8 gap-y-5 border-t border-white/15 pt-9 text-sm font-medium text-slate-300">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={18} className="text-green-400" />
                Create Polls
              </span>

              <span className="flex items-center gap-2">
                <CheckCircle2 size={18} className="text-green-400" />
                Vote Online
              </span>

              <span className="flex items-center gap-2">
                <CheckCircle2 size={18} className="text-green-400" />
                Explore Results
              </span>

              <span className="flex items-center gap-2">
                <CheckCircle2 size={18} className="text-green-400" />
                Share Opinions
              </span>
            </div>

            {/* Bottom Decorative Indicator */}
            <div className="mt-16 flex justify-center">
              <div className="flex h-10 w-6 items-start justify-center rounded-full border-2 border-white/30 p-1">
                <div className="h-2 w-1 rounded-full bg-white/80" />
              </div>
            </div>
          </div>
        </section>
      </section>

      {/* INTRODUCTION */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-600">
            About Our Platform
          </span>

          <h2 className="mt-4 text-3xl font-black sm:text-4xl">
            Bringing People and Opinions Together
          </h2>

          <p className="mt-6 text-lg leading-8 text-slate-600">
            Gotapoll makes it easier for people to create polls, participate in
            online voting and explore public opinions. Whether it is a question
            about sports, education, technology, entertainment or everyday life,
            Gotapoll provides a space to express a choice and discover what
            others think.
          </p>

          <p className="mt-4 leading-7 text-slate-500">
            We believe asking questions and listening to different perspectives
            can make conversations more engaging and meaningful.
          </p>
        </div>
      </section>

      {/* FEATURES */}
      <section className="bg-slate-50 py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-600">
              What We Offer
            </span>

            <h2 className="mt-4 text-3xl font-black sm:text-4xl">
              Everything You Need to Share Your Opinion
            </h2>

            <p className="mt-4 text-slate-600">
              Discover the features that make online polling and participation
              simple and engaging.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-slate-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
                >
                  <div
                    className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl ${feature.color}`}
                  >
                    <Icon size={27} />
                  </div>

                  <h3 className="text-xl font-bold">{feature.title}</h3>

                  <p className="mt-3 leading-7 text-slate-500">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:py-24">
        <div className="mb-14 text-center">
          <span className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-600">
            Simple Process
          </span>

          <h2 className="mt-4 text-3xl font-black sm:text-4xl">
            How Gotapoll Works
          </h2>

          <p className="mt-4 text-slate-500">
            Three simple steps to make your opinion count.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className="rounded-2xl border border-slate-100 p-8 text-center transition hover:border-indigo-200 hover:shadow-lg"
              >
                <span className="text-5xl font-black text-indigo-100">
                  {step.number}
                </span>

                <div className="mx-auto mt-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 text-white">
                  <Icon size={30} />
                </div>

                <h3 className="mt-6 text-xl font-bold">{step.title}</h3>

                <p className="mt-3 leading-7 text-slate-500">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="bg-[#111B38] py-20 text-white lg:py-24">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mb-12 text-center">
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-300">
              Explore Different Topics
            </span>

            <h2 className="mt-4 text-3xl font-black sm:text-4xl">
              One Platform. Countless Perspectives.
            </h2>

            <p className="mt-4 text-slate-300">
              Discover polls across topics that matter to you.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {categories.map((category) => (
              <div
                key={category.name}
                className="rounded-2xl border border-white/10 bg-white/5 p-5 text-center transition hover:-translate-y-1 hover:bg-white/10"
              >
                <span className="text-4xl">{category.icon}</span>

                <h3 className="mt-4 font-bold">{category.name}</h3>

                <p className="mt-2 text-xs leading-5 text-slate-400">
                  {category.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MISSION AND VISION */}
      <section className="mx-auto grid max-w-7xl gap-7 px-5 py-20 md:grid-cols-2 lg:py-24">
        <div className="rounded-3xl bg-indigo-50 p-8 sm:p-10">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white">
            <Target size={29} />
          </div>

          <h2 className="text-2xl font-black">Our Mission</h2>

          <p className="mt-5 leading-8 text-slate-600">
            Our mission is to make sharing opinions and participating in polls
            accessible and engaging. We want to create a platform where people
            can express their choices, explore perspectives and take part in
            meaningful conversations.
          </p>
        </div>

        <div className="rounded-3xl bg-blue-50 p-8 sm:p-10">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white">
            <Globe2 size={29} />
          </div>

          <h2 className="text-2xl font-black">Our Vision</h2>

          <p className="mt-5 leading-8 text-slate-600">
            We envision a world where different perspectives can be shared,
            discovered and understood through simple and accessible digital
            participation. Every question can start a conversation, and every
            opinion can add another perspective.
          </p>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-5 pb-20 lg:pb-24">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-blue-600 px-7 py-16 text-center text-white sm:px-14">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
            <Heart size={32} />
          </div>

          <h2 className="mt-7 text-3xl font-black sm:text-4xl">
            Your Opinion Matters. Make It Count.
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-indigo-100">
            Explore public polls, participate in interesting questions and
            discover what people think. Your voice belongs in the conversation.
          </p>

          <Link
            href="/polls"
            className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-4 font-bold !text-indigo-700 opacity-100 transition hover:bg-indigo-50"
          >
            <span className="!text-indigo-700">Start Exploring Polls</span>
            <ArrowRight size={19} className="text-indigo-700" />
          </Link>
        </div>
      </section>
    </main>
  );
};

export default AboutUs;
