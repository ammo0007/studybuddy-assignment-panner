const assignmentForm =
    document.getElementById("assignmentForm");

const assignmentList =
    document.getElementById("assignmentList");

const titleInput =
    document.getElementById("title");

const courseInput =
    document.getElementById("course");

const dueDateInput =
    document.getElementById("dueDate");

const notesInput =
    document.getElementById("notes");

const editIdInput =
    document.getElementById("editId");

const submitButton =
    document.getElementById("submitButton");

const cancelEditButton =
    document.getElementById("cancelEdit");

const courseFilter =
    document.getElementById("courseFilter");

const priorityFilter =
    document.getElementById("priorityFilter");

const statusFilter =
    document.getElementById("statusFilter");

const searchInput =
    document.getElementById("searchInput");

const clearFiltersButton =
    document.getElementById("clearFilters");

const totalCount =
    document.getElementById("totalCount");

const completedCount =
    document.getElementById("completedCount");

const pendingCount =
    document.getElementById("pendingCount");

const progressPercent =
    document.getElementById("progressPercent");

const progressCircleText =
    document.getElementById("progressCircleText");

const progressText =
    document.getElementById("progressText");

const progressFill =
    document.getElementById("progressFill");

const visibleCount =
    document.getElementById("visibleCount");

const heroUpcoming =
    document.getElementById("heroUpcoming");

const heroCompleted =
    document.getElementById("heroCompleted");

const currentDate =
    document.getElementById("currentDate");

const toast =
    document.getElementById("toast");


let assignments =
    JSON.parse(
        localStorage.getItem("studyBuddyAssignments")
    ) || [];


function saveAssignments() {

    localStorage.setItem(
        "studyBuddyAssignments",
        JSON.stringify(assignments)
    );
}


function getSelectedPriority() {

    const checked =
        document.querySelector(
            'input[name="priority"]:checked'
        );

    return checked ? checked.value : "";
}


function selectPriority(value) {

    const radio =
        document.querySelector(
            `input[name="priority"][value="${value}"]`
        );

    if (radio) {
        radio.checked = true;
    }
}


function generateId() {

    if (crypto && crypto.randomUUID) {
        return crypto.randomUUID();
    }

    return Date.now().toString();
}


assignmentForm.addEventListener(
    "submit",
    function (event) {

        event.preventDefault();

        const title =
            titleInput.value.trim();

        const course =
            courseInput.value.trim();

        const dueDate =
            dueDateInput.value;

        const priority =
            getSelectedPriority();

        const notes =
            notesInput.value.trim();


        if (
            !title ||
            !course ||
            !dueDate ||
            !priority
        ) {

            showToast(
                "Please complete all required fields."
            );

            return;
        }


        const editId =
            editIdInput.value;


        if (editId) {

            const assignment =
                assignments.find(
                    item => item.id === editId
                );

            if (assignment) {

                assignment.title = title;
                assignment.course = course;
                assignment.dueDate = dueDate;
                assignment.priority = priority;
                assignment.notes = notes;

                showToast(
                    "Assignment updated successfully."
                );
            }

        } else {

            assignments.push({
                id: generateId(),
                title,
                course,
                dueDate,
                priority,
                notes,
                status: "Pending",
                createdAt: new Date().toISOString()
            });

            showToast(
                "Assignment added successfully."
            );
        }


        saveAssignments();
        resetForm();
        renderApp();
    }
);


function resetForm() {

    assignmentForm.reset();

    editIdInput.value = "";

    submitButton.textContent =
        "Add Assignment";

    cancelEditButton
        .classList
        .add("hidden");
}


cancelEditButton.addEventListener(
    "click",
    resetForm
);


function editAssignment(id) {

    const assignment =
        assignments.find(
            item => item.id === id
        );

    if (!assignment) {
        return;
    }


    titleInput.value =
        assignment.title;

    courseInput.value =
        assignment.course;

    dueDateInput.value =
        assignment.dueDate;

    notesInput.value =
        assignment.notes;

    selectPriority(
        assignment.priority
    );

    editIdInput.value =
        assignment.id;


    submitButton.textContent =
        "Save Changes";

    cancelEditButton
        .classList
        .remove("hidden");


    document
        .getElementById("addSection")
        .scrollIntoView({
            behavior: "smooth"
        });
}


function deleteAssignment(id) {

    const assignment =
        assignments.find(
            item => item.id === id
        );

    if (!assignment) {
        return;
    }


    const confirmed =
        confirm(
            `Delete "${assignment.title}"?`
        );


    if (!confirmed) {
        return;
    }


    assignments =
        assignments.filter(
            item => item.id !== id
        );


    saveAssignments();
    renderApp();

    showToast(
        "Assignment deleted."
    );
}


