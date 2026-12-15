//src/app/page.js


import Home from "@/pages/public/Home";
import config from "@/config/config";
import { getDashboardPollsServer } from "@/api/server-poll.api";

export const dynamic = "force-dynamic";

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

  const categories = [
    ...new Set(
      polls
        .map((poll) => poll.categoryName)
        .filter(Boolean)
    ),
  ];

  const pollTitles = polls
    .slice(0, 3)
    .map((poll) => poll.title)
    .filter(Boolean);

  const categoryText = categories.join(", ");

  const title = categories.length
    ? `Vote on Trending ${categoryText} Polls | Gotapoll`
    : "Gotapoll - Online Polls & Voting Platform";

  const description = pollTitles.length
    ? `Explore trending polls: ${pollTitles.join(" | ")}. Vote on ${categoryText || "popular topics"}, share your opinion and discover what people think on Gotapoll.`
    : "Join Gotapoll to explore trending public polls, cast your vote, share opinions and discover people's views on popular topics.";

  const seoDescription = description.slice(0, 160);

  const canonical = config.APP_URL;

  return {
    title,
    description: seoDescription,

    keywords: [
      "Gotapoll",
      "online polls",
      "online voting",
      "public polls",
      "trending polls",
      "vote online",
      ...categories.map((category) => `${category} polls`),
    ],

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

