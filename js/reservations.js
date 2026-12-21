/* =========================================================
   PAPPRITO HRIS
   RECEIVING RESERVATION
   RESERVATIONS JAVASCRIPT
   VERSION 2.0
========================================================= */


/* =========================================================
   GLOBAL VARIABLES
========================================================= */

let reservationsData = [];
let filteredReservations = [];
let currentReservation = null;

let reservationsDatabase = null;
let reservationsListenerAttached = false;


/* =========================================================
   DOM ELEMENTS
========================================================= */

let connectionStatus;
let reservationSearch;
let statusFilter;
let branchFilter;
let dateFilter;
let clearFilters;
let refreshReservations;

let pendingCount;
let confirmedCount;
let todayCount;
let totalCount;

let resultCount;
let reservationTableBody;
let reservationCards;

let reservationModal;
let closeReservationModal;
let reservationModalBody;
let reservationModalActions;


/* =========================================================
   INITIALIZE
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        console.log(
            "🚀 PAPPRITO HRIS Reservations starting..."
        );

        getReservationElements();

        setupEvents();

        initializeReservations();

    }
);


/* =========================================================
   GET DOM ELEMENTS
========================================================= */

function getReservationElements() {

    connectionStatus =
        document.getElementById(
            "connectionStatus"
        );

    reservationSearch =
        document.getElementById(
            "reservationSearch"
        );

    statusFilter =
        document.getElementById(
            "statusFilter"
        );

    branchFilter =
        document.getElementById(
            "branchFilter"
        );

    dateFilter =
        document.getElementById(
            "dateFilter"
        );

    clearFilters =
        document.getElementById(
            "clearFilters"
        );

    refreshReservations =
        document.getElementById(
            "refreshReservations"
        );


    pendingCount =
        document.getElementById(
            "pendingCount"
        );

    confirmedCount =
        document.getElementById(
            "confirmedCount"
        );

    todayCount =
        document.getElementById(
            "todayCount"
        );

    totalCount =
        document.getElementById(
            "totalCount"
        );


    resultCount =
        document.getElementById(
            "resultCount"
        );

    reservationTableBody =
        document.getElementById(
            "reservationTableBody"
        );

    reservationCards =
        document.getElementById(
            "reservationCards"
        );


    reservationModal =
        document.getElementById(
            "reservationModal"
        );

    closeReservationModal =
        document.getElementById(
            "closeReservationModal"
        );

    reservationModalBody =
        document.getElementById(
            "reservationModalBody"
        );

    reservationModalActions =
        document.getElementById(
            "reservationModalActions"
        );

}


/* =========================================================
   SETUP EVENTS
========================================================= */

function setupEvents() {

    if (reservationSearch) {

        reservationSearch.addEventListener(
            "input",
            applyFilters
        );

    }


    if (statusFilter) {

        statusFilter.addEventListener(
            "change",
            applyFilters
        );

    }


    if (branchFilter) {

        branchFilter.addEventListener(
            "change",
            applyFilters
        );

    }


    if (dateFilter) {

        dateFilter.addEventListener(
            "change",
            applyFilters
        );

    }


    if (clearFilters) {

        clearFilters.addEventListener(
            "click",
            function () {

                if (reservationSearch) {
                    reservationSearch.value = "";
                }

                if (statusFilter) {
                    statusFilter.value = "all";
                }

                if (branchFilter) {
                    branchFilter.value = "all";
                }

                if (dateFilter) {
                    dateFilter.value = "";
                }

                applyFilters();

            }
        );

    }


    if (refreshReservations) {

        refreshReservations.addEventListener(
            "click",
            function () {

                refreshReservations.classList.add(
                    "loading"
                );

                loadReservationsOnce();

                setTimeout(
                    function () {

                        refreshReservations.classList.remove(
                            "loading"
                        );

                    },
                    700
                );

            }
        );

    }


    if (closeReservationModal) {

        closeReservationModal.addEventListener(
            "click",
            closeModal
        );

    }


    if (reservationModal) {

        const overlay =
            reservationModal.querySelector(
                ".modal-overlay"
            );

        if (overlay) {

            overlay.addEventListener(
                "click",
                closeModal
            );

        }

    }


    document.addEventListener(
        "keydown",
        function (event) {

            if (
                event.key === "Escape"
            ) {

                closeModal();

            }

        }
    );

}


/* =========================================================
   INITIALIZE RESERVATIONS
========================================================= */

