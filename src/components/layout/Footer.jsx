//src/components/layout/Footer.jsx

"use client";

import Link from "next/link";

import {
  Vote,
  Home,
  Users,
  ShieldCheck,
  ClipboardList,
  PlusCircle,
  Tag,
  Info,
  Mail,
  Globe,
  ShieldCheckIcon,
  ClipboardPlus,
} from "lucide-react";

import useAuth from "@/hooks/useAuth";

const Footer = () => {
  const { user } = useAuth();

  const role = user?.role?.toLowerCase();

  const hasAdminAccess = role === "admin" || role === "administrator";

  const isAdministrator = role === "administrator";

  const linkClass = "text-sm text-slate-500 transition hover:text-indigo-600";

  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-10">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Project Information */}
          <div>
            <Link to="/" href="/" className="mb-4 flex items-center gap-2">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl
                            bg-indigo-600 text-white
                            shadow-[0_0_8px_rgba(99,102,241,0.35),0_8px_25px_rgba(79,70,229,0.45),0_15px_35px_rgba(79,70,229,0.18)]
                            border border-indigo-400/30
                            transition-all duration-500
                            hover:-translate-y-1
                            hover:shadow-[0_0_12px_rgba(129,140,248,0.5),0_10px_30px_rgba(79,70,229,0.55),0_20px_40px_rgba(79,70,229,0.25)]"
              >
                <Vote size={23} strokeWidth={2.2} />
              </div>

              <span className="text-xl font-extrabold text-slate-900">
                Gota<span className="text-indigo-600">poll</span>
              </span>
            </Link>

            <p className="text-sm leading-6 text-slate-500">
              Gotapoll is an online polling platform where users can create
              polls, cast votes, and explore community opinions through
              transparent and secure voting.
            </p>
          </div>

          {/* Quick Links */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="mb-4 font-bold text-slate-900">Quick Links</h3>

              <div className="flex flex-col gap-3">
                <Link href="/" className={linkClass}>
                  <Home size={15} className="mr-2 inline" />
                  Home
                </Link>

                <Link href="/polls" className={linkClass}>
                  <Vote size={15} className="mr-2 inline" />
                  Explore Polls
                </Link>

                <Link href="/about" className={linkClass}>
                  <Info size={15} className="mr-2 inline" />
                  About Us
                </Link>

                {user && user.role === "user" && (
                  <Link href="/profile" className={linkClass}>
                    <ClipboardPlus size={15} className="mr-2 inline" />
                    Create Poll
                  </Link>
                )}

                <Link href="/privacy-policy" className={linkClass}>
                  <ShieldCheckIcon size={15} className="mr-2 inline" />
                  Privacy Policy
                </Link>
              </div>
            </div>

            {/* Admin Navigation */}
            <div className="md:hidden">
              {hasAdminAccess && (
                <>
                  <h3 className="mb-4 font-bold text-slate-900">
                    Admin Navigation
                  </h3>

                  <div className="flex flex-col gap-3">
                    {/* <Link href="/admin" className={linkClass}>
                      <ShieldCheck size={15} className="mr-2 inline" />
                      Admin Dashboard
                    </Link> */}

                    <Link href="/admin/polls" className={linkClass}>
                      <ClipboardList size={15} className="mr-2 inline" />
                      Manage Polls
                    </Link>

                    <Link href="/admin/polls/create" className={linkClass}>
                      <PlusCircle size={15} className="mr-2 inline" />
                      Create Poll
                    </Link>

                    {isAdministrator && (
                      <>
                        <Link
                          href="/administrator/category"
                          className={linkClass}
                        >
                          <Tag size={15} className="mr-2 inline" />
                          Categories
                        </Link>

                        <Link href="/administrator/users" className={linkClass}>
                          <Users size={15} className="mr-2 inline" />
                          Manage Users
                        </Link>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Features */}
          <div>
            <h3 className="mb-4 font-bold text-slate-900">Our Features</h3>

            <div className="flex flex-col gap-3 text-sm text-slate-500">
              <p>✓ Easy Online Voting</p>
              <p>✓ Live Poll Results</p>
              <p>✓ Secure Authentication</p>
              <p>✓ Duplicate Vote Prevention</p>
              <p>✓ Community Engagement</p>
              <p>✓ Poll Management</p>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 font-bold text-slate-900">Contact Us</h3>

            <Link href="/contact" className={linkClass}>
              <Mail size={15} className="mr-2 inline" />
              Contact Us
            </Link>

            <p className="mt-3 text-sm text-slate-500">
              Have questions or suggestions? Feel free to contact us.
            </p>

            <h3 className="mb-4 mt-6 font-bold text-slate-900">Follow Us</h3>

            <div className="flex items-center gap-3">
              <a
                href="https://www.facebook.com/profile.php?id=61597582174363"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="rounded-lg border border-slate-200 bg-white p-2 transition hover:bg-blue-50"
              >
                <img
                  src="https://cdn.simpleicons.org/facebook/1877F2"
                  alt="Facebook"
                  className="h-[19px] w-[19px]"
                />
              </a>

              <a
                href="https://www.instagram.com/gotapoll/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="rounded-lg border border-slate-200 bg-white p-2 transition hover:bg-pink-50"
              >
                <img
                  src="https://cdn.simpleicons.org/instagram/E4405F"
                  alt="Instagram"
                  className="h-[19px] w-[19px]"
                />
              </a>

              <a
                href="https://x.com/gotapoll"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
                className="rounded-lg border border-slate-200 bg-white p-2 transition hover:bg-slate-100"
              >
                <img
                  src="https://cdn.simpleicons.org/x/000000"
                  alt="X"
                  className="h-[19px] w-[19px]"
                />
              </a>

              <a
                href="https://www.reddit.com/user/gotapoll/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Reddit"
                className="rounded-lg border border-slate-200 bg-white p-2 transition hover:bg-orange-50"
              >
                <img
                  src="https://cdn.simpleicons.org/reddit/FF4500"
                  alt="Reddit"
                  className="h-[19px] w-[19px]"
                />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="mt-10 border-t border-slate-200 pt-5">
          <div className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row">
            <p className="text-xs text-slate-500">
              © {new Date().getFullYear()} Gotapoll. All rights reserved.
            </p>

            <p className="text-xs text-slate-500">
              Developed by{" "}
              <a
                href="mailto:gotapoll.lol@gmail.com"
                className="font-semibold text-indigo-600 hover:underline"
              >
                Gotapoll Team
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
