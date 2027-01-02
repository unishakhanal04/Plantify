import assert from "node:assert/strict";
import { isValidDateOnly, isValidTimeZone, localMidnightToUtc } from "../src/utils/timezone.util";

assert.equal(isValidDateOnly("2027-02-29"), false);
assert.equal(isValidTimeZone("Asia/Kathmandu"), true);
assert.equal(isValidTimeZone("Not/AZone"), false);
assert.equal(localMidnightToUtc("2027-01-01", "Asia/Kathmandu").toISOString(), "2026-12-31T18:15:00.000Z");
assert.equal(localMidnightToUtc("2027-03-14", "America/New_York").toISOString(), "2027-03-14T05:00:00.000Z");
assert.equal(localMidnightToUtc("2027-03-15", "America/New_York").toISOString(), "2027-03-15T04:00:00.000Z");
console.log("Care insights timezone boundary checks passed.");
