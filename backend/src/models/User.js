import mongoose from "mongoose";

const locationSchema = new mongoose.Schema(
  {
    country: String,
    state: String,
    district: String,
    city: String,
    village: String,
    address: String
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    phoneNumber: String,
    profilePhoto: String,
    role: { type: String, enum: ["SELLER", "BUYER", "ADMIN", "COOPERATIVE"], default: "BUYER" },
    location: locationSchema,
    artisanDetails: {
      artisanName: String,
      craftCategory: String,
      craftType: String,
      yearsOfExperience: Number,
      description: String
    },
    cooperativeDetails: {
      associatedWithCooperative: { type: Boolean, default: false },
      cooperativeName: String,
      cooperativeId: String
    },
    verificationStatus: {
      type: String,
      enum: ["PENDING", "VERIFIED", "UNDER_REVIEW", "SUSPENDED", "BLACKLISTED"],
      default: "PENDING"
    },
    sellerState: {
      type: String,
      enum: ["VERIFIED", "TRUSTED", "UNDER_REVIEW", "WARNING", "SUSPENDED", "BLACKLISTED"],
      default: "UNDER_REVIEW"
    },
    trustScore: { type: Number, default: 60, min: 0, max: 100 },
    refreshToken: { type: String, select: false }
  },
  { timestamps: true }
);

userSchema.methods.toSafeObject = function toSafeObject() {
  const obj = this.toObject();
  delete obj.password;
  delete obj.refreshToken;
  return obj;
};

export default mongoose.model("User", userSchema);
