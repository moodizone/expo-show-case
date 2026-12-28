/**
 * Stands in for a server, an SMS and the phone's face scanner. Nothing leaves the phone, and no real
 * biometric check takes place.
 */

export const SMS_CODE = '0349';

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Accepts anything: the form has already checked that both fields are filled in. */
export async function signIn() {
  await wait(600);
}

export async function verifyCode(code: string) {
  await wait(400);
  return code === SMS_CODE;
}

/** Calls back when the "SMS" arrives. Returns a function that cancels it. */
export function sendSms(onReceive: (code: string) => void) {
  const timer = setTimeout(() => onReceive(SMS_CODE), 1500);
  return () => clearTimeout(timer);
}

/** Calls back when the "scan" succeeds. Returns a function that cancels it. */
export function scanFace(onSuccess: () => void) {
  const timer = setTimeout(onSuccess, 1800);
  return () => clearTimeout(timer);
}
