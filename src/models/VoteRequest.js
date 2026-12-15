//src/models/VoteRequest.js


import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  message: {
    type: String,
    required: true,
    trim: true,
  },

  status: {
    type: String,
    enum: ["send", "delivered", "read"],
    default: "send",
  },

  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const voteRequestSchema = new mongoose.Schema(
  {
    pollId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Poll",
      required: true,
    },

    messages: [messageSchema],
  },
  {
    timestamps: true,
  }
);

voteRequestSchema.index(
  { userId: 1, pollId: 1 },
  { unique: true }
);

const VoteRequest =
  mongoose.models.VoteRequest ||
  mongoose.model("VoteRequest", voteRequestSchema);

export default VoteRequest;