function toggleStatus(id) {

    const assignment =
        assignments.find(
            item => item.id === id
        );

    if (!assignment) {
        return;
    }


    assignment.status =
        assignment.status === "Completed"
            ? "Pending"
            : "Completed";


    saveAssignments();
    renderApp();


    showToast(
        assignment.status === "Completed"
            ? "Nice work! Assignment completed."
            : "Assignment marked as pending."
    );
}


function formatDate(dateString) {

    const date =
        new Date(
            dateString + "T00:00:00"
        );


    return date.toLocaleDateString(
        "en-CA",
        {
            month: "short",
            day: "numeric",
            year: "numeric"
        }
    );
}


function getDaysRemaining(dateString) {

    const today =
        new Date();

    today.setHours(
        0, 0, 0, 0
    );


    const dueDate =
        new Date(
            dateString + "T00:00:00"
        );


    const difference =
        dueDate - today;


    return Math.ceil(
        difference /
        (1000 * 60 * 60 * 24)
    );
}


function getDueLabel(assignment) {

    if (
        assignment.status === "Completed"
    ) {
        return "Completed";
    }


    const days =
        getDaysRemaining(
            assignment.dueDate
        );


    if (days < 0) {
        return "Overdue";
    }


    if (days === 0) {
        return "Due today";
    }


    if (days === 1) {
        return "Due tomorrow";
    }


    return `${days} days left`;
}


function getFilteredAssignments() {

    const selectedCourse =
        courseFilter.value;

    const selectedPriority =
        priorityFilter.value;

    const selectedStatus =
        statusFilter.value;

    const search =
        searchInput.value
            .trim()
            .toLowerCase();


    return assignments
        .filter(function (assignment) {

            const courseMatch =
                selectedCourse === "all" ||
                assignment.course ===
                selectedCourse;


            const priorityMatch =
                selectedPriority === "all" ||
                assignment.priority ===
                selectedPriority;


            const statusMatch =
                selectedStatus === "all" ||
                assignment.status ===
                selectedStatus;


            const searchMatch =
                assignment.title
                    .toLowerCase()
                    .includes(search) ||

                assignment.course
                    .toLowerCase()
                    .includes(search) ||

                assignment.notes
                    .toLowerCase()
                    .includes(search);


            return (
                courseMatch &&
                priorityMatch &&
                statusMatch &&
                searchMatch
            );
        })
        .sort(function (a, b) {

            return (
                new Date(a.dueDate) -
                new Date(b.dueDate)
            );
        });
}


function renderAssignments() {

    const filtered =
        getFilteredAssignments();


    visibleCount.textContent =
        filtered.length;


    assignmentList.innerHTML = "";


    if (filtered.length === 0) {

        assignmentList.innerHTML = `
            <div class="empty-state">

                <div class="empty-icon">
                    ✓
                </div>

                <h4>No assignments found</h4>

                <p>
                    Add a new assignment or
                    change the filters.
                </p>

            </div>
        `;

        return;
    }


    filtered.forEach(
        function (assignment) {

            const card =
                document.createElement(
                    "article"
                );


            const priorityClass =
                assignment.priority
                    .toLowerCase();


            const completedClass =
                assignment.status ===
                "Completed"
                    ? "completed"
                    : "";


            card.className =
                `assignment-card
                 ${priorityClass}
                 ${completedClass}`;


            card.innerHTML = `

                <div class="assignment-main">

                    <h4>
                        ${escapeHTML(
                            assignment.title
                        )}
                    </h4>

                    <div class="assignment-meta">

                        <span
                            class="badge course"
                        >
                            ${escapeHTML(
                                assignment.course
                            )}
                        </span>

                        <span
                            class="badge
                            ${priorityClass}"
                        >
                            ${assignment.priority}
                        </span>

                        <span class="badge">
                            ${formatDate(
                                assignment.dueDate
                            )}
                        </span>

                        <span
                            class="badge
                            ${
                                assignment.status ===
                                "Completed"
                                    ? "completed"
                                    : ""
                            }"
                        >
                            ${getDueLabel(
                                assignment
                            )}
                        </span>

                    </div>

                    ${
                        assignment.notes
                            ? `
                            <p
                                class="assignment-notes"
                            >
                                ${escapeHTML(
                                    assignment.notes
                                )}
                            </p>
                            `
                            : ""
                    }

                </div>


                <div class="assignment-actions">

                    <button
                        class="
                            action-btn
                            complete-btn
                        "
                        data-action="toggle"
                        data-id="${assignment.id}"
                    >
                        ${
                            assignment.status ===
                            "Completed"
                                ? "Undo"
                                : "Complete"
                        }
                    </button>


                    <button
                        class="
                            action-btn
                            edit-btn
                        "
                        data-action="edit"
                        data-id="${assignment.id}"
                    >
                        Edit
                    </button>


                    <button
                        class="
                            action-btn
                            delete-btn
                        "
                        data-action="delete"
                        data-id="${assignment.id}"
                    >
                        Delete
                    </button>

                </div>
            `;


            assignmentList
                .appendChild(card);
        }
    );
}


