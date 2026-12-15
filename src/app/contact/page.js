//src/app/contact/page.js

import config from "@/config/config";
import ContactUs from "@/pages/public/ContactUs";

export const metadata = {
  title: "Contact Us | Gotapoll - We'd Love to Hear From You",
  description:
    "Get in touch with Gotapoll. Send us your questions, feedback, suggestions or enquiries. Our team would love to hear from you.",

  keywords: [
    "Contact Gotapoll",
    "Gotapoll contact",
    "contact online polling platform",
    "Gotapoll support",
    "polling platform enquiries",
    "Gotapoll feedback",
  ],

  alternates: {
    canonical: `${config.APP_URL}/contact`,
  },

  robots: {
    index: true,
    follow: true,
  },

  openGraph: {
    title: "Contact Us | Gotapoll",
    description:
      "Have a question or suggestion? Contact the Gotapoll team. We're happy to hear from you.",
    url: `${config.APP_URL}/contact`,
    siteName: "Gotapoll",
    type: "website",
    images: [
      {
        url: `${config.APP_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "Contact Gotapoll",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Contact Us | Gotapoll",
    description:
      "Reach out to Gotapoll with your questions, feedback and suggestions.",
    images: [`${config.APP_URL}/og-image.png`],
  },
};

export default function ContactPage() {
  return <ContactUs />;
}