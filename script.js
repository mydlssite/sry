// Global State
let currentSection = 'sec-intro';
let hugCount = 0;
let angerLevel = 100;
let audioContext = null;
let chimeInterval = null;
let isPlayingMelody = false;

// 1. Navigation
function goToSection(sectionId) {
    const activeSection = document.querySelector('.card-section.active');
    if (activeSection) {
        activeSection.classList.remove('active');
    }
    const nextSection = document.getElementById(sectionId);
    if (nextSection) {
        nextSection.classList.add('active');
        currentSection = sectionId;
    }
}

// 2. Card Flipping
function flipCard(card) {
    card.classList.toggle('flipped');
    playSynthesizedSound('chime-soft');
}

// 3. Background Particle Generation (Floating Hearts & Stars)
function createBackgroundParticles() {
    const container = document.getElementById('particle-container');
    const shapes = ['❤️', '💖', '✨', '🌸', '⭐'];
    
    setInterval(() => {
        if (document.hidden) return; // Save resources when tab is active
        
        const particle = document.createElement('div');
        particle.classList.add('particle');
        
        // Random characteristics
        const size = Math.random() * 20 + 10; // 10px to 30px
        const shape = shapes[Math.floor(Math.random() * shapes.length)];
        
        particle.innerText = shape;
        particle.style.fontSize = `${size}px`;
        particle.style.left = `${Math.random() * 100}vw`;
        particle.style.animationDuration = `${Math.random() * 5 + 6}s`; // 6s to 11s
        particle.style.filter = `blur(${Math.random() * 1.5}px)`;
        
        container.appendChild(particle);
        
        // Remove after animation completes
        setTimeout(() => {
            particle.remove();
        }, 11000);
    }, 1200);
}

// 4. Web Audio Synthesizer (Chime & Sound Effects)
function initAudio() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
}

// Sound effects generator
function playSynthesizedSound(type) {
    initAudio();
    if (!audioContext || audioContext.state === 'suspended') return;

    const now = audioContext.currentTime;

    if (type === 'hug') {
        // Soft bubble-like swell (two warm notes ascending)
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(329.63, now); // E4
        osc.frequency.exponentialRampToValueAtTime(523.25, now + 0.15); // C5
        
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.15, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        
        osc.connect(gain);
        gain.connect(audioContext.destination);
        
        osc.start(now);
        osc.stop(now + 0.3);
    } else if (type === 'tickle') {
        // High pitched cute sequence
        for (let i = 0; i < 4; i++) {
            const t = now + (i * 0.06);
            const osc = audioContext.createOscillator();
            const gain = audioContext.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(880 + (i * 120), t); // ascending frequency
            
            gain.gain.setValueAtTime(0, t);
            gain.gain.linearRampToValueAtTime(0.08, t + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
            
            osc.connect(gain);
            gain.connect(audioContext.destination);
            osc.start(t);
            osc.stop(t + 0.06);
        }
    } else if (type === 'chime-soft') {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now); // A4
        
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.05, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        
        osc.connect(gain);
        gain.connect(audioContext.destination);
        osc.start(now);
        osc.stop(now + 0.5);
    } else if (type === 'success') {
        // Beautiful rich major chord sequence
        const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // C major notes
        notes.forEach((freq, idx) => {
            const t = now + (idx * 0.08);
            const osc = audioContext.createOscillator();
            const gain = audioContext.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, t);
            
            gain.gain.setValueAtTime(0, t);
            gain.gain.linearRampToValueAtTime(0.1, t + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
            
            osc.connect(gain);
            gain.connect(audioContext.destination);
            osc.start(t);
            osc.stop(t + 0.6);
        });
    }
}

// Relaxing Lullaby/Chime Player
const chimeNotes = [
    261.63, // C4
    293.66, // D4
    329.63, // E4
    392.00, // G4
    440.00, // A4
    523.25, // C5
    587.33, // D5
    659.25, // E5
    783.99, // G5
    880.00  // A5
];

