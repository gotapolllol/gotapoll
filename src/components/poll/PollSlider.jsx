//src/components/poll/PollSlider.jsx


"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import PollCard from "./PollCard";
import GoogleAd from "../ads/GoogleAd";

const PollSlider = ({ displayedPolls = [] }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const items = useMemo(() => {
    const result = [];

    displayedPolls.forEach((poll, index) => {
      result.push({
        type: "poll",
        data: poll,
        key: poll._id,
      });

      if ((index + 1) % 2 === 0) {
        result.push({
          type: "ad",
          key: `ad-${index}`,
        });
      }
    });

    // Add an ad after the final poll only when there are at least 2 polls
    if (displayedPolls.length >= 2 && displayedPolls.length % 2 !== 0) {
      result.push({
        type: "ad",
        key: "ad-last",
      });
    }

    return result;
  }, [displayedPolls]);

  const pollCount = displayedPolls.length;
  const shouldLoop = pollCount >= 3;

  useEffect(() => {
    setCurrentIndex(0);
  }, [items]);

  useEffect(() => {
    if (items.length <= 1 || isHovered) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) =>
        shouldLoop
          ? (prev + 1) % items.length
          : Math.min(prev + 1, items.length - 1)
      );
    }, 5000);

    return () => clearInterval(interval);
  }, [items.length, isHovered, shouldLoop]);

  if (!pollCount) return null;

  const visibleItems = Array.from(
    {
      length: Math.min(3, items.length),
    },
    (_, index) => {
      const itemIndex = shouldLoop
        ? (currentIndex + index) % items.length
        : Math.min(currentIndex + index, items.length - 1);

      return items[itemIndex];
    }
  );

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="w-full"
    >
      {/* Mobile Slider */}
      <div className="overflow-hidden sm:hidden">
        <div
          className="flex transition-transform duration-500 ease-in-out"
          style={{
            transform: `translateX(-${currentIndex * 100}%)`,
          }}
        >
          {items.map((item) => (
            <div key={item.key} className="w-full shrink-0 px-1">
              {item.type === "poll" ? (
                <Link
                  href={`/polls/${item.data._id}`}
                  className="block h-full"
                >
                  <PollCard poll={item.data} />
                </Link>
              ) : (
                <div className="flex justify-center">
                  <GoogleAd
                    slot="6355419"
                    format="mediumRectangle"
                    className="w-full"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Desktop / Tablet Grid Slider */}
      <div className="hidden sm:grid grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleItems.map((item, index) => (
          <div key={`${item.key}-${index}`} className="min-w-0">
            {item.type === "poll" ? (
              <Link
                href={`/polls/${item.data._id}`}
                className="block h-full"
              >
                <PollCard poll={item.data} />
              </Link>
            ) : (
              <div className="flex h-full items-center justify-center">
                <GoogleAd
                  slot="6355419"
                  format="mediumRectangle"
                  className="w-full"
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default PollSlider;
