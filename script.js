/* =========================================
   STUDY PLANNER - MAIN JAVASCRIPT
========================================= */


/* =========================================
   SIDEBAR
========================================= */

const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("overlay");
const openMenu = document.getElementById("openMenu");
const closeMenu = document.getElementById("closeMenu");

if (openMenu) {
    openMenu.addEventListener("click", function () {
        sidebar.classList.add("open");
        overlay.classList.add("show");
    });
}

if (closeMenu) {
    closeMenu.addEventListener("click", closeSidebar);
}

if (overlay) {
    overlay.addEventListener("click", closeSidebar);
}

function closeSidebar() {
    if (sidebar) sidebar.classList.remove("open");
    if (overlay) overlay.classList.remove("show");
}


/* =========================================
   LANGUAGE SYSTEM
========================================= */

let currentLanguage = localStorage.getItem("language") || "en";

const languageBtn = document.getElementById("languageBtn");

function changeLanguage() {

    document.querySelectorAll("[data-en]").forEach(function (element) {

        const translation = element.getAttribute("data-" + currentLanguage);

        if (translation !== null) {
            element.textContent = translation;
        }

    });

    // Change placeholders
    document.querySelectorAll("[data-en-placeholder]").forEach(function (element) {

        const placeholder = element.getAttribute(
            "data-" + currentLanguage + "-placeholder"
        );

        if (placeholder !== null) {
            element.placeholder = placeholder;
        }

    });

    // Change button text
    if (languageBtn) {
        languageBtn.textContent = currentLanguage === "en" ? "FR" : "EN";
    }

    document.documentElement.lang = currentLanguage;

    showDate();
    displayTasks();
    displayExams();
    displaySchedule();
}

if (languageBtn) {

    languageBtn.addEventListener("click", function () {

        currentLanguage = currentLanguage === "en" ? "fr" : "en";

        localStorage.setItem("language", currentLanguage);

        changeLanguage();

    });

}


/* =========================================
   CURRENT DATE
========================================= */

function showDate() {

    const dateElement = document.getElementById("currentDate");

    if (!dateElement) return;

    const today = new Date();

    const options = {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    };

    const locale = currentLanguage === "fr" ? "fr-FR" : "en-US";

    dateElement.textContent = today.toLocaleDateString(locale, options);
}


/* =========================================
   LOCAL STORAGE FUNCTIONS
========================================= */

function readStorage(key) {

    try {

        const data = JSON.parse(localStorage.getItem(key));

        return Array.isArray(data) ? data : [];

    } catch (error) {

        return [];

    }

}

function saveStorage(key, data) {

    localStorage.setItem(key, JSON.stringify(data));

}


/* =========================================
   HTML SAFE TEXT
========================================= */

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, function (character) {

        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];

    });

}


/* =========================================
   TASKS SYSTEM
========================================= */

let tasks = readStorage("studyPlannerTasks");

const taskForm = document.getElementById("taskForm");

if (taskForm) {

    taskForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const name = document.getElementById("taskName").value.trim();
        const subject = document.getElementById("taskSubject").value.trim();
        const date = document.getElementById("taskDate").value;

        if (!name || !subject || !date) return;

        const newTask = {
            id: Date.now(),
            name: name,
            subject: subject,
            date: date,
            completed: false
        };

        tasks.push(newTask);

        saveStorage("studyPlannerTasks", tasks);

        taskForm.reset();

        displayTasks();

    });

}


