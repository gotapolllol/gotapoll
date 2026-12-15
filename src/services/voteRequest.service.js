//src/services/voteRequest.service.js

import mongoose from "mongoose";
import User from "@/models/User";
import VoteRequest from "@/models/VoteRequest";
import Vote from "@/models/Vote";

// Get conversation by user and poll
export const getVoteRequestMessagesService = async (pollId, query, user) => {
  let { page, limit } = query;
  page = Number(page) || 1;
  limit = Number(limit) || 5;

  const skip = (page - 1) * limit;
  const [requestUpdate, vote, userData, total] = await Promise.all([
    VoteRequest.updateMany(
      {
        pollId: pollId,
        messages: {
          $elemMatch: {
            status: "send",
            createdBy: {
              $ne: new mongoose.Types.ObjectId(user._id),
            },
          },
        },
      },
      {
        $set: {
          "messages.$[message].status": "read",
        },
      },
      {
        arrayFilters: [
          {
            "message.status": "send",
            "message.createdBy": {
              $ne: new mongoose.Types.ObjectId(user._id),
            },
          },
        ],
      },
    ),
    Vote.findOne({
      pollId,
    })
      .select("limitSystemVotes")
      .lean(),
    User.findOne({ role: "administrator" }).select("rate").lean(),
    await VoteRequest.aggregate([
      {
        $match: {
          pollId: new mongoose.Types.ObjectId(pollId),
        },
      },
      {
        $project: {
          _id: 0,
          totalMessages: {
            $size: { $ifNull: ["$messages", []] },
          },
        },
      },
    ]),
  ]);

  const request = await VoteRequest.aggregate([
    {
      $match: {
        pollId: new mongoose.Types.ObjectId(pollId),
      },
    },
    {
      $project: {
        _id: 1,
        pollId: 1,
        messages: {
          $slice: [
            {
              $sortArray: {
                input: { $ifNull: ["$messages", []] },
                sortBy: { createdAt: -1 },
              },
            },
            skip,
            limit,
          ],
        },
      },
    },
  ]);

  return {
    request: { ...request[0], messages: request[0]?.messages?.reverse() || [] },
    ...vote,
    ...userData,
    pagination: {
      page,
      limit,
      total: total[0]?.totalMessages || 1,
      totalPages: Math.ceil((total[0]?.totalMessages || 1) / limit),
    },
  };
};

