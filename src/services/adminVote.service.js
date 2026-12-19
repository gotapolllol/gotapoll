// src/services/adminVote.service.js

import mongoose from "mongoose";
import Vote from "@/models/Vote";
import Poll from "@/models/Poll";
import crypto from "crypto";

const getPollVoteStatistics = async (pollId) => {
  const poll = await Poll.findById(pollId)
    .select(
      "title description options pollType visibility expiresAt isActive createdAt fontColor bgColor",
    )
    .lean();

  if (!poll) {
    const error = new Error("Poll not found");
    error.statusCode = 404;
    throw error;
  }

  const [optionStats, voteStats, votingActivity] = await Promise.all([
    // Option-wise statistics pipeline
    Poll.aggregate([
      {
        $match: {
          _id: new mongoose.Types.ObjectId(pollId),
        },
      },
      {
        $unwind: {
          path: "$options",
          preserveNullAndEmptyArrays: false,
        },
      },
      {
        $lookup: {
          from: "votes",
          let: {
            pollId: "$_id",
            optionId: "$options._id",
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$pollId", "$$pollId"],
                },
              },
            },
            {
              $unwind: "$votes",
            },
            {
              $match: {
                $expr: {
                  $eq: ["$votes.optionId", "$$optionId"],
                },
              },
            },
            {
              $count: "total",
            },
          ],
          as: "voteStats",
        },
      },
      {
        $group: {
          _id: "$options._id",

          optionId: { $first: "$options._id" },
          text: { $first: "$options.text" },
          image: { $first: "$options.image" },
          order: { $first: "$options.order" },

          votes: {
            $sum: {
              $ifNull: [{ $arrayElemAt: ["$voteStats.total", 0] }, 0],
            },
          },
        },
      },
      {
        $sort: {
          order: 1,
        },
      },
      {
        $project: {
          _id: 0,
          optionId: 1,
          text: 1,
          image: 1,
          order: 1,
          votes: 1,
        },
      },
    ]),

    // Over all voting statistics pipeline
    Vote.aggregate([
      {
        $match: {
          pollId: new mongoose.Types.ObjectId(pollId),
        },
      },
      {
        $unwind: "$votes",
      },
      {
        $group: {
          _id: null,
          totalVotes: {
            $sum: 1,
          },

          systemVotes: {
            $sum: {
              $cond: [{ $eq: ["$votes.voterType", "system"] }, 1, 0],
            },
          },

          registeredVotes: {
            $sum: {
              $cond: [
                { $ne: [{ $ifNull: ["$votes.userId", null] }, null] },
                1,
                0,
              ],
            },
          },
          guestVotes: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$votes.userId", null] },
                    { $ne: ["$votes.voterType", "system"] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ]),

    // Daily voting activity pipeline
    Vote.aggregate([
      {
        $match: {
          pollId: new mongoose.Types.ObjectId(pollId),
        },
      },
      {
        $unwind: "$votes",
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$votes.createdAt",
            },
          },
          votes: {
            $sum: 1,
          },
        },
      },
      {
        $project: {
          _id: 0,
          date: "$_id",
          votes: 1,
        },
      },
      {
        $sort: {
          date: 1,
        },
      },
    ]),
  ]);

  return {
    poll,

    overview: {
      ...(voteStats[0] || {
        totalVotes: 0,
        systemVotes: 0,
        registeredVotes: 0,
        guestVotes: 0,
      }),
      totalOptions: optionStats.length,
    },

    optionStats,

    votingActivity,
  };
};

