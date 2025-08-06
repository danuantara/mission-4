document.addEventListener("DOMContentLoaded", function () {
  const currentDateEl = document.getElementById("currentDate");
  const openModalBtn = document.getElementById("openModalButton");
  const closeModalBtn = document.getElementById("closeModalButton");
  const modal = document.getElementById("todoModal");
  const addTaskBtn = document.getElementById("addTaskButton");
  const taskInput = document.getElementById("addTask");
  const taskPriority = document.getElementById("taskPriority");
  const taskList = document.getElementById("taskList");
  const itemsLeft = document.getElementById("items-left");
  const clearCompletedBtn = document.getElementById("clear-completed");
  const emptyState = document.querySelector(".empty-state");
  const filterButtons = document.querySelectorAll(".filter-button");
  const todoListContainer = document.querySelector(".todo-list");

  let tasks = [];
  let currentFilter = "all";

  function updateTime() {
    const now = new Date();
    const options = {
      weekday: "long",
      year: "numeric",
      day: "numeric",
      month: "long",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    };
    currentDateEl.textContent = now.toLocaleString("en-US", options);
  }
  setInterval(updateTime, 1000);
  updateTime();

  openModalBtn.addEventListener("click", () => (modal.style.display = "flex"));
  closeModalBtn.addEventListener("click", () => (modal.style.display = "none"));

  function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }

  function loadTasks() {
    const stored = localStorage.getItem("tasks");
    tasks = stored ? JSON.parse(stored) : [];
  }

  addTaskBtn.addEventListener("click", () => {
    const text = taskInput.value.trim();
    const priority = taskPriority.value;

    if (text) {
      tasks.push({
        id: Date.now(),
        text,
        priority,
        completed: false,
      });
      taskInput.value = "";
      modal.style.display = "none";
      saveTasks();
      renderTasks(currentFilter);
    }
  });

  function renderTasks(filter = "all") {
    taskList.innerHTML = "";

    const filteredTasks = tasks.filter((task) => {
      if (filter === "active") return !task.completed;
      if (filter === "completed") return task.completed;
      return true;
    });

    filteredTasks.forEach((task) => {
      const li = document.createElement("li");

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = task.completed;
      checkbox.addEventListener("change", () => {
        task.completed = checkbox.checked;
        saveTasks();
        renderTasks(currentFilter);
      });

      const spanText = document.createElement("span");
      spanText.className = "task-text";
      spanText.textContent = task.text;
      if (task.completed) {
        spanText.classList.add("task-completed");
      }

      const spanPriority = document.createElement("span");
      spanPriority.className = `task-priority ${task.priority}`;
      spanPriority.textContent = task.priority;

      const deleteBtn = document.createElement("button");
      deleteBtn.className = "delete-button";
      deleteBtn.innerHTML = `<i data-feather="x"></i>`;
      deleteBtn.addEventListener("click", () => {
        tasks = tasks.filter((t) => t.id !== task.id);
        saveTasks();
        renderTasks(currentFilter);
      });

      li.append(checkbox, spanText, spanPriority, deleteBtn);
      taskList.appendChild(li);
    });

    feather.replace();
    updateEmptyState(filteredTasks.length);
    updateItemsLeft();
  }

  function updateEmptyState(visibleCount) {
    const isEmpty = visibleCount === 0;
    emptyState.classList.toggle("hidden", !isEmpty);
    todoListContainer.style.display = isEmpty ? "none" : "block";
  }

  function updateItemsLeft() {
    const count = tasks.filter((task) => !task.completed).length;
    itemsLeft.textContent = `${count} item${
      count !== 0 && count !== 1 ? "s" : ""
    } left`;
  }

  clearCompletedBtn.addEventListener("click", () => {
    tasks = tasks.filter((task) => !task.completed);
    saveTasks();
    renderTasks(currentFilter);
  });

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      currentFilter = button.dataset.filter;
      renderTasks(currentFilter);
    });
  });

  loadTasks();
  renderTasks(currentFilter);
});
