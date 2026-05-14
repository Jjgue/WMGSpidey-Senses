document.addEventListener('DOMContentLoaded', () => {
    const firebaseConfig = {
        apiKey: "AIzaSyAOuYQEa358AzJkE3854rPWPVDYYUSdpJc",
        authDomain: "spidey-senses.firebaseapp.com",
        projectId: "spidey-senses",
        storageBucket: "spidey-senses.firebasestorage.app",
        messagingSenderId: "494789848317",
        appId: "1:494789848317:web:1f860be7b81aeb8c886294",
        measurementId: "G-7H7L6TTCNK"
    };

    firebase.initializeApp(firebaseConfig);
    const db = firebase.firestore();

    const startBtn = document.getElementById('start-btn');
    const adminTrigger = document.getElementById('admin-trigger');
    const adminModal = document.getElementById('admin-modal');
    const closeBtn = document.getElementById('close-btn');
    const resetBtn = document.getElementById('reset-btn');
    const passwordInput = document.getElementById('admin-password');

    if (startBtn) {
        startBtn.addEventListener('click', (e) => {
            e.preventDefault(); 

            const nameInput = document.getElementById('user-name');
            const courseInput = document.getElementById('user-course');

            if (nameInput.value.trim() && courseInput.value.trim()) {
                localStorage.setItem('playerName', nameInput.value);
                localStorage.setItem('playerCourse', courseInput.value);
                window.location.href = "html/typing.html";
            } else {
                alert("Please fill in both fields!");
            }
        });
    }

    if (adminTrigger) {
        adminTrigger.addEventListener('click', () => {
            adminModal.style.display = 'block';
        });
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            adminModal.style.display = 'none';
            passwordInput.value = '';
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', async () => {
            const password = passwordInput.value;

            if (password === "WMGYouthtopi4") {
                if (confirm("Are you sure? This will wipe all scores from the CLOUD!")) {
                    try {
                        const snapshot = await db.collection("typingLeaderboard").get();
                        const batch = db.batch();

                        snapshot.docs.forEach((doc) => {
                            batch.delete(doc.ref);
                        });

                        await batch.commit();
                        localStorage.removeItem('typingLeaderboard');

                        alert("Cloud Leaderboard has been wiped clean.");
                        adminModal.style.display = 'none';
                        passwordInput.value = '';
                    } catch (error) {
                        console.error("Error wiping leaderboard: ", error);
                        alert("Failed to wipe leaderboard. Check console for details.");
                    }
                }
            } else {
                alert("Access Denied: Incorrect Password");
            }
        });
    }

    window.addEventListener('click', (event) => {
        if (event.target == adminModal) {
            adminModal.style.display = 'none';
        }
    });
});