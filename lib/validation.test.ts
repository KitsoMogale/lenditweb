import { describe, expect, it } from "vitest";
import { registrationSchema } from "./validation";
describe("registration validation", () => {
 it("normalizes email and strips any supplied role", () => { const result=registrationSchema.parse({name:"  A Person  ",email:" A@EXAMPLE.COM ",password:"longpassword123",role:"ADMIN"}); expect(result).toEqual({name:"A Person",email:"a@example.com",password:"longpassword123"}); });
 it("rejects weak passwords and invalid emails", () => { expect(registrationSchema.safeParse({name:"A",email:"bad",password:"short"}).success).toBe(false); });
 it("rejects passwords exceeding bcrypt's byte limit", () => { expect(registrationSchema.safeParse({name:"A",email:"a@example.com",password:"😀".repeat(20)}).success).toBe(false); });
});
