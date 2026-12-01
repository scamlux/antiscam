// Card numbers people paste must not leave the browser. 13–19 digits, optionally grouped by spaces/dashes.
const CARD_CANDIDATE = /\b\d(?:[ -]?\d){12,18}\b/g;

export interface MaskResult {
  text: string;
  masked: boolean;
}

export function maskCardNumbers(input: string): MaskResult {
  let masked = false;
  const text = input.replace(CARD_CANDIDATE, (match) => {
    const digits = match.replace(/\D/g, "");
    if (!passesLuhn(digits)) return match;
    masked = true;
    return `**** ${digits.slice(-4)}`;
  });
  return { text, masked };
}

function passesLuhn(digits: string): boolean {
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}
