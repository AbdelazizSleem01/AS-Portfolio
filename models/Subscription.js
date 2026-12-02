import mongoose from "mongoose";

const SubscriptionSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  verified: { type: Boolean, default: false },
  verificationToken: String,
  verificationTokenExpires: Date,
  subscribed: { type: Boolean, default: true },
  unsubscribeToken: { type: String, unique: true },
}, { timestamps: true });

SubscriptionSchema.index({ verificationToken: 1 });
SubscriptionSchema.index({ createdAt: -1 });

export default mongoose.models.Subscription ||
  mongoose.model("Subscription", SubscriptionSchema);
