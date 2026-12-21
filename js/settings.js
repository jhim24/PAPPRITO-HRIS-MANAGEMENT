/* ==========================================
   PAPPRITO HRIS
   SETTINGS
   ATTENDANCE + BUSINESS HOURS
========================================== */

import {
    doc,
    getDoc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";

import { db } from "./firebase.js";


/* ==========================================
   FIRESTORE LOCATIONS
========================================== */

const attendanceRef = doc(
    db,
    "systemSettings",
    "attendance"
);

const businessHoursRef = doc(
    db,
    "systemSettings",
    "businessHours"
);

const specialSchedulesRef = doc(
    db,
    "systemSettings",
    "specialSchedules"
);


/* ==========================================
   DEFAULT ATTENDANCE SETTINGS
========================================== */

const DEFAULT_ATTENDANCE_SETTINGS = {

    enabled: true,

    openingTime: "08:00",

    closingTime: "17:00",

    breakStart: "12:00",

    breakEnd: "13:00",

    gracePeriod: 15,

    lateThreshold: 15,

    undertimeThreshold: 15

};


/* ==========================================
   DEFAULT BUSINESS HOURS
========================================== */

const DEFAULT_DAY_SETTINGS = {

    enabled: true,

    openingTime: "10:00",

    closingTime: "22:00"

};


const DEFAULT_BUSINESS_HOURS = {

    monday: {
        ...DEFAULT_DAY_SETTINGS
    },

    tuesday: {
        ...DEFAULT_DAY_SETTINGS
    },

    wednesday: {
        ...DEFAULT_DAY_SETTINGS
    },

    thursday: {
        ...DEFAULT_DAY_SETTINGS
    },

    friday: {
        ...DEFAULT_DAY_SETTINGS
    },

    saturday: {
        ...DEFAULT_DAY_SETTINGS
    },

    sunday: {
        enabled: false,
        openingTime: "10:00",
        closingTime: "22:00"
    }

};


/* ==========================================
   BRANCHES
========================================== */

const BRANCHES = {

    rotunda: "PAPPRITO Rotunda Main",

    mahogany: "PAPPRITO Mahogany"

};


/* ==========================================
   DAYS
========================================== */

const BUSINESS_DAYS = [

    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday"

];


/* ==========================================
   ELEMENT HELPER
========================================== */

function el(id) {

    return document.getElementById(id);

}


/* ==========================================
   HTML ESCAPE
========================================== */

function escapeHTML(value) {

    if (value === null || value === undefined) {

        return "";

    }

    return String(value)

        .replace(/&/g, "&amp;")

        .replace(/</g, "&lt;")

        .replace(/>/g, "&gt;")

        .replace(/"/g, "&quot;")

        .replace(/'/g, "&#039;");

}


/* ==========================================
   ATTENDANCE STATUS
========================================== */

function setStatus(
    message,
    type = ""
) {

    const status =
        el("attendanceStatus");

    if (!status) return;

    status.textContent =
        message;

    status.className =
        "status-badge";

    if (type) {

        status.classList.add(
            type
        );

    }

}


/* ==========================================
   ATTENDANCE LAST SAVED
========================================== */

function setLastSaved(
    message,
    type = ""
) {

    const target =
        el("lastSavedText");

    if (!target) return;

    target.textContent =
        message;

    target.className =
        "save-status";

    if (type) {

        target.classList.add(
            type
        );

    }

}


/* ==========================================
   BUSINESS HOURS STATUS
========================================== */

function setBusinessHoursStatus(
    message,
    type = ""
) {

    const status =
        el("businessHoursStatus");

    if (!status) return;

    status.textContent =
        message;

    status.className =
        "status-badge";

    if (type) {

        status.classList.add(
            type
        );

    }

}


/* ==========================================
   BUSINESS HOURS LAST SAVED
========================================== */

function setBusinessHoursLastSaved(
    message,
    type = ""
) {

    const target =
        el("businessHoursLastSavedText");

    if (!target) return;

    target.textContent =
        message;

    target.className =
        "save-status";

    if (type) {

        target.classList.add(
            type
        );

    }

}


/* ==========================================
   GET ATTENDANCE FORM DATA
========================================== */

function getAttendanceFormData() {

    return {

        enabled:
            Boolean(
                el("attendanceEnabled")?.checked
            ),

        openingTime:
            el("openingTime")?.value ||
            DEFAULT_ATTENDANCE_SETTINGS.openingTime,

        closingTime:
            el("closingTime")?.value ||
            DEFAULT_ATTENDANCE_SETTINGS.closingTime,

        breakStart:
            el("breakStart")?.value ||
            DEFAULT_ATTENDANCE_SETTINGS.breakStart,

        breakEnd:
            el("breakEnd")?.value ||
            DEFAULT_ATTENDANCE_SETTINGS.breakEnd,

        gracePeriod:
            Number(
                el("gracePeriod")?.value
            ) || 0,

        lateThreshold:
            Number(
                el("lateThreshold")?.value
            ) || 0,

        undertimeThreshold:
            Number(
                el("undertimeThreshold")?.value
            ) || 0

    };

}


/* ==========================================
   SET ATTENDANCE FORM DATA
========================================== */

function setAttendanceFormData(
    data
) {

    const settings = {

        ...DEFAULT_ATTENDANCE_SETTINGS,

        ...(data || {})

    };


    if (el("attendanceEnabled")) {

        el("attendanceEnabled").checked =
            Boolean(settings.enabled);

    }


    if (el("openingTime")) {

        el("openingTime").value =
            settings.openingTime;

    }


    if (el("closingTime")) {

        el("closingTime").value =
            settings.closingTime;

    }


    if (el("breakStart")) {

        el("breakStart").value =
            settings.breakStart;

    }


    if (el("breakEnd")) {

        el("breakEnd").value =
            settings.breakEnd;

    }


    if (el("gracePeriod")) {

        el("gracePeriod").value =
            settings.gracePeriod;

    }


    if (el("lateThreshold")) {

        el("lateThreshold").value =
            settings.lateThreshold;

    }


    if (el("undertimeThreshold")) {

        el("undertimeThreshold").value =
            settings.undertimeThreshold;

    }

}


/* ==========================================
   LOAD ATTENDANCE SETTINGS
========================================== */

async function loadAttendanceSettings() {

    try {

        setStatus(
            "Loading...",
            "loading"
        );


        const snapshot =
            await getDoc(
                attendanceRef
            );


        if (snapshot.exists()) {

            const data =
                snapshot.data();


            setAttendanceFormData(
                data
            );


            setStatus(
                "Loaded",
                "success"
            );


            if (data.updatedAt) {

                setLastSaved(
                    "Saved settings loaded from Firestore.",
                    "status-success"
                );

            } else {

                setLastSaved(
                    "Settings loaded.",
                    "status-success"
                );

            }

        } else {

            setAttendanceFormData(
                DEFAULT_ATTENDANCE_SETTINGS
            );


            setStatus(
                "Default",
                "default"
            );


            setLastSaved(
                "No saved settings yet. Default values are being used."
            );

        }

    } catch (error) {

        console.error(
            "Attendance settings load error:",
            error
        );


        setAttendanceFormData(
            DEFAULT_ATTENDANCE_SETTINGS
        );


        setStatus(
            "Error",
            "error"
        );


        setLastSaved(
            "Unable to load Firestore settings. Default values loaded.",
            "status-error"
        );

    }

}


/* ==========================================
   SAVE ATTENDANCE SETTINGS
========================================== */

async function saveAttendanceSettings() {

    const button =
        el("attendanceSaveBtn");


    try {

        if (button) {

            button.disabled = true;

        }


        setStatus(
            "Saving...",
            "saving"
        );


        setLastSaved(
            "Saving settings...",
            "status-saving"
        );


        const data =
            getAttendanceFormData();


        await setDoc(
            attendanceRef,
            {

                ...data,

                updatedAt:
                    serverTimestamp()

            },
            {
                merge: true
            }
        );


        setStatus(
            "Saved",
            "success"
        );


        setLastSaved(
            "Attendance settings saved successfully.",
            "status-success"
        );


    } catch (error) {

        console.error(
            "Attendance settings save error:",
            error
        );


        setStatus(
            "Error",
            "error"
        );


        setLastSaved(
            "Failed to save attendance settings.",
            "status-error"
        );


        alert(
            "Failed to save Attendance Settings.\n\n" +
            "Check your Firebase configuration and Firestore rules."
        );


    } finally {

        if (button) {

            button.disabled = false;

        }

    }

}


/* ==========================================
   RESET ATTENDANCE SETTINGS
========================================== */

function resetAttendanceSettings() {

    const confirmed =
        confirm(
            "Reset Attendance Settings to default values?"
        );


    if (!confirmed) return;


    setAttendanceFormData(
        DEFAULT_ATTENDANCE_SETTINGS
    );


    setStatus(
        "Default",
        "default"
    );


    setLastSaved(
        "Default values restored. Click Save to apply them."
    );

}


/* =========================================================
   BUSINESS HOURS
========================================================= */


/* ==========================================
   GET CURRENT BUSINESS BRANCH
========================================== */

function getBusinessBranch() {

    return (
        el("businessBranch")?.value ||
        "rotunda"
    );

}


/* ==========================================
   CREATE DEFAULT BUSINESS HOURS
========================================== */

function createDefaultBusinessHours() {

    return {

        rotunda: JSON.parse(
            JSON.stringify(
                DEFAULT_BUSINESS_HOURS
            )
        ),

        mahogany: JSON.parse(
            JSON.stringify(
                DEFAULT_BUSINESS_HOURS
            )
        )

    };

}


/* ==========================================
   NORMALIZE BUSINESS HOURS
========================================== */

function normalizeBusinessHours(
    data
) {

    const defaults =
        createDefaultBusinessHours();


    const result = {

        rotunda: {},

        mahogany: {}

    };


    Object.keys(BRANCHES)
        .forEach(branch => {

            BUSINESS_DAYS.forEach(day => {

                result[branch][day] = {

                    ...DEFAULT_BUSINESS_HOURS[day],

                    ...(data?.[branch]?.[day] || {})

                };

            });

        });


    return result;

}


/* ==========================================
   UPDATE DAY ROW UI
========================================== */

function updateBusinessDayRow(
    row
) {

    if (!row) return;


    const checkbox =
        row.querySelector(
            ".business-day-enabled"
        );


    const status =
        row.querySelector(
            ".business-day-status"
        );


    const opening =
        row.querySelector(
            ".business-opening-time"
        );


    const closing =
        row.querySelector(
            ".business-closing-time"
        );


    const enabled =
        Boolean(
            checkbox?.checked
        );


    row.classList.toggle(
        "closed",
        !enabled
    );


    if (status) {

        status.textContent =
            enabled
                ? "Open"
                : "Closed";

        status.className =
            "business-day-status " +
            (
                enabled
                    ? "open"
                    : "closed"
            );

    }


    if (opening) {

        opening.disabled =
            !enabled;

    }


    if (closing) {

        closing.disabled =
            !enabled;

    }

}


/* ==========================================
   UPDATE ALL BUSINESS DAY ROWS
========================================== */

function updateAllBusinessDayRows() {

    document
        .querySelectorAll(
            ".business-day-row"
        )
        .forEach(
            row => {

                updateBusinessDayRow(
                    row
                );

            }
        );

}


/* ==========================================
   SET BUSINESS HOURS FORM
========================================== */

function setBusinessHoursFormData(
    branch,
    data
) {

    const settings =
        normalizeBusinessHours(
            data
        );


    const branchSettings =
        settings[branch] ||
        DEFAULT_BUSINESS_HOURS;


    document
        .querySelectorAll(
            ".business-day-row"
        )
        .forEach(
            row => {

                const day =
                    row.dataset.day;

                if (!day) return;


                const daySettings =
                    branchSettings[day] ||
                    DEFAULT_BUSINESS_HOURS[day];


                const checkbox =
                    row.querySelector(
                        ".business-day-enabled"
                    );


                const opening =
                    row.querySelector(
                        ".business-opening-time"
                    );


                const closing =
                    row.querySelector(
                        ".business-closing-time"
                    );


                if (checkbox) {

                    checkbox.checked =
                        Boolean(
                            daySettings.enabled
                        );

                }


                if (opening) {

                    opening.value =
                        daySettings.openingTime ||
                        "10:00";

                }


                if (closing) {

                    closing.value =
                        daySettings.closingTime ||
                        "22:00";

                }


                updateBusinessDayRow(
                    row
                );

            }
        );

}


/* ==========================================
   GET BUSINESS HOURS FORM DATA
========================================== */

function getBusinessHoursFormData() {

    const result = {};


    BUSINESS_DAYS.forEach(
        day => {

            const row =
                document.querySelector(
                    `.business-day-row[data-day="${day}"]`
                );


            if (!row) {

                result[day] = {

                    ...DEFAULT_BUSINESS_HOURS[day]

                };

                return;

            }


            const checkbox =
                row.querySelector(
                    ".business-day-enabled"
                );


            const opening =
                row.querySelector(
                    ".business-opening-time"
                );


            const closing =
                row.querySelector(
                    ".business-closing-time"
                );


            result[day] = {

                enabled:
                    Boolean(
                        checkbox?.checked
                    ),

                openingTime:
                    opening?.value ||
                    DEFAULT_BUSINESS_HOURS[day].openingTime,

                closingTime:
                    closing?.value ||
                    DEFAULT_BUSINESS_HOURS[day].closingTime

            };

        }
    );


    return result;

}


/* ==========================================
   LOAD BUSINESS HOURS
========================================== */

async function loadBusinessHours(
    branch = getBusinessBranch()
) {

    try {

        setBusinessHoursStatus(
            "Loading...",
            "loading"
        );


        const snapshot =
            await getDoc(
                businessHoursRef
            );


        let data = {};


        if (snapshot.exists()) {

            data =
                snapshot.data();

        }


        const normalized =
            normalizeBusinessHours(
                data
            );


        setBusinessHoursFormData(
            branch,
            normalized
        );


        setBusinessHoursStatus(
            "Loaded",
            "success"
        );


        if (
            data?.updatedAt
        ) {

            setBusinessHoursLastSaved(
                "Business hours loaded from Firestore.",
                "status-success"
            );

        } else {

            setBusinessHoursLastSaved(
                "Default business hours are being used.",
                "status-success"
            );

        }

    } catch (error) {

        console.error(
            "Business hours load error:",
            error
        );


        setBusinessHoursFormData(
            branch,
            createDefaultBusinessHours()
        );


        setBusinessHoursStatus(
            "Error",
            "error"
        );


        setBusinessHoursLastSaved(
            "Unable to load business hours. Default values loaded.",
            "status-error"
        );

    }

}


/* ==========================================
   SAVE BUSINESS HOURS
========================================== */

async function saveBusinessHours() {

    const button =
        el("businessHoursSaveBtn");


    const branch =
        getBusinessBranch();


    try {

        if (button) {

            button.disabled = true;

        }


        setBusinessHoursStatus(
            "Saving...",
            "saving"
        );


        setBusinessHoursLastSaved(
            "Saving business hours...",
            "status-saving"
        );


        const schedule =
            getBusinessHoursFormData();


        const existingSnapshot =
            await getDoc(
                businessHoursRef
            );


        const existingData =
            existingSnapshot.exists()
                ? existingSnapshot.data()
                : {};


        const allBranches =
            normalizeBusinessHours(
                existingData
            );


        allBranches[branch] =
            schedule;


        await setDoc(
            businessHoursRef,
            {

                rotunda:
                    allBranches.rotunda,

                mahogany:
                    allBranches.mahogany,

                updatedAt:
                    serverTimestamp(),

                updatedBranch:
                    branch

            },
            {
                merge: true
            }
        );


        setBusinessHoursStatus(
            "Saved",
            "success"
        );


        setBusinessHoursLastSaved(
            `${BRANCHES[branch]} business hours saved successfully.`,
            "status-success"
        );


    } catch (error) {

        console.error(
            "Business hours save error:",
            error
        );


        setBusinessHoursStatus(
            "Error",
            "error"
        );


        setBusinessHoursLastSaved(
            "Failed to save business hours.",
            "status-error"
        );


        alert(
            "Failed to save Business Hours.\n\n" +
            "Check your Firebase configuration and Firestore rules."
        );


    } finally {

        if (button) {

            button.disabled = false;

        }

    }

}


/* ==========================================
   RESET BUSINESS HOURS
========================================== */

async function resetBusinessHours() {

    const confirmed =
        confirm(
            "Reset the displayed Business Hours to the default values?"
        );


    if (!confirmed) return;


    const branch =
        getBusinessBranch();


    setBusinessHoursFormData(
        branch,
        createDefaultBusinessHours()
    );


    setBusinessHoursStatus(
        "Default",
        "default"
    );


    setBusinessHoursLastSaved(
        "Default values restored. Click Save to apply them."
    );

}


/* ==========================================
   BUSINESS HOURS EVENTS
========================================== */

function initializeBusinessHoursEvents() {

    const branchSelector =
        el("businessBranch");


    const saveButton =
        el("businessHoursSaveBtn");


    const resetButton =
        el("businessHoursResetBtn");


    if (branchSelector) {

        branchSelector.addEventListener(
            "change",
            async () => {

                await loadBusinessHours(
                    branchSelector.value
                );

            }
        );

    }


    if (saveButton) {

        saveButton.addEventListener(
            "click",
            saveBusinessHours
        );

    }


    if (resetButton) {

        resetButton.addEventListener(
            "click",
            resetBusinessHours
        );

    }


    document
        .querySelectorAll(
            ".business-day-enabled"
        )
        .forEach(
            checkbox => {

                checkbox.addEventListener(
                    "change",
                    () => {

                        const row =
                            checkbox.closest(
                                ".business-day-row"
                            );


                        updateBusinessDayRow(
                            row
                        );

                    }
                );

            }
        );


    updateAllBusinessDayRows();

}


/* =========================================================
   SPECIAL / HOLIDAY SCHEDULES
========================================================= */


/* ==========================================
   SPECIAL SCHEDULE STATE
========================================== */

let editingSpecialScheduleId = null;


/* ==========================================
   GET SPECIAL SCHEDULE FORM DATA
========================================== */

function getSpecialScheduleFormData() {

    const date =
        el("specialScheduleDate")?.value ||
        "";

    const name =
        el("specialScheduleName")?.value.trim() ||
        "";

    const branch =
        el("specialScheduleBranch")?.value ||
        "all";

    const type =
        el("specialScheduleType")?.value ||
        "closed";

    const openingTime =
        el("specialOpeningTime")?.value ||
        "";

    const closingTime =
        el("specialClosingTime")?.value ||
        "";

    const note =
        el("specialScheduleNote")?.value.trim() ||
        "";


    return {

        date,

        name,

        branch,

        type,

        openingTime:
            type === "open"
                ? openingTime
                : "",

        closingTime:
            type === "open"
                ? closingTime
                : "",

        note

    };

}


/* ==========================================
   CLEAR SPECIAL SCHEDULE FORM
========================================== */

function clearSpecialScheduleForm() {

    editingSpecialScheduleId =
        null;


    if (el("specialScheduleDate")) {

        el("specialScheduleDate").value =
            "";

    }


    if (el("specialScheduleName")) {

        el("specialScheduleName").value =
            "";

    }


    if (el("specialScheduleBranch")) {

        el("specialScheduleBranch").value =
            "all";

    }


    if (el("specialScheduleType")) {

        el("specialScheduleType").value =
            "closed";

    }


    if (el("specialOpeningTime")) {

        el("specialOpeningTime").value =
            "10:00";

    }


    if (el("specialClosingTime")) {

        el("specialClosingTime").value =
            "22:00";

    }


    if (el("specialScheduleNote")) {

        el("specialScheduleNote").value =
            "";

    }


    updateSpecialScheduleFields();


    const button =
        el("addSpecialScheduleBtn");


    if (button) {

        button.innerHTML =
            `<span class="material-icons">add</span> Add Special Schedule`;

    }

}


/* ==========================================
   SPECIAL OPEN/CLOSED FIELDS
========================================== */

function updateSpecialScheduleFields() {

    const type =
        el("specialScheduleType")?.value ||
        "closed";


    const openingGroup =
        el("specialOpeningGroup");


    const closingGroup =
        el("specialClosingGroup");


    const isOpen =
        type === "open";


    if (openingGroup) {

        openingGroup.style.display =
            isOpen
                ? ""
                : "none";

    }


    if (closingGroup) {

        closingGroup.style.display =
            isOpen
                ? ""
                : "none";

    }

}


/* ==========================================
   READ SPECIAL SCHEDULES
========================================== */

async function getSpecialSchedules() {

    const snapshot =
        await getDoc(
            specialSchedulesRef
        );


    if (!snapshot.exists()) {

        return {};

    }


    const data =
        snapshot.data();


    return data.schedules || {};

}


/* ==========================================
   SAVE SPECIAL SCHEDULES
========================================== */

async function saveSpecialSchedules(
    schedules
) {

    await setDoc(
        specialSchedulesRef,
        {

            schedules,

            updatedAt:
                serverTimestamp()

        },
        {
            merge: true
        }
    );

}


/* ==========================================
   LOAD SPECIAL SCHEDULES
========================================== */

async function loadSpecialSchedules() {

    const container =
        el("specialScheduleList");


    if (!container) return;


    container.innerHTML = `

        <div class="empty-state">

            <span class="material-icons">
                event_busy
            </span>

            <p>
                Loading special schedules...
            </p>

        </div>

    `;


    try {

        const schedules =
            await getSpecialSchedules();


        renderSpecialSchedules(
            schedules
        );

    } catch (error) {

        console.error(
            "Special schedules load error:",
            error
        );


        container.innerHTML = `

            <div class="empty-state">

                <span class="material-icons">
                    error_outline
                </span>

                <p>
                    Failed to load special schedules.
                </p>

            </div>

        `;

    }

}


/* ==========================================
   RENDER SPECIAL SCHEDULES
========================================== */

function renderSpecialSchedules(
    schedules
) {

    const container =
        el("specialScheduleList");


    if (!container) return;


    const entries =
        Object.entries(
            schedules || {}
        );


    if (!entries.length) {

        container.innerHTML = `

            <div class="empty-state">

                <span class="material-icons">
                    event_available
                </span>

                <p>
                    No special or holiday schedules yet.
                </p>

            </div>

        `;

        return;

    }


    entries.sort(
        (a, b) => {

            const dateA =
                a[1]?.date || "";

            const dateB =
                b[1]?.date || "";

            return dateA.localeCompare(
                dateB
            );

        }
    );


    container.innerHTML =
        entries
            .map(
                ([id, item]) => {

                    const isClosed =
                        item.type === "closed";


                    const branchText =
                        item.branch === "all"
                            ? "All Branches"
                            : (
                                BRANCHES[
                                    item.branch
                                ] ||
                                item.branch
                            );


                    const hoursText =
                        isClosed
                            ? "Closed"
                            : `${escapeHTML(
                                item.openingTime ||
                                ""
                            )} - ${escapeHTML(
                                item.closingTime ||
                                ""
                            )}`;


                    return `

                        <div
                            class="special-schedule-item"
                            data-id="${escapeHTML(id)}"
                        >

                            <div class="special-schedule-date">

                                <span class="material-icons">
                                    event
                                </span>

                                <strong>
                                    ${escapeHTML(
                                        item.date || ""
                                    )}
                                </strong>

                            </div>


                            <div class="special-schedule-info">

                                <div class="special-schedule-name">

                                    ${escapeHTML(
                                        item.name ||
                                        "Special Schedule"
                                    )}

                                </div>


                                <div class="special-schedule-branch">

                                    ${escapeHTML(
                                        branchText
                                    )}

                                </div>


                                <div class="special-schedule-hours">

                                    <span
                                        class="special-schedule-badge ${
                                            isClosed
                                                ? "closed"
                                                : "open"
                                        }"
                                    >

                                        ${escapeHTML(
                                            hoursText
                                        )}

                                    </span>

                                </div>


                                ${
                                    item.note
                                        ? `
                                            <div class="special-schedule-note">

                                                ${escapeHTML(
                                                    item.note
                                                )}

                                            </div>
                                        `
                                        : ""
                                }

                            </div>


                            <div class="special-schedule-actions">

                                <button
                                    type="button"
                                    class="special-schedule-action edit"
                                    data-action="edit-special"
                                    data-id="${escapeHTML(id)}"
                                    title="Edit"
                                >

                                    <span class="material-icons">
                                        edit
                                    </span>

                                </button>


                                <button
                                    type="button"
                                    class="special-schedule-action delete"
                                    data-action="delete-special"
                                    data-id="${escapeHTML(id)}"
                                    title="Delete"
                                >

                                    <span class="material-icons">
                                        delete
                                    </span>

                                </button>

                            </div>

                        </div>

                    `;

                }
            )
            .join("");


    container
        .querySelectorAll(
            "[data-action='edit-special']"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        editSpecialSchedule(
                            button.dataset.id
                        );

                    }
                );

            }
        );


    container
        .querySelectorAll(
            "[data-action='delete-special']"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        deleteSpecialSchedule(
                            button.dataset.id
                        );

                    }
                );

            }
        );

}