assignmentList.addEventListener(
    "click",
    function (event) {

        const button =
            event.target.closest(
                "button"
            );


        if (!button) {
            return;
        }


        const action =
            button.dataset.action;

        const id =
            button.dataset.id;


        if (action === "toggle") {
            toggleStatus(id);
        }


        if (action === "edit") {
            editAssignment(id);
        }


        if (action === "delete") {
            deleteAssignment(id);
        }
    }
);


function updateCourseFilter() {

    const currentValue =
        courseFilter.value;


    const courses =
        [
            ...new Set(
                assignments.map(
                    assignment =>
                        assignment.course
                )
            )
        ]
        .sort();


    courseFilter.innerHTML =
        `
        <option value="all">
            All Courses
        </option>
        `;


    courses.forEach(
        function (course) {

            const option =
                document.createElement(
                    "option"
                );


            option.value =
                course;

            option.textContent =
                course;


            courseFilter
                .appendChild(option);
        }
    );


    if (
        courses.includes(
            currentValue
        )
    ) {
        courseFilter.value =
            currentValue;
    }
}


function updateSummary() {

    const total =
        assignments.length;


    const completed =
        assignments.filter(
            assignment =>
                assignment.status ===
                "Completed"
        ).length;


    const pending =
        total - completed;


    const percentage =
        total === 0
            ? 0
            : Math.round(
                completed /
                total *
                100
            );


    totalCount.textContent =
        total;

    completedCount.textContent =
        completed;

    pendingCount.textContent =
        pending;

    progressPercent.textContent =
        `${percentage}%`;

    progressCircleText.textContent =
        `${percentage}%`;

    progressText.textContent =
        `${completed} of ${total} assignments completed`;

    progressFill.style.width =
        `${percentage}%`;

    heroUpcoming.textContent =
        pending;

    heroCompleted.textContent =
        completed;
}


function setCurrentDate() {

    currentDate.textContent =
        new Date()
            .toLocaleDateString(
                "en-CA",
                {
                    weekday: "short",
                    month: "short",
                    day: "numeric"
                }
            );
}


function escapeHTML(value) {

    const element =
        document.createElement(
            "div"
        );

    element.textContent =
        value;

    return element.innerHTML;
}


let toastTimer;

function showToast(message) {

    toast.textContent =
        message;

    toast.classList.add(
        "show"
    );


    clearTimeout(
        toastTimer
    );


    toastTimer =
        setTimeout(
            function () {

                toast.classList.remove(
                    "show"
                );

            },
            2300
        );
}


function filterAndRender() {
    renderAssignments();
}


courseFilter.addEventListener(
    "change",
    filterAndRender
);

priorityFilter.addEventListener(
    "change",
    filterAndRender
);

statusFilter.addEventListener(
    "change",
    filterAndRender
);

searchInput.addEventListener(
    "input",
    filterAndRender
);


clearFiltersButton.addEventListener(
    "click",
    function () {

        courseFilter.value =
            "all";

        priorityFilter.value =
            "all";

        statusFilter.value =
            "all";

        searchInput.value =
            "";

        renderAssignments();
    }
);


document
    .querySelectorAll(
        "[data-scroll]"
    )
    .forEach(
        function (button) {

            button.addEventListener(
                "click",
                function () {

                    const targetId =
                        button.dataset.scroll;

                    const target =
                        document.getElementById(
                            targetId
                        );


                    if (target) {

                        target.scrollIntoView({
                            behavior: "smooth",
                            block: "start"
                        });
                    }


                    document
                        .querySelectorAll(
                            ".nav-item"
                        )
                        .forEach(
                            item =>
                                item.classList
                                    .remove(
                                        "active"
                                    )
                        );


                    if (
                        button.classList
                            .contains(
                                "nav-item"
                            )
                    ) {

                        button.classList
                            .add(
                                "active"
                            );
                    }
                }
            );
        }
    );


function renderApp() {

    updateCourseFilter();

    updateSummary();

    renderAssignments();
}


setCurrentDate();
renderApp();