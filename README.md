# Metronome

A simple, browser-based metronome for practice and timing. It provides adjustable tempo, beats per measure, tap tempo, an accent indicator, and an optional mute control.

## Features

- Adjustable BPM from 40 to 208
- Tempo slider and increment/decrement controls
- 1–12 beats per measure
- Tap Tempo support
- Visual beat pulse and accent dots
- Mute/unmute control
- Automatic tempo-name labels from Largo through Presto
- Responsive interface built with plain HTML, CSS, and JavaScript

## Getting Started

No build step or dependencies are required.

1. Clone the repository:

   ```bash
   git clone https://github.com/usefadel/Metronome.git
   ```

2. Open `index.html` in a browser.

Alternatively, serve the project locally:

```bash
python3 -m mamba http.server 8000
```

Then visit `http://localhost:8000`.

## Usage

- Use **+** and **−** beside the BPM display or move the tempo slider to change the tempo.
- Change **Beats** to set the number of beats in each measure.
- Press **Tap Tempo** several times to estimate the BPM.
- Use the circular play button to start or stop the metronome.
- Use the speaker button to mute or unmute the click sound.

## Technologies

- HTML
- CSS
- JavaScript
- Web Audio API

## License

No license is currently specified for this project.
