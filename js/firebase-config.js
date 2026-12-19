/* =========================================================
   PAPPRITO HRIS
   FIREBASE CONFIGURATION
========================================================= */

const firebaseConfig = {

    apiKey: "AIzaSyAV9T5w_1azmPHIJcZpraXP06ITt7jHEuA",

    authDomain: "papprito-orders.firebaseapp.com",

    databaseURL: "https://papprito-orders-default-rtdb.firebaseio.com",

    projectId: "papprito-orders",

    storageBucket: "papprito-orders.firebasestorage.app",

    messagingSenderId: "831941801424",

    appId: "1:831941801424:web:40a99cdfb312dac2d275d5"

};


/* =========================================================
   INITIALIZE FIREBASE
========================================================= */

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}


/* =========================================================
   GLOBAL REALTIME DATABASE
========================================================= */

const db = firebase.database();


/* =========================================================
   CONNECTION LOG
========================================================= */

console.log("✅ PAPPRITO HRIS Firebase Connected");