export const sendVoteRequestMessagesService = async (pollId, data) => {
  const voteReq = await VoteRequest.findOne({
    pollId,
  })
    .select("messages pollId")
    .lean();
  let votereqData;
  if (!voteReq) {
    votereqData = await VoteRequest.create({
      pollId,
      messages: [data],
    });
  } else {
    votereqData = await VoteRequest.findByIdAndUpdate(
      { _id: voteReq._id },
      {
        $push: {
          messages: {
            $each: [data],
            $position: 0,
          },
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );
  }
  const voteReqresponse = await VoteRequest.aggregate([
    {
      $match: {
        pollId: new mongoose.Types.ObjectId(pollId),
      },
    },
    {
      $project: {
        messages: {
          $arrayElemAt: [
            {
              $sortArray: {
                input: "$messages",
                sortBy: { createdAt: -1 },
              },
            },
            0,
          ],
        },
      },
    },
  ]);
  return voteReqresponse[0];
};

export const getUsersService = async (query, user) => {
  let { page = 1, limit = 5, search = "" } = query;
  page = Number(page) || 1;
  limit = Number(limit) || 5;

  const skip = (page - 1) * limit;

  const voteRequest = await VoteRequest.aggregate([
    // Lookup Poll
    {
      $lookup: {
        from: "polls",
        localField: "pollId",
        foreignField: "_id",
        as: "poll",
      },
    },

    // Lookup User
    {
      $lookup: {
        from: "users",
        localField: "poll.createdBy",
        foreignField: "_id",
        as: "user",
      },
    },

    // Get latest unread message
    {
      $addFields: {
        messages: {
          $let: {
            vars: {
              latestMessage: {
                $arrayElemAt: [
                  {
                    $sortArray: {
                      input: { $ifNull: ["$messages", []] },
                      sortBy: { createdAt: -1 },
                    },
                  },
                  0,
                ],
              },
            },
            in: {
              $cond: [
                {
                  $or: [
                    { $eq: ["$$latestMessage.status", "read"] },
                    {
                      $eq: [
                        "$$latestMessage.createdBy",
                        new mongoose.Types.ObjectId(user._id),
                      ],
                    },
                  ],
                },
                {},
                { $ifNull: ["$$latestMessage", {}] },
              ],
            },
          },
        },
      },
    },

    // Sort
    {
      $sort: {
        "messages.createdAt": -1,
      },
    },

    // Project
    {
      $project: {
        _id: 1,
        messages: 1,
        pollName: {
          $ifNull: [{ $arrayElemAt: ["$poll.title", 0] }, "No title"],
        },
        email: {
          $ifNull: [{ $arrayElemAt: ["$user.email", 0] }, "No email"],
        },
      },
    },

    // Pagination + Total Count
    {
      $facet: {
        data: [{ $skip: skip }, { $limit: limit }],
        totalCount: [{ $count: "total" }],
      },
    },
  ]);

  const result = voteRequest[0];

  const requestIds = result?.data.map((item) => item._id);

  const voteRequestUpdate = await VoteRequest.updateMany(
    {
      _id: { $in: requestIds },
      messages: {
        $elemMatch: {
          status: "send",
          createdBy: {
            $ne: new mongoose.Types.ObjectId(user._id),
          },
        },
      },
    },
    {
      $set: {
        "messages.$[message].status": "delivered",
      },
    },
    {
      arrayFilters: [
        {
          "message.status": "send",
        },
      ],
    },
  );

  const total = result.totalCount[0]?.total || 0;

  return {
    userData: result?.data,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
};

export const getMessagesService = async (_id, query) => {
  let { page = 1, limit = 5} = query
  page = Number(page) || 1;
  limit = Number(limit) || 5;

  const skip = (page - 1) * limit;

  const [messages, requestUpdate, total] = await Promise.all([
    VoteRequest.aggregate([
      {
        $match: {
          _id: new mongoose.Types.ObjectId(_id),
        },
      },
      {
        $project: {
          _id: 1,
          pollId: 1,
          messages: {
            $slice: [
              {
                $sortArray: {
                  input: { $ifNull: ["$messages", []] },
                  sortBy: { createdAt: -1 },
                },
              },
              skip,
              limit,
            ],
          },
        },
      },
    ]),
    await VoteRequest.updateMany(
      {
        _id: _id,
        "messages.status": "delivered",
      },
      {
        $set: {
          "messages.$[message].status": "read",
        },
      },
      {
        arrayFilters: [
          {
            "message.status": "delivered",
          },
        ],
      },
    ),
    await VoteRequest.aggregate([
      {
        $match: {
          _id: new mongoose.Types.ObjectId(_id),
        },
      },
      {
        $project: {
          _id: 0,
          totalMessages: {
            $size: { $ifNull: ["$messages", []] },
          },
        },
      },
    ]),
  ]);

  return {
    msgData: messages[0]?.messages?.reverse() || [],
    pollId: messages[0]?.pollId || "",
    page,
    limit,
    total: total[0].totalMessages,
    totalPages: Math.ceil(total[0].totalMessages / limit),
  };
};

export const getPollDetailsService = async (pollId) => {
  const [votes] = await Vote.aggregate([
    {
      $match: {
        pollId: new mongoose.Types.ObjectId(pollId),
      },
    },
    {
      $project: {
        limitSystemVotes: 1,
        votesCount: {
          $size: { $ifNull: ["$votes", []] },
        },
      },
    },
  ]);

  return votes;
};

export const updatePollService = async (pollId, limitSystemVotes) => {
  await Vote.updateOne(
    { pollId },
    {
      $set: { limitSystemVotes },
    },
  );
  return true;
};
