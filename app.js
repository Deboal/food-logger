const STORAGE_KEY = 'foodLoggerData';

const datePicker = document.getElementById('date-picker');
const form = document.getElementById('food-form');
const foodNameInput = document.getElementById('food-name');
const caloriesInput = document.getElementById('calories');
const mealTypeSelect = document.getElementById('meal-type');
const foodList = document.getElementById('food-list');
const totalItemsEl = document.getElementById('total-items');
const totalCaloriesEl = document.getElementById('total-calories');

function todayStr() {
    return new Date().toISOString().split('T')[0];
}

datePicker.value = todayStr();

function loadAllData() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
}

function saveAllData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function getEntries(date) {
    return loadAllData()[date] || [];
}

function setEntries(date, entries) {
    const data = loadAllData();
    if (entries.length === 0) {
        delete data[date];
    } else {
        data[date] = entries;
    }
    saveAllData(data);
}

function render() {
    const date = datePicker.value;
    const entries = getEntries(date);

    if (entries.length === 0) {
        foodList.innerHTML = '<div class="empty-state">No food logged yet. Add your first entry above.</div>';
        totalItemsEl.textContent = '0 items';
        totalCaloriesEl.textContent = '0 cal';
        return;
    }

    const mealOrder = ['breakfast', 'lunch', 'dinner', 'snack'];
    const grouped = {};
    for (const entry of entries) {
        if (!grouped[entry.meal]) grouped[entry.meal] = [];
        grouped[entry.meal].push(entry);
    }

    let html = '';
    for (const meal of mealOrder) {
        const items = grouped[meal];
        if (!items) continue;
        html += `<div class="meal-group">`;
        html += `<div class="meal-group-header">${meal}</div>`;
        for (const item of items) {
            const calText = item.calories ? `${item.calories} cal` : '';
            const timeText = item.time || '';
            html += `
                <div class="food-item">
                    <div class="food-item-info">
                        <span class="food-item-name">${escapeHtml(item.name)}</span>
                        <span class="food-item-time">${timeText}</span>
                    </div>
                    <div class="food-item-right">
                        <span class="food-item-calories">${calText}</span>
                        <button class="delete-btn" data-id="${item.id}">&times;</button>
                    </div>
                </div>`;
        }
        html += `</div>`;
    }

    foodList.innerHTML = html;

    const totalCal = entries.reduce((sum, e) => sum + (e.calories || 0), 0);
    totalItemsEl.textContent = `${entries.length} item${entries.length !== 1 ? 's' : ''}`;
    totalCaloriesEl.textContent = `${totalCal} cal`;
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

form.addEventListener('submit', (e) => {
    e.preventDefault();
    const date = datePicker.value;
    const entry = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        name: foodNameInput.value.trim(),
        calories: caloriesInput.value ? parseInt(caloriesInput.value, 10) : null,
        meal: mealTypeSelect.value,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const entries = getEntries(date);
    entries.push(entry);
    setEntries(date, entries);

    foodNameInput.value = '';
    caloriesInput.value = '';
    foodNameInput.focus();
    render();
});

foodList.addEventListener('click', (e) => {
    if (!e.target.classList.contains('delete-btn')) return;
    const id = e.target.dataset.id;
    const date = datePicker.value;
    const entries = getEntries(date).filter((entry) => entry.id !== id);
    setEntries(date, entries);
    render();
});

datePicker.addEventListener('change', render);

render();
