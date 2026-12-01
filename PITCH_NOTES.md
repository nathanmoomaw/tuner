# Pitch Notes

Source-checked facts for any tuner copy about reference pitch, 432 Hz, Solfeggio, and temperaments. Use these instead of "some studies show" phrasing. Keep the caveats attached when quoting.

## 432 Hz vs 440/443 Hz: the best study so far

**PMC11755923** — randomized cross-over trial, 43 cancer patients (median age 61). Live body monochord tuned to 432 Hz vs 443 Hz, 15-minute sessions. Cardiovascular panel measured with VascAssist2.0 (heart rate, blood pressure, pulse wave velocity, vascular resistance, HRV), plus VAS psych scales.

- Heart rate fell more at 432 Hz: median −3 bpm vs −1 bpm (p=0.04).
- HRV rose only at 432 Hz: +3 ms (p=0.01).
- Vascular resistance, stiffness and pulse wave velocity improved more at 432 Hz.

Caveats (always include):
- Baseline pulse wave velocity was higher in the 432 Hz arm going in.
- Short-term effects only. No blinding mentioned.
- Can't separate "432 Hz specifically" from "slightly lower pitch in general".
- One specific patient group. Not proof that 432 Hz is "correct" or "natural".

Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11755923/

Copy line, if one is ever needed: *"A randomized trial (n=43) found slightly larger short-term heart-rate and HRV changes at 432 Hz than 443 Hz. Small, unblinded, early. A4 is your choice."*

## Myths to avoid

- **"440 Hz was imposed by the Nazis."** False. A=440 goes back to the 1834 Stuttgart conference, was the American Federation of Musicians standard by 1917, got a 1939 London broadcast-compatibility recommendation (BBC-led), and became ISO 16 in 1955. The Nazi story started with Lyndon LaRouche's Schiller Institute in the 1980s. Source: https://roelhollander.eu/en/tuning-frequency/goebbels-and-440/
- **"Solfeggio frequencies are ancient."** False. 396/417/528/639/741/852 Hz come from Joseph Puleo's 1974 numerology (Pythagorean digit reduction of verse numbers in the Book of Numbers). 174/285/963 Hz were added in Leonard Horowitz's 1999 book. Fine to offer as presets; don't call them ancient or Gregorian. Source: https://puleonumbers.com/solutions/
- **"Bach wrote the Well-Tempered Clavier for equal temperament."** Misleading. "Well-tempered" means a well temperament (unequal, every key playable, each key a different colour), not 12-TET. The equal-temperament reading is traced to an 1893 Grove's Dictionary error. Which well temperament Bach used is still argued over; Werckmeister III is a common candidate, not a settled answer. Source: https://en.wikipedia.org/wiki/Equal_temperament

## Temperaments in the app

Implemented in `src/lib/pitchDetection.js` (`TEMPERAMENTS`). Offsets are cents from 12-TET per pitch class, root C, re-anchored so A4 always sits on the chosen reference.

| Note | Werckmeister III (1691) | Young No. 2 (1799) |
|------|------|------|
| C  | 0 | 0 |
| C# | −9.8 | −6.1 |
| D  | −7.8 | −4.2 |
| Eb | −5.9 | −2.2 |
| E  | −9.8 | −8.3 |
| F  | −2.0 | −0.1 |
| F# | −11.7 | −8.1 |
| G  | −3.9 | −2.1 |
| G# | −7.8 | −4.2 |
| A  | −11.7 | −6.2 |
| Bb | −3.9 | −0.2 |
| B  | −7.8 | −8.2 |

Werckmeister III: four fifths narrowed by 1/4 Pythagorean comma (C–G, G–D, D–A, B–F#), the other eight pure.
