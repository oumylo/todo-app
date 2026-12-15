// ===== 1. Configuration =====
const API_URL = 'https://todo-app-7zzk.onrender.com/api';
const LIMIT = 5; // nombre de tâches par page

let currentPage = 1;
let currentFilter = 'all';

// ===== 2. Les éléments de la page =====
const authSection = document.getElementById('auth-section');
const tasksSection = document.getElementById('tasks-section');
const tabLogin = document.getElementById('tab-login');
const tabRegister = document.getElementById('tab-register');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const authMessage = document.getElementById('auth-message');

const userName = document.getElementById('user-name');
const logoutBtn = document.getElementById('logout-btn');
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskMessage = document.getElementById('task-message');
const taskList = document.getElementById('task-list');
const emptyMessage = document.getElementById('empty-message');
const filterButtons = document.querySelectorAll('.filter');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const pageInfo = document.getElementById('page-info');

// ===== 3. Appel à l'API =====
async function apiRequest(path, method = 'GET', body = null) {
  const options = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };

  const token = localStorage.getItem('token');
  if (token) {
    options.headers.Authorization = `Bearer ${token}`;
  }
  if (body) {
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(API_URL + path, options);
  } catch (error) {
    throw new Error('Impossible de joindre le serveur.');
  }

  const data = await response.json();

  // Jeton expiré ou invalide : on déconnecte
  if (response.status === 401 && token) {
    logout();
  }

  if (!response.ok) {
    throw new Error(data.message || 'Une erreur est survenue.');
  }

  return data;
}

// ===== 4. Messages =====
function showMessage(element, text, isSuccess = false) {
  element.textContent = text;
  element.classList.toggle('success', isSuccess);
}

// ===== 5. Onglets connexion / inscription =====
tabLogin.addEventListener('click', () => {
  tabLogin.classList.add('active');
  tabRegister.classList.remove('active');
  loginForm.classList.remove('hidden');
  registerForm.classList.add('hidden');
  showMessage(authMessage, '');
});

tabRegister.addEventListener('click', () => {
  tabRegister.classList.add('active');
  tabLogin.classList.remove('active');
  registerForm.classList.remove('hidden');
  loginForm.classList.add('hidden');
  showMessage(authMessage, '');
});

// ===== 6. Inscription =====
registerForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  try {
    const email = document.getElementById('register-email').value;
    await apiRequest('/auth/register', 'POST', {
      name: document.getElementById('register-name').value,
      email,
      password: document.getElementById('register-password').value,
    });

    registerForm.reset();
    tabLogin.click();
    document.getElementById('login-email').value = email;
    showMessage(authMessage, 'Compte créé. Vous pouvez vous connecter.', true);
  } catch (error) {
    showMessage(authMessage, error.message);
  }
});

// ===== 7. Connexion =====
loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  try {
    const data = await apiRequest('/auth/login', 'POST', {
      email: document.getElementById('login-email').value,
      password: document.getElementById('login-password').value,
    });

    localStorage.setItem('token', data.token);
    localStorage.setItem('userName', data.user.name);
    loginForm.reset();
    showTasksSection();
  } catch (error) {
    showMessage(authMessage, error.message);
  }
});

// ===== 8. Afficher la bonne partie =====
function showTasksSection() {
  authSection.classList.add('hidden');
  tasksSection.classList.remove('hidden');
  userName.textContent = `Bonjour, ${localStorage.getItem('userName')}`;
  showMessage(authMessage, '');
  currentPage = 1;
  loadTasks();
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('userName');
  tasksSection.classList.add('hidden');
  authSection.classList.remove('hidden');
}

logoutBtn.addEventListener('click', logout);

// ===== 9. Charger et afficher les tâches =====
async function loadTasks() {
  try {
    const result = await apiRequest(
      `/tasks?page=${currentPage}&limit=${LIMIT}&status=${currentFilter}`
    );

    // Si la page est vide après une suppression, on revient à la page d'avant
    if (result.data.length === 0 && currentPage > 1) {
      currentPage--;
      return loadTasks();
    }

    renderTasks(result.data);
    renderPagination(result.page, result.totalPages);
  } catch (error) {
    showMessage(taskMessage, error.message);
  }
}

function renderTasks(tasks) {
  taskList.innerHTML = '';
  emptyMessage.classList.toggle('hidden', tasks.length > 0);

  tasks.forEach((task) => {
    const done = Boolean(task.done);

    const li = document.createElement('li');
    li.className = done ? 'task done' : 'task';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = done;
    checkbox.addEventListener('change', () => updateTask(task.id, { done: checkbox.checked }));

    const title = document.createElement('span');
    title.className = 'task-title';
    title.textContent = task.title;

    const editBtn = document.createElement('button');
    editBtn.className = 'edit-btn';
    editBtn.textContent = 'Modifier';
    editBtn.addEventListener('click', () => {
      const newTitle = prompt('Modifier la tâche :', task.title);
      if (newTitle !== null) {
        updateTask(task.id, { title: newTitle });
      }
    });

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = 'Supprimer';
    deleteBtn.addEventListener('click', () => deleteTask(task.id));

    li.append(checkbox, title, editBtn, deleteBtn);
    taskList.appendChild(li);
  });
}

function renderPagination(page, totalPages) {
  const pages = Math.max(totalPages, 1);
  pageInfo.textContent = `Page ${page} sur ${pages}`;
  prevBtn.disabled = page <= 1;
  nextBtn.disabled = page >= pages;
}

// ===== 10. Ajouter, modifier, supprimer =====
taskForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  try {
    await apiRequest('/tasks', 'POST', { title: taskInput.value });
    taskInput.value = '';
    showMessage(taskMessage, '');
    currentPage = 1;
    loadTasks();
  } catch (error) {
    showMessage(taskMessage, error.message);
  }
});

async function updateTask(id, changes) {
  try {
    await apiRequest(`/tasks/${id}`, 'PUT', changes);
    showMessage(taskMessage, '');
    loadTasks();
  } catch (error) {
    showMessage(taskMessage, error.message);
    loadTasks();
  }
}

async function deleteTask(id) {
  if (!confirm('Supprimer cette tâche ?')) return;

  try {
    await apiRequest(`/tasks/${id}`, 'DELETE');
    showMessage(taskMessage, '');
    loadTasks();
  } catch (error) {
    showMessage(taskMessage, error.message);
  }
}

// ===== 11. Filtres et pagination =====
filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    filterButtons.forEach((b) => b.classList.remove('active'));
    button.classList.add('active');
    currentFilter = button.dataset.filter;
    currentPage = 1;
    loadTasks();
  });
});

prevBtn.addEventListener('click', () => {
  currentPage--;
  loadTasks();
});

nextBtn.addEventListener('click', () => {
  currentPage++;
  loadTasks();
});

// ===== 12. Au chargement de la page =====
if (localStorage.getItem('token')) {
  showTasksSection();
}