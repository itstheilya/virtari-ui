import type { TextSize, Theme } from "@virtari-packages/native-core";

export type OtpInputSize = "sm" | "md" | "lg";

export const OTP_SIZES: Record<OtpInputSize, { gap: keyof Theme["space"]; text: TextSize }> = {
  sm: { gap: 1.5, text: "base" },
  md: { gap: 2, text: "lg" },
  lg: { gap: 2.5, text: "xl" },
};

/** Milliseconds and points. */
export const OTP_MOTION = { digitStagger: 40, passStagger: 45, passHop: -4, passRise: 184, passFall: 276, blink: 530, blinks: 4 };
export const OTP_BADGE = 18;
