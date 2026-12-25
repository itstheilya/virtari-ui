import type { Ref } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@virtari-packages/react-button";

/** Opens the settings. Two sliders that trade places while the button is pointed at or its drawer is open. */
export function SettingsButton({ open, onClick, ref }: { open: boolean; onClick: () => void; ref?: Ref<HTMLButtonElement> }) {
  const { t } = useTranslation();
  return (
    <Button ref={ref} variant="ghost" color="contrast" className="site-settings" onClick={onClick} aria-label={t("settings.open")} aria-haspopup="dialog" aria-expanded={open}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
        <path d="M3 8h18M3 16h18" />
        <circle cx="8" cy="8" r="3" /><circle cx="16" cy="16" r="3" />
      </svg>
      <span className="site-settings-text">{t("settings.title")}</span>
    </Button>
  );
}
