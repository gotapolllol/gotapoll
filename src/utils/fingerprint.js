//src/utils/fingerprint.js

"use client";

import FingerprintJS from "@fingerprintjs/fingerprintjs";

let fingerprintPromise;

export const getFingerprint = async () => {
  if (!fingerprintPromise) {
    fingerprintPromise = FingerprintJS.load();
  }

  const fp = await fingerprintPromise;
  const result = await fp.get();

  return result.visitorId;
};