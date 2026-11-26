import { describe, expect, it } from "vitest";
import { hasRole } from "./access";
describe("role access", () => {
  it("does not grant privileged access to customers", () => { expect(hasRole(["CUSTOMER"], "ADMIN")).toBe(false); expect(hasRole(["CUSTOMER"], "STAFF")).toBe(false); });
  it("requires the explicitly granted role", () => { expect(hasRole(["STAFF"], "STAFF")).toBe(true); expect(hasRole(["STAFF"], "ADMIN")).toBe(false); });
});
