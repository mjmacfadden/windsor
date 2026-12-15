// Auth.js handles every request under /api/auth (sign-in callbacks, sign-out, the email link).
import { handlers } from "@/auth";

export const { GET, POST } = handlers;