function displayTasks() {

    const taskList = document.getElementById("taskList");

    if (!taskList) return;

    taskList.innerHTML = "";

    if (tasks.length === 0) {

        const message = currentLanguage === "fr"
            ? "Aucune tâche pour le moment."
            : "No tasks yet.";

        taskList.innerHTML = `
            <p class="empty-message">${message}</p>
        `;

        updateStatistics();

        return;

    }

    tasks.forEach(function (task) {

        const item = document.createElement("div");

        item.className = "task-item";

        if (task.completed) {
            item.classList.add("completed");
        }

        item.innerHTML = `

            <div class="task-info">

                <h3 class="task-name">
                    ${escapeHTML(task.name)}
                </h3>

                <p>
                    ${escapeHTML(task.subject)}
                    |
                    ${escapeHTML(task.date)}
                </p>

            </div>

            <div class="task-actions">

                <label>
                    <input
                        type="checkbox"
                        class="task-checkbox"
                        data-id="${task.id}"
                        ${task.completed ? "checked" : ""}
                    >
                    ${currentLanguage === "fr" ? "Terminée" : "Completed"}
                </label>

                <button
                    class="delete-task"
                    data-id="${task.id}"
                    type="button">
                    ${currentLanguage === "fr" ? "Supprimer" : "Delete"}
                </button>

            </div>

        `;

        taskList.appendChild(item);

    });


    // Complete task
    taskList.querySelectorAll(".task-checkbox").forEach(function (checkbox) {

        checkbox.addEventListener("change", function () {

            const id = Number(this.dataset.id);

            const task = tasks.find(function (item) {
                return item.id === id;
            });

            if (task) {

                task.completed = this.checked;

                saveStorage("studyPlannerTasks", tasks);

                displayTasks();

            }

        });

    });


    // Delete task
    taskList.querySelectorAll(".delete-task").forEach(function (button) {

        button.addEventListener("click", function () {

            const id = Number(this.dataset.id);

            tasks = tasks.filter(function (task) {
                return task.id !== id;
            });

            saveStorage("studyPlannerTasks", tasks);

            displayTasks();

        });

    });

    updateStatistics();

}


/* =========================================
   HOME STATISTICS
========================================= */

function updateStatistics() {

    const total = document.getElementById("totalTasks");
    const completed = document.getElementById("completedTasks");
    const remaining = document.getElementById("remainingTasks");

    const completedCount = tasks.filter(function (task) {
        return task.completed;
    }).length;

    const remainingCount = tasks.length - completedCount;

    if (total) {
        total.textContent = tasks.length;
    }

    if (completed) {
        completed.textContent = completedCount;
    }

    if (remaining) {
        remaining.textContent = remainingCount;
    }

}


/* =========================================
   EXAMS SYSTEM
========================================= */

let exams = readStorage("studyPlannerExams");

const examForm = document.getElementById("examForm");

if (examForm) {

    examForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const name = document.getElementById("examName").value.trim();
        const date = document.getElementById("examDate").value;

        if (!name || !date) return;

        const newExam = {
            id: Date.now(),
            name: name,
            date: date
        };

        exams.push(newExam);

        saveStorage("studyPlannerExams", exams);

        examForm.reset();

        displayExams();

    });

}


function displayExams() {

    const examList = document.getElementById("examList");

    if (!examList) return;

    examList.innerHTML = "";

    if (exams.length === 0) {

        const message = currentLanguage === "fr"
            ? "Aucun examen pour le moment."
            : "No exams yet.";

        examList.innerHTML = `
            <p class="empty-message">${message}</p>
        `;

        return;

    }

    exams.forEach(function (exam) {

        const item = document.createElement("div");

        item.className = "exam-item";

        item.innerHTML = `

            <h3>${escapeHTML(exam.name)}</h3>

            <p>
                ${currentLanguage === "fr" ? "Date de l'examen :" : "Exam date:"}
            </p>

            <span class="exam-date">
                ${escapeHTML(exam.date)}
            </span>

            <div class="exam-actions">

                <button
                    type="button"
                    class="delete-exam"
                    data-id="${exam.id}">
                    ${currentLanguage === "fr" ? "Supprimer" : "Delete"}
                </button>

            </div>

        `;

        examList.appendChild(item);

    });


    // Delete exam
    examList.querySelectorAll(".delete-exam").forEach(function (button) {

        button.addEventListener("click", function () {

            const id = Number(this.dataset.id);

            exams = exams.filter(function (exam) {
                return exam.id !== id;
            });

            saveStorage("studyPlannerExams", exams);

            displayExams();

        });

    });

}


/* =========================================
   STUDY SCHEDULE SYSTEM
========================================= */

