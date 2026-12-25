---
"@virtari-packages/react-nav": patch
"@virtari-packages/react-data-table": patch
"@virtari-packages/react-pagination": patch
"@virtari-packages/react-toast": patch
---

Text in the accent color uses `--vds-color-primary-text` instead of the solid fill color, which measured 3.9:1 in dark. This covers the current link in Nav, link cells in DataTable, the current page in Pagination and Toast.
