/* =========================================================
   PAPPRITO HRIS
   RECEIVING RESERVATION
   RESERVATIONS JAVASCRIPT
========================================================= */


/* =========================================================
   GLOBAL VARIABLES
========================================================= */

let reservationsData = [];

let filteredReservations = [];

let currentReservation = null;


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
    function(){

        console.log(
            "🚀 PAPPRITO HRIS Reservations starting..."
        );


        /* ---------------------------------------------
           GET DOM ELEMENTS
        --------------------------------------------- */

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


        /* ---------------------------------------------
           EVENT LISTENERS
        --------------------------------------------- */

        setupEvents();


        /* ---------------------------------------------
           CHECK FIREBASE
        --------------------------------------------- */

        initializeReservations();

    }
);


/* =========================================================
   SETUP EVENTS
========================================================= */

function setupEvents(){

    if(reservationSearch){

        reservationSearch.addEventListener(
            "input",
            applyFilters
        );

    }


    if(statusFilter){

        statusFilter.addEventListener(
            "change",
            applyFilters
        );

    }


    if(branchFilter){

        branchFilter.addEventListener(
            "change",
            applyFilters
        );

    }


    if(dateFilter){

        dateFilter.addEventListener(
            "change",
            applyFilters
        );

    }


    if(clearFilters){

        clearFilters.addEventListener(
            "click",
            function(){

                if(reservationSearch){
                    reservationSearch.value = "";
                }

                if(statusFilter){
                    statusFilter.value = "all";
                }

                if(branchFilter){
                    branchFilter.value = "all";
                }

                if(dateFilter){
                    dateFilter.value = "";
                }

                applyFilters();

            }
        );

    }


    if(refreshReservations){

        refreshReservations.addEventListener(
            "click",
            function(){

                refreshReservations.classList.add(
                    "loading"
                );

                loadReservationsOnce();

                setTimeout(
                    function(){

                        refreshReservations.classList.remove(
                            "loading"
                        );

                    },
                    700
                );

            }
        );

    }


    if(closeReservationModal){

        closeReservationModal.addEventListener(
            "click",
            closeModal
        );

    }


    if(reservationModal){

        const overlay =
            reservationModal.querySelector(
                ".modal-overlay"
            );

        if(overlay){

            overlay.addEventListener(
                "click",
                closeModal
            );

        }

    }


    document.addEventListener(
        "keydown",
        function(event){

            if(
                event.key === "Escape"
            ){

                closeModal();

            }

        }
    );

}


/* =========================================================
   INITIALIZE RESERVATIONS
========================================================= */

