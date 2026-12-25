# @virtari-packages/react-flag API snapshot

Version: 0.3.0. Export entry points (exact package.json map):

```json
{
  ".": {
    "import": {
      "types": "./dist/index.d.ts",
      "default": "./dist/index.js"
    },
    "require": {
      "types": "./dist/index.d.cts",
      "default": "./dist/index.cjs"
    }
  },
  "./dynamic": {
    "import": {
      "types": "./dist/dynamic.d.ts",
      "default": "./dist/dynamic.js"
    },
    "require": {
      "types": "./dist/dynamic.d.cts",
      "default": "./dist/dynamic.cjs"
    }
  },
  "./styles": {
    "style": "./dist/Flag.css",
    "default": "./dist/Flag.css"
  },
  "./tokens": {
    "style": "./dist/Flag.tokens.css",
    "default": "./dist/Flag.tokens.css"
  }
}
```

Use CSS entry points only if they appear in this map. Foundation CSS packages export their stylesheet at the package root. Primitive imports use subpaths.

## Public symbols

- `Flag` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/index.ts`.
- `FlagProps` (type) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/index.ts`.
- `FlagCoreProps` (type) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/index.ts`.
- `FlagSize` (type) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/index.ts`.
- `countryCodes` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/index.ts`.
- `hasFlag` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/index.ts`.
- `CountryCode` (type) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/index.ts`.
- `flagManifest` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/index.ts`.
- `FlagAd` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagAe` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagAf` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagAg` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagAi` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagAl` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagAm` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagAo` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagAq` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagAr` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagArab` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagAs` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagAsean` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagAt` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagAu` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagAw` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagAx` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagAz` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagBa` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagBb` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagBd` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagBe` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagBf` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagBg` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagBh` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagBi` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagBj` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagBl` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagBm` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagBn` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagBo` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagBq` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagBr` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagBs` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagBt` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagBv` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagBw` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagBy` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagBz` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagCa` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagCc` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagCd` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagCefta` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagCf` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagCg` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagCh` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagCi` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagCk` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagCl` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagCm` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagCn` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagCo` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagCp` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagCr` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagCu` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagCv` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagCw` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagCx` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagCy` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagCz` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagDe` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagDg` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagDj` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagDk` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagDm` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagDo` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagDz` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagEac` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagEc` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagEe` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagEg` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagEh` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagEr` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagEsCt` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagEsGa` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagEsPv` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagEs` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagEt` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagEu` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagFi` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagFj` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagFk` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagFm` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagFo` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagFr` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagGa` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagGbEng` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagGbNir` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagGbSct` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagGbWls` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagGb` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagGd` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagGe` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagGf` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagGg` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagGh` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagGi` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagGl` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagGm` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagGn` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagGp` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagGq` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagGr` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagGs` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagGt` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagGu` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagGw` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagGy` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagHk` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagHm` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagHn` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagHr` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagHt` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagHu` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagIc` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagId` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagIe` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagIl` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagIm` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagIn` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagIo` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagIq` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagIr` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagIs` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagIt` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagJe` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagJm` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagJo` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagJp` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagKe` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagKg` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagKh` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagKi` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagKm` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagKn` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagKp` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagKr` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagKw` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagKy` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagKz` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagLa` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagLb` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagLc` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagLi` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagLk` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagLr` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagLs` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagLt` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagLu` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagLv` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagLy` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagMa` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagMc` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagMd` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagMe` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagMf` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagMg` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagMh` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagMk` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagMl` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagMm` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagMn` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagMo` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagMp` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagMq` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagMr` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagMs` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagMt` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagMu` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagMv` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagMw` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagMx` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagMy` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagMz` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagNa` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagNc` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagNe` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagNf` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagNg` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagNi` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagNl` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagNo` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagNp` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagNr` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagNu` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagNz` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagOm` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagPa` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagPc` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagPe` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagPf` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagPg` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagPh` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagPk` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagPl` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagPm` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagPn` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagPr` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagPs` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagPt` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagPw` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagPy` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagQa` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagRe` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagRo` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagRs` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagRu` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagRw` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagSa` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagSb` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagSc` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagSd` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagSe` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagSg` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagShAc` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagShHl` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagShTa` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagSh` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagSi` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagSj` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagSk` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagSl` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagSm` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagSn` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagSo` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagSr` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagSs` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagSt` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagSv` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagSx` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagSy` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagSz` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagTc` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagTd` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagTf` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagTg` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagTh` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagTj` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagTk` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagTl` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagTm` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagTn` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagTo` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagTr` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagTt` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagTv` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagTw` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagTz` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagUa` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagUg` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagUm` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagUn` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagUs` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagUy` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagUz` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagVa` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagVc` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagVe` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagVg` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagVi` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagVn` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagVu` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagWf` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagWs` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagXk` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagXx` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagYe` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagYt` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagZa` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagZm` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `FlagZw` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/generated/index.ts`.
- `Flag` (export) from `@virtari-packages/react-flag/dynamic`; source: `packages/react-flag/src/dynamic.ts`.
- `FlagProps` (type) from `@virtari-packages/react-flag/dynamic`; source: `packages/react-flag/src/dynamic.ts`.
- `FlagCoreProps` (type) from `@virtari-packages/react-flag/dynamic`; source: `packages/react-flag/src/dynamic.ts`.
- `FlagSize` (type) from `@virtari-packages/react-flag/dynamic`; source: `packages/react-flag/src/dynamic.ts`.
- `countryCodes` (export) from `@virtari-packages/react-flag/dynamic`; source: `packages/react-flag/src/dynamic.ts`.
- `hasFlag` (export) from `@virtari-packages/react-flag/dynamic`; source: `packages/react-flag/src/dynamic.ts`.
- `CountryCode` (type) from `@virtari-packages/react-flag/dynamic`; source: `packages/react-flag/src/dynamic.ts`.
- `flagManifest` (export) from `@virtari-packages/react-flag/dynamic`; source: `packages/react-flag/src/dynamic.ts`.