const getBulkVote = async (pollId, page = 1, limit = 2) => {
  const pollObjectId = new mongoose.Types.ObjectId(pollId);

  let voteDataFind = await Vote.findOne({ pollId: pollObjectId })
    .select("limitSystemVotes")
    .lean();

  if (!voteDataFind) {
    voteDataFind = await Vote.create({
      pollId: pollObjectId,
    });
  }

  const skip = (Number(page) - 1) * Number(limit);

  //console.log(skip)

  const [aggregateData, voteData] = await Promise.all([
    Vote.aggregate([
      {
        $match: {
          pollId: pollObjectId,
        },
      },
      {
        $unwind: "$systemVotes",
      },
      {
        $project: {
          _id: "$systemVotes._id",
          voterKey: "$systemVotes.voterKey",
          voterType: "$systemVotes.voterType",
          count: "$systemVotes.count",
          optionId: "$systemVotes.optionId",
          createdAt: "$systemVotes.createdAt",
          pollId: 1,
        },
      },
      // Get poll options
      {
        $lookup: {
          from: "polls",
          let: { pollId: "$pollId" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$_id", "$$pollId"],
                },
              },
            },
            {
              $project: {
                options: 1,
              },
            },
          ],
          as: "pollData",
        },
      },
      {
        $unwind: "$pollData",
      },

      // Find option order
      {
        $addFields: {
          optionOrder: {
            $let: {
              vars: {
                matchedOption: {
                  $arrayElemAt: [
                    {
                      $filter: {
                        input: "$pollData.options",
                        as: "option",
                        cond: {
                          $eq: ["$$option._id", "$optionId"],
                        },
                      },
                    },
                    0,
                  ],
                },
              },
              in: {
                $ifNull: ["$$matchedOption.order", 0],
              },
            },
          },
        },
      },

      // Sort options before grouping
      {
        $sort: {
          voterKey: 1,
          optionOrder: 1,
        },
      },
      {
        $group: {
          _id: "$voterKey",
          voterType: { $first: "$voterType" },
          count: { $sum: "$count" },
          createdAt: { $first: "$createdAt" },
          options: {
            $push: {
              k: { $toString: "$optionId" },
              v: "$count",
            },
          },
        },
      },
      {
        $sort: {
          createdAt: -1,
        },
      },
      {
        $facet: {
          data: [
            { $skip: Number(skip) },
            { $limit: Number(limit) },
            {
              $project: {
                _id: 0,
                voterKey: "$_id",
                voterType: 1,
                createdAt: 1,
                count: 1,
                options: {
                  $arrayToObject: "$options",
                },
              },
            },
          ],
          totalCount: [
            {
              $count: "total",
            },
          ],
        },
      },
    ]),

    Poll.aggregate([
      {
        $match: {
          _id: pollObjectId,
        },
      },
      {
        $unwind: "$options",
      },
      {
        $sort: { "options.order": 1 },
      },
      {
        $lookup: {
          from: "votes",
          let: {
            optionId: "$options._id",
            optionText: "$options.text",
          },
          pipeline: [
            {
              $match: {
                pollId: pollObjectId,
              },
            },
            {
              $facet: {
                metadata: [
                  {
                    $group: {
                      _id: null,
                      limitSystemVotes: {
                        $first: "$limitSystemVotes",
                      },
                    },
                  },
                ],
                counts: [
                  { $unwind: "$votes" },
                  {
                    $match: {
                      $expr: {
                        $or: [
                          {
                            $and: [
                              { $ne: ["$$optionId", null] },
                              {
                                $eq: [
                                  { $toString: "$votes.optionId" },
                                  { $toString: "$$optionId" },
                                ],
                              },
                            ],
                          },
                          {
                            $and: [
                              { $eq: ["$$optionId", null] },
                              {
                                $eq: ["$votes.optionText", "$$optionText"],
                              },
                            ],
                          },
                        ],
                      },
                    },
                  },
                  {
                    $count: "count",
                  },
                ],
              },
            },
            {
              $project: {
                _id: 0,
                limitSystemVotes: {
                  $arrayElemAt: ["$metadata.limitSystemVotes", 0],
                },
                count: {
                  $ifNull: [{ $arrayElemAt: ["$counts.count", 0] }, 0],
                },
              },
            },
          ],
          as: "voteData",
        },
      },
      {
        $group: {
          _id: "$_id",
          limitSystemVotes: {
            $first: {
              $arrayElemAt: ["$voteData.limitSystemVotes", 0],
            },
          },
          options: {
            $push: {
              optionId: "$options._id",
              text: "$options.text",
              order: "$options.order",
              votes: {
                $ifNull: [{ $arrayElemAt: ["$voteData.count", 0] }, 0],
              },
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          limitSystemVotes: 1,
          options: 1,
        },
      },
    ]),
  ]);
  const result = aggregateData[0];

  //console.log(voteData[0]);

  const total = result.totalCount[0]?.total || 0;

  return {
    ...voteData[0],
    total,
    page: Number(page),
    limit: Number(limit),
    totalPages: Math.ceil(total / Number(limit)),
    batches: result?.data || [],
  };
};

