// Timetable Configuration
const TIME_SLOTS = [
    { time: '09:00-10:05', isLunch: false },
    { time: '10:05-11:10', isLunch: false },
    { time: '11:10-12:15', isLunch: false },
    { time: '12:15-13:15', isLunch: true },
    { time: '13:15-14:20', isLunch: false },
    { time: '14:20-15:25', isLunch: false },
    { time: '15:25-16:30', isLunch: false }
];

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEKLY_ITEMS = ['Mentor', 'Library', 'Internship'];

// State Management
let subjects = [];
let schedule = {};
let editingSubjectIndex = null;
let currentCell = null;

// DOM Elements
const subjectsList = document.getElementById('subjectsList');
const timetableBody = document.getElementById('timetableBody');
const subjectModal = document.getElementById('subjectModal');
const cellModal = document.getElementById('cellModal');
const addSubjectBtn = document.getElementById('addSubjectBtn');
const generateBtn = document.getElementById('generateBtn');
const clearBtn = document.getElementById('clearBtn');
const exportBtn = document.getElementById('exportBtn');
const printBtn = document.getElementById('printBtn');
const saveSubjectBtn = document.getElementById('saveSubjectBtn');
const cancelSubjectBtn = document.getElementById('cancelSubjectBtn');
const saveCellBtn = document.getElementById('saveCellBtn');
const clearCellBtn = document.getElementById('clearCellBtn');
const cancelCellBtn = document.getElementById('cancelCellBtn');
const subjectNameInput = document.getElementById('subjectNameInput');
const subjectCountInput = document.getElementById('subjectCountInput');
const cellSelectInput = document.getElementById('cellSelectInput');
const modalTitle = document.getElementById('modalTitle');

// Initialize App
function init() {
    loadFromStorage();
    renderSubjects();
    renderTimetable();
    attachEventListeners();
}

// Local Storage Functions
function saveToStorage() {
    localStorage.setItem('subjects', JSON.stringify(subjects));
    localStorage.setItem('schedule', JSON.stringify(schedule));
}

function loadFromStorage() {
    const savedSubjects = localStorage.getItem('subjects');
    const savedSchedule = localStorage.getItem('schedule');
    
    if (savedSubjects) {
        subjects = JSON.parse(savedSubjects);
    }
    
    if (savedSchedule) {
        schedule = JSON.parse(savedSchedule);
    }
}

// Render Functions
function renderSubjects() {
    subjectsList.innerHTML = '';
    
    subjects.forEach((subject, index) => {
        const div = document.createElement('div');
        div.className = 'subject-item';
        div.innerHTML = `
            <div class="subject-info">
                <div class="subject-name">${subject.name}</div>
                <div class="subject-count">Weekly: ${subject.count}</div>
            </div>
            <div class="subject-actions">
                <button class="icon-btn edit-subject" data-index="${index}">✏️</button>
                <button class="icon-btn delete-subject" data-index="${index}">🗑️</button>
            </div>
        `;
        subjectsList.appendChild(div);
    });
    
    // Attach event listeners to edit and delete buttons
    document.querySelectorAll('.edit-subject').forEach(btn => {
        btn.addEventListener('click', (e) => {
            editingSubjectIndex = parseInt(e.target.dataset.index);
            openSubjectModal(true);
        });
    });
    
    document.querySelectorAll('.delete-subject').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.target.dataset.index);
            if (confirm(`Delete "${subjects[index].name}"?`)) {
                deleteSubject(index);
            }
        });
    });
}

function renderTimetable() {
    timetableBody.innerHTML = '';
    
    TIME_SLOTS.forEach((slot, slotIndex) => {
        const row = document.createElement('tr');
        
        // Time column
        const timeCell = document.createElement('td');
        timeCell.className = 'time-slot';
        timeCell.textContent = slot.time;
        row.appendChild(timeCell);
        
        // Day columns
        DAYS.forEach(day => {
            const cell = document.createElement('td');
            const cellKey = `${day}-${slotIndex}`;
            
            if (slot.isLunch) {
                cell.className = 'lunch';
                cell.textContent = '🍽️ Lunch Break';
            } else {
                const content = schedule[cellKey] || '';
                if (content) {
                    cell.className = 'filled';
                    cell.textContent = content;
                }
                cell.dataset.day = day;
                cell.dataset.slot = slotIndex;
                cell.addEventListener('click', () => openCellModal(day, slotIndex));
            }
            
            row.appendChild(cell);
        });
        
        timetableBody.appendChild(row);
    });
}