function playLullabyNote() {
    if (!audioContext || audioContext.state === 'suspended') return;
    
    const now = audioContext.currentTime;
    
    // Play two notes together sometimes for harmony
    const numNotes = Math.random() > 0.6 ? 2 : 1;
    
    for (let i = 0; i < numNotes; i++) {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const delay = audioContext.createDelay();
        const feedback = audioContext.createGain();
        
        // Pick a random note from the warm pentatonic scale
        const noteFreq = chimeNotes[Math.floor(Math.random() * chimeNotes.length)];
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(noteFreq, now);
        
        // Gentle swell and decay
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.05, now + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 2.5); // long decay
        
        // Delay node for spacious ambient echo
        delay.delayTime.value = 0.4;
        feedback.gain.value = 0.4;
        
        osc.connect(gain);
        
        // Echo path
        gain.connect(delay);
        delay.connect(feedback);
        feedback.connect(delay); // loop back
        
        // Direct & Echo outputs
        gain.connect(audioContext.destination);
        feedback.connect(audioContext.destination);
        
        osc.start(now);
        osc.stop(now + 3.0);
    }
}

// Toggle background chime melody
function toggleMelody() {
    initAudio();
    const btn = document.getElementById('audioToggleBtn');
    
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }
    
    if (isPlayingMelody) {
        clearInterval(chimeInterval);
        isPlayingMelody = false;
        btn.classList.remove('playing');
        btn.querySelector('span').innerText = 'Sweet Chimes';
    } else {
        isPlayingMelody = true;
        btn.classList.add('playing');
        btn.querySelector('span').innerText = 'Playing...';
        
        // Play first note instantly
        playLullabyNote();
        // Play notes at a random interval between 1.5s and 2.5s
        const scheduleNextNote = () => {
            if (!isPlayingMelody) return;
            playLullabyNote();
            const nextTime = Math.random() * 1200 + 1300; // 1.3 to 2.5s
            chimeInterval = setTimeout(scheduleNextNote, nextTime);
        };
        scheduleNextNote();
    }
}

// Attach listener to audio toggle button
document.getElementById('audioToggleBtn').addEventListener('click', toggleMelody);


// 5. Hug Mechanism
const bunnyReplies = [
    "He's waiting for your hugs... 🥺",
    "Okay, that feels slightly nice... 😳",
    "Hmm, maybe a little more? 🫣",
    "Your warmth is breaking my shields! 🫠",
    "Ahhh, I'm almost smiling! 🙈",
    "My heart is fully melted! Ask me the final question! ❤️"
];

function sendHug() {
    if (angerLevel <= 0) return;
    
    hugCount++;
    angerLevel -= 20; // 5 hugs to fully melt
    if (angerLevel < 0) angerLevel = 0;
    
    // Update UI
    document.getElementById('hug-count').innerText = hugCount;
    document.getElementById('anger-val').innerText = angerLevel;
    document.getElementById('anger-fill').style.width = `${angerLevel}%`;
    
    // Reply messages
    const replyIndex = Math.min(Math.floor((100 - angerLevel) / 20), bunnyReplies.length - 1);
    document.getElementById('bunny-reaction').innerText = bunnyReplies[replyIndex];
    
    // Play sweet bubble sound
    playSynthesizedSound('hug');
    
    // Create floating heart explosion from click position
    const btn = document.getElementById('hugBtn');
    const rect = btn.getBoundingClientRect();
    spawnFloatingHeart(rect.left + rect.width / 2, rect.top);
    
    if (angerLevel === 0) {
        document.getElementById('nextToDecision').style.display = 'inline-flex';
        document.getElementById('hugBtn').disabled = true;
        document.getElementById('tickleBtn').disabled = true;
        
        // Flash the decision button
        document.getElementById('nextToDecision').style.animation = 'pulseLove 1s infinite alternate';
    }
}

function tickleBunny() {
    playSynthesizedSound('tickle');
    
    const reaction = document.getElementById('bunny-reaction');
    const tickleGiggle = [
        "Aha stop! It tickles! 😆",
        "Hehehe you know my weakness! 😂",
        "Nooo! Don't tickle the sad bunny! 🌸",
        "Pffft okay, okay! I giggled! 🤭"
    ];
    reaction.innerText = tickleGiggle[Math.floor(Math.random() * tickleGiggle.length)];
    
    // Spawn sparkle particles
    const btn = document.getElementById('tickleBtn');
    const rect = btn.getBoundingClientRect();
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            spawnFloatingHeart(
                rect.left + Math.random() * rect.width, 
                rect.top, 
                '✨'
            );
        }, i * 80);
    }
}

