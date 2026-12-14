# SPK-0005: Brew calculator — fit

A greenfield spike. This file uses only the notes. It does not look at the
product's requirements, decisions or code.

## What is asked

A small calculator for people who brew coffee at home. They pick a brewing
method: pour-over, French press or espresso. They type how many millilitres
they want to drink. The calculator says how many grams of coffee to use and
how much water ([notes/brew.md](notes/brew.md), lines 5–6).

The notes ask for it in React and TypeScript, as one component plus its
calculations, so that it could sit on a web page later
([notes/note-1.md](notes/note-1.md), line 1).

**The question the spike answers:** can one small React + TypeScript
component turn a method and a wanted drink volume into a coffee dose and a
water amount that a home brewer can follow?

## Who it is for

People who bought a dripper or a French press and do not know how much
coffee to use. The notes say they "keep asking"
([notes/brew.md](notes/brew.md), line 3). They are home brewers, not
baristas. They think in the drink they want, not in brew ratios.

## What has to be true

Riskiest first. Each one is an assumption unless a note is named.

1. **A fixed ratio per method gives a useful answer.** Assumed. Common
   starting ratios exist (pour-over about 1:15–1:17, French press about
   1:12–1:15, espresso about 1:2 by weight of drink). The notes name no
   ratios, and there is no source in this spike for which ones to use.
   The plan picks defaults and marks them as such.
2. **"Water" can be split from "what you drink".** Assumed. The grounds
   keep some water, so the water to pour is more than the drink. For
   pour-over and French press that is roughly 2 g of water per gram of
   coffee. The answer has to say water to pour, not just repeat the
   volume. If the spike ignores absorption, the numbers come out short.
3. **Espresso fits the same input.** Assumed, and the weakest fit. Nobody
   asks for "250 ml of espresso". Espresso is set by dose and a shot
   (about 18 g in, 36 g out). Its "water" is not something the user
   measures. The calculator may need a different input for espresso
   (shots, or a fixed shot size), or show the dose and yield only.
4. **Millilitres and grams can be treated as the same for water.**
   Assumed. 1 ml of water ≈ 1 g. This is fine at home-brewing precision.
5. **Sensible limits on the input.** Assumed. Zero, negative, empty and
   very large volumes need an answer (an error or a cap). The notes do
   not say what range is reasonable.
6. **Rounding a home brewer can follow.** Assumed. Grams to a whole
   number, or to 0.5 g, is enough for a kitchen scale. The notes say
   nothing about it.
7. **One component, no back end.** From the notes
   ([notes/note-1.md](notes/note-1.md), line 1): "one component and its
   sums". The calculations are pure functions. Nothing is stored or
   fetched.
8. **User-facing text can be localised later.** Assumed. If it may sit on
   a real web page later, its labels should not be fixed in one
   language. In a `poc` this may be faked.
