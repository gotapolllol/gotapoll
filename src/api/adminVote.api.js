//src/api/adminVote.api.js

import api from "./axios";

export const getAdminPollVoteStats = (pollId) =>
  api.get(`/admin-vote/polls/${pollId}/statistics`);

export const getAdminBulkVote = (pollId, page, limit) =>
  api.get(`/admin-vote/polls/${pollId}/bulkvote`, {
    params: {
      page,
      limit,
    },
  });

export const addAdminBulkVote = (pollId, data) =>
  api.post(`/admin-vote/polls/${pollId}/bulkvote`, data);

export const deleteAdminBulkVote = (pollId, data) =>
  api.delete(`/admin-vote/polls/${pollId}/bulkvote`, { data });

export const bulkPolldonwload = (categoryid) =>
  api.get(`admin-vote/categories/${categoryid}/bulkpoll`);

export const bulkPollupload = (categoryid, data) =>
  api.post(`admin-vote/categories/${categoryid}/bulkpoll`, data);

export const postseoKeywords  = (pollId, data) =>
  api.post(`admin-vote/polls/${pollId}/seokeywords `, data);

export const getseoKeywords  = (pollId) =>
  api.get(`admin-vote/polls/${pollId}/seokeywords `);



