import crypto from "crypto";

export function computeHmacSha256(payload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payload, "utf8").digest("hex");
}

export function timingSafeEqualHex(expectedHex: string, receivedHex: string): boolean {
  if (expectedHex.length !== receivedHex.length) {
    return false;
  }
  const bufA = Buffer.from(expectedHex, "utf8");
  const bufB = Buffer.from(receivedHex, "utf8");
  return crypto.timingSafeEqual(bufA, bufB);
}
