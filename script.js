// --- DOM ELEMENTS ---
const soundToggle = document.getElementById('soundToggle');
const bpmOutput = document.getElementById('bpmOutput');
const tempoDown = document.getElementById('tempoDown');
const tempoUp = document.getElementById('tempoUp');
const tempoName = document.getElementById('tempoName');
const playButton = document.getElementById('playButton');
const tempoSlider = document.getElementById('tempoSlider');
const beatsOutput = document.getElementById('beatsOutput');
const beatsDown = document.getElementById('beatsDown');
const beatsUp = document.getElementById('beatsUp');
const tapButton = document.getElementById('tapButton');
const accentDots = document.getElementById('accentDots');
const visualizer = document.getElementById('visualizer');

// --- STATE VARIABLES ---
let bpm = 120;
let accent = 4; 
let currentBeat = 0;
let playing = false;
let audioCtx = null;
let timerId = null;
let tapTimes = [];

// --- LOGIC FUNCTIONS ---

// 1. Update the musical name based on BPM
function updateTempoName() {
    if (bpm < 60) tempoName.innerText = "Largo";
    else if (bpm < 76) tempoName.innerText = "Adagio";
    else if (bpm < 108) tempoName.innerText = "Andante";
    else if (bpm < 120) tempoName.innerText = "Moderato";
    else if (bpm < 156) tempoName.innerText = "Allegro";
    else tempoName.innerText = "Presto";
}

// 2. Tempo Controls (+ / - / Slider)
function tempoCtrls() {
    tempoUp.addEventListener('click', () => {
        if (bpm < 208) { // Match your HTML slider max
            bpm += 1;
            bpmOutput.innerText = bpm;
            tempoSlider.value = bpm;
            updateTempoName();
        }
    });
    
    tempoDown.addEventListener('click', () => {
        if (bpm > 40) { // Match your HTML slider min
            bpm -= 1;
            bpmOutput.innerText = bpm;
            tempoSlider.value = bpm;
            updateTempoName();
        }
    });
    
    tempoSlider.addEventListener('input', () => {
        bpm = Number(tempoSlider.value);
        bpmOutput.innerText = bpm;
        updateTempoName();
    });
}

// 3. Beats Controls (+ / -)
function beatsCtrls() {
    beatsUp.addEventListener('click', () => {
        if (accent < 12) { // Max 12 beats
            accent += 1;
            beatsOutput.innerText = accent;
            renderDots(); 
        }
    });
    
    beatsDown.addEventListener('click', () => {
        if (accent > 1) { // Min 1 beat
            accent -= 1;
            beatsOutput.innerText = accent;
            renderDots(); 
        }
    });
}

// 4. Tap Tempo
function tapTempo() {
    tapButton.addEventListener('click', () => {
        const now = performance.now();
        tapTimes.push(now);
        
        // Keep only the last 5 taps
        if (tapTimes.length > 5) tapTimes.shift(); 

        if (tapTimes.length >= 2) {
            const intervals = [];
            for (let i = 1; i < tapTimes.length; i++) {
                intervals.push(tapTimes[i] - tapTimes[i - 1]);
            }
            const avgMs = intervals.reduce((a, b) => a + b, 0) / intervals.length;
            const tappedBpm = Math.round(60000 / avgMs);
            
            // Keep within your slider's range (40 - 208)
            bpm = Math.min(Math.max(tappedBpm, 40), 208); 
            bpmOutput.innerText = bpm;
            tempoSlider.value = bpm;
            updateTempoName();
        }
    });
}

// 5. Generate the dots dynamically based on the accent count
function renderDots() {
    accentDots.innerHTML = '';
    for (let i = 0; i < accent; i++) {
        const dot = document.createElement('div');
        dot.classList.add('accent-dot');
        if (i === 0) dot.classList.add('active'); // First dot is orange by default
        accentDots.appendChild(dot);
    }
}

// --- ENGINE (The Metronome Logic) ---

// 6. Triggered every time a beat happens
function playClick() {
    // --- AUDIO ENGINE ---
    // Only play sound if the audio context exists and we are not muted
    if (audioCtx && !soundToggle.classList.contains('muted')) {
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        // If it's the first beat (currentBeat === 0), play a higher pitch
        if (currentBeat === 0) {
            osc.frequency.value = 1000; // High pitch (Ting)
        } else {
            osc.frequency.value = 600;  // Lower pitch (Tock)
        }

        // Set the volume and create a quick "click" envelope so it doesn't ring out
        gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);

        osc.start(audioCtx.currentTime);
        osc.stop(audioCtx.currentTime + 0.1);
    }

    // --- VISUAL ENGINE (Your existing code) ---
    visualizer.classList.add('pulse');
    setTimeout(() => visualizer.classList.remove('pulse'), 350);

    const dots = document.querySelectorAll('.accent-dot');
    dots.forEach(dot => dot.classList.remove('current'));

    if (dots[currentBeat]) {
        dots[currentBeat].classList.add('current');
    }

    currentBeat = (currentBeat + 1) % accent;
}

// 7. The Timing Loop
function scheduler() {
    const secondsPerBeat = 60.0 / bpm;
    
    timerId = setTimeout(() => {
        if (playing) {
            playClick();
            scheduler(); // Loop recursively
        }
    }, secondsPerBeat * 1000);
}

// 8. Start / Stop button logic
function togglePlay() {
    playing = !playing;

    if (playing) {
        // Initialize Audio Context on first play
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        // Resume context if it was suspended
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        playButton.classList.add('playing');
        visualizer.classList.add('is-playing');
        
        currentBeat = 0;
        scheduler();
    } else {
        playButton.classList.remove('playing');
        visualizer.classList.remove('is-playing');
        
        clearTimeout(timerId);
        document.querySelectorAll('.accent-dot').forEach(dot => dot.classList.remove('current'));
    }
}

// --- INITIALIZATION ---
function callFunction() {
    tempoCtrls();
    beatsCtrls();
    tapTempo();
    renderDots(); // Render initial dots
    updateTempoName(); // Set initial tempo name
    
    playButton.addEventListener('click', togglePlay);
}

soundToggle.addEventListener('click', () => {
    soundToggle.classList.toggle('muted');
    // Optional: change the icon appearance based on mute state
    if (soundToggle.classList.contains('muted')) {
        soundToggle.setAttribute('title', 'Unmute sound');
    } else {
        soundToggle.setAttribute('title', 'Mute sound');
    }
});

// Run the app
callFunction();