/* ==========================================
   ADD SPECIAL SCHEDULE
========================================== */

async function addSpecialSchedule() {

    const button =
        el("addSpecialScheduleBtn");


    const data =
        getSpecialScheduleFormData();


    if (!data.date) {

        alert(
            "Please select a date."
        );

        return;

    }


    if (!data.name) {

        alert(
            "Please enter the holiday or special schedule name."
        );

        return;

    }


    if (
        data.type === "open" &&
        (
            !data.openingTime ||
            !data.closingTime
        )
    ) {

        alert(
            "Please enter both opening and closing time."
        );

        return;

    }


    try {

        if (button) {

            button.disabled = true;

        }


        const schedules =
            await getSpecialSchedules();


        if (editingSpecialScheduleId) {

            schedules[
                editingSpecialScheduleId
            ] = {

                ...data,

                updatedAt:
                    new Date().toISOString()

            };

        } else {

            const id =
                generateSpecialScheduleId(
                    schedules,
                    data.date
                );


            schedules[id] = {

                ...data,

                createdAt:
                    new Date().toISOString()

            };

        }


        await saveSpecialSchedules(
            schedules
        );


        await loadSpecialSchedules();


        clearSpecialScheduleForm();


        alert(
            editingSpecialScheduleId
                ? "Special schedule updated successfully."
                : "Special schedule added successfully."
        );


    } catch (error) {

        console.error(
            "Special schedule save error:",
            error
        );


        alert(
            "Failed to save the special schedule.\n\n" +
            "Check your Firebase configuration and Firestore rules."
        );

    } finally {

        if (button) {

            button.disabled = false;

        }

    }

}


