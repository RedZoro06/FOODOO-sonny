// src/app/useLaunchDemo.ts
import { useStall } from "../db/hooks.ts";
import { DEFAULT_DEMO_SCENARIO, DEMO_CATALOG } from "../demo/catalog.ts";
import { useTour } from "./tour.ts";
import { useEnterApp } from "./useEnterApp.ts";
import { useOpenDemo } from "./useOpenDemo.ts";

export function useLaunchDemo(): () => Promise<void> {
  const stall = useStall();
  const openDemo = useOpenDemo();
  const enterApp = useEnterApp();
  const { offer } = useTour();
  return async () => {
    if (stall?.settings.isDemo === true && stall.setupComplete) {
      await enterApp("/today");
      offer();
      return;
    }
    const entry = DEMO_CATALOG.find(
      (item) => item.id === DEFAULT_DEMO_SCENARIO,
    );
    if (entry === undefined) {
      return;
    }
    await openDemo(entry, "plan", { quiet: true, to: "/today" });
    offer();
  };
}