// Empty schedule at the beginning.
// Your sessions will be saved here.

let schedule = readStorage("studyPlannerSchedule");

const scheduleForm = document.getElementById("scheduleForm");

let editingScheduleId = null;


// Days order
const weekDays = [
    "Saturday",
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday"
];


// Translate days
function translateDay(day) {

    if (currentLanguage === "fr") {

        const frenchDays = {
            Saturday: "Samedi",
            Sunday: "Dimanche",
            Monday: "Lundi",
            Tuesday: "Mardi",
            Wednesday: "Mercredi",
            Thursday: "Jeudi"
        };

        return frenchDays[day] || day;

    }

    return day;

}


// Add or update a session
if (scheduleForm) {

    scheduleForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const day = document.getElementById("scheduleDay").value;

        const subject = document.getElementById("scheduleSubject")
            .value.trim();

        const start = document.getElementById("scheduleStart").value;

        const end = document.getElementById("scheduleEnd").value;

        const room = document.getElementById("scheduleRoom")
            .value.trim();

        // Check required fields
        if (!day || !subject || !start || !end) {

            alert(
                currentLanguage === "fr"
                    ? "Veuillez remplir tous les champs obligatoires."
                    : "Please fill in all required fields."
            );

            return;

        }

        // Check time
        if (start >= end) {

            alert(
                currentLanguage === "fr"
                    ? "L'heure de fin doit être après l'heure de début."
                    : "End time must be after start time."
            );

            return;

        }

        // Check overlapping sessions
        const hasConflict = schedule.some(function (session) {

            if (session.day !== day) return false;

            // Ignore the session being edited
            if (editingScheduleId !== null &&
                session.id === editingScheduleId) {
                return false;
            }

            // Two sessions conflict if their time intervals overlap
            return start < session.end && end > session.start;

        });

        if (hasConflict) {

            alert(
                currentLanguage === "fr"
                    ? "Il existe déjà une séance pendant cette période."
                    : "There is already a session during this time."
            );

            return;

        }


        if (editingScheduleId !== null) {

            // Update existing session
            schedule = schedule.map(function (session) {

                if (session.id === editingScheduleId) {

                    return {
                        ...session,
                        day: day,
                        subject: subject,
                        start: start,
                        end: end,
                        room: room
                    };

                }

                return session;

            });

        } else {

            // Add new session
            const newSession = {

                id: Date.now(),

                day: day,

                subject: subject,

                start: start,

                end: end,

                room: room

            };

            schedule.push(newSession);

        }


        // Save schedule
        saveStorage("studyPlannerSchedule", schedule);

        // Reset form
        scheduleForm.reset();

        editingScheduleId = null;

        resetScheduleButton();

        displaySchedule();

    });

}


