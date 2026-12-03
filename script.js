// =====================================================
//  script.js - the whole app in ONE file
//  Part 1: student data, saving and operations
//  Part 2: showing things on the page (Dashboard, Students, pop-up form)
// =====================================================

//  ------------------------------------------------------------
//  PART 1: DATA AND OPERATIONS
//  ------------------------------------------------------------

// ---------- Basic settings ----------
var passMark = 40;                              // 40 or above = pass
var defaultPhoto = "images/avatar-default.png"; // used when no photo is picked
var students = [];                              // all our students are stored here
var messageTimer;                               // used to hide the message after a few seconds


// =====================================================
//  SAVING AND LOADING
//  We save the students in the browser (localStorage)
//  and load them again whenever the page opens.
// =====================================================

// Saves the students array in the browser
function saveStudents() {
  try {
    localStorage.setItem("students", JSON.stringify(students));
    return true;
  } catch (error) {
    return false;   // e.g. browser storage is full or blocked
  }
}

// Loads the students. The very first time, we add the 5 sample students.
function loadStudents() {
  var saved = null;
  try {
    saved = localStorage.getItem("students");
  } catch (error) {
    saved = null;
  }

  if (saved !== null) {
    try {
      students = JSON.parse(saved);
      return;
    } catch (error) {
      students = [];          // saved data was broken, so start again with the samples
    }
  }

  // ---------- Sample students (first visit only) ----------
  students.push({ id: 101, name: "Rahul",  age: 21, email: "rahul@gmail.com",  course: "React",      mark: 85, photo: "images/rahul.png" });
  students.push({ id: 102, name: "Anjali", age: 22, email: "anjali@gmail.com", course: "JavaScript", mark: 35, photo: "images/anjali.png" });
  students.push({ id: 103, name: "Arjun",  age: 20, email: "arjun@gmail.com",  course: "React",      mark: 65, photo: "images/arjun.png" });
  students.push({ id: 104, name: "Meera",  age: 23, email: "meera@gmail.com",  course: "Python",     mark: 90, photo: "images/meera.png" });
  students.push({ id: 105, name: "Nithin", age: 21, email: "nithin@gmail.com", course: "JavaScript", mark: 25, photo: "images/nithin.png" });
  saveStudents();
}

loadStudents();   // run it as soon as the page opens


// =====================================================
//  MESSAGES
// =====================================================

// Shows a green (success) or red (error) message for a few seconds.
// boxId says which message box to use (the pop-up form has its own).
function showMessage(text, type, boxId) {
  var messageBox = document.getElementById(boxId || "message");
  messageBox.textContent = text;
  messageBox.className = "message " + type;

  clearTimeout(messageTimer);
  messageTimer = setTimeout(function () {
    messageBox.className = "message hidden";
  }, 3500);
}

// If a photo file can't be found, show the default avatar instead of a broken image
var photoFallback = ' onerror="this.onerror=null;this.src=\'images/avatar-default.png\'"';

