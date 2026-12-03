import { createHash, createHmac, randomBytes } from "node:crypto";

// Donors have no account: a random token in their private link proves they took the need.
export const newToken = () => randomBytes(24).toString("base64url");
export const hashToken = (token) => createHash("sha256").update(token).digest("hex");

// Keyed so the stored value can't be reversed to an IP by brute force.
export const hashIp = (ip) => createHmac("sha256", process.env.SUPABASE_SECRET_KEY).update(ip).digest("hex");
