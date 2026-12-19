// src/services/poll.service.js

import Category from "@/models/Category";
import User from "@/models/User";
import mongoose from "mongoose";
import Poll from "@/models/Poll";
import Vote from "@/models/Vote";

// Create Poll
const createPoll = async (data) => {
  const poll = await Poll.create({
    categoryId: data.categoryId,
    title: data.title,
    description: data.description,
    options: data.options,
    expiresAt: data.expiresAt,
    visibility: data.visibility,
    createdBy: data.createdBy,
    bgColor: data.bgColor,
    fontColor: data.fontColor,
  });
  await Vote.create({
    pollId: poll._id,
  });

  return poll;
};

// Get Single Poll
const getPollById = async (pollId) => {
  const poll = await Poll.findById(pollId);

  if (!poll) {
    throw new Error("Poll not found");
  }
  return poll;
};

// Get All Polls with Pagination
const getPolls = async (query, user) => {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;
  const category = query.category || "";
  const search = query.search || "";
  const votesort = Number(query.votesort) || -1;
  const isActive = query.isActive;

  const skip = (page - 1) * limit;

  const matchQuery = {
    createdBy: user._id,
  };

  if (category) {
    matchQuery.categoryId = new mongoose.Types.ObjectId(category);
  }

  if (search !== "") {
    matchQuery.$or = [
      { title: { $regex: search.trim(), $options: "i" } },
      { description: { $regex: search.trim(), $options: "i" } },
    ];
  }

  if (isActive !== "all") {
    if (isActive === "active" || isActive === "inactive") {
      matchQuery.isActive = isActive === "active" ? true : false;
    } else if (isActive === "public" || isActive === "private") {
      matchQuery.visibility = isActive;
      matchQuery.isActive = true;
    } else if (isActive === "Infinite") {
      matchQuery.expiresAt = null;
      matchQuery.isActive = true;
    } else if (isActive === "latest") {
      matchQuery.isActive = true;
    }
  }

  // console.log(matchQuery)

  const [polls, totalPolls] = await Promise.all([
    Poll.aggregate([
      {
        $match: matchQuery,
      },
      {
        $lookup: {
          from: "categories",
          localField: "categoryId",
          foreignField: "_id",
          as: "category",
        },
      },
      {
        $lookup: {
          from: "votes",
          localField: "_id",
          foreignField: "pollId",
          as: "votes",
        },
      },
      {
        $project: {
          title: 1,
          description: {
            $reduce: {
              input: {
                $slice: [
                  { $split: [{ $ifNull: ["$description", ""] }, " "] },
                  15,
                ],
              },
              initialValue: "",
              in: {
                $concat: [
                  "$$value",
                  { $cond: [{ $eq: ["$$value", ""] }, "", " "] },
                  "$$this",
                ],
              },
            },
          },
          expiresAt: 1,
          visibility: 1,
          isActive: 1,
          createdAt:1,
          categoryName: { $arrayElemAt: ["$category.name", 0] },
          options: { $size: { $ifNull: ["$options", []] } },
          votes: {
            $size: {
              $ifNull: [{ $arrayElemAt: ["$votes.votes", 0] }, []],
            },
          },
        },
      },
      {
        $sort: {
          ...(isActive === "latest" ? { createdAt: -1 } : { votes: votesort }),
        },
      },
      {
        $skip: skip,
      },
      {
        $limit: limit,
      },
    ]),

    Poll.countDocuments(matchQuery),
  ]);

  //console.log("totalPolls-->>>",totalPolls)
  //console.log("=--->>>",page)
  //console.log("totalpage:-->>",Math.ceil(totalPolls / limit),)

  return {
    polls,
    pagination: {
      totalPolls,
      currentPage: page,
      totalPages: Math.ceil(totalPolls / limit),
      limit,
      votesort: Number(votesort),
      isActive: isActive,
    },
  };
};