// Makes text safe before putting it on the page
function makeSafe(text) {
  text = String(text);
  text = text.replace(/&/g, "&amp;");
  text = text.replace(/</g, "&lt;");
  text = text.replace(/>/g, "&gt;");
  text = text.replace(/"/g, "&quot;");
  return text;
}


// =====================================================
//  STUDENT OPERATIONS (one function for each job)
// =====================================================

// Add a student to the array  -> uses push()
function addStudent(student) {
  students.push(student);
  saveStudents();
}

// Find a student by ID  -> uses find()
function findStudentById(id) {
  return students.find(function (s) {
    return s.id === id;
  });
}

// Update a student  -> uses splice()
function editStudent(id, updatedStudent) {
  var oldStudent = findStudentById(id);
  var position = students.indexOf(oldStudent);
  students.splice(position, 1, updatedStudent);   // remove 1 old, put the new one in
  saveStudents();
}

// Delete a student  -> uses splice()
function deleteStudent(id) {
  var student = findStudentById(id);
  var position = students.indexOf(student);
  students.splice(position, 1);                   // remove 1 student
  saveStudents();
}

// Search by name, ID or course  -> uses filter()
function searchStudents(list, text) {
  var word = text.trim().toLowerCase();
  if (word === "") {
    return list;
  }
  return list.filter(function (s) {
    return s.name.toLowerCase().includes(word) ||
           String(s.id).includes(word) ||
           s.course.toLowerCase().includes(word);
  });
}

// Filter by course  -> uses filter()
function filterByCourse(list, course) {
  if (course === "All") {
    return list;
  }
  return list.filter(function (s) {
    return s.course === course;
  });
}

// Students who scored 40 or more  -> uses filter()
function getPassedStudents() {
  return students.filter(function (s) {
    return s.mark >= passMark;
  });
}

// Students who scored below 40  -> uses filter()
function getFailedStudents() {
  return students.filter(function (s) {
    return s.mark < passMark;
  });
}

// Total number of students
function getTotalStudents() {
  return students.length;
}

// Add up all the marks  -> uses reduce()
function getTotalMarks() {
  return students.reduce(function (sum, s) {
    return sum + s.mark;
  }, 0);
}

// Average marks = total marks / number of students
function getAverageMarks() {
  if (students.length === 0) {
    return 0;
  }
  var average = getTotalMarks() / students.length;
  return average.toFixed(1);                      // keep 1 decimal place
}


// =====================================================
//  VALIDATION
// =====================================================

// Checks the student details.
// editingId is the ID we are editing (or null when adding a new student).
// Gives back an error message, or "" if everything is fine.
function validateStudent(s, editingId) {
  if (isNaN(s.id) || s.id <= 0) {
    return "Please enter a valid Student ID.";
  }

  // Don't allow the same ID twice (it's fine when editing that same student)
  if (findStudentById(s.id) && s.id !== editingId) {
    return "Student ID " + s.id + " already exists.";
  }

  if (s.name.length < 2) {
    return "Name must have at least 2 letters.";
  }
  if (/[0-9]/.test(s.name)) {
    return "Name should not have numbers in it.";
  }

  if (isNaN(s.age) || s.age < 5 || s.age > 100) {
    return "Age must be between 5 and 100.";
  }

  if (!s.email.includes("@") || !s.email.includes(".")) {
    return "Please enter a valid email address.";
  }

  if (s.course === "") {
    return "Please select a course.";
  }

  if (isNaN(s.mark) || s.mark < 0 || s.mark > 100) {
    return "Mark must be between 0 and 100.";
  }

  return "";   // no problems found
}


//  ------------------------------------------------------------
//  PART 2: THE PAGE
//  ------------------------------------------------------------

var statusFilter = "all";   // which list is showing: all, passed or failed
var currentPage = 1;        // which page of the table we are on
var pageSize = 5;           // how many students per page
var editingId = null;       // null means we are adding, otherwise the ID we are editing
var newPhoto = "";          // photo chosen in the form

// small icons used inside the table buttons
var iconEdit  = '<svg class="icon" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
var iconTrash = '<svg class="icon" viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>';

// ---------- Get the things we need from the page ----------
var studentTable = document.getElementById("studentTable");
var cardGrid     = document.getElementById("cardGrid");
var searchInput  = document.getElementById("searchInput");
var topSearch    = document.getElementById("topSearch");
var courseFilter = document.getElementById("courseFilter");
var pageButtons  = document.getElementById("pageButtons");
var pageSizeBox  = document.getElementById("pageSize");
var studentForm  = document.getElementById("studentForm");
var modal        = document.getElementById("modal");


// =====================================================
//  DASHBOARD
// =====================================================

// Updates the 4 number cards and the tab counts
function updateStats() {
  var total = getTotalStudents();
  var passed = getPassedStudents().length;
  var failed = getFailedStudents().length;
  var passRate = total === 0 ? 0 : Math.round(passed / total * 100);

  document.getElementById("statTotal").textContent   = total;
  document.getElementById("statAverage").textContent = getAverageMarks();
  document.getElementById("statPassed").textContent  = passed;
  document.getElementById("statFailed").textContent  = failed;
  document.getElementById("subPassed").textContent   = passRate + "% pass rate";

  document.getElementById("tabAll").textContent    = total;
  document.getElementById("tabPassed").textContent = passed;
  document.getElementById("tabFailed").textContent = failed;

  // pass / fail ring
  document.getElementById("donut").style.background =
    "conic-gradient(var(--light-green) 0 " + passRate + "%, #D98A80 " + passRate + "% 100%)";
  document.getElementById("donutText").textContent = passRate + "%";
  document.getElementById("legendPassed").textContent = passed;
  document.getElementById("legendFailed").textContent = failed;
}

// "Students by Course" bars  -> uses map()
function displayCourseBars() {
  var courses = [];
  students.forEach(function (s) {
    if (!courses.includes(s.course)) {
      courses.push(s.course);
    }
  });

  var rows = courses.map(function (course) {
    var count = students.filter(function (s) { return s.course === course; }).length;
    var percent = Math.round(count / students.length * 100);
    return '<div class="course-row">' +
      '<div class="top"><span>' + makeSafe(course) + '</span><b>' + count + '</b></div>' +
      '<div class="track"><i style="width:' + percent + '%"></i></div>' +
    '</div>';
  });

  document.getElementById("courseBars").innerHTML = rows.length ? rows.join("") : '<p class="empty">No students yet.</p>';
}

// Top 4 students by mark, shown as cards  -> uses map()
function displayCards() {
  // slice() makes a copy so sorting does not change the real list
  var top = students.slice().sort(function (a, b) { return b.mark - a.mark; }).slice(0, 4);

  if (top.length === 0) {
    cardGrid.innerHTML = '<p class="empty">No students yet. Go to the Students page to add one.</p>';
    return;
  }

  var cards = top.map(function (s) {
    var extraClass = s.mark >= passMark ? "" : " fail";
    return '<div class="student-card' + extraClass + '">' +
      '<img class="card-photo" src="' + makeSafe(s.photo) + '" alt="' + makeSafe(s.name) + '"' + photoFallback + '>' +
      '<h4>' + makeSafe(s.name) + '</h4>' +
      '<p>' + makeSafe(s.course) + ' &bull; Age ' + s.age + '</p>' +
      '<p>Mark: <strong>' + s.mark + '</strong></p>' +
    '</div>';
  });
  cardGrid.innerHTML = cards.join("");
}


// =====================================================
//  STUDENTS TABLE WITH SEARCH, FILTERS AND PAGINATION
// =====================================================

// Gives back the students that match the tab, the search and the course filter
function getFilteredStudents() {
  var list = students;
  if (statusFilter === "passed") {
    list = getPassedStudents();
  }
  if (statusFilter === "failed") {
    list = getFailedStudents();
  }
  list = searchStudents(list, searchInput.value);   // name, ID or course
  list = filterByCourse(list, courseFilter.value);
  return list;
}

// Builds the table for the current page  -> uses map()
function displayTable() {
  var list = getFilteredStudents();

  // work out the pages
  var totalPages = Math.max(1, Math.ceil(list.length / pageSize));
  if (currentPage > totalPages) {
    currentPage = totalPages;
  }
  var start = (currentPage - 1) * pageSize;
  var pageList = list.slice(start, start + pageSize);   // only this page's students

  if (pageList.length === 0) {
    studentTable.innerHTML = '<tr><td colspan="7" class="empty">No students found. Try a different search.</td></tr>';
  } else {
    var rows = pageList.map(function (s) {
      var passed = s.mark >= passMark;
      return '<tr>' +
        '<td><div class="student-cell">' +
          '<img class="thumb" src="' + makeSafe(s.photo) + '" alt="' + makeSafe(s.name) + '"' + photoFallback + '>' +
          '<div><strong>' + makeSafe(s.name) + '</strong><span>' + makeSafe(s.email) + '</span></div>' +
        '</div></td>' +
        '<td>' + s.id + '</td>' +
        '<td>' + s.age + '</td>' +
        '<td><span class="pill">' + makeSafe(s.course) + '</span></td>' +
        '<td><div class="mark"><b>' + s.mark + '</b><div class="bar"><i class="' + (passed ? "" : "low") + '" style="width:' + s.mark + '%"></i></div></div></td>' +
        '<td><span class="badge ' + (passed ? "pass" : "fail") + '">' + (passed ? "Passed" : "Failed") + '</span></td>' +
        '<td><div class="actions">' +
          '<button class="icon-btn" title="Edit" onclick="startEdit(' + s.id + ')">' + iconEdit + '</button>' +
          '<button class="icon-btn delete" title="Delete" onclick="confirmDelete(' + s.id + ')">' + iconTrash + '</button>' +
        '</div></td>' +
      '</tr>';
    });
    studentTable.innerHTML = rows.join("");
  }

  displayPagination(list.length, totalPages, start, pageList.length);
}

// Page numbers to show, for example: 1 ... 4 5 6 ... 9
function getPageNumbers(totalPages, current) {
  var pages = [];
  for (var i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - current) <= 1) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== "...") {
      pages.push("...");
    }
  }
  return pages;
}

