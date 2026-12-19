/* ==========================================
   PAPPRITO HRIS
   RECEIVING RESERVATION
========================================== */

import { db } from "./firebase.js";

import {
    collection,
    onSnapshot,
    doc,
    updateDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";


/* ==========================================
   CONFIGURATION
========================================== */

const RESERVATION_COLLECTION =
    "reservations";


/* ==========================================
   STATE
========================================== */

let reservations = [];

let filteredReservations = [];

let selectedReservation = null;


/* ==========================================
   ELEMENTS
========================================== */

const searchInput =
    document.getElementById(
        "searchInput"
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

const clearFiltersBtn =
    document.getElementById(
        "clearFiltersBtn"
    );

const refreshBtn =
    document.getElementById(
        "refreshBtn"
    );

const loadingState =
    document.getElementById(
        "loadingState"
    );

const emptyState =
    document.getElementById(
        "emptyState"
    );

const tableWrapper =
    document.getElementById(
        "reservationTableWrapper"
    );

const tableBody =
    document.getElementById(
        "reservationTableBody"
    );

const reservationCards =
    document.getElementById(
        "reservationCards"
    );

const resultCount =
    document.getElementById(
        "resultCount"
    );


/* ==========================================
   STAT ELEMENTS
========================================== */

const totalCount =
    document.getElementById(
        "totalCount"
    );

const pendingCount =
    document.getElementById(
        "pendingCount"
    );

const confirmedCount =
    document.getElementById(
        "confirmedCount"
    );

const todayCount =
    document.getElementById(
        "todayCount"
    );


/* ==========================================
   MODAL
========================================== */

const reservationModal =
    document.getElementById(
        "reservationModal"
    );

const closeModalBtn =
    document.getElementById(
        "closeModalBtn"
    );

const modalBackdrop =
    document.querySelector(
        ".reservation-modal-backdrop"
    );


/* ==========================================
   MODAL FIELDS
========================================== */

const modalReservationNumber =
    document.getElementById(
        "modalReservationNumber"
    );

const modalStatus =
    document.getElementById(
        "modalStatus"
    );

const modalName =
    document.getElementById(
        "modalName"
    );

const modalMobile =
    document.getElementById(
        "modalMobile"
    );

const modalEmail =
    document.getElementById(
        "modalEmail"
    );

const modalBranch =
    document.getElementById(
        "modalBranch"
    );

const modalDate =
    document.getElementById(
        "modalDate"
    );

const modalTime =
    document.getElementById(
        "modalTime"
    );

const modalGuests =
    document.getElementById(
        "modalGuests"
    );

const modalReceived =
    document.getElementById(
        "modalReceived"
    );

const modalMessage =
    document.getElementById(
        "modalMessage"
    );


/* ==========================================
   MODAL ACTION BUTTONS
========================================== */

const confirmBtn =
    document.getElementById(
        "confirmBtn"
    );

const arrivedBtn =
    document.getElementById(
        "arrivedBtn"
    );

const cancelBtn =
    document.getElementById(
        "cancelBtn"
    );

const noShowBtn =
    document.getElementById(
        "noShowBtn"
    );


/* ==========================================
   START
========================================== */

document.addEventListener(
    "DOMContentLoaded",
    function(){

        setupSidebar();

        setupFilters();

        setupModal();

        loadReservations();

    }
);


/* ==========================================
   SIDEBAR
========================================== */

function setupSidebar(){

    document.addEventListener(
        "sidebarLoaded",
        function(){

            const menuBtn =
                document.getElementById(
                    "menuBtn"
                );

            const sidebar =
                document.getElementById(
                    "sidebar"
                );

            const overlay =
                document.getElementById(
                    "sidebarOverlay"
                );


            if(
                !menuBtn ||
                !sidebar
            ){

                return;

            }


            menuBtn.addEventListener(
                "click",
                function(){

                    sidebar.classList.toggle(
                        "active"
                    );

                    if(overlay){

                        overlay.classList.toggle(
                            "active"
                        );

                    }

                }
            );


            if(overlay){

                overlay.addEventListener(
                    "click",
                    function(){

                        sidebar.classList.remove(
                            "active"
                        );

                        overlay.classList.remove(
                            "active"
                        );

                    }
                );

            }

        }
    );

}


/* ==========================================
   LOAD RESERVATIONS
========================================== */

function loadReservations(){

    loadingState.style.display =
        "block";

    tableWrapper.style.display =
        "none";

    reservationCards.style.display =
        "none";


    const reservationRef =
        collection(
            db,
            RESERVATION_COLLECTION
        );


    onSnapshot(
        reservationRef,
        function(snapshot){

            reservations =
                snapshot.docs.map(
                    function(item){

                        return {

                            id:
                                item.id,

                            ...item.data()

                        };

                    }
                );


            reservations.sort(
                function(a,b){

                    return getDateValue(b)
                        -
                        getDateValue(a);

                }
            );


            populateBranches();

            updateStatistics();

            applyFilters();

            loadingState.style.display =
                "none";

        },
        function(error){

            console.error(
                "Reservation listener error:",
                error
            );


            loadingState.style.display =
                "none";


            tableWrapper.style.display =
                "none";


            reservationCards.style.display =
                "none";


            emptyState.style.display =
                "block";


            emptyState.innerHTML = `

                <span class="material-icons">
                    error_outline
                </span>

                <h3>
                    Unable to Load Reservations
                </h3>

                <p>
                    Please check your Firebase
                    connection and Firestore permissions.
                </p>

            `;

        }
    );

}


/* ==========================================
   FILTER SETUP
========================================== */

function setupFilters(){

    if(searchInput){

        searchInput.addEventListener(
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


    if(clearFiltersBtn){

        clearFiltersBtn.addEventListener(
            "click",
            function(){

                searchInput.value =
                    "";

                statusFilter.value =
                    "all";

                branchFilter.value =
                    "all";

                dateFilter.value =
                    "";

                applyFilters();

            }
        );

    }


    if(refreshBtn){

        refreshBtn.addEventListener(
            "click",
            function(){

                refreshBtn.disabled =
                    true;


                setTimeout(
                    function(){

                        refreshBtn.disabled =
                            false;

                        applyFilters();

                    },
                    300
                );

            }
        );

    }

}


/* ==========================================
   APPLY FILTERS
========================================== */

function applyFilters(){

    const search =
        (
            searchInput.value ||
            ""
        )
        .trim()
        .toLowerCase();


    const status =
        (
            statusFilter.value ||
            "all"
        )
        .toLowerCase();


    const branch =
        (
            branchFilter.value ||
            "all"
        )
        .toLowerCase();


    const selectedDate =
        dateFilter.value ||
        "";


    filteredReservations =
        reservations.filter(
            function(item){

                const name =
                    getValue(
                        item,
                        [
                            "fullname",
                            "fullName",
                            "name",
                            "customerName",
                            "customer_name"
                        ]
                    );


                const mobile =
                    getValue(
                        item,
                        [
                            "mobile",
                            "phone",
                            "contact",
                            "contactNumber"
                        ]
                    );


                const email =
                    getValue(
                        item,
                        [
                            "email",
                            "emailAddress"
                        ]
                    );


                const reservationNumber =
                    getValue(
                        item,
                        [
                            "reservationNumber",
                            "reservationNo",
                            "reservation_no",
                            "reference",
                            "referenceNumber"
                        ]
                    );


                const itemBranch =
                    getValue(
                        item,
                        [
                            "branch",
                            "branchName",
                            "location"
                        ]
                    );


                const itemStatus =
                    normalizeStatus(
                        getValue(
                            item,
                            [
                                "status",
                                "reservationStatus"
                            ]
                        )
                    );


                const itemDate =
                    getReservationDate(
                        item
                    );


                const searchable =
                    (
                        name +
                        " " +
                        mobile +
                        " " +
                        email +
                        " " +
                        reservationNumber +
                        " " +
                        itemBranch
                    )
                    .toLowerCase();


                if(
                    search &&
                    !searchable.includes(
                        search
                    )
                ){

                    return false;

                }


                if(
                    status !== "all" &&
                    itemStatus !== status
                ){

                    return false;

                }


                if(
                    branch !== "all" &&
                    itemBranch.toLowerCase()
                        !== branch
                ){

                    return false;

                }


                if(
                    selectedDate &&
                    itemDate !== selectedDate
                ){

                    return false;

                }


                return true;

            }
        );


    renderReservations();

}


/* ==========================================
   RENDER
========================================== */

function renderReservations(){

    tableBody.innerHTML =
        "";

    reservationCards.innerHTML =
        "";


    resultCount.textContent =
        filteredReservations.length +
        (
            filteredReservations.length === 1
                ? " reservation"
                : " reservations"
        );


    if(
        filteredReservations.length === 0
    ){

        tableWrapper.style.display =
            "none";

        reservationCards.style.display =
            "none";

        emptyState.style.display =
            "block";

        return;

    }


    emptyState.style.display =
        "none";


    renderTable();

    renderCards();


    if(
        window.innerWidth <= 650
    ){

        tableWrapper.style.display =
            "none";

        reservationCards.style.display =
            "block";

    }else{

        tableWrapper.style.display =
            "block";

        reservationCards.style.display =
            "none";

    }

}


/* ==========================================
   RENDER TABLE
========================================== */

function renderTable(){

    filteredReservations.forEach(
        function(item){

            const row =
                document.createElement(
                    "tr"
                );


            const reservationNumber =
                escapeHtml(
                    getReservationNumber(
                        item
                    )
                );


            const name =
                escapeHtml(
                    getCustomerName(
                        item
                    )
                );


            const mobile =
                escapeHtml(
                    getMobile(
                        item
                    )
                );


            const branch =
                escapeHtml(
                    getBranch(
                        item
                    )
                );


            const date =
                escapeHtml(
                    formatReservationDate(
                        item
                    )
                );


            const time =
                escapeHtml(
                    getTime(
                        item
                    )
                );


            const guests =
                escapeHtml(
                    getGuests(
                        item
                    )
                );


            const status =
                normalizeStatus(
                    getStatus(
                        item
                    )
                );


            row.innerHTML = `

                <td>

                    <div class="reservation-number">
                        ${reservationNumber}
                    </div>

                </td>


                <td>

                    <div class="customer-name">
                        ${name}
                    </div>

                    <span class="customer-mobile">
                        ${mobile}
                    </span>

                </td>


                <td>

                    <span class="branch-text">
                        ${branch}
                    </span>

                </td>


                <td>
                    ${date}
                </td>


                <td>
                    ${time}
                </td>


                <td>

                    <span class="guests-text">
                        ${guests}
                    </span>

                </td>


                <td>

                    ${getStatusBadge(status)}

                </td>


                <td>

                    <button
                        type="button"
                        class="view-reservation-btn"
                        data-id="${escapeHtml(item.id)}">

                        <span class="material-icons">
                            visibility
                        </span>

                        View

                    </button>

                </td>

            `;


            tableBody.appendChild(
                row
            );

        }
    );


    bindViewButtons(
        tableBody
    );

}


/* ==========================================
   RENDER MOBILE CARDS
========================================== */

function renderCards(){

    filteredReservations.forEach(
        function(item){

            const card =
                document.createElement(
                    "div"
                );


            card.className =
                "reservation-card";


            const status =
                normalizeStatus(
                    getStatus(
                        item
                    )
                );


            card.innerHTML = `

                <div
                    class="reservation-card-top">

                    <div>

                        <div
                            class="reservation-card-number">

                            ${escapeHtml(
                                getReservationNumber(item)
                            )}

                        </div>


                        <div
                            class="reservation-card-name">

                            ${escapeHtml(
                                getCustomerName(item)
                            )}

                        </div>

                    </div>


                    ${getStatusBadge(status)}

                </div>


                <div
                    class="reservation-card-info">


                    <div
                        class="reservation-info-item">

                        <span>
                            Branch
                        </span>

                        <strong>
                            ${escapeHtml(
                                getBranch(item)
                            )}
                        </strong>

                    </div>


                    <div
                        class="reservation-info-item">

                        <span>
                            Guests
                        </span>

                        <strong>
                            ${escapeHtml(
                                getGuests(item)
                            )}
                        </strong>

                    </div>


                    <div
                        class="reservation-info-item">

                        <span>
                            Date
                        </span>

                        <strong>
                            ${escapeHtml(
                                formatReservationDate(item)
                            )}
                        </strong>

                    </div>


                    <div
                        class="reservation-info-item">

                        <span>
                            Time
                        </span>

                        <strong>
                            ${escapeHtml(
                                getTime(item)
                            )}
                        </strong>

                    </div>


                </div>


                <button
                    type="button"
                    class="view-reservation-btn mobile-view-btn"
                    data-id="${escapeHtml(item.id)}">

                    <span class="material-icons">
                        visibility
                    </span>

                    View Reservation

                </button>

            `;


            reservationCards.appendChild(
                card
            );

        }
    );


    bindViewButtons(
        reservationCards
    );

}


/* ==========================================
   VIEW BUTTONS
========================================== */

function bindViewButtons(container){

    const buttons =
        container.querySelectorAll(
            ".view-reservation-btn"
        );


    buttons.forEach(
        function(button){

            button.addEventListener(
                "click",
                function(){

                    openReservation(
                        button.dataset.id
                    );

                }
            );

        }
    );

}


/* ==========================================
   OPEN RESERVATION
========================================== */

function openReservation(id){

    const item =
        reservations.find(
            function(reservation){

                return reservation.id === id;

            }
        );


    if(!item){

        return;

    }


    selectedReservation =
        item;


    modalReservationNumber.textContent =
        getReservationNumber(
            item
        );


    modalStatus.textContent =
        normalizeStatus(
            getStatus(item)
        );


    modalStatus.className =
        "modal-status " +
        getStatusClass(
            getStatus(item)
        );


    modalName.textContent =
        getCustomerName(item);


    modalMobile.textContent =
        getMobile(item);


    modalEmail.textContent =
        getEmail(item);


    modalBranch.textContent =
        getBranch(item);


    modalDate.textContent =
        formatReservationDate(item);


    modalTime.textContent =
        getTime(item);


    modalGuests.textContent =
        getGuests(item);


    modalReceived.textContent =
        formatReceivedDate(item);


    modalMessage.textContent =
        getMessage(item);


    updateActionButtons(
        getStatus(item)
    );


    reservationModal.classList.add(
        "show"
    );


    document.body.style.overflow =
        "hidden";

}


/* ==========================================
   CLOSE MODAL
========================================== */

function closeModal(){

    reservationModal.classList.remove(
        "show"
    );


    document.body.style.overflow =
        "";

    selectedReservation =
        null;

}


function setupModal(){

    closeModalBtn.addEventListener(
        "click",
        closeModal
    );


    modalBackdrop.addEventListener(
        "click",
        closeModal
    );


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


    confirmBtn.addEventListener(
        "click",
        function(){

            updateReservationStatus(
                "Confirmed"
            );

        }
    );


    arrivedBtn.addEventListener(
        "click",
        function(){

            updateReservationStatus(
                "Arrived"
            );

        }
    );


    cancelBtn.addEventListener(
        "click",
        function(){

            updateReservationStatus(
                "Cancelled"
            );

        }
    );


    noShowBtn.addEventListener(
        "click",
        function(){

            updateReservationStatus(
                "No Show"
            );

        }
    );

}


/* ==========================================
   UPDATE ACTION BUTTONS
========================================== */

function updateActionButtons(status){

    const current =
        normalizeStatus(
            status
        );


    confirmBtn.style.display =
        current === "pending"
            ? "flex"
            : "none";


    arrivedBtn.style.display =
        (
            current === "confirmed"
        )
            ? "flex"
            : "none";


    cancelBtn.style.display =
        (
            current === "pending" ||
            current === "confirmed"
        )
            ? "flex"
            : "none";


    noShowBtn.style.display =
        current === "confirmed"
            ? "flex"
            : "none";

}


/* ==========================================
   UPDATE FIRESTORE STATUS
========================================== */

async function updateReservationStatus(
    newStatus
){

    if(
        !selectedReservation
    ){

        return;

    }


    const id =
        selectedReservation.id;


    try{

        const reservationRef =
            doc(
                db,
                RESERVATION_COLLECTION,
                id
            );


        await updateDoc(
            reservationRef,
            {

                status:
                    newStatus,

                statusUpdatedAt:
                    serverTimestamp()

            }
        );


        closeModal();


    }catch(error){

        console.error(
            "Unable to update reservation:",
            error
        );


        alert(
            "Hindi ma-update ang reservation. I-check ang Firebase permissions."
        );

    }

}


/* ==========================================
   STATISTICS
========================================== */

function updateStatistics(){

    const total =
        reservations.length;


    const pending =
        reservations.filter(
            function(item){

                return normalizeStatus(
                    getStatus(item)
                ) === "pending";

            }
        ).length;


    const confirmed =
        reservations.filter(
            function(item){

                return normalizeStatus(
                    getStatus(item)
                ) === "confirmed";

            }
        ).length;


    const today =
        reservations.filter(
            function(item){

                return getReservationDate(
                    item
                ) === getToday();

            }
        ).length;


    totalCount.textContent =
        total;


    pendingCount.textContent =
        pending;


    confirmedCount.textContent =
        confirmed;


    todayCount.textContent =
        today;

}


/* ==========================================
   BRANCH FILTER
========================================== */

function populateBranches(){

    const current =
        branchFilter.value;


    const branches =
        new Set();


    reservations.forEach(
        function(item){

            const branch =
                getBranch(item);


            if(branch){

                branches.add(
                    branch
                );

            }

        }
    );


    branchFilter.innerHTML = `

        <option value="all">
            All Branches
        </option>

    `;


    Array.from(
        branches
    )
    .sort()
    .forEach(
        function(branch){

            const option =
                document.createElement(
                    "option"
                );


            option.value =
                branch;


            option.textContent =
                branch;


            branchFilter.appendChild(
                option
            );

        }
    );


    if(
        Array.from(
            branchFilter.options
        )
        .some(
            function(option){

                return option.value === current;

            }
        )
    ){

        branchFilter.value =
            current;

    }

}


/* ==========================================
   HELPERS
========================================== */

function getValue(
    item,
    keys
){

    for(
        const key of keys
    ){

        if(
            item[key] !== undefined &&
            item[key] !== null &&
            item[key] !== ""
        ){

            return String(
                item[key]
            );

        }

    }


    return "";

}


function getCustomerName(item){

    return (
        getValue(
            item,
            [
                "fullname",
                "fullName",
                "name",
                "customerName",
                "customer_name"
            ]
        )
        ||
        "Unknown Customer"
    );

}


function getMobile(item){

    return (
        getValue(
            item,
            [
                "mobile",
                "phone",
                "contact",
                "contactNumber"
            ]
        )
        ||
        "—"
    );

}


function getEmail(item){

    return (
        getValue(
            item,
            [
                "email",
                "emailAddress"
            ]
        )
        ||
        "—"
    );

}


function getBranch(item){

    return (
        getValue(
            item,
            [
                "branch",
                "branchName",
                "location"
            ]
        )
        ||
        "—"
    );

}


function getGuests(item){

    return (
        getValue(
            item,
            [
                "guests",
                "guestCount",
                "numberOfGuests",
                "pax"
            ]
        )
        ||
        "—"
    );

}


function getTime(item){

    return (
        getValue(
            item,
            [
                "time",
                "reservationTime",
                "bookingTime"
            ]
        )
        ||
        "—"
    );

}


function getMessage(item){

    return (
        getValue(
            item,
            [
                "message",
                "specialRequest",
                "specialRequests",
                "notes",
                "request"
            ]
        )
        ||
        "No message."
    );

}


function getStatus(item){

    return (
        getValue(
            item,
            [
                "status",
                "reservationStatus"
            ]
        )
        ||
        "Pending"
    );

}


function getReservationNumber(item){

    return (
        getValue(
            item,
            [
                "reservationNumber",
                "reservationNo",
                "reservation_no",
                "reference",
                "referenceNumber"
            ]
        )
        ||
        `RES-${item.id.substring(0,8).toUpperCase()}`
    );

}


function normalizeStatus(status){

    return String(
        status || "pending"
    )
    .trim()
    .toLowerCase();

}


function getStatusClass(status){

    const normalized =
        normalizeStatus(
            status
        );


    if(
        normalized === "confirmed"
    ){

        return "status-confirmed";

    }


    if(
        normalized === "arrived"
    ){

        return "status-arrived";

    }


    if(
        normalized === "cancelled"
    ){

        return "status-cancelled";

    }


    if(
        normalized === "no show"
    ){

        return "status-no-show";

    }


    return "status-pending";

}


function getStatusBadge(status){

    const normalized =
        normalizeStatus(
            status
        );


    let label =
        "Pending";


    if(
        normalized === "confirmed"
    ){

        label =
            "Confirmed";

    }
    else if(
        normalized === "arrived"
    ){

        label =
            "Arrived";

    }
    else if(
        normalized === "cancelled"
    ){

        label =
            "Cancelled";

    }
    else if(
        normalized === "no show"
    ){

        label =
            "No Show";

    }


    return `

        <span
            class="status-badge ${getStatusClass(normalized)}">

            ${label}

        </span>

    `;

}


/* ==========================================
   RESERVATION DATE
========================================== */

function getReservationDate(item){

    const value =
        getValue(
            item,
            [
                "date",
                "reservationDate",
                "bookingDate"
            ]
        );


    if(!value){

        return "";

    }


    if(
        value.includes("T")
    ){

        return value
            .split("T")[0];

    }


    return value;

}


function formatReservationDate(item){

    const value =
        getReservationDate(
            item
        );


    if(!value){

        return "—";

    }


    const date =
        new Date(
            value + "T00:00:00"
        );


    if(
        Number.isNaN(
            date.getTime()
        )
    ){

        return value;

    }


    return date.toLocaleDateString(
        "en-US",
        {

            month:"short",
            day:"numeric",
            year:"numeric"

        }
    );

}


/* ==========================================
   RECEIVED DATE
========================================== */

function formatReceivedDate(item){

    const value =
        item.createdAt ||
        item.timestamp ||
        item.createdDate;


    if(!value){

        return "—";

    }


    if(
        value.toDate
    ){

        return value
            .toDate()
            .toLocaleString(
                "en-US",
                {

                    month:"short",
                    day:"numeric",
                    year:"numeric",

                    hour:"numeric",
                    minute:"2-digit"

                }
            );

    }


    const date =
        new Date(
            value
        );


    if(
        Number.isNaN(
            date.getTime()
        )
    ){

        return String(
            value
        );

    }


    return date.toLocaleString(
        "en-US",
        {

            month:"short",
            day:"numeric",
            year:"numeric",

            hour:"numeric",
            minute:"2-digit"

        }
    );

}


/* ==========================================
   DATE VALUE FOR SORTING
========================================== */

function getDateValue(item){

    const value =
        item.createdAt ||
        item.timestamp ||
        item.createdDate ||
        item.reservationDate;


    if(
        value &&
        value.toDate
    ){

        return value
            .toDate()
            .getTime();

    }


    if(value){

        const date =
            new Date(
                value
            );


        if(
            !Number.isNaN(
                date.getTime()
            )
        ){

            return date.getTime();

        }

    }


    return 0;

}


/* ==========================================
   TODAY
========================================== */

function getToday(){

    const date =
        new Date();


    const year =
        date.getFullYear();


    const month =
        String(
            date.getMonth() + 1
        )
        .padStart(
            2,
            "0"
        );


    const day =
        String(
            date.getDate()
        )
        .padStart(
            2,
            "0"
        );


    return (
        year +
        "-" +
        month +
        "-" +
        day
    );

}


/* ==========================================
   ESCAPE HTML
========================================== */

function escapeHtml(value){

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


/* ==========================================
   WINDOW RESIZE
========================================== */

window.addEventListener(
    "resize",
    function(){

        if(
            filteredReservations.length === 0
        ){

            return;

        }


        if(
            window.innerWidth <= 650
        ){

            tableWrapper.style.display =
                "none";

            reservationCards.style.display =
                "block";

        }else{

            tableWrapper.style.display =
                "block";

            reservationCards.style.display =
                "none";

        }

    }
);
