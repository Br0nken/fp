// ============================================
// МОДЕЛЬ ДАННЫХ (чистые функции для работы с задачами)
// ============================================

// Генерация уникального ID
const generateId = () => Date.now() + Math.random().toString(36).substr(2, 9);

// Создание новой задачи (чистая функция)
const createTask = (text) => ({
    id: generateId(),
    text: text.trim(),
    completed: false,
    createdAt: new Date().toISOString()
});

// Добавление задачи (иммутабельно)
const addTask = (tasks, newTask) => [...tasks, newTask];

// Удаление задачи по ID (иммутабельно)
const deleteTask = (tasks, taskId) => tasks.filter(task => task.id !== taskId);

// Переключение статуса задачи (иммутабельно)
const toggleTaskStatus = (tasks, taskId) => 
    tasks.map(task => 
        task.id === taskId 
            ? { ...task, completed: !task.completed }
            : task
    );

// Удаление всех выполненных задач (иммутабельно)
const clearCompletedTasks = (tasks) => tasks.filter(task => !task.completed);

// ============================================
// ФУНКЦИИ ВЫСШЕГО ПОРЯДКА ДЛЯ ФИЛЬТРАЦИИ
// ============================================

// Функция-фильтр для активных задач
const isActive = (task) => !task.completed;

// Функция-фильтр для выполненных задач
const isCompleted = (task) => task.completed;

// Функция высшего порядка для фильтрации задач
const filterTasks = (tasks, filterFn) => tasks.filter(filterFn);

// ============================================
// ФУНКЦИИ ДЛЯ СТАТИСТИКИ (чистые функции)
// ============================================

// Подсчёт общего количества задач
const getTotalCount = (tasks) => tasks.length;

// Подсчёт выполненных задач
const getCompletedCount = (tasks) => tasks.filter(isCompleted).length;

// Подсчёт активных задач
const getActiveCount = (tasks) => tasks.filter(isActive).length;

// ============================================
// UI ФУНКЦИИ (чистые функции для рендеринга)
// ============================================

// Функция для отображения статистики
const updateStats = (tasks) => {
    document.getElementById('totalCount').textContent = getTotalCount(tasks);
    document.getElementById('completedCount').textContent = getCompletedCount(tasks);
    document.getElementById('activeCount').textContent = getActiveCount(tasks);
};

// Функция для создания DOM элемента задачи
const createTaskElement = (task, onToggle, onDelete) => {
    const li = document.createElement('li');
    li.className = 'task-item';
    li.dataset.id = task.id;
    
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.completed;
    checkbox.addEventListener('change', () => onToggle(task.id));
    
    const span = document.createElement('span');
    span.className = `task-text ${task.completed ? 'completed' : ''}`;
    span.textContent = task.text;
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = 'Удалить';
    deleteBtn.addEventListener('click', () => onDelete(task.id));
    
    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(deleteBtn);
    
    return li;
};

// Функция высшего порядка для рендеринга списка задач
const renderTaskList = (tasks, filterType, onToggle, onDelete) => {
    const taskListElement = document.getElementById('taskList');
    
    // Выбор функции фильтрации на основе типа (функция высшего порядка)
    let filterFn;
    switch(filterType) {
        case 'active':
            filterFn = isActive;
            break;
        case 'completed':
            filterFn = isCompleted;
            break;
        default:
            filterFn = () => true;
    }
    
    // Применяем фильтр (используем функцию высшего порядка)
    const filteredTasks = filterTasks(tasks, filterFn);
    
    // Очищаем контейнер
    taskListElement.innerHTML = '';
    
    // Отображаем задачи или сообщение о пустом списке
    if (filteredTasks.length === 0) {
        const emptyMessage = document.createElement('div');
        emptyMessage.className = 'empty-state';
        emptyMessage.textContent = filterType === 'all' && tasks.length === 0 
            ? '✨ Нет задач. Добавьте первую задачу!' 
            : '📭 Нет задач в этой категории';
        taskListElement.appendChild(emptyMessage);
    } else {
        // Функция высшего порядка: map для создания элементов
        filteredTasks.forEach(task => {
            const taskElement = createTaskElement(task, onToggle, onDelete);
            taskListElement.appendChild(taskElement);
        });
    }
};

