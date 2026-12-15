//src/services/user.service.js

import User from "@/models/User";
import { sendContactUsEmail } from "@/utils/sendOtpEmail";
// import Vote from "@/modules/vote.Model";
import mongoose from "mongoose";

// Get User Profile
export const getUserProfile = async (userId) => {
  const user = await User.findById(userId).select(
    "-otpHash -otpExpiresAt -otpAttempts -otpLastSentAt -phNumber -dashboard -rate"
  );

  return user;
};

// Update User Profile
export const updateUserProfile = async (userId, data) => {
  const user = await User.findByIdAndUpdate(
    userId,
    {
      $set: data,
    },
    {
      new: true,
      runValidators: true,
    }
  ).select("-otpHash -otpExpiresAt -otpAttempts -otpLastSentAt");

  return user;
};

// Get User Voting History
export const getUserVotingHistory = async (userId) => {
//   const votes = await Vote.find({ userId })
//     .populate("pollId", "title description expiresAt")
//     .sort({ createdAt: -1 });

//   return votes;
};

// Get User list for administrator
export const getUserList = async (
  page = 1,
  limit = 10,
  search = "",
  role = "all",
  active = "all",
  adminRequest = "false"
) => {
  const currentPage = Math.max(1, Number(page) || 1);
  const pageLimit = Math.max(1, Number(limit) || 10);

  const skip = (currentPage - 1) * pageLimit;

  const filter = {};

  if (search && search.trim()) {
    filter.email = {
      $regex: search.trim(),
      $options: "i",
    };
  }

  if (role !== "all") {
    filter.role = role;
  }

  if (active !== "all") {
    filter.isActive = active === "true" ? true : false;
  }

  if (adminRequest !== "false") {
    filter.adminRequest = true;
  }

  const [users, totalUsers, roleData] = await Promise.all([
    User.find(filter)
      .select("email role isActive adminRequest")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageLimit)
      .lean(),

    User.countDocuments(filter),

    User.aggregate([
      {
        $group: {
          _id: "$role",
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  const totalPages = Math.ceil(totalUsers / pageLimit);

  return {
    users,
    totalUsers,
    totalPages,
    currentPage,
    limit: pageLimit,
    role: roleData,
  };
};

// Active/inactive User for administrator
export const userInActive = async (userId) => {
  const userData = await User.findById(userId).select("isActive");

  if (!userData) {
    throw new Error("User not found");
  }

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        isActive: !userData.isActive,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  ).select("email role isActive");

  return updatedUser;
};

// Admin Access User
export const adminAccessUser = async (userId) => {
  const userData = await User.findById(userId).select("role");

  if (!userData) {
    throw new Error("User not found");
  }

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        role: "admin",
      },
    },
    {
      new: true,
      runValidators: true,
    }
  ).select("email role isActive");

  return updatedUser;
};

// Request Admin Access
export const requestAdminAccess = async (userId) => {
  const userData = await User.findById(userId).select("role");

  if (!userData) {
    throw new Error("User not found");
  }

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        adminRequest: true,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  ).select("email role isActive");

  return updatedUser;
};

export const sendContactUsEmailService = async (body) => {
  try {
    await sendContactUsEmail(body);

    return true;
  } catch (error) {
    console.error("Contact Us Email Error:", error);

    throw error;
  }
};