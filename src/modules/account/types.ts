export type Me = {
  userId: string;
  email: string;
  role: string;
  /** Which login the account belongs to. */
  portal: "patient" | "doctor" | "admin";
  isVerified: boolean;
  mustChangePassword: boolean;
  permissions: string[];
};

export type UserSession = { id: string; userAgent?: string; ip?: string; lastUsedAt?: string; createdAt?: string };
