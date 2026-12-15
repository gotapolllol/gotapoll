//src/api/voteRequest.api.js
import api from "./axios";

export const getVoteRequestMessagesService = (pollId, page = 1, limit = 5) =>
  api.get(`/vote-request/${pollId}`, {
    params: {
      page,
      limit,
    },
  });

export const sendVoteRequestMessage = (pollId, data) =>
  api.post(`/vote-request/${pollId}/message`, data);

export const getUsers = (page = 1, limit = 5, search = "") => {
  return api.get("vote-request/users", {
    params: {
      page,
      limit,
      search,
    },
  });
};
export const getMessages = (msgId, page = 1, limit = 5) => {
  return api.get(`vote-request/messages/${msgId}`, {
    params: {
      page,
      limit,
    },
  });
};

export const getPollDetails = (pollId) =>
  api.get(`/vote-request/${pollId}/poll`);

export const updatePoll = (pollId, data) =>
  api.patch(`/vote-request/${pollId}/poll`, data);
