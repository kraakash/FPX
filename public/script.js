document.addEventListener('DOMContentLoaded', () => {
    // --- Clock Logic ---
    const timeDisplay = document.getElementById('time-display');
    const dateDisplay = document.getElementById('date-display');

    function updateClock() {
        const now = new Date();
        timeDisplay.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        dateDisplay.textContent = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
    }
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
    const notesWidget = document.getElementById('notes-widget');
    const notesHeader = document.getElementById('notes-header');

    function getNoteKey() {
        const dateKey = selectedDate.toISOString().split('T')[0]; // YYYY-MM-DD
        return `notes_${dateKey}`;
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

    // Toggle Notes - REMOVED
    // notesHeader.addEventListener('click', () => {
    //     notesWidget.classList.toggle('open');
    // });

    // Event Listeners for Notes
    noteArea.addEventListener('input', saveNotes);

    // --- Navigation Logic ---
    const menuItems = document.querySelectorAll('.menu-item');
    const sections = document.querySelectorAll('.content-section');

    menuItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const targetSection = item.dataset.section;
            
            // Update active menu item
            menuItems.forEach(mi => mi.classList.remove('active'));
            item.classList.add('active');
            
            // Show target section
            sections.forEach(section => section.classList.remove('active'));
            document.getElementById(`${targetSection}-section`).classList.add('active');
            
            // Load data if needed
            if (targetSection === 'employees') {
                loadEmployees();
            } else if (targetSection === 'dashboard') {
                loadDashboardData();
            }
        });
    });

    // --- Employee Data Logic ---
    async function loadEmployees() {
        try {
            const response = await fetch('/details');
            const employees = await response.json();
            displayEmployeesTable(employees);
        } catch (error) {
            console.error('Error loading employees:', error);
        }
    }

    function displayEmployeesTable(employees) {
        const tbody = document.querySelector('#employees-table tbody');
        tbody.innerHTML = '';

        employees.forEach(emp => {
            const row = document.createElement('tr');
            const joinDate = new Date(emp.company_joining_date).toLocaleDateString();
            const degree = emp.education.degree_full_name || emp.education.postgraduate?.degree_name || 'N/A';
            const cgpa = emp.education.cgpa_percentage || emp.education.postgraduate?.cgpa_percentage || 'N/A';
            
            row.innerHTML = `
                <td>${emp.employee_id}</td>
                <td>${emp.first_name} ${emp.last_name}</td>
                <td>${emp.company_email}</td>
                <td>${emp.current_base_location}</td>
                <td>${emp.phone_number}</td>
                <td>${emp.blood_group}</td>
                <td>${joinDate}</td>
                <td>${degree}</td>
                <td>${cgpa}</td>
            `;
            
            tbody.appendChild(row);
        });
    }

    // --- Dashboard Data Logic ---
    async function loadDashboardData() {
        try {
            const response = await fetch('/details');
            const employees = await response.json();
            document.getElementById('total-employees').textContent = employees.length;
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        }
    }

    // --- Calendar Toggle Logic ---
    const calendarToggle = document.getElementById('calendar-toggle');
    const mainLayout = document.querySelector('.main-layout');
    
    calendarToggle.addEventListener('click', () => {
        mainLayout.classList.toggle('calendar-hidden');
        calendarToggle.textContent = mainLayout.classList.contains('calendar-hidden') ? '📅 Show Calendar' : '📅 Calendar';
    });

    // Initial Render
    renderCalendar();
    loadNotes();
    loadDashboardData();
});
