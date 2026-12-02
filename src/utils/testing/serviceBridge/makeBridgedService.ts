import {
  serviceBridgeParam,
  serviceBridgePath,
  type ServiceBridgeRequest,
  type ServiceBridgeResponse,
} from "./serviceBridge.constants";

/** Exactly one `true` per service method, so a missing or unknown method fails the build. */
export type BridgedServiceMethods<S> = { [M in keyof S]-?: true };

export const isBridgeServiceEnabled = (): boolean =>
  import.meta.env.DEV && new URLSearchParams(window.location.search).has(serviceBridgeParam);

const callBridge = async (service: string, method: string, args: unknown[]): Promise<unknown> => {
  const body: ServiceBridgeRequest = { args };
  const response = await fetch(
    `${import.meta.env.BASE_URL}${serviceBridgePath}/${service}/${method}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
  );

  if (!response.headers.get("Content-Type")?.includes("application/json")) {
    throw new Error(`Service bridge did not answer ${service}.${method}`);
  }
  const result = (await response.json()) as ServiceBridgeResponse;
  if ("error" in result) {
    throw new Error(result.error.message);
  }
  return result.data;
};

/**
 * Service whose every method is forwarded over HTTP to the service bridge, where
 * an e2e test answers it with entities. Everything in front of the gateway stays real.
 */
export const makeBridgedService = <S extends object>(
  service: string,
  methods: BridgedServiceMethods<S>,
): S =>
  Object.fromEntries(
    Object.keys(methods).map((method) => [
      method,
      (...args: unknown[]) => callBridge(service, method, args),
    ]),
  ) as S;
