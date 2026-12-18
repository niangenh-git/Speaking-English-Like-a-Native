# Speaking English Like a Native

A free, browser-based speaking practice site for learners of English. Three levels, from everyday conversations to discussions, interviews and speeches: 512 lessons with Chinese translations, key phrases and practice points, listening, repeat-after-me with scoring, and role-play. A few speeches include the original recording, played paragraph by paragraph.

**Live page:** https://niangenh-git.github.io/Speaking-English-Like-a-Native/

## How to use
1. Choose a topic. Its subtopics appear right below it.
2. Choose a subtopic, then a format button (for example **Conversations**, **Discussions**, **Interviews**, **Speeches** or **Key Phrases**) and a lesson.
3. Pick a mode and press **Start**: **Listen** plays the whole lesson (tap Listen on any line to hear it again; where a lesson has an original recording, that recording plays). **Repeat after me** plays a line, then you say it and your words are scored. **Role-play**: choose Mia or Ben; the page speaks the other part and waits for you.
4. Tick **中文 Show Chinese** for translations, or **Hide English** for a listening challenge.
5. **Speed** (0.75, 1, 1.25) sets how fast the voices speak.
6. The page remembers where you stopped. Next time a **Welcome back** card offers **Continue**.

## Tips
- Use **Google Chrome** or **Microsoft Edge** on a computer. Allow the microphone when asked.
- Speak right after the beep. If scoring does not work, press **Test** (top right) to check the microphone.
- Scoring needs an internet connection.
- For more natural voices, use Microsoft Edge and choose a voice marked ★ in the Voice menus.
- A score of **70% or more** on a line is a good result.
- Safari on iPhone is not fully supported yet.

## Sending your practice to a teacher
- **My practice log** (at the bottom of the page) keeps your rounds and best scores on this device only.
- Press **Copy report** and send it to your teacher by email or message.
- Questions, corrections or suggestions about this site: email **niangenh@gmail.com**.

## For teachers
Each lesson has three tabs: *What it is about*, *Practice points* and *For teachers*. Ask learners to aim for 70% or more on each line in Repeat mode, and to send you their copied practice report.

## About and licence
Designed by **Prof. Neil Huang** (designer). Built with **Claude AI**, Anthropic (contributor). © 2026 Neil Huang.

Free for personal study and non-commercial classroom teaching, as long as this credit is kept. **No commercial use, sale or resale. No adaptation, copying into other products or republishing without the designer's written permission** (niangenh@gmail.com). Terms follow Creative Commons BY-NC-ND 4.0 (creativecommons.org/licenses/by-nc-nd/4.0), and permission for more can be requested.

Full terms: see [LICENSE.md](LICENSE.md).

**Disclaimer.** Some expressions and example sentences may be selected or adapted from common usage and from published English-language reference materials. Those materials remain the property of their authors and publishers, and no ownership of them is claimed here. This site is for learning and is provided “as is”, with no guarantee that content or scores are error-free. To report an error or ask for a passage to be changed or removed, email niangenh@gmail.com.

## For the site owner
- **Updating the site:** the site is `index.html`, the `css` folder, the `js` folder and the `content` folder (lessons in `content/scripts`, recordings in `content/recordings`). Replace them in this repository (GitHub Desktop is easiest, because the web page accepts only about 100 files per upload). The live page updates within a minute or two. Do not delete `LICENSE.md` or this README.
- **Natural voices (optional, not used yet):** the page plays pre-made natural audio (Google Gemini voices) when an `audio` folder sits next to `index.html`; otherwise it uses the browser voices. To make the audio once: open `Audio_Maker.html` in Chrome or Edge, paste your Gemini API key (from aistudio.google.com/apikey; it is not saved or uploaded), choose two voices with Play sample, press Generate all audio, then Download zip. Unzip it and upload the `audio` folder to this repository. Never put the API key in `index.html` or on GitHub.
