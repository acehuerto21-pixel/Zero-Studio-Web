window.Storage = (function() {
    var BOOKINGS_KEY = 'zr_bookings';

    // Fallback to localStorage if Firebase is not available
    function getBookingsLocal() {
        try {
            var raw = localStorage.getItem(BOOKINGS_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch (e) {
            return [];
        }
    }

    function saveBookingLocal(booking) {
        var list = getBookingsLocal();
        list.push(booking);
        localStorage.setItem(BOOKINGS_KEY, JSON.stringify(list));
        return booking;
    }

    // Firebase functions
    function getBookings() {
        return new Promise((resolve, reject) => {
            if (!window.firebaseDatabase) {
                // Fallback to localStorage
                resolve(getBookingsLocal());
                return;
            }

            // Use Firebase v8 SDK
            const bookingsRef = window.firebaseDatabase.ref('bookings');
            
            bookingsRef.once('value')
                .then((snapshot) => {
                    if (snapshot.exists()) {
                        const data = snapshot.val();
                        const bookings = Object.keys(data).map(key => data[key]);
                        resolve(bookings);
                    } else {
                        resolve([]);
                    }
                })
                .catch((error) => {
                    console.error('Error fetching bookings:', error);
                    // Fallback to localStorage on error
                    resolve(getBookingsLocal());
                });
        });
    }

    function saveBooking(booking) {
        return new Promise((resolve, reject) => {
            if (!window.firebaseDatabase) {
                // Fallback to localStorage
                resolve(saveBookingLocal(booking));
                return;
            }

            // Use Firebase v8 SDK
            const bookingsRef = window.firebaseDatabase.ref('bookings');
            const newBookingRef = bookingsRef.push();
            
            newBookingRef.set(booking)
                .then(() => {
                    console.log('Booking saved to Firebase successfully');
                    resolve(booking);
                })
                .catch((error) => {
                    console.error('Error saving booking to Firebase:', error);
                    // Fallback to localStorage on error
                    resolve(saveBookingLocal(booking));
                });
        });
    }

    return {
        getBookings: getBookings,
        saveBooking: saveBooking
    };
})();


