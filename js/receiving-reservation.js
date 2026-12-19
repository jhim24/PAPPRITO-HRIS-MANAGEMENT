/* ==========================================================
   PAPPRITO HRIS
   File        : reservations.js
   Description : Receiving Reservation Module
   Version     : 1.0.0
========================================================== */


/* ==========================================================
   GLOBAL VARIABLES
========================================================== */

let reservations = [];

let filteredReservations = [];

let reservationsRef = null;

let reservationsListener = null;


/* ==========================================================
   DOM READY
========================================================== */

document.addEventListener(
    "DOMContentLoaded",
    function(){

        initializeReservationModule();

    }
);


/* ==========================================================
   INITIALIZE MODULE
========================================================== */

function initializeReservationModule(){

    /* ======================================================
       CHECK FIREBASE
    ====================================================== */

    if(
        typeof firebase ===
        "undefined"
    ){

        setConnectionStatus(
            "Firebase SDK not loaded",
            false
        );

        showReservationError(
            "Firebase SDK is not loaded."
        );

        return;

    }


    /* ======================================================
       CHECK FIREBASE INITIALIZATION
    ====================================================== */

    if(
        !firebase.apps ||
        firebase.apps.length === 0
    ){

        setConnectionStatus(
            "Firebase not connected",
            false
        );

        showReservationError(
            "Firebase has not been initialized."
        );

        return;

    }


    /* ======================================================
       INITIALIZE FIREBASE DATABASE
    ====================================================== */

    try{

        reservationsRef =
            firebase
                .database()
                .ref("reservations");


        setConnectionStatus(
            "Connected",
            true
        );


        listenToReservations();


    }catch(error){

        console.error(
            "Firebase initialization error:",
            error
        );


        setConnectionStatus(
            "Connection error",
            false
        );


        showReservationError(
            "Unable to connect to the reservation database."
        );

    }


    /* ======================================================
       EVENTS
    ====================================================== */

    setupReservationEvents();

}


/* ==========================================================
   SETUP EVENTS
========================================================== */

function setupReservationEvents(){

    /* ======================================================
       SEARCH
    ====================================================== */

    const searchInput =
        document.getElementById(
            "reservationSearch"
        );


    if(searchInput){

        searchInput.addEventListener(
            "input",
            function(){

                applyReservationFilters();

            }
        );

    }


    /* ======================================================
       STATUS FILTER
    ====================================================== */

    const statusFilter =
        document.getElementById(
            "statusFilter"
        );


    if(statusFilter){

        statusFilter.addEventListener(
            "change",
            function(){

                applyReservationFilters();

            }
        );

    }


    /* ======================================================
       BRANCH FILTER
    ====================================================== */

    const branchFilter =
        document.getElementById(
            "branchFilter"
        );


    if(branchFilter){

        branchFilter.addEventListener(
            "change",
            function(){

                applyReservationFilters();

            }
        );

    }


    /* ======================================================
       DATE FILTER
    ====================================================== */

    const dateFilter =
        document.getElementById(
            "dateFilter"
        );


    if(dateFilter){

        dateFilter.addEventListener(
            "change",
            function(){

                applyReservationFilters();

            }
        );

    }


    /* ======================================================
       CLEAR FILTERS
    ====================================================== */

    const clearFilters =
        document.getElementById(
            "clearFilters"
        );


    if(clearFilters){

        clearFilters.addEventListener(
            "click",
            clearReservationFilters
        );

    }


    /* ======================================================
       REFRESH
    ====================================================== */

    const refreshButton =
        document.getElementById(
            "refreshReservations"
        );


    if(refreshButton){

        refreshButton.addEventListener(
            "click",
            function(){

                applyReservationFilters();

            }
        );

    }


    /* ======================================================
       MODAL CLOSE
    ====================================================== */

    const closeModal =
        document.getElementById(
            "closeReservationModal"
        );


    if(closeModal){

        closeModal.addEventListener(
            "click",
            closeReservationModal
        );

    }


    /* ======================================================
       MODAL OVERLAY
    ====================================================== */

    const modal =
        document.getElementById(
            "reservationModal"
        );


    if(modal){

        const overlay =
            modal.querySelector(
                ".modal-overlay"
            );


        if(overlay){

            overlay.addEventListener(
                "click",
                closeReservationModal
            );

        }

    }


    /* ======================================================
       ESC KEY
    ====================================================== */

    document.addEventListener(
        "keydown",
        function(event){

            if(
                event.key ===
                "Escape"
            ){

                closeReservationModal();

            }

        }
    );

}


