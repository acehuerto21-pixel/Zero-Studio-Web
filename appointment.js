(function() {
    if (!window.Auth || !Auth.requireUser()) {
        return;
    }
})();

(function() {
    // Populate coach dropdown with available coaches
    var coachSelect = document.getElementById('coach');
    if (coachSelect && window.CoachData) {
        // Clear existing options
        coachSelect.innerHTML = '<option value="">Choose a coach</option>';
        
        // Get available coaches
        var availableCoaches = window.CoachData.getAvailableCoachesForWeek();
        
        // Add coach options with detailed information
        availableCoaches.forEach(function(coach) {
            var option = document.createElement('option');
            option.value = coach.id;
            // Show coach name, specialty, available days, and fixed time
            var daysText = coach.daysAvailable.join(', ');
            option.textContent = coach.name + ' - ' + coach.specialty + ' (' + daysText + ' at ' + coach.fixedTime + ')';
            coachSelect.appendChild(option);
        });

        // If arriving from schedule pre-register, auto-select coach by URL param
        try {
            var params = new URLSearchParams(window.location.search);
            var coachIdFromUrl = params.get('coachId');
            if (coachIdFromUrl) {
                coachSelect.value = coachIdFromUrl;
            }
        } catch (e) {}
    }

    var form = document.getElementById('appointmentForm');
    if (!form) return;

    form.addEventListener('submit', function(ev) {
        ev.preventDefault();
        // Basic validation
        var name = document.getElementById('name').value.trim();
        var email = document.getElementById('email').value.trim();
        var selectedCoach = document.getElementById('coach').value;

        if (!name || !email || !selectedCoach) {
            alert('Please complete all fields.');
            return;
        }

        // Get current user
        var user = (window.Auth && Auth.getUser()) || {};

        // Get coach information
        var coachInfo = window.CoachData ? window.CoachData.getCoachById(selectedCoach) : null;
        var coachName = coachInfo ? coachInfo.name : selectedCoach;

        var booking = {
            id: 'bk_' + Date.now(),
            name: name,
            email: email,
            coachId: selectedCoach,
            coachName: coachName,
            status: 'pending', // Requires admin approval
            createdAt: new Date().toISOString(),
            userId: user && user.email ? user.email : null
        };

        // Debug: Log the booking data
        console.log('Booking data being sent to email:', booking);
        console.log('Email field value:', booking.email);
        console.log('Email field type:', typeof booking.email);
        console.log('Email field length:', booking.email ? booking.email.length : 'null/undefined');

        // Show loading state
        var submitBtn = form.querySelector('button[type="submit"]');
        var originalText = submitBtn.textContent;
        submitBtn.textContent = 'Booking...';
        submitBtn.disabled = true;

        try {
            if (!window.Storage || !Storage.saveBooking) throw new Error('Storage module missing');
            
            // Handle async Firebase operation
            Storage.saveBooking(booking)
                .then((savedBooking) => {
                    // Try to send confirmation email
                    if (window.sendBookingConfirmation) {
                        window.sendBookingConfirmation(booking)
                            .then((emailResult) => {
                                if (emailResult.success) {
                                    alert('✅ Your class booking has been submitted and is pending approval!\n\n📧 A confirmation email has been sent to ' + booking.email + '\n📋 Booking ID: ' + booking.id + '\n\nWe\'ll review your request and send you a final confirmation once approved.');
                                } else {
                                    alert('✅ Your class booking has been submitted and is pending approval!\n\n⚠️ We couldn\'t send a confirmation email at this time.\n📋 Please save your booking ID: ' + booking.id + '\n\nWe\'ll review your request and contact you soon.');
                                }
                            })
                            .catch((emailError) => {
                                console.error('Email send error:', emailError);
                                alert('✅ Your class booking has been submitted and is pending approval!\n\n⚠️ We couldn\'t send a confirmation email at this time.\n📋 Please save your booking ID: ' + booking.id + '\n\nWe\'ll review your request and contact you soon.');
                            });
                    } else {
                        alert('✅ Your class booking has been submitted and is pending approval!\n\n📋 Booking ID: ' + booking.id + '\n\nWe\'ll review your request and email you a confirmation once approved.');
                    }
                    form.reset();
                })
                .catch((error) => {
                    console.error('Failed saving booking', error);
                    alert('Something went wrong while saving your booking.');
                })
                .finally(() => {
                    // Reset button state
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                });
        } catch (e) {
            console.error('Failed saving booking', e);
            alert('Something went wrong while saving your booking.');
            // Reset button state
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });
})();


