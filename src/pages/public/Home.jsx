//src/pages/public/Home.jsx


"use client";

import Link from "next/link";
import {
  ArrowRight,
  Vote,
  ShieldCheck,
  BarChart3,
} from "lucide-react";

import { useState } from "react";

// import PollList from "./PollList";
import Login from "./Login";
import HeroSlider from "./HeroSlider";
import PollList from "./PollList";

const Home = () => {
  const [loginOpen, setLoginOpen] = useState(false);

  return (
    <>
      <div>
        {/* Hero Section */}
        <section className="relative overflow-hidden px-5 text-white">
          <HeroSlider setLoginOpen={setLoginOpen} />
        </section>

        {/* Features Section */}
        <section className="mx-auto grid max-w-7xl gap-5 px-5 pt-12 pb-1 sm:grid-cols-3">
          {[
            {
              icon: Vote,
              title: "Easy Voting",
              description: "Cast your vote with a simple click.",
            },
            {
              icon: BarChart3,
              title: "Live Results",
              description: "See how the community votes.",
            },
            {
              icon: ShieldCheck,
              title: "Secure Voting",
              description:
                "Authenticated voting with duplicate prevention.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-6"
            >
              <item.icon
                className="mb-4 text-indigo-600"
                size={28}
              />

              <h3 className="font-bold text-slate-900">
                {item.title}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {item.description}
              </p>
            </div>
          ))}
        </section>

        {/* Poll List */}
        <PollList compact={2} viewMore={false} />
      </div>

      {/* Login OTP Popup */}
      <Login
        isOpen={loginOpen}
        onClose={() => setLoginOpen(false)}
      />
    </>
  );
};

export default Home;
