//src/api/server-poll.api.js

import config from "@/config/config";

const API_BASE_URL = `${config.APP_URL}/api`;

async function serverFetch(endpoint) {
  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error(
      `API request failed: ${response.status}`
    );
  }

  const contentType = response.headers.get("content-type");

  if (!contentType?.includes("application/json")) {
    throw new Error("API did not return JSON");
  }

  return response.json();
}

// Get individual public poll
export async function getPublicPollServer(pollId) {
  try {
    if (!pollId) return null;

    const result = await serverFetch(
      `/seokeywords/poll/${encodeURIComponent(pollId)}`
    );

    return result?.data || null;

  } catch (error) {
    console.error("Server poll fetch error:", error.message);
    return null;
  }
}

// Get dashboard polls
export async function getDashboardPollsServer() {
  try {
    const result = await serverFetch("/seokeywords/dashbord");

    return result?.data || [];

  } catch (error) {
    console.error("Dashboard polls fetch error:", error.message);
    return [];
  }
}


// Get categories wise polls
export async function getCategoriesWisePollsServer() {
  try {
    const result = await serverFetch("/seokeywords/polls-active");

    return result?.data || [];

  } catch (error) {
    console.error("categories wise polls fetch error:", error.message);
    return [];
  }
}

// Get categories polls
export async function getCategoriesPollsServer(categoryId) {
  try {
    if (!categoryId) return null;

    const result = await serverFetch(
      `/seokeywords/active-category?categoryId=${encodeURIComponent(categoryId)}`
    );

    return result?.data || [];

  } catch (error) {
    console.error("Categories polls fetch error:", error.message);
    return [];
  }
}
