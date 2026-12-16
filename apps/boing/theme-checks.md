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

## neon

Calibration: red and pink 17.6 (must fail), orange and teal 38.7 (must pass).

| pair | sides | marble values | parts on backdrop | protan | deutan | tritan | lowest fill contrast |
| --- | --- | --- | --- | --- | --- | --- | --- |
| orange and green | 39.9 (shot 1) | 26.3 (orange marble 4 and marble 8) | 64.6 (orange peg) | **13.3** | **8.3** | 49.7 | orange 1.28:1 (cannon), green 1.17:1 (collector) |
| orange and teal | 38.7 (shot 1) | 20.6 (teal marble 4 and marble 8) | 64.6 (orange peg) | 29.3 | 35.0 | 50.5 | orange 1.28:1 (cannon), teal 1.42:1 (cannon) |
| orange and blue | 43.7 (shot 2) | 24.2 (blue marble 4 and marble 8) | 64.6 (orange peg) | 42.8 | 46.0 | 53.0 | orange 1.28:1 (cannon), blue 1.23:1 (core) |
| orange and purple | 47.3 (marble 1) | 26.3 (orange marble 4 and marble 8) | 64.6 (orange peg) | 47.3 | 46.3 | 19.2 | orange 1.28:1 (cannon), purple 1.21:1 (core) |
| orange and pink | 43.6 (marble 1) | 26.3 (orange marble 4 and marble 8) | 64.6 (orange peg) | 44.4 | 38.6 | **10.2** | orange 1.28:1 (cannon), pink 1.23:1 (cannon) |
| yellow and teal | 34.7 (shot 1) | 20.6 (teal marble 4 and marble 8) | 64.6 (yellow peg) | 31.2 | 38.0 | 37.4 | yellow 1.45:1 (cannon), teal 1.42:1 (cannon) |
| yellow and blue | 53.5 (shot 1) | 24.2 (blue marble 4 and marble 8) | 64.6 (yellow peg) | 49.3 | 51.4 | 37.2 | yellow 1.45:1 (cannon), blue 1.23:1 (core) |
| yellow and purple | 62.4 (shot 1) | 27.1 (yellow marble 4 and marble 8) | 64.6 (yellow peg) | 53.7 | 51.4 | 20.8 | yellow 1.45:1 (cannon), purple 1.21:1 (core) |
| yellow and pink | 63.6 (shot 1) | 27.1 (yellow marble 4 and marble 8) | 64.6 (yellow peg) | 51.0 | 43.8 | 22.7 | yellow 1.45:1 (cannon), pink 1.23:1 (cannon) |
| yellow and red | 50.9 (shot 1) | 27.1 (yellow marble 4 and marble 8) | 63.0 (red cannon) | 32.4 | 22.1 | 26.5 | yellow 1.45:1 (cannon), red 1.18:1 (cannon) |
| green and blue | 44.7 (shot 2) | 24.2 (blue marble 4 and marble 8) | 64.6 (green peg) | 44.3 | 41.6 | **15.5** | green 1.17:1 (collector), blue 1.23:1 (core) |
| green and purple | 48.1 (shot 1) | 26.7 (green marble 4 and marble 8) | 64.6 (green peg) | 47.9 | 41.8 | 46.9 | green 1.17:1 (collector), purple 1.21:1 (core) |
| green and pink | 70.2 (shot 5) | 26.7 (green marble 4 and marble 8) | 64.6 (green peg) | 42.5 | 30.8 | 58.1 | green 1.17:1 (collector), pink 1.23:1 (cannon) |
| green and red | 64.0 (shot 1) | 26.7 (green marble 4 and marble 8) | 63.0 (red cannon) | 29.3 | **14.0** | 62.4 | green 1.17:1 (collector), red 1.18:1 (cannon) |
| teal and purple | 42.4 (shot 1) | 20.6 (teal marble 4 and marble 8) | 64.6 (teal peg) | 25.0 | **17.7** | 50.0 | teal 1.42:1 (cannon), purple 1.21:1 (core) |
| teal and pink | 48.3 (shot 1) | 20.6 (teal marble 4 and marble 8) | 64.6 (teal peg) | 23.1 | **9.9** | 68.6 | teal 1.42:1 (cannon), pink 1.23:1 (cannon) |
| teal and red | 63.0 (core) | 20.6 (teal marble 4 and marble 8) | 63.0 (red cannon) | 25.5 | 26.0 | 64.6 | teal 1.42:1 (cannon), red 1.18:1 (cannon) |
| blue and pink | 34.8 (marble 1) | 24.2 (blue marble 4 and marble 8) | 64.6 (blue peg) | **8.5** | **11.7** | 57.9 | blue 1.23:1 (cannon), pink 1.23:1 (cannon) |
| blue and red | 40.4 (marble 1) | 24.2 (blue marble 4 and marble 8) | 63.0 (red cannon) | 26.0 | 36.5 | 65.2 | blue 1.23:1 (cannon), red 1.18:1 (cannon) |
| purple and red | 25.9 (shot 1) | 30.9 (purple marble 4 and marble 8) | 63.0 (red cannon) | 26.8 | 36.5 | 23.0 | purple 1.21:1 (core), red 1.18:1 (cannon) |

Colour-blind risks (two sides under the mark):

- protan: orange and green, blue and pink
- deutan: orange and green, green and red, teal and purple, teal and pink, blue and pink
- tritan: orange and pink, green and blue
- known risks: orange and green (protan 13.3, deutan 8.3); green and red (protan 29.3, deutan 14.0)
