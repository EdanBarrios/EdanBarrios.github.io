---
title: "My model forgot everything and every metric said it was fine"
description: What went wrong in Phase 1 of a small unlearning experiment, and why the failures were the useful part.
math: true
---

<!--
DRAFT. Files in _drafts/ never publish. To publish: move this file to _posts/ and rename it
YYYY-MM-DD-some-slug.md (the date sets the post date). Facts below come from the
directional-unlearning README; the prose is yours to write.
-->

## The question

If you unlearn "A is B" from a language model, does "B is A" go with it? Prior work says the
reverse direction mostly survives. The question I wanted to answer next: does that surviving
direction make the forgotten one faster to relearn?

## The setup

Synthetic facts the base model has never seen, both directions trained explicitly, Pythia-160m.
Phase 0 checked the facts really were unknown: no greedy hits in 1,800 probes.

## Failure one: the model quietly broke

Fine-tuning on the synthetic facts alone took Pile perplexity from 17.7 to 9,033, while every
synthetic-fact metric stayed perfect. Replay of general text only helped when the text was fresh.
A KL-to-base term on general text fixed it (1.10x base perplexity):

$$
\mathcal{L} = \mathcal{L}_{\text{facts}} + \beta \, \mathrm{KL}\big(p_\theta \,\|\, p_{\text{base}}\big)
$$

## Failure two: the metric rewarded the collapse

A model that only knows the dataset has no competing continuation, so greedy accuracy scores it
1.00. I moved the gate to candidate-ranking accuracy and logged it as a deviation from
pre-registration.

## Where it stopped

Under the new gate the model learns every fact on training phrasings but misses the 0.90 gate on
held-out phrasings (forward 0.84 to 0.88, reverse 0.82 to 0.84). Phase 1 did not pass, so the
unlearning runs never happened.

## What I would do differently