function initializeReservations(){

    setConnectionStatus(
        "checking",
        "Checking Firebase..."
    );


    /* ---------------------------------------------
       CHECK FIREBASE SDK
    --------------------------------------------- */

    if(
        typeof firebase === "undefined"
    ){

        console.error(
            "❌ Firebase SDK is not loaded."
        );

        setConnectionStatus(
            "error",
            "Firebase SDK Error"
        );

        showConnectionError(
            "Firebase SDK is not loaded. Please check the Firebase script in receiving-reservation.html."
        );

        return;

    }


    /* ---------------------------------------------
       CHECK FIREBASE APP
    --------------------------------------------- */

    if(
        !firebase.apps ||
        !firebase.apps.length
    ){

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
       CHECK DATABASE
    --------------------------------------------- */

    let database;

    try{

        database =
            firebase.database();

    }catch(error){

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


    if(!database){

        console.error(
            "❌ Firebase database object is missing."
        );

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
        database.ref(
            ".info/connected"
        );


    connectionRef.on(
        "value",
        function(snapshot){

            const connected =
                snapshot.val() === true;


            console.log(
                "🔥 Firebase connection:",
                connected
            );


            if(connected){

                setConnectionStatus(
                    "connected",
                    "Connected"
                );

            }else{

                setConnectionStatus(
                    "offline",
                    "Offline"
                );

            }

        },
        function(error){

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
        database.ref(
            "reservations"
        );


    console.log(
        "📁 Firebase path:",
        "reservations"
    );


    /* ---------------------------------------------
       REALTIME LISTENER
    --------------------------------------------- */

    reservationRef.on(
        "value",
        function(snapshot){

            console.log(
                "📥 Reservations snapshot received."
            );


            console.log(
                "📊 Reservation exists:",
                snapshot.exists()
            );


            const data =
                snapshot.val();


            reservationsData = [];


            if(data){

                Object.keys(data).forEach(
                    function(key){

                        const reservation =
                            data[key] || {};


                        reservation._key =
                            key;


                        reservation.reservationId =
                            reservation.reservationId ||
                            key;


                        reservationsData.push(
                            reservation
                        );

                    }
                );

            }


            console.log(
                "📋 Total reservations loaded:",
                reservationsData.length
            );


            sortReservations();

            updateStatistics();

            applyFilters();


        },
        function(error){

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


    /* ---------------------------------------------
       INITIAL LOAD
    --------------------------------------------- */

    loadReservationsOnce();

}


/* =========================================================
   LOAD RESERVATIONS ONCE
========================================================= */

function loadReservationsOnce(){

    if(
        typeof firebase === "undefined"
    ){

        return;

    }


    if(
        !firebase.apps ||
        !firebase.apps.length
    ){

        return;

    }


    try{

        firebase
            .database()
            .ref("reservations")
            .once("value")
            .then(
                function(snapshot){

                    console.log(
                        "🔄 Manual reservation refresh completed."
                    );


                    const data =
                        snapshot.val();


                    if(!data){

                        reservationsData = [];

                    }else{

                        reservationsData = [];


                        Object.keys(data).forEach(
                            function(key){

                                const reservation =
                                    data[key] || {};


                                reservation._key =
                                    key;


                                reservation.reservationId =
                                    reservation.reservationId ||
                                    key;


                                reservationsData.push(
                                    reservation
                                );

                            }
                        );

                    }


                    sortReservations();

                    updateStatistics();

                    applyFilters();

                }
            )
            .catch(
                function(error){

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

    }catch(error){

        console.error(
            "❌ Refresh error:",
            error
        );

    }

}


/* =========================================================
   CONNECTION STATUS
========================================================= */

function setConnectionStatus(
    type,
    text
){

    if(!connectionStatus){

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


    const dot =
        connectionStatus.querySelector(
            ".status-dot"
        );


    if(dot){

        dot.classList.remove(
            "connected",
            "offline",
            "error",
            "checking"
        );

        dot.classList.add(
            type
        );

    }


    connectionStatus.innerHTML =
        '<span class="status-dot"></span>' +
        escapeHTML(text);

}


/* =========================================================
   CONNECTION ERROR DISPLAY
========================================================= */

function showConnectionError(
    message
){

    if(reservationTableBody){

        reservationTableBody.innerHTML = `

            <tr>

                <td
                    colspan="8"
                    class="loading-row error-row"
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


    if(reservationCards){

        reservationCards.innerHTML = `

            <div class="mobile-loading error-state">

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
){

    if(!error){

        return "Unknown Firebase error.";

    }


    if(
        error.code ===
        "PERMISSION_DENIED"
    ){

        return "Firebase permission denied. Please check your Realtime Database Rules.";

    }


    if(
        error.code ===
        "NETWORK_ERROR"
    ){

        return "Network error. Please check your internet connection.";

    }


    if(
        error.message
    ){

        return error.message;

    }


    return "Firebase could not read the reservations database.";

}


/* =========================================================
   SORT RESERVATIONS
========================================================= */

function sortReservations(){

    reservationsData.sort(
        function(a, b){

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
){

    if(!reservation){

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


    if(
        Number.isNaN(value)
    ){

        return 0;

    }


    return value;

}


/* =========================================================
   UPDATE STATISTICS
========================================================= */

function updateStatistics(){

    let pending = 0;
    let confirmed = 0;
    let today = 0;
    let total = reservationsData.length;


    const todayString =
        getTodayString();


    reservationsData.forEach(
        function(reservation){

            const status =
                String(
                    reservation.status ||
                    "Pending"
                );


            if(
                status === "Pending"
            ){

                pending++;

            }


            if(
                status === "Confirmed"
            ){

                confirmed++;

            }


            if(
                reservation.date ===
                todayString
            ){

                today++;

            }

        }
    );


    if(pendingCount){

        pendingCount.textContent =
            pending;

    }


    if(confirmedCount){

        confirmedCount.textContent =
            confirmed;

    }


    if(todayCount){

        todayCount.textContent =
            today;

    }


    if(totalCount){

        totalCount.textContent =
            total;

    }


    /* ---------------------------------------------
       UPDATE DASHBOARD BADGE
    --------------------------------------------- */

    const reservationBadge =
        window.parent.document
            ? document.getElementById(
                "reservationBadge"
            )
            : null;


    if(reservationBadge){

        reservationBadge.textContent =
            pending;

        if(pending > 0){

            reservationBadge.style.display =
                "inline-flex";

        }else{

            reservationBadge.style.display =
                "none";

        }

    }

}


/* =========================================================
   APPLY FILTERS
========================================================= */

function applyFilters(){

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
            function(reservation){

                /* -----------------------------------------
                   SEARCH
                ----------------------------------------- */

                if(search){

                    const searchable = [

                        reservation.fullname,

                        reservation.mobile,

                        reservation.email,

                        reservation.branch,

                        reservation.reservationId,

                        reservation._key

                    ]
                    .filter(Boolean)
                    .join(" ")
                    .toLowerCase();


                    if(
                        !searchable.includes(
                            search
                        )
                    ){

                        return false;

                    }

                }


                /* -----------------------------------------
                   STATUS
                ----------------------------------------- */

                if(
                    selectedStatus !==
                    "all"
                ){

                    const status =
                        reservation.status ||
                        "Pending";


                    if(
                        status !==
                        selectedStatus
                    ){

                        return false;

                    }

                }


                /* -----------------------------------------
                   BRANCH
                ----------------------------------------- */

                if(
                    selectedBranch !==
                    "all"
                ){

                    if(
                        reservation.branch !==
                        selectedBranch
                    ){

                        return false;

                    }

                }


                /* -----------------------------------------
                   DATE
                ----------------------------------------- */

                if(selectedDate){

                    if(
                        reservation.date !==
                        selectedDate
                    ){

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

function renderReservations(){

    updateResultCount();

    renderDesktopTable();

    renderMobileCards();

}


/* =========================================================
   RESULT COUNT
========================================================= */

function updateResultCount(){

    if(!resultCount){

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

function renderDesktopTable(){

    if(!reservationTableBody){

        return;

    }


    if(
        filteredReservations.length === 0
    ){

        reservationTableBody.innerHTML = `

            <tr>

                <td
                    colspan="8"
                    class="empty-row"
                >

                    <span class="material-icons">
                        event_busy
                    </span>

                    <strong>
                        No reservations found
                    </strong>

                    <small>
                        No reservation matches your current filters.
                    </small>

                </td>

            </tr>

        `;

        return;

    }


    reservationTableBody.innerHTML =
        filteredReservations
            .map(
                function(reservation){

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
){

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
        reservation.status ||
        "Pending";


    const key =
        reservation._key;


    return `

        <tr>

            <td>

                <div class="reservation-id">

                    <strong>
                        #${escapeHTML(
                            shortReservationId(id)
                        )}
                    </strong>

                    <small>
                        ${escapeHTML(
                            id
                        )}
                    </small>

                </div>

            </td>


            <td>

                <div class="customer-cell">

                    <strong>
                        ${escapeHTML(
                            name
                        )}
                    </strong>

                    <small>
                        ${escapeHTML(
                            reservation.mobile ||
                            ""
                        )}
                    </small>

                </div>

            </td>


            <td>

                <span class="branch-text">

                    ${escapeHTML(
                        branch
                    )}

                </span>

            </td>


            <td>

                ${escapeHTML(
                    date
                )}

            </td>


            <td>

                ${escapeHTML(
                    time
                )}

            </td>


            <td>

                <strong>
                    ${escapeHTML(
                        String(guests)
                    )}
                </strong>

            </td>


            <td>

                ${createStatusBadge(
                    status
                )}

            </td>


            <td>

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

            </td>

        </tr>

    `;

}


/* =========================================================
   MOBILE CARDS
========================================================= */

function renderMobileCards(){

    if(!reservationCards){

        return;

    }


    if(
        filteredReservations.length === 0
    ){

        reservationCards.innerHTML = `

            <div class="mobile-empty">

                <span class="material-icons">
                    event_busy
                </span>

                <strong>
                    No reservations found
                </strong>

                <small>
                    No reservation matches your current filters.
                </small>

            </div>

        `;

        return;

    }


    reservationCards.innerHTML =
        filteredReservations
            .map(
                function(reservation){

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
){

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
        reservation.status ||
        "Pending";


    return `

        <article class="reservation-card">

            <div class="card-top">

                <div>

                    <span class="card-label">
                        RESERVATION
                    </span>

                    <strong>
                        #${escapeHTML(
                            shortReservationId(id)
                        )}
                    </strong>

                </div>


                ${createStatusBadge(
                    status
                )}

            </div>


            <div class="card-customer">

                <span class="material-icons">
                    person
                </span>

                <div>

                    <strong>
                        ${escapeHTML(
                            name
                        )}
                    </strong>

                    <small>
                        ${escapeHTML(
                            reservation.mobile ||
                            ""
                        )}
                    </small>

                </div>

            </div>


            <div class="card-details">

                <div>

                    <span class="material-icons">
                        restaurant
                    </span>

                    <span>
                        ${escapeHTML(
                            branch
                        )}
                    </span>

                </div>


                <div>

                    <span class="material-icons">
                        calendar_today
                    </span>

                    <span>
                        ${escapeHTML(
                            formatDate(
                                reservation.date
                            )
                        )}
                    </span>

                </div>


                <div>

                    <span class="material-icons">
                        schedule
                    </span>

                    <span>
                        ${escapeHTML(
                            formatTime(
                                reservation.time
                            )
                        )}
                    </span>

                </div>


                <div>

                    <span class="material-icons">
                        groups
                    </span>

                    <span>
                        ${escapeHTML(
                            String(
                                reservation.guests ||
                                0
                            )
                        )}
                        guests
                    </span>

                </div>

            </div>


            <button
                type="button"
                class="card-view-button"
                onclick="viewReservation('${escapeAttribute(key)}')"
            >

                <span class="material-icons">
                    visibility
                </span>

                View Reservation

            </button>

        </article>

    `;

}


/* =========================================================
   STATUS BADGE
========================================================= */

function createStatusBadge(
    status
){

    const normalized =
        String(
            status ||
            "Pending"
        );


    const className =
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
    function(key){

        const reservation =
            reservationsData.find(
                function(item){

                    return item._key ===
                        key;

                }
            );


        if(!reservation){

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
){

    if(!reservationModal){

        return;

    }


    const id =
        reservation.reservationId ||
        reservation._key ||
        "-";


    if(reservationModalBody){

        reservationModalBody.innerHTML = `

            <div class="reservation-detail-grid">


                <div class="detail-item">

                    <span>
                        Reservation ID
                    </span>

                    <strong>
                        ${escapeHTML(
                            id
                        )}
                    </strong>

                </div>


                <div class="detail-item">

                    <span>
                        Status
                    </span>

                    ${createStatusBadge(
                        reservation.status ||
                        "Pending"
                    )}

                </div>


                <div class="detail-item">

                    <span>
                        Customer
                    </span>

                    <strong>
                        ${escapeHTML(
                            reservation.fullname ||
                            "-"
                        )}
                    </strong>

                </div>


                <div class="detail-item">

                    <span>
                        Mobile
                    </span>

                    <strong>
                        ${escapeHTML(
                            reservation.mobile ||
                            "-"
                        )}
                    </strong>

                </div>


                <div class="detail-item">

                    <span>
                        Email
                    </span>

                    <strong>
                        ${escapeHTML(
                            reservation.email ||
                            "-"
                        )}
                    </strong>

                </div>


                <div class="detail-item">

                    <span>
                        Branch
                    </span>

                    <strong>
                        ${escapeHTML(
                            reservation.branch ||
                            "-"
                        )}
                    </strong>

                </div>


                <div class="detail-item">

                    <span>
                        Reservation Date
                    </span>

                    <strong>
                        ${escapeHTML(
                            formatDate(
                                reservation.date
                            )
                        )}
                    </strong>

                </div>


                <div class="detail-item">

                    <span>
                        Reservation Time
                    </span>

                    <strong>
                        ${escapeHTML(
                            formatTime(
                                reservation.time
                            )
                        )}
                    </strong>

                </div>


                <div class="detail-item">

                    <span>
                        Guests
                    </span>

                    <strong>
                        ${escapeHTML(
                            String(
                                reservation.guests ||
                                0
                            )
                        )}
                    </strong>

                </div>


                <div class="detail-item full">

                    <span>
                        Message
                    </span>

                    <strong>
                        ${escapeHTML(
                            reservation.message ||
                            "No message provided."
                        )}
                    </strong>

                </div>


                <div class="detail-item full">

                    <span>
                        Submitted
                    </span>

                    <strong>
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


    if(reservationModalActions){

        reservationModalActions.innerHTML =
            createModalActions(
                reservation
            );

    }


    reservationModal.classList.add(
        "show"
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
){

    const status =
        reservation.status ||
        "Pending";


    const key =
        reservation._key;


    let buttons = "";


    if(status === "Pending"){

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


    if(status === "Confirmed"){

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

        `;

    }


    if(
        status === "Arrived" ||
        status === "Cancelled" ||
        status === "No Show"
    ){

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
    async function(
        key,
        newStatus
    ){

        if(!key){

            return;

        }


        if(
            typeof firebase ===
            "undefined"
        ){

            alert(
                "Firebase is not available."
            );

            return;

        }


        let confirmed = true;


        if(
            newStatus ===
            "Confirmed"
        ){

            confirmed =
                confirm(
                    "Confirm this reservation?"
                );

        }


        if(
            newStatus ===
            "Cancelled"
        ){

            confirmed =
                confirm(
                    "Cancel this reservation?"
                );

        }


        if(
            newStatus ===
            "Arrived"
        ){

            confirmed =
                confirm(
                    "Mark this customer as Arrived?"
                );

        }


        if(
            newStatus ===
            "No Show"
        ){

            confirmed =
                confirm(
                    "Mark this reservation as No Show?"
                );

        }


        if(!confirmed){

            return;

        }


        try{

            await firebase
                .database()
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


            const updatedReservation =
                reservationsData.find(
                    function(item){

                        return item._key ===
                            key;

                    }
                );


            if(updatedReservation){

                updatedReservation.status =
                    newStatus;

            }


            updateStatistics();

            applyFilters();


            if(
                currentReservation &&
                currentReservation._key === key
            ){

                currentReservation.status =
                    newStatus;


                openModal(
                    currentReservation
                );

            }


        }catch(error){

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
    function(){

        closeModal();

    };


function closeModal(){

    if(!reservationModal){

        return;

    }


    reservationModal.classList.remove(
        "show"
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

function getTodayString(){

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
){

    if(!dateString){

        return "-";

    }


    const date =
        new Date(
            dateString +
            "T00:00:00"
        );


    if(
        Number.isNaN(
            date.getTime()
        )
    ){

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
){

    if(!timeString){

        return "-";

    }


    const parts =
        String(
            timeString
        ).split(
            ":"
        );


    if(parts.length < 2){

        return timeString;

    }


    let hour =
        parseInt(
            parts[0],
            10
        );


    const minute =
        parts[1];


    if(
        Number.isNaN(hour)
    ){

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
){

    if(
        reservation.timestamp
    ){

        const date =
            new Date(
                reservation.timestamp
            );


        if(
            !Number.isNaN(
                date.getTime()
            )
        ){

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


    if(
        reservation.createdAt
    ){

        const date =
            new Date(
                reservation.createdAt
            );


        if(
            !Number.isNaN(
                date.getTime()
            )
        ){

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
){

    const value =
        String(
            id ||
            ""
        );


    if(
        value.length <= 10
    ){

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
){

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
){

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

window.PAPPRITO_RESERVATIONS =
    {

        getAll:
            function(){

                return reservationsData;

            },

        getFiltered:
            function(){

                return filteredReservations;

            },

        reload:
            function(){

                loadReservationsOnce();

            }

    };


console.log(
    "✅ PAPPRITO HRIS reservations.js loaded."
);