function spawnFloatingHeart(x, y, char = '❤️') {
    const heart = document.createElement('div');
    heart.classList.add('floating-heart');
    heart.innerText = char;
    heart.style.left = `${x}px`;
    heart.style.top = `${y}px`;
    
    // Random side drifting
    const drift = (Math.random() - 0.5) * 60; // -30px to 30px
    heart.style.setProperty('--drift', `${drift}px`);
    
    document.body.appendChild(heart);
    
    setTimeout(() => {
        heart.remove();
    }, 1500);
}


// 6. The Decision / No Button Runaway
const noButton = document.getElementById('noBtn');
const yesButton = document.getElementById('yesBtn');

const noTexts = [
    "No 😢",
    "Are you sure? 💔",
    "Pretty please? 🥺",
    "Think again... 🧐",
    "Click Yes! 👉❤️",
    "Oops! Missed me! 😜",
    "Not an option! 🚫",
    "Error 404: No not found"
];
let noClickCount = 0;

function moveNoButton() {
    const cardRect = document.querySelector('.main-card').getBoundingClientRect();
    
    // Move the button within the card boundary safely, or relative viewport
    // Let's place it absolutely inside the card or near the decision box
    const padding = 20;
    const maxX = cardRect.width - noButton.offsetWidth - padding * 2;
    const maxY = cardRect.height - noButton.offsetHeight - padding * 4;
    
    const randomX = Math.max(padding, Math.floor(Math.random() * maxX));
    const randomY = Math.max(padding, Math.floor(Math.random() * maxY));
    
    // Position it absolute relative to the card wrapper
    noButton.style.position = 'absolute';
    noButton.style.left = `${randomX}px`;
    noButton.style.top = `${randomY}px`;
    
    // Change the text to something playful
    noClickCount++;
    noButton.innerText = noTexts[noClickCount % noTexts.length];
    
    // Increase size of yes button as penalty/encouragement!
    const currentScale = 1 + (noClickCount * 0.12);
    yesButton.style.transform = `scale(${currentScale})`;
    
    // Soft sound effect
    playSynthesizedSound('chime-soft');
}

// Register hover and touch events for the 'No' button
noButton.addEventListener('mouseover', moveNoButton);
noButton.addEventListener('touchstart', (e) => {
    e.preventDefault(); // Stop clicks on mobile
    moveNoButton();
});


// 7. Accept Apology (Success)
function acceptApology() {
    playSynthesizedSound('success');
    
    // Hide decision box and subtitle
    document.querySelector('.decision-box').style.display = 'none';
    document.getElementById('decision-subtitle').style.display = 'none';
    
    // Show success panel
    const successMsg = document.getElementById('success-message');
    successMsg.style.display = 'block';
    
    // Celebrate with massive particle explosion
    triggerConfettiExplosion();
}

function triggerConfettiExplosion() {
    const emojis = ['🎉', '❤️', '💖', '🥰', '🎈', '✨', '🌸'];
    const count = 60;
    
    for (let i = 0; i < count; i++) {
        setTimeout(() => {
            const x = window.innerWidth / 2 + (Math.random() - 0.5) * 200;
            const y = window.innerHeight / 2 + (Math.random() - 0.5) * 100;
            const char = emojis[Math.floor(Math.random() * emojis.length)];
            
            const heart = document.createElement('div');
            heart.classList.add('floating-heart');
            heart.innerText = char;
            heart.style.left = `${x}px`;
            heart.style.top = `${y}px`;
            heart.style.fontSize = `${Math.random() * 24 + 16}px`;
            
            document.body.appendChild(heart);
            
            setTimeout(() => {
                heart.remove();
            }, 1500);
        }, Math.random() * 800);
    }
}

// 8. Initialize
window.addEventListener('DOMContentLoaded', () => {
    createBackgroundParticles();
});