function initializeReservations() {

    setConnectionStatus(
        "checking",
        "Checking Firebase..."
    );


    /* ---------------------------------------------
       CHECK FIREBASE SDK
    --------------------------------------------- */

    if (
        typeof firebase === "undefined"
    ) {

        console.error(
            "❌ Firebase SDK is not loaded."
        );

        setConnectionStatus(
            "error",
            "Firebase SDK Error"
        );

        showConnectionError(
            "Firebase SDK is not loaded. Please check the Firebase script."
        );

        return;

    }


    /* ---------------------------------------------
       CHECK FIREBASE APP
    --------------------------------------------- */

    if (
        !firebase.apps ||
        !firebase.apps.length
    ) {

        console.error(
            "❌ Firebase App is not initialized."
        );

        setConnectionStatus(
            "error",
            "Firebase Not Initialized"
        );

        showConnectionError(
            "Firebase is not initialized. Please check firebase-config.js."
        );

        return;

    }


    /* ---------------------------------------------
       DATABASE
    --------------------------------------------- */

    try {

        reservationsDatabase =
            firebase.database();

    } catch (error) {

        console.error(
            "❌ Firebase Database Error:",
            error
        );

        setConnectionStatus(
            "error",
            "Database Error"
        );

        showConnectionError(
            "Unable to initialize Firebase Realtime Database."
        );

        return;

    }


    if (!reservationsDatabase) {

        setConnectionStatus(
            "error",
            "Database Missing"
        );

        showConnectionError(
            "Firebase Realtime Database is unavailable."
        );

        return;

    }


    console.log(
        "✅ Firebase SDK loaded."
    );

    console.log(
        "✅ Firebase App initialized."
    );

    console.log(
        "✅ Firebase Database initialized."
    );


    /* ---------------------------------------------
       CONNECTION MONITOR
    --------------------------------------------- */

    const connectionRef =
        reservationsDatabase.ref(
            ".info/connected"
        );


    connectionRef.on(
        "value",
        function (snapshot) {

            const connected =
                snapshot.val() === true;


            if (connected) {

                setConnectionStatus(
                    "connected",
                    "Connected"
                );

            } else {

                setConnectionStatus(
                    "offline",
                    "Offline"
                );

            }

        },
        function (error) {

            console.error(
                "❌ Connection monitor error:",
                error
            );

            setConnectionStatus(
                "error",
                "Connection Error"
            );

        }
    );


    /* ---------------------------------------------
       RESERVATION REFERENCE
    --------------------------------------------- */

    const reservationRef =
        reservationsDatabase.ref(
            "reservations"
        );


    console.log(
        "📁 Firebase path: reservations"
    );


    /* ---------------------------------------------
       REALTIME LISTENER
    --------------------------------------------- */

    if (!reservationsListenerAttached) {

        reservationsListenerAttached = true;

        reservationRef.on(
            "value",
            function (snapshot) {

                console.log(
                    "📥 Reservations snapshot received."
                );


                reservationsData =
                    normalizeReservations(
                        snapshot.val()
                    );


                console.log(
                    "📋 Total reservations loaded:",
                    reservationsData.length
                );


                sortReservations();

                updateStatistics();

                applyFilters();

            },
            function (error) {

                console.error(
                    "❌ Firebase reservation read error:",
                    error
                );

                setConnectionStatus(
                    "error",
                    "Database Error"
                );

                showConnectionError(
                    getFirebaseErrorMessage(
                        error
                    )
                );

            }
        );

    }


    /* ---------------------------------------------
       INITIAL LOAD
    --------------------------------------------- */

    loadReservationsOnce();

}


/* =========================================================
   NORMALIZE RESERVATIONS
========================================================= */

function normalizeReservations(data) {

    const result = [];


    if (!data) {

        return result;

    }


    Object.keys(data).forEach(
        function (key) {

            const raw =
                data[key] || {};


            const reservation = {
                ...raw
            };


            reservation._key =
                key;


            reservation.firebaseKey =
                key;


            reservation.reservationId =
                reservation.reservationId ||
                key;


            reservation.status =
                normalizeStatus(
                    reservation.status
                );


            result.push(
                reservation
            );

        }
    );


    return result;

}


/* =========================================================
   NORMALIZE STATUS
========================================================= */

function normalizeStatus(status) {

    const value =
        String(
            status ||
            "Pending"
        )
        .trim()
        .toLowerCase();


    if (value === "pending") {
        return "Pending";
    }

    if (value === "confirmed") {
        return "Confirmed";
    }

    if (value === "arrived") {
        return "Arrived";
    }

    if (
        value === "cancelled" ||
        value === "canceled"
    ) {
        return "Cancelled";
    }

    if (
        value === "no show" ||
        value === "no-show" ||
        value === "noshow"
    ) {
        return "No Show";
    }


    return status || "Pending";

}


/* =========================================================
   LOAD RESERVATIONS ONCE
========================================================= */