// Builds the "Showing 1-5 of 12" text and the page buttons
function displayPagination(totalStudents, totalPages, start, countOnPage) {
  var info = document.getElementById("pageInfo");
  if (totalStudents === 0) {
    info.textContent = "Showing 0 students";
  } else {
    info.textContent = "Showing " + (start + 1) + "-" + (start + countOnPage) + " of " + totalStudents + " students";
  }

  var html = '<button class="page-btn" data-page="' + (currentPage - 1) + '"' + (currentPage === 1 ? " disabled" : "") + '>&lsaquo;</button>';

  getPageNumbers(totalPages, currentPage).forEach(function (p) {
    if (p === "...") {
      html += '<span class="dots">...</span>';
    } else {
      html += '<button class="page-btn' + (p === currentPage ? " active" : "") + '" data-page="' + p + '">' + p + '</button>';
    }
  });

  html += '<button class="page-btn" data-page="' + (currentPage + 1) + '"' + (currentPage === totalPages ? " disabled" : "") + '>&rsaquo;</button>';
  pageButtons.innerHTML = html;
}

// Fills the course drop-down with the courses our students are in
function updateCourseOptions() {
  var selected = courseFilter.value || "All";
  var courses = ["All"];

  students.forEach(function (s) {
    if (!courses.includes(s.course)) {
      courses.push(s.course);
    }
  });

  var options = courses.map(function (course) {
    var label = (course === "All") ? "All Courses" : course;
    return '<option value="' + makeSafe(course) + '">' + makeSafe(label) + '</option>';
  });
  courseFilter.innerHTML = options.join("");
  courseFilter.value = courses.includes(selected) ? selected : "All";
}