## Source type declarations

Source: `packages/react-flag/src/defineFlag.tsx`

```tsx
export function defineFlag(code: string, viewBox: string, artwork: ReactNode): FC<FlagCoreProps>;
```

Source: `packages/react-flag/src/defineFlag.tsx`

```tsx
export function defineScopedFlag(code: string, viewBox: string, artwork: (uid: string) => ReactNode): FC<FlagCoreProps>;
```

Source: `packages/react-flag/src/Flag.tsx`

```tsx
export type FlagSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | number;
```

Source: `packages/react-flag/src/Flag.tsx`

```tsx
export interface FlagCoreProps extends Omit<SVGProps<SVGSVGElement>, "title"> {
  /** Size preset — shares ramp with Input/Button/etc. Pass a number for a raw inline-size. */
  size?: FlagSize;
  /** `true` → subtle 2px corner · `"full"` → circular · `false` → hard corners. Default `true`. */
  rounded?: boolean | "full";
  /** Renders an accessible `<title>` inside the SVG. Without it, the flag is aria-hidden. */
  title?: string;
}
```

Source: `packages/react-flag/src/Flag.tsx`

```tsx
export interface FlagProps extends FlagCoreProps {
  /** ISO 3166-1 alpha-2 code (plus supported sub-regions like `gb-eng`). */
  code: CountryCode;
  /** Optional fallback node while the flag chunk is loading. Defaults to an invisible placeholder of the same aspect ratio. */
  fallback?: React.ReactNode;
}
```

Source: `packages/react-flag/src/Flag.tsx`

```tsx
export function Flag({ code, fallback, style, ...rest }: FlagProps);
```

Source: `packages/react-flag/src/generated/codes.ts`

```tsx
export type CountryCode = (typeof countryCodes)[number];
```

Source: `packages/react-flag/src/generated/codes.ts`

```tsx
export function hasFlag(code: string): code is CountryCode;
```

## Source files