// Get Public Poll
const getPublicPoll = async (pollId, fingerprintId, ipAddress, platform) => {
  const poll = await Poll.aggregate([
    {
      $match: {
        _id: new mongoose.Types.ObjectId(pollId),
      },
    },
    {
      $lookup: {
        from: "votes",
        let: { pollId: "$_id" },
        pipeline: [
          {
            $match: {
              $expr: { $eq: ["$pollId", "$$pollId"] },
            },
          },
          {
            $unwind: "$votes",
          },
          {
            $group: {
              _id: "$votes.optionId",
              totalVotes: { $sum: 1 },
            },
          },
        ],
        as: "voteCounts",
      },
    },
    {
      $lookup: {
        from: "votes",
        let: { pollId: "$_id" },
        pipeline: [
          {
            $match: {
              $expr: { $eq: ["$pollId", "$$pollId"] },
            },
          },
          {
            $project: {
              votes: {
                $filter: {
                  input: "$votes",
                  as: "vote",
                  cond: {
                    $or: [
                      // ...(userId
                      //   ? [
                      //       {
                      //         $eq: [
                      //           "$$vote.userId",
                      //           new mongoose.Types.ObjectId(userId),
                      //         ],
                      //       },
                      //     ]
                      //   : []),

                      {
                        $eq: ["$$vote.voterKey", fingerprintId],
                      },

                      {
                        $and: [
                          {
                            $eq: ["$$vote.ipAddress", ipAddress],
                          },
                          {
                            $eq: ["$$vote.platform", platform],
                          },
                        ],
                      },
                    ],
                  },
                },
              },
            },
          },
          {
            $unwind: "$votes",
          },
          {
            $replaceRoot: {
              newRoot: "$votes",
            },
          },
        ],
        as: "voterInfo",
      },
    },
    {
      $addFields: {
        voterInfo: {
          $ifNull: [{ $arrayElemAt: ["$voterInfo", 0] }, null],
        },
      },
    },
    {
      $addFields: {
        options: {
          $sortArray: {
            input: {
              $map: {
                input: "$options",
                as: "option",
                in: {
                  $mergeObjects: [
                    "$$option",
                    {
                      totalVotes: {
                        $ifNull: [
                          {
                            $first: {
                              $map: {
                                input: {
                                  $filter: {
                                    input: "$voteCounts",
                                    as: "v",
                                    cond: {
                                      $eq: ["$$v._id", "$$option._id"],
                                    },
                                  },
                                },
                                as: "v",
                                in: "$$v.totalVotes",
                              },
                            },
                          },
                          0,
                        ],
                      },
                    },
                  ],
                },
              },
            },
            sortBy: {
              order: 1,
            },
          },
        },
        totalVotes: {
          $sum: "$voteCounts.totalVotes",
        },
      },
    },
    {
      $project: {
        voteCounts: 0,
      },
    },
  ]);

  if (!poll.length) {
    const error = new Error("Poll not found");
    error.statusCode = 404;
    throw error;
  }

  return { ...poll[0], API_ipAddress: ipAddress };
};

