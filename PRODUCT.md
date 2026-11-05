# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Self-study adult language learners, mostly intermediate, reading real books for pleasure and vocabulary growth on their own, on a laptop or a phone. No teacher sits in the loop. They want the book they actually chose, at a level they can follow without stopping to look up every second word.

## Product Purpose

Graded Readers turns an EPUB into a graded version at a chosen CEFR level (A1 Beginner through C2 Proficient) in a chosen language. The AI rewrites vocabulary and sentences and leaves the story untouched. The learner then reads it in the browser, taps unfamiliar words to save them with the sentence they came from, and reviews those words later.

Success: a learner finishes books they could not have read in the original, and leaves with a vocabulary list rooted in real context.

## Positioning

The product is a read-and-learn loop. Conversion gets the learner in, but the value is reading the adapted book in the browser and saving words with their full sentence context as they go, then coming back to that vocabulary. Graded-reader publishers sell a fixed catalog with no capture loop. Generic AI simplifiers hand back text and stop. Graded Readers keeps the reading and the learning in one place.

## Operating Context

- Flow: upload EPUB → pick target language + CEFR level → conversion runs (pending / processing with progress / done / failed) → the graded version lands in the Library → read in the browser or download the adapted EPUB.
- A book can hold several graded versions, one per language and level.
- Library lists: Public Library, My Books, Currently Reading, Finished, Favorites. Layouts: large grid, compact grid, vertical list. Filter by CEFR level.
- Vocabulary: saved words carry their sentence context and can be filtered by book, language, or search.
- Accounts: email sign-up with verification, password reset, and Google sign-in. Profile editing, password change, and account deletion.
- Light theme only; there is no dark mode.

## Capabilities and Constraints

- Stack: Django (cookiecutter-django, allauth headless, Celery) backend with a React 19 + Vite + Tailwind 4 + Radix frontend in `frontend/`. Vite proxies `/api` and `/_allauth` to Django.
- **Uploads are limited to public-domain books.** This is a legal constraint, and every upload surface and piece of copy must respect it. Never say or imply "any book you love" or "a bestseller".
- Stated EPUB size limit: 10 MB.
- CEFR levels are the canonical scale: A1 Beginner, A2 Elementary, B1 Intermediate, B2 Upper-Intermediate, C1 Advanced, C2 Proficient.
- The UI ships with locales en_US, fr_FR, pt_BR.
- The backend `books` app is currently empty. Book data in the frontend comes from mocks (`frontend/src/mocks/demoData.ts`).
- **Undecided (do not present as fact):** pricing (the code currently shows Free $0 / Pro $9 per month), the credits model ("1 credit = 1 conversion"), the free-tier allowance, "unlimited" Pro claims, and the "5,000+ library books" figure.

## Brand Commitments

- Name: Graded Readers.
- Existing assets in `frontend/src/assets/`: logo, wordmark, and icon in light and dark variants, plus a set of light/dark illustrations for empty states, auth, processing, verification, not-found, and upgrade screens.
- Core promise in the existing copy: "the story stays exactly the same; only the language changes."

## Evidence on Hand

- A real before/after excerpt: the Sherlock Holmes description from *A Study in Scarlet* in the original next to a graded rewrite (`frontend/src/components/WhatIsGradedReaders/`).
- Placeholder book covers and preview images (`frontend/src/assets/book-cover-*.png`, `book-preview-image-1.jpeg`).
- No testimonials, user counts, reviews, press, or benchmarks exist. Do not invent any.

## Product Principles

1. **Reading comes first.** Conversion is the doorway. The reader and vocabulary capture are the product, so keep the reading surface calm and uninterrupted.
2. **The story is sacred.** Every claim and preview has to show that only the language difficulty changes, never the plot or voice.
3. **Words in context.** A saved word always keeps its sentence. Vocabulary is never shown as a bare word list cut off from its source.
4. **Honest scope.** Public-domain only, real CEFR levels, no inflated numbers. Undecided commercial terms stay out of copy until they are confirmed.
5. **Built for the solo learner.** No teacher in the loop, so progress, state, and next steps must explain themselves.

## Accessibility & Inclusion

Users read in a language that is not their own. Interface copy should use plain, short wording, and long-form reading text needs comfortable type and spacing in both themes. No formal standard has been confirmed yet.
