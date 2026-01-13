import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import {
  createUser,
  getUserByEmail,
  getUserById,
  verifyPassword,
  updateUserLastSignIn,
} from "../db";
import { SignJWT } from "jose";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "../_core/cookies";

// Generate JWT token
async function generateToken(userId: number): Promise<string> {
  const secret = new TextEncoder().encode(process.env.JWT_SECRET || "default-secret");
  const token = await new SignJWT({ userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);

  return token;
}

export const authRouter = router({
  // Get current user
  me: publicProcedure.query(({ ctx }) => ctx.user),

  // Register new user
  register: publicProcedure
    .input(
      z.object({
        email: z.string().email("請輸入有效的電郵地址"),
        password: z.string().min(6, "密碼長度至少需要 6 個字符"),
        name: z.string().min(1, "請輸入您的姓名").optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Validate email format
      if (!input.email || !input.email.includes("@")) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "請輸入有效的電郵地址",
        });
      }

      // Check if user already exists
      const existingUser = await getUserByEmail(input.email);
      if (existingUser) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "此電郵地址已被註冊",
        });
      }

      // Create user
      await createUser({
        email: input.email,
        password: input.password,
        name: input.name,
        role: "user",
      });

      // Get user data by email
      const user = await getUserByEmail(input.email);

      if (!user) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "註冊失敗",
        });
      }

      // Generate token
      const token = await generateToken(user.id);

      // Set cookie
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.cookie(COOKIE_NAME, token, cookieOptions);

      return {
        success: true,
        user: user
          ? {
              id: user.id,
              email: user.email,
              name: user.name,
              role: user.role,
            }
          : null,
      };
    }),

  // Login
  login: publicProcedure
    .input(
      z.object({
        email: z.string().email("請輸入有效的電郵地址"),
        password: z.string().min(1, "請輸入密碼"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Validate email format
      if (!input.email || !input.email.includes("@")) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "請輸入有效的電郵地址",
        });
      }

      // Find user
      const user = await getUserByEmail(input.email);
      if (!user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "電郵或密碼錯誤",
        });
      }

      // Verify password
      const isValid = await verifyPassword(input.password, user.password);
      if (!isValid) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "電郵或密碼錯誤",
        });
      }

      // Update last sign in
      await updateUserLastSignIn(user.id);

      // Generate token
      const token = await generateToken(user.id);

      // Set cookie
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.cookie(COOKIE_NAME, token, cookieOptions);

      return {
        success: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      };
    }),

  // Logout
  logout: publicProcedure.mutation(({ ctx }) => {
    const cookieOptions = getSessionCookieOptions(ctx.req);
    ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
    return {
      success: true,
    } as const;
  }),

  // Forgot password
  forgotPassword: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
      })
    )
    .mutation(async ({ input }) => {
      // Check if user exists
      const user = await getUserByEmail(input.email);
      
      // For security reasons, always return success even if user doesn't exist
      // This prevents email enumeration attacks
      if (!user) {
        return {
          success: true,
          message: "如果該電郵地址存在，我們已發送重設密碼連結",
        };
      }

      // TODO: Generate password reset token and send email
      // For now, just return success
      // In production, you would:
      // 1. Generate a unique reset token
      // 2. Store it in database with expiration
      // 3. Send email with reset link
      
      return {
        success: true,
        message: "如果該電郵地址存在，我們已發送重設密碼連結",
      };
    }),
});
