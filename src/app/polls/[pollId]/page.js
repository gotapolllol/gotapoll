//src/app/polls/[pollId]/page.js

import { notFound } from "next/navigation";

import config from "@/config/config";
import PollDetails from "@/pages/public/PollDetails";
import { getPublicPollServer } from "@/api/server-poll.api";

const APP_NAME = "GotaPoll"

// Fetch poll
async function fetchPoll(pollId) {
  return await getPublicPollServer(pollId);
}

// Dynamic SEO metadata

export async function generateMetadata({ params }) {
  const { pollId } = await params;

  let poll;

  try {
    poll = await fetchPoll(pollId);
  } catch (error) {
    console.error("Poll SEO fetch error:", error);
  }

  // Poll not found
  if (!poll) {
    return {
      title: "Poll Not Found | Gotapoll",
      description: "The requested poll could not be found.",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  // Private polls should not be indexed
  if (poll.visibility !== "public") {
    return {
      title: "Private Poll | Gotapoll",
      robots: {
        index: false,
        follow: false,
        googleBot: {
          index: false,
          follow: false,
        },
      },
    };
  }

  // Poll information
  const title = poll.title || "Public Poll";
  const category = poll.categoryId.name || "Public";

  // Clean description (remove Markdown formatting)
  const cleanDescription = (poll.description || "")
    .replace(/\*/g, "")
    .replace(/[#_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  const description = cleanDescription
    ? cleanDescription.length > 157
      ? cleanDescription.slice(0, 157).replace(/\s+\S*$/, "").trim() + "..."
      : cleanDescription
    : `Vote in ${title} on Gotapoll. Share your opinion and see what others think.`;

  // Canonical URL
  const canonicalUrl =
    `${config.APP_URL.replace(/\/$/, "")}/polls/${pollId}`;

  // Indexing rules
  const indexable =
    poll.seo?.indexable !== false &&
    poll.pollType !== "email";

  // Main SEO keywords
  const mainKeywords = [
    title,
    `${category} polls`,
    `${category} voting`,
    `online ${category} polls`,
    "online polls",
    "public voting",
    "trending polls",
    "share your opinion",
    "vote online",
    "Gotapoll",
  ];

  // Extract custom SEO keywords
  const customKeywords = poll.seoKeywords || [];

  // Combine and remove duplicates
  const keywords = [
    ...new Set(
      [...mainKeywords, ...customKeywords]
        .filter(Boolean)
        .map((keyword) => keyword.trim())
        .filter(Boolean)
    ),
  ];

  // Social sharing image
  const ogImage = `${config.APP_URL.replace(/\/$/, "")}/og-image.png`;

  // SEO title
  const seoTitle = `${title} | Gotapoll`;

  return {
    title: seoTitle,
    description,
    keywords,

    alternates: {
      canonical: canonicalUrl,
    },

    robots: {
      index: indexable,
      follow: true,
      googleBot: {
        index: indexable,
        follow: true,
      },
    },

    openGraph: {
      title: seoTitle,
      description,
      url: canonicalUrl,
      siteName: APP_NAME,
      type: "website",
      locale: "en_US",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title: seoTitle,
      description,
      images: [ogImage],
    },
  };
}


// Poll page
export default async function PollDetailsPage({ params }) {
  const { pollId } = await params;
  const poll = await fetchPoll(pollId);

  if (!poll) {
    notFound();
  }

  // Generate structured data only for public polls
  const jsonLd =
    poll.visibility === "public"
      ? {
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: poll.title,
          description: poll.description || "",
          url: `${config.APP_URL}/polls/${pollId}`,
          publisher: {
            "@type": "Organization",
            name: APP_NAME,
            url: config.APP_URL,
          },
          mainEntity: {
            "@type": "Question",
            name: poll.title,
            text: poll.description || "",
            answerCount: poll.totalVotes || 0,
            suggestedAnswer: (poll.options || []).map((option) => ({
              "@type": "Answer",
              text: option.text,
            })),
          },
        }
      : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )}

      <PollDetails pollId={pollId} />
    </>
  );
}
