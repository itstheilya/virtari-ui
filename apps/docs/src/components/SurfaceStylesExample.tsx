import { useTranslation } from "react-i18next";
import { Card, CardHeader, CardTitle, CardContent } from "@virtari-packages/react-card";
import { InputField } from "@virtari-packages/react-input";
import { TextareaField } from "@virtari-packages/react-textarea";
import { Select, SelectField, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@virtari-packages/react-select";
import { Grid, Stack } from "@virtari-packages/react-layout";
import { Backdrop } from "../site/Backdrop";
import { SURFACE_CHOICES } from "../site/surfaces";

/** Same component composition under each surface style; geometry stays shared. */
export function SurfaceStylesExample() {
  const { i18n } = useTranslation();
  const fa = i18n.language.startsWith("fa");
  const modes = SURFACE_CHOICES.map(surface => ({
    id: surface.id,
    label: surface.name[fa ? 1 : 0],
    wear: surface.id === "crystal" ? { "data-surface-style": "liquid-glass", "data-vds-liquid-mode": "crystal" } : { "data-surface-style": surface.id, "data-vds-liquid-mode": "liquid" },
  }));

  return (
    <Grid minItemWidth="15rem" gap="lg">
      {modes.map((mode) => (
        <div key={mode.id} {...mode.wear} className="surface-example">
          {mode.wear["data-surface-style"].includes("glass") && <Backdrop name="glass" />}
          <Card>
            <CardHeader><CardTitle>{mode.label}</CardTitle></CardHeader>
            <CardContent>
              <Stack gap="md">
                <InputField
                  label={fa ? "نام پروژه" : "Project name"}
                  aria-label={`${mode.label}: ${fa ? "نام" : "Name"}`}
                  placeholder={fa ? "نام پروژه" : "Project name"}
                />
                <SelectField label={fa ? "دسترسی" : "Access"}>
                  {({ controlId, describedBy }) => <Select defaultValue="team">
                  <SelectTrigger id={controlId} aria-describedby={describedBy} aria-label={`${mode.label}: ${fa ? "دسترسی" : "Access"}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent {...mode.wear}>
                    <SelectItem value="team">{fa ? "تیم" : "Team"}</SelectItem>
                    <SelectItem value="private">{fa ? "خصوصی" : "Private"}</SelectItem>
                  </SelectContent>
                </Select>}
                </SelectField>
                <TextareaField
                  label={fa ? "توضیحات (اختیاری)" : "Description (optional)"}
                  aria-label={`${mode.label}: ${fa ? "توضیحات" : "Description"}`}
                  placeholder={fa ? "توضیحات" : "Description"}
                  rows={2}
                />
                <Card size="sm">
                  <CardContent>
                    {fa ? "سطح داخلی با گوشه‌های هماهنگ" : "Nested surface with coordinated corners"}
                  </CardContent>
                </Card>
              </Stack>
            </CardContent>
          </Card>
        </div>
      ))}
    </Grid>
  );
}
