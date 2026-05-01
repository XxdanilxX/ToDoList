/* =========================================================
   STATE — глобальное состояние приложения
   ========================================================= */

let state = {
    lists: {
        "my-task": {
            name: "My Task",
            tasks: []
        }
    },
    activeList: "my-task",
    selectedDate: null,
    month: new Date().getMonth(),
    year: new Date().getFullYear()
};

// Контекст правого клика (меню)
let context = {
    taskId: null,
    listId: null
};

// Режим редактирования
let editingTask = null;
let editingList = null;


/* =========================================================
   RENDER — общий ререндер приложения
   ========================================================= */

function renderAll() {
    renderLists();
    renderTasks();
    renderCalendar();

    // Обновление заголовка активного списка
    document.getElementById("listTitle").innerText =
        state.lists[state.activeList].name;
}


/* =========================================================
   LISTS — работа со списками
   ========================================================= */

function renderLists() {
    const menu = document.getElementById("menu");

    // Очистка и базовый заголовок
    menu.innerHTML = `<p class="menu-title">FAVORITE</p>`;

    Object.keys(state.lists).forEach(id => {
        const list = state.lists[id];

        let el = document.createElement("div");
        el.className =
            "menu-item" + (id === state.activeList ? " active" : "");
        el.innerText = list.name;

        // Переключение списка
        el.onclick = () => {
            state.activeList = id;
            renderAll();
        };

        // Контекстное меню
        el.oncontextmenu = (e) => {
            e.preventDefault();
            context.listId = id;
            showMenu("listMenu", e);
        };

        menu.appendChild(el);
    });

    // Кнопка добавления списка
    let add = document.createElement("div");
    add.className = "menu-item add-dashboard";
    add.innerText = "+ New dashboard";
    add.onclick = () => openListModal();

    menu.appendChild(add);
}


/* =========================================================
   TASKS — рендер задач
   ========================================================= */

function renderTasks() {
    const wrap = document.getElementById("tasks");

    // Базовая разметка
    wrap.innerHTML = `
        <h4>TODAY TASK</h4>
        <div class="add-task" onclick="openTaskModal()">+ Add task</div>
    `;

    let tasks = state.lists[state.activeList].tasks;

    // Фильтр по дате
    if (state.selectedDate) {
        tasks = tasks.filter(t => t.date === state.selectedDate);
    }

    tasks.forEach(task => {
        let div = document.createElement("div");

        div.className =
            "task" + (task.done ? " completed" : "");

        div.innerHTML = `
            <div class="task-left">
                <input type="checkbox"
                    ${task.done ? "checked" : ""}
                    onchange="toggleDone(${task.id})">

                <span>${task.title}</span>
            </div>

            <div class="task-right">
                <small>${task.date || ""}</small>

                <span class="star ${task.priority ? "active" : ""}"
                    onclick="togglePriority(${task.id})">★</span>
            </div>
        `;

        // Контекстное меню задачи
        div.oncontextmenu = (e) => {
            e.preventDefault();
            context.taskId = task.id;
            showMenu("taskMenu", e);
        };

        wrap.appendChild(div);
    });
}


/* =========================================================
   TASK ACTIONS — действия с задачами
   ========================================================= */

function toggleDone(id) {
    const task =
        state.lists[state.activeList].tasks.find(t => t.id === id);

    if (!task) return;

    task.done = !task.done;
    renderTasks();
}

function togglePriority(id) {
    const task =
        state.lists[state.activeList].tasks.find(t => t.id === id);

    if (!task) return;

    task.priority = !task.priority;
    renderTasks();
}

function deleteTask() {
    const list = state.lists[state.activeList];

    list.tasks =
        list.tasks.filter(t => t.id !== context.taskId);

    renderAll();
}


/* =========================================================
   TASK MODAL — модалка задач
   ========================================================= */

function openTaskModal(id = null) {
    editingTask = id;

    const modal = document.getElementById("taskModal");
    const titleInput = document.getElementById("taskTitle");
    const dateInput = document.getElementById("taskDate");

    modal.classList.add("active");

    if (id) {
        const task =
            state.lists[state.activeList].tasks.find(t => t.id === id);

        titleInput.value = task.title;
        dateInput.value = task.date;
    } else {
        titleInput.value = "";
        dateInput.value = "";
    }
}