// Display all sessions
function displaySchedule() {

    const scheduleList = document.getElementById("scheduleList");

    if (!scheduleList) return;

    scheduleList.innerHTML = "";


    // Sort by day and start time
    const sortedSchedule = [...schedule].sort(function (a, b) {

        const dayA = weekDays.indexOf(a.day);

        const dayB = weekDays.indexOf(b.day);

        if (dayA !== dayB) {
            return dayA - dayB;
        }

        return a.start.localeCompare(b.start);

    });


    // Empty schedule
    if (sortedSchedule.length === 0) {

        const message = currentLanguage === "fr"
            ? "Votre emploi du temps est vide. Ajoutez votre première séance !"
            : "Your timetable is empty. Add your first study session!";

        scheduleList.innerHTML = `

            <tr>
                <td colspan="6" class="schedule-empty">
                    ${message}
                </td>
            </tr>

        `;

    }


    // Display sessions
    sortedSchedule.forEach(function (session) {

        const row = document.createElement("tr");

        row.innerHTML = `

            <td class="schedule-day">
                ${translateDay(session.day)}
            </td>

            <td class="schedule-subject">
                ${escapeHTML(session.subject)}
            </td>

            <td class="schedule-time">
                ${escapeHTML(session.start)}
            </td>

            <td class="schedule-time">
                ${escapeHTML(session.end)}
            </td>

            <td class="schedule-room">
                ${session.room
                    ? escapeHTML(session.room)
                    : "—"}
            </td>

            <td>

                <div class="schedule-actions">

                    <button
                        type="button"
                        class="edit-schedule"
                        data-id="${session.id}">
                        ${currentLanguage === "fr" ? "Modifier" : "Edit"}
                    </button>

                    <button
                        type="button"
                        class="delete-schedule"
                        data-id="${session.id}">
                        ${currentLanguage === "fr" ? "Supprimer" : "Delete"}
                    </button>

                </div>

            </td>

        `;

        scheduleList.appendChild(row);

    });


    // Update number of sessions
    const countElement = document.getElementById("scheduleCount");

    if (countElement) {

        const count = schedule.length;

        if (currentLanguage === "fr") {

            countElement.textContent =
                count + (count <= 1 ? " séance" : " séances");

        } else {

            countElement.textContent =
                count + (count === 1 ? " session" : " sessions");

        }

    }


    // Edit buttons
    scheduleList.querySelectorAll(".edit-schedule").forEach(function (button) {

        button.addEventListener("click", function () {

            const id = Number(this.dataset.id);

            editSchedule(id);

        });

    });


    // Delete buttons
    scheduleList.querySelectorAll(".delete-schedule").forEach(function (button) {

        button.addEventListener("click", function () {

            const id = Number(this.dataset.id);

            deleteSchedule(id);

        });

    });

}


// Edit a session
function editSchedule(id) {

    const session = schedule.find(function (item) {
        return item.id === id;
    });

    if (!session) return;

    editingScheduleId = id;

    document.getElementById("scheduleDay").value = session.day;

    document.getElementById("scheduleSubject").value = session.subject;

    document.getElementById("scheduleStart").value = session.start;

    document.getElementById("scheduleEnd").value = session.end;

    document.getElementById("scheduleRoom").value = session.room || "";


    // Change submit button text
    const submitButton = document.getElementById("scheduleSubmitBtn");

    if (submitButton) {

        submitButton.textContent = currentLanguage === "fr"
            ? "Enregistrer les modifications"
            : "Save Changes";

    }


    // Show cancel button
    const cancelButton = document.getElementById("cancelScheduleEdit");

    if (cancelButton) {
        cancelButton.style.display = "block";
    }


    // Highlight form
    scheduleForm.classList.add("schedule-editing");

    // Scroll to form
    scheduleForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


// Delete a session
function deleteSchedule(id) {

    const confirmation = confirm(
        currentLanguage === "fr"
            ? "Voulez-vous vraiment supprimer cette séance ?"
            : "Are you sure you want to delete this session?"
    );

    if (!confirmation) return;

    schedule = schedule.filter(function (session) {
        return session.id !== id;
    });

    saveStorage("studyPlannerSchedule", schedule);

    if (editingScheduleId === id) {

        scheduleForm.reset();

        editingScheduleId = null;

        resetScheduleButton();

    }

    displaySchedule();

}


// Reset edit mode
function resetScheduleButton() {

    const submitButton = document.getElementById("scheduleSubmitBtn");

    const cancelButton = document.getElementById("cancelScheduleEdit");

    if (submitButton) {

        submitButton.textContent = currentLanguage === "fr"
            ? "Ajouter à l'emploi du temps"
            : "Add to Schedule";

    }

    if (cancelButton) {
        cancelButton.style.display = "none";
    }

    if (scheduleForm) {
        scheduleForm.classList.remove("schedule-editing");
    }

}


// Cancel editing
const cancelScheduleEdit = document.getElementById("cancelScheduleEdit");

if (cancelScheduleEdit) {

    cancelScheduleEdit.addEventListener("click", function () {

        scheduleForm.reset();

        editingScheduleId = null;

        resetScheduleButton();

    });

}


/* =========================================
   INITIALIZATION
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    changeLanguage();

    displayTasks();

    displayExams();

    displaySchedule();

});