# Ľadové kráľovstvo

A playful home-practice web app for Slovak speech sounds (r, s, z, c, š, ž, č, t, ť, ď, ň, ľ), for preschool children who practise **together with an adult**. In a snowy kingdom, every sound is a magic spell. Daily practice of about 10 minutes fills a magic crystal and, step by step, makes an ice palace grow.

**Play:** https://mgalovic.github.io/logopedia/ (on iPad/iPhone: Share → *Add to Home Screen* for full-screen offline use).

## Principles

- **The adult judges correctness**, the app never does. The adult taps ✨ *Áno!* or ↺ *Ešte raz*. The microphone only animates the games (how long or how often a sound is made), and the camera is only a mirror.
- **Practising the sound** in a classic hierarchy: sound in the “cage” (teeth closed), sound alone, syllables, words (start, end, middle), sentences, free naming. Tongue exercises serve as a short warm-up. Listening games train telling correct from lisped sounds.
- **R has its own ladder:** air through the middle of the mouth (finger in front of the lips, big smile), trill from t/d, syllables with *i*, words with *ri* inside, other words with r inside, r at the start or end. As the focus sound it takes about half of every session.
- **Short and daily**, with rewards for practice (snowflakes, palace pieces, wardrobe, album, courtyard decorations, and a treasury with pets, rides and buildings opened with magic keys), at most one treat a day, and no loss mechanics.
- **Private by design.** No accounts, no analytics, no server. Progress and recordings made in the app stay on the device. Model recordings made in the recording studio (`tools/studio.command`) are published with the website in `audio/`.

This app supports, but does not replace, a speech and language therapist. Discuss sound order, tongue placement and word lists with your therapist.

## Development

No build step and no dependencies. Serve the folder over HTTP, e.g. `python3 -m http.server 8000`, and open `http://localhost:8000`. See [DEV.md](DEV.md) for the architecture and the game contract, and `dev/harness.html` to run a single mini-game.

Characters and world are original works. They are not affiliated with any film or franchise.
