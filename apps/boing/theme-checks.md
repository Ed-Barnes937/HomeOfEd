# boing theme checks

Written by `src/themeChecks.iwft.tsx` on every run; do not edit by hand. The method and the
calibration are in ADR 0140; the mark is in `src/themes/passMarks.ts`.

Pass mark: 18 (CIEDE2000, strongest difference over a 2 x 2 CSS px patch, at the Air's
size). The weakest thing decides each figure. Colour-blind figures are the two sides only,
simulated with Machado et al. (2009) at full severity, and do not block, except
orange and teal in every theme.

## toy box

Calibration: red and pink 16.3 (must fail), orange and teal 39.0 (must pass).

| pair | sides | marble values | parts on backdrop | protan | deutan | tritan | lowest fill contrast |
| --- | --- | --- | --- | --- | --- | --- | --- |
| orange and green | 33.7 (marble 8) | 23.6 (orange marble 4 and marble 8) | 70.7 (orange spinner) | **4.7** | **0.0** | 45.8 | orange 2.05:1 (core), green 2.10:1 (core) |
| orange and teal | 39.0 (marble 8) | 20.7 (teal marble 4 and marble 8) | 70.7 (orange spinner) | 19.6 | 29.0 | 52.7 | orange 2.05:1 (core), teal 2.43:1 (core) |
| orange and blue | 39.4 (marble 8) | 23.6 (orange marble 4 and marble 8) | 70.7 (orange spinner) | 40.9 | 44.4 | 52.6 | orange 2.05:1 (core), blue 3.31:1 (core) |
| orange and purple | 43.5 (marble 8) | 23.6 (orange marble 4 and marble 8) | 70.7 (orange spinner) | 45.2 | 46.2 | 20.3 | orange 2.05:1 (core), purple 3.80:1 (core) |
| orange and pink | 37.2 (marble 8) | 23.6 (orange marble 4 and marble 8) | 70.7 (orange spinner) | 36.5 | 29.5 | **10.4** | orange 2.05:1 (core), pink 3.10:1 (core) |
| yellow and teal | 36.2 (marble 8) | 20.7 (teal marble 4 and marble 8) | 70.7 (yellow spinner) | 24.3 | 33.4 | 47.9 | yellow 1.61:1 (core), teal 2.43:1 (core) |
| yellow and blue | 47.3 (marble 8) | 24.3 (yellow marble 4 and marble 8) | 70.7 (yellow spinner) | 47.7 | 49.8 | 40.9 | yellow 1.61:1 (core), blue 3.31:1 (core) |
| yellow and purple | 56.1 (marble 8) | 24.3 (yellow marble 4 and marble 8) | 70.7 (yellow spinner) | 52.6 | 51.8 | 20.6 | yellow 1.61:1 (core), purple 3.80:1 (core) |
| yellow and pink | 51.4 (marble 8) | 24.3 (yellow marble 4 and marble 8) | 70.7 (yellow spinner) | 43.4 | 34.4 | **14.9** | yellow 1.61:1 (core), pink 3.10:1 (core) |
| yellow and red | 36.8 (marble 8) | 24.3 (yellow marble 4 and marble 8) | 70.7 (yellow spinner) | 22.7 | **15.2** | **16.0** | yellow 1.61:1 (core), red 3.66:1 (core) |
| green and blue | 45.6 (marble 8) | 24.2 (green marble 4 and marble 8) | 70.7 (green spinner) | 44.7 | 42.9 | **10.9** | green 2.10:1 (core), blue 3.31:1 (core) |
| green and purple | 49.2 (marble 8) | 24.2 (green marble 4 and marble 8) | 70.7 (green spinner) | 49.6 | 44.7 | 33.1 | green 2.10:1 (core), purple 3.80:1 (core) |
| green and pink | 68.2 (marble 8) | 24.2 (green marble 4 and marble 8) | 70.7 (green spinner) | 40.8 | 27.4 | 54.8 | green 2.10:1 (core), pink 3.10:1 (core) |
| green and red | 58.1 (marble 8) | 24.2 (green marble 4 and marble 8) | 70.7 (green spinner) | 21.1 | **6.6** | 55.8 | green 2.10:1 (core), red 3.66:1 (core) |
| teal and purple | 38.0 (shot 1) | 20.7 (teal marble 4 and marble 8) | 70.7 (teal spinner) | 26.2 | 18.5 | 33.5 | teal 2.43:1 (core), purple 3.80:1 (core) |
| teal and pink | 48.8 (marble 1) | 20.7 (teal marble 4 and marble 8) | 70.7 (teal spinner) | 20.9 | **0.0** | 61.5 | teal 2.43:1 (core), pink 3.10:1 (core) |
| teal and red | 56.8 (shot 1) | 20.7 (teal marble 4 and marble 8) | 70.7 (teal spinner) | 19.5 | 24.7 | 62.9 | teal 2.43:1 (core), red 3.66:1 (core) |
| blue and pink | 33.8 (marble 8) | 24.6 (blue marble 4 and marble 8) | 70.7 (blue spinner) | **8.3** | **13.4** | 55.6 | blue 3.31:1 (core), pink 3.10:1 (core) |
| blue and red | 37.3 (marble 8) | 24.6 (blue marble 4 and marble 8) | 70.7 (blue spinner) | 29.5 | 37.4 | 58.6 | blue 3.31:1 (core), red 3.66:1 (core) |
| purple and red | 28.2 (marble 8) | 27.1 (purple marble 4 and marble 8) | 70.7 (purple spinner) | 31.4 | 38.5 | 22.9 | purple 3.80:1 (core), red 3.66:1 (core) |

Colour-blind risks (two sides under the mark):

