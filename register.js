document.addEventListener('DOMContentLoaded', () => {
    
    // --- Firebase Configuration ---
    // IMPORTANT: Replace this with your actual Firebase config object
    const firebaseConfig = {
        apiKey: "YOUR_API_KEY",
        authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
        projectId: "YOUR_PROJECT_ID",
        storageBucket: "YOUR_PROJECT_ID.appspot.com",
        messagingSenderId: "YOUR_SENDER_ID",
        appId: "YOUR_APP_ID"
    };

    // Initialize Firebase
    try {
        firebase.initializeApp(firebaseConfig);
    } catch (e) {
        console.error("Firebase initialization failed. Make sure you've replaced the placeholder config.", e);
    }
    const db = firebase.firestore();

    // --- Form Logic ---
    const registrationForm = document.getElementById('registration-form');
    const membersContainer = document.getElementById('team-members-container');
    const submitBtn = document.getElementById('submit-btn');

    // Dynamically create input fields for 5 team members
    for (let i = 1; i <= 5; i++) {
        const memberFields = `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-cod-grey/20 pt-4 first:border-t-0 first:pt-0">
                <input type="text" name="memberName${i}" placeholder="Member ${i} Name" class="form-input" required>
                <input type="text" name="memberWhatsapp${i}" placeholder="Member ${i} WhatsApp Number" class="form-input" required>
            </div>
        `;
        membersContainer.innerHTML += memberFields;
    }

    // Handle form submission
    registrationForm.addEventListener('submit', (e) => {
        e.preventDefault();
        submitBtn.disabled = true;
        submitBtn.textContent = 'SUBMITTING...';

        const formData = new FormData(registrationForm);
        const teamData = {
            teamName: formData.get('teamName'),
            captain: {
                name: formData.get('captainName'),
                email: formData.get('captainEmail'),
                studentId: formData.get('captainStudentId'),
            },
            members: [],
            status: 'registered', // You can use this for admin tracking
            registrationDate: new Date().toISOString()
        };

        for (let i = 1; i <= 5; i++) {
            teamData.members.push({
                name: formData.get(`memberName${i}`),
                whatsapp: formData.get(`memberWhatsapp${i}`)
            });
        }

        // Save data to Firestore
        db.collection("teams").add(teamData)
            .then((docRef) => {
                console.log("Document written with ID: ", docRef.id);
                alert(`Team "${teamData.teamName}" has been successfully registered! You will receive a confirmation email shortly.`);
                registrationForm.reset();
            })
            .catch((error) => {
                console.error("Error adding document: ", error);
                alert("There was an error with your registration. Please check the console and try again.");
            })
            .finally(() => {
                submitBtn.disabled = false;
                submitBtn.textContent = 'SUBMIT REGISTRATION';
            });
    });
});
