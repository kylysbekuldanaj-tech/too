// Жүйедегі алғашқы дефолт тапсырма
let tasks = [
    {
        id: 1,
        title: "Оқу тәжірибесі бойынша есепті аяқтау",
        desc: "Толық есеп беру құжаттарын дайындау",
        date: "2026-05-28",
        category: "Входящие",
        priority: "Высокий",
        fileName: ""
    }
];

let currentCategory = "Входящие";
let selectedFile = null;

// Браузер жүктелгенде бірден іске қосылады
document.addEventListener("DOMContentLoaded", () => {
    document.getElementById('task-date').value = getTodayDate();
    renderTasks();
});

// Бүгінгі күнді алу (Формат: YYYY-MM-DD)
function getTodayDate() {
    const today = new Date();
    return today.toISOString().split('T')[0];
}

// Телефонда мәзірді (Sidebar) ашу және жабу функциясы
function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    sidebar.classList.toggle('open');
}

// Категория ауыстыру («Входящие» / «Сегодня» / «Предстоящие»)
function switchCategory(category) {
    currentCategory = category;
    
    // Белсенді батырма стилін өзгерту
    document.querySelectorAll('.menu-item').forEach(item => item.classList.remove('active'));
    if(category === 'Входящие') document.getElementById('btn-inbox').classList.add('active');
    if(category === 'Сегодня') document.getElementById('btn-today').classList.add('active');
    if(category === 'Предстоящие') document.getElementById('btn-upcoming').classList.add('active');

    document.getElementById('current-category-title').innerText = category;
    
    // Тапсырмаларды қайта сүзіп шығару
    renderTasks();

    // Мобильді нұсқада категория таңдалған соң мәзір жабылуы керек
    const sidebar = document.querySelector('.sidebar');
    if (sidebar.classList.contains('open')) {
        sidebar.classList.remove('open');
    }
}

// Тапсырмаларды экранға шығару (Рендеринг)
function renderTasks() {
    const tasksList = document.getElementById("tasks-list");
    tasksList.innerHTML = "";
    
    const today = getTodayDate();
    let filteredTasks = tasks;

    // Сүзгілеу (Фильтрация) логикасы
    if (currentCategory === "Сегодня") {
        filteredTasks = tasks.filter(t => t.date === today);
    } else if (currentCategory === "Предстоящие") {
        filteredTasks = tasks.filter(t => t.date > today);
    } else {
        filteredTasks = tasks.filter(t => t.category === "Входящие");
    }

    if (filteredTasks.length === 0) {
        tasksList.innerHTML = `<p style="color: #888; font-size: 13px; text-align: center; margin-top: 25px;">Тапсырмалар жоқ</p>`;
        return;
    }

    filteredTasks.forEach(task => {
        const taskItem = document.createElement("div");
        taskItem.className = "task-item";
        
        taskItem.innerHTML = `
            <div class="task-details">
                <div class="task-header">
                    <span class="priority-dot priority-${task.priority}"></span>
                    <span class="task-text">${task.title}</span>
                </div>
                ${task.desc ? `<p class="task-desc-text">${task.desc}</p>` : ''}
                <div class="task-meta">
                    ${task.date ? `<span><i class="fa-solid fa-calendar-day"></i> ${task.date}</span>` : ''}
                    ${task.fileName ? `<span><i class="fa-solid fa-paperclip"></i> ${task.fileName}</span>` : ''}
                </div>
            </div>
            <button class="delete-task-btn" onclick="deleteTask(${task.id})">
                <i class="fa-solid fa-xmark"></i>
            </button>
        `;
        tasksList.appendChild(taskItem);
    });
}

// Жаңа тапсырма қосу функциасы
function addNewTask() {
    const titleInput = document.getElementById("task-title");
    const descInput = document.getElementById("task-desc");
    const dateInput = document.getElementById("task-date");
    const prioritySelect = document.getElementById("task-priority");

    if (!titleInput.value.trim()) {
        alert("Тапсырма атауын жазыңыз!");
        return;
    }

    const newTask = {
        id: Date.now(),
        title: titleInput.value.trim(),
        desc: descInput.value.trim(),
        date: dateInput.value,
        category: "Входящие",
        priority: prioritySelect.value,
        fileName: selectedFile ? selectedFile.name : ""
    };

    tasks.push(newTask);
    clearForm();
    renderTasks();
}

// Файл тіркелгенде (Вложение) оның атын ұстап алу
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) {
        selectedFile = file;
        // Файл аты тым ұзын болса, қысқартып көрсету
        document.getElementById("lbl-file").innerText = file.name.length > 12 ? file.name.substring(0, 10) + "..." : file.name;
    }
}

// Срок (күн) таңдалғанда батырма мәтінін өзгерту
function updateDateLabel() {
    const dateInput = document.getElementById("task-date").value;
    if (dateInput) {
        document.getElementById("lbl-date").innerText = dateInput;
    }
}

// Форманы бастапқы күйге келтіру
function clearForm() {
    document.getElementById("task-title").value = "";
    document.getElementById("task-desc").value = "";
    document.getElementById("task-date").value = getTodayDate();
    document.getElementById("task-priority").value = "Средний";
    document.getElementById("lbl-file").innerText = "Вложение";
    document.getElementById("lbl-date").innerText = "Срок";
    selectedFile = null;
}

// Тапсырманы өшіру
function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    renderTasks();
}

// 🎙️ ДАУЫСПЕН ЕНГІЗУ (Web Speech API)
function startVoiceRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
        alert("Бұл браузер дауыс жазуды қолдамайды. Google Chrome қолдану ұсынылады.");
        return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'kk-KZ'; // Қазақ тіліне баптау
    recognition.interimResults = false;
    
    const voiceBtn = document.getElementById("voice-btn");

    recognition.onstart = () => {
        voiceBtn.classList.add("recording"); // Жазып жатқан кезде қызыл болады
    };

    recognition.onresult = (event) => {
        const textResult = event.results[0][0].transcript;
        document.getElementById("task-title").value = textResult; // Мәтінді жазады
    };

    recognition.onerror = (err) => {
        console.error("Дауыс тану қатесі: ", err.error);
    };

    recognition.onend = () => {
        voiceBtn.classList.remove("recording");
    };

    recognition.start();
}