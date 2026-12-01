import { describe, expect, test } from "vitest";
import { maskCardNumbers } from "./mask";

describe("maskCardNumbers", () => {
  test("masks a Luhn-valid 16-digit card, keeps the last 4", () => {
    expect(maskCardNumbers("karta 4111 1111 1111 1111 ga")).toEqual({
      text: "karta **** 1111 ga",
      masked: true,
    });
  });

  test("masks Uzcard style numbers written without spaces", () => {
    expect(maskCardNumbers("8600312998765438")).toEqual({ text: "**** 5438", masked: true });
  });

  test("leaves phone numbers and non-Luhn digit runs alone", () => {
    const input = "Tel: +998 90 123 45 67, buyurtma 1234567890123456";
    expect(maskCardNumbers(input)).toEqual({ text: input, masked: false });
  });
});
