document.addEventListener('DOMContentLoaded', () => {
    // --- Clock Logic ---
    const timeDisplay = document.getElementById('time-display');
    const dateDisplay = document.getElementById('date-display');

    function updateClock() {
        const now = new Date();
        timeDisplay.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        dateDisplay.textContent = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
    }

    // Regular clock update
    setInterval(updateClock, 1000);
    updateClock();

    // --- Calendar Logic ---
    const monthYearDisplay = document.getElementById('month-year');
    const calendarDays = document.getElementById('calendar-days');
    const prevBtn = document.getElementById('prev-month');
    const nextBtn = document.getElementById('next-month');

    let currentDate = new Date();
    let selectedDate = new Date(); // Defaults to today

    function renderCalendar() {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        monthYearDisplay.textContent = new Date(year, month).toLocaleDateString([], { month: 'long', year: 'numeric' });

        // First day of the month
        const firstDayIndex = new Date(year, month, 1).getDay();
        // Last day of the month
        const lastDay = new Date(year, month + 1, 0).getDate();

        calendarDays.innerHTML = '';

        // Empty slots for days before the 1st
        for (let i = 0; i < firstDayIndex; i++) {
            const emptyDiv = document.createElement('div');
            emptyDiv.classList.add('day', 'empty');
            calendarDays.appendChild(emptyDiv);
        }

        // Days of the month
        for (let i = 1; i <= lastDay; i++) {
            const dayDiv = document.createElement('div');
            dayDiv.textContent = i;
            dayDiv.classList.add('day');

            // Check if it's today
            const today = new Date();
            if (i === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
                dayDiv.classList.add('today');
            }

            // Check if selected
            if (i === selectedDate.getDate() && month === selectedDate.getMonth() && year === selectedDate.getFullYear()) {
                dayDiv.classList.add('selected');
            }

            dayDiv.addEventListener('click', () => {
                selectedDate = new Date(year, month, i);
                renderCalendar(); // Re-render to update selection style
                loadNotes();      // Load notes for the new date
            });

            calendarDays.appendChild(dayDiv);
        }
    }

    prevBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });

    nextBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });

    // --- Notes Logic ---
    const noteArea = document.getElementById('note-area');
    const selectedDateDisplay = document.getElementById('selected-date-display');

    function getNoteKey() {
        const dateKey = selectedDate.toISOString().split('T')[0]; // YYYY-MM-DD
        return `cyber_notes_${dateKey}`; // Unique key prefix
    }

    function loadNotes() {
        // Update header text
        const today = new Date();
        if (selectedDate.toDateString() === today.toDateString()) {
            selectedDateDisplay.textContent = "Today";
        } else {
            selectedDateDisplay.textContent = selectedDate.toLocaleDateString([], { month: 'short', day: 'numeric' });
        }

        const key = getNoteKey();
        const savedNote = localStorage.getItem(key);
        noteArea.value = savedNote || '';
    }

    function saveNotes() {
        const key = getNoteKey();
        localStorage.setItem(key, noteArea.value);
    }

    noteArea.addEventListener('input', saveNotes);

    // Initial Render
    renderCalendar();
    loadNotes();
});