/* ==========================================
   GENERATE SPECIAL SCHEDULE ID
========================================== */

function generateSpecialScheduleId(
    schedules,
    date
) {

    let baseId =
        `schedule_${String(date).replace(
            /[^0-9]/g,
            ""
        )}`;


    let id =
        baseId;

    let counter =
        1;


    while (
        Object.prototype.hasOwnProperty.call(
            schedules,
            id
        )
    ) {

        id =
            `${baseId}_${counter}`;

        counter++;

    }


    return id;

}


/* ==========================================
   EDIT SPECIAL SCHEDULE
========================================== */

async function editSpecialSchedule(
    id
) {

    try {

        const schedules =
            await getSpecialSchedules();


        const item =
            schedules[id];


        if (!item) {

            alert(
                "Special schedule could not be found."
            );

            return;

        }


        editingSpecialScheduleId =
            id;


        if (el("specialScheduleDate")) {

            el("specialScheduleDate").value =
                item.date || "";

        }


        if (el("specialScheduleName")) {

            el("specialScheduleName").value =
                item.name || "";

        }


        if (el("specialScheduleBranch")) {

            el("specialScheduleBranch").value =
                item.branch || "all";

        }


        if (el("specialScheduleType")) {

            el("specialScheduleType").value =
                item.type || "closed";

        }


        if (el("specialOpeningTime")) {

            el("specialOpeningTime").value =
                item.openingTime ||
                "10:00";

        }


        if (el("specialClosingTime")) {

            el("specialClosingTime").value =
                item.closingTime ||
                "22:00";

        }


        if (el("specialScheduleNote")) {

            el("specialScheduleNote").value =
                item.note || "";

        }


        updateSpecialScheduleFields();


        const button =
            el("addSpecialScheduleBtn");


        if (button) {

            button.innerHTML = `

                <span class="material-icons">
                    save
                </span>

                Update Special Schedule

            `;

        }


        const target =
            el("specialScheduleDate");


        if (target) {

            target.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        }

    } catch (error) {

        console.error(
            "Edit special schedule error:",
            error
        );


        alert(
            "Unable to load the selected special schedule."
        );

    }

}