// ============================================
// УПРАВЛЕНИЕ СОСТОЯНИЕМ ПРИЛОЖЕНИЯ
// ============================================

// Начальное состояние (иммутабельное)
const initialState = {
    tasks: [],
    currentFilter: 'all'
};

// Состояние приложения (закрыто для прямого изменения)
let appState = { ...initialState };

// Обновление состояния (чистая функция)
const updateState = (newState) => {
    appState = { ...appState, ...newState };
    return appState;
};

// ============================================
// ОБРАБОТЧИКИ СОБЫТИЙ (чистые операции)
// ============================================

// Функция для полного обновления UI
const refreshUI = () => {
    updateStats(appState.tasks);
    renderTaskList(
        appState.tasks, 
        appState.currentFilter, 
        handleToggleTask, 
        handleDeleteTask
    );
};

// Добавление задачи
const handleAddTask = (taskText) => {
    if (!taskText || taskText.trim() === '') {
        alert('Пожалуйста, введите текст задачи');
        return;
    }
    
    const newTask = createTask(taskText);
    const newTasks = addTask(appState.tasks, newTask);
    updateState({ tasks: newTasks });
    refreshUI();
};

// Удаление задачи
const handleDeleteTask = (taskId) => {
    const newTasks = deleteTask(appState.tasks, taskId);
    updateState({ tasks: newTasks });
    refreshUI();
};

// Переключение статуса задачи
const handleToggleTask = (taskId) => {
    const newTasks = toggleTaskStatus(appState.tasks, taskId);
    updateState({ tasks: newTasks });
    refreshUI();
};

// Очистка выполненных задач
const handleClearCompleted = () => {
    const newTasks = clearCompletedTasks(appState.tasks);
    updateState({ tasks: newTasks });
    refreshUI();
};

// Изменение фильтра
const handleFilterChange = (filterType) => {
    updateState({ currentFilter: filterType });
    
    // Обновляем активную кнопку фильтра
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.filter === filterType) {
            btn.classList.add('active');
        }
    });
    
    refreshUI();
};

// ============================================
// ИНИЦИАЛИЗАЦИЯ ПРИЛОЖЕНИЯ
// ============================================

// Пример данных для демонстрации
const demoData = [
    { id: generateId(), text: 'Изучить функциональное программирование', completed: true, createdAt: new Date().toISOString() },
    { id: generateId(), text: 'Написать чистые функции', completed: false, createdAt: new Date().toISOString() },
    { id: generateId(), text: 'Создать веб-приложение', completed: false, createdAt: new Date().toISOString() }
];

// Инициализация приложения
const init = () => {
    // Загружаем начальные данные (можно заменить на пустой массив)
    updateState({ tasks: demoData, currentFilter: 'all' });
    
    // Навешиваем обработчики событий
    document.getElementById('addTaskBtn').addEventListener('click', () => {
        const input = document.getElementById('taskInput');
        handleAddTask(input.value);
        input.value = ''; // Очищаем поле ввода
        input.focus();
    });
    
    document.getElementById('taskInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const input = document.getElementById('taskInput');
            handleAddTask(input.value);
            input.value = '';
        }
    });
    
    document.getElementById('clearCompletedBtn').addEventListener('click', handleClearCompleted);
    
    // Навешиваем обработчики на фильтры
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            handleFilterChange(btn.dataset.filter);
        });
    });
    
    // Первоначальный рендеринг
    refreshUI();
};

// Запуск приложения после загрузки DOM
document.addEventListener('DOMContentLoaded', init);