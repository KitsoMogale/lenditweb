import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks=vi.hoisted(() => ({ auth: vi.fn(), findUnique: vi.fn() }));
vi.mock("@/auth", () => ({ auth: mocks.auth }));
vi.mock("@/lib/db", () => ({ prisma: { user: { findUnique: mocks.findUnique } } }));
import { requireRole } from "./authorization";
describe("server authorization", () => {
 beforeEach(() => vi.resetAllMocks());
 it("rejects an unauthenticated request", async () => { mocks.auth.mockResolvedValue(null); expect((await requireRole("ADMIN")).status).toBe  (401); expect(mocks.findUnique).not.toHaveBeenCalled(); });
 it("uses current database grants and rejects unprivileged users", async () => { mocks.auth.mockResolvedValue({user:{id:"user-1",roles:["ADMIN"]}}); mocks.findUnique.mockResolvedValue({id:"user-1",roles:[{role:"CUSTOMER"}]}); expect((await requireRole("ADMIN")).status).toBe(403); });
 it("accepts an explicitly granted role", async () => { mocks.auth.mockResolvedValue({user:{id:"user-1"}}); mocks.findUnique.mockResolvedValue({id:"user-1",roles:[{role:"STAFF"}]}); expect((await requireRole("STAFF")).status).toBe(200); });
});
