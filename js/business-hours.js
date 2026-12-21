/* =========================================================
   PAPPRITO WEBSITE
   BUSINESS HOURS
   ---------------------------------------------------------
   File:
   assets/js/business-hours.js

   Purpose:
   - Read Business Hours from HRIS Firestore
   - Read Special / Holiday Schedules
   - Display current hours in Header and Footer
   - Automatically show Open / Closed
   - Refresh status every minute

   FIREBASE PROJECT:
   papprito-orders
========================================================= */


/* =========================================================
   FIREBASE
========================================================= */

import {
    initializeApp,
    getApps
} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-app.js";

import {
    getFirestore,
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";


/* =========================================================
   PAPPRITO FIREBASE CONFIG
========================================================= */

const firebaseConfig = {

    apiKey:
        "AIzaSyAV9T5w_1azmPHIJcZpraXP06ITt7jHeuA",

    authDomain:
        "papprito-orders.firebaseapp.com",

    databaseURL:
        "https://papprito-orders-default-rtdb.firebaseio.com",

    projectId:
        "papprito-orders",

    storageBucket:
        "papprito-orders.firebasestorage.app",

    messagingSenderId:
        "831941801424",

    appId:
        "1:831941801424:web:40a99cdfb312dac2d275d5"

};


/* =========================================================
   INITIALIZE FIREBASE
========================================================= */

const app = getApps().length
    ? getApps()[0]
    : initializeApp(firebaseConfig);


/* =========================================================
   FIRESTORE
========================================================= */

const firestore = getFirestore(app);


/* =========================================================
   BRANCHES
========================================================= */

const BRANCHES = {

    rotunda:
        "PAPPRITO Rotunda Main",

    mahogany:
        "PAPPRITO Mahogany"

};


/* =========================================================
   DEFAULT BUSINESS HOURS
========================================================= */

const DEFAULT_BUSINESS_HOURS = {

    monday: {
        enabled: true,
        openingTime: "10:00",
        closingTime: "22:00"
    },

    tuesday: {
        enabled: true,
        openingTime: "10:00",
        closingTime: "22:00"
    },

    wednesday: {
        enabled: true,
        openingTime: "10:00",
        closingTime: "22:00"
    },

    thursday: {
        enabled: true,
        openingTime: "10:00",
        closingTime: "22:00"
    },

    friday: {
        enabled: true,
        openingTime: "10:00",
        closingTime: "22:00"
    },

    saturday: {
        enabled: true,
        openingTime: "10:00",
        closingTime: "22:00"
    },

    sunday: {
        enabled: false,
        openingTime: "10:00",
        closingTime: "22:00"
    }

};


/* =========================================================
   DAY NAMES
========================================================= */

const DAY_NAMES = [

    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday"

];


/* =========================================================
   GET CURRENT DAY
========================================================= */

function getCurrentDay() {

    const today = new Date();

    return DAY_NAMES[today.getDay()];

}


/* =========================================================
   GET CURRENT DATE
   FORMAT:
   YYYY-MM-DD
========================================================= */

function getCurrentDate() {

    const today = new Date();

    const year =
        today.getFullYear();

    const month =
        String(
            today.getMonth() + 1
        ).padStart(2, "0");

    const day =
        String(
            today.getDate()
        ).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


/* =========================================================
   FORMAT TIME
   24-HOUR → 12-HOUR
========================================================= */

function formatTime(time) {

    if (!time) {
        return "";
    }

    const parts =
        String(time).split(":");

    if (parts.length < 2) {
        return time;
    }

    let hour =
        Number(parts[0]);

    const minute =
        parts[1];

    const period =
        hour >= 12
            ? "PM"
            : "AM";

    hour =
        hour % 12;

    if (hour === 0) {
        hour = 12;
    }

    return `${hour}:${minute} ${period}`;

}


/* =========================================================
   FORMAT BUSINESS HOURS
========================================================= */

function formatBusinessHours(schedule) {

    if (!schedule) {

        return "Hours unavailable";

    }


    if (
        schedule.enabled === false
    ) {

        return "Closed Today";

    }


    if (
        !schedule.openingTime ||
        !schedule.closingTime
    ) {

        return "Hours unavailable";

    }


    return (
        `${formatTime(schedule.openingTime)} – ` +
        `${formatTime(schedule.closingTime)}`
    );

}


/* =========================================================
   LOAD BUSINESS HOURS FROM FIRESTORE
=========================================================

   HRIS LOCATION:

   systemSettings
       └── businessHours
           ├── rotunda
           └── mahogany
========================================================= */

async function getBusinessHours() {

    try {

        const businessHoursRef =
            doc(
                firestore,
                "systemSettings",
                "businessHours"
            );


        const snapshot =
            await getDoc(
                businessHoursRef
            );


        if (!snapshot.exists()) {

            console.warn(
                "⚠️ Business Hours document not found."
            );

            return null;

        }


        return snapshot.data();

    }

    catch (error) {

        console.error(
            "❌ Error loading Business Hours:",
            error
        );

        return null;

    }

}


/* =========================================================
   LOAD SPECIAL SCHEDULES
=========================================================

   HRIS LOCATION:

   systemSettings
       └── specialSchedules
           └── schedules
========================================================= */

async function getSpecialSchedules() {

    try {

        const specialSchedulesRef =
            doc(
                firestore,
                "systemSettings",
                "specialSchedules"
            );


        const snapshot =
            await getDoc(
                specialSchedulesRef
            );


        if (!snapshot.exists()) {

            return [];

        }


        const data =
            snapshot.data();


        if (
            !data ||
            !data.schedules
        ) {

            return [];

        }


        return Object.values(
            data.schedules
        );

    }

    catch (error) {

        console.error(
            "❌ Error loading Special Schedules:",
            error
        );

        return [];

    }

}


/* =========================================================
   FIND TODAY'S SPECIAL SCHEDULE
========================================================= */

function findTodaySpecialSchedule(
    schedules,
    branch
) {

    const today =
        getCurrentDate();


    if (!Array.isArray(schedules)) {

        return null;

    }


    /* =====================================================
       EXACT BRANCH HAS PRIORITY
    ===================================================== */

    const exactBranch =
        schedules.find(
            schedule =>

                schedule &&

                schedule.date === today &&

                schedule.branch === branch
        );


    if (exactBranch) {

        return exactBranch;

    }


    /* =====================================================
       ALL BRANCHES
    ===================================================== */

    const allBranches =
        schedules.find(
            schedule =>

                schedule &&

                schedule.date === today &&

                schedule.branch === "all"
        );


    if (allBranches) {

        return allBranches;

    }


    return null;

}


/* =========================================================
   GET BRANCH SCHEDULE
========================================================= */

function getBranchSchedule(
    businessHours,
    branch
) {

    if (
        businessHours &&
        businessHours[branch]
    ) {

        return businessHours[branch];

    }


    return DEFAULT_BUSINESS_HOURS;

}


/* =========================================================
   GET TODAY REGULAR SCHEDULE
========================================================= */

function getTodayRegularSchedule(
    businessHours,
    branch
) {

    const branchSchedule =
        getBranchSchedule(
            businessHours,
            branch
        );


    const today =
        getCurrentDay();


    return (

        branchSchedule[today] ||

        DEFAULT_BUSINESS_HOURS[today]

    );

}


/* =========================================================
   CONVERT TIME TO MINUTES
========================================================= */

function timeToMinutes(time) {

    if (!time) {

        return null;

    }


    const parts =
        String(time).split(":");


    if (parts.length < 2) {

        return null;

    }


    const hour =
        Number(parts[0]);

    const minute =
        Number(parts[1]);


    if (
        Number.isNaN(hour) ||
        Number.isNaN(minute)
    ) {

        return null;

    }


    return (
        hour * 60 +
        minute
    );

}


/* =========================================================
   CHECK CURRENT OPEN STATUS
========================================================= */

function isCurrentlyOpen(schedule) {

    if (
        !schedule ||
        schedule.enabled === false
    ) {

        return false;

    }


    const openingMinutes =
        timeToMinutes(
            schedule.openingTime
        );


    const closingMinutes =
        timeToMinutes(
            schedule.closingTime
        );


    if (
        openingMinutes === null ||
        closingMinutes === null
    ) {

        return false;

    }


    const now =
        new Date();


    const currentMinutes =
        now.getHours() * 60 +
        now.getMinutes();


    /* =====================================================
       NORMAL HOURS
       Example:
       10:00 → 22:00
    ===================================================== */

    if (
        closingMinutes >
        openingMinutes
    ) {

        return (

            currentMinutes >=
                openingMinutes &&

            currentMinutes <
                closingMinutes

        );

    }


    /* =====================================================
       OVERNIGHT HOURS
       Example:
       18:00 → 02:00
    ===================================================== */

    return (

        currentMinutes >=
            openingMinutes ||

        currentMinutes <
            closingMinutes

    );

}


/* =========================================================
   CREATE DISPLAY DATA
========================================================= */

function createBusinessHoursDisplay(
    regularSchedule,
    specialSchedule
) {

    let finalSchedule =
        regularSchedule;

    let special =
        false;


    /* =====================================================
       SPECIAL / HOLIDAY OVERRIDE
    ===================================================== */

    if (specialSchedule) {

        special = true;


        /* =================================================
           HOLIDAY CLOSED
        ================================================= */

        if (
            specialSchedule.type === "closed"
        ) {

            finalSchedule = {

                enabled: false,

                openingTime: "",

                closingTime: ""

            };

        }


        /* =================================================
           SPECIAL OPEN HOURS
        ================================================= */

        else if (
            specialSchedule.type === "open"
        ) {

            finalSchedule = {

                enabled: true,

                openingTime:
                    specialSchedule.openingTime,

                closingTime:
                    specialSchedule.closingTime

            };

        }

    }


    /* =====================================================
       DISPLAY HOURS
    ===================================================== */

    const hoursText =
        formatBusinessHours(
            finalSchedule
        );


    /* =====================================================
       DISPLAY STATUS
    ===================================================== */

    const currentlyOpen =
        isCurrentlyOpen(
            finalSchedule
        );


    let statusText = "";

    let statusClass = "";


    if (
        finalSchedule.enabled === false
    ) {

        statusText =
            "Closed";

        statusClass =
            "closed";

    }

    else if (
        currentlyOpen
    ) {

        statusText =
            "Open Now";

        statusClass =
            "open";

    }

    else {

        statusText =
            "Closed Now";

        statusClass =
            "closed";

    }


    return {

        hoursText,

        statusText,

        statusClass,

        special,

        specialName:
            specialSchedule?.name || ""

    };

}


/* =========================================================
   UPDATE HEADER
========================================================= */

function updateHeader(display) {

    const element =
        document.getElementById(
            "headerBusinessHours"
        );


    if (!element) {

        return;

    }


    element.innerHTML = `

        <i class="fa-solid fa-clock"></i>

        <span class="business-hours-text">
            ${display.hoursText}
        </span>

        <span
            class="business-hours-status ${display.statusClass}">
            ${display.statusText}
        </span>

    `;

}


/* =========================================================
   UPDATE FOOTER
========================================================= */

function updateFooter(display) {

    const element =
        document.getElementById(
            "footerBusinessHours"
        );


    if (!element) {

        return;

    }


    element.innerHTML = `

        <i class="fa-solid fa-clock"></i>

        <span class="business-hours-text">
            ${display.hoursText}
        </span>

        <span
            class="business-hours-status ${display.statusClass}">
            ${display.statusText}
        </span>

    `;

}


/* =========================================================
   WEBSITE BRANCH
=========================================================

   Homepage default:

   PAPPRITO Rotunda Main

   We can later make this dynamic depending on:
   - selected branch
   - branch page
   - reservation branch
   - user selection
========================================================= */

function getWebsiteBranch() {

    return "rotunda";

}


/* =========================================================
   LOAD AND DISPLAY BUSINESS HOURS
========================================================= */

async function loadBusinessHours() {

    try {

        const branch =
            getWebsiteBranch();


        /* =================================================
           LOAD BOTH FIRESTORE DOCUMENTS
        ================================================= */

        const [
            businessHours,
            specialSchedules
        ] = await Promise.all([

            getBusinessHours(),

            getSpecialSchedules()

        ]);


        /* =================================================
           REGULAR SCHEDULE
        ================================================= */

        const regularSchedule =
            getTodayRegularSchedule(
                businessHours,
                branch
            );


        /* =================================================
           SPECIAL / HOLIDAY SCHEDULE
        ================================================= */

        const specialSchedule =
            findTodaySpecialSchedule(
                specialSchedules,
                branch
            );


        /* =================================================
           CREATE FINAL DISPLAY
        ================================================= */

        const display =
            createBusinessHoursDisplay(
                regularSchedule,
                specialSchedule
            );


        /* =================================================
           UPDATE WEBSITE
        ================================================= */

        updateHeader(
            display
        );

        updateFooter(
            display
        );


        /* =================================================
           CONSOLE
        ================================================= */

        console.log(
            "✅ PAPPRITO Business Hours Loaded",
            {

                branch:
                    BRANCHES[branch],

                date:
                    getCurrentDate(),

                day:
                    getCurrentDay(),

                regularSchedule,

                specialSchedule,

                display

            }
        );


    }

    catch (error) {

        console.error(
            "❌ Business Hours failed:",
            error
        );


        /* =================================================
           FALLBACK
        ================================================= */

        const fallback = {

            hoursText:
                "Hours unavailable",

            statusText:
                "",

            statusClass:
                ""

        };


        updateHeader(
            fallback
        );

        updateFooter(
            fallback
        );

    }

}


/* =========================================================
   REFRESH EVERY MINUTE
========================================================= */

function startBusinessHoursRefresh() {

    setInterval(

        () => {

            loadBusinessHours();

        },

        60 * 1000

    );

}


/* =========================================================
   INITIALIZE
========================================================= */

function initializeBusinessHours() {

    loadBusinessHours();

    startBusinessHoursRefresh();

}


/* =========================================================
   DOM READY
========================================================= */

if (
    document.readyState === "loading"
) {

    document.addEventListener(
        "DOMContentLoaded",
        initializeBusinessHours
    );

}

else {

    initializeBusinessHours();

}


/* =========================================================
   GLOBAL API
========================================================= */

window.PAPPRITO_BUSINESS_HOURS = {

    loadBusinessHours,

    getBusinessHours,

    getSpecialSchedules,

    getCurrentDate,

    getCurrentDay,

    formatTime,

    formatBusinessHours,

    isCurrentlyOpen,

    BRANCHES

};


/* =========================================================
   CONNECTION LOG
========================================================= */

console.log(
    "✅ PAPPRITO Business Hours Module Loaded"
);