- protan: orange and green, blue and pink
- deutan: orange and green, yellow and red, green and red, teal and pink, blue and pink
- tritan: orange and pink, yellow and pink, yellow and red, green and blue
- known risks: orange and green (protan 4.7, deutan 0.0); green and red (protan 21.1, deutan 6.6)

## pixels

Calibration: red and pink 15.8 (must fail), orange and teal 47.6 (must pass).

| pair | sides | marble values | parts on backdrop | protan | deutan | tritan | lowest fill contrast |
| --- | --- | --- | --- | --- | --- | --- | --- |
| orange and green | 48.7 (dropper) | 34.9 (orange marble 1 and marble 2) | 76.9 (orange dropper) | **5.5** | **7.6** | 60.0 | orange 2.62:1 (dropper), green 2.59:1 (dropper) |
| orange and teal | 47.6 (dropper) | 34.8 (teal marble 1 and marble 2) | 70.2 (teal dropper) | 25.1 | 35.0 | 59.3 | orange 2.62:1 (dropper), teal 2.35:1 (dropper) |
| orange and blue | 52.9 (dropper) | 34.9 (orange marble 1 and marble 2) | 59.8 (blue dropper) | 57.4 | 62.4 | 64.9 | orange 2.62:1 (dropper), blue 1.94:1 (dropper) |
| orange and purple | 55.2 (dropper) | 34.9 (orange marble 1 and marble 2) | 56.0 (purple dropper) | 60.1 | 61.8 | 29.9 | orange 2.62:1 (dropper), purple 1.77:1 (dropper) |
| orange and pink | 39.6 (collector) | 34.9 (orange marble 1 and marble 2) | 58.9 (pink dropper) | 38.4 | 21.9 | **12.8** | orange 2.62:1 (dropper), pink 1.87:1 (dropper) |
| yellow and teal | 42.8 (collector) | 32.6 (yellow marble 1 and marble 2) | 70.2 (teal dropper) | 27.4 | 38.1 | 52.8 | yellow 3.15:1 (dropper), teal 2.35:1 (dropper) |
| yellow and blue | 60.1 (dropper) | 32.6 (yellow marble 1 and marble 2) | 59.8 (blue dropper) | 60.5 | 65.8 | 59.7 | yellow 3.15:1 (dropper), blue 1.94:1 (dropper) |
| yellow and purple | 67.4 (dropper) | 32.6 (yellow marble 1 and marble 2) | 56.0 (purple dropper) | 64.0 | 65.2 | 31.0 | yellow 3.15:1 (dropper), purple 1.77:1 (dropper) |
| yellow and pink | 54.1 (dropper) | 32.6 (yellow marble 1 and marble 2) | 58.9 (pink dropper) | 43.6 | 26.5 | 21.2 | yellow 3.15:1 (dropper), pink 1.87:1 (dropper) |
| yellow and red | 43.3 (block) | 32.6 (yellow marble 1 and marble 2) | 58.5 (red dropper) | 32.5 | 19.8 | 22.7 | yellow 3.15:1 (dropper), red 1.75:1 (dropper) |
| green and blue | 57.6 (dropper) | 35.4 (green marble 1 and marble 2) | 59.8 (blue dropper) | 57.2 | 55.8 | **15.5** | green 2.59:1 (dropper), blue 1.94:1 (dropper) |
| green and purple | 57.5 (dropper) | 35.4 (green marble 1 and marble 2) | 56.0 (purple dropper) | 60.5 | 55.3 | 35.7 | green 2.59:1 (dropper), purple 1.77:1 (dropper) |
| green and pink | 79.3 (dropper) | 35.4 (green marble 1 and marble 2) | 58.9 (pink dropper) | 40.3 | **15.1** | 68.5 | green 2.59:1 (dropper), pink 1.87:1 (dropper) |
| green and red | 72.8 (dropper) | 35.4 (green marble 1 and marble 2) | 58.5 (red dropper) | 28.8 | **8.6** | 67.5 | green 2.59:1 (dropper), red 1.75:1 (dropper) |
| teal and purple | 42.3 (dropper) | 34.8 (teal marble 1 and marble 2) | 56.0 (purple dropper) | 31.4 | 22.1 | 35.5 | teal 2.35:1 (dropper), purple 1.77:1 (dropper) |
| teal and pink | 66.6 (dropper) | 34.8 (teal marble 1 and marble 2) | 58.9 (pink dropper) | 20.9 | **17.3** | 67.0 | teal 2.35:1 (dropper), pink 1.87:1 (dropper) |
| teal and red | 62.0 (dropper) | 34.8 (teal marble 1 and marble 2) | 58.5 (red dropper) | 27.6 | 30.1 | 66.0 | teal 2.35:1 (dropper), red 1.75:1 (dropper) |
| blue and pink | 40.5 (dropper) | 41.7 (blue marble 1 and marble 2) | 58.9 (pink dropper) | 21.7 | 39.5 | 70.4 | blue 1.94:1 (dropper), pink 1.87:1 (dropper) |
| blue and red | 45.5 (dropper) | 41.7 (blue marble 1 and marble 2) | 58.5 (red dropper) | 47.1 | 54.7 | 72.1 | blue 1.94:1 (dropper), red 1.75:1 (dropper) |
| purple and red | 37.5 (dropper) | 45.5 (red marble 1 and marble 2) | 56.0 (purple dropper) | 46.7 | 53.9 | 31.8 | purple 1.77:1 (dropper), red 1.75:1 (dropper) |

Colour-blind risks (two sides under the mark):

- protan: orange and green
- deutan: orange and green, green and pink, green and red, teal and pink
- tritan: orange and pink, green and blue
- known risks: orange and green (protan 5.5, deutan 7.6); green and red (protan 28.8, deutan 8.6)
