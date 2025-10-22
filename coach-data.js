// Coach Data Structure - Real ZERØ Studio Instructors
window.CoachData = {
    coaches: [
        {
            id: 'dean_gales',
            name: 'Dean Gales',
            specialty: 'Hip-Hop Choreography',
            bio: 'Hip-hop choreographer and instructor',
            image: 'pictures/zerostudio.webp',
            fixedTime: '18:00',
            availableClasses: ['hiphop'],
            daysAvailable: ['Monday', 'Friday'],
            studioRoom: 'Studio A'
        },
        {
            id: 'jaja_bordado',
            name: 'Jaja Bordado',
            specialty: 'Basic Femme & Contemporary Flow',
            bio: 'Contemporary and femme dance specialist',
            image: 'pictures/zerostudio.webp',
            fixedTime: '19:30',
            availableClasses: ['femme', 'contemporary'],
            daysAvailable: ['Monday', 'Saturday', 'Sunday'],
            studioRoom: 'Studio B'
        },
        {
            id: 'joshua_dacena',
            name: 'Joshua Dacena',
            specialty: 'K-Pop Choreography',
            bio: 'K-Pop choreographer and instructor',
            image: 'pictures/zerostudio.webp',
            fixedTime: '18:00',
            availableClasses: ['kpop'],
            daysAvailable: ['Tuesday', 'Saturday', 'Sunday'],
            studioRoom: 'Studio A'
        },
        {
            id: 'april_antonette',
            name: 'April Antonette',
            specialty: 'Basic Dancehall & K-Pop',
            bio: 'Dancehall and K-Pop instructor',
            image: 'pictures/zerostudio.webp',
            fixedTime: '19:30',
            availableClasses: ['dancehall', 'kpop'],
            daysAvailable: ['Tuesday', 'Saturday'],
            studioRoom: 'Studio B'
        },
        {
            id: 'carla_faner',
            name: 'Carla Faner',
            specialty: 'Hip-Hop',
            bio: 'Hip-hop instructor and choreographer',
            image: 'pictures/zerostudio.webp',
            fixedTime: '21:00',
            availableClasses: ['hiphop'],
            daysAvailable: ['Tuesday', 'Saturday'],
            studioRoom: 'Studio A'
        },
        {
            id: 'chael_ablaza',
            name: 'Chael Ablaza',
            specialty: 'R&B Flow',
            bio: 'R&B and contemporary flow instructor',
            image: 'pictures/zerostudio.webp',
            fixedTime: '18:00',
            availableClasses: ['contemporary'],
            daysAvailable: ['Wednesday'],
            studioRoom: 'Studio B'
        },
        {
            id: 'forest_ligayu',
            name: 'Forest Ligayu',
            specialty: 'Shapes & Figures',
            bio: 'Contemporary shapes and figures specialist',
            image: 'pictures/zerostudio.webp',
            fixedTime: '19:30',
            availableClasses: ['contemporary'],
            daysAvailable: ['Wednesday'],
            studioRoom: 'Studio A'
        },
        {
            id: 'sef_remollo',
            name: 'Sef Remollo',
            specialty: 'Hip-Hop',
            bio: 'Hip-hop instructor and choreographer',
            image: 'pictures/zerostudio.webp',
            fixedTime: '21:00',
            availableClasses: ['hiphop'],
            daysAvailable: ['Wednesday', 'Sunday'],
            studioRoom: 'Studio B'
        },
        {
            id: 'edd_vicente',
            name: 'Edd Vicente',
            specialty: 'Dancehall',
            bio: 'Dancehall instructor and choreographer',
            image: 'pictures/zerostudio.webp',
            fixedTime: '18:00',
            availableClasses: ['dancehall'],
            daysAvailable: ['Thursday'],
            studioRoom: 'Studio A'
        },
        {
            id: 'nico_angeles',
            name: 'Nico Angeles',
            specialty: 'Basic Femme',
            bio: 'Basic femme dance instructor',
            image: 'pictures/zerostudio.webp',
            fixedTime: '19:30',
            availableClasses: ['femme'],
            daysAvailable: ['Thursday'],
            studioRoom: 'Studio B'
        },
        {
            id: 'togs_dela_torre',
            name: 'Togs Dela Torre',
            specialty: 'House',
            bio: 'House dance instructor and choreographer',
            image: 'pictures/zerostudio.webp',
            fixedTime: '21:00',
            availableClasses: ['house'],
            daysAvailable: ['Thursday'],
            studioRoom: 'Studio A'
        },
        {
            id: 'jana_mahusay',
            name: 'Jana Mahusay',
            specialty: 'Empowerment Dance',
            bio: 'Empowerment and contemporary dance instructor',
            image: 'pictures/zerostudio.webp',
            fixedTime: '19:30',
            availableClasses: ['contemporary'],
            daysAvailable: ['Friday'],
            studioRoom: 'Studio B'
        },
        {
            id: 'jm_yrreverre',
            name: 'JM Yrreverre',
            specialty: 'Power & Flow',
            bio: 'Power and flow contemporary instructor',
            image: 'pictures/zerostudio.webp',
            fixedTime: '21:00',
            availableClasses: ['contemporary'],
            daysAvailable: ['Friday'],
            studioRoom: 'Studio A'
        },
        {
            id: 'trisha_martin',
            name: 'Trisha Martin',
            specialty: 'Dancehall',
            bio: 'Dancehall instructor and choreographer',
            image: 'pictures/zerostudio.webp',
            fixedTime: '20:00',
            availableClasses: ['dancehall'],
            daysAvailable: ['Saturday'],
            studioRoom: 'Studio B'
        },
        {
            id: 'von_asilo',
            name: 'Von Asilo',
            specialty: 'House',
            bio: 'House dance instructor and choreographer',
            image: 'pictures/zerostudio.webp',
            fixedTime: '15:30',
            availableClasses: ['house'],
            daysAvailable: ['Sunday'],
            studioRoom: 'Studio A'
        },
        {
            id: 'ysai_castro',
            name: 'Ysai Castro',
            specialty: 'Empowerment Dance',
            bio: 'Empowerment and contemporary dance instructor',
            image: 'pictures/zerostudio.webp',
            fixedTime: '17:00',
            availableClasses: ['contemporary'],
            daysAvailable: ['Sunday'],
            studioRoom: 'Studio B'
        }
    ],
    
    classTypes: {
        'hiphop': 'Hip-Hop',
        'contemporary': 'Contemporary',
        'kpop': 'K-Pop Choreography',
        'dancehall': 'Dancehall',
        'femme': 'Basic Femme',
        'house': 'House'
    },
    
    getCoachById: function(coachId) {
        return this.coaches.find(coach => coach.id === coachId);
    },
    
    getFixedTimeForCoach: function(coachId) {
        const coach = this.getCoachById(coachId);
        return coach ? coach.fixedTime : null;
    },
    
    getAvailableClassesForCoach: function(coachId) {
        const coach = this.getCoachById(coachId);
        return coach ? coach.availableClasses : [];
    },
    
    getAvailableCoachesForWeek: function() {
        const today = new Date();
        const currentDay = today.getDay(); // 0 = Sunday, 1 = Monday, etc.
        
        // Get the start of the current week (Monday)
        const startOfWeek = new Date(today);
        const dayOfWeek = currentDay === 0 ? 6 : currentDay - 1; // Convert Sunday to 6
        startOfWeek.setDate(today.getDate() - dayOfWeek);
        
        // Get the end of the current week (Sunday)
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        
        // Get all coaches who are available during this week
        const availableCoaches = this.coaches.filter(coach => {
            // Check if coach has any classes during the current week
            return coach.daysAvailable.some(day => {
                const dayIndex = this.getDayIndex(day);
                return dayIndex >= 0 && dayIndex <= 6;
            });
        });
        
        return availableCoaches;
    },
    
    getDayIndex: function(dayName) {
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        return days.indexOf(dayName);
    },
    
    getCoachesForDate: function(selectedDate) {
        const date = new Date(selectedDate);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
        
        return this.coaches.filter(coach => 
            coach.daysAvailable.includes(dayName)
        );
    }
};
