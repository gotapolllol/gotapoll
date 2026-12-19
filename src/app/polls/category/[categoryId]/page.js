//src/app/polls/category/[categoryId]/page.js

import PollCategoryDetails from "@/pages/public/PollCategoryDetails";
import config from "@/config/config";
import { getCategoriesPollsServer } from "@/api/server-poll.api";

export const revalidate = 60;


export async function generateMetadata({ params }) {
  const { categoryId } = await params;

  let data = {};

  try {
    data = await getCategoriesPollsServer(categoryId);
  } catch (error) {
    console.error("Category SEO fetch error:", error);
  }

  // Extract category information
  const category = data?.category || {};
  const categoryName = category.name || "Public";

  // Extract polls
  const polls = data?.polls || [];
  const totalPolls = data?.totalPolls || polls.length;

  // Extract poll titles
  const pollTitles = polls
    .map((poll) => poll.title)
    .filter(Boolean);

  // Extract SEO keywords from all polls
  const pollKeywords = polls.flatMap(
    (poll) => poll.seoKeywords || []
  );

  // Remove duplicate keywords
  const uniquePollKeywords = [
    ...new Set(
      pollKeywords
        .filter(Boolean)
        .map((keyword) => keyword.trim())
        .filter(Boolean)
    ),
  ];

  // Category SEO title
  const title =
    `${categoryName} Polls & Online Voting | Trending ${categoryName} Topics | Gotapoll`;

  // Category SEO description
  const description =
    `Explore ${totalPolls} ${categoryName.toLowerCase()} polls on Gotapoll. Vote online, share your opinions and discover what people think about trending ${categoryName.toLowerCase()} topics.`;

  const seoDescription = description.slice(0, 160).trim();

  // Canonical URL
  const canonical =
    `${config.APP_URL.replace(/\/$/, "")}/polls/category/${encodeURIComponent(categoryId)}`;

  // Main category SEO keywords
  const mainKeywords = [
    "Gotapoll",
    `${categoryName.toLowerCase()} polls`,
    `${categoryName.toLowerCase()} voting`,
    `online ${categoryName.toLowerCase()} polls`,
    `trending ${categoryName.toLowerCase()} polls`,
    `latest ${categoryName.toLowerCase()} polls`,
    `${categoryName.toLowerCase()} opinion polls`,
    `${categoryName.toLowerCase()} public polls`,
    `${categoryName.toLowerCase()} voting website`,
    "free online polls",
    "public opinion polls",
    "online voting platform",
    "vote online",
    "trending polls",
    "public polls",
    ...pollTitles,
  ];

  // Combine all keywords
  const keywords = [
    ...new Set([
      ...mainKeywords,
      ...uniquePollKeywords,
    ]),
  ];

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


export default function PollCategoryDetailsPage() {
  return <PollCategoryDetails />;
}
