---
"@virtari-packages/react-charts": patch
---

The focusable plot of HeatmapChart, DonutChart and StatusChart takes the name of its chart. The number in the middle of DonutChart, RingChart and GaugeChart and the values of FunnelChart no longer overflow: a long number in the default format is written compact (123.5B), other formats shrink to the room, and screen readers and the table keep the full value. `ChartValue` gains a `tight` prop for the same behavior.
