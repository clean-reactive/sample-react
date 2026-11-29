import {
  createContext,
  createElement,
  useContext,
  type ComponentType,
  type ReactNode,
} from "react";

/**
 * Runtime of the isolate plugin. In an isolated copy of a component module,
 * every imported hook and component is a stand-in that uses the mock of the
 * same name from the nearest <Isolate>, or the real import when none is given.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyFunction = (...args: any[]) => any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyComponent = ComponentType<any>;

export type IsolateMocks = Record<string, AnyFunction | AnyComponent>;

const IsolateContext = createContext<IsolateMocks>({});

/** Provides mocks, keyed by imported binding name, to isolated components below. */
export const Isolate = ({ mocks, children }: { mocks: IsolateMocks; children: ReactNode }) =>
  createElement(IsolateContext.Provider, { value: mocks }, children);

const isHook = (name: string) => /^use[A-Z]/.test(name);
const isComponent = (name: string, value: unknown) =>
  /^[A-Z]/.test(name) &&
  (typeof value === "function" ||
    (typeof value === "object" && value !== null && "$$typeof" in value));

/** Wraps a binding imported by an isolated module. Called by generated code. */
export const isolated = (name: string, real: unknown) => {
  if (isHook(name)) {
    return (...args: unknown[]) => {
      const mock = useContext(IsolateContext)[name] as AnyFunction | undefined;
      return (mock ?? (real as AnyFunction))(...args);
    };
  }
  if (isComponent(name, real)) {
    const StandIn = (props: object) => {
      const mock = useContext(IsolateContext)[name] as AnyComponent | undefined;
      return createElement(mock ?? (real as AnyComponent), props);
    };
    StandIn.displayName = name;
    return StandIn;
  }
  return real;
};