// Subject Management
function openSubjectModal(isEdit = false) {
    if (isEdit) {
        const subject = subjects[editingSubjectIndex];
        modalTitle.textContent = 'Edit Subject';
        subjectNameInput.value = subject.name;
        subjectCountInput.value = subject.count;
    } else {
        modalTitle.textContent = 'Add Subject';
        subjectNameInput.value = '';
        subjectCountInput.value = '';
        editingSubjectIndex = null;
    }
    subjectModal.classList.add('active');
    subjectNameInput.focus();
}

function closeSubjectModal() {
    subjectModal.classList.remove('active');
    subjectNameInput.value = '';
    subjectCountInput.value = '';
    editingSubjectIndex = null;
}

function saveSubject() {
    const name = subjectNameInput.value.trim();
    const count = parseInt(subjectCountInput.value);
    
    if (!name || !count || count < 1) {
        alert('Please enter valid subject name and count');
        return;
    }
    
    if (editingSubjectIndex !== null) {
        subjects[editingSubjectIndex] = { name, count };
    } else {
        subjects.push({ name, count });
    }
    
    saveToStorage();
    renderSubjects();
    closeSubjectModal();
}

function deleteSubject(index) {
    const subjectName = subjects[index].name;
    subjects.splice(index, 1);
    
    // Remove from schedule
    Object.keys(schedule).forEach(key => {
        if (schedule[key] === subjectName) {
            delete schedule[key];
        }
    });
    
    saveToStorage();
    renderSubjects();
    renderTimetable();
}

// Cell Management
function openCellModal(day, slotIndex) {
    currentCell = { day, slot: slotIndex };
    const cellKey = `${day}-${slotIndex}`;
    const currentValue = schedule[cellKey] || '';
    
    // Populate select options
    cellSelectInput.innerHTML = '<option value="">-- Select --</option>';
    
    subjects.forEach(subject => {
        const option = document.createElement('option');
        option.value = subject.name;
        option.textContent = subject.name;
        if (currentValue === subject.name) {
            option.selected = true;
        }
        cellSelectInput.appendChild(option);
    });
    
    WEEKLY_ITEMS.forEach(item => {
        const option = document.createElement('option');
        option.value = item;
        option.textContent = item;
        if (currentValue === item) {
            option.selected = true;
        }
        cellSelectInput.appendChild(option);
    });
    
    cellModal.classList.add('active');
}

function closeCellModal() {
    cellModal.classList.remove('active');
    currentCell = null;
}

function saveCell() {
    if (!currentCell) return;
    
    const value = cellSelectInput.value;
    const cellKey = `${currentCell.day}-${currentCell.slot}`;
    
    if (value) {
        schedule[cellKey] = value;
    } else {
        delete schedule[cellKey];
    }
    
    saveToStorage();
    renderTimetable();
    closeCellModal();
}

function clearCell() {
    if (!currentCell) return;
    
    const cellKey = `${currentCell.day}-${currentCell.slot}`;
    delete schedule[cellKey];
    
    saveToStorage();
    renderTimetable();
    closeCellModal();
}