function loadReservationsOnce() {

    if (!reservationsDatabase) {

        if (
            typeof firebase === "undefined" ||
            !firebase.apps ||
            !firebase.apps.length
        ) {

            return;

        }

        try {

            reservationsDatabase =
                firebase.database();

        } catch (error) {

            console.error(
                "❌ Database initialization error:",
                error
            );

            return;

        }

    }


    reservationsDatabase
        .ref("reservations")
        .once("value")
        .then(
            function (snapshot) {

                console.log(
                    "🔄 Manual reservation refresh completed."
                );


                reservationsData =
                    normalizeReservations(
                        snapshot.val()
                    );


                sortReservations();

                updateStatistics();

                applyFilters();

            }
        )
        .catch(
            function (error) {

                console.error(
                    "❌ Manual reservation load error:",
                    error
                );

                showConnectionError(
                    getFirebaseErrorMessage(
                        error
                    )
                );

            }
        );

}


/* =========================================================
   CONNECTION STATUS
========================================================= */

function setConnectionStatus(
    type,
    text
) {

    if (!connectionStatus) {

        return;

    }


    connectionStatus.classList.remove(
        "connected",
        "offline",
        "error",
        "checking"
    );


    connectionStatus.classList.add(
        type
    );


    connectionStatus.innerHTML =
        `
        <span class="status-dot"></span>
        ${escapeHTML(text)}
        `;

}


/* =========================================================
   CONNECTION ERROR DISPLAY
========================================================= */

function showConnectionError(
    message
) {

    if (reservationTableBody) {

        reservationTableBody.innerHTML = `

            <tr>

                <td
                    colspan="8"
                    class="loading-row"
                >

                    <span class="material-icons">
                        error_outline
                    </span>

                    <div>

                        <strong>
                            Unable to load reservations
                        </strong>

                        <small>
                            ${escapeHTML(message)}
                        </small>

                    </div>

                </td>

            </tr>

        `;

    }


    if (reservationCards) {

        reservationCards.innerHTML = `

            <div class="mobile-loading">

                <span class="material-icons">
                    error_outline
                </span>

                <div>

                    <strong>
                        Unable to load reservations
                    </strong>

                    <small>
                        ${escapeHTML(message)}
                    </small>

                </div>

            </div>

        `;

    }

}


/* =========================================================
   FIREBASE ERROR MESSAGE
========================================================= */

function getFirebaseErrorMessage(
    error
) {

    if (!error) {

        return "Unknown Firebase error.";

    }


    if (
        error.code ===
        "PERMISSION_DENIED"
    ) {

        return "Firebase permission denied. Please check your Realtime Database Rules.";

    }


    if (
        error.code ===
        "NETWORK_ERROR"
    ) {

        return "Network error. Please check your internet connection.";

    }


    if (error.message) {

        return error.message;

    }


    return "Firebase could not read the reservations database.";

}


/* =========================================================
   SORT RESERVATIONS
========================================================= */

function sortReservations() {

    reservationsData.sort(
        function (a, b) {

            const dateA =
                getReservationDateTime(
                    a
                );


            const dateB =
                getReservationDateTime(
                    b
                );


            return dateA - dateB;

        }
    );

}


/* =========================================================
   GET RESERVATION DATE TIME
========================================================= */

function getReservationDateTime(
    reservation
) {

    if (!reservation) {

        return 0;

    }


    const date =
        reservation.date || "";


    const time =
        reservation.time || "00:00";


    const value =
        new Date(
            `${date}T${time}`
        ).getTime();


    if (
        Number.isNaN(value)
    ) {

        return 0;

    }


    return value;

}


/* =========================================================
   UPDATE STATISTICS
========================================================= */

function updateStatistics() {

    let pending = 0;
    let confirmed = 0;
    let today = 0;


    const total =
        reservationsData.length;


    const todayString =
        getTodayString();


    reservationsData.forEach(
        function (reservation) {

            const status =
                normalizeStatus(
                    reservation.status
                );


            if (
                status === "Pending"
            ) {

                pending++;

            }


            if (
                status === "Confirmed"
            ) {

                confirmed++;

            }


            if (
                reservation.date ===
                todayString
            ) {

                today++;

            }

        }
    );


    if (pendingCount) {

        pendingCount.textContent =
            pending;

    }


    if (confirmedCount) {

        confirmedCount.textContent =
            confirmed;

    }


    if (todayCount) {

        todayCount.textContent =
            today;

    }


    if (totalCount) {

        totalCount.textContent =
            total;

    }


    /* ---------------------------------------------
       OPTIONAL DASHBOARD BADGE
    --------------------------------------------- */

    const reservationBadge =
        document.getElementById(
            "reservationBadge"
        );


    if (reservationBadge) {

        reservationBadge.textContent =
            pending;


        reservationBadge.style.display =
            pending > 0
                ? "inline-flex"
                : "none";

    }

}