- `packages/react-flag/src/defineFlag.tsx`
- `packages/react-flag/src/dynamic.ts`
- `packages/react-flag/src/Flag.css`
- `packages/react-flag/src/Flag.tokens.css`
- `packages/react-flag/src/Flag.tsx`
- `packages/react-flag/src/generated/codes.ts`
- `packages/react-flag/src/generated/flags/FlagAd.tsx`
- `packages/react-flag/src/generated/flags/FlagAe.tsx`
- `packages/react-flag/src/generated/flags/FlagAf.tsx`
- `packages/react-flag/src/generated/flags/FlagAg.tsx`
- `packages/react-flag/src/generated/flags/FlagAi.tsx`
- `packages/react-flag/src/generated/flags/FlagAl.tsx`
- `packages/react-flag/src/generated/flags/FlagAm.tsx`
- `packages/react-flag/src/generated/flags/FlagAo.tsx`
- `packages/react-flag/src/generated/flags/FlagAq.tsx`
- `packages/react-flag/src/generated/flags/FlagAr.tsx`
- `packages/react-flag/src/generated/flags/FlagArab.tsx`
- `packages/react-flag/src/generated/flags/FlagAs.tsx`
- `packages/react-flag/src/generated/flags/FlagAsean.tsx`
- `packages/react-flag/src/generated/flags/FlagAt.tsx`
- `packages/react-flag/src/generated/flags/FlagAu.tsx`
- `packages/react-flag/src/generated/flags/FlagAw.tsx`
- `packages/react-flag/src/generated/flags/FlagAx.tsx`
- `packages/react-flag/src/generated/flags/FlagAz.tsx`
- `packages/react-flag/src/generated/flags/FlagBa.tsx`
- `packages/react-flag/src/generated/flags/FlagBb.tsx`
- `packages/react-flag/src/generated/flags/FlagBd.tsx`
- `packages/react-flag/src/generated/flags/FlagBe.tsx`
- `packages/react-flag/src/generated/flags/FlagBf.tsx`
- `packages/react-flag/src/generated/flags/FlagBg.tsx`
- `packages/react-flag/src/generated/flags/FlagBh.tsx`
- `packages/react-flag/src/generated/flags/FlagBi.tsx`
- `packages/react-flag/src/generated/flags/FlagBj.tsx`
- `packages/react-flag/src/generated/flags/FlagBl.tsx`
- `packages/react-flag/src/generated/flags/FlagBm.tsx`
- `packages/react-flag/src/generated/flags/FlagBn.tsx`
- `packages/react-flag/src/generated/flags/FlagBo.tsx`
- `packages/react-flag/src/generated/flags/FlagBq.tsx`
- `packages/react-flag/src/generated/flags/FlagBr.tsx`
- `packages/react-flag/src/generated/flags/FlagBs.tsx`
- `packages/react-flag/src/generated/flags/FlagBt.tsx`
- `packages/react-flag/src/generated/flags/FlagBv.tsx`
- `packages/react-flag/src/generated/flags/FlagBw.tsx`
- `packages/react-flag/src/generated/flags/FlagBy.tsx`
- `packages/react-flag/src/generated/flags/FlagBz.tsx`
- `packages/react-flag/src/generated/flags/FlagCa.tsx`
- `packages/react-flag/src/generated/flags/FlagCc.tsx`
- `packages/react-flag/src/generated/flags/FlagCd.tsx`
- `packages/react-flag/src/generated/flags/FlagCefta.tsx`
- `packages/react-flag/src/generated/flags/FlagCf.tsx`
- `packages/react-flag/src/generated/flags/FlagCg.tsx`
- `packages/react-flag/src/generated/flags/FlagCh.tsx`
- `packages/react-flag/src/generated/flags/FlagCi.tsx`
- `packages/react-flag/src/generated/flags/FlagCk.tsx`
- `packages/react-flag/src/generated/flags/FlagCl.tsx`
- `packages/react-flag/src/generated/flags/FlagCm.tsx`
- `packages/react-flag/src/generated/flags/FlagCn.tsx`
- `packages/react-flag/src/generated/flags/FlagCo.tsx`
- `packages/react-flag/src/generated/flags/FlagCp.tsx`
- `packages/react-flag/src/generated/flags/FlagCr.tsx`
- `packages/react-flag/src/generated/flags/FlagCu.tsx`
- `packages/react-flag/src/generated/flags/FlagCv.tsx`
- `packages/react-flag/src/generated/flags/FlagCw.tsx`
- `packages/react-flag/src/generated/flags/FlagCx.tsx`
- `packages/react-flag/src/generated/flags/FlagCy.tsx`
- `packages/react-flag/src/generated/flags/FlagCz.tsx`
- `packages/react-flag/src/generated/flags/FlagDe.tsx`
- `packages/react-flag/src/generated/flags/FlagDg.tsx`
- `packages/react-flag/src/generated/flags/FlagDj.tsx`
- `packages/react-flag/src/generated/flags/FlagDk.tsx`
- `packages/react-flag/src/generated/flags/FlagDm.tsx`
- `packages/react-flag/src/generated/flags/FlagDo.tsx`
- `packages/react-flag/src/generated/flags/FlagDz.tsx`
- `packages/react-flag/src/generated/flags/FlagEac.tsx`
- `packages/react-flag/src/generated/flags/FlagEc.tsx`
- `packages/react-flag/src/generated/flags/FlagEe.tsx`
- `packages/react-flag/src/generated/flags/FlagEg.tsx`
- `packages/react-flag/src/generated/flags/FlagEh.tsx`
- `packages/react-flag/src/generated/flags/FlagEr.tsx`
- `packages/react-flag/src/generated/flags/FlagEs.tsx`
- `packages/react-flag/src/generated/flags/FlagEsCt.tsx`
- `packages/react-flag/src/generated/flags/FlagEsGa.tsx`
- `packages/react-flag/src/generated/flags/FlagEsPv.tsx`
- `packages/react-flag/src/generated/flags/FlagEt.tsx`
- `packages/react-flag/src/generated/flags/FlagEu.tsx`
- `packages/react-flag/src/generated/flags/FlagFi.tsx`
- `packages/react-flag/src/generated/flags/FlagFj.tsx`
- `packages/react-flag/src/generated/flags/FlagFk.tsx`
- `packages/react-flag/src/generated/flags/FlagFm.tsx`
- `packages/react-flag/src/generated/flags/FlagFo.tsx`
- `packages/react-flag/src/generated/flags/FlagFr.tsx`
- `packages/react-flag/src/generated/flags/FlagGa.tsx`
- `packages/react-flag/src/generated/flags/FlagGb.tsx`
- `packages/react-flag/src/generated/flags/FlagGbEng.tsx`
- `packages/react-flag/src/generated/flags/FlagGbNir.tsx`
- `packages/react-flag/src/generated/flags/FlagGbSct.tsx`
- `packages/react-flag/src/generated/flags/FlagGbWls.tsx`
- `packages/react-flag/src/generated/flags/FlagGd.tsx`
- `packages/react-flag/src/generated/flags/FlagGe.tsx`
- `packages/react-flag/src/generated/flags/FlagGf.tsx`
- `packages/react-flag/src/generated/flags/FlagGg.tsx`
- `packages/react-flag/src/generated/flags/FlagGh.tsx`
- `packages/react-flag/src/generated/flags/FlagGi.tsx`
- `packages/react-flag/src/generated/flags/FlagGl.tsx`
- `packages/react-flag/src/generated/flags/FlagGm.tsx`
- `packages/react-flag/src/generated/flags/FlagGn.tsx`
- `packages/react-flag/src/generated/flags/FlagGp.tsx`
- `packages/react-flag/src/generated/flags/FlagGq.tsx`
- `packages/react-flag/src/generated/flags/FlagGr.tsx`
- `packages/react-flag/src/generated/flags/FlagGs.tsx`
- `packages/react-flag/src/generated/flags/FlagGt.tsx`
- `packages/react-flag/src/generated/flags/FlagGu.tsx`
- `packages/react-flag/src/generated/flags/FlagGw.tsx`
- `packages/react-flag/src/generated/flags/FlagGy.tsx`
- `packages/react-flag/src/generated/flags/FlagHk.tsx`
- `packages/react-flag/src/generated/flags/FlagHm.tsx`
- `packages/react-flag/src/generated/flags/FlagHn.tsx`
- `packages/react-flag/src/generated/flags/FlagHr.tsx`
- `packages/react-flag/src/generated/flags/FlagHt.tsx`
- `packages/react-flag/src/generated/flags/FlagHu.tsx`
- `packages/react-flag/src/generated/flags/FlagIc.tsx`
- `packages/react-flag/src/generated/flags/FlagId.tsx`
- `packages/react-flag/src/generated/flags/FlagIe.tsx`
- `packages/react-flag/src/generated/flags/FlagIl.tsx`
- `packages/react-flag/src/generated/flags/FlagIm.tsx`
- `packages/react-flag/src/generated/flags/FlagIn.tsx`
- `packages/react-flag/src/generated/flags/FlagIo.tsx`
- `packages/react-flag/src/generated/flags/FlagIq.tsx`
- `packages/react-flag/src/generated/flags/FlagIr.tsx`
- `packages/react-flag/src/generated/flags/FlagIs.tsx`
- `packages/react-flag/src/generated/flags/FlagIt.tsx`
- `packages/react-flag/src/generated/flags/FlagJe.tsx`
- `packages/react-flag/src/generated/flags/FlagJm.tsx`
- `packages/react-flag/src/generated/flags/FlagJo.tsx`
- `packages/react-flag/src/generated/flags/FlagJp.tsx`
- `packages/react-flag/src/generated/flags/FlagKe.tsx`
- `packages/react-flag/src/generated/flags/FlagKg.tsx`
- `packages/react-flag/src/generated/flags/FlagKh.tsx`
- `packages/react-flag/src/generated/flags/FlagKi.tsx`
- `packages/react-flag/src/generated/flags/FlagKm.tsx`
- `packages/react-flag/src/generated/flags/FlagKn.tsx`
- `packages/react-flag/src/generated/flags/FlagKp.tsx`
- `packages/react-flag/src/generated/flags/FlagKr.tsx`
- `packages/react-flag/src/generated/flags/FlagKw.tsx`
- `packages/react-flag/src/generated/flags/FlagKy.tsx`
- `packages/react-flag/src/generated/flags/FlagKz.tsx`
- `packages/react-flag/src/generated/flags/FlagLa.tsx`
- `packages/react-flag/src/generated/flags/FlagLb.tsx`
- `packages/react-flag/src/generated/flags/FlagLc.tsx`
- `packages/react-flag/src/generated/flags/FlagLi.tsx`
- `packages/react-flag/src/generated/flags/FlagLk.tsx`
- `packages/react-flag/src/generated/flags/FlagLr.tsx`
- `packages/react-flag/src/generated/flags/FlagLs.tsx`
- `packages/react-flag/src/generated/flags/FlagLt.tsx`
- `packages/react-flag/src/generated/flags/FlagLu.tsx`
- `packages/react-flag/src/generated/flags/FlagLv.tsx`
- `packages/react-flag/src/generated/flags/FlagLy.tsx`
- `packages/react-flag/src/generated/flags/FlagMa.tsx`
- `packages/react-flag/src/generated/flags/FlagMc.tsx`
- `packages/react-flag/src/generated/flags/FlagMd.tsx`
- `packages/react-flag/src/generated/flags/FlagMe.tsx`
- `packages/react-flag/src/generated/flags/FlagMf.tsx`
- `packages/react-flag/src/generated/flags/FlagMg.tsx`
- `packages/react-flag/src/generated/flags/FlagMh.tsx`
- `packages/react-flag/src/generated/flags/FlagMk.tsx`
- `packages/react-flag/src/generated/flags/FlagMl.tsx`
- `packages/react-flag/src/generated/flags/FlagMm.tsx`
- `packages/react-flag/src/generated/flags/FlagMn.tsx`
- `packages/react-flag/src/generated/flags/FlagMo.tsx`
- `packages/react-flag/src/generated/flags/FlagMp.tsx`
- `packages/react-flag/src/generated/flags/FlagMq.tsx`
- `packages/react-flag/src/generated/flags/FlagMr.tsx`
- `packages/react-flag/src/generated/flags/FlagMs.tsx`
- `packages/react-flag/src/generated/flags/FlagMt.tsx`
- `packages/react-flag/src/generated/flags/FlagMu.tsx`
- `packages/react-flag/src/generated/flags/FlagMv.tsx`
- `packages/react-flag/src/generated/flags/FlagMw.tsx`
- `packages/react-flag/src/generated/flags/FlagMx.tsx`
- `packages/react-flag/src/generated/flags/FlagMy.tsx`
- `packages/react-flag/src/generated/flags/FlagMz.tsx`
- `packages/react-flag/src/generated/flags/FlagNa.tsx`
- `packages/react-flag/src/generated/flags/FlagNc.tsx`
- `packages/react-flag/src/generated/flags/FlagNe.tsx`
- `packages/react-flag/src/generated/flags/FlagNf.tsx`
- `packages/react-flag/src/generated/flags/FlagNg.tsx`
- `packages/react-flag/src/generated/flags/FlagNi.tsx`
- `packages/react-flag/src/generated/flags/FlagNl.tsx`
- `packages/react-flag/src/generated/flags/FlagNo.tsx`
- `packages/react-flag/src/generated/flags/FlagNp.tsx`
- `packages/react-flag/src/generated/flags/FlagNr.tsx`
- `packages/react-flag/src/generated/flags/FlagNu.tsx`
- `packages/react-flag/src/generated/flags/FlagNz.tsx`
- `packages/react-flag/src/generated/flags/FlagOm.tsx`
- `packages/react-flag/src/generated/flags/FlagPa.tsx`
- `packages/react-flag/src/generated/flags/FlagPc.tsx`
- `packages/react-flag/src/generated/flags/FlagPe.tsx`
- `packages/react-flag/src/generated/flags/FlagPf.tsx`
- `packages/react-flag/src/generated/flags/FlagPg.tsx`
- `packages/react-flag/src/generated/flags/FlagPh.tsx`
- `packages/react-flag/src/generated/flags/FlagPk.tsx`
- `packages/react-flag/src/generated/flags/FlagPl.tsx`
- `packages/react-flag/src/generated/flags/FlagPm.tsx`
- `packages/react-flag/src/generated/flags/FlagPn.tsx`
- `packages/react-flag/src/generated/flags/FlagPr.tsx`
- `packages/react-flag/src/generated/flags/FlagPs.tsx`
- `packages/react-flag/src/generated/flags/FlagPt.tsx`
- `packages/react-flag/src/generated/flags/FlagPw.tsx`
- `packages/react-flag/src/generated/flags/FlagPy.tsx`
- `packages/react-flag/src/generated/flags/FlagQa.tsx`
- `packages/react-flag/src/generated/flags/FlagRe.tsx`
- `packages/react-flag/src/generated/flags/FlagRo.tsx`
- `packages/react-flag/src/generated/flags/FlagRs.tsx`
- `packages/react-flag/src/generated/flags/FlagRu.tsx`
- `packages/react-flag/src/generated/flags/FlagRw.tsx`
- `packages/react-flag/src/generated/flags/FlagSa.tsx`
- `packages/react-flag/src/generated/flags/FlagSb.tsx`
- `packages/react-flag/src/generated/flags/FlagSc.tsx`
- `packages/react-flag/src/generated/flags/FlagSd.tsx`
- `packages/react-flag/src/generated/flags/FlagSe.tsx`
- `packages/react-flag/src/generated/flags/FlagSg.tsx`
- `packages/react-flag/src/generated/flags/FlagSh.tsx`
- `packages/react-flag/src/generated/flags/FlagShAc.tsx`
- `packages/react-flag/src/generated/flags/FlagShHl.tsx`
- `packages/react-flag/src/generated/flags/FlagShTa.tsx`
- `packages/react-flag/src/generated/flags/FlagSi.tsx`
- `packages/react-flag/src/generated/flags/FlagSj.tsx`
- `packages/react-flag/src/generated/flags/FlagSk.tsx`
- `packages/react-flag/src/generated/flags/FlagSl.tsx`
- `packages/react-flag/src/generated/flags/FlagSm.tsx`
- `packages/react-flag/src/generated/flags/FlagSn.tsx`
- `packages/react-flag/src/generated/flags/FlagSo.tsx`
- `packages/react-flag/src/generated/flags/FlagSr.tsx`
- `packages/react-flag/src/generated/flags/FlagSs.tsx`
- `packages/react-flag/src/generated/flags/FlagSt.tsx`
- `packages/react-flag/src/generated/flags/FlagSv.tsx`
- `packages/react-flag/src/generated/flags/FlagSx.tsx`
- `packages/react-flag/src/generated/flags/FlagSy.tsx`
- `packages/react-flag/src/generated/flags/FlagSz.tsx`
- `packages/react-flag/src/generated/flags/FlagTc.tsx`
- `packages/react-flag/src/generated/flags/FlagTd.tsx`
- `packages/react-flag/src/generated/flags/FlagTf.tsx`
- `packages/react-flag/src/generated/flags/FlagTg.tsx`
- `packages/react-flag/src/generated/flags/FlagTh.tsx`
- `packages/react-flag/src/generated/flags/FlagTj.tsx`
- `packages/react-flag/src/generated/flags/FlagTk.tsx`
- `packages/react-flag/src/generated/flags/FlagTl.tsx`
- `packages/react-flag/src/generated/flags/FlagTm.tsx`
- `packages/react-flag/src/generated/flags/FlagTn.tsx`
- `packages/react-flag/src/generated/flags/FlagTo.tsx`
- `packages/react-flag/src/generated/flags/FlagTr.tsx`
- `packages/react-flag/src/generated/flags/FlagTt.tsx`
- `packages/react-flag/src/generated/flags/FlagTv.tsx`
- `packages/react-flag/src/generated/flags/FlagTw.tsx`
- `packages/react-flag/src/generated/flags/FlagTz.tsx`
- `packages/react-flag/src/generated/flags/FlagUa.tsx`
- `packages/react-flag/src/generated/flags/FlagUg.tsx`
- `packages/react-flag/src/generated/flags/FlagUm.tsx`
- `packages/react-flag/src/generated/flags/FlagUn.tsx`
- `packages/react-flag/src/generated/flags/FlagUs.tsx`
- `packages/react-flag/src/generated/flags/FlagUy.tsx`
- `packages/react-flag/src/generated/flags/FlagUz.tsx`
- `packages/react-flag/src/generated/flags/FlagVa.tsx`
- `packages/react-flag/src/generated/flags/FlagVc.tsx`
- `packages/react-flag/src/generated/flags/FlagVe.tsx`
- `packages/react-flag/src/generated/flags/FlagVg.tsx`
- `packages/react-flag/src/generated/flags/FlagVi.tsx`
- `packages/react-flag/src/generated/flags/FlagVn.tsx`
- `packages/react-flag/src/generated/flags/FlagVu.tsx`
- `packages/react-flag/src/generated/flags/FlagWf.tsx`
- `packages/react-flag/src/generated/flags/FlagWs.tsx`
- `packages/react-flag/src/generated/flags/FlagXk.tsx`
- `packages/react-flag/src/generated/flags/FlagXx.tsx`
- `packages/react-flag/src/generated/flags/FlagYe.tsx`
- `packages/react-flag/src/generated/flags/FlagYt.tsx`
- `packages/react-flag/src/generated/flags/FlagZa.tsx`
- `packages/react-flag/src/generated/flags/FlagZm.tsx`
- `packages/react-flag/src/generated/flags/FlagZw.tsx`
- `packages/react-flag/src/generated/index.ts`
- `packages/react-flag/src/generated/manifest.ts`
- `packages/react-flag/src/index.ts`
- `packages/react-flag/package.json`
