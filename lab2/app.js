const generateId = () => Date.now() + Math.random().toString(36).substr(2, 9);

const createTask = (text) => ({
    id: generateId(),
    text: text.trim(),
    completed: false,
    createdAt: new Date().toISOString()
});

const addTask = (tasks, newTask) => [...tasks, newTask];

const deleteTask = (tasks, taskId) => tasks.filter(task => task.id !== taskId);

const toggleTaskStatus = (tasks, taskId) => 
    tasks.map(task => 
        task.id === taskId 
            ? { ...task, completed: !task.completed }
            : task
    );

const clearCompletedTasks = (tasks) => tasks.filter(task => !task.completed);

const isActive = (task) => !task.completed;

const isCompleted = (task) => task.completed;

const filterTasks = (tasks, filterFn) => tasks.filter(filterFn);

const getTotalCount = (tasks) => tasks.length;

const getCompletedCount = (tasks) => tasks.filter(isCompleted).length;

const getActiveCount = (tasks) => tasks.filter(isActive).length;

const updateStats = (tasks) => {
    document.getElementById('totalCount').textContent = getTotalCount(tasks);
    document.getElementById('completedCount').textContent = getCompletedCount(tasks);
    document.getElementById('activeCount').textContent = getActiveCount(tasks);
};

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

const renderTaskList = (tasks, filterType, onToggle, onDelete) => {
    const taskListElement = document.getElementById('taskList');
    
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
    
    const filteredTasks = filterTasks(tasks, filterFn);
    
    taskListElement.innerHTML = '';
    
    if (filteredTasks.length === 0) {
        const emptyMessage = document.createElement('div');
        emptyMessage.className = 'empty-state';
        emptyMessage.textContent = filterType === 'all' && tasks.length === 0 
            ? '✨ Нет задач. Добавьте первую задачу!' 
            : '📭 Нет задач в этой категории';
        taskListElement.appendChild(emptyMessage);
    } else {
        filteredTasks.forEach(task => {
            const taskElement = createTaskElement(task, onToggle, onDelete);
            taskListElement.appendChild(taskElement);
        });
    }
};

const initialState = {
    tasks: [],
    currentFilter: 'all'
};

let appState = { ...initialState };

const updateState = (newState) => {
    appState = { ...appState, ...newState };
    return appState;
};

const refreshUI = () => {
    updateStats(appState.tasks);
    renderTaskList(
        appState.tasks, 
        appState.currentFilter, 
        handleToggleTask, 
        handleDeleteTask
    );
};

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

const handleDeleteTask = (taskId) => {
    const newTasks = deleteTask(appState.tasks, taskId);
    updateState({ tasks: newTasks });
    refreshUI();
};

const handleToggleTask = (taskId) => {
    const newTasks = toggleTaskStatus(appState.tasks, taskId);
    updateState({ tasks: newTasks });
    refreshUI();
};

const handleClearCompleted = () => {
    const newTasks = clearCompletedTasks(appState.tasks);
    updateState({ tasks: newTasks });
    refreshUI();
};

const handleFilterChange = (filterType) => {
    updateState({ currentFilter: filterType });
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.filter === filterType) {
            btn.classList.add('active');
        }
    });
    
    refreshUI();
};

const demoData = [
    { id: generateId(), text: 'Изучить функциональное программирование', completed: true, createdAt: new Date().toISOString() },
    { id: generateId(), text: 'Написать чистые функции', completed: false, createdAt: new Date().toISOString() },
    { id: generateId(), text: 'Создать веб-приложение', completed: false, createdAt: new Date().toISOString() }
];

const init = () => {
    updateState({ tasks: demoData, currentFilter: 'all' });
    
    document.getElementById('addTaskBtn').addEventListener('click', () => {
        const input = document.getElementById('taskInput');
        handleAddTask(input.value);
        input.value = '';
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
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            handleFilterChange(btn.dataset.filter);
        });
    });
    
    refreshUI();
};

document.addEventListener('DOMContentLoaded', init);