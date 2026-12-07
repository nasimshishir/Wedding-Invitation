export interface TiltReading { beta: number | null; gamma: number | null }
const clamp = (n: number) => Math.max(-1, Math.min(1, n));
const difference = (next: number, previous: number) => ((next - previous + 540) % 360) - 180;

/** Centre on the way the guest is holding the phone, rather than requiring it flat. */
export function createTiltMapper() {
  let origin: { beta: number; gamma: number; angle: number } | null = null;
  return {
    reset() { origin = null; },
    read({ beta, gamma }: TiltReading, angle = 0) {
      if (beta === null || gamma === null || !Number.isFinite(beta) || !Number.isFinite(gamma)) return null;
      if (!origin || origin.angle !== angle) origin = { beta, gamma, angle };
      const sideways = difference(gamma, origin.gamma);
      const forward = difference(beta, origin.beta);
      const radians = angle * Math.PI / 180;
      return {
        x: clamp((sideways * Math.cos(radians) + forward * Math.sin(radians)) / 22),
        y: clamp((forward * Math.cos(radians) - sideways * Math.sin(radians)) / 22),
      };
    },
  };
}

export type OrientationAccess = "granted" | "denied" | "unavailable";
interface OrientationEnvironment {
  isSecureContext: boolean;
  DeviceOrientationEvent?: { requestPermission?: () => Promise<string> };
}
/** Invoke directly from a click: Safari requires transient user activation. */
export async function requestOrientationAccess(environment: OrientationEnvironment): Promise<OrientationAccess> {
  if (!environment.isSecureContext || !environment.DeviceOrientationEvent) return "unavailable";
  try {
    const api = environment.DeviceOrientationEvent;
    if (typeof api.requestPermission === "function") {
      return await api.requestPermission() === "granted" ? "granted" : "denied";
    }
    return "granted";
  } catch { return "denied"; }
}
