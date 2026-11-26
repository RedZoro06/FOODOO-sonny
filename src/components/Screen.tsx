// src/components/Screen.tsx
import { useEffect, type ReactNode } from "react";
import {
  NavigationType,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import { Header } from "./Header.tsx";

let handledKey = "";

interface ScreenProps {
  title: string;
  showSettings?: boolean;
  narrow?: boolean;
  children: ReactNode;
}

export function Screen({
  title,
  showSettings = true,
  narrow = false,
  children,
}: ScreenProps) {
  const navigationType = useNavigationType();
  const location = useLocation();

  useEffect(() => {
    document.title = `${title} · FOODOO`;
  }, [title]);

  useEffect(() => {
    if (navigationType !== NavigationType.Push || handledKey === location.key) {
      return;
    }
    handledKey = location.key;
    window.scrollTo(0, 0);
    document.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [navigationType, location.key]);

  return (
    <div className={narrow ? "screen screen--narrow" : "screen"}>
      <Header title={title} showSettings={showSettings} />
      <main id="main" className="screen__main" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