// Submit Vote
const submitVote = async (pollId, body, ipAddress) => {
  const { optionId, fingerprintId, userId, platform } = body;
  const poll = await Poll.findById(pollId);

  if (!poll) {
    const error = new Error("Poll not found");
    error.statusCode = 404;
    throw error;
  }

  if (
    !poll.isActive ||
    (poll.expiresAt <= new Date() && poll.expiresAt !== null)
  ) {
    const error = new Error("Poll is expired or inactive");
    error.statusCode = 400;
    throw error;
  }

  const optionExists = poll.options.some(
    (option) => option._id.toString() === optionId,
  );

  if (!optionExists) {
    const error = new Error("Invalid poll option");
    error.statusCode = 400;
    throw error;
  }

  if (poll.pollType === "email") {
    if (!userId) {
      const error = new Error("Please login with a verified email to vote");
      error.statusCode = 401;
      throw error;
    }
  }

  const newVote = {
    optionId,
    voterKey: fingerprintId,
    ipAddress,
    platform,
    userId: userId || null,
    voterType: userId === null ? "ip" : "email",
  };

  // Check whether a vote document exists for this poll
  let vote = await Vote.findOne({ pollId });

  if (!vote) {
    // Create the first vote document
    try {
      vote = await Vote.create({
        pollId,
        votes: [newVote],
      });

      return vote;
    } catch (error) {
      // Another request may have created the document
      if (error.code !== 11000) {
        throw error;
      }

      // Continue and try appending the vote
    }
  }

  // Append vote only if this voter has not voted already
  vote = await Vote.aggregate([
    {
      $match: {
        pollId: new mongoose.Types.ObjectId(pollId),
      },
    },
    {
      $project: {
        pollId: 1,
        votes: {
          $filter: {
            input: "$votes",
            as: "vote",
            cond: {
              $or: [
                ...(userId
                  ? [
                      {
                        $eq: [
                          "$$vote.userId",
                          new mongoose.Types.ObjectId(userId),
                        ],
                      },
                    ]
                  : []),

                { $eq: ["$$vote.voterKey", fingerprintId] },

                {
                  $and: [
                    { $eq: ["$$vote.ipAddress", ipAddress] },
                    { $eq: ["$$vote.platform", platform] },
                  ],
                },
              ],
            },
          },
        },
      },
    },
  ]);

  if (vote[0].votes.length === 0) {
    vote = await Vote.findOneAndUpdate(
      {
        pollId: new mongoose.Types.ObjectId(pollId),
      },
      {
        $push: {
          votes: newVote,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );
  } else {
    const conditions = [];

    //console.log(vote[0].votes[0].userId);

    if (userId) {
      conditions.push({ userId });
    }

    conditions.push(
      { voterKey: fingerprintId },
      {
        $and: [{ ipAddress: ipAddress }, { platform: platform }],
      },
    );

    vote = await Vote.findOneAndUpdate(
      {
        pollId: new mongoose.Types.ObjectId(pollId),
        votes: {
          $elemMatch: {
            $or: conditions,
          },
        },
      },
      {
        $set: {
          "votes.$.optionId": optionId,
          "votes.$.voterKey": fingerprintId,
          "votes.$.ipAddress": ipAddress,
          "votes.$.platform": platform,
          "votes.$.userId": userId ?? vote[0]?.votes[0]?.userId ?? null,
          "votes.$.voterType": userId == null ? "ip" : "email",
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );
  }

  vote = await Vote.aggregate([
    {
      $match: {
        pollId: new mongoose.Types.ObjectId(pollId),
      },
    },
    {
      $project: {
        pollId: 1,
        votes: {
          $filter: {
            input: "$votes",
            as: "vote",
            cond: {
              $or: [
                ...(userId
                  ? [
                      {
                        $eq: [
                          "$$vote.userId",
                          new mongoose.Types.ObjectId(userId),
                        ],
                      },
                    ]
                  : []),

                { $eq: ["$$vote.voterKey", fingerprintId] },

                {
                  $and: [
                    { $eq: ["$$vote.ipAddress", ipAddress] },
                    { $eq: ["$$vote.platform", platform] },
                  ],
                },
              ],
            },
          },
        },
      },
    },
  ]);

  return vote[0].votes;
};

// Update Poll
const updatePoll = async (pollId, data) => {
  const poll = await Poll.findById(pollId);

  //console.log(data);

  if (!poll) {
    const error = new Error("Poll not found");
    error.statusCode = 404;
    throw error;
  }

  if (poll) {
    const voteId = await Vote.findOne({
      pollId: poll._id,
    }).select("systemVotes votes");
    if (!voteId) {
      await Vote.create({
        pollId: poll._id,
      });
    } else if (Array.isArray(data.options)) {
      const validOptionIds = data.options
        .filter((option) => option._id)
        .map((option) => new mongoose.Types.ObjectId(option._id));
      // console.log(validOptionIds)
      await Vote.updateOne(
        { _id: voteId._id },
        {
          $pull: {
            votes: {
              optionId: { $nin: validOptionIds },
            },
            systemVotes: {
              optionId: { $nin: validOptionIds },
            },
          },
        },
      );
    }
  }

  await Poll.findByIdAndUpdate(
    poll._id,
    {
      ...data,
    },
    {
      new: true,
      runValidators: true,
    },
  );

  return true;
};

// Get active polls for voting
const getActivePolls = async (query = {}) => {
  let { page, limit } = query;

  page = Math.max(1, Number(page) || 1);
  limit = Math.max(1, Number(limit) || 2);
  const skip = (page - 1) * limit;

  const [category, totalPage] = await Promise.all([
    Category.aggregate([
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
                description: {
                  $reduce: {
                    input: {
                      $slice: [
                        { $split: [{ $ifNull: ["$description", ""] }, " "] },
                        30,
                      ],
                    },
                    initialValue: "",
                    in: {
                      $concat: [
                        "$$value",
                        { $cond: [{ $eq: ["$$value", ""] }, "", " "] },
                        "$$this",
                      ],
                    },
                  },
                },
                fontColor: 1,
                bgColor: 1,
                options: 1,
                expiresAt: 1,
                votesCount: 1,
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
    ]),
    Category.aggregate([
      {
        $match: {
          isActive: true,
        },
      },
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
              $limit: 1,
            },
          ],
          as: "polls",
        },
      },
      {
        $match: {
          "polls.0": { $exists: true },
        },
      },
      {
        $count: "total",
      },
    ]),
  ]);

  //console.log(polls[0]);
  const totalRecords = totalPage[0]?.total || 0;
  return {
    category: category,
    pagation: {
      totalRecords,
      totalPage: Math.ceil(totalRecords / limit),
      page,
      limit,
    },
  };
};