/* =========================================================
   APPLY FILTERS
========================================================= */

function applyFilters() {

    const search =
        reservationSearch
            ? reservationSearch.value
                .trim()
                .toLowerCase()
            : "";


    const selectedStatus =
        statusFilter
            ? statusFilter.value
            : "all";


    const selectedBranch =
        branchFilter
            ? branchFilter.value
            : "all";


    const selectedDate =
        dateFilter
            ? dateFilter.value
            : "";


    filteredReservations =
        reservationsData.filter(
            function (reservation) {

                /* -----------------------------------------
                   SEARCH
                ----------------------------------------- */

                if (search) {

                    const searchable = [

                        reservation.fullname,

                        reservation.mobile,

                        reservation.email,

                        reservation.branch,

                        reservation.reservationId,

                        reservation._key,

                        reservation.message

                    ]
                    .filter(Boolean)
                    .join(" ")
                    .toLowerCase();


                    if (
                        !searchable.includes(
                            search
                        )
                    ) {

                        return false;

                    }

                }


                /* -----------------------------------------
                   STATUS
                ----------------------------------------- */

                if (
                    selectedStatus !==
                    "all"
                ) {

                    const status =
                        normalizeStatus(
                            reservation.status
                        );


                    if (
                        status !==
                        selectedStatus
                    ) {

                        return false;

                    }

                }


                /* -----------------------------------------
                   BRANCH
                ----------------------------------------- */

                if (
                    selectedBranch !==
                    "all"
                ) {

                    if (
                        reservation.branch !==
                        selectedBranch
                    ) {

                        return false;

                    }

                }


                /* -----------------------------------------
                   DATE
                ----------------------------------------- */

                if (selectedDate) {

                    if (
                        reservation.date !==
                        selectedDate
                    ) {

                        return false;

                    }

                }


                return true;

            }
        );


    renderReservations();

}


/* =========================================================
   RENDER RESERVATIONS
========================================================= */

function renderReservations() {

    updateResultCount();

    renderDesktopTable();

    renderMobileCards();

}


/* =========================================================
   RESULT COUNT
========================================================= */

function updateResultCount() {

    if (!resultCount) {

        return;

    }


    const count =
        filteredReservations.length;


    resultCount.textContent =
        count === 1
            ? "1 reservation"
            : `${count} reservations`;

}


/* =========================================================
   DESKTOP TABLE
========================================================= */

function renderDesktopTable() {

    if (!reservationTableBody) {

        return;

    }


    if (
        filteredReservations.length === 0
    ) {

        reservationTableBody.innerHTML = `

            <tr>

                <td
                    colspan="8"
                    class="empty-row"
                >

                    <div class="empty-state">

                        <span class="material-icons">
                            event_busy
                        </span>

                        <strong>
                            No reservations found
                        </strong>

                        <p>
                            No reservation matches your current filters.
                        </p>

                    </div>

                </td>

            </tr>

        `;

        return;

    }


    reservationTableBody.innerHTML =
        filteredReservations
            .map(
                function (reservation) {

                    return createTableRow(
                        reservation
                    );

                }
            )
            .join("");

}


/* =========================================================
   CREATE TABLE ROW
========================================================= */

function createTableRow(
    reservation
) {

    const id =
        reservation.reservationId ||
        reservation._key ||
        "-";


    const name =
        reservation.fullname ||
        "Unknown Customer";


    const branch =
        reservation.branch ||
        "-";


    const date =
        formatDate(
            reservation.date
        );


    const time =
        formatTime(
            reservation.time
        );


    const guests =
        reservation.guests ||
        0;


    const status =
        normalizeStatus(
            reservation.status
        );


    const key =
        reservation._key;


    return `

        <tr>

            <td>

                <div>

                    <span class="reservation-id">

                        #${escapeHTML(
                            shortReservationId(id)
                        )}

                    </span>

                </div>

            </td>


            <td>

                <div>

                    <div class="customer-name">

                        ${escapeHTML(
                            name
                        )}

                    </div>

                    <div class="customer-contact">

                        ${escapeHTML(
                            reservation.mobile ||
                            "-"
                        )}

                    </div>

                </div>

            </td>


            <td>

                <div class="branch-name">

                    ${escapeHTML(
                        branch
                    )}

                </div>

            </td>


            <td>

                <span class="reservation-date">

                    ${escapeHTML(
                        date
                    )}

                </span>

            </td>


            <td>

                <span class="reservation-time">

                    ${escapeHTML(
                        time
                    )}

                </span>

            </td>


            <td>

                <span class="guest-count">

                    <span class="material-icons">
                        groups
                    </span>

                    ${escapeHTML(
                        String(guests)
                    )}

                </span>

            </td>


            <td>

                ${createStatusBadge(
                    status
                )}

            </td>


            <td>

                <div class="action-group">

                    <button
                        type="button"
                        class="action-button view"
                        onclick="viewReservation('${escapeAttribute(key)}')"
                    >

                        <span class="material-icons">
                            visibility
                        </span>

                        View

                    </button>


                    ${createTableActionButtons(
                        reservation
                    )}

                </div>

            </td>

        </tr>

    `;

}