/* ==========================================================
   LISTEN TO RESERVATIONS
========================================================== */

function listenToReservations(){

    if(!reservationsRef){

        return;

    }


    reservationsRef.on(

        "value",

        function(snapshot){

            reservations = [];


            snapshot.forEach(
                function(childSnapshot){

                    const data =
                        childSnapshot.val();


                    if(!data){

                        return;

                    }


                    reservations.push({

                        key:
                            childSnapshot.key,

                        ...data

                    });

                }
            );


            /* ==============================================
               SORT BY DATE / TIME
            ============================================== */

            reservations.sort(
                function(a, b){

                    const dateA =
                        `${a.date || ""} ${a.time || ""}`;

                    const dateB =
                        `${b.date || ""} ${b.time || ""}`;


                    return dateA.localeCompare(
                        dateB
                    );

                }
            );


            filteredReservations =
                [...reservations];


            updateStatistics();

            applyReservationFilters();

            setConnectionStatus(
                "Connected",
                true
            );

        },

        function(error){

            console.error(
                "Reservation listener error:",
                error
            );


            setConnectionStatus(
                "Database error",
                false
            );


            showReservationError(
                "Unable to load reservations."
            );

        }

    );

}


/* ==========================================================
   UPDATE STATISTICS
========================================================== */

function updateStatistics(){

    const pending =
        reservations.filter(
            function(item){

                return normalizeStatus(
                    item.status
                ) === "Pending";

            }
        ).length;


    const confirmed =
        reservations.filter(
            function(item){

                return normalizeStatus(
                    item.status
                ) === "Confirmed";

            }
        ).length;


    const total =
        reservations.length;


    const today =
        getTodayString();


    const todayCount =
        reservations.filter(
            function(item){

                return item.date === today;

            }
        ).length;


    setElementText(
        "pendingCount",
        pending
    );


    setElementText(
        "confirmedCount",
        confirmed
    );


    setElementText(
        "todayCount",
        todayCount
    );


    setElementText(
        "totalCount",
        total
    );


    /* ======================================================
       SIDEBAR BADGE
    ====================================================== */

    const badge =
        document.getElementById(
            "reservationBadge"
        );


    if(badge){

        badge.textContent =
            pending;

        badge.style.display =
            pending > 0
                ? "inline-flex"
                : "none";

    }

}


/* ==========================================================
   APPLY FILTERS
========================================================== */

