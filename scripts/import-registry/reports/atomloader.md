# AtomLoader import

Source: https://atomloader.roothq.tech (https://atomloader.roothq.tech/r/registry.json). Licence: MIT, Copyright (c) Himanshu Tamoli.

| | count |
| --- | --- |
| items in the source registry | 591 |
| imported | 591 |
| flagged for review | 0 |
| excluded | 0 |

## Categories

- Universel: 1
- Points: 20
- Grilles: 56
- Carrés et croix: 75
- Cercles et orbites: 136
- Polygones: 113
- Ondes et spirales: 70
- Flèches: 18
- Formes: 27
- Éclats: 40
- Abstraits: 35

## Notes

- Every loader has an opt-in `gradient` prop (dots in several colours) and a `bloom` prop. Both are off by default. The gradient helper is kept as the source wrote it. The bloom glow was removed from the stylesheet, so `bloom` now draws nothing.
- The registry serves the components without their stylesheet, which lives in the site's globals.css. The loader rules were taken from the repository (commit ab59c3f) and ship as `atom-loader.css` with every item, imported by the component.
- The repository has no LICENSE file. The MIT licence is stated in its README and in the site's metadata.

## Flagged for review

None.


## Excluded

None.