/* =========================================================
   TABLE ACTION BUTTONS
========================================================= */

function createTableActionButtons(
    reservation
) {

    const status =
        normalizeStatus(
            reservation.status
        );


    const key =
        reservation._key;


    let html = "";


    if (
        status === "Pending"
    ) {

        html += `

            <button
                type="button"
                class="action-button confirm"
                onclick="updateReservationStatus('${escapeAttribute(key)}','Confirmed')"
            >

                <span class="material-icons">
                    check
                </span>

                Confirm

            </button>


            <button
                type="button"
                class="action-button cancel"
                onclick="updateReservationStatus('${escapeAttribute(key)}','Cancelled')"
            >

                <span class="material-icons">
                    close
                </span>

                Cancel

            </button>

        `;

    }


    if (
        status === "Confirmed"
    ) {

        html += `

            <button
                type="button"
                class="action-button arrived"
                onclick="updateReservationStatus('${escapeAttribute(key)}','Arrived')"
            >

                <span class="material-icons">
                    how_to_reg
                </span>

                Arrived

            </button>


            <button
                type="button"
                class="action-button no-show"
                onclick="updateReservationStatus('${escapeAttribute(key)}','No Show')"
            >

                <span class="material-icons">
                    person_off
                </span>

                No Show

            </button>

        `;

    }


    return html;

}


/* =========================================================
   MOBILE CARDS
========================================================= */

function renderMobileCards() {

    if (!reservationCards) {

        return;

    }


    if (
        filteredReservations.length === 0
    ) {

        reservationCards.innerHTML = `

            <div class="empty-state">

                <span class="material-icons">
                    event_busy
                </span>

                <strong>
                    No reservations found
                </strong>

                <p>
                    No reservation matches your current filters.
                </p>

            </div>

        `;

        return;

    }


    reservationCards.innerHTML =
        filteredReservations
            .map(
                function (reservation) {

                    return createMobileCard(
                        reservation
                    );

                }
            )
            .join("");

}


/* =========================================================
   CREATE MOBILE CARD
========================================================= */

function createMobileCard(
    reservation
) {

    const id =
        reservation.reservationId ||
        reservation._key ||
        "-";


    const key =
        reservation._key;


    const name =
        reservation.fullname ||
        "Unknown Customer";


    const branch =
        reservation.branch ||
        "-";


    const status =
        normalizeStatus(
            reservation.status
        );


    return `

        <article class="reservation-card">

            <div class="reservation-card-top">

                <div>

                    <div class="reservation-card-id">

                        RESERVATION

                    </div>

                    <div class="reservation-card-name">

                        #${escapeHTML(
                            shortReservationId(id)
                        )}

                    </div>

                </div>


                ${createStatusBadge(
                    status
                )}

            </div>


            <div class="reservation-card-contact">

                <div class="customer-name">

                    ${escapeHTML(
                        name
                    )}

                </div>

                <div class="customer-contact">

                    ${escapeHTML(
                        reservation.mobile ||
                        "-"
                    )}

                </div>

            </div>


            <div class="reservation-card-details">


                <div class="reservation-card-detail">

                    <span class="reservation-card-detail-label">
                        Branch
                    </span>

                    <span class="reservation-card-detail-value">

                        ${escapeHTML(
                            branch
                        )}

                    </span>

                </div>


                <div class="reservation-card-detail">

                    <span class="reservation-card-detail-label">
                        Date
                    </span>

                    <span class="reservation-card-detail-value">

                        ${escapeHTML(
                            formatDate(
                                reservation.date
                            )
                        )}

                    </span>

                </div>


                <div class="reservation-card-detail">

                    <span class="reservation-card-detail-label">
                        Time
                    </span>

                    <span class="reservation-card-detail-value">

                        ${escapeHTML(
                            formatTime(
                                reservation.time
                            )
                        )}

                    </span>

                </div>


                <div class="reservation-card-detail">

                    <span class="reservation-card-detail-label">
                        Guests
                    </span>

                    <span class="reservation-card-detail-value">

                        ${escapeHTML(
                            String(
                                reservation.guests ||
                                0
                            )
                        )}

                        Guests

                    </span>

                </div>


            </div>


            <div class="reservation-card-actions">

                <button
                    type="button"
                    class="action-button view"
                    onclick="viewReservation('${escapeAttribute(key)}')"
                >

                    <span class="material-icons">
                        visibility
                    </span>

                    View

                </button>


                ${createMobileActionButtons(
                    reservation
                )}

            </div>

        </article>

    `;

}


