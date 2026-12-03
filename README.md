# MCQ Answerer

A Chrome extension that answers selected multiple-choice questions using the
Groq API.

**Developer:** Zeb

## Install

1. Download or clone this repository.
2. Open `chrome://extensions` in Chrome and enable **Developer mode**.
3. Select **Load unpacked** and choose this project directory.
4. Open the extension settings and enter your Groq API key.

## Use

Select a question and its answer choices on a webpage, right-click, and choose
**Answer MCQ**. The extension sends the selected text and your API key to
Groq's API to generate an answer. API keys are stored in Chrome sync storage.
Check the selected text before using this feature with sensitive information.

## License

No license is granted for reuse, modification, or redistribution. All rights
are reserved. Making this repository public allows viewing and cloning, but
does not itself grant permission to reuse the source.
