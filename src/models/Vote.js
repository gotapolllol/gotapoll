//src/models/Vote.js


import mongoose from "mongoose";

const voteItemSchema = new mongoose.Schema(
  {
    optionId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    voterKey: {
      type: String,
      required: true,
    },

    ipAddress: {
      type: String,
      required: true,
    },

    platform: {
      type: String,
      required: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: false,
      ref: "User",
    },

    voterType: {
      type: String,
      enum: ["email", "ip", "system"],
      required: true,
      default: "ip",
    },
  },
  {
    timestamps: true,
  }
);

const systemVotesItemSchema = new mongoose.Schema(
  {
    optionId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    voterKey: {
      type: String,
      required: true,
    },

    voterType: {
      type: String,
      enum: ["email", "ip", "system"],
      required: true,
      default: "ip",
    },

    count: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const voteSchema = new mongoose.Schema(
  {
    pollId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Poll",
      required: true,
    },

    votes: {
      type: [voteItemSchema],
      default: [],
    },

    systemVotes: {
      type: [systemVotesItemSchema],
      default: [],
    },

    limitSystemVotes: {
      type: Number,
      default: 5,
    },

    bulkAccess: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

voteSchema.index(
  { pollId: 1, "votes.voterKey": 1 },
  { unique: true }
);

const Vote =
  mongoose.models.Vote || mongoose.model("Vote", voteSchema);

export default Vote;
