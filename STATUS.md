# STATUS — Letterfall (word-game-20261206-v2) vs Compound Cauldron (v1)

## Live facts (verified 2026-12-06 ~18:48 WIB)
- Bounty: Build a Word Game People Want to Play — free (entryFeeUsd null),
  acceptingSubmissions true, deadline 2026-12-06T20:00:00Z (03:00 WIB 7 Des).
- v1 `01a2385e-f0e9-7383-bdcf-b4fcf3056fb5` ("Compound Cauldron"): R1 #2452/5671,
  R2 #6840/9678, score 516514. Paid top 10. v1 is OUTSIDE the final's top-500
  contender cut, so it will not be judged in the final; a new unrated entry IS
  judged in the final beside the 500 contenders (RULES, Contenders).
- Judge: pairwise, screenshots + source outline; criteria in order — complete
  playable game, fun/depth/originality, feel/polish, look/originality, structure.

## Gap attacked (v1's score-component weakness)
v1 is a static quiz: 6 rounds, exactly ONE correct fragment-pair per clue, no
clock, no player creativity — 12 correct picks + at most a few wrong tries per
whole game. Criterion 2 (fun/depth/originality) is where it loses: every move
is "guess the one answer the clue wants". Letterfall replaces the quiz with a
real-time game: the player CREATES words from falling letters, chooses which
letters to catch, when to bank, and when to spend the wildcard — dozens of
real decisions per game under a 90-second clock.

## Local benchmark — same harness, scripted players, `~/workspace/makefun/wave2b/bench.mjs`
| Dimension | v1 Compound Cauldron | v2 Letterfall |
|---|---|---|
| Full-game score (scripted) | 1792 (2757 flawless; 1 wrong forge costs a spark + streak reset) | 5240 (greedy bot, 90 s) |
| Player decisions / game | 14 (12 picks + 1 wrong + 1 select) | 32 (25 catches + 7 banks) |
| Words the player creates | 6 fixed answers (1 per clue) | 7 banked, any valid word counts |
| Twist | decoy fragments that sound right | same-letter-double charges WILDCARD ★; golden letters double a bank |
| Real-time pressure | none (untimed quiz) | 90 s clock + falling letters + 3 hearts |
| Feedback states | correct forge / wrong forge / hint | catch / bank STORM / invalid −1 heart / DOUBLE wildcard / golden |
| Full flow start→play→end | pass (node logic + browser render) | pass (node logic + browser render) |
| Unit checks | — | wildcard bank RAIN +160 ✓; invalid bank −1 heart, combo reset ✓; tray cap 7 ✓; clock end at 90 s ✓; hearts-out end ✓ |
| Shot determinism (seed 7) | — | 3/3 shots byte-identical across 2 independent Chrome renders, matching committed files |
| Screenshots | 3 (1280×720) | 3 (1280×720, all ≤ 256 KiB, real renders of real state) |
| Source structure | 7 src files | 8 src files, one job each (words / letters / state / render / input / shots / random / main) |
| Dossier build (`main.ts`) | — | exit 0, dossier.json 282,204 B |

## Verdict: GO
v2 beats v1 on every measured dimension of the judge's criteria 2–3 (fun,
depth, originality, real-time feel) while matching it on criterion 1
(completeness: full start→play→end flow, rules + twist + controls on screen)
and criterion 5 (split source, files named for their jobs). The one thing v2
cannot prove locally is the judge model's pairwise verdict — that is decided
in the final heat, where this entry (unrated, never judged) is eligible
beside the 500 contenders while v1 is not.
