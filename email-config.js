// EmailJS Configuration
window.EmailConfig = {
    // You'll need to replace these with your actual EmailJS credentials
    serviceID: 'service_uz07muj', // Replace with your EmailJS service ID
    templateID: 'template_rkect64', // Replace with your EmailJS template ID
    publicKey: 't2LppxvfXHk-LSWul' // Replace with your EmailJS public key
};

// Initialize EmailJS
window.initializeEmailJS = function() {
    if (typeof emailjs !== 'undefined') {
        emailjs.init(window.EmailConfig.publicKey);
        console.log('EmailJS initialized successfully');
    } else {
        console.error('EmailJS SDK not loaded');
    }
};

// Send booking confirmation email (for both pending and confirmed bookings)
window.sendBookingConfirmation = function(bookingData) {
    // Send email for both pending and confirmed bookings
    console.log('Sending booking confirmation email for status:', bookingData.status);
    return new Promise((resolve, reject) => {
        if (!window.EmailConfig.serviceID || !window.EmailConfig.templateID) {
            console.warn('EmailJS not configured. Skipping email send.');
            resolve({ success: false, message: 'EmailJS not configured' });
            return;
        }

        if (typeof emailjs === 'undefined') {
            console.warn('EmailJS SDK not loaded. Skipping email send.');
            resolve({ success: false, message: 'EmailJS SDK not loaded' });
            return;
        }

        // Get coach information from CoachData
        const coachInfo = window.CoachData ? window.CoachData.getCoachById(bookingData.coachId) : null;
        
        const templateParams = {
            to_name: bookingData.name,
            to_email: bookingData.email,
            coach_name: bookingData.coachName || 'Your Coach',
            coach_specialty: coachInfo ? coachInfo.specialty : 'Dance Class',
            coach_days: coachInfo ? coachInfo.daysAvailable.join(', ') : 'Check schedule',
            coach_time: coachInfo ? coachInfo.fixedTime : 'Check schedule',
            booking_id: bookingData.id,
            booking_status: bookingData.status,
            studio_name: 'ZERØ Studio',
            studio_email: 'info@zerostudio.com',
            studio_phone: '+1 (555) 123-4567',
            schedule_link: window.location.origin + '/schedule.html',
            // Try different parameter names for recipient
            reply_to: bookingData.email,
            from_name: 'ZERØ Studio',
            from_email: 'info@zerostudio.com',
            // Additional parameters for better email delivery
            user_email: bookingData.email,
            recipient_email: bookingData.email,
            customer_email: bookingData.email
        };

        console.log('Sending email with parameters:', templateParams);
        console.log('Recipient email from booking data:', bookingData.email);
        console.log('Recipient email in template params:', templateParams.to_email);
        console.log('Is email empty?', !bookingData.email || bookingData.email.trim() === '');

        // Try different approaches based on your service configuration
        const emailOptions = {
            publicKey: window.EmailConfig.publicKey
        };

        // Try to send email with different configurations
        emailjs.send(
            window.EmailConfig.serviceID,
            window.EmailConfig.templateID,
            templateParams,
            emailOptions
        )
        .then(function(response) {
            console.log('Email sent successfully:', response);
            resolve({ success: true, response: response });
        })
        .catch(function(error) {
            console.error('Email send failed:', error);
            console.error('Error details:', {
                status: error.status,
                text: error.text,
                serviceID: window.EmailConfig.serviceID,
                templateID: window.EmailConfig.templateID
            });
            reject({ 
                success: false, 
                error: error,
                message: `EmailJS Error: ${error.status} - ${error.text}`
            });
        });
    });
};