/* =========================================================
   MOBILE ACTION BUTTONS
========================================================= */

function createMobileActionButtons(
    reservation
) {

    const status =
        normalizeStatus(
            reservation.status
        );


    const key =
        reservation._key;


    let html = "";


    if (
        status === "Pending"
    ) {

        html += `

            <button
                type="button"
                class="action-button confirm"
                onclick="updateReservationStatus('${escapeAttribute(key)}','Confirmed')"
            >

                <span class="material-icons">
                    check
                </span>

                Confirm

            </button>

        `;

    }


    if (
        status === "Confirmed"
    ) {

        html += `

            <button
                type="button"
                class="action-button arrived"
                onclick="updateReservationStatus('${escapeAttribute(key)}','Arrived')"
            >

                <span class="material-icons">
                    how_to_reg
                </span>

                Arrived

            </button>

        `;

    }


    return html;

}


/* =========================================================
   STATUS BADGE
========================================================= */

function createStatusBadge(
    status
) {

    const normalized =
        normalizeStatus(
            status
        );


    let className =
        normalized
            .toLowerCase()
            .replace(
                /\s+/g,
                "-"
            );


    return `

        <span
            class="status-badge ${escapeAttribute(
                className
            )}"
        >

            ${escapeHTML(
                normalized
            )}

        </span>

    `;

}


/* =========================================================
   VIEW RESERVATION
========================================================= */

window.viewReservation =
    function (key) {

        const reservation =
            reservationsData.find(
                function (item) {

                    return item._key ===
                        key;

                }
            );


        if (!reservation) {

            console.error(
                "Reservation not found:",
                key
            );

            return;

        }


        currentReservation =
            reservation;


        openModal(
            reservation
        );

    };


/* =========================================================
   OPEN MODAL
========================================================= */

function openModal(
    reservation
) {

    if (!reservationModal) {

        return;

    }


    const id =
        reservation.reservationId ||
        reservation._key ||
        "-";


    if (reservationModalBody) {

        reservationModalBody.innerHTML = `

            <div class="detail-grid">


                <div class="detail-item">

                    <span class="detail-label">
                        Reservation ID
                    </span>

                    <strong class="detail-value">
                        ${escapeHTML(
                            id
                        )}
                    </strong>

                </div>


                <div class="detail-item">

                    <span class="detail-label">
                        Status
                    </span>

                    ${createStatusBadge(
                        reservation.status
                    )}

                </div>


                <div class="detail-item">

                    <span class="detail-label">
                        Customer
                    </span>

                    <strong class="detail-value">
                        ${escapeHTML(
                            reservation.fullname ||
                            "-"
                        )}
                    </strong>

                </div>


                <div class="detail-item">

                    <span class="detail-label">
                        Mobile
                    </span>

                    <strong class="detail-value">
                        ${escapeHTML(
                            reservation.mobile ||
                            "-"
                        )}
                    </strong>

                </div>


                <div class="detail-item">

                    <span class="detail-label">
                        Email
                    </span>

                    <strong class="detail-value">
                        ${escapeHTML(
                            reservation.email ||
                            "-"
                        )}
                    </strong>

                </div>


                <div class="detail-item">

                    <span class="detail-label">
                        Branch
                    </span>

                    <strong class="detail-value">
                        ${escapeHTML(
                            reservation.branch ||
                            "-"
                        )}
                    </strong>

                </div>


                <div class="detail-item">

                    <span class="detail-label">
                        Reservation Date
                    </span>

                    <strong class="detail-value">
                        ${escapeHTML(
                            formatDate(
                                reservation.date
                            )
                        )}
                    </strong>

                </div>


                <div class="detail-item">

                    <span class="detail-label">
                        Reservation Time
                    </span>

                    <strong class="detail-value">
                        ${escapeHTML(
                            formatTime(
                                reservation.time
                            )
                        )}
                    </strong>

                </div>


                <div class="detail-item">

                    <span class="detail-label">
                        Guests
                    </span>

                    <strong class="detail-value">
                        ${escapeHTML(
                            String(
                                reservation.guests ||
                                0
                            )
                        )}
                    </strong>

                </div>


                <div class="detail-item full">

                    <span class="detail-label">
                        Message
                    </span>

                    <div class="detail-value detail-message">

                        ${escapeHTML(
                            reservation.message ||
                            "No message provided."
                        )}

                    </div>

                </div>


                <div class="detail-item full">

                    <span class="detail-label">
                        Submitted
                    </span>

                    <strong class="detail-value">

                        ${escapeHTML(
                            formatCreatedDate(
                                reservation
                            )
                        )}

                    </strong>

                </div>


            </div>

        `;

    }


    if (reservationModalActions) {

        reservationModalActions.innerHTML =
            createModalActions(
                reservation
            );

    }


    /* IMPORTANT:
       CSS uses .active
    */

    reservationModal.classList.add(
        "active"
    );


    reservationModal.setAttribute(
        "aria-hidden",
        "false"
    );


    document.body.classList.add(
        "modal-open"
    );

}


