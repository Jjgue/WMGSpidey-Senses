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
        videoElement.srcObject = stream;
    } catch (err) {
        console.error("Error accessing camera: ", err);
    }
}

function loadStats() {
    const wpm = localStorage.getItem('lastWPM') || 0;
    const accuracy = localStorage.getItem('lastAccuracy') || 0;
    const overall = parseFloat(localStorage.getItem('overallScore')) || 0;
    
    const name = localStorage.getItem('playerName') || "Guest User";
    const course = localStorage.getItem('playerCourse') || "N/A";

    document.getElementById('final-wpm').innerText = wpm;
    document.getElementById('final-accuracy').innerText = accuracy + "%";
    
    const overallDisplay = document.querySelector('.overall-score h1');
    if (overallDisplay) {
        overallDisplay.innerText = overall.toFixed(2);
    }
    
    document.querySelector('.user-info h2').innerText = name;
    document.querySelector('.user-info p').innerText = course;

    checkLeaderboardStatus(overall);
}
async function checkLeaderboardStatus(currentScore) {
    const statusContainer = document.getElementById('leaderboard-text');
    const name = localStorage.getItem('playerName') || "Guest User";

    if (!statusContainer) return;

    try {
        // We fetch the top 5 scores directly from Firebase to see if you are there
        const querySnapshot = await db.collection("typingLeaderboard")
            .orderBy("score", "desc")
            .limit(5)
            .get();

        let isLeaderboard = false;

        querySnapshot.forEach((doc) => {
            const data = doc.data();
            // Check if the name and score match your current session
            if (data.name === name && Math.abs(data.score - currentScore) < 0.01) {
                isLeaderboard = true;
            }
        });

        if (isLeaderboard) {
            statusContainer.innerHTML = 'YOU GOT IN THE <span class="sub-title">LEADERBOARD</span>';
        } else {
            statusContainer.innerHTML = 'THANKS FOR <span class="sub-title">PLAYING</span>';
        }
    } catch (error) {
        console.error("Error checking Firebase status: ", error);
        statusContainer.innerHTML = 'THANKS FOR <span class="sub-title">PLAYING</span>';
    }
}
startCamera();
loadStats();