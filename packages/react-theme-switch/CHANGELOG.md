# @virtari-packages/react-theme-switch

## 0.2.0

### Minor Changes

- a6265dc: ThemeSwitch has a ninth look, `liquid`: a plain track that says which theme is on, with a plain thumb that holds the sun or the moon. Touched, clicked or dragged, the thumb opens into clear glass that bends the track, stretches on its way across and closes again. A drag takes the track, the icon and the words with it, and the switch turns when the thumb is let go. It is a drawing, so it needs no glass effect and looks the same in every browser. `words` translates the two words. A change made while a page effect is on waits for its end, so two effects never run at once. Every look is now exactly as high as a Button of the same size (tracks were a tenth lower), and there are two more sizes, `xs` and `xl`.
- 3f3e585: Add `react-wave`: a wave of color that carries a new theme (`themeWave`), a box whose content changes or a confirmation (`playWave`), and bends what it passes. The shaders `surge` and `burst` draw it, and `createShaderLayer` draws a shader outside React.

  `ThemeSwitch` now turns first and the page follows 240 ms later, with every effect. `effect` also takes a player from another package, and `startThemeTransition` takes `lead` for controls of your own.

- 1fa61b9: Add `react-theme-switch`: eight animated light and dark switches, page transitions that bring the new theme in behind a wave, dripping paint, a ripple, a circle, blinds or water that bends the page, `useTheme` and `themeScript`.

### Patch Changes

- Updated dependencies [c2f01f0]
- Updated dependencies [769e03c]
- Updated dependencies [bf38bfa]
- Updated dependencies [35df268]
- Updated dependencies [74ba436]
- Updated dependencies [f2badbc]
- Updated dependencies [aa2600f]
- Updated dependencies [8889fc6]
- Updated dependencies [e6aa726]
- Updated dependencies [1c6c565]
- Updated dependencies [800f0f5]
- Updated dependencies [4b183c4]
- Updated dependencies [8b9ba15]
  - @virtari-packages/utils@0.5.0
