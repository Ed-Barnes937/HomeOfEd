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

## cardboard and paper

Calibration: red and pink 16.8 (must fail), orange and teal 37.9 (must pass).

| pair | sides | marble values | parts on backdrop | protan | deutan | tritan | lowest fill contrast |
| --- | --- | --- | --- | --- | --- | --- | --- |
| orange and green | 36.5 (marble 1) | 30.0 (orange marble 2 and marble 8) | 56.5 (orange spinner) | **4.2** | **7.1** | 46.6 | orange 4.07:1 (collector), green 3.94:1 (collector) |
| orange and teal | 37.9 (marble 1) | 30.0 (orange marble 2 and marble 8) | 55.8 (teal spinner) | 22.0 | 30.5 | 50.8 | orange 4.07:1 (collector), teal 3.43:1 (collector) |
| orange and blue | 42.6 (marble 1) | 30.0 (orange marble 2 and marble 8) | 45.6 (blue spinner) | 44.6 | 48.8 | 56.3 | orange 4.07:1 (collector), blue 2.51:1 (collector) |
| orange and purple | 43.8 (marble 1) | 30.0 (orange marble 2 and marble 8) | 42.0 (purple spinner) | 46.6 | 47.9 | 22.7 | orange 4.07:1 (collector), purple 2.20:1 (collector) |
| orange and pink | 37.6 (marble 1) | 30.0 (orange marble 2 and marble 8) | 44.9 (pink spinner) | 38.9 | 31.3 | **9.9** | orange 4.07:1 (collector), pink 2.73:1 (doubler) |
| yellow and teal | 36.1 (marble 1) | 27.7 (yellow marble 2 and marble 8) | 55.8 (teal spinner) | 26.5 | 34.6 | 46.3 | yellow 5.10:1 (doubler), teal 3.43:1 (collector) |
| yellow and blue | 49.6 (marble 1) | 27.7 (yellow marble 2 and marble 8) | 45.6 (blue spinner) | 50.9 | 53.5 | 43.9 | yellow 5.10:1 (doubler), blue 2.51:1 (collector) |
| yellow and purple | 55.6 (marble 1) | 27.7 (yellow marble 2 and marble 8) | 42.0 (purple spinner) | 53.5 | 52.6 | 23.1 | yellow 5.10:1 (doubler), purple 2.20:1 (collector) |
| yellow and pink | 51.3 (marble 1) | 27.7 (yellow marble 2 and marble 8) | 44.9 (pink spinner) | 45.6 | 35.5 | **15.3** | yellow 5.10:1 (doubler), pink 2.73:1 (doubler) |
| yellow and red | 38.9 (marble 1) | 27.7 (yellow marble 2 and marble 8) | 41.9 (red spinner) | 28.3 | 18.8 | 19.3 | yellow 5.10:1 (doubler), red 2.29:1 (collector) |
| green and blue | 44.7 (marble 1) | 31.0 (green marble 2 and marble 8) | 45.6 (blue spinner) | 43.7 | 42.1 | **11.6** | green 3.94:1 (collector), blue 2.51:1 (collector) |
| green and purple | 51.2 (marble 1) | 31.0 (green marble 2 and marble 8) | 42.0 (purple spinner) | 46.1 | 41.2 | 33.4 | green 3.94:1 (collector), purple 2.20:1 (collector) |
| green and pink | 63.7 (marble 1) | 31.0 (green marble 2 and marble 8) | 44.9 (pink spinner) | 38.8 | 25.5 | 51.2 | green 3.94:1 (collector), pink 2.73:1 (doubler) |
| green and red | 56.8 (marble 1) | 31.0 (green marble 2 and marble 8) | 41.9 (red spinner) | 22.6 | **7.7** | 54.0 | green 3.94:1 (collector), red 2.29:1 (collector) |
| teal and purple | 33.3 (marble 1) | 32.3 (teal marble 2 and marble 8) | 42.0 (purple spinner) | 22.0 | **15.3** | 39.3 | teal 3.41:1 (doubler), purple 2.20:1 (collector) |
| teal and pink | 42.6 (marble 1) | 32.3 (teal marble 2 and marble 8) | 44.9 (pink spinner) | **17.1** | **0.0** | 59.6 | teal 3.41:1 (doubler), pink 2.73:1 (doubler) |
| teal and red | 49.4 (marble 1) | 32.3 (teal marble 2 and marble 8) | 41.9 (red spinner) | 18.8 | 23.3 | 58.4 | teal 3.41:1 (doubler), red 2.29:1 (collector) |
| blue and pink | 31.2 (marble 1) | 39.2 (blue marble 1 and marble 4) | 44.9 (pink spinner) | **8.4** | **15.4** | 56.5 | blue 2.51:1 (collector), pink 2.73:1 (doubler) |
| blue and red | 36.9 (marble 1) | 39.2 (blue marble 1 and marble 4) | 41.9 (red spinner) | 31.2 | 39.5 | 61.4 | blue 2.51:1 (collector), red 2.29:1 (collector) |
| purple and red | 27.9 (marble 1) | 41.6 (purple marble 1 and marble 4) | 41.9 (red spinner) | 31.2 | 38.5 | 24.1 | purple 2.20:1 (collector), red 2.29:1 (collector) |

Colour-blind risks (two sides under the mark):

- protan: orange and green, teal and pink, blue and pink
- deutan: orange and green, green and red, teal and purple, teal and pink, blue and pink
- tritan: orange and pink, yellow and pink, green and blue
- known risks: orange and green (protan 4.2, deutan 7.1); green and red (protan 22.6, deutan 7.7)
