export type AdminUser = {
  id: string;
  email: string;
  role: string;
  isVerified: boolean;
  failedLoginAttempts: number;
  lockedUntil?: string;
  createdAt: string;
};

export type AssignableRole = { id: string; name: string; slug: string };
