//src/app/page.js

import Home from "@/pages/public/Home";
import config from "@/config/config";
import { getDashboardPollsServer } from "@/api/server-poll.api";

export const revalidate = 60;

async function fetchPolls() {
  try {
    return await getDashboardPollsServer();
  } catch (error) {
    console.error("Homepage polls fetch error:", error);
    return [];
  }
}

export async function generateMetadata() {
  const polls = await fetchPolls();

  // Get unique categories
  const categories = [
    ...new Set(polls.map((poll) => poll.categoryName).filter(Boolean)),
  ];

  // Get latest poll titles
  const pollTitles = polls
    .slice(0, 3)
    .map((poll) => poll.title)
    .filter(Boolean);

  // Collect SEO keywords from all polls
  const pollKeywords = [
    ...new Set(
      polls
        .flatMap((poll) => poll.seoKeywords || [])
        .filter(Boolean)
        .map((keyword) => keyword.trim()),
    ),
  ];

  const categoryText = categories.join(", ");

  // Website title
  const title = categories.length
    ? `Free Poll Maker & Voting Website | ${categoryText} Polls | Gotapoll`
    : "Free Poll Maker & Online Voting Website | Gotapoll";

  // Dynamic SEO description
  const description = pollTitles.length
    ? `Gotapoll is a free online poll maker and voting website. Explore trending polls like ${pollTitles.join(", ")}. Create polls and share your opinions for free.`
    : "Create free online polls with Gotapoll. Make polls, collect votes, share opinions and explore trending public polls with our free online voting platform.";

  const seoDescription = description.slice(0, 160);

  // Main website SEO keywords
  const mainKeywords = [
    "Gotapoll",
    "free poll maker",
    "free online poll maker",
    "free poll creator",
    "free polling website",
    "free polling system",
    "free online polling system",
    "free voting system",
    "free online voting system",
    "free voting website",
    "online voting system website",
    "free online voting platform",
    "create free polls",
    "create polls online for free",
    "make a free online poll",
    "poll maker online free",
    "online poll creator",
    "free public polls",
    "free public voting system",
    "online polling platform",
    "public voting website",
    "community polling website",
    "vote online for free",
    "trending online polls",
    "opinion polling website",
  ];

  // Combine all keywords without duplicates
  const keywords = [
    ...new Set([
      ...mainKeywords,
      ...categories.map((category) => `${category} polls`),
      ...pollKeywords,
    ]),
  ];

  const canonical = config.APP_URL;

  return {
    title,
    description: seoDescription,
    keywords,

    alternates: {
      canonical,
    },

    robots: {
      index: true,
      follow: true,
    },

    openGraph: {
      title,
      description: seoDescription,
      url: canonical,
      siteName: "Gotapoll",
      type: "website",
      locale: "en_US",
    },

    twitter: {
      card: "summary_large_image",
      title,
      description: seoDescription,
    },
  };
}

export default async function Page() {
  return <Home />;
}
