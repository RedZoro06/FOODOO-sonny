// src/components/DemoLauncher.tsx
import { useId, useState } from "react";
import {
  DEFAULT_DEMO_SCENARIO,
  DEMO_CATALOG,
  DEMO_MOMENTS,
  demoMomentTime,
  type DemoCatalogEntry,
  type DemoMoment,
  type DemoScenarioId,
} from "../demo/catalog.ts";
import { useT } from "../i18n/index.ts";
import { Button } from "./Button.tsx";
import { ArrowIcon } from "./icons/ArrowIcon.tsx";
import { PlayIcon } from "./icons/PlayIcon.tsx";
import { NavIconFor } from "./NavIconFor.tsx";

interface DemoLauncherProps {
  initial?: DemoScenarioId;
  disabled: boolean;
  onOpen: (entry: DemoCatalogEntry, moment: DemoMoment | null) => void;
  onGuide: (entry: DemoCatalogEntry) => void;
  onTutorial: (entry: DemoCatalogEntry) => void;
  onResume?: (() => void) | undefined;
}

const ICONS = {
  plan: "plan",
  service: "service",
  close: "close",
  summary: "history",
} as const;

export function DemoLauncher({
  initial = DEFAULT_DEMO_SCENARIO,
  disabled,
  onOpen,
  onGuide,
  onTutorial,
  onResume,
}: DemoLauncherProps) {
  const t = useT();
  const name = useId();
  const momentsId = useId();
  const guideId = useId();
  const [scenario, setScenario] = useState(initial);
  const selected = DEMO_CATALOG.find((entry) => entry.id === scenario);
  if (selected === undefined) {
    return null;
  }
  return (
    <div className="launcher">
      {onResume === undefined ? null : (
        <div className="launcher__resume">
          <Button
            variant="secondary"
            disabled={disabled}
            icon={<ArrowIcon />}
            onClick={onResume}
          >
            {t("demo.launch.resume")}
          </Button>
          <p className="field__hint">{t("demo.launch.resumeNote")}</p>
        </div>
      )}
      <fieldset className="launcher__group" disabled={disabled}>
        <legend className="launcher__legend">{t("demo.launch.stall")}</legend>
        <div className="launcher__stalls">
          {DEMO_CATALOG.map((entry) => (
            <label key={entry.id} className="launcher__stall">
              <input
                type="radio"
                name={name}
                checked={entry.id === scenario}
                onChange={() => {
                  setScenario(entry.id);
                }}
              />
              <span className="launcher__name">{entry.stallName}</span>
              <span className="launcher__meta">
                {t("demo.pick.hours", {
                  open: entry.openAt,
                  close: entry.closeAt,
                })}
                {" · "}
                {t("demo.pick.history", { days: entry.historyDays })}
              </span>
              <span className="launcher__desc">
                {t(`demo.s${entry.id}.desc`)}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div
        className="launcher__group launcher__guide"
        role="group"
        aria-labelledby={guideId}
      >
        <p id={guideId} className="launcher__legend">
          {t("demo.launch.learnTitle")}
        </p>
        <div className="launcher__learn">
          <div className="launcher__option">
            <p className="launcher__name">{t("demo.launch.tourName")}</p>
            <p className="field__hint">{t("demo.launch.tourBody")}</p>
            <Button
              disabled={disabled}
              icon={<PlayIcon />}
              onClick={() => {
                onTutorial(selected);
              }}
            >
              {t("tour.start")}
            </Button>
          </div>
          <div className="launcher__option">
            <p className="launcher__name">{t(`case.s${selected.id}.title`)}</p>
            <p className="field__hint">{t("demo.launch.guideBody")}</p>
            <Button
              disabled={disabled}
              icon={<PlayIcon />}
              onClick={() => {
                onGuide(selected);
              }}
            >
              {t("case.start")}
            </Button>
          </div>
        </div>
      </div>
      <div className="launcher__group" role="group" aria-labelledby={momentsId}>
        <p id={momentsId} className="launcher__legend">
          {t("demo.launch.moment")}
        </p>
        <div key={scenario} className="launcher__moments">
          {DEMO_MOMENTS.map((moment) => (
            <button
              key={moment}
              type="button"
              className="launcher__moment"
              disabled={disabled}
              onClick={() => {
                onOpen(selected, moment);
              }}
            >
              <span className="launcher__icon">
                <NavIconFor icon={ICONS[moment]} />
              </span>
              <span className="launcher__name">
                {t(`demo.moment.${moment}.title`)}
              </span>
              <span className="launcher__desc">
                {t(`demo.moment.${moment}.desc`)}
              </span>
              {moment === "summary" ? null : (
                <span className="launcher__time num">
                  {demoMomentTime(moment, selected)}
                </span>
              )}
            </button>
          ))}
        </div>
        <p className="field__hint">{t("demo.launch.note")}</p>
        <Button
          variant="secondary"
          disabled={disabled}
          icon={<ArrowIcon />}
          onClick={() => {
            onOpen(selected, null);
          }}
        >
          {t("demo.launch.realClock")}
        </Button>
      </div>
    </div>
  );
}
