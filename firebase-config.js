// Firebase configuration
const firebaseConfig = {
    databaseURL: "https://acee-fc97f-default-rtdb.asia-southeast1.firebasedatabase.app/"
};

// Initialize Firebase (using CDN approach for browser compatibility)
window.firebaseConfig = firebaseConfig;

// This will be initialized when Firebase SDK is loaded
window.initializeFirebase = function() {
    return new Promise((resolve) => {
        if (typeof firebase !== 'undefined' && firebase.apps.length === 0) {
            firebase.initializeApp(firebaseConfig);
            window.firebaseDatabase = firebase.database();
            console.log('Firebase initialized successfully');
        }
        resolve();
    });
};
