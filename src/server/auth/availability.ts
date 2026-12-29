import "server-only";

// Production account access stays closed until email and distributed limits exist.
export const accountAccessEnabled = process.env.NODE_ENV !== "production";
