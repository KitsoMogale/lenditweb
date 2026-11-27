import { afterEach,describe,expect,it,vi } from "vitest";
import { verifyDeposit,refundStatus,initializeDeposit } from "./deposits";
const ref="lendit-deposit-12345678-1234-1234-1234-123456789abc";
const refund="lendit-refund-12345678-1234-1234-1234-123456789abc";
const original=process.env.PAYSTACK_SECRET_KEY;
afterEach(()=>{process.env.PAYSTACK_SECRET_KEY=original;vi.unstubAllGlobals();});
function mockResponse(body:unknown){vi.stubGlobal("fetch",vi.fn().mockResolvedValue({ok:true,json:async()=>body}));process.env.PAYSTACK_SECRET_KEY="sk_test_fake_testing_key";}
describe("test deposit verification",()=>{
 it("checks amount, currency, reference, status and test environment",async()=>{const data={reference:ref,status:"success",domain:"test",amount:10000,currency:"ZAR"};mockResponse({status:true,data});expect(await verifyDeposit(ref,10000)).toBe(true);for(const change of [{amount:9999},{currency:"USD"},{domain:"live"},{status:"pending"},{reference:"other"}]){mockResponse({status:true,data:{...data,...change}});expect(await verifyDeposit(ref,10000)).toBe(false);}});
 it("rejects refund responses that do not match the reserved reference or amount",async()=>{mockResponse({status:true,data:[{reference:refund,status:"processed",domain:"test",amount:10000,currency:"ZAR"}]});expect(await refundStatus(refund,10000)).toBe("processed");expect(await refundStatus(refund,9999)).toBeNull();expect(await refundStatus("other",10000)).toBeNull();});
 it("rejects checkout redirects outside Paystack",async()=>{mockResponse({status:true,data:{reference:ref,authorization_url:"https://evil.example/"}});await expect(initializeDeposit("x@example.com",ref,10000,"http://localhost:3000/deposits")).rejects.toThrow();});
});
