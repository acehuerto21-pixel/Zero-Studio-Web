// Admin Dashboard JavaScript
(function() {
    'use strict';

    // Admin credentials (only PIN for deletion confirmation)
    const ADMIN_CREDENTIALS = {
        deletePin: '1234', // 4-digit PIN for deletion confirmation
        secretKey: 'admin2024' // Secret key for URL access
    };

    // Admin session management
    const AdminAuth = {
        isAuthenticated: function() {
            return sessionStorage.getItem('adminAuthenticated') === 'true';
        },
        
        login: function(email, password) {
            // Check if email exists in Firebase admin list
            return isEmailAdminInFirebase(email).then(function(isAdmin) {
                if (isAdmin) {
                    // Verify password against user account
                    return window.AccountManager.findAccountByEmail(email).then(function(account) {
                        if (account && account.password === password) {
                            sessionStorage.setItem('adminAuthenticated', 'true');
                            sessionStorage.setItem('adminEmail', email.toLowerCase());
                            return true;
                        }
                        return false;
                    });
                }
                return false;
            });
        },
        
        logout: function() {
            sessionStorage.removeItem('adminAuthenticated');
            sessionStorage.removeItem('adminEmail');
        }
    };

    // Admin allowlist from Firebase (by email)
    function sanitizeEmailForKey(email) {
        return (email || '').toLowerCase().replace(/\./g, ',');
    }

    function getCurrentUserEmail() {
        try {
            var raw = localStorage.getItem('zr_user');
            if (!raw) return null;
            var user = JSON.parse(raw);
            var email = user && user.email ? String(user.email).trim() : null;
            console.log('[Admin] Detected user email:', email);
            return email;
        } catch (e) { return null; }
    }

    function isEmailAdminInFirebase(email) {
        return new Promise(function(resolve) {
            if (!window.firebaseDatabase || !email) { resolve(false); return; }
            var lower = (email || '').toLowerCase();
            var commaKey = sanitizeEmailForKey(lower); // dot→comma
            var dotKey = lower; // raw with dots (legacy)

            var tryPaths = ['admins/' + commaKey, 'admins/' + dotKey];

            function tryNext(index) {
                if (index >= tryPaths.length) { resolve(false); return; }
                var path = tryPaths[index];
                console.log('[Admin] Checking admin path:', path);
                window.firebaseDatabase.ref(path).once('value').then(function(snapshot){
                    var val = snapshot.val();
                    console.log('[Admin] Admin node value at', path, ':', val);
                    if (val) { resolve(true); } else { tryNext(index + 1); }
                }).catch(function(){ tryNext(index + 1); });
            }

            tryNext(0);
        });
    }

    // Booking management
    const BookingManager = {
        bookings: [],
        
        loadBookings: function() {
            if (!window.firebaseDatabase) {
                console.error('Firebase not initialized');
                this.showError('Database connection failed');
                return;
            }

            const bookingsRef = window.firebaseDatabase.ref('bookings');
            
            bookingsRef.on('value', (snapshot) => {
                this.bookings = [];
                if (snapshot.exists()) {
                    const data = snapshot.val();
                    Object.keys(data).forEach(key => {
                        const raw = data[key];
                        if (!raw || typeof raw !== 'object') {
                            console.warn('Skipping invalid booking record for key:', key, raw);
                            return;
                        }
                        // Normalize to avoid undefined values downstream
                        const normalized = {
                            id: key,
                            name: raw.name || '',
                            email: raw.email || '',
                            coachId: raw.coachId || null,
                            coachName: raw.coachName || null,
                            createdAt: raw.createdAt || null,
                            status: raw.status || 'pending',
                            statusUpdatedAt: raw.statusUpdatedAt || null,
                            statusUpdatedBy: raw.statusUpdatedBy || null
                        };
                        this.bookings.push(normalized);
                    });
                }
                this.displayBookings();
                this.updateStatistics();
            }, (error) => {
                console.error('Error loading bookings:', error);
                this.showError('Failed to load bookings');
            });
        },
        
        updateBookingStatus: function(bookingId, status) {
            if (!window.firebaseDatabase) {
                console.error('Firebase not initialized');
                return;
            }

            const bookingRef = window.firebaseDatabase.ref(`bookings/${bookingId}`);
            bookingRef.update({
                status: status,
                statusUpdatedAt: new Date().toISOString(),
                statusUpdatedBy: 'admin'
            }).then(() => {
                console.log(`Booking ${bookingId} status updated to ${status}`);
                this.showSuccess(`Booking ${status} successfully`);
                // Email sending on confirm intentionally disabled per requirements
                // Update local cache immediately to avoid transient undefined values
                const idx = this.bookings.findIndex(b => b.id === bookingId);
                if (idx !== -1) {
                    this.bookings[idx] = {
                        ...this.bookings[idx],
                        status: status,
                        statusUpdatedAt: new Date().toISOString(),
                        statusUpdatedBy: 'admin'
                    };
                }
                this.displayBookings();
                this.updateStatistics();
            }).catch((error) => {
                console.error('Error updating booking status:', error);
                this.showError('Failed to update booking status');
            });
        },
        
        displayBookings: function() {
            console.log('displayBookings function called');
            
            const container = document.getElementById('bookingsTableContainer');
            const statusFilterEl = document.getElementById('statusFilter');
            const coachFilterEl = document.getElementById('coachFilter');
            const searchInputEl = document.getElementById('searchInput');
            
            if (!container) {
                console.error('bookingsTableContainer not found');
                return;
            }
            
            const statusFilter = statusFilterEl ? statusFilterEl.value : 'all';
            const coachFilter = coachFilterEl ? coachFilterEl.value : 'all';
            const searchTerm = searchInputEl ? searchInputEl.value.toLowerCase() : '';
            
            console.log('Filter values:', { statusFilter, coachFilter, searchTerm });

            let filteredBookings = this.bookings.filter(b => b && typeof b === 'object' && b.id);

            // Apply filters
            if (statusFilter !== 'all') {
                filteredBookings = filteredBookings.filter(booking => 
                    (booking.status || 'pending') === statusFilter
                );
            }

            if (coachFilter !== 'all') {
                filteredBookings = filteredBookings.filter(booking => 
                    booking.coachId === coachFilter
                );
            }

            if (searchTerm) {
                console.log('Searching for:', searchTerm);
                console.log('Bookings before search filter:', filteredBookings.length);
                filteredBookings = filteredBookings.filter(booking => {
                    const nameMatch = booking.name && booking.name.toLowerCase().includes(searchTerm);
                    const emailMatch = booking.email && booking.email.toLowerCase().includes(searchTerm);
                    console.log(`Booking ${booking.id}: name="${booking.name}", email="${booking.email}", nameMatch=${nameMatch}, emailMatch=${emailMatch}`);
                    return nameMatch || emailMatch;
                });
                console.log('Bookings after search filter:', filteredBookings.length);
            }

            if (filteredBookings.length === 0) {
                container.innerHTML = '<div class="no-bookings">No bookings found matching your criteria.</div>';
                return;
            }

            // Sort by creation date (newest first) with safe fallback
            filteredBookings.sort((a, b) => {
                const aTime = a && a.createdAt ? new Date(a.createdAt).getTime() : 0;
                const bTime = b && b.createdAt ? new Date(b.createdAt).getTime() : 0;
                return bTime - aTime;
            });

            let tableHTML = `
                <table class="bookings-table">
                    <thead>
                        <tr>
                            <th>Booking ID</th>
                            <th>Student</th>
                            <th>Coach</th>
                            <th>Created</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
            `;

            filteredBookings.forEach(booking => {
                const status = booking.status || 'pending';
                const coachInfo = window.CoachData ? window.CoachData.getCoachById(booking.coachId) : null;
                const createdAt = booking.createdAt ? new Date(booking.createdAt) : null;
                const createdDate = createdAt ? createdAt.toLocaleDateString() : 'N/A';
                const createdTime = createdAt ? createdAt.toLocaleTimeString() : '';

                tableHTML += `
                    <tr class="booking-row ${status}">
                        <td>
                            <div class="booking-id">${booking.id}</div>
                        </td>
                        <td>
                            <div class="booking-details">
                                <strong>${booking.name || 'Unknown'}</strong><br>
                                <small>${booking.email || ''}</small>
                            </div>
                        </td>
                        <td>
                            <div class="coach-info">
                                <div class="coach-name">${booking.coachName || 'Unknown Coach'}</div>
                                ${coachInfo ? `<small>${coachInfo.specialty}</small><br><small>${coachInfo.daysAvailable.join(', ')} at ${coachInfo.fixedTime}</small>` : ''}
                            </div>
                        </td>
                        <td>
                            <div class="booking-details">
                                ${createdDate}<br>
                                <small>${createdTime}</small>
                            </div>
                        </td>
                        <td>
                            <span class="status-badge status-${status}">${status}</span>
                        </td>
                        <td>
                            <div class="action-buttons">
                                ${status === 'pending' ? `
                                    <button class="btn-small btn-confirm" onclick="BookingManager.updateBookingStatus('${booking.id}', 'confirmed')">Confirm</button>
                                    <button class="btn-small btn-reject" onclick="BookingManager.updateBookingStatus('${booking.id}', 'rejected')">Reject</button>
                                ` : ''}
                                <button class="btn-small btn-view" onclick="BookingManager.viewBookingDetails('${booking.id}')">View</button>
                                <button class="btn-small btn-delete" onclick="showDeleteModal('${booking.id}')">Delete</button>
                            </div>
                        </td>
                    </tr>
                `;
            });

            tableHTML += '</tbody></table>';
            container.innerHTML = tableHTML;
        },
        
        updateStatistics: function() {
            const total = this.bookings.length;
            const pending = this.bookings.filter(b => (b.status || 'pending') === 'pending').length;
            const confirmed = this.bookings.filter(b => b.status === 'confirmed').length;
            const rejected = this.bookings.filter(b => b.status === 'rejected').length;

            document.getElementById('totalBookings').textContent = total;
            document.getElementById('pendingBookings').textContent = pending;
            document.getElementById('confirmedBookings').textContent = confirmed;
            document.getElementById('rejectedBookings').textContent = rejected;
        },
        
        populateCoachFilter: function() {
            const coachFilter = document.getElementById('coachFilter');
            if (!window.CoachData) return;

            const coaches = window.CoachData.coaches;
            coaches.forEach(coach => {
                const option = document.createElement('option');
                option.value = coach.id;
                option.textContent = coach.name;
                coachFilter.appendChild(option);
            });
        },
        
        viewBookingDetails: function(bookingId) {
            const booking = this.bookings.find(b => b.id === bookingId);
            if (!booking) return;

            const coachInfo = window.CoachData ? window.CoachData.getCoachById(booking.coachId) : null;
            
            let details = `
                Booking ID: ${booking.id}
                Student: ${booking.name}
                Email: ${booking.email}
                Coach: ${booking.coachName}
                Specialty: ${coachInfo ? coachInfo.specialty : 'Unknown'}
                Available Days: ${coachInfo ? coachInfo.daysAvailable.join(', ') : 'Unknown'}
                Class Time: ${coachInfo ? coachInfo.fixedTime : 'Unknown'}
                Status: ${booking.status || 'pending'}
                Created: ${new Date(booking.createdAt).toLocaleString()}
            `;

            if (booking.statusUpdatedAt) {
                details += `\nStatus Updated: ${new Date(booking.statusUpdatedAt).toLocaleString()}`;
            }

            alert(details);
        },
        
        showError: function(message) {
            // You could implement a toast notification system here
            console.error(message);
            alert('Error: ' + message);
        },
        
        showSuccess: function(message) {
            // You could implement a toast notification system here
            console.log(message);
            alert('Success: ' + message);
        },
        
        deleteBooking: function(bookingId) {
            if (!window.firebaseDatabase) {
                console.error('Firebase not initialized');
                return;
            }

            const bookingRef = window.firebaseDatabase.ref(`bookings/${bookingId}`);
            bookingRef.remove()
                .then(() => {
                    console.log(`Booking ${bookingId} deleted successfully`);
                    this.showSuccess('Booking deleted successfully');
                    // Remove from local array
                    this.bookings = this.bookings.filter(b => b.id !== bookingId);
                    this.displayBookings();
                    this.updateStatistics();
                })
                .catch((error) => {
                    console.error('Error deleting booking:', error);
                    this.showError('Failed to delete booking');
                });
        },
        
        clearAllBookings: function() {
            if (!window.firebaseDatabase) {
                console.error('Firebase not initialized');
                return;
            }

            const bookingsRef = window.firebaseDatabase.ref('bookings');
            bookingsRef.remove()
                .then(() => {
                    console.log('All bookings deleted successfully');
                    this.showSuccess('All booking data cleared successfully');
                    // Clear local array
                    this.bookings = [];
                    this.displayBookings();
                    this.updateStatistics();
                })
                .catch((error) => {
                    console.error('Error clearing all bookings:', error);
                    this.showError('Failed to clear all booking data');
                });
        },
        
        clearFilters: function() {
            console.log('clearFilters function called');
            
            // Reset all filter controls to default values
            const statusFilter = document.getElementById('statusFilter');
            const coachFilter = document.getElementById('coachFilter');
            const searchInput = document.getElementById('searchInput');
            
            console.log('Elements found:', {
                statusFilter: !!statusFilter,
                coachFilter: !!coachFilter,
                searchInput: !!searchInput
            });
            
            if (statusFilter) {
                statusFilter.value = 'all';
                console.log('Status filter reset to:', statusFilter.value);
            }
            if (coachFilter) {
                coachFilter.value = 'all';
                console.log('Coach filter reset to:', coachFilter.value);
            }
            if (searchInput) {
                searchInput.value = '';
                console.log('Search input cleared');
            }
            
            // Refresh the display
            this.displayBookings();
            
            console.log('Filters cleared successfully');
        }
    };

    // Class Management System
    const ClassManager = {
        classes: {},
        
        init: function() {
            this.bindEvents();
            this.loadClasses();
        },
        
        bindEvents: function() {
            // Add class button
            document.getElementById('addClassBtn').addEventListener('click', this.showAddClassForm.bind(this));
            
            // View schedule button
            document.getElementById('viewScheduleBtn').addEventListener('click', this.showScheduleOverview.bind(this));
            
            // Add class form
            document.getElementById('newClassForm').addEventListener('submit', this.addClass.bind(this));
        },
        
        loadClasses: function() {
            const classesRef = firebase.database().ref('classes');
            
            classesRef.on('value', (snapshot) => {
                this.classes = snapshot.val() || {};
                this.displayClasses();
                this.updateClassCount();
            }, (error) => {
                console.error('Error loading classes:', error);
                this.displayClasses();
            });
        },
        
        displayClasses: function() {
            const container = document.getElementById('classManagementContainer');
            container.innerHTML = '';
            
            if (Object.keys(this.classes).length === 0) {
                container.innerHTML = '<div class="loading">No classes found. Add your first class!</div>';
                return;
            }
            
            const classesGrid = document.createElement('div');
            classesGrid.className = 'classes-grid';
            
            Object.keys(this.classes).forEach(classId => {
                const classData = this.classes[classId];
                const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                
                const classCard = document.createElement('div');
                classCard.className = 'class-card';
                classCard.innerHTML = `
                    <h3>${classData.class}</h3>
                    <div class="class-info">
                        <p><strong>Day:</strong> ${dayNames[classData.day]}</p>
                        <p><strong>Time:</strong> ${classData.time}</p>
                        <p><strong>Instructor:</strong> ${classData.instructor}</p>
                        <p><strong>Type:</strong> ${classData.type}</p>
                        ${classData.description ? `<p><strong>Description:</strong> ${classData.description}</p>` : ''}
                    </div>
                    <div class="class-actions">
                        <button class="edit-btn" onclick="ClassManager.editClass('${classId}')">Edit</button>
                        <button class="delete-btn" onclick="ClassManager.deleteClass('${classId}')">Delete</button>
                    </div>
                `;
                
                classesGrid.appendChild(classCard);
            });
            
            container.appendChild(classesGrid);
        },
        
        showAddClassForm: function() {
            document.getElementById('addClassForm').classList.add('active');
            document.getElementById('addClassBtn').style.display = 'none';
        },
        
        hideAddClassForm: function() {
            document.getElementById('addClassForm').classList.remove('active');
            document.getElementById('addClassBtn').style.display = 'inline-block';
            document.getElementById('newClassForm').reset();
        },
        
        addClass: function(e) {
            e.preventDefault();
            
            const classData = {
                class: document.getElementById('className').value,
                instructor: document.getElementById('classInstructor').value,
                day: parseInt(document.getElementById('classDay').value),
                time: document.getElementById('classTime').value,
                type: document.getElementById('classType').value,
                description: document.getElementById('classDescription').value
            };
            
            const classesRef = firebase.database().ref('classes');
            classesRef.push(classData)
                .then(() => {
                    this.hideAddClassForm();
                    this.showAlert('Class added successfully!', 'success');
                })
                .catch((error) => {
                    this.showAlert('Error adding class: ' + error.message, 'error');
                });
        },
        
        editClass: function(classId) {
            const classData = this.classes[classId];
            
            document.getElementById('editClassId').value = classId;
            document.getElementById('editClassName').value = classData.class;
            document.getElementById('editClassInstructor').value = classData.instructor;
            document.getElementById('editClassDay').value = classData.day;
            document.getElementById('editClassTime').value = classData.time;
            document.getElementById('editClassType').value = classData.type;
            document.getElementById('editClassDescription').value = classData.description || '';
            
            document.getElementById('editClassModal').style.display = 'flex';
        },
        
        updateClass: function() {
            const classId = document.getElementById('editClassId').value;
            const classData = {
                class: document.getElementById('editClassName').value,
                instructor: document.getElementById('editClassInstructor').value,
                day: parseInt(document.getElementById('editClassDay').value),
                time: document.getElementById('editClassTime').value,
                type: document.getElementById('editClassType').value,
                description: document.getElementById('editClassDescription').value
            };
            
            const classRef = firebase.database().ref('classes/' + classId);
            classRef.update(classData)
                .then(() => {
                    this.closeEditClassModal();
                    this.showAlert('Class updated successfully!', 'success');
                })
                .catch((error) => {
                    this.showAlert('Error updating class: ' + error.message, 'error');
                });
        },
        
        deleteClass: function(classId) {
            if (confirm('Are you sure you want to delete this class?')) {
                const classRef = firebase.database().ref('classes/' + classId);
                classRef.remove()
                    .then(() => {
                        this.showAlert('Class deleted successfully!', 'success');
                    })
                    .catch((error) => {
                        this.showAlert('Error deleting class: ' + error.message, 'error');
                    });
            }
        },
        
        closeEditClassModal: function() {
            document.getElementById('editClassModal').style.display = 'none';
        },
        
        showScheduleOverview: function() {
            const container = document.getElementById('classManagementContainer');
            container.innerHTML = '';
            
            const scheduleOverview = document.createElement('div');
            scheduleOverview.className = 'schedule-overview';
            
            const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            
            for (let day = 0; day < 7; day++) {
                const dayClasses = Object.values(this.classes).filter(cls => cls.day === day);
                
                const daySection = document.createElement('div');
                daySection.className = 'day-schedule';
                daySection.innerHTML = `
                    <h4>${dayNames[day]}</h4>
                    <div class="day-classes">
                        ${dayClasses.length > 0 ? 
                            dayClasses.map(cls => `
                                <p><strong>${cls.time}</strong> - ${cls.class}<br>
                                <small>${cls.instructor}</small></p>
                            `).join('') : 
                            '<p class="no-classes">No classes scheduled</p>'
                        }
                    </div>
                `;
                
                scheduleOverview.appendChild(daySection);
            }
            
            container.appendChild(scheduleOverview);
            
            // Change button text
            document.getElementById('viewScheduleBtn').textContent = 'View Class List';
            document.getElementById('viewScheduleBtn').onclick = () => {
                this.displayClasses();
                document.getElementById('viewScheduleBtn').textContent = 'View Weekly Schedule';
                document.getElementById('viewScheduleBtn').onclick = this.showScheduleOverview.bind(this);
            };
        },
        
        updateClassCount: function() {
            const totalClasses = Object.keys(this.classes).length;
            document.getElementById('totalClasses').textContent = totalClasses;
        },
        
        showAlert: function(message, type) {
            // Create a simple alert notification
            const alert = document.createElement('div');
            alert.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 20px;
                border-radius: 5px;
                color: white;
                font-weight: 600;
                z-index: 10000;
                max-width: 300px;
            `;
            
            if (type === 'success') {
                alert.style.backgroundColor = '#28a745';
            } else {
                alert.style.backgroundColor = '#dc3545';
            }
            
            alert.textContent = message;
            document.body.appendChild(alert);
            
            setTimeout(() => {
                document.body.removeChild(alert);
            }, 3000);
        }
    };

    // Global functions for HTML onclick handlers
    window.hideAddClassForm = () => ClassManager.hideAddClassForm();
    window.closeEditClassModal = () => ClassManager.closeEditClassModal();
    window.updateClass = () => ClassManager.updateClass();

    // Check secret key from URL
    function checkSecretKey() {
        var urlParams = new URLSearchParams(window.location.search);
        var key = urlParams.get('key');
        return key === ADMIN_CREDENTIALS.secretKey;
    }

    // Initialize admin dashboard
    function initializeAdminDashboard() {
        // First check if secret key is provided
        if (!checkSecretKey()) {
            document.body.innerHTML = '<div style="text-align:center; padding:50px; color:#ff6b6b; font-family:Arial;"><h2>Access Denied</h2><p>Invalid or missing access key.</p><a href="mainpage.html" style="color:#ff6b6b;">Return to Home</a></div>';
            return;
        }

        // If a previous admin session exists, re-validate against current user and Firebase
        if (AdminAuth.isAuthenticated()) {
            var sessionEmail = (sessionStorage.getItem('adminEmail') || '').toLowerCase();
            var currentEmail = (getCurrentUserEmail() || '').toLowerCase();
            if (!currentEmail || sessionEmail !== currentEmail) {
                // Mismatch or no user; drop session and continue
                AdminAuth.logout();
            } else {
                return isEmailAdminInFirebase(currentEmail).then(function(isAdmin) {
                    if (isAdmin) {
                        showDashboard();
                        BookingManager.loadBookings();
                        BookingManager.populateCoachFilter();
                        ClassManager.init();
                    } else {
                        AdminAuth.logout();
                        document.body.innerHTML = '<div style="text-align:center; padding:50px; color:#ff6b6b; font-family:Arial;"><h2>Access Denied</h2><p>You do not have permission to access this page.</p><a href="mainpage.html" style="color:#ff6b6b;">Return to Home</a></div>';
                    }
                });
            }
        }

        // Otherwise, check Firebase admin list using logged-in user's email
        var email = getCurrentUserEmail();
        if (!email) {
            console.warn('[Admin] No logged-in user found (zr_user missing). Redirecting to login.');
            window.location.href = 'login.html';
            return;
        }
        isEmailAdminInFirebase(email).then(function(isAdmin){
            if (isAdmin) {
                sessionStorage.setItem('adminAuthenticated', 'true');
                sessionStorage.setItem('adminEmail', email.toLowerCase());
                showDashboard();
                BookingManager.loadBookings();
                BookingManager.populateCoachFilter();
                ClassManager.init();
            } else {
                console.warn('[Admin] Email is not in Firebase admins list. Showing access denied.');
                document.body.innerHTML = '<div style="text-align:center; padding:50px; color:#ff6b6b; font-family:Arial;"><h2>Access Denied</h2><p>You do not have permission to access this page.</p><a href="mainpage.html" style="color:#ff6b6b;">Return to Home</a></div>';
            }
        });
    }

    function showDashboard() {
        // Set up event listeners after dashboard is shown
        setupEventListeners();
    }
    
    function setupEventListeners() {
        // Set up event listeners (only if not already set up)
        if (!window.adminEventListenersSet) {
            const statusFilter = document.getElementById('statusFilter');
            const coachFilter = document.getElementById('coachFilter');
            const searchInput = document.getElementById('searchInput');
            const clearFiltersBtn = document.getElementById('clearFilters');
            
            if (statusFilter) {
                statusFilter.addEventListener('change', () => {
                    BookingManager.displayBookings();
                });
            }
            
            if (coachFilter) {
                coachFilter.addEventListener('change', () => {
                    BookingManager.displayBookings();
                });
            }
            
            if (searchInput) {
                searchInput.addEventListener('input', (e) => {
                    console.log('Search input changed:', e.target.value);
                    BookingManager.displayBookings();
                });
            } else {
                console.error('Search input element not found');
            }
            
            if (clearFiltersBtn) {
                clearFiltersBtn.addEventListener('click', () => {
                    BookingManager.clearFilters();
                });
            }
            
            // Clear all data button
            const clearAllDataBtn = document.getElementById('clearAllData');
            if (clearAllDataBtn) {
                clearAllDataBtn.addEventListener('click', () => {
                    showClearAllModal();
                });
            }
            
            // Keyboard shortcut for clearing filters (Ctrl+R or Escape)
            document.addEventListener('keydown', (e) => {
                if ((e.ctrlKey && e.key === 'r') || e.key === 'Escape') {
                    e.preventDefault();
                    BookingManager.clearFilters();
                }
            });
            
            window.adminEventListenersSet = true;
            console.log('Event listeners set up successfully');
        }
    }

    // Global functions
    window.adminLogout = function() {
        AdminAuth.logout();
        window.location.href = 'mainpage.html';
    };

    // Delete confirmation modal functions
    let currentBookingToDelete = null;
    let isClearingAllData = false;

    window.showDeleteModal = function(bookingId) {
        currentBookingToDelete = bookingId;
        isClearingAllData = false;
        document.getElementById('deleteModal').style.display = 'flex';
        document.getElementById('securityPin').value = '';
        document.getElementById('pinError').style.display = 'none';
        document.getElementById('modalWarning').innerHTML = '⚠️ <strong>Warning:</strong> This action will permanently delete the booking data.';
        document.getElementById('confirmDeleteBtn').textContent = 'Delete Booking';
        updatePinDots();
        document.getElementById('securityPin').focus();
    };

    window.showClearAllModal = function() {
        currentBookingToDelete = null;
        isClearingAllData = true;
        document.getElementById('deleteModal').style.display = 'flex';
        document.getElementById('securityPin').value = '';
        document.getElementById('pinError').style.display = 'none';
        document.getElementById('modalWarning').innerHTML = '⚠️ <strong>DANGER:</strong> This action will permanently delete ALL booking data. This cannot be undone!';
        document.getElementById('confirmDeleteBtn').textContent = 'Clear All Data';
        updatePinDots();
        document.getElementById('securityPin').focus();
    };

    window.closeDeleteModal = function() {
        document.getElementById('deleteModal').style.display = 'none';
        currentBookingToDelete = null;
        isClearingAllData = false;
        document.getElementById('securityPin').value = '';
        document.getElementById('pinError').style.display = 'none';
        updatePinDots();
    };

    window.confirmDeletion = function() {
        const enteredPin = document.getElementById('securityPin').value;
        const correctPin = ADMIN_CREDENTIALS.deletePin;
        
        if (enteredPin === correctPin) {
            if (isClearingAllData) {
                BookingManager.clearAllBookings();
            } else if (currentBookingToDelete) {
                BookingManager.deleteBooking(currentBookingToDelete);
            }
            closeDeleteModal();
        } else {
            document.getElementById('pinError').textContent = 'Invalid PIN. Please try again.';
            document.getElementById('pinError').style.display = 'block';
            document.getElementById('securityPin').value = '';
            updatePinDots();
            document.getElementById('securityPin').focus();
        }
    };

    function updatePinDots() {
        const pinInput = document.getElementById('securityPin');
        const dots = document.querySelectorAll('.pin-dot');
        const pinLength = pinInput.value.length;
        
        dots.forEach((dot, index) => {
            if (index < pinLength) {
                dot.classList.add('filled');
            } else {
                dot.classList.remove('filled');
            }
        });
    }

    // Set up PIN input event listener
    document.addEventListener('DOMContentLoaded', function() {
        const pinInput = document.getElementById('securityPin');
        if (pinInput) {
            pinInput.addEventListener('input', function() {
                // Only allow numbers
                this.value = this.value.replace(/[^0-9]/g, '');
                updatePinDots();
                
                // Auto-submit when 4 digits are entered
                if (this.value.length === 4) {
                    setTimeout(() => {
                        confirmDeletion();
                    }, 500);
                }
            });
            
            // Handle backspace
            pinInput.addEventListener('keydown', function(e) {
                if (e.key === 'Backspace') {
                    setTimeout(updatePinDots, 10);
                }
            });
        }
    });

    // Initialize when DOM is loaded
    document.addEventListener('DOMContentLoaded', function() {
        // Wait for Firebase to be initialized
        if (window.initializeFirebase) {
            window.initializeFirebase().then(() => {
                // Initialize EmailJS
                if (window.initializeEmailJS) {
                    window.initializeEmailJS();
                }
                initializeAdminDashboard();
            });
        } else {
            // Initialize EmailJS
            if (window.initializeEmailJS) {
                window.initializeEmailJS();
            }
            initializeAdminDashboard();
        }
    });

    // Make managers globally accessible
    window.BookingManager = BookingManager;
    window.ClassManager = ClassManager;

})();
