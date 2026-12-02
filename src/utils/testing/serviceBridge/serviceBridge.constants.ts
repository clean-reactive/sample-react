/** URL parameter that switches every service to the bridge (dev builds only). */
export const serviceBridgeParam = "service-bridge";

/** Path the bridged services post their calls to, relative to the app base URL. */
export const serviceBridgePath = "__service-bridge__";

export interface ServiceBridgeRequest {
  args: unknown[];
}

export type ServiceBridgeResponse = { data?: unknown } | { error: { message: string } };
