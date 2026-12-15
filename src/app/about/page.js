//src/app/about/page.js

import config from "@/config/config";
import AboutUs from "@/pages/public/AboutUs";

export const metadata = {
  title: "About Gotapoll | A Platform for Every Opinion",
  description:
    "Discover Gotapoll, an online polling and voting platform where people create polls, share opinions, vote on trending topics and explore public perspectives.",

  keywords: [
    "About Gotapoll",
    "online polling platform",
    "online voting website",
    "public opinion polls",
    "create online polls",
    "vote online",
    "share opinions",
    "community polls",
  ],

  alternates: {
    canonical: `${config.APP_URL}/about`,
  },

  robots: {
    index: true,
    follow: true,
  },

  openGraph: {
    title: "About Gotapoll | Every Opinion Deserves a Voice",
    description:
      "Learn how Gotapoll brings people together through online polls, voting and shared opinions.",
    url: `${config.APP_URL}/about`,
    siteName: "Gotapoll",
    type: "website",
    images: [
      {
        url: `${config.APP_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "About Gotapoll",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "About Gotapoll | Every Opinion Deserves a Voice",
    description:
      "Discover a platform where every opinion has the opportunity to be heard.",
    images: [`${config.APP_URL}/og-image.png`],
  },
};

export default function AboutPage() {
  return <AboutUs />;
}