/* ==========================================
   DELETE SPECIAL SCHEDULE
========================================== */

async function deleteSpecialSchedule(
    id
) {

    const confirmed =
        confirm(
            "Delete this special/holiday schedule?"
        );


    if (!confirmed) return;


    try {

        const schedules =
            await getSpecialSchedules();


        if (
            !Object.prototype.hasOwnProperty.call(
                schedules,
                id
            )
        ) {

            return;

        }


        delete schedules[id];


        await saveSpecialSchedules(
            schedules
        );


        if (
            editingSpecialScheduleId === id
        ) {

            clearSpecialScheduleForm();

        }


        await loadSpecialSchedules();


    } catch (error) {

        console.error(
            "Delete special schedule error:",
            error
        );


        alert(
            "Failed to delete the special schedule."
        );

    }

}


/* ==========================================
   SPECIAL SCHEDULE EVENTS
========================================== */

function initializeSpecialScheduleEvents() {

    const type =
        el("specialScheduleType");


    const addButton =
        el("addSpecialScheduleBtn");


    if (type) {

        type.addEventListener(
            "change",
            updateSpecialScheduleFields
        );

    }


    if (addButton) {

        addButton.addEventListener(
            "click",
            addSpecialSchedule
        );

    }


    updateSpecialScheduleFields();

}


