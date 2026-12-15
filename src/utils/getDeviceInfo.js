//src/utils/getDeviceInfo.js
"use client";

const getDeviceInfo = () => {
  return {
    platform: (navigator.platform || "Unknown").split(" ")[0].toLowerCase(),
    browser: navigator.userAgent || "Unknown",
    screenResolution: `${window.screen.width}x${window.screen.height}`,
  };
};

export default getDeviceInfo;
