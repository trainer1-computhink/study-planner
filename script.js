const STORAGE_KEY = "study-planner-tasks";

const taskForm = document.querySelector("#taskForm");
const subjectInput = document.querySelector("#subject");
const taskTitleInput = document.querySelector("#taskTitle");
const taskDateInput = document.querySelector("#taskDate");
const taskTimeInput = document.querySelector("#taskTime");
const taskList = document.querySelector("#taskList");
const progressCount = document.querySelector("#progressCount");
const clearFinishedButton = document.querySelector("#clearFinished");

let tasks = loadTasks();

setTodayAsMinimum();
renderTasks();

taskForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const task = {
    id: Date.now().toString(),
    subject: subjectInput.value.trim(),
    title: taskTitleInput.value.trim(),
    date: taskDateInput.value,
    time: taskTimeInput.value,
    done: false
  };

  if (!task.subject || !task.title || !task.date) {
    return;
  }

  tasks.push(task);
  saveTasks();
  renderTasks();
  taskForm.reset();
  setTodayAsMinimum();
  subjectInput.focus();
});

taskList.addEventListener("click", function (event) {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  const taskId = button.dataset.id;
  const action = button.dataset.action;

  if (action === "toggle") {
    tasks = tasks.map(function (task) {
      if (task.id === taskId) {
        return { ...task, done: !task.done };
      }
      return task;
    });
  }

  if (action === "delete") {
    tasks = tasks.filter(function (task) {
      return task.id !== taskId;
    });
  }

  saveTasks();
  renderTasks();
});

clearFinishedButton.addEventListener("click", function () {
  tasks = tasks.filter(function (task) {
    return !task.done;
  });
  saveTasks();
  renderTasks();
});

function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(savedTasks) ? savedTasks : [];
  } catch (error) {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function setTodayAsMinimum() {
  const today = new Date();
  const localDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");

  taskDateInput.min = localDate;
  if (!taskDateInput.value) {
    taskDateInput.value = localDate;
  }
}

function renderTasks() {
  tasks.sort(function (first, second) {
    const firstDate = first.date + " " + (first.time || "23:59");
    const secondDate = second.date + " " + (second.time || "23:59");
    return firstDate.localeCompare(secondDate);
  });

  taskList.replaceChildren();

  if (tasks.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.className = "empty-state";
    emptyState.textContent = "No tasks yet. Add your first study task above.";
    taskList.appendChild(emptyState);
  } else {
    tasks.forEach(function (task) {
      taskList.appendChild(createTaskElement(task));
    });
  }

  updateProgress();
}

function createTaskElement(task) {
  const article = document.createElement("article");
  article.className = "task" + (task.done ? " done" : "");

  const taskTop = document.createElement("div");
  taskTop.className = "task-top";

  const taskMain = document.createElement("div");
  taskMain.className = "task-main";

  const subject = document.createElement("span");
  subject.className = "task-subject";
  subject.textContent = task.subject;

  const title = document.createElement("span");
  title.className = "task-title";
  title.textContent = task.title;

  const meta = document.createElement("p");
  meta.className = "task-meta";
  meta.textContent = formatDate(task.date) + (task.time ? " at " + formatTime(task.time) : "");

  taskMain.append(subject, title, meta);

  const actions = document.createElement("div");
  actions.className = "task-actions";

  const finishButton = document.createElement("button");
  finishButton.className = "task-button finish-button";
  finishButton.type = "button";
  finishButton.dataset.action = "toggle";
  finishButton.dataset.id = task.id;
  finishButton.textContent = task.done ? "Undo" : "Finished";
  finishButton.setAttribute("aria-label", task.done ? "Mark task unfinished" : "Mark task finished");

  const deleteButton = document.createElement("button");
  deleteButton.className = "task-button delete-button";
  deleteButton.type = "button";
  deleteButton.dataset.action = "delete";
  deleteButton.dataset.id = task.id;
  deleteButton.textContent = "Delete";
  deleteButton.setAttribute("aria-label", "Delete " + task.title);

  actions.append(finishButton, deleteButton);
  taskTop.append(taskMain, actions);
  article.appendChild(taskTop);

  return article;
}

function formatDate(dateString) {
  const date = new Date(dateString + "T12:00:00");
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric"
  });
}

function formatTime(timeString) {
  const [hours, minutes] = timeString.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit"
  });
}

function updateProgress() {
  if (tasks.length === 0) {
    progressCount.textContent = "0%";
    clearFinishedButton.hidden = true;
    return;
  }

  const finishedCount = tasks.filter(function (task) {
    return task.done;
  }).length;

  progressCount.textContent = Math.round((finishedCount / tasks.length) * 100) + "%";
  clearFinishedButton.hidden = finishedCount === 0;
}
