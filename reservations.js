/* =========================================================
   PAPPRITO HRIS
   RECEIVING RESERVATION
   reservations.js
========================================================= */


/* =========================================================
   GLOBAL VARIABLES
========================================================= */

let reservationsData = {};

let filteredReservations = {};

let currentReservationKey = null;


/* =========================================================
   DOM ELEMENTS
========================================================= */

const connectionStatus =
    document.getElementById("connectionStatus");

const pendingCount =
    document.getElementById("pendingCount");

const confirmedCount =
    document.getElementById("confirmedCount");

const todayCount =
    document.getElementById("todayCount");

const totalCount =
    document.getElementById("totalCount");

const reservationSearch =
    document.getElementById("reservationSearch");

const statusFilter =
    document.getElementById("statusFilter");

const branchFilter =
    document.getElementById("branchFilter");

const dateFilter =
    document.getElementById("dateFilter");

const clearFilters =
    document.getElementById("clearFilters");

const refreshReservations =
    document.getElementById("refreshReservations");

const resultCount =
    document.getElementById("resultCount");

const reservationTableBody =
    document.getElementById("reservationTableBody");

const reservationCards =
    document.getElementById("reservationCards");

const reservationModal =
    document.getElementById("reservationModal");

const closeReservationModal =
    document.getElementById("closeReservationModal");

const reservationModalBody =
    document.getElementById("reservationModalBody");

const reservationModalActions =
    document.getElementById("reservationModalActions");


/* =========================================================
   FIREBASE REFERENCE
========================================================= */

let reservationsRef = null;


/* =========================================================
   INITIALIZE
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    initializeReservations
);


function initializeReservations() {

    console.log(
        "🚀 Initializing PAPPRITO Receiving Reservation..."
    );


    /*
     * Make sure Firebase exists.
     */

    if (
        typeof firebase === "undefined"
    ) {

        setConnectionStatus(
            "Firebase SDK not loaded",
            "error"
        );

        showError(
            "Firebase SDK could not be loaded."
        );

        return;

    }


    /*
     * Make sure Firebase was initialized.
     */

    if (
        !firebase.apps ||
        !firebase.apps.length
    ) {

        setConnectionStatus(
            "Firebase not initialized",
            "error"
        );

        showError(
            "Firebase has not been initialized."
        );

        return;

    }


    try {

        reservationsRef =
            firebase
                .database()
                .ref("reservations");


        setupRealtimeConnection();

        setupRealtimeReservations();

        setupEventListeners();

        setConnectionStatus(
            "Connected",
            "connected"
        );

    }

    catch (error) {

        console.error(
            "Firebase initialization error:",
            error
        );

        setConnectionStatus(
            "Connection Error",
            "error"
        );

    }

}


/* =========================================================
   FIREBASE CONNECTION STATUS
========================================================= */

function setupRealtimeConnection() {

    firebase
        .database()
        .ref(".info/connected")
        .on(
            "value",
            function(snapshot) {

                if (
                    snapshot.val() === true
                ) {

                    setConnectionStatus(
                        "Connected",
                        "connected"
                    );

                }

                else {

                    setConnectionStatus(
                        "Offline",
                        "error"
                    );

                }

            }
        );

}


function setConnectionStatus(
    text,
    state
) {

    if (!connectionStatus) {

        return;

    }


    connectionStatus.innerHTML = `
        <span class="status-dot"></span>
        ${escapeHtml(text)}
    `;


    connectionStatus.classList.remove(
        "connected",
        "error"
    );


    if (state) {

        connectionStatus.classList.add(
            state
        );

    }

}


/* =========================================================
   REALTIME DATABASE LISTENER
========================================================= */

function setupRealtimeReservations() {

    if (!reservationsRef) {

        return;

    }


    reservationsRef.on(
        "value",
        function(snapshot) {

            reservationsData =
                snapshot.val() || {};


            console.log(
                "📥 Reservations received:",
                reservationsData
            );


            updateStatistics();

            applyFilters();

            updateReservationBadge();

        },
        function(error) {

            console.error(
                "Realtime Database error:",
                error
            );


            setConnectionStatus(
                "Database Error",
                "error"
            );


            showError(
                "Unable to load reservations."
            );

        }
    );

}


/* =========================================================
   EVENT LISTENERS
========================================================= */

