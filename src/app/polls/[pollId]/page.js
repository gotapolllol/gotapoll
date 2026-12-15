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
  const poll = await fetchPoll(pollId);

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

  // SEO only for public polls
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

  const title = poll.title || "Public Poll";
  const category = poll.categoryName || "Public Poll";

  const description =
    poll.description?.replace(/\s+/g, " ").trim().slice(0, 155) ||
    `Vote in ${title} on Gotapoll. Share your opinion and see what others think.`;

  const canonicalUrl = `${config.APP_URL}/polls/${pollId}`;

  const indexable = poll.seo?.indexable !== false && poll.pollType !== "email";

  const keywords = [
    title,
    `${category} polls`,
    `${category} voting`,
    "online polls",
    "public voting",
    "Gotapoll",
  ];

  const ogImage = `${config.APP_URL}/og-image.png`;

  return {
    title: `${title} | ${APP_NAME}`,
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
      title,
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
      title,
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
      {/* {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )} */}

      <PollDetails pollId={pollId} />
    </>
  );
}
