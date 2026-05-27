// URL-адреса вашої власної бази даних Firebase Realtime Database
const FIREBASE_URL = "https://web2-12b7d-default-rtdb.europe-west1.firebasedatabase.app/todos";


let todos = [];

// Елементи DOM
const todoList = document.getElementById("todo-list");
const itemCountSpan = document.getElementById("item-count");
const uncheckedCountSpan = document.getElementById("unchecked-count");
const loader = document.getElementById("loader");
const errorMessage = document.getElementById("error-message");

// Функції для керування індикаторами завантаження та помилок (Умовний рендеринг)
function showLoading() {
    loader.style.display = "block";
}

function hideLoading() {
    loader.style.display = "none";
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = "block";
    setTimeout(() => {
        errorMessage.style.display = "none";
    }, 5000);
}

// Завантаження даних із бази даних (GET-запит)
async function loadTodos() {
    showLoading();
    try {
        const response = await fetch(`${FIREBASE_URL}.json`);
        if (!response.ok) throw new Error("Помилка з'єднання з базою даних");
        
        const data = await response.json();
        
        if (data) {
            // Firebase повертає об'єкт. Перетворюємо його в масив
            todos = Object.keys(data).map(key => ({
                id: key,
                text: data[key].text,
                checked: data[key].checked || false
            }));
        } else {
            todos = [];
        }
        
        render();
        updateCounter();
    } catch (err) {
        showError("Не вдалося завантажити дані: " + err.message);
    } finally {
        hideLoading();
    }
}

// Додавання нової справи (POST-запит)
async function newTodo() {
    const todoText = prompt("Введіть назву нової справи:");
    if (todoText === null) return;
    
    const cleanText = todoText.trim();
    if (cleanText === "") {
        alert("Назва справи не може бути порожньою!");
        return;
    }

    const newTodoObj = {
        text: cleanText,
        checked: false
    };

    showLoading();
    try {
        const response = await fetch(`${FIREBASE_URL}.json`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(newTodoObj)
        });

        if (!response.ok) throw new Error("Помилка при створенні запису в БД");
        
        const result = await response.json();
        
        // Використовуємо поле 'name' відповіді для створення id відповідної справи
        const createdTodo = {
            id: result.name,
            ...newTodoObj
        };

        todos.push(createdTodo);
        render();
        updateCounter();
    } catch (err) {
        showError("Не вдалося зберегти справу: " + err.message);
    } finally {
        hideLoading();
    }
}

// Рендеринг одного елемента списку справ
function renderTodo(todo) {
    return `
        <li class="todo-item ${todo.checked ? 'completed' : ''}" data-id="${todo.id}">
            <label class="todo-label">
                <input type="checkbox" class="todo-checkbox" 
                    ${todo.checked ? 'checked' : ''} 
                    onchange="checkTodo('${todo.id}')">
                <span class="todo-text">${todo.text}</span>
            </label>
            <button class="btn-delete" onclick="deleteTodo('${todo.id}')">Видалити</button>
        </li>
    `;
}

// Рендеринг списку справ
function render() {
    todoList.innerHTML = todos.map(todo => renderTodo(todo)).join("");
}

// Оновлення лічильників
function updateCounter() {
    itemCountSpan.textContent = todos.length;
    uncheckedCountSpan.textContent = todos.filter(t => !t.checked).length;
}

// Видалення справи (DELETE-запит)
async function deleteTodo(id) {
    showLoading();
    try {
        const response = await fetch(`${FIREBASE_URL}/${id}.json`, {
            method: "DELETE"
        });

        if (!response.ok) throw new Error("Помилка при видаленні з БД");

        todos = todos.filter(t => t.id !== id);
        render();
        updateCounter();
    } catch (err) {
        showError("Не вдалося видалити справу: " + err.message);
    } finally {
        hideLoading();
    }
}

// Оновлення статусу виконання (PATCH-запит)
async function checkTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;

    const newStatus = !todo.checked;

    showLoading();
    try {
        const response = await fetch(`${FIREBASE_URL}/${id}.json`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ checked: newStatus })
        });

        if (!response.ok) throw new Error("Помилка при оновленні статусу в БД");

        todo.checked = newStatus;
        render();
        updateCounter();
    } catch (err) {
        showError("Не вдалося оновити статус: " + err.message);
    } finally {
        hideLoading();
    }
}

// Початкове завантаження при старті додатку
document.addEventListener("DOMContentLoaded", loadTodos);