/* =========================================================
   SETTINGS NAVIGATION
========================================================= */


/* ==========================================
   SHOW SETTINGS SECTION
========================================== */

function showSettingsSection(
    section
) {

    const sections =
        document.querySelectorAll(
            ".settings-section"
        );


    const buttons =
        document.querySelectorAll(
            ".settings-nav-btn"
        );


    sections.forEach(
        item => {

            item.classList.remove(
                "active"
            );

        }
    );


    buttons.forEach(
        button => {

            button.classList.remove(
                "active"
            );

        }
    );


    const target =
        document.getElementById(
            section + "Settings"
        );


    const button =
        document.querySelector(
            `[data-section="${section}"]`
        );


    if (target) {

        target.classList.add(
            "active"
        );

    }


    if (button) {

        button.classList.add(
            "active"
        );

    }


    /*
       Load Business Hours whenever
       the Business Hours section
       is opened.
    */

    if (
        section === "businessHours"
    ) {

        loadBusinessHours();

        loadSpecialSchedules();

    }

}


/* ==========================================
   NAVIGATION
========================================== */

function initializeNavigation() {

    document
        .querySelectorAll(
            ".settings-nav-btn"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        const section =
                            button.dataset.section;


                        showSettingsSection(
                            section
                        );

                    }
                );

            }
        );

}


