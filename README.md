# Speaking English Like a Native

A free, browser-based speaking practice site for learners of English. Three levels, from everyday conversations to discussions, interviews and speeches: 512 lessons with Chinese translations, key phrases, practice points and teaching notes, listening, repeat-after-me with scoring, and role-play. A few speeches include the original recording, played paragraph by paragraph.

**Live page:** https://niangenh-git.github.io/Speaking-English-Like-a-Native/

**Created, designed, and developed by Prof. Neil Huang**

## About the designer
**Prof. Neil Huang** has taught English for five decades. Over those years he has prepared professional lesson plans and worked closely on English teaching curricula and syllabi.

This website brings that experience to learners everywhere. The idea, the teaching aims and the course design are his: three levels that lead from everyday conversation to discussion, interview and public speaking. He wrote, collected, selected and organized the English resources behind the lessons, set the standards they must meet, and reviewed and proofread the materials.

**What this means for students:** you practise contemporary English in a clear order, with hard points and cultural background explained along the way.

**What this means for teachers:** you get ready-made lessons arranged by level, topic and subtopic, with key phrases, practice points and notes to use in class.

## How to use
1. Choose a topic. Its subtopics appear right below it. Or type a word in the **search box** beside the level buttons, in English or Chinese, to find topics and lessons at all levels.
2. Choose a subtopic, then a format button (for example **Conversations**, **Discussions**, **Interviews**, **Speeches**, **Notes** or **Key Phrases**) and a lesson. **Notes** explains hard points and cultural background.
3. Press **Overview** to see what the lesson is about and what you will practise. Then pick a mode and press **Start**: **Listen** plays the whole lesson (tap Listen on any line to hear it again; where a lesson has an original recording, that recording plays). **Repeat after me** plays a line, then you say it and your words are scored. **Role-play**: choose a speaker; the page speaks the other part and waits for you. Words in grey italics, such as *(laughs)*, are reminders and are not scored.
4. Tick **Show Chinese** for translations, or **Hide English** for a listening challenge.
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
- **My practice log** (at the bottom of the page) records the lessons you open, how often you press Start, Listen and Say it, your visits to Notes and Key Phrases, the rounds you finish and your best scores. Reviews are counted too.
- You may type your name or nickname. If you do not, your teacher can recognise your report by its learner code.
- The record stays in one browser on one device, and clearing the browser data deletes it.
- Press **Copy report** and send it to your teacher by email or message.
- Questions, corrections or suggestions about this site: email **niangenh@gmail.com** (USA) or **niangenh@126.com** (China).

## For teachers
**Overview** introduces each lesson, **Notes** explains hard points and cultural background, and **Practice points** are below the lesson text. Ask learners to aim for 70% or more on each line in Repeat mode, and to send you their copied practice report.

## Credits and licence
Copyright © 2026 Prof. Neil Huang.  
**Created, designed, and developed by Prof. Neil Huang.**  
Built with assistance from AI models, chiefly Claude (Anthropic).  
Contact: niangenh@gmail.com (USA) · niangenh@126.com (China)

AI models assisted with programming and with drafting some lessons, translations and notes, under Prof. Huang's direction.

This website is free for personal study and non-commercial classroom teaching, provided that this credit is kept. Commercial use, adaptation, translation, copying into other products, and republishing or redistributing any part of it require Prof. Huang's prior written permission.

All rights in third-party material remain with their respective owners. The website is provided "as is", without warranty of any kind.

Full terms: see [LICENSE.md](LICENSE.md).

## For the site owner
- **Updating the site:** the site is `index.html`, the `css` folder, the `js` folder and the `content` folder (lessons in `content/scripts`, recordings in `content/recordings`). Replace them in this repository (GitHub Desktop is easiest, because the web page accepts only about 100 files per upload). The live page updates within a minute or two. Do not delete `LICENSE.md` or this README.
- **Natural voices (optional, not used yet):** the page plays pre-made natural audio (Google Gemini voices) when an `audio` folder sits next to `index.html`; otherwise it uses the browser voices. To make the audio once: open `Audio_Maker.html` in Chrome or Edge, paste your Gemini API key (from aistudio.google.com/apikey; it is not saved or uploaded), choose two voices with Play sample, press Generate all audio, then Download zip. Unzip it and upload the `audio` folder to this repository. Never put the API key in `index.html` or on GitHub.
