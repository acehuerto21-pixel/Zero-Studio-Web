// Calendar functionality for ZERØ Studio
document.addEventListener('DOMContentLoaded', function() {
    const calendarDays = document.getElementById('calendarDays');
    const currentMonthElement = document.getElementById('currentMonth');
    const prevMonthBtn = document.getElementById('prevMonth');
    const nextMonthBtn = document.getElementById('nextMonth');
    
    let currentDate = new Date();
    let currentMonth = currentDate.getMonth();
    let currentYear = currentDate.getFullYear();
    
    // Class schedule data (PHT times)
    const classSchedule = {
        // Monday classes
        1: [
            { time: '18:00', class: 'Hip-Hop Choreography', instructor: 'Dean Gales', type: 'hiphop' },
            { time: '19:30', class: 'Basic Femme', instructor: 'Jaja Bordado', type: 'femme' },
            { time: '21:00', class: 'Contemporary Flow', instructor: 'Jaja Bordado', type: 'contemporary' }
        ],
        // Tuesday classes
        2: [
            { time: '18:00', class: 'K-Pop Choreography', instructor: 'Joshua Dacena', type: 'kpop' },
            { time: '19:30', class: 'Basic Dancehall', instructor: 'April Antonette', type: 'dancehall' },
            { time: '21:00', class: 'Hip-Hop', instructor: 'Carla Faner', type: 'hiphop' }
        ],
        // Wednesday classes
        3: [
            { time: '18:00', class: 'R&B Flow', instructor: 'Chael Ablaza', type: 'contemporary' },
            { time: '19:30', class: 'Shapes & Figures', instructor: 'Forest Ligayu', type: 'contemporary' },
            { time: '21:00', class: 'Hip-Hop', instructor: 'Sef Remollo', type: 'hiphop' }
        ],
        // Thursday classes
        4: [
            { time: '18:00', class: 'Dancehall', instructor: 'Edd Vicente', type: 'dancehall' },
            { time: '19:30', class: 'Basic Femme', instructor: 'Nico Angeles', type: 'femme' },
            { time: '21:00', class: 'House', instructor: 'Togs Dela Torre', type: 'house' }
        ],
        // Friday classes
        5: [
            { time: '18:00', class: 'Hip-Hop Choreography', instructor: 'Dean Gales', type: 'hiphop' },
            { time: '19:30', class: 'Empowerment Dance', instructor: 'Jana Mahusay', type: 'contemporary' },
            { time: '21:00', class: 'Power & Flow', instructor: 'JM Yrreverre', type: 'contemporary' }
        ],
        // Saturday classes
        6: [
            { time: '14:00', class: 'Basic Dancehall', instructor: 'April Antonette', type: 'dancehall' },
            { time: '15:30', class: 'K-Pop Choreography', instructor: 'April Antonette', type: 'kpop' },
            { time: '17:00', class: 'Basic Femme', instructor: 'Jaja Bordado', type: 'femme' },
            { time: '18:30', class: 'Hip-Hop', instructor: 'Carla Faner', type: 'hiphop' },
            { time: '20:00', class: 'Dancehall', instructor: 'Trisha Martin', type: 'dancehall' }
        ],
        // Sunday classes
        0: [
            { time: '14:00', class: 'K-Pop Choreography', instructor: 'Joshua Dacena', type: 'kpop' },
            { time: '15:30', class: 'House', instructor: 'Von Asilo', type: 'house' },
            { time: '17:00', class: 'Empowerment Dance', instructor: 'Ysai Castro', type: 'contemporary' },
            { time: '18:30', class: 'Hip-Hop', instructor: 'Sef Remollo', type: 'hiphop' }
        ]
    };
    
    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];
    
    function updateCalendar() {
        currentMonthElement.textContent = `${monthNames[currentMonth]} ${currentYear}`;
        
        const firstDay = new Date(currentYear, currentMonth, 1);
        const lastDay = new Date(currentYear, currentMonth + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay();
        
        calendarDays.innerHTML = '';
        
        // Add empty cells for days before the first day of the month
        for (let i = 0; i < startingDayOfWeek; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.className = 'calendar-day empty';
            calendarDays.appendChild(emptyDay);
        }
        
        // Add days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            
            const dayOfWeek = new Date(currentYear, currentMonth, day).getDay();
            const classes = classSchedule[dayOfWeek] || [];
            
            if (classes.length > 0) {
                dayElement.classList.add('has-classes');
                dayElement.innerHTML = `
                    <div class="calendar-day-number">${day}</div>
                    <div class="calendar-day-classes">${classes.length} classes</div>
                `;
                
                // Add click event to show class details
                dayElement.addEventListener('click', function() {
                    showClassDetails(day, classes);
                });
            } else {
                dayElement.innerHTML = `<div class="calendar-day-number">${day}</div>`;
            }
            
            calendarDays.appendChild(dayElement);
        }
    }
    
    function showClassDetails(day, classes) {
        const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date(currentYear, currentMonth, day).getDay()];
        const monthName = monthNames[currentMonth];
        
        let classDetails = `Classes for ${dayName}, ${monthName} ${day}, ${currentYear} (PHT):\n\n`;
        
        classes.forEach((classItem, index) => {
            classDetails += `${index + 1}. ${classItem.time} - ${classItem.class}\n   Instructor: ${classItem.instructor}\n\n`;
        });
        
        classDetails += 'Click "Book Class" to reserve your spot!';
        
        alert(classDetails);
    }
    
    // Event listeners for navigation
    prevMonthBtn.addEventListener('click', function() {
        currentMonth--;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }
        updateCalendar();
    });
    
    nextMonthBtn.addEventListener('click', function() {
        currentMonth++;
        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        }
        updateCalendar();
    });
    
    // Initialize calendar
    updateCalendar();
});