/* ==========================================
   DASHBOARD BUTTON
========================================== */

function initializeDashboardButton() {

    const button =
        el("dashboardBtn");


    if (!button) return;


    button.addEventListener(
        "click",
        () => {

            window.location.href =
                "dashboard.html";

        }
    );

}


/* =========================================================
   ATTENDANCE EVENTS
========================================================= */


/* ==========================================
   ATTENDANCE EVENTS
========================================== */

function initializeAttendanceEvents() {

    const saveButton =
        el("attendanceSaveBtn");


    const resetButton =
        el("attendanceResetBtn");


    if (saveButton) {

        saveButton.addEventListener(
            "click",
            saveAttendanceSettings
        );

    }


    if (resetButton) {

        resetButton.addEventListener(
            "click",
            resetAttendanceSettings
        );

    }


    const enabled =
        el("attendanceEnabled");


    if (enabled) {

        enabled.addEventListener(
            "change",
            () => {

                if (enabled.checked) {

                    setStatus(
                        "Enabled",
                        "success"
                    );

                } else {

                    setStatus(
                        "Disabled",
                        "disabled"
                    );

                }

            }
        );

    }

}


/* =========================================================
   GLOBAL FUNCTIONS
========================================================= */

window.loadAttendanceSettings =
    loadAttendanceSettings;

window.saveAttendanceSettings =
    saveAttendanceSettings;

window.showSettingsSection =
    showSettingsSection;

window.loadBusinessHours =
    loadBusinessHours;

window.saveBusinessHours =
    saveBusinessHours;

window.resetBusinessHours =
    resetBusinessHours;

window.loadSpecialSchedules =
    loadSpecialSchedules;

window.addSpecialSchedule =
    addSpecialSchedule;

window.editSpecialSchedule =
    editSpecialSchedule;

window.deleteSpecialSchedule =
    deleteSpecialSchedule;


/* =========================================================
   INITIALIZE
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    async () => {

        initializeNavigation();

        initializeDashboardButton();

        initializeAttendanceEvents();

        initializeBusinessHoursEvents();

        initializeSpecialScheduleEvents();


        showSettingsSection(
            "attendance"
        );


        await loadAttendanceSettings();

    }
);
