import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { uploadBuffer } from "../services/storageService.js";
import { createAuditLog } from "../services/auditService.js";
import { signAccessToken, signRefreshToken, setRefreshCookie } from "../utils/token.js";
import { required, parseJsonField } from "../utils/validation.js";
import { sendSuccess } from "../utils/response.js";

const authPayload = (user, accessToken) => ({ user: user.toSafeObject(), accessToken });

export const register = async (req, res, next) => {
  try {
    required(req.body, ["fullName", "username", "email", "password", "role"]);
    if (req.body.password !== req.body.confirmPassword && req.body.confirmPassword) {
      const error = new Error("Passwords do not match");
      error.statusCode = 400;
      throw error;
    }

    const duplicate = await User.findOne({ $or: [{ email: req.body.email }, { username: req.body.username }] });
    if (duplicate) {
      const error = new Error("Email or username already exists");
      error.statusCode = 409;
      error.errorCode = "DUPLICATE_ACCOUNT";
      throw error;
    }

    const profileUpload = req.file ? await uploadBuffer(req.file, "craftpass/profiles") : null;
    const hashed = await bcrypt.hash(req.body.password, 12);
    const role = ["SELLER", "BUYER", "ADMIN"].includes(req.body.role) ? req.body.role : "BUYER";
    const user = await User.create({
      fullName: req.body.fullName,
      username: req.body.username,
      email: req.body.email,
      password: hashed,
      phoneNumber: req.body.phoneNumber,
      profilePhoto: profileUpload?.url,
      role,
      location: parseJsonField(req.body.location, {
        country: req.body.country,
        state: req.body.state,
        district: req.body.district,
        city: req.body.city,
        village: req.body.village,
        address: req.body.address
      }),
      artisanDetails:
        role === "SELLER"
          ? {
              artisanName: req.body.artisanName || req.body.fullName,
              craftCategory: req.body.craftCategory,
              craftType: req.body.craftType,
              yearsOfExperience: Number(req.body.yearsOfExperience || 0),
              description: req.body.description
            }
          : undefined,
      cooperativeDetails:
        role === "SELLER"
          ? {
              associatedWithCooperative: req.body.associatedWithCooperative === "true" || req.body.associatedWithCooperative === true,
              cooperativeName: req.body.cooperativeName,
              cooperativeId: req.body.cooperativeId
            }
          : undefined,
      verificationStatus: role === "ADMIN" ? "VERIFIED" : "PENDING",
      sellerState: role === "SELLER" ? "UNDER_REVIEW" : undefined
    });

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    user.refreshToken = refreshToken;
    await user.save();
    await createAuditLog({ action: "USER_REGISTERED", actor: user, entityType: "User", entityId: user._id.toString(), newState: user.toSafeObject() });
    setRefreshCookie(res, refreshToken);
    sendSuccess(res, "Registration successful", authPayload(user, accessToken), 201);
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    required(req.body, ["email", "password"]);
    const user = await User.findOne({ email: req.body.email }).select("+password +refreshToken");
    if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
      const error = new Error("Invalid email or password");
      error.statusCode = 401;
      error.errorCode = "INVALID_LOGIN";
      throw error;
    }
    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    user.refreshToken = refreshToken;
    await user.save();
    setRefreshCookie(res, refreshToken);
    sendSuccess(res, "Login successful", authPayload(user, accessToken));
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) {
      const error = new Error("Refresh token missing");
      error.statusCode = 401;
      throw error;
    }
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.userId).select("+refreshToken");
    if (!user || user.refreshToken !== token) {
      const error = new Error("Invalid refresh token");
      error.statusCode = 401;
      error.errorCode = "REFRESH_INVALID";
      throw error;
    }
    const accessToken = signAccessToken(user);
    sendSuccess(res, "Access token refreshed", { accessToken, user: user.toSafeObject() });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    if (req.cookies.refreshToken) {
      const user = await User.findOne({ refreshToken: req.cookies.refreshToken }).select("+refreshToken");
      if (user) {
        user.refreshToken = null;
        await user.save();
      }
    }
    res.clearCookie("refreshToken");
    sendSuccess(res, "Logged out");
  } catch (error) {
    next(error);
  }
};

export const me = async (req, res) => {
  sendSuccess(res, "Profile loaded", { user: req.user });
};
