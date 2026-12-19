// src/services/seokeywords.service.js

import Category from "@/models/Category";
import User from "@/models/User";
import mongoose from "mongoose";
import Poll from "@/models/Poll";

//get Dashboard Polls
export const getseokeywordsDashboardPolls = async () => {
  const user = await User.findOne({ role: "administrator" })
    .select("dashboard")
    .lean();
  if (user?.dashboard) {
    const polls = await Poll.aggregate([
      {
        $match: {
          _id: { $in: user.dashboard },
          isActive: true,
          visibility: "public",
          pollMode: "poll",
          $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
        },
      },
      {
        $lookup: {
          from: "categories",
          localField: "categoryId",
          foreignField: "_id",
          pipeline: [
            {
              $project: {
                _id: 0,
                name: 1,
              },
            },
          ],
          as: "category",
        },
      },
      {
        $project: {
          title: 1,
          seoKeywords: 1,
          categoryName: {
            $ifNull: [{ $arrayElemAt: ["$category.name", 0] }, ""],
          },
        },
      },
    ]);
    return polls;
  }
  return [];
};

// Get active polls for voting
export const getseokeywordsActivePolls = async (query = {}) => {
  let { page, limit } = query;

  page = Math.max(1, Number(page) || 1);
  limit = Math.max(1, Number(limit) || 3);
  const skip = (page - 1) * limit;

  const category = Category.aggregate([
    // Get only active categories
    {
      $match: {
        isActive: true,
      },
    },
    {
      $sort: { index: 1 },
    },

    // Get polls belonging to each category
    {
      $lookup: {
        from: "polls",
        let: { categoryId: "$_id" },
        pipeline: [
          {
            $match: {
              $expr: {
                $eq: ["$categoryId", "$$categoryId"],
              },
              isActive: true,
              pollMode: "poll",
              visibility: "public",
              $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
            },
          },
          {
            $lookup: {
              from: "votes",
              let: { pollId: "$_id" },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $eq: ["$pollId", "$$pollId"],
                    },
                  },
                },
                {
                  $group: {
                    _id: null,
                    votesCount: {
                      $sum: {
                        $size: { $ifNull: ["$votes", []] },
                      },
                    },
                  },
                },
              ],
              as: "voteCount",
            },
          },
          {
            $addFields: {
              votesCount: {
                $ifNull: [{ $arrayElemAt: ["$voteCount.votesCount", 0] }, 0],
              },
            },
          },
          {
            $sort: {
              votesCount: -1,
            },
          },
          {
            $limit: 4,
          },
          {
            $project: {
              _id: 1,
              title: 1,
              seoKeywords: 1,
            },
          },
        ],
        as: "polls",
      },
    },

    // Optional: remove categories without polls
    {
      $match: {
        "polls.0": { $exists: true },
      },
    },
    {
      $skip: skip,
    },
    {
      $limit: limit,
    },

    // Select required fields
    {
      $project: {
        name: 1,
        polls: 1,
      },
    },
  ]);

  //console.log(polls[0]);
  return category;
};

// Get Category polls for voting
export const getseokeywordsCategoryPolls = async (query) => {
  let { categoryId, page, limit, search } = query;
  page = Math.max(1, Number(page) || 1);
  limit = Math.max(1, Number(limit) || 6);

  const skip = (page - 1) * limit;
  const [polls, category] = await Promise.all([
    await Poll.aggregate([
      {
        $match: {
          categoryId: new mongoose.Types.ObjectId(categoryId),
          visibility: "public",
          isActive: true,
          pollMode: "poll",
          $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
        },
      },
      {
        $lookup: {
          from: "votes",
          let: { pollId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$pollId", "$$pollId"],
                },
              },
            },
            {
              $project: {
                votesCount: {
                  $size: { $ifNull: ["$votes", []] },
                },
              },
            },
          ],
          as: "voteCount",
        },
      },
      {
        $addFields: {
          votesCount: {
            $sum: "$voteCount.votesCount",
          },
        },
      },
      {
        $project: {
          voteCount: 0,
        },
      },
      {
        $sort: {
          votesCount: -1,
        },
      },
      {
        $skip: skip,
      },
      {
        $limit: limit,
      },
      {
        $project: {
          _id: 1,
          title: 1,
          seoKeywords:1,
        },
      },
    ]),
    await Category.findById(categoryId).select("name"),
  ]);

  return {
    polls: polls,
    category: category,
  };
};


// Get Public Poll
export const getseokeywordsPublicPoll = async (pollId) => {
const poll = await Poll.findById(pollId)
  .select("title seoKeywords visibility description options categoryId")
  .populate("categoryId", "name");

  if (!poll) {
    const error = new Error("Poll not found");
    error.statusCode = 404;
    throw error;
  }

  return poll
};