const addBulkVote = async (pollId, options) => {
  // Initialize vote document if it doesn't exist

  const voteData = await Vote.findOne({
    pollId: new mongoose.Types.ObjectId(pollId),
  });
  if (!voteData) {
    await Vote.findOneAndUpdate(
      { pollId },
      {
        $setOnInsert: {
          pollId,
        },
      },
      {
        upsert: true,
        new: true,
      },
    );
  }

  const voterKey = crypto.randomBytes(16).toString("hex");

  const votes = [];

  for (const option of options) {
    for (let i = 0; i < option.votes; i++) {
      votes.push({
        optionId: new mongoose.Types.ObjectId(option.optionId),
        voterKey,
        ipAddress: "0.0.0.0",
        platform: "nodeserver",
        voterType: "system",
        userId: null,
      });
    }
  }

  const systemVotes = options.map((option) => ({
    optionId: new mongoose.Types.ObjectId(option.optionId),
    voterKey,
    count: option.votes,
    voterType: "system",
  }));

  // Atomically save the batch and decrement the limit
  const updatedVote = await Vote.findOneAndUpdate(
    {
      pollId,
      limitSystemVotes: { $gt: 0 },
    },
    {
      $push: {
        votes: { $each: votes },
        systemVotes: { $each: systemVotes },
      },
      $inc: {
        limitSystemVotes: -1,
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!updatedVote) {
    const error = new Error(
      "System vote limit exhausted. No more bulk votes allowed.",
    );
    error.statusCode = 400;
    throw error;
  }

  const vote = await Vote.findOne({
    pollId: new mongoose.Types.ObjectId(pollId),
  })
    .select("systemVotes limitSystemVotes")
    .lean();

  return vote;
};

const deleteBulkVote = async (pollId, body) => {
  const { voterKey, voterType } = body;
  const voteData = await Vote.findOneAndUpdate(
    {
      pollId: new mongoose.Types.ObjectId(pollId),

      "votes.voterKey": voterKey,
      "votes.voterType": voterType,

      "systemVotes.voterKey": voterKey,
      "systemVotes.voterType": voterType,
    },
    {
      $pull: {
        votes: {
          voterKey,
          voterType,
        },

        systemVotes: {
          voterKey,
          voterType,
        },
      },
      $inc: {
        limitSystemVotes: 1,
      },
    },
    {
      new: true,
    },
  ).select("systemVotes limitSystemVotes");
  if (!voteData) {
    const error = new Error("Voter not found in both votes and systemVotes");
    error.statusCode = 404;
    throw error;
  }
  return voteData;
};

const bulkPolldonwloadService = async (categoryid, user) => {
  const pollData = await Poll.find({
    categoryId: new mongoose.Types.ObjectId(categoryid),
    createdBy: new mongoose.Types.ObjectId(user._id),
    pollMode: "poll",
  })
    .select(
      "title description fontColor bgColor expiresAt pollType visibility options",
    )
    .lean();

  //console.log(pollData);

  return pollData;
};

const bulkPolluploadService = async (categoryid, data, user) => {
  try {
    const { withId = [], withoutId = [] } = data;

    //console.log("123>---",withId)
    const bulkOperations = [
      ...withId.map(({ _id, ...poll }) => ({
        updateOne: {
          filter: {
            _id,
            categoryId: new mongoose.Types.ObjectId(categoryid),
          },
          update: {
            $set: {
              ...poll,
              expiresAt: poll.expiresAt || null,
            },
          },
          upsert: false,
        },
      })),

      ...withoutId.map((poll) => ({
        insertOne: {
          document: {
            ...poll,
            pollMode: "poll",
            categoryId: new mongoose.Types.ObjectId(categoryid),
            expiresAt: poll.expiresAt || null,
            createdBy: new mongoose.Types.ObjectId(user._id),
          },
        },
      })),
    ];

    if (!bulkOperations.length) {
      return {
        success: true,
        message: "No polls available to process.",
        updatedCount: 0,
        insertedCount: 0,
      };
    }

    //console.log(JSON.stringify(bulkOperations))
    //console.log("-->>",withoutId)
    //console.log("123>---",withId)

    const result = await Poll.bulkWrite(bulkOperations, {
      ordered: false,
    });

    return {
      success: true,
      message: "Polls uploaded successfully.",
      updatedCount: result.modifiedCount,
      insertedCount: result.insertedCount,
    };
  } catch (error) {
    console.error("Bulk Poll Upload Error:", error);
    throw error;
  }
};

// GET SEO KEYWORDS
const getSeoKeywords = async (pollId) => {
  const poll = await Poll.findById(pollId).select("seoKeywords");

  if (!poll) {
    throw new Error("Poll not found");
  }

  return {
    pollName: poll.pollName,
    seoKeywords: poll.seoKeywords || [],
  };
};

// UPDATE SEO KEYWORDS
export const updateSeoKeywords = async (pollId, seoKeywords) => {
  const poll = await Poll.findOneAndUpdate(
    { _id: pollId },
    {
      $set: {
        seoKeywords: seoKeywords,
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  ).select("title seoKeywords");

  if (!poll) {
    throw new Error("Poll not found");
  }
  return poll;
};

export {
  getPollVoteStatistics,
  getBulkVote,
  addBulkVote,
  deleteBulkVote,
  bulkPolldonwloadService,
  bulkPolluploadService,
  getSeoKeywords,
  updateSeoKeywords,
};