/* =========================================================
   MODAL ACTIONS
========================================================= */

function createModalActions(
    reservation
) {

    const status =
        normalizeStatus(
            reservation.status
        );


    const key =
        reservation._key;


    let buttons = "";


    if (
        status === "Pending"
    ) {

        buttons += `

            <button
                type="button"
                class="modal-action-button confirm"
                onclick="updateReservationStatus('${escapeAttribute(key)}','Confirmed')"
            >

                <span class="material-icons">
                    check_circle
                </span>

                Confirm Reservation

            </button>


            <button
                type="button"
                class="modal-action-button cancel"
                onclick="updateReservationStatus('${escapeAttribute(key)}','Cancelled')"
            >

                <span class="material-icons">
                    cancel
                </span>

                Cancel Reservation

            </button>

        `;

    }


    if (
        status === "Confirmed"
    ) {

        buttons += `

            <button
                type="button"
                class="modal-action-button arrived"
                onclick="updateReservationStatus('${escapeAttribute(key)}','Arrived')"
            >

                <span class="material-icons">
                    how_to_reg
                </span>

                Mark Arrived

            </button>


            <button
                type="button"
                class="modal-action-button no-show"
                onclick="updateReservationStatus('${escapeAttribute(key)}','No Show')"
            >

                <span class="material-icons">
                    person_off
                </span>

                Mark No Show

            </button>


            <button
                type="button"
                class="modal-action-button cancel"
                onclick="updateReservationStatus('${escapeAttribute(key)}','Cancelled')"
            >

                <span class="material-icons">
                    cancel
                </span>

                Cancel Reservation

            </button>

        `;

    }


    if (
        status === "Arrived" ||
        status === "Cancelled" ||
        status === "No Show"
    ) {

        buttons += `

            <div class="final-status-message">

                <span class="material-icons">
                    info
                </span>

                This reservation is already marked as

                <strong>
                    ${escapeHTML(
                        status
                    )}
                </strong>.

            </div>

        `;

    }


    buttons += `

        <button
            type="button"
            class="modal-action-button close"
            onclick="closeModal()"
        >

            <span class="material-icons">
                close
            </span>

            Close

        </button>

    `;


    return buttons;

}


/* =========================================================
   UPDATE RESERVATION STATUS
========================================================= */

window.updateReservationStatus =
    async function (
        key,
        newStatus
    ) {

        if (!key) {

            return;

        }


        if (!reservationsDatabase) {

            alert(
                "Firebase database is not available."
            );

            return;

        }


        let confirmed = true;


        if (
            newStatus === "Confirmed"
        ) {

            confirmed =
                confirm(
                    "Confirm this reservation?"
                );

        }


        if (
            newStatus === "Cancelled"
        ) {

            confirmed =
                confirm(
                    "Cancel this reservation?"
                );

        }


        if (
            newStatus === "Arrived"
        ) {

            confirmed =
                confirm(
                    "Mark this customer as Arrived?"
                );

        }


        if (
            newStatus === "No Show"
        ) {

            confirmed =
                confirm(
                    "Mark this reservation as No Show?"
                );

        }


        if (!confirmed) {

            return;

        }


        try {

            await reservationsDatabase
                .ref(
                    "reservations/" +
                    key
                )
                .update({

                    status:
                        newStatus,

                    updatedAt:
                        new Date()
                            .toISOString(),

                    updatedTimestamp:
                        firebase.database
                            .ServerValue
                            .TIMESTAMP

                });


            console.log(
                "✅ Reservation updated:",
                key,
                newStatus
            );


            /* -----------------------------------------
               LOCAL UPDATE
            ----------------------------------------- */

            const updatedReservation =
                reservationsData.find(
                    function (item) {

                        return item._key ===
                            key;

                    }
                );


            if (updatedReservation) {

                updatedReservation.status =
                    newStatus;

            }


            updateStatistics();

            applyFilters();


            /* -----------------------------------------
               UPDATE MODAL
            ----------------------------------------- */

            const current =
                reservationsData.find(
                    function (item) {

                        return item._key ===
                            key;

                    }
                );


            if (current) {

                currentReservation =
                    current;

                openModal(
                    current
                );

            }

        } catch (error) {

            console.error(
                "❌ Failed to update reservation:",
                error
            );


            alert(
                "Unable to update reservation.\n\n" +
                getFirebaseErrorMessage(
                    error
                )
            );

        }

    };


