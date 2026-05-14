const snippets = [
    `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    Webmasters Guild, Spidey-Senses
    </title>
     <link rel="stylesheet" href="TypingGame.css">
</head>`,

    `public class SpideySense {
    private String experience="It's very Fun!";
    public void display() {
        System.out.println(experience);
        System.out.println(experience + "I'd play it again!);
    }
}`,

    `SELECT name, wpm, accuracy
FROM Leaderboard
WHERE (top_five = true) AND (accuracy * wpm > 2500)
ORDER BY (overall_score * 1.25) DESC
LIMIT 5;`,

`const names = members.map(m => m.name);
const topFive = names.slice(0, 5);
console.log("Webmaster Guild:");
console.log(topFive);`,

`.spidey-sense-container {
    display: flex;
    flex-direction: column;
    padding: clamp(10px, 5vw, 30px);
    border: 2px solid var(--primary-color);
}`,

`interface GigabitEthernet0/0
description Link_To_Webmasters_Guild
ip address 172.14.15.1 255.255.255.0
ipv6 address 2001:DB8:A::1/64`

];

let currentIndex = parseInt(sessionStorage.getItem('snippetIndex')) || 0;
const targetText = snippets[currentIndex];
sessionStorage.setItem('snippetIndex', (currentIndex + 1) % snippets.length);

const textDisplay = document.getElementById('text-display');
const hiddenInput = document.getElementById('hidden-input');
const wpmDisplay = document.getElementById('wpm');
const accuracyDisplay = document.getElementById('accuracy');
const timerDisplay = document.getElementById('timer');
const countdownOverlay = document.getElementById('countdown-overlay');
const countdownText = document.getElementById('countdown-text');

let startTime = null;
let timeLeft = 40;
let timerInterval = null;
let isFinished = false;

const firebaseConfig = {
    apiKey: "AIzaSyAOuYQEa358AzJkE3854rPWPVDYYUSdpJc",
    authDomain: "spidey-senses.firebaseapp.com",
    projectId: "spidey-senses",
    storageBucket: "spidey-senses.firebasestorage.app",
    messagingSenderId: "494789848317",
    appId: "1:494789848317:web:1f860be7b81aeb8c886294",
    measurementId: "G-7H7L6TTCNK"
  };

  // Initialize Firebase connection
  firebase.initializeApp(firebaseConfig);
  
  // Create the 'db' variable for your .js files
  const db = firebase.firestore();

function init() {
textDisplay.style.fontSize = '20px'; 
    textDisplay.style.lineHeight = '1.5';
    textDisplay.innerHTML = targetText.split('').map(char => {
        return `<span class="char">${char}</span>`;
    }).join('');
    
    const firstChar = textDisplay.querySelector('.char');
    if (firstChar) firstChar.classList.add('active');

    runCountdown();
}

function runCountdown() {
    let count = 3;
    hiddenInput.disabled = true;

    const interval = setInterval(() => {
        if (count > 0) {
            countdownText.innerText = count;
        } else if (count === 0) {
            countdownText.innerText = "GO!";
        } else {
            clearInterval(interval);
            countdownOverlay.classList.add('hidden');
            hiddenInput.disabled = false;
            hiddenInput.focus();
            
            startTime = new Date();
            startTimer();
        }
        count--;
    }, 1000);
}

function startTimer() {
    timerInterval = setInterval(() => {
        timeLeft--;
        timerDisplay.innerText = timeLeft;

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            finishTest();
        }
    }, 1000);
}
function finishTest() {
    isFinished = true;
    hiddenInput.disabled = true;
    timerDisplay.innerText = "0";

    const finalWPM = wpmDisplay.innerText;
    const finalAccuracy = accuracyDisplay.innerText;
    const overallScore = parseFloat(((finalWPM * (finalAccuracy / 100))).toFixed(2));
    const playerName = localStorage.getItem('playerName') || "Guest";

    // Save to local storage first so the results page has data regardless of Firebase
    localStorage.setItem('lastWPM', finalWPM);
    localStorage.setItem('lastAccuracy', finalAccuracy);
    localStorage.setItem('overallScore', overallScore);

    // Check if Firebase 'db' exists before trying to use it
    if (typeof db !== 'undefined') {
        db.collection("typingLeaderboard").add({
            name: playerName,
            wpm: parseInt(finalWPM),
            accuracy: parseInt(finalAccuracy),
            score: overallScore,
            date: new Date().toLocaleDateString(),
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        })
        .then(() => {
            console.log("Score saved to Firebase!");
            window.location.href = "../html/result.html"; 
        })
        .catch((error) => {
            console.error("Firebase Error: ", error);
            // Fallback: Redirect even if Firebase fails
            window.location.href = "../html/result.html"; 
        });
    } else {
        console.error("Firebase 'db' is not defined. Check your script tags!");
        // If no Firebase, just go to results page using local data
        window.location.href = "../html/result.html";
    }
}

window.addEventListener('click', () => {
    if (!isFinished && !hiddenInput.disabled) hiddenInput.focus();
});

hiddenInput.addEventListener('keydown', (e) => {
    if (isFinished) return;
    
    if (e.key === 'Enter') {
        e.preventDefault();
        const currentInput = hiddenInput.value;
        const nextCharIndex = currentInput.length;
        const remainingText = targetText.slice(nextCharIndex);
        const match = remainingText.match(/^(\n\s*)/);

        if (match) {
            hiddenInput.value += match[0];
            hiddenInput.dispatchEvent(new Event('input'));
        }
    }
});

hiddenInput.addEventListener('input', () => {
    if (isFinished) return;

    const inputVal = hiddenInput.value.split('');
    const charSpans = textDisplay.querySelectorAll('.char');
    let correctChars = 0;

    charSpans.forEach((span, index) => {
        const char = inputVal[index];
        span.classList.remove('active');

        if (char == null) {
            span.classList.remove('correct', 'incorrect');
        } else if (char === span.innerText) {
            span.classList.add('correct');
            span.classList.remove('incorrect');
            correctChars++;
        } else {
            span.classList.add('incorrect');
            span.classList.remove('correct');
        }
    });

    if (inputVal.length < charSpans.length) {
        charSpans[inputVal.length].classList.add('active');
    }

    updateStats(inputVal.length, correctChars);

    if (inputVal.length >= targetText.length) {
        clearInterval(timerInterval);
        finishTest();
    }
});

function updateStats(totalTyped, correctChars) {
    if (totalTyped > 0) {
        // Change targetText.length to make it progress-based
        const acc = Math.floor((correctChars / targetText.length) * 100);
        accuracyDisplay.innerText = acc;
    }


    if (startTime) {
        const now = new Date();
        const timeElapsedSec = (now - startTime) / 1000;
        
        if (timeElapsedSec > 1) {
            const timeElapsedMin = timeElapsedSec / 60;
            const wpm = Math.round((totalTyped / 5) / timeElapsedMin);
            wpmDisplay.innerText = wpm > 0 ? wpm : 0;
        } else {
            wpmDisplay.innerText = 0;
        }
    }
}

init();