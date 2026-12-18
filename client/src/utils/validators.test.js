import { describe, expect, it } from "vitest";
import {
  VALIDATOR_EMAIL,
  VALIDATOR_MAXLENGTH,
  VALIDATOR_MINLENGTH,
  VALIDATOR_REQUIRE,
  validate,
} from "./validators";

describe("validators", () => {
  it("validates required non-empty strings", () => {
    expect(validate("hello", [VALIDATOR_REQUIRE()])).toBe(true);
    expect(validate("   ", [VALIDATOR_REQUIRE()])).toBe(false);
  });

  it("validates min and max length", () => {
    const rules = [VALIDATOR_MINLENGTH(3), VALIDATOR_MAXLENGTH(6)];
    expect(validate("abc", rules)).toBe(true);
    expect(validate("ab", rules)).toBe(false);
    expect(validate("abcdefg", rules)).toBe(false);
  });

  it("validates email format", () => {
    expect(validate("user@example.com", [VALIDATOR_EMAIL()])).toBe(true);
    expect(validate("invalid-email", [VALIDATOR_EMAIL()])).toBe(false);
  });
});