function closeTaskModal() {
    document
        .getElementById("taskModal")
        .classList.remove("active");
}

function saveTask() {
    const title =
        document.getElementById("taskTitle").value.trim();

    const date =
        document.getElementById("taskDate").value;

    if (!title) return;

    const list = state.lists[state.activeList];

    if (editingTask) {
        const task =
            list.tasks.find(t => t.id === editingTask);

        task.title = title;
        task.date = date;
    } else {
        list.tasks.push({
            id: Date.now(),
            title,
            date,
            done: false,
            priority: false
        });
    }

    closeTaskModal();
    renderAll();
}


/* =========================================================
   LIST MODAL — модалка списков
   ========================================================= */

function openListModal(id = null) {
    editingList = id;

    const modal = document.getElementById("listModal");
    const input = document.getElementById("listName");

    input.value = id ? state.lists[id].name : "";

    modal.classList.add("active");
    input.focus();
}

function closeListModal() {
    document
        .getElementById("listModal")
        .classList.remove("active");
}

function saveList() {
    const input = document.getElementById("listName");
    const name = input.value.trim();

    if (!name) return;

    if (editingList) {
        state.lists[editingList].name = name;
    } else {
        // Генерация уникального id
        const id =
            name
                .toLowerCase()
                .replace(/[^a-zа-я0-9\s]/gi, "")
                .replace(/\s+/g, "-") +
            "-" + Date.now();

        state.lists[id] = {
            name,
            tasks: []
        };

        state.activeList = id;
    }

    closeListModal();
    renderAll();
}

function deleteList() {
    // Нельзя удалить последний список
    if (Object.keys(state.lists).length === 1) return;

    delete state.lists[context.listId];

    state.activeList = Object.keys(state.lists)[0];
    renderAll();
}


/* =========================================================
   CONTEXT MENU — правый клик
   ========================================================= */

function showMenu(id, e) {
    e.preventDefault();
    e.stopPropagation();

    // Скрыть все меню
    document
        .querySelectorAll(".context-menu")
        .forEach(m => m.style.display = "none");

    const menu = document.getElementById(id);

    menu.style.display = "block";
    menu.style.left = e.pageX + "px";
    menu.style.top = e.pageY + "px";
}

// Закрытие меню при клике вне
document.addEventListener("click", (e) => {
    if (!e.target.closest(".context-menu")) {
        document
            .querySelectorAll(".context-menu")
            .forEach(m => m.style.display = "none");

        context.taskId = null;
        context.listId = null;
    }
});


/* =========================================================
   CALENDAR — календарь
   ========================================================= */

function renderCalendar() {
    const cal = document.getElementById("calendar");
    const title = document.getElementById("calendarTitle");

    cal.innerHTML = "";

    const dateObj =
        new Date(state.year, state.month);

    // Заголовок месяца
    title.innerText =
        dateObj.toLocaleString("en", {
            month: "long",
            year: "numeric"
        });

    const days =
        new Date(state.year, state.month + 1, 0).getDate();

    for (let i = 1; i <= days; i++) {
        const fullDate =
            `${state.year}-${String(state.month + 1).padStart(2, "0")}-${String(i).padStart(2, "0")}`;

        let el = document.createElement("div");
        el.innerText = i;

        if (fullDate === state.selectedDate) {
            el.classList.add("active");
        }

        el.onclick = () => {
            state.selectedDate = fullDate;
            renderTasks();
            renderCalendar();
        };

        cal.appendChild(el);
    }
}

function prevMonth() {
    state.month--;

    if (state.month < 0) {
        state.month = 11;
        state.year--;
    }

    renderCalendar();
}

function nextMonth() {
    state.month++;

    if (state.month > 11) {
        state.month = 0;
        state.year++;
    }

    renderCalendar();
}

function clearFilter() {
    state.selectedDate = null;
    renderTasks();
    renderCalendar();
}


/* =========================================================
   INIT — запуск приложения
   ========================================================= */

renderAll();