import AuditLog from "../models/AuditLog.js";
import { sha256 } from "../utils/hash.js";

export const createAuditLog = async ({
  action,
  actor,
  entityType,
  entityId,
  previousState = null,
  newState = null,
  metadata = {}
}) => {
  const previous = await AuditLog.findOne().sort({ createdAt: -1 });
  const previousHash = previous?.currentHash || "GENESIS";
  const currentHash = sha256({
    action,
    actorId: actor?._id,
    actorRole: actor?.role,
    entityType,
    entityId,
    previousState,
    newState,
    metadata,
    previousHash,
    timestamp: new Date().toISOString()
  });

  return AuditLog.create({
    action,
    actorId: actor?._id,
    actorRole: actor?.role || "SYSTEM",
    entityType,
    entityId,
    previousState,
    newState,
    metadata,
    previousHash,
    currentHash
  });
};
