---
"@virtari-packages/react-file-upload": minor
"@virtari-packages/react-number-input": minor
"@virtari-packages/react-pagination": minor
"@virtari-packages/react-phone-input": minor
"@virtari-packages/react-stepper": minor
"@virtari-packages/react-language-picker": patch
---

Add optional label props for text that was fixed in English, each with the old text as its default: `browseLabel`, `emptyLabel` and `filesLabel` on FileUploadInput, `incrementLabel` and `decrementLabel` on NumberInput, `pageLabel` on PaginationPages, `countryAnnouncement` on PhoneInput, and `completeLabel` and `errorLabel` on Stepper.

Stepper now tells screen readers that a step is complete or failed. PhoneInput announces a country change in its `locale`. The LanguagePicker drawer title and buttons follow `uiLocale`.