// Refreshes everything on the screen. Call this after any change.
function refreshAll() {
  updateStats();
  updateCourseOptions();
  displayCourseBars();
  displayCards();
  displayTable();
}


// =====================================================
//  PAGES (Dashboard and Students)
// =====================================================

var pageTitles = {
  dashboard: ["Dashboard", "Overview of your students and results"],
  students:  ["Students", "Search, filter and manage all student records"]
};

// Shows one page and hides the other
function showPage(name) {
  ["dashboard", "students"].forEach(function (p) {
    var page = document.getElementById("page-" + p);
    if (p === name) {
      page.classList.remove("hidden");
    } else {
      page.classList.add("hidden");
    }
  });

  document.getElementById("pageTitle").textContent = pageTitles[name][0];
  document.getElementById("pageSub").textContent = pageTitles[name][1];

  // highlight the matching sidebar button
  document.querySelectorAll(".nav-btn").forEach(function (btn) {
    if (btn.dataset.nav === name) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  window.scrollTo(0, 0);
}

// Chooses All / Passed / Failed on the Students page
function setStatusFilter(name) {
  statusFilter = name;
  currentPage = 1;

  document.querySelectorAll(".tab").forEach(function (tab) {
    if (tab.dataset.filter === name) {
      tab.classList.add("active");
    } else {
      tab.classList.remove("active");
    }
  });

  displayTable();
}


// =====================================================
//  POP-UP FORM: add and edit
// =====================================================

function openForm() {
  modal.classList.remove("hidden");
}

function closeForm() {
  modal.classList.add("hidden");
  resetForm();
}

// Clears the form and puts it back to "Add" mode
function resetForm() {
  editingId = null;
  newPhoto = "";
  studentForm.reset();
  document.getElementById("formMessage").className = "message hidden";
  document.getElementById("photoPreview").src = defaultPhoto;
  document.getElementById("studentId").disabled = false;
  document.getElementById("formTitle").textContent = "Add Student";
  document.getElementById("saveBtn").textContent = "Add Student";
}

// Edit: fills the form with a student's details and opens it
function startEdit(id) {
  var s = findStudentById(id);

  resetForm();
  editingId = id;

  document.getElementById("studentId").value = s.id;
  document.getElementById("studentId").disabled = true;    // the ID can't be changed
  document.getElementById("studentName").value = s.name;
  document.getElementById("studentAge").value = s.age;
  document.getElementById("studentEmail").value = s.email;
  document.getElementById("studentCourse").value = s.course;
  document.getElementById("studentMark").value = s.mark;
  document.getElementById("photoPreview").src = s.photo;

  document.getElementById("formTitle").textContent = "Edit Student";
  document.getElementById("saveBtn").textContent = "Save Changes";

  openForm();
}

// Decides which photo to save for the student
function getPhotoForStudent() {
  if (newPhoto !== "") {
    return newPhoto;                                  // a new photo was picked
  }
  if (editingId !== null) {
    return findStudentById(editingId).photo;          // keep the old photo
  }
  return defaultPhoto;                                // no photo, use the default
}

// When a photo is picked, read it and show a small preview
document.getElementById("studentPhoto").addEventListener("change", function (event) {
  var file = event.target.files[0];
  if (!file) {
    return;
  }

  if (file.size > 500000) {
    showMessage("That photo is too big. Please choose one under 500 KB.", "error", "formMessage");
    event.target.value = "";
    return;
  }

  var reader = new FileReader();
  reader.onload = function () {
    newPhoto = reader.result;
    document.getElementById("photoPreview").src = newPhoto;
  };
  reader.readAsDataURL(file);
});

// When the form is submitted (Add or Save Changes button)
studentForm.addEventListener("submit", function (event) {
  event.preventDefault();   // stop the page from reloading

  // collect everything the user typed
  var student = {
    id: editingId !== null ? editingId : parseInt(document.getElementById("studentId").value),
    name: document.getElementById("studentName").value.trim(),
    age: parseInt(document.getElementById("studentAge").value),
    email: document.getElementById("studentEmail").value.trim(),
    course: document.getElementById("studentCourse").value,
    mark: parseInt(document.getElementById("studentMark").value),
    photo: getPhotoForStudent()
  };

  // check it first (errors show inside the pop-up and it stays open)
  var error = validateStudent(student, editingId);
  if (error !== "") {
    showMessage(error, "error", "formMessage");
    return;
  }

  // then save it
  var message;
  if (editingId !== null) {
    editStudent(editingId, student);
    message = student.name + " was updated successfully.";
  } else {
    addStudent(student);
    message = student.name + " was added successfully.";
  }

  refreshAll();
  closeForm();
  showMessage(message, "success");
});


// =====================================================
//  DELETE (asks first)
// =====================================================
function confirmDelete(id) {
  var student = findStudentById(id);
  var sure = confirm("Are you sure you want to delete " + student.name + "?");

  if (sure) {
    deleteStudent(id);
    refreshAll();
    showMessage(student.name + " was deleted.", "success");
  }
}


// =====================================================
//  CLICK AND TYPING EVENTS
// =====================================================

// Sidebar buttons
document.querySelectorAll(".nav-btn").forEach(function (btn) {
  btn.addEventListener("click", function () {
    showPage(btn.dataset.nav);
  });
});

// All / Passed / Failed buttons
document.querySelectorAll(".tab").forEach(function (tab) {
  tab.addEventListener("click", function () {
    setStatusFilter(tab.dataset.filter);
  });
});

// Page number buttons (one listener for all of them)
pageButtons.addEventListener("click", function (event) {
  var button = event.target.closest(".page-btn");
  if (button && !button.disabled) {
    currentPage = parseInt(button.dataset.page);
    displayTable();
  }
});

// "Rows" drop-down: how many students per page
pageSizeBox.addEventListener("change", function () {
  pageSize = parseInt(pageSizeBox.value);
  currentPage = 1;
  displayTable();
});

// Search box and course drop-down (always go back to page 1)
searchInput.addEventListener("input", function () {
  topSearch.value = searchInput.value;
  currentPage = 1;
  displayTable();
});
courseFilter.addEventListener("change", function () {
  currentPage = 1;
  displayTable();
});

// Search box in the top bar: go to the Students page and search
topSearch.addEventListener("input", function () {
  searchInput.value = topSearch.value;
  currentPage = 1;
  showPage("students");
  displayTable();
});

// "Add Student" button opens an empty form
document.getElementById("addBtn").addEventListener("click", function () {
  resetForm();
  openForm();
});

// Ways to close the pop-up: X button, Cancel button, clicking outside, Escape key
document.getElementById("closeBtn").addEventListener("click", closeForm);
document.getElementById("cancelBtn").addEventListener("click", closeForm);
modal.addEventListener("click", function (event) {
  if (event.target === modal) {      // only when the dark background itself is clicked
    closeForm();
  }
});
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeForm();
  }
});


// =====================================================
//  STAT CARDS: the dark green moves to the card you touch,
//  and clicking a card opens its student list
// =====================================================
var statCards = document.querySelectorAll(".stat-card");

// Takes the dark green off every card, then puts it on the chosen one
function moveDarkCard(chosenCard) {
  statCards.forEach(function (card) {
    card.classList.remove("dark");
  });
  chosenCard.classList.add("dark");
}

statCards.forEach(function (card) {
  card.addEventListener("mouseenter", function () {   // mouse moves over the card
    moveDarkCard(card);
  });

  card.addEventListener("click", function () {        // click or tap on the card
    moveDarkCard(card);

    // Total -> all students, Passed -> passed list, Failed -> failed list
    var go = card.dataset.go;
    if (go) {
      setStatusFilter(go);
      showPage("students");
    }
  });
});


// =====================================================
//  START THE PAGE
// =====================================================
refreshAll();