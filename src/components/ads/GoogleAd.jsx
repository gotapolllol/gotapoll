//src/components/ads/GoogleAd.jsx



"use client";

import config from "@/config/config";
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

const GoogleAd = ({
  format = "auto",
  mockFormat = "mediumRectangle",
  className = "",
}) => {
  const adRef = useRef(null);
  const containerRef = useRef(null);
  const initialized = useRef(false);

  const isDevelopment = config.environment === "development";
  const ADSENSE_CLIENT = config.ADSENSEID;
  const SLOTID =  config.SLOT;

  // console.log("SLOTID", SLOTID)
  // console.log("ADSENSE_CLIENT", ADSENSE_CLIENT)

  useEffect(() => {
    if (isDevelopment) return;

    if (!ADSENSE_CLIENT || !SLOTID) {
      console.error("AdSense: Missing client ID or ad slot ID.");
      return;
    }

    const container = containerRef.current;
    const adElement = adRef.current;

    if (!container || !adElement) return;

    let observer;
    let cancelled = false;

    const initializeAd = () => {
      if (cancelled || initialized.current) return;

      const width = container.getBoundingClientRect().width;

      // Wait until the ad container has a valid width.
      if (width <= 0) return;

      // Avoid initializing an already initialized ad element.
      if (adElement.dataset.adsbygoogleStatus) {
        initialized.current = true;
        observer?.disconnect();
        return;
      }

      try {
        window.adsbygoogle = window.adsbygoogle || [];
        window.adsbygoogle.push({});

        initialized.current = true;

        observer?.disconnect();
      } catch (error) {
        console.error("AdSense initialization failed:", error);
      }
    };

    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => {
        initializeAd();
      });

      observer.observe(container);
    } else {
      window.addEventListener("resize", initializeAd);
    }

    // Try immediately if the container is already visible.
    initializeAd();

    return () => {
      cancelled = true;

      observer?.disconnect();
      window.removeEventListener("resize", initializeAd);
    };
  }, [isDevelopment, ADSENSE_CLIENT, SLOTID]);

  // Development mock ads
  if (isDevelopment) {
    const adIndex = Math.abs(Number(SLOTID) || 0) % mockAds.length;
    const ad = mockAds[adIndex];

    return (
      <div
        className={`w-full min-w-0 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm ${className}`}
      >
        <div className="px-3 pt-3">
          <span className="inline-block rounded border border-gray-300 px-1.5 py-0.5 text-[10px] text-gray-500">
            Ad · Mock Preview
          </span>
        </div>

        {mockFormat === "mediumRectangle" && (
          <div className="h-[280px] w-[336px] max-w-full overflow-hidden p-3">
            <img
              src={ad.image}
              alt={ad.title}
              className="h-[125px] w-full rounded-md object-cover"
            />

            <p className="mt-2 text-xs text-gray-500">
              {ad.advertiser}
            </p>

            <h3 className="mt-1 text-base font-semibold text-gray-900">
              {ad.title}
            </h3>

            <p className="mt-1 text-xs text-gray-600">
              {ad.description}
            </p>

            <button
              type="button"
              className="mt-2 rounded-md bg-blue-600 px-4 py-1.5 text-xs text-white"
            >
              {ad.button}
            </button>
          </div>
        )}

        {mockFormat === "largeSkyscraper" && (
          <div className="h-[600px] w-[300px] max-w-full overflow-hidden p-3">
            <img
              src={ad.image}
              alt={ad.title}
              className="h-[280px] w-full rounded-md object-cover"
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
          </div>
        )}

        {mockFormat === "largeLeaderboard" && (
          <div className="flex h-[90px] w-[970px] max-w-full items-center gap-4 overflow-hidden p-2">
            <img
              src={ad.image}
              alt={ad.title}
              className="h-[72px] w-[110px] rounded-md object-cover"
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
          </div>
        )}
      </div>
    );
  }

  // Missing AdSense configuration
  if (!ADSENSE_CLIENT || !SLOTID) {
    return null;
  }

  // Production AdSense ad
  return (
    <div
      ref={containerRef}
      className={`min-w-0 w-full ${className}`}
    >
      <p className="mb-2 text-center text-xs text-gray-400">
        Advertisement
      </p>

      <ins
        ref={adRef}
        className="adsbygoogle"
        style={{
          display: "block",
          width: "100%",
          minHeight: "100px",
        }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={SLOTID}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
};

export default GoogleAd;
