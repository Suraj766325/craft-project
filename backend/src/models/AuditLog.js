import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    action: { type: String, required: true },
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    actorRole: String,
    entityType: String,
    entityId: String,
    previousState: Object,
    newState: Object,
    metadata: Object,
    previousHash: String,
    currentHash: String,
    timestamp: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export default mongoose.model("AuditLog", auditLogSchema);
