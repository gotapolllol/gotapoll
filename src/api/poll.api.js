//src/api/poll.api.js

import api from "./axios";

export const getPolls = (page, limit, search, category, votesort, isActive) =>
  api.get("/polls", {
    params: {
      page,
      limit,
      search,
      category,
      votesort,
      isActive,
    },
  });

export const getPublicPoll = (id, fingerprintId, platform) =>
  api.get(`/polls/public/${id}`, {
    params: {
      fingerprintId,
      platform,
    },
  });

export const getPollById = (id) => api.get(`/polls/${id}`);

export const getActivePolls = (page, limit) =>
  api.get(`/polls/active`, {
    params: {
      page: page,
      limit: limit,
    },
  });

export const getCategoryPolls = (categoryId, page, limit, search) =>
  api.get(`/polls/active-category`, {
    params: {
      categoryId: categoryId,
      page: page,
      limit: limit,
      search: search,
    },
  });

export const getDashboardPolls = () => api.get(`/polls/dashbord`);

export const createPoll = (data) => api.post("/polls", data);

export const updatePoll = (id, data) => api.put(`/polls/${id}`, data);

export const deletePoll = (id) => api.delete(`/polls/${id}`);

export const submitVote = (pollId, optionId, fingerprintId, userId, platform) =>
  api.post(`/polls/${pollId}/vote`, {
    optionId,
    fingerprintId,
    userId,
    platform,
  });