function setupEventListeners() {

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
            clearAllFilters
        );

    }


    if (refreshReservations) {

        refreshReservations.addEventListener(
            "click",
            refreshData
        );

    }


    if (closeReservationModal) {

        closeReservationModal.addEventListener(
            "click",
            closeModal
        );

    }


    const modalOverlay =
        reservationModal
            ? reservationModal.querySelector(
                ".modal-overlay"
            )
            : null;


    if (modalOverlay) {

        modalOverlay.addEventListener(
            "click",
            closeModal
        );

    }


    document.addEventListener(
        "keydown",
        function(event) {

            if (
                event.key === "Escape"
            ) {

                closeModal();

            }

        }
    );

}


/* =========================================================
   STATISTICS
========================================================= */

function updateStatistics() {

    const reservations =
        Object.values(
            reservationsData || {}
        );


    let pending = 0;

    let confirmed = 0;

    let today = 0;


    const todayString =
        getTodayString();


    reservations.forEach(
        function(reservation) {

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
            reservations.length;

    }

}


/* =========================================================
   FILTERS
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


    filteredReservations = {};


    Object.entries(
        reservationsData || {}
    ).forEach(
        function([
            key,
            reservation
        ]) {

            const searchableText = [

                reservation.reservationId,

                reservation.fullname,

                reservation.mobile,

                reservation.email,

                reservation.branch,

                reservation.message

            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();


            const reservationStatus =
                normalizeStatus(
                    reservation.status
                );


            const matchesSearch =
                !search ||
                searchableText.includes(
                    search
                );


            const matchesStatus =
                selectedStatus === "all" ||
                reservationStatus ===
                    selectedStatus;


            const matchesBranch =
                selectedBranch === "all" ||
                reservation.branch ===
                    selectedBranch;


            const matchesDate =
                !selectedDate ||
                reservation.date ===
                    selectedDate;


            if (
                matchesSearch &&
                matchesStatus &&
                matchesBranch &&
                matchesDate
            ) {

                filteredReservations[key] =
                    reservation;

            }

        }
    );


    renderReservations();

}


/* =========================================================
   RENDER
========================================================= */

function renderReservations() {

    const entries =
        sortReservations(
            Object.entries(
                filteredReservations
            )
        );


    updateResultCount(
        entries.length
    );


    renderDesktopTable(
        entries
    );


    renderMobileCards(
        entries
    );

}


/* =========================================================
   SORT
========================================================= */

function sortReservations(
    entries
) {

    return entries.sort(
        function(a, b) {

            const reservationA =
                a[1] || {};

            const reservationB =
                b[1] || {};


            const timestampA =
                Number(
                    reservationA.timestamp ||
                    reservationA.createdAtTimestamp ||
                    0
                );


            const timestampB =
                Number(
                    reservationB.timestamp ||
                    reservationB.createdAtTimestamp ||
                    0
                );


            if (
                timestampA &&
                timestampB
            ) {

                return timestampB -
                    timestampA;

            }


            const dateTimeA =
                `${reservationA.date || ""} ${reservationA.time || ""}`;


            const dateTimeB =
                `${reservationB.date || ""} ${reservationB.time || ""}`;


            return dateTimeA.localeCompare(
                dateTimeB
            );

        }
    );

}


/* =========================================================
   DESKTOP TABLE
========================================================= */

function renderDesktopTable(
    entries
) {

    if (!reservationTableBody) {

        return;

    }


    if (!entries.length) {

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
                            Try changing your filters
                            or search keywords.
                        </p>

                    </div>

                </td>

            </tr>

        `;

        return;

    }


    reservationTableBody.innerHTML =
        entries
            .map(
                function([
                    key,
                    reservation
                ]) {

                    return createTableRow(
                        key,
                        reservation
                    );

                }
            )
            .join("");

}


/* =========================================================
   TABLE ROW
========================================================= */

function createTableRow(
    key,
    reservation
) {

    const reservationId =
        reservation.reservationId ||
        key;


    const fullname =
        reservation.fullname ||
        "Unknown Customer";


    const mobile =
        reservation.mobile ||
        "";


    const branch =
        reservation.branch ||
        "—";


    const date =
        reservation.date ||
        "—";


    const time =
        reservation.time ||
        "—";


    const guests =
        Number(
            reservation.guests || 0
        );


    const status =
        normalizeStatus(
            reservation.status
        );


    return `

        <tr>

            <td>

                <span
                    class="reservation-id"
                    title="${escapeAttribute(reservationId)}"
                >
                    ${escapeHtml(
                        reservationId
                    )}
                </span>

            </td>


            <td>

                <div class="customer-name">
                    ${escapeHtml(
                        fullname
                    )}
                </div>

                ${
                    mobile
                    ? `
                        <div class="customer-contact">
                            ${escapeHtml(
                                mobile
                            )}
                        </div>
                    `
                    : ""
                }

            </td>


            <td>

                <div class="branch-name">
                    ${escapeHtml(
                        branch
                    )}
                </div>

            </td>


            <td>

                <span class="reservation-date">
                    ${escapeHtml(
                        formatDate(date)
                    )}
                </span>

            </td>


            <td>

                <span class="reservation-time">
                    ${escapeHtml(
                        formatTime(time)
                    )}
                </span>

            </td>


            <td>

                <span class="guest-count">

                    <span class="material-icons">
                        group
                    </span>

                    ${guests}

                </span>

            </td>


            <td>

                ${createStatusBadge(
                    status
                )}

            </td>


            <td>

                <div class="action-group">

                    ${createActionButtons(
                        key,
                        status
                    )}

                </div>

            </td>

        </tr>

    `;

}


/* =========================================================
   MOBILE CARDS
========================================================= */

function renderMobileCards(
    entries
) {

    if (!reservationCards) {

        return;

    }


    if (!entries.length) {

        reservationCards.innerHTML = `

            <div class="empty-state">

                <span class="material-icons">
                    event_busy
                </span>

                <strong>
                    No reservations found
                </strong>

                <p>
                    Try changing your filters
                    or search keywords.
                </p>

            </div>

        `;

        return;

    }


    reservationCards.innerHTML =
        entries
            .map(
                function([
                    key,
                    reservation
                ]) {

                    return createMobileCard(
                        key,
                        reservation
                    );

                }
            )
            .join("");

}


/* =========================================================
   MOBILE CARD
========================================================= */

function createMobileCard(
    key,
    reservation
) {

    const reservationId =
        reservation.reservationId ||
        key;


    const fullname =
        reservation.fullname ||
        "Unknown Customer";


    const mobile =
        reservation.mobile ||
        "";


    const branch =
        reservation.branch ||
        "—";


    const date =
        reservation.date ||
        "—";


    const time =
        reservation.time ||
        "—";


    const guests =
        Number(
            reservation.guests || 0
        );


    const status =
        normalizeStatus(
            reservation.status
        );


    return `

        <div class="reservation-card">


            <div class="reservation-card-top">

                <div>

                    <div class="reservation-card-id">
                        ${escapeHtml(
                            reservationId
                        )}
                    </div>

                    <div class="reservation-card-name">
                        ${escapeHtml(
                            fullname
                        )}
                    </div>

                    ${
                        mobile
                        ? `
                            <div class="reservation-card-contact">
                                ${escapeHtml(
                                    mobile
                                )}
                            </div>
                        `
                        : ""
                    }

                </div>


                ${createStatusBadge(
                    status
                )}

            </div>


            <div class="reservation-card-details">


                <div class="reservation-card-detail">

                    <span class="reservation-card-detail-label">
                        Branch
                    </span>

                    <span class="reservation-card-detail-value">
                        ${escapeHtml(
                            branch
                        )}
                    </span>

                </div>


                <div class="reservation-card-detail">

                    <span class="reservation-card-detail-label">
                        Guests
                    </span>

                    <span class="reservation-card-detail-value">
                        ${guests}
                    </span>

                </div>


                <div class="reservation-card-detail">

                    <span class="reservation-card-detail-label">
                        Date
                    </span>

                    <span class="reservation-card-detail-value">
                        ${escapeHtml(
                            formatDate(date)
                        )}
                    </span>

                </div>


                <div class="reservation-card-detail">

                    <span class="reservation-card-detail-label">
                        Time
                    </span>

                    <span class="reservation-card-detail-value">
                        ${escapeHtml(
                            formatTime(time)
                        )}
                    </span>

                </div>


            </div>


            <div class="reservation-card-actions">

                ${createActionButtons(
                    key,
                    status
                )}

            </div>

        </div>

    `;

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


    const className =
        normalized
            .toLowerCase()
            .replace(
                /\s+/g,
                "-"
            );


    const iconMap = {

        "Pending":
            "pending_actions",

        "Confirmed":
            "check_circle",

        "Arrived":
            "how_to_reg",

        "Cancelled":
            "cancel",

        "No Show":
            "person_off"

    };


    const icon =
        iconMap[normalized] ||
        "help_outline";


    return `

        <span
            class="status-badge ${className}"
        >

            <span class="material-icons">
                ${icon}
            </span>

            ${escapeHtml(
                normalized
            )}

        </span>

    `;

}


/* =========================================================
   ACTION BUTTONS
========================================================= */

function createActionButtons(
    key,
    status
) {

    let buttons = `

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

    `;


    if (
        status === "Pending"
    ) {

        buttons += `

            <button
                type="button"
                class="action-button confirm"
                onclick="updateReservationStatus(
                    '${escapeAttribute(key)}',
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
                class="action-button cancel"
                onclick="updateReservationStatus(
                    '${escapeAttribute(key)}',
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


    if (
        status === "Confirmed"
    ) {

        buttons += `

            <button
                type="button"
                class="action-button arrived"
                onclick="updateReservationStatus(
                    '${escapeAttribute(key)}',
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
                class="action-button no-show"
                onclick="updateReservationStatus(
                    '${escapeAttribute(key)}',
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


    return buttons;

}


/* =========================================================
   VIEW RESERVATION
========================================================= */

function viewReservation(
    key
) {

    const reservation =
        reservationsData[key];


    if (!reservation) {

        return;

    }


    currentReservationKey =
        key;


    const reservationId =
        reservation.reservationId ||
        key;


    const status =
        normalizeStatus(
            reservation.status
        );


    if (reservationModalBody) {

        reservationModalBody.innerHTML = `

            <div class="detail-grid">


                <div class="detail-item">

                    <span class="detail-label">
                        Reservation ID
                    </span>

                    <span class="detail-value">
                        ${escapeHtml(
                            reservationId
                        )}
                    </span>

                </div>


                <div class="detail-item">

                    <span class="detail-label">
                        Status
                    </span>

                    <span class="detail-value">
                        ${createStatusBadge(
                            status
                        )}
                    </span>

                </div>


                <div class="detail-item">

                    <span class="detail-label">
                        Customer Name
                    </span>

                    <span class="detail-value">
                        ${escapeHtml(
                            reservation.fullname ||
                            "—"
                        )}
                    </span>

                </div>


                <div class="detail-item">

                    <span class="detail-label">
                        Mobile
                    </span>

                    <span class="detail-value">
                        ${escapeHtml(
                            reservation.mobile ||
                            "—"
                        )}
                    </span>

                </div>


                <div class="detail-item">

                    <span class="detail-label">
                        Email
                    </span>

                    <span class="detail-value">
                        ${escapeHtml(
                            reservation.email ||
                            "—"
                        )}
                    </span>

                </div>


                <div class="detail-item">

                    <span class="detail-label">
                        Branch
                    </span>

                    <span class="detail-value">
                        ${escapeHtml(
                            reservation.branch ||
                            "—"
                        )}
                    </span>

                </div>


                <div class="detail-item">

                    <span class="detail-label">
                        Reservation Date
                    </span>

                    <span class="detail-value">
                        ${escapeHtml(
                            formatDate(
                                reservation.date
                            )
                        )}
                    </span>

                </div>


                <div class="detail-item">

                    <span class="detail-label">
                        Reservation Time
                    </span>

                    <span class="detail-value">
                        ${escapeHtml(
                            formatTime(
                                reservation.time
                            )
                        )}
                    </span>

                </div>


                <div class="detail-item">

                    <span class="detail-label">
                        Number of Guests
                    </span>

                    <span class="detail-value">
                        ${Number(
                            reservation.guests ||
                            0
                        )}
                    </span>

                </div>


                <div class="detail-item">

                    <span class="detail-label">
                        Created
                    </span>

                    <span class="detail-value">
                        ${escapeHtml(
                            formatCreatedAt(
                                reservation
                            )
                        )}
                    </span>

                </div>


                <div class="detail-item full">

                    <span class="detail-label">
                        Customer Message
                    </span>

                    <span class="detail-value detail-message">
                        ${escapeHtml(
                            reservation.message ||
                            "No message provided."
                        )}
                    </span>

                </div>


            </div>

        `;

    }


    if (reservationModalActions) {

        reservationModalActions.innerHTML =
            createModalActions(
                key,
                status
            );

    }


    if (reservationModal) {

        reservationModal.classList.add(
            "active"
        );

        reservationModal.setAttribute(
            "aria-hidden",
            "false"
        );

        document.body.style.overflow =
            "hidden";

    }

}


/* =========================================================
   MODAL ACTIONS
========================================================= */

function createModalActions(
    key,
    status
) {

    let html = `

        <button
            type="button"
            class="modal-action-button close"
            onclick="closeModal()"
        >

            Close

        </button>

    `;


    if (
        status === "Pending"
    ) {

        html += `

            <button
                type="button"
                class="modal-action-button cancel"
                onclick="updateReservationStatus(
                    '${escapeAttribute(key)}',
                    'Cancelled'
                )"
            >

                Cancel Reservation

            </button>


            <button
                type="button"
                class="modal-action-button confirm"
                onclick="updateReservationStatus(
                    '${escapeAttribute(key)}',
                    'Confirmed'
                )"
            >

                Confirm Reservation

            </button>

        `;

    }


    if (
        status === "Confirmed"
    ) {

        html += `

            <button
                type="button"
                class="modal-action-button no-show"
                onclick="updateReservationStatus(
                    '${escapeAttribute(key)}',
                    'No Show'
                )"
            >

                No Show

            </button>


            <button
                type="button"
                class="modal-action-button arrived"
                onclick="updateReservationStatus(
                    '${escapeAttribute(key)}',
                    'Arrived'
                )"
            >

                Mark Arrived

            </button>

        `;

    }


    return html;

}


/* =========================================================
   UPDATE STATUS
========================================================= */

function updateReservationStatus(
    key,
    newStatus
) {

    if (!reservationsData[key]) {

        return;

    }


    const reservation =
        reservationsData[key];


    const customerName =
        reservation.fullname ||
        "this reservation";


    let confirmationMessage =
        "";


    if (
        newStatus === "Confirmed"
    ) {

        confirmationMessage =
            `Confirm reservation for ${customerName}?`;

    }

    else if (
        newStatus === "Cancelled"
    ) {

        confirmationMessage =
            `Cancel reservation for ${customerName}?`;

    }

    else if (
        newStatus === "Arrived"
    ) {

        confirmationMessage =
            `Mark ${customerName} as Arrived?`;

    }

    else if (
        newStatus === "No Show"
    ) {

        confirmationMessage =
            `Mark ${customerName} as No Show?`;

    }


    if (
        confirmationMessage &&
        !window.confirm(
            confirmationMessage
        )
    ) {

        return;

    }


    const updates = {

        status: newStatus,

        updatedAt:
            new Date().toISOString(),

        updatedTimestamp:
            firebase.database.ServerValue.TIMESTAMP

    };


    firebase
        .database()
        .ref(
            "reservations/" +
            key
        )
        .update(updates)
        .then(
            function() {

                console.log(
                    `✅ Reservation updated: ${newStatus}`
                );


                if (
                    currentReservationKey ===
                    key
                ) {

                    closeModal();

                }

            }
        )
        .catch(
            function(error) {

                console.error(
                    "Status update failed:",
                    error
                );


                alert(
                    "Unable to update reservation.\n\n" +
                    error.message
                );

            }
        );

}


/* =========================================================
   REFRESH
========================================================= */

function refreshData() {

    if (!reservationsRef) {

        return;

    }


    if (refreshReservations) {

        refreshReservations.disabled =
            true;

        refreshReservations.style.opacity =
            "0.6";

    }


    reservationsRef
        .once("value")
        .then(
            function(snapshot) {

                reservationsData =
                    snapshot.val() || {};


                updateStatistics();

                applyFilters();

                updateReservationBadge();

            }
        )
        .catch(
            function(error) {

                console.error(
                    "Refresh failed:",
                    error
                );


                alert(
                    "Unable to refresh reservations."
                );

            }
        )
        .finally(
            function() {

                if (refreshReservations) {

                    refreshReservations.disabled =
                        false;

                    refreshReservations.style.opacity =
                        "";

                }

            }
        );

}


/* =========================================================
   CLEAR FILTERS
========================================================= */

function clearAllFilters() {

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


/* =========================================================
   RESULT COUNT
========================================================= */

function updateResultCount(
    count
) {

    if (!resultCount) {

        return;

    }


    resultCount.textContent =
        count === 1
            ? "1 reservation"
            : `${count} reservations`;

}


/* =========================================================
   RESERVATION BADGE
========================================================= */

function updateReservationBadge() {

    const badge =
        document.getElementById(
            "reservationBadge"
        );


    if (!badge) {

        return;

    }


    const pending =
        Object.values(
            reservationsData || {}
        )
        .filter(
            function(reservation) {

                return normalizeStatus(
                    reservation.status
                ) === "Pending";

            }
        )
        .length;


    badge.textContent =
        pending;


    badge.style.display =
        pending > 0
            ? "inline-flex"
            : "none";

}


/* =========================================================
   CLOSE MODAL
========================================================= */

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


    document.body.style.overflow =
        "";


    currentReservationKey =
        null;

}


/* =========================================================
   STATUS NORMALIZATION
========================================================= */

function normalizeStatus(
    status
) {

    if (!status) {

        return "Pending";

    }


    const value =
        String(status)
            .trim()
            .toLowerCase();


    const map = {

        "pending":
            "Pending",

        "confirmed":
            "Confirmed",

        "arrived":
            "Arrived",

        "cancelled":
            "Cancelled",

        "canceled":
            "Cancelled",

        "no show":
            "No Show",

        "no-show":
            "No Show",

        "noshow":
            "No Show"

    };


    return map[value] ||
        "Pending";

}


/* =========================================================
   DATE HELPERS
========================================================= */

function getTodayString() {

    const now =
        new Date();


    const year =
        now.getFullYear();


    const month =
        String(
            now.getMonth() + 1
        )
        .padStart(2, "0");


    const day =
        String(
            now.getDate()
        )
        .padStart(2, "0");


    return `${year}-${month}-${day}`;

}


function formatDate(
    dateString
) {

    if (!dateString) {

        return "—";

    }


    /*
     * Avoid timezone shifting for
     * YYYY-MM-DD values.
     */

    const parts =
        String(dateString)
            .split("-");


    if (
        parts.length === 3
    ) {

        const year =
            Number(parts[0]);

        const month =
            Number(parts[1]);

        const day =
            Number(parts[2]);


        if (
            year &&
            month &&
            day
        ) {

            const date =
                new Date(
                    year,
                    month - 1,
                    day
                );


            return date.toLocaleDateString(
                "en-US",
                {
                    month: "short",
                    day: "numeric",
                    year: "numeric"
                }
            );

        }

    }


    return String(dateString);

}


function formatTime(
    timeString
) {

    if (!timeString) {

        return "—";

    }


    const value =
        String(timeString);


    const match =
        value.match(
            /^(\d{1,2}):(\d{2})$/
        );


    if (!match) {

        return value;

    }


    let hour =
        Number(match[1]);


    const minute =
        match[2];


    const suffix =
        hour >= 12
            ? "PM"
            : "AM";


    hour =
        hour % 12 || 12;


    return `${hour}:${minute} ${suffix}`;

}


/* =========================================================
   CREATED DATE
========================================================= */

function formatCreatedAt(
    reservation
) {

    if (
        reservation.timestamp &&
        !isNaN(
            Number(
                reservation.timestamp
            )
        )
    ) {

        const date =
            new Date(
                Number(
                    reservation.timestamp
                )
            );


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


    if (
        reservation.createdAt
    ) {

        const date =
            new Date(
                reservation.createdAt
            );


        if (
            !isNaN(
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


    return "—";

}


/* =========================================================
   ERROR DISPLAY
========================================================= */

function showError(
    message
) {

    if (reservationTableBody) {

        reservationTableBody.innerHTML = `

            <tr>

                <td
                    colspan="8"
                    class="empty-row"
                >

                    <div class="empty-state">

                        <span class="material-icons">
                            error_outline
                        </span>

                        <strong>
                            Unable to load reservations
                        </strong>

                        <p>
                            ${escapeHtml(
                                message
                            )}
                        </p>

                    </div>

                </td>

            </tr>

        `;

    }


    if (reservationCards) {

        reservationCards.innerHTML = `

            <div class="empty-state">

                <span class="material-icons">
                    error_outline
                </span>

                <strong>
                    Unable to load reservations
                </strong>

                <p>
                    ${escapeHtml(
                        message
                    )}
                </p>

            </div>

        `;

    }

}


/* =========================================================
   HTML ESCAPE
========================================================= */

function escapeHtml(
    value
) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";

    }


    return String(value)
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

    return escapeHtml(
        value
    )
    .replace(
        /\\/g,
        "\\\\"
    );

}


/* =========================================================
   GLOBAL FUNCTIONS
========================================================= */

window.viewReservation =
    viewReservation;

window.updateReservationStatus =
    updateReservationStatus;

window.closeModal =
    closeModal;


/* =========================================================
   END
========================================================= */

console.log(
    "✅ PAPPRITO Receiving Reservation JS loaded"
);
