---
"@virtari-packages/utils": minor
"@virtari-packages/react-pagination": patch
"@virtari-packages/react-alert": patch
"@virtari-packages/react-tag-input": patch
---

The highlight of Pagination, the opening of Alert and the tags of TagInput move again in a production build. A minifier writes `350ms` as `.35s`, which was read as a third of a millisecond. `readDuration` in utils reads both.
