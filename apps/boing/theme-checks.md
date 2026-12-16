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

## pixels

Calibration: red and pink 15.8 (must fail), orange and teal 47.6 (must pass).

| pair | sides | marble values | parts on backdrop | protan | deutan | tritan | lowest fill contrast |
| --- | --- | --- | --- | --- | --- | --- | --- |
| orange and green | 48.7 (dropper) | 34.9 (orange marble 1 and marble 2) | 76.9 (orange dropper) | **5.5** | **7.6** | 60.0 | orange 2.62:1 (dropper), green 2.59:1 (dropper) |
| orange and teal | 47.6 (dropper) | 34.8 (teal marble 1 and marble 2) | 70.2 (teal dropper) | 25.1 | 35.0 | 59.3 | orange 2.62:1 (dropper), teal 2.35:1 (dropper) |
| orange and blue | 52.9 (dropper) | 34.9 (orange marble 1 and marble 2) | 59.8 (blue dropper) | 57.4 | 62.4 | 64.9 | orange 2.62:1 (dropper), blue 1.94:1 (dropper) |
| orange and purple | 55.2 (dropper) | 34.9 (orange marble 1 and marble 2) | 56.0 (purple dropper) | 60.1 | 61.8 | 29.9 | orange 2.62:1 (dropper), purple 1.77:1 (dropper) |
| orange and pink | 39.6 (dropper) | 34.9 (orange marble 1 and marble 2) | 58.9 (pink dropper) | 38.4 | 21.9 | **12.8** | orange 2.62:1 (dropper), pink 1.87:1 (dropper) |
| yellow and teal | 42.8 (dropper) | 32.6 (yellow marble 1 and marble 2) | 70.2 (teal dropper) | 27.4 | 38.1 | 52.8 | yellow 3.15:1 (dropper), teal 2.35:1 (dropper) |
| yellow and blue | 60.1 (dropper) | 32.6 (yellow marble 1 and marble 2) | 59.8 (blue dropper) | 60.5 | 65.8 | 59.7 | yellow 3.15:1 (dropper), blue 1.94:1 (dropper) |
| yellow and purple | 67.4 (dropper) | 32.6 (yellow marble 1 and marble 2) | 56.0 (purple dropper) | 64.0 | 65.2 | 31.0 | yellow 3.15:1 (dropper), purple 1.77:1 (dropper) |
| yellow and pink | 54.1 (dropper) | 32.6 (yellow marble 1 and marble 2) | 58.9 (pink dropper) | 43.6 | 26.5 | 21.2 | yellow 3.15:1 (dropper), pink 1.87:1 (dropper) |
| yellow and red | 43.3 (dropper) | 32.6 (yellow marble 1 and marble 2) | 58.5 (red dropper) | 32.5 | 19.8 | 22.7 | yellow 3.15:1 (dropper), red 1.75:1 (dropper) |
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

## cardboard and paper

Calibration: red and pink 16.8 (must fail), orange and teal 37.9 (must pass).