// Auto-Generate Schedule
function generateSchedule() {
    if (subjects.length === 0) {
        alert('Please add subjects first');
        return;
    }
    
    // Clear existing schedule
    schedule = {};
    
    // Calculate total slots needed
    const totalSlotsPerDay = TIME_SLOTS.filter(s => !s.isLunch).length;
    const totalSlots = totalSlotsPerDay * DAYS.length;
    const totalSubjectSlots = subjects.reduce((sum, s) => sum + s.count, 0);
    const totalWeeklySlots = WEEKLY_ITEMS.length;
    
    if (totalSubjectSlots + totalWeeklySlots > totalSlots) {
        alert(`Warning: Total required slots (${totalSubjectSlots + totalWeeklySlots}) exceeds available slots (${totalSlots})`);
        return;
    }
    
    // Step 1: Place weekly items (one per week, randomly distributed)
    const availableSlots = [];
    DAYS.forEach(day => {
        TIME_SLOTS.forEach((slot, slotIndex) => {
            if (!slot.isLunch) {
                availableSlots.push({ day, slot: slotIndex });
            }
        });
    });
    
    // Shuffle and place weekly items
    const shuffledSlots = shuffleArray([...availableSlots]);
    WEEKLY_ITEMS.forEach((item, index) => {
        if (shuffledSlots[index]) {
            const { day, slot } = shuffledSlots[index];
            schedule[`${day}-${slot}`] = item;
        }
    });
    
    // Step 2: Place subjects
    const subjectPool = [];
    subjects.forEach(subject => {
        for (let i = 0; i < subject.count; i++) {
            subjectPool.push(subject.name);
        }
    });
    
    const shuffledSubjects = shuffleArray(subjectPool);
    let subjectIndex = 0;
    
    // Fill remaining slots
    for (const { day, slot } of shuffledSlots) {
        const cellKey = `${day}-${slot}`;
        
        // Skip if already filled with weekly item
        if (schedule[cellKey]) continue;
        
        if (subjectIndex < shuffledSubjects.length) {
            // Avoid back-to-back duplicates in the same day
            let subject = shuffledSubjects[subjectIndex];
            let attempts = 0;
            const maxAttempts = shuffledSubjects.length;
            
            // Check previous slot on same day
            if (slot > 0 && !TIME_SLOTS[slot - 1].isLunch) {
                const prevKey = `${day}-${slot - 1}`;
                const prevSubject = schedule[prevKey];
                
                // Try to find different subject
                while (subject === prevSubject && attempts < maxAttempts) {
                    subjectIndex++;
                    if (subjectIndex >= shuffledSubjects.length) break;
                    subject = shuffledSubjects[subjectIndex];
                    attempts++;
                }
            }
            
            if (subjectIndex < shuffledSubjects.length) {
                schedule[cellKey] = subject;
                subjectIndex++;
            }
        }
    }
    
    saveToStorage();
    renderTimetable();
    alert('Schedule generated successfully!');
}

// Utility Functions
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

function clearSchedule() {
    if (confirm('Clear entire schedule?')) {
        schedule = {};
        saveToStorage();
        renderTimetable();
    }
}

function exportCSV() {
    let csv = 'Time,' + DAYS.join(',') + '\n';
    
    TIME_SLOTS.forEach((slot, slotIndex) => {
        let row = slot.time;
        
        DAYS.forEach(day => {
            const cellKey = `${day}-${slotIndex}`;
            const content = slot.isLunch ? 'Lunch Break' : (schedule[cellKey] || '');
            row += ',' + content;
        });
        
        csv += row + '\n';
    });
    
    // Download CSV
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'timetable.csv';
    a.click();
    window.URL.revokeObjectURL(url);
}

function printSchedule() {
    window.print();
}

// Event Listeners
function attachEventListeners() {
    addSubjectBtn.addEventListener('click', () => openSubjectModal(false));
    generateBtn.addEventListener('click', generateSchedule);
    clearBtn.addEventListener('click', clearSchedule);
    exportBtn.addEventListener('click', exportCSV);
    printBtn.addEventListener('click', printSchedule);
    
    saveSubjectBtn.addEventListener('click', saveSubject);
    cancelSubjectBtn.addEventListener('click', closeSubjectModal);
    
    saveCellBtn.addEventListener('click', saveCell);
    clearCellBtn.addEventListener('click', clearCell);
    cancelCellBtn.addEventListener('click', closeCellModal);
    
    // Close modals on background click
    subjectModal.addEventListener('click', (e) => {
        if (e.target === subjectModal) closeSubjectModal();
    });
    
    cellModal.addEventListener('click', (e) => {
        if (e.target === cellModal) closeCellModal();
    });
    
    // Enter key to save in modals
    subjectNameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') saveSubject();
    });
    
    subjectCountInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') saveSubject();
    });
}

// Start App
init();