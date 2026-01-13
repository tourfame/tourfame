import { describe, it, expect, beforeAll } from "vitest";
import { appRouter } from "./routers";
import type { Context } from "./_core/context";
import { getUserByEmail, createUser } from "./db";

// Mock context
const mockContext: Context = {
  user: null,
  req: {
    headers: {
      "x-forwarded-proto": "https",
    },
    protocol: "https",
  } as any,
  res: {
    cookie: () => {},
    clearCookie: () => {},
  } as any,
};

describe("Auth Login Tests", () => {
  const testEmail = "test-login@example.com";
  const testPassword = "test123456";

  beforeAll(async () => {
    // 清理測試用戶（如果存在）
    const existingUser = await getUserByEmail(testEmail);
    if (existingUser) {
      // 用戶已存在，跳過創建
      return;
    }

    // 創建測試用戶
    await createUser({
      email: testEmail,
      password: testPassword,
      name: "Test User",
      role: "user",
    });
  });

  it("應該成功登入有效的用戶", async () => {
    const caller = appRouter.createCaller(mockContext);

    const result = await caller.auth.login({
      email: testEmail,
      password: testPassword,
    });

    expect(result.success).toBe(true);
    expect(result.user).toBeDefined();
    expect(result.user?.email).toBe(testEmail);
    expect(result.user?.name).toBe("Test User");
    expect(result.user?.role).toBe("user");
  });

  it("應該拒絕錯誤的密碼", async () => {
    const caller = appRouter.createCaller(mockContext);

    await expect(
      caller.auth.login({
        email: testEmail,
        password: "wrongpassword",
      })
    ).rejects.toThrow("電郵或密碼錯誤");
  });

  it("應該拒絕不存在的用戶", async () => {
    const caller = appRouter.createCaller(mockContext);

    await expect(
      caller.auth.login({
        email: "nonexistent@example.com",
        password: "anypassword",
      })
    ).rejects.toThrow("電郵或密碼錯誤");
  });

  it("應該拒絕無效的電郵格式", async () => {
    const caller = appRouter.createCaller(mockContext);

    await expect(
      caller.auth.login({
        email: "invalid-email",
        password: "anypassword",
      })
    ).rejects.toThrow();
  });

  it("應該能夠登入管理員帳號 adhomer88@gmail.com", async () => {
    const caller = appRouter.createCaller(mockContext);

    const result = await caller.auth.login({
      email: "adhomer88@gmail.com",
      password: "37213721",
    });

    expect(result.success).toBe(true);
    expect(result.user).toBeDefined();
    expect(result.user?.email).toBe("adhomer88@gmail.com");
    expect(result.user?.role).toBe("admin");
  });

  it("應該能夠登入管理員帳號 homoapecom@gmail.com", async () => {
    const caller = appRouter.createCaller(mockContext);

    const result = await caller.auth.login({
      email: "homoapecom@gmail.com",
      password: "37213721",
    });

    expect(result.success).toBe(true);
    expect(result.user).toBeDefined();
    expect(result.user?.email).toBe("homoapecom@gmail.com");
    expect(result.user?.role).toBe("admin");
  });
});
