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

async function startCamera() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        const videoElement = document.getElementById('webcam');
        if (videoElement) videoElement.srcObject = stream;
    } catch (err) {
        console.error("Error accessing camera: ", err);
    }
}

function initResultsPage() {
    const wpm = localStorage.getItem('lastWPM') || 0;
    const accuracy = localStorage.getItem('lastAccuracy') || 0;
    const currentScore = parseFloat(localStorage.getItem('overallScore')) || 0;
    const name = localStorage.getItem('playerName') || "Guest User";
    const course = localStorage.getItem('playerCourse') || "N/A";

    // Update Top Stats (Local)
    if(document.getElementById('final-wpm')) document.getElementById('final-wpm').innerText = wpm;
    if(document.getElementById('final-accuracy')) document.getElementById('final-accuracy').innerText = accuracy + "%";
    const overallDisplay = document.querySelector('.overall-score h1');
    if (overallDisplay) overallDisplay.innerText = currentScore.toFixed(2);
    
    const nameDisplay = document.querySelector('.user-info h2');
    if (nameDisplay) nameDisplay.innerText = name;

    // --- FIREBASE LEADERBOARD LOGIC ---
    const rowContainer = document.getElementById('data-rows');
    const statusContainer = document.getElementById('leaderboard-text');

    db.collection("typingLeaderboard")
        .orderBy("score", "desc") // Sort by highest score
        .limit(5)                 // Only get top 5
        .get()
        .then((querySnapshot) => {
            let leaderboardData = [];
            let html = "";
            let rank = 1;
            let madeLeaderboard = false;

            querySnapshot.forEach((doc) => {
                const data = doc.data();
                leaderboardData.push(data);

                // Check if current user is in this top 5 list
                if (data.name === name && Math.abs(data.score - currentScore) < 0.01) {
                    madeLeaderboard = true;
                }

                html += `
                    <div class="entry-row">
                        <span class="col-no">${rank}.</span>
                        <span class="col-name">${data.name || "Anonymous"}</span>
                        <span class="col-wpm">${data.wpm || 0}</span>
                        <span class="col-acc">${data.accuracy || 0}%</span>
                        <span class="col-score">${parseFloat(data.score).toFixed(2)}</span>
                    </div>
                `;
                rank++;
            });

            // Update Table
            if (rowContainer) {
                rowContainer.innerHTML = html || '<div class="entry-row">NO SCORES YET</div>';
            }

            // Update Status Text
            if (statusContainer) {
                statusContainer.innerHTML = madeLeaderboard 
                    ? 'YOU GOT IN THE <span class="sub-title">LEADERBOARD</span>' 
                    : 'THANKS FOR <span class="sub-title">PLAYING</span>';
            }
        })
        .catch((error) => {
            console.error("Error loading Firebase leaderboard: ", error);
        });
}

window.onload = () => {
    startCamera();
    initResultsPage();
};