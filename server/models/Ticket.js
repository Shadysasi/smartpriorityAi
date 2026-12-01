import mongoose from "mongoose";

const analysisSchema = new mongoose.Schema(
  {
    score: { type: Number, min: 0, max: 100 },
    priority: { type: String, enum: ["Low", "Medium", "High", "Critical"] },
    sentiment: { type: String, enum: ["Positive", "Neutral", "Negative"] },
    confidence: Number,
    reasoning: [String],
    recommendedAction: String,
    source: { type: String, enum: ["rules", "openai"], default: "rules" },
    analyzedAt: Date,
  },
  { _id: false },
);

const ticketSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, required: true, maxlength: 10000 },
    category: { type: String, default: "General" },
    status: {
      type: String,
      enum: ["Open", "In Progress", "Waiting", "Resolved", "Closed"],
      default: "Open",
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    impact: {
      type: String,
      enum: ["Individual", "Team", "Department", "Business-wide"],
      default: "Individual",
    },
    affectedUsers: { type: Number, min: 1, default: 1 },
    requestedPriority: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical"],
      default: "Medium",
    },
    analysis: { type: analysisSchema, default: null },
    finalPriority: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical"],
      default: "Medium",
    },
    priorityOverridden: { type: Boolean, default: false },
    overrideReason: String,
  },
  { timestamps: true },
);

ticketSchema.index({ createdAt: -1, finalPriority: 1 });
ticketSchema.index({ customer: 1, createdAt: -1 });
export default mongoose.model("Ticket", ticketSchema);
