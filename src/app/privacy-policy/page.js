//src/app/privacy-policy/page.js

import config from "@/config/config";
import PrivacyPolicy from "@/pages/public/PrivacyPolicy";

export const metadata = {
  title: "Privacy Policy | Gotapoll",

  description:
    "Read Gotapoll's Privacy Policy to understand how we handle account information, guest access, browser local storage, user sessions and data security.",

  keywords: [
    "Gotapoll Privacy Policy",
    "online polling privacy policy",
    "user data protection",
    "guest user privacy",
    "local storage privacy",
    "online voting privacy",
    "data security",
  ],

  alternates: {
    canonical: `${config.APP_URL}/privacy-policy`,
  },

  robots: {
    index: true,
    follow: true,
  },

  openGraph: {
    title: "Privacy Policy | Gotapoll",
    description:
      "Learn how Gotapoll respects your privacy and protects information associated with your use of our online polling platform.",
    url: `${config.APP_URL}/privacy-policy`,
    siteName: "Gotapoll",
    type: "website",
    images: [
      {
        url: `${config.APP_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "Gotapoll Privacy Policy",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy | Gotapoll",
    description:
      "Learn about Gotapoll's privacy practices, session management and data protection.",
    images: [`${config.APP_URL}/og-image.png`],
  },
};

export default function PrivacyPolicyPage() {
  return <PrivacyPolicy />;
}
