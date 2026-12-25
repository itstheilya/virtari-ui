import type { ChartFormat } from "@virtari-packages/native-charts-core";
import { Surface, readableText, useTheme, useCorner, type SurfaceProps } from "@virtari-packages/native-core";
import { Button } from "@virtari-packages/native-button";
import { Icon } from "@virtari-packages/native-icons";
import IconChartHistogram from "@tabler/icons-react-native/IconChartHistogram";
import IconTable from "@tabler/icons-react-native/IconTable";
import { Heading, Text } from "@virtari-packages/native-text";
import { useMemo, useState, type ReactNode } from "react";
import { View } from "react-native";
import { ChartDelta, ChartValue } from "./ChartValue";
import { useChartStyles } from "./Charts.tokens";
import { ChartCardContext, type ActivePoint } from "./context";

export interface ChartCardProps extends Omit<SurfaceProps, "role" | "radius"> {
  title: ReactNode;
  description?: ReactNode;
  /** Headline number. While a point is active it shows that point's value instead. */
  value?: number;
  /** Text beside the headline at rest, such as "Last 12 months". */
  caption?: ReactNode;
  /** Relative change beside the headline: 0.12 is +12%. */
  change?: number | null;
  lowerIsBetter?: boolean;
  format?: ChartFormat;
  locale?: string;
  /** Picks the headline number for an active point. Defaults to the point's own value. */
  activeValue?: (point: ActivePoint) => number;
  /** Controls at the end of the header, such as a period switch. */
  actions?: ReactNode;
  footer?: ReactNode;
  /** Names for the table switch. Pass false to leave the switch out. */
  tableToggle?: false | { showTable: string; showChart: string };
}

const TABLE_TOGGLE = { showTable: "Show as table", showChart: "Show as chart" };

export function ChartCard({
  title, description, value, caption, change, lowerIsBetter, format, locale, activeValue, actions, footer,
  tableToggle = TABLE_TOGGLE, style, children, ...props
}: ChartCardProps) {
  const theme = useTheme();
  const radius = useCorner(theme.radius.card);
  const styles = useChartStyles();
  const [view, setView] = useState<"chart" | "table">("chart");
  const [active, setActive] = useState<ActivePoint | null>(null);
  const name = readableText(title);
  const context = useMemo(() => ({ title: name, view, setActive }), [name, view]);
  const shown = active ? (activeValue?.(active) ?? active.value) : value;

  return (
    <ChartCardContext.Provider value={context}>
      <Surface {...props} role="surface" radius={radius} style={[styles.card, style]}>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeading}>
            <Heading level={3} size="3">{title}</Heading>
            {description ? <Text style={styles.caption}>{description}</Text> : null}
          </View>
          <View style={styles.cardActions}>
            {actions}
            {tableToggle && (
              <Button
                variant="ghost" color="contrast" size="sm" iconOnly
                accessibilityLabel={view === "chart" ? tableToggle.showTable : tableToggle.showChart}
                onPress={() => {
                  setActive(null);
                  setView(view === "chart" ? "table" : "chart");
                }}
              >
                <Icon icon={view === "chart" ? IconTable : IconChartHistogram} />
              </Button>
            )}
          </View>
        </View>
        {value !== undefined && shown !== undefined && (
          <View style={styles.headline}>
            <ChartValue value={shown} format={format} locale={locale} style={styles.headlineValue} />
            {active ? <Text style={styles.caption}>{active.label}</Text> : (
              <>
                {change !== undefined && <ChartDelta change={change} lowerIsBetter={lowerIsBetter} locale={locale} />}
                {caption ? <Text style={styles.caption}>{caption}</Text> : null}
              </>
            )}
          </View>
        )}
        {children}
        {footer}
      </Surface>
    </ChartCardContext.Provider>
  );
}