// Get Category polls for voting
const getCategoryPolls = async (query) => {
  let { categoryId, page, limit, search } = query;
  page = Math.max(1, Number(page) || 1);
  limit = Math.max(1, Number(limit) || 6);

  const skip = (page - 1) * limit;
  const [polls, category, totalPolls] = await Promise.all([
    await Poll.aggregate([
      {
        $match: {
          categoryId: new mongoose.Types.ObjectId(categoryId),
          visibility: "public",
          isActive: true,
          pollMode: "poll",
          $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
          ...(search && {
            $and: [
              {
                $or: [
                  { title: { $regex: search, $options: "i" } },
                  { description: { $regex: search, $options: "i" } },
                ],
              },
            ],
          }),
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
          description: 1,
          fontColor: 1,
          bgColor: 1,
          options: 1,
          expiresAt: 1,
          votesCount: 1,
        },
      },
    ]),
    await Category.findById(categoryId).select("name"),
    await Poll.countDocuments({
      categoryId: new mongoose.Types.ObjectId(categoryId),
      visibility: "public",
      pollMode: "poll",
      isActive: true,
      $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
      ...(search && {
        $and: [
          {
            $or: [
              { title: { $regex: search, $options: "i" } },
              { description: { $regex: search, $options: "i" } },
            ],
          },
        ],
      }),
    }),
  ]);

  return {
    polls: polls,
    category: category,
    totalPolls: totalPolls,
    currentPage: page,
    limit,
    totalPages: Math.ceil(totalPolls / limit),
  };
};

//Dashboard Polls
const getDashboardPolls = async () => {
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
        $lookup: {
          from: "votes",
          localField: "_id",
          foreignField: "pollId",
          pipeline: [
            {
              $unwind: "$votes",
            },
            {
              $group: {
                _id: "$votes.optionId",
                count: { $sum: 1 },
              },
            },
            {
              $project: {
                _id: 0,
                optionId: "$_id",
                count: 1,
              },
            },
          ],
          as: "voteCounts",
        },
      },
      {
        $project: {
          title: 1,
          description: 1,
          fontColor: 1,
          bgColor: 1,
          type: "api",

          categoryName: {
            $ifNull: [{ $arrayElemAt: ["$category.name", 0] }, ""],
          },

          totalVote: {
            $sum: "$voteCounts.count",
          },

          options: {
            $sortArray: {
              input: {
                $map: {
                  input: "$options",
                  as: "option",
                  in: {
                    _id: "$$option._id",
                    text: "$$option.text",
                    image: "$$option.image",
                    order: "$$option.order",

                    voteCount: {
                      $let: {
                        vars: {
                          matchedVote: {
                            $arrayElemAt: [
                              {
                                $filter: {
                                  input: "$voteCounts",
                                  as: "vote",
                                  cond: {
                                    $eq: ["$$vote.optionId", "$$option._id"],
                                  },
                                },
                              },
                              0,
                            ],
                          },
                        },
                        in: {
                          $ifNull: ["$$matchedVote.count", 0],
                        },
                      },
                    },
                  },
                },
              },
              sortBy: { order: 1 },
            },
          },
        },
      },
    ]);
    return polls;
  }
  return [];
};

// Create Poll
const deletePoll = async (pollId) => {
  const poll = await Poll.findById(pollId);

  if (!poll) {
    throw new Error("Poll not found");
  }

  return await Poll.findByIdAndUpdate(
    pollId,
    { isActive: !poll.isActive },
    { new: true },
  );
};

export {
  createPoll,
  getPolls,
  getPollById,
  submitVote,
  updatePoll,
  getActivePolls,
  getPublicPoll,
  getDashboardPolls,
  getCategoryPolls,
  deletePoll,
};