| pair | sides | marble values | parts on backdrop | protan | deutan | tritan | lowest fill contrast |
| --- | --- | --- | --- | --- | --- | --- | --- |
| orange and green | 36.4 (marble 1) | 30.8 (orange marble 2 and marble 8) | 57.9 (orange wall) | **4.2** | **7.1** | 46.6 | orange 4.06:1 (doubler), green 3.94:1 (collector) |
| orange and teal | 37.9 (marble 1) | 30.8 (orange marble 2 and marble 8) | 57.9 (orange wall) | 22.6 | 30.5 | 50.8 | orange 4.06:1 (doubler), teal 3.43:1 (collector) |
| orange and blue | 42.6 (marble 1) | 30.8 (orange marble 2 and marble 8) | 53.4 (blue block) | 44.6 | 48.8 | 56.3 | orange 4.06:1 (doubler), blue 2.51:1 (collector) |
| orange and purple | 43.8 (marble 1) | 30.8 (orange marble 2 and marble 8) | 52.1 (purple block) | 46.6 | 47.9 | 22.7 | orange 4.06:1 (doubler), purple 2.21:1 (collector) |
| orange and pink | 37.5 (marble 1) | 30.8 (orange marble 2 and marble 8) | 53.3 (pink block) | 38.8 | 31.3 | **10.0** | orange 4.06:1 (doubler), pink 2.70:1 (collector) |
| yellow and teal | 36.1 (marble 1) | 28.1 (yellow marble 2 and marble 8) | 57.9 (yellow wall) | 27.0 | 34.7 | 46.3 | yellow 5.10:1 (doubler), teal 3.43:1 (collector) |
| yellow and blue | 49.6 (marble 1) | 28.1 (yellow marble 2 and marble 8) | 53.4 (blue block) | 50.9 | 53.5 | 43.9 | yellow 5.10:1 (doubler), blue 2.51:1 (collector) |
| yellow and purple | 55.6 (marble 1) | 28.1 (yellow marble 2 and marble 8) | 52.1 (purple block) | 53.5 | 52.6 | 23.1 | yellow 5.10:1 (doubler), purple 2.21:1 (collector) |
| yellow and pink | 51.2 (marble 1) | 28.1 (yellow marble 2 and marble 8) | 53.3 (pink block) | 45.5 | 35.5 | **15.3** | yellow 5.10:1 (doubler), pink 2.70:1 (collector) |
| yellow and red | 38.8 (marble 1) | 28.1 (yellow marble 2 and marble 8) | 52.6 (red core) | 28.4 | 18.9 | 19.3 | yellow 5.10:1 (doubler), red 2.29:1 (collector) |
| green and blue | 44.7 (marble 1) | 31.7 (green marble 2 and marble 8) | 53.4 (blue block) | 43.7 | 42.1 | **11.6** | green 3.94:1 (collector), blue 2.51:1 (collector) |
| green and purple | 51.5 (marble 1) | 31.7 (green marble 2 and marble 8) | 52.1 (purple block) | 46.1 | 41.2 | 33.4 | green 3.94:1 (collector), purple 2.21:1 (collector) |
| green and pink | 63.7 (marble 1) | 31.7 (green marble 2 and marble 8) | 53.3 (pink block) | 38.8 | 25.5 | 51.2 | green 3.94:1 (collector), pink 2.70:1 (collector) |
| green and red | 56.8 (marble 1) | 31.7 (green marble 2 and marble 8) | 52.6 (red core) | 22.6 | **7.8** | 54.0 | green 3.94:1 (collector), red 2.29:1 (collector) |
| teal and purple | 33.3 (marble 1) | 32.7 (teal marble 2 and marble 8) | 52.1 (purple block) | 21.9 | **15.3** | 39.4 | teal 3.41:1 (doubler), purple 2.21:1 (collector) |
| teal and pink | 42.8 (marble 1) | 32.7 (teal marble 2 and marble 8) | 53.3 (pink block) | **17.0** | **0.0** | 59.6 | teal 3.41:1 (doubler), pink 2.70:1 (collector) |
| teal and red | 49.4 (marble 1) | 32.7 (teal marble 2 and marble 8) | 52.6 (red core) | 18.8 | 23.3 | 58.4 | teal 3.41:1 (doubler), red 2.29:1 (collector) |
| blue and pink | 31.2 (marble 1) | 39.7 (pink marble 1 and marble 4) | 53.3 (pink block) | **8.5** | **15.5** | 56.5 | blue 2.51:1 (collector), pink 2.70:1 (collector) |
| blue and red | 36.9 (marble 1) | 40.1 (blue marble 1 and marble 4) | 52.6 (red core) | 31.3 | 39.5 | 61.4 | blue 2.51:1 (collector), red 2.29:1 (collector) |
| purple and red | 27.9 (marble 1) | 41.9 (red marble 1 and marble 4) | 52.1 (purple block) | 31.3 | 38.5 | 24.1 | purple 2.21:1 (collector), red 2.29:1 (collector) |

Colour-blind risks (two sides under the mark):

- protan: orange and green, teal and pink, blue and pink
- deutan: orange and green, green and red, teal and purple, teal and pink, blue and pink
- tritan: orange and pink, yellow and pink, green and blue
- known risks: orange and green (protan 4.2, deutan 7.1); green and red (protan 22.6, deutan 7.8)
