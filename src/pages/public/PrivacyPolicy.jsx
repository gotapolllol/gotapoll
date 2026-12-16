//src/pages/public/PrivacyPolicy.jsx

"use client";

import Link from "next/link";
import {
  ShieldCheck,
  LockKeyhole,
  UserCheck,
  Database,
  Cookie,
  Eye,
  FileText,
  Mail,
  Globe,
  RefreshCw,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

const sections = [
  {
    id: "introduction",
    icon: ShieldCheck,
    title: "1. Introduction",
    content: (
      <>
        <p>
          Welcome to Gotapoll. Your privacy is important to us, and we are
          committed to protecting your personal information. This Privacy Policy
          explains how Gotapoll collects, uses, and protects information when
          you visit or use our online polling and voting platform.
        </p>
        <p>
          By accessing or using Gotapoll, you agree to the practices described
          in this Privacy Policy. If you do not agree with this policy, please
          discontinue using our platform.
        </p>
      </>
    ),
  },
  {
    id: "information",
    icon: Database,
    title: "2. Information We Collect",
    content: (
      <>
        <p>
          Gotapoll is designed to provide a simple and convenient polling
          experience. The information processed may depend on how you use our
          platform.
        </p>
        <ul>
          <li>
            <strong>Account Information:</strong> Information associated with
            your account when you register or log in.
          </li>
          <li>
            <strong>Session Information:</strong> When you log in, we use
            browser local storage solely to maintain your session information.
          </li>
          <li>
            <strong>Poll Information:</strong> Information you submit when
            creating polls, selecting voting options, or participating in polls.
          </li>
        </ul>
        <p>
          We only describe information relevant to the features you use.
          Information processed by authentication or other technical services
          may also be subject to their respective privacy policies.
        </p>
      </>
    ),
  },

  {
    id: "guest",
    icon: UserCheck,
    title: "3. Guest Users and Local Storage",
    content: (
      <>
        <p>
          We respect the privacy of visitors who use Gotapoll without logging
          in. Guest users can explore public polls and participate in voting
          without creating an account.
        </p>

        <ul>
          <li>
            Guest users do not have their personal data stored locally by
            Gotapoll in browser local storage.
          </li>
          <li>
            We do not use local storage to maintain a logged-in session for
            guest users.
          </li>
          <li>
            Guest users can browse publicly available polls and vote in polls
            that allow guest participation.
          </li>
          <li>
            Some polls may be specifically configured by their creators for
            guest users, allowing visitors to participate without logging in.
          </li>
          <li>
            Some polls may be restricted to registered or logged-in members,
            depending on the poll creator's settings.
          </li>
          <li>
            If a registered member creates a private poll, access to that poll
            and its voting functionality is restricted according to the privacy
            and participation settings selected by the poll creator. Guest users
            cannot vote in polls that require membership or authorized access.
          </li>
          <li>
            Access to the platform's full features requires users to log in.
          </li>
        </ul>

        <p>
          Please note that although guest users do not have data stored locally
          by Gotapoll, information submitted when voting or interacting with
          polls may be processed and stored on our servers as necessary to
          provide the platform's services. Information transmitted through
          normal browser requests or processed by hosting infrastructure may
          also be handled separately from browser local storage.
        </p>
      </>
    ),
  },
  {
    id: "local-storage",
    icon: LockKeyhole,
    title: "4. How We Use Local Storage",
    content: (
      <>
        <p>
          Gotapoll uses browser local storage solely for maintaining session
          information when a user is logged in.
        </p>
        <p>Our use of local storage is intended to:</p>
        <ul>
          <li>Maintain your authenticated session.</li>
          <li>Help you access features available to logged-in users.</li>
          <li>
            Provide a consistent login experience while using the platform.
          </li>
        </ul>
        <p>
          We do not use local storage for advertising, selling personal
          information, or tracking guest users.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    icon: Cookie,
    title: "5. Cookies and Similar Technologies",
    content: (
      <>
        <p>
          Gotapoll may use cookies or similar browser technologies where
          necessary for website functionality, authentication, and security.
        </p>
        <p>
          Local storage and cookies are different technologies. Our stated use
          of local storage is limited to maintaining logged-in session
          information. If cookies are used by authentication, hosting, or
          security services, their use will depend on the relevant
          implementation.
        </p>
        <p>
          You can manage or restrict cookies through your browser settings.
          However, disabling certain technologies may affect some platform
          functionality.
        </p>
      </>
    ),
  },
  {
    id: "usage",
    icon: Eye,
    title: "6. How We Use Your Information",
    content: (
      <>
        <p>Information processed through Gotapoll may be used to:</p>
        <ul>
          <li>Provide and operate our polling and voting services.</li>
          <li>Authenticate logged-in users and maintain their sessions.</li>
          <li>Enable users to create and participate in polls.</li>
          <li>Display voting results and relevant poll information.</li>
          <li>Maintain platform functionality and security.</li>
          <li>Address technical issues and improve the user experience.</li>
        </ul>
        <p>
          We do not use logged-in session information for advertising or
          unrelated tracking purposes.
        </p>
      </>
    ),
  },
  {
    id: "sharing",
    icon: ShieldCheck,
    title: "7. Data Sharing and Third Parties",
    content: (
      <>
        <p>
          Your privacy matters to us. We do not sell, rent, or share your
          logged-in session information with third parties.
        </p>
        <p>
          We do not use your session information for third-party advertising or
          marketing.
        </p>
        <p>
          Please be aware that third-party authentication providers, if used to
          access Gotapoll, may independently process information under their own
          privacy policies. Public polls and information you choose to publish
          may also be visible to other visitors.
        </p>
      </>
    ),
  },
  {
    id: "security",
    icon: LockKeyhole,
    title: "8. Data Security",
    content: (
      <>
        <p>
          We implement appropriate security measures designed to protect
          information processed through Gotapoll against unauthorized access,
          misuse, alteration, or disclosure.
        </p>
        <p>
          We take reasonable steps to maintain the security and integrity of our
          platform and protect logged-in session information.
        </p>
        <p>
          However, no internet-based platform or electronic storage method can
          be guaranteed to be completely secure. We cannot guarantee absolute
          security of information transmitted over the internet.
        </p>
      </>
    ),
  },
  {
    id: "rights",
    icon: UserCheck,
    title: "9. Your Privacy Choices and Rights",
    content: (
      <>
        <p>
          You have choices regarding your use of Gotapoll and your personal
          information.
        </p>
        <ul>
          <li>
            You can choose to browse publicly available content as a guest.
          </li>
          <li>You can log out when you finish using your account.</li>
          <li>
            You can clear browser local storage through your browser settings.
          </li>
          <li>
            You can contact us with questions or requests regarding your
            personal information.
          </li>
        </ul>
        <p>
          Clearing local storage may end your current logged-in session. It does
          not necessarily delete information maintained by our platform or other
          services.
        </p>
      </>
    ),
  },
  {
    id: "external-links",
    icon: Globe,
    title: "10. External Links",
    content: (
      <p>
        Gotapoll may contain links to external websites or services. These
        websites operate independently and may have their own privacy policies
        and practices. We are not responsible for the privacy practices or
        content of external websites. We recommend reviewing their privacy
        policies before sharing any personal information.
      </p>
    ),
  },
  {
    id: "changes",
    icon: RefreshCw,
    title: "11. Changes to This Privacy Policy",
    content: (
      <p>
        We may update this Privacy Policy from time to time to reflect changes
        in our platform, features, or privacy practices. Any updated version
        will be published on this page. We encourage visitors to review this
        page periodically to stay informed about how we protect their privacy.
      </p>
    ),
  },
  {
    id: "contact",
    icon: Mail,
    title: "12. Contact Us",
    content: (
      <>
        <p>
          If you have questions, concerns, or requests regarding this Privacy
          Policy or how Gotapoll handles your information, please contact us.
        </p>
        <p>
          <strong>Website:</strong>{" "}
          <a
            href="https://gotapoll.lol/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-indigo-600 hover:underline"
          >
            https://gotapoll.lol
          </a>
        </p>
        <p>
          <strong>Email:</strong>{" "}
          <a
            href="mailto:gotapoll.lol@gmail.com"
            className="font-semibold text-indigo-600 hover:underline"
          >
            gotapoll.lol@gmail.com
          </a>
        </p>
      </>
    ),
  },
];

export default function PrivacyPolicy() {
  return (
    <main className="min-h-screen bg-white text-slate-900">
      {/* HERO SECTION */}
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#101936] via-[#172554] to-[#312E81] text-white">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-40 -top-40 h-[450px] w-[450px] rounded-full bg-indigo-500/20 blur-[120px]" />
          <div className="absolute -right-40 top-20 h-[450px] w-[450px] rounded-full bg-blue-500/20 blur-[120px]" />
          <div
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
              backgroundSize: "45px 45px",
            }}
          />
        </div>

        <div className="relative mx-auto max-w-5xl px-5 py-20 text-center sm:py-28">
          <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-3xl border border-white/20 bg-white/10 shadow-xl backdrop-blur-md">
            <ShieldCheck size={42} className="text-indigo-200" />
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-300/30 bg-white/10 px-5 py-2 text-sm font-semibold text-indigo-200">
            <LockKeyhole size={16} />
            Your Privacy Matters
          </span>

          <h1 className="mx-auto mt-7 text-4xl font-black tracking-tight sm:text-5xl md:text-6xl">
            Privacy Policy
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
            At Gotapoll, we value your privacy. Learn how we handle your
            information, protect your sessions, and keep your polling experience
            secure.
          </p>

          <p className="mt-7 text-sm text-indigo-200">
            Effective Date: December 16, 2026
          </p>
        </div>
      </section>

      {/* PRIVACY HIGHLIGHTS */}
      <section className="relative mx-auto -mt-8 max-w-6xl px-5">
        <div className="grid gap-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-xl shadow-slate-900/5 sm:grid-cols-3 sm:p-8">
          {[
            {
              icon: UserCheck,
              title: "Guest Privacy",
              description: "No Gotapoll guest data stored in local storage.",
            },
            {
              icon: LockKeyhole,
              title: "Secure Sessions",
              description:
                "Local storage maintains logged-in session information.",
            },
            {
              icon: ShieldCheck,
              title: "Privacy First",
              description:
                "We do not share logged-in session information with third parties.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-4 p-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Icon size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="mx-auto max-w-5xl px-5 pb-12 pt-16">
        <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-7 sm:p-9">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="text-indigo-600" size={25} />
            <h2 className="text-xl font-bold">Our Privacy Commitment</h2>
          </div>
          <p className="mt-4 leading-8 text-slate-600">
            Guest users can explore publicly available content without Gotapoll
            storing their data in browser local storage. When you log in, local
            storage is used solely to maintain your session information. Access
            to the platform&apos;s full features requires login. We implement
            security measures to help protect your information.
          </p>
        </div>
      </section>

      {/* POLICY CONTENT */}
      <section className="mx-auto max-w-5xl px-5 pb-20">
        <div className="mb-10">
          <h2 className="text-2xl font-black sm:text-3xl">
            Our Privacy Policy Details
          </h2>
          <p className="mt-3 leading-7 text-slate-500">
            Please read the following sections to understand our privacy
            practices and how information is handled when using Gotapoll.
          </p>
        </div>

        <div className="space-y-6">
          {sections.map((section) => {
            const Icon = section.icon;

            return (
              <article
                key={section.id}
                id={section.id}
                className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-indigo-200 hover:shadow-lg sm:p-8"
              >
                <div className="mb-5 flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon size={24} />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                    {section.title}
                  </h2>
                </div>

                <div className="space-y-4 text-[15px] leading-8 text-slate-600 [&_li]:relative [&_li]:pl-6 [&_li]:before:absolute [&_li]:before:left-1 [&_li]:before:top-3 [&_li]:before:h-2 [&_li]:before:w-2 [&_li]:before:rounded-full [&_li]:before:bg-indigo-500 [&_ul]:space-y-2 [&_ul]:pl-1 [&_strong]:font-semibold [&_strong]:text-slate-800">
                  {section.content}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-5 pb-20">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-blue-600 px-7 py-14 text-center text-white sm:px-14">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
            <ShieldCheck size={34} />
          </div>

          <h2 className="mt-7 text-3xl font-black sm:text-4xl">
            Your Privacy Is Our Priority
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-indigo-100">
            Thank you for trusting Gotapoll. We are committed to providing a
            secure and transparent platform where everyone can share opinions
            and participate in polls with confidence.
          </p>

          <Link
            href="/polls"
            className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-4 font-bold !text-indigo-700 transition hover:bg-indigo-50"
          >
            <span className="!text-indigo-700">Explore Public Polls</span>
            <ArrowRight size={19} className="!text-indigo-700" />
          </Link>
        </div>
      </section>
    </main>
  );
}