/* =========================================================
   CLOSE MODAL
========================================================= */

window.closeModal =
    function () {

        closeModal();

    };


function closeModal() {

    if (!reservationModal) {

        return;

    }


    reservationModal.classList.remove(
        "active"
    );


    reservationModal.setAttribute(
        "aria-hidden",
        "true"
    );


    document.body.classList.remove(
        "modal-open"
    );


    currentReservation =
        null;

}


/* =========================================================
   TODAY
========================================================= */

function getTodayString() {

    const now =
        new Date();


    const year =
        now.getFullYear();


    const month =
        String(
            now.getMonth() + 1
        ).padStart(
            2,
            "0"
        );


    const day =
        String(
            now.getDate()
        ).padStart(
            2,
            "0"
        );


    return `${year}-${month}-${day}`;

}


/* =========================================================
   FORMAT DATE
========================================================= */

function formatDate(
    dateString
) {

    if (!dateString) {

        return "-";

    }


    const date =
        new Date(
            dateString +
            "T00:00:00"
        );


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return dateString;

    }


    return date.toLocaleDateString(
        "en-US",
        {
            month: "short",
            day: "numeric",
            year: "numeric"
        }
    );

}


/* =========================================================
   FORMAT TIME
========================================================= */

function formatTime(
    timeString
) {

    if (!timeString) {

        return "-";

    }


    const parts =
        String(
            timeString
        ).split(
            ":"
        );


    if (
        parts.length < 2
    ) {

        return timeString;

    }


    let hour =
        parseInt(
            parts[0],
            10
        );


    const minute =
        parts[1];


    if (
        Number.isNaN(hour)
    ) {

        return timeString;

    }


    const suffix =
        hour >= 12
            ? "PM"
            : "AM";


    hour =
        hour % 12 ||
        12;


    return `${hour}:${minute} ${suffix}`;

}


/* =========================================================
   FORMAT CREATED DATE
========================================================= */

function formatCreatedDate(
    reservation
) {

    if (
        reservation.timestamp
    ) {

        const timestamp =
            Number(
                reservation.timestamp
            );


        if (
            !Number.isNaN(timestamp)
        ) {

            const date =
                new Date(
                    timestamp
                );


            if (
                !Number.isNaN(
                    date.getTime()
                )
            ) {

                return date.toLocaleString(
                    "en-US",
                    {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        hour: "numeric",
                        minute: "2-digit"
                    }
                );

            }

        }

    }


    if (
        reservation.createdAt
    ) {

        const date =
            new Date(
                reservation.createdAt
            );


        if (
            !Number.isNaN(
                date.getTime()
            )
        ) {

            return date.toLocaleString(
                "en-US",
                {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    hour: "numeric",
                    minute: "2-digit"
                }
            );

        }

    }


    return "-";

}


/* =========================================================
   SHORT RESERVATION ID
========================================================= */

function shortReservationId(
    id
) {

    const value =
        String(
            id ||
            ""
        );


    if (
        value.length <= 10
    ) {

        return value;

    }


    return value.slice(
        -8
    );

}


/* =========================================================
   HTML ESCAPE
========================================================= */

function escapeHTML(
    value
) {

    return String(
        value ?? ""
    )
    .replace(
        /&/g,
        "&amp;"
    )
    .replace(
        /</g,
        "&lt;"
    )
    .replace(
        />/g,
        "&gt;"
    )
    .replace(
        /"/g,
        "&quot;"
    )
    .replace(
        /'/g,
        "&#039;"
    );

}


/* =========================================================
   ATTRIBUTE ESCAPE
========================================================= */

function escapeAttribute(
    value
) {

    return String(
        value ?? ""
    )
    .replace(
        /\\/g,
        "\\\\"
    )
    .replace(
        /'/g,
        "\\'"
    )
    .replace(
        /"/g,
        "&quot;"
    );

}


/* =========================================================
   GLOBAL DEBUG
========================================================= */

window.PAPPRITO_RESERVATIONS = {

    getAll:
        function () {

            return reservationsData;

        },


    getFiltered:
        function () {

            return filteredReservations;

        },


    reload:
        function () {

            loadReservationsOnce();

        },


    getCurrent:
        function () {

            return currentReservation;

        }

};


/* =========================================================
   FINAL LOG
========================================================= */

console.log(
    "✅ PAPPRITO HRIS reservations.js loaded successfully."
);
