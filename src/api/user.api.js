//src/api/user.api.js


import api from "./axios";

export const getUserProfile = () => {
  return api.get("/users/profile");
};

export const updateUserProfile = (data) => {
  return api.put("/users/profile", data);
};

export const getVotingHistory = () => {
  return api.get("/users/voting-history");
};

export const deleteUserAccount = () => {
  return api.delete("/users/profile");
};

export const getUserList = (page, limit, search, role, active, adminRequest) => {
  return api.get("/users/administrator", {
    params: {
      page: page,
      limit: limit,
      search: search,
      role: role,
      active: active,
      adminRequest: adminRequest
    },
  });
};

export const deactivateUser = (userId) => {
  return api.patch(`/users/administrator/${userId}/active-inactive`);
};

export const adminAccessUser = (userId) => {
  return api.patch(`/users/administrator/${userId}/admin-access`);
};


export const requestAdminAccess = (userId) => {
  return api.patch(`/users/${userId}/admin-request`);
};


export const contactUs = (data) => {
  return api.post(`/users/contactus`, data);
};
