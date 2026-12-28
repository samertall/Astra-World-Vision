# Astra World Vision

A privacy-first, smart-glasses-inspired environmental intelligence concept created by Samer Tallauze.

## Run locally

No dependencies or API keys are required. Run `node build.mjs` to assemble and verify the video segments, then serve with `python3 -m http.server 8000 --directory dist` and open `http://localhost:8000`.

## What's implemented

- Responsive product landing page, dark/light themes, and four interactive sample intelligence modes.
- Original sample image with selectable, clearly simulated environmental annotations.
- Optional local device camera preview (requires HTTPS or localhost and user consent), user-triggered frame brightness measurement and browser-native text-to-speech.
- Camera tracks terminate on switching back to the sample or leaving the page. No image uploads, face matching, personal profiling, or recording.

## Scope

This is a prototype, NOT a real-time AI recognition model, route planner, live translator, safety system, or finished glasses integration. Sample annotations and scene descriptions are scripted and illustrative. The user-supplied Bangkok reference film is presented separately from the simulated studio. Its personal labels are unverified. The 1620×1080 H.264 and AAC streams are preserved with fast-start MP4 packaging. No authentication, billing, or paid external AI API is integrated. These are future production decisions.

## Deployment

Static Vercel deployment, with GitHub as source. Intended domain: https://astra-world-vision.samertall.com.

© Samer Tallauze. Project code and original product design.