function applyReservationFilters(){

    const searchInput =
        document.getElementById(
            "reservationSearch"
        );


    const statusFilter =
        document.getElementById(
            "statusFilter"
        );


    const branchFilter =
        document.getElementById(
            "branchFilter"
        );


    const dateFilter =
        document.getElementById(
            "dateFilter"
        );


    const search =
        searchInput
            ? searchInput.value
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
        reservations.filter(
            function(item){

                /* ==========================================
                   SEARCH
                ========================================== */

                const searchableText = [

                    item.reservationId,

                    item.key,

                    item.fullname,

                    item.mobile,

                    item.email,

                    item.branch,

                    item.date,

                    item.time

                ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();


                if(
                    search &&
                    !searchableText.includes(
                        search
                    )
                ){

                    return false;

                }


                /* ==========================================
                   STATUS
                ========================================== */

                if(
                    selectedStatus !==
                    "all"
                ){

                    if(
                        normalizeStatus(
                            item.status
                        ) !==
                        selectedStatus
                    ){

                        return false;

                    }

                }


                /* ==========================================
                   BRANCH
                ========================================== */

                if(
                    selectedBranch !==
                    "all"
                ){

                    if(
                        item.branch !==
                        selectedBranch
                    ){

                        return false;

                    }

                }


                /* ==========================================
                   DATE
                ========================================== */

                if(
                    selectedDate &&
                    item.date !==
                    selectedDate
                ){

                    return false;

                }


                return true;

            }
        );


    renderReservations();

}


/* ==========================================================
   RENDER RESERVATIONS
========================================================== */

function renderReservations(){

    renderDesktopTable();

    renderMobileCards();


    const resultCount =
        document.getElementById(
            "resultCount"
        );


    if(resultCount){

        const count =
            filteredReservations.length;


        resultCount.textContent =
            `${count} reservation${count === 1 ? "" : "s"}`;

    }

}


/* ==========================================================
   RENDER DESKTOP TABLE
========================================================== */

function renderDesktopTable(){

    const tableBody =
        document.getElementById(
            "reservationTableBody"
        );


    if(!tableBody){

        return;

    }


    if(
        filteredReservations.length ===
        0
    ){

        tableBody.innerHTML = `

            <tr>

                <td
                    colspan="8"
                    class="loading-row"
                >

                    <div class="empty-state">

                        <span class="material-icons">
                            event_busy
                        </span>

                        <strong>
                            No reservations found
                        </strong>

                        <span>
                            Try changing your search or filters.
                        </span>

                    </div>

                </td>

            </tr>

        `;

        return;

    }


    tableBody.innerHTML =
        filteredReservations
            .map(
                function(item){

                    return createReservationTableRow(
                        item
                    );

                }
            )
            .join("");


}


/* ==========================================================
   CREATE TABLE ROW
========================================================== */

function createReservationTableRow(
    item
){

    const reservationNumber =
        getReservationNumber(
            item
        );


    const fullname =
        escapeHTML(
            item.fullname ||
            "Unknown Customer"
        );


    const branch =
        escapeHTML(
            item.branch ||
            "-"
        );


    const date =
        formatDate(
            item.date
        );


    const time =
        formatTime(
            item.time
        );


    const guests =
        item.guests ||
        "-";


    const status =
        normalizeStatus(
            item.status
        );


    return `

        <tr>

            <td>

                <strong>
                    ${reservationNumber}
                </strong>

            </td>


            <td>

                <strong>
                    ${fullname}
                </strong>

                <div
                    style="
                        margin-top:3px;
                        color:#6b7280;
                        font-size:11px;
                    "
                >
                    ${escapeHTML(item.mobile || "")}
                </div>

            </td>


            <td>
                ${branch}
            </td>


            <td>
                ${date}
            </td>


            <td>
                ${time}
            </td>


            <td>
                ${escapeHTML(String(guests))}
            </td>


            <td>

                ${createStatusBadge(status)}

            </td>


            <td>

                ${createActionButtons(item)}

            </td>

        </tr>

    `;

}


/* ==========================================================
   RENDER MOBILE CARDS
========================================================== */

function renderMobileCards(){

    const container =
        document.getElementById(
            "reservationCards"
        );


    if(!container){

        return;

    }


    if(
        filteredReservations.length ===
        0
    ){

        container.innerHTML = `

            <div class="empty-state">

                <span class="material-icons">
                    event_busy
                </span>

                <strong>
                    No reservations found
                </strong>

                <span>
                    Try changing your search or filters.
                </span>

            </div>

        `;

        return;

    }


    container.innerHTML =
        filteredReservations
            .map(
                function(item){

                    return createReservationCard(
                        item
                    );

                }
            )
            .join("");

}


/* ==========================================================
   CREATE MOBILE CARD
========================================================== */

function createReservationCard(
    item
){

    const reservationNumber =
        getReservationNumber(
            item
        );


    const status =
        normalizeStatus(
            item.status
        );


    return `

        <div class="reservation-card">

            <div class="reservation-card-header">

                <div>

                    <div class="reservation-card-number">
                        ${reservationNumber}
                    </div>

                    <div class="reservation-card-name">
                        ${escapeHTML(
                            item.fullname ||
                            "Unknown Customer"
                        )}
                    </div>

                </div>


                ${createStatusBadge(status)}

            </div>


            <div class="reservation-card-info">


                <div class="reservation-card-info-item">

                    <span>
                        Branch
                    </span>

                    <strong>
                        ${escapeHTML(item.branch || "-")}
                    </strong>

                </div>


                <div class="reservation-card-info-item">

                    <span>
                        Date
                    </span>

                    <strong>
                        ${formatDate(item.date)}
                    </strong>

                </div>


                <div class="reservation-card-info-item">

                    <span>
                        Time
                    </span>

                    <strong>
                        ${formatTime(item.time)}
                    </strong>

                </div>


                <div class="reservation-card-info-item">

                    <span>
                        Guests
                    </span>

                    <strong>
                        ${escapeHTML(
                            String(item.guests || "-")
                        )}
                    </strong>

                </div>


            </div>


            <div class="reservation-card-actions">

                <button
                    type="button"
                    class="reservation-action-button view"
                    onclick="viewReservation('${escapeJS(item.key)}')"
                >

                    <span class="material-icons">
                        visibility
                    </span>

                    View

                </button>


                ${createActionButtons(item)}

            </div>

        </div>

    `;

}


/* ==========================================================
   CREATE STATUS BADGE
========================================================== */

function createStatusBadge(
    status
){

    const statusClass =
        status
            .toLowerCase()
            .replace(
                /\s+/g,
                "-"
            );


    return `

        <span
            class="
                reservation-status-badge
                ${statusClass}
            "
        >

            ${escapeHTML(status)}

        </span>

    `;

}


/* ==========================================================
   CREATE ACTION BUTTONS
========================================================== */

function createActionButtons(
    item
){

    const status =
        normalizeStatus(
            item.status
        );


    let buttons = `

        <button
            type="button"
            class="reservation-action-button view"
            onclick="viewReservation('${escapeJS(item.key)}')"
            title="View Reservation"
        >

            <span class="material-icons">
                visibility
            </span>

        </button>

    `;


    if(status === "Pending"){

        buttons += `

            <button
                type="button"
                class="reservation-action-button confirm"
                onclick="updateReservationStatus(
                    '${escapeJS(item.key)}',
                    'Confirmed'
                )"
                title="Confirm"
            >

                <span class="material-icons">
                    check
                </span>

            </button>


            <button
                type="button"
                class="reservation-action-button cancel"
                onclick="updateReservationStatus(
                    '${escapeJS(item.key)}',
                    'Cancelled'
                )"
                title="Cancel"
            >

                <span class="material-icons">
                    close
                </span>

            </button>

        `;

    }


    if(status === "Confirmed"){

        buttons += `

            <button
                type="button"
                class="reservation-action-button arrived"
                onclick="updateReservationStatus(
                    '${escapeJS(item.key)}',
                    'Arrived'
                )"
                title="Mark Arrived"
            >

                <span class="material-icons">
                    how_to_reg
                </span>

            </button>


            <button
                type="button"
                class="reservation-action-button no-show"
                onclick="updateReservationStatus(
                    '${escapeJS(item.key)}',
                    'No Show'
                )"
                title="No Show"
            >

                <span class="material-icons">
                    person_off
                </span>

            </button>

        `;

    }


    return `

        <div class="reservation-action-buttons">

            ${buttons}

        </div>

    `;

}


/* ==========================================================
   VIEW RESERVATION
========================================================== */

function viewReservation(
    reservationKey
){

    const reservation =
        reservations.find(
            function(item){

                return item.key ===
                    reservationKey;

            }
        );


    if(!reservation){

        return;

    }


    const modal =
        document.getElementById(
            "reservationModal"
        );


    const modalTitle =
        document.getElementById(
            "reservationModalTitle"
        );


    const modalBody =
        document.getElementById(
            "reservationModalBody"
        );


    const modalActions =
        document.getElementById(
            "reservationModalActions"
        );


    if(
        !modal ||
        !modalTitle ||
        !modalBody ||
        !modalActions
    ){

        return;

    }


    modalTitle.textContent =
        getReservationNumber(
            reservation
        );


    modalBody.innerHTML = `

        <div class="reservation-detail-grid">


            <div class="reservation-detail-item">

                <span class="label">
                    Customer Name
                </span>

                <span class="value">
                    ${escapeHTML(
                        reservation.fullname ||
                        "-"
                    )}
                </span>

            </div>


            <div class="reservation-detail-item">

                <span class="label">
                    Mobile Number
                </span>

                <span class="value">
                    ${escapeHTML(
                        reservation.mobile ||
                        "-"
                    )}
                </span>

            </div>


            <div class="reservation-detail-item">

                <span class="label">
                    Email
                </span>

                <span class="value">
                    ${escapeHTML(
                        reservation.email ||
                        "-"
                    )}
                </span>

            </div>


            <div class="reservation-detail-item">

                <span class="label">
                    Branch
                </span>

                <span class="value">
                    ${escapeHTML(
                        reservation.branch ||
                        "-"
                    )}
                </span>

            </div>


            <div class="reservation-detail-item">

                <span class="label">
                    Reservation Date
                </span>

                <span class="value">
                    ${formatDate(
                        reservation.date
                    )}
                </span>

            </div>


            <div class="reservation-detail-item">

                <span class="label">
                    Reservation Time
                </span>

                <span class="value">
                    ${formatTime(
                        reservation.time
                    )}
                </span>

            </div>


            <div class="reservation-detail-item">

                <span class="label">
                    Number of Guests
                </span>

                <span class="value">
                    ${escapeHTML(
                        String(
                            reservation.guests ||
                            "-"
                        )
                    )}
                </span>

            </div>


            <div class="reservation-detail-item">

                <span class="label">
                    Status
                </span>

                <span class="value">

                    ${createStatusBadge(
                        normalizeStatus(
                            reservation.status
                        )
                    )}

                </span>

            </div>


            <div class="reservation-detail-item full">

                <span class="label">
                    Customer Message
                </span>

                <span class="value">
                    ${escapeHTML(
                        reservation.message ||
                        "No message provided."
                    )}
                </span>

            </div>


            <div class="reservation-detail-item">

                <span class="label">
                    Created
                </span>

                <span class="value">
                    ${formatCreatedAt(
                        reservation
                    )}
                </span>

            </div>


            <div class="reservation-detail-item">

                <span class="label">
                    Reservation ID
                </span>

                <span class="value">
                    ${escapeHTML(
                        reservation.reservationId ||
                        reservation.key ||
                        "-"
                    )}
                </span>

            </div>


        </div>

    `;


    modalActions.innerHTML =
        createModalActions(
            reservation
        );


    modal.classList.add(
        "active"
    );


    modal.setAttribute(
        "aria-hidden",
        "false"
    );

}


/* ==========================================================
   CREATE MODAL ACTIONS
========================================================== */

function createModalActions(
    item
){

    const status =
        normalizeStatus(
            item.status
        );


    let html = "";


    if(status === "Pending"){

        html += `

            <button
                type="button"
                class="modal-action-button confirm"
                onclick="updateReservationStatus(
                    '${escapeJS(item.key)}',
                    'Confirmed'
                )"
            >

                <span class="material-icons">
                    check
                </span>

                Confirm

            </button>


            <button
                type="button"
                class="modal-action-button cancel"
                onclick="updateReservationStatus(
                    '${escapeJS(item.key)}',
                    'Cancelled'
                )"
            >

                <span class="material-icons">
                    close
                </span>

                Cancel

            </button>

        `;

    }


    if(status === "Confirmed"){

        html += `

            <button
                type="button"
                class="modal-action-button arrived"
                onclick="updateReservationStatus(
                    '${escapeJS(item.key)}',
                    'Arrived'
                )"
            >

                <span class="material-icons">
                    how_to_reg
                </span>

                Arrived

            </button>


            <button
                type="button"
                class="modal-action-button no-show"
                onclick="updateReservationStatus(
                    '${escapeJS(item.key)}',
                    'No Show'
                )"
            >

                <span class="material-icons">
                    person_off
                </span>

                No Show

            </button>

        `;

    }


    html += `

        <button
            type="button"
            class="modal-action-button close"
            onclick="closeReservationModal()"
        >

            Close

        </button>

    `;


    return html;

}


/* ==========================================================
   UPDATE RESERVATION STATUS
========================================================== */

async function updateReservationStatus(
    reservationKey,
    newStatus
){

    if(
        !reservationKey ||
        !newStatus
    ){

        return;

    }


    const reservation =
        reservations.find(
            function(item){

                return item.key ===
                    reservationKey;

            }
        );


    if(!reservation){

        return;

    }


    const customerName =
        reservation.fullname ||
        "this customer";


    const confirmed =
        window.confirm(
            `Change reservation status for ${customerName} to "${newStatus}"?`
        );


    if(!confirmed){

        return;

    }


    try{

        await firebase
            .database()
            .ref(
                "reservations/" +
                reservationKey
            )
            .update({

                status:
                    newStatus,

                updatedAt:
                    new Date()
                        .toISOString(),

                updatedTimestamp:
                    firebase
                        .database
                        .ServerValue
                        .TIMESTAMP

            });


        closeReservationModal();


    }catch(error){

        console.error(
            "Status update error:",
            error
        );


        alert(
            "Unable to update reservation status. Please try again."
        );

    }

}


/* ==========================================================
   CLEAR FILTERS
========================================================== */

function clearReservationFilters(){

    const searchInput =
        document.getElementById(
            "reservationSearch"
        );


    const statusFilter =
        document.getElementById(
            "statusFilter"
        );


    const branchFilter =
        document.getElementById(
            "branchFilter"
        );


    const dateFilter =
        document.getElementById(
            "dateFilter"
        );


    if(searchInput){

        searchInput.value =
            "";

    }


    if(statusFilter){

        statusFilter.value =
            "all";

    }


    if(branchFilter){

        branchFilter.value =
            "all";

    }


    if(dateFilter){

        dateFilter.value =
            "";

    }


    applyReservationFilters();

}


/* ==========================================================
   CLOSE MODAL
========================================================== */

function closeReservationModal(){

    const modal =
        document.getElementById(
            "reservationModal"
        );


    if(!modal){

        return;

    }


    modal.classList.remove(
        "active"
    );


    modal.setAttribute(
        "aria-hidden",
        "true"
    );

}


/* ==========================================================
   CONNECTION STATUS
========================================================== */

function setConnectionStatus(
    message,
    connected
){

    const element =
        document.getElementById(
            "connectionStatus"
        );


    if(!element){

        return;

    }


    element.innerHTML = `

        <span
            class="status-dot"
            style="
                background:
                ${connected
                    ? "#16a34a"
                    : "#dc2626"};
            "
        ></span>

        ${escapeHTML(message)}

    `;

}


/* ==========================================================
   SHOW ERROR
========================================================== */

function showReservationError(
    message
){

    const tableBody =
        document.getElementById(
            "reservationTableBody"
        );


    const cards =
        document.getElementById(
            "reservationCards"
        );


    if(tableBody){

        tableBody.innerHTML = `

            <tr>

                <td
                    colspan="8"
                    class="loading-row"
                >

                    <div class="empty-state">

                        <span class="material-icons">
                            cloud_off
                        </span>

                        <strong>
                            Unable to load reservations
                        </strong>

                        <span>
                            ${escapeHTML(message)}
                        </span>

                    </div>

                </td>

            </tr>

        `;

    }


    if(cards){

        cards.innerHTML = `

            <div class="empty-state">

                <span class="material-icons">
                    cloud_off
                </span>

                <strong>
                    Unable to load reservations
                </strong>

                <span>
                    ${escapeHTML(message)}
                </span>

            </div>

        `;

    }

}


/* ==========================================================
   NORMALIZE STATUS
========================================================== */

function normalizeStatus(
    status
){

    const value =
        String(
            status ||
            "Pending"
        )
        .trim();


    const knownStatuses = [

        "Pending",
        "Confirmed",
        "Arrived",
        "Cancelled",
        "No Show"

    ];


    const found =
        knownStatuses.find(
            function(item){

                return item.toLowerCase() ===
                    value.toLowerCase();

            }
        );


    return found ||
        "Pending";

}


/* ==========================================================
   GET RESERVATION NUMBER
========================================================== */

function getReservationNumber(
    item
){

    if(
        item &&
        item.reservationId
    ){

        return escapeHTML(
            item.reservationId
        );

    }


    if(
        item &&
        item.key
    ){

        return escapeHTML(
            item.key
        );

    }


    return "Reservation";

}


/* ==========================================================
   FORMAT DATE
========================================================== */

function formatDate(
    value
){

    if(!value){

        return "-";

    }


    const date =
        new Date(
            `${value}T00:00:00`
        );


    if(
        Number.isNaN(
            date.getTime()
        )
    ){

        return escapeHTML(
            value
        );

    }


    return date.toLocaleDateString(
        "en-US",
        {

            month:
                "short",

            day:
                "numeric",

            year:
                "numeric"

        }
    );

}


/* ==========================================================
   FORMAT TIME
========================================================== */

function formatTime(
    value
){

    if(!value){

        return "-";

    }


    const parts =
        String(
            value
        ).split(":");


    if(
        parts.length < 2
    ){

        return escapeHTML(
            value
        );

    }


    let hour =
        Number(
            parts[0]
        );


    const minute =
        parts[1];


    if(
        Number.isNaN(hour)
    ){

        return escapeHTML(
            value
        );

    }


    const period =
        hour >= 12
            ? "PM"
            : "AM";


    hour =
        hour % 12 ||
        12;


    return `${hour}:${minute} ${period}`;

}


/* ==========================================================
   FORMAT CREATED AT
========================================================== */

function formatCreatedAt(
    item
){

    if(
        item &&
        item.createdAt
    ){

        const date =
            new Date(
                item.createdAt
            );


        if(
            !Number.isNaN(
                date.getTime()
            )
        ){

            return date.toLocaleString(
                "en-US",
                {

                    month:
                        "short",

                    day:
                        "numeric",

                    year:
                        "numeric",

                    hour:
                        "numeric",

                    minute:
                        "2-digit"

                }
            );

        }

    }


    return "-";

}


/* ==========================================================
   GET TODAY
========================================================== */

function getTodayString(){

    const today =
        new Date();


    const year =
        today.getFullYear();


    const month =
        String(
            today.getMonth() + 1
        ).padStart(
            2,
            "0"
        );


    const day =
        String(
            today.getDate()
        ).padStart(
            2,
            "0"
        );


    return `${year}-${month}-${day}`;

}


/* ==========================================================
   SET ELEMENT TEXT
========================================================== */

function setElementText(
    id,
    value
){

    const element =
        document.getElementById(
            id
        );


    if(element){

        element.textContent =
            value;

    }

}


/* ==========================================================
   ESCAPE HTML
========================================================== */

function escapeHTML(
    value
){

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        value == null
            ? ""
            : String(value);


    return div.innerHTML;

}


/* ==========================================================
   ESCAPE JAVASCRIPT
========================================================== */

function escapeJS(
    value
){

    return String(
        value == null
            ? ""
            : value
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
        '\\"'
    )
    .replace(
        /\r/g,
        "\\r"
    )
    .replace(
        /\n/g,
        "\\n"
    );

}


/* ==========================================================
   END RESERVATION MODULE
========================================================== */
