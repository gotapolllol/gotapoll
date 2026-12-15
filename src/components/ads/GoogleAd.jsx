//src/components/ads/GoogleAd.jsx


"use client";

import { useEffect, useRef } from "react";

const mockAds = [
  {
    title: "Grow Your Business Online",
    description:
      "Discover powerful tools to help your business reach more customers.",
    advertiser: "Business Solutions",
    image:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600",
    button: "Learn More",
  },
  {
    title: "Build Your Perfect Website",
    description:
      "Create a professional website with modern tools and templates.",
    advertiser: "Website Builder",
    image:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600",
    button: "Get Started",
  },
  {
    title: "Discover Smarter Marketing",
    description:
      "Explore marketing solutions designed to help your business grow.",
    advertiser: "Marketing Experts",
    image:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?w=600",
    button: "Explore Now",
  },
];

const GoogleAd = ({ slot, format = "auto", className = "" }) => {
  const adRef = useRef(null);
  const initialized = useRef(false);

  const isDevelopment = process.env.NODE_ENV === "development";

  const ADSENSE_CLIENT =
    process.env.ADSENSE_CLIENT;

  useEffect(() => {
    if (isDevelopment || initialized.current || !adRef.current) {
      return;
    }

    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
      initialized.current = true;
    } catch (error) {
      console.error("AdSense error:", error);
    }
  }, [isDevelopment]);

  if (isDevelopment) {
    const adIndex = Math.abs(Number(slot) || 0) % mockAds.length;

    const ad = mockAds[adIndex];

    return (
      <div
        className={`w-full overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm ${className}`}
      >
        <div className="px-3 pt-3">
          <span className="inline-block rounded border border-gray-300 px-1.5 py-0.5 text-[10px] font-medium text-gray-500">
            Ad · Mock Preview
          </span>
        </div>

        {format === "mediumRectangle" ? (
          // 336 x 280 - Medium Rectangle
          <div className="w-[336px] h-[280px] max-w-full overflow-hidden p-3">
            <img
              src={ad.image}
              alt={ad.title}
              className="w-full h-[125px] rounded-md object-cover"
            />

            <p className="mt-2 text-xs text-gray-500">
              {ad.advertiser}
            </p>

            <h3 className="mt-1 text-base font-semibold text-gray-900">
              {ad.title}
            </h3>

            <p className="mt-1 text-xs text-gray-600 line-clamp-2">
              {ad.description}
            </p>

            <button className="mt-2 rounded-md bg-blue-600 px-4 py-1.5 text-xs font-medium text-white">
              {ad.button}
            </button>
          </div>
        ) : format === "largeSkyscraper" ? (
          // 300 x 600 - Large Skyscraper
          <div className="w-[300px] h-[600px] max-w-full overflow-hidden p-3">
            <img
              src={ad.image}
              alt={ad.title}
              className="w-full h-[280px] rounded-md object-cover"
            />

            <p className="mt-3 text-xs text-gray-500">
              {ad.advertiser}
            </p>

            <h3 className="mt-2 text-lg font-semibold text-gray-900">
              {ad.title}
            </h3>

            <p className="mt-2 text-sm text-gray-600">
              {ad.description}
            </p>

            <div className="mt-4 rounded-lg bg-gray-50 p-3">
              <p className="text-sm font-medium text-gray-800">
                Discover more about our services.
              </p>
            </div>

            <button className="mt-4 w-full rounded-md bg-blue-600 px-4 py-3 text-sm font-medium text-white">
              {ad.button}
            </button>
          </div>
        ) : format === "largeLeaderboard" ? (
          // 970 x 90 - Large Leaderboard
          <div className="flex w-[970px] h-[90px] max-w-full items-center gap-4 overflow-hidden p-2">
            <img
              src={ad.image}
              alt={ad.title}
              className="h-[72px] w-[110px] shrink-0 rounded-md object-cover"
            />

            <div className="min-w-0 flex-1">
              <p className="text-xs text-gray-500">
                {ad.advertiser}
              </p>

              <h3 className="truncate text-sm font-semibold text-gray-900">
                {ad.title}
              </h3>

              <p className="truncate text-xs text-gray-600">
                {ad.description}
              </p>
            </div>

            <button className="shrink-0 rounded-md bg-blue-600 px-5 py-2 text-xs font-medium text-white">
              {ad.button}
            </button>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className={className}>
      <p className="mb-2 text-center text-xs text-gray-400">
        Advertisement
      </p>

      <ins
        ref={adRef}
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
};

export default GoogleAd;
