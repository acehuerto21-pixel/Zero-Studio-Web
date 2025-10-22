(function() {
    // If already logged in, send to profile
    var existingUserRaw = null;
    try { existingUserRaw = localStorage.getItem('zr_user'); } catch (e) {}
    if (existingUserRaw) {
        window.location.replace('profile.html');
        return;
    }

    var form = document.getElementById('loginForm');
    if (!form) return;

    // Toggle show/hide password
    var passwordInput = document.getElementById('password');
    var showPasswordCheckbox = document.getElementById('showPassword');
    if (passwordInput && showPasswordCheckbox) {
        showPasswordCheckbox.addEventListener('change', function() {
            passwordInput.type = this.checked ? 'text' : 'password';
        });
    }

    form.addEventListener('submit', function(ev) {
        ev.preventDefault();
        var email = document.getElementById('email').value.trim();
        var password = document.getElementById('password').value;

        if (!email || !password) {
            alert('Please enter your email and password.');
            return;
        }

        // Show loading state
        var submitBtn = form.querySelector('button[type="submit"]');
        var originalText = submitBtn.textContent;
        submitBtn.textContent = 'Logging in...';
        submitBtn.disabled = true;

        // Try Firebase authentication first
        if (window.AccountManager && window.AccountManager.findAccountByEmail) {
            window.AccountManager.findAccountByEmail(email)
                .then(function(match) {
                    if (!match || match.password !== password) {
                        alert('Invalid email or password.');
                        return;
                    }

                    var user = { 
                        email: match.email, 
                        fullName: match.name || match.email.split('@')[0], 
                        createdAt: match.createdAt 
                    };
                    
                    try {
                        localStorage.setItem('zr_user', JSON.stringify(user));
                    } catch (e) {
                        alert('Could not save your session.');
                        return;
                    }

                    alert('Logged in as ' + (user.fullName || user.email));
                    // Redirect back to previous page if available, else to main
                    var backTo = sessionStorage.getItem('zr_after_login_redirect') || 'mainpage.html';
                    try { sessionStorage.removeItem('zr_after_login_redirect'); } catch (e) {}
                    window.location.replace(backTo);
                })
                .catch(function(error) {
                    console.error('Login error:', error);
                    alert('Login failed. Please try again.');
                })
                .finally(function() {
                    // Reset button state
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                });
        } else {
            // Fallback to localStorage authentication
            var accounts = [];
            try {
                var raw = localStorage.getItem('zr_accounts');
                if (raw) accounts = JSON.parse(raw);
            } catch (e) {}

            var match = accounts.find(function(acc) { return acc.email === email && acc.password === password; });
            if (!match) {
                alert('Invalid email or password.');
                // Reset button state
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
                return;
            }

            var user = { email: match.email, fullName: match.name || match.email.split('@')[0], createdAt: match.createdAt };
            try {
                localStorage.setItem('zr_user', JSON.stringify(user));
            } catch (e) {
                alert('Could not save your session.');
                // Reset button state
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
                return;
            }

            alert('Logged in as ' + (user.fullName || user.email));
            // Redirect back to previous page if available, else to main
            var backTo = sessionStorage.getItem('zr_after_login_redirect') || 'mainpage.html';
            try { sessionStorage.removeItem('zr_after_login_redirect'); } catch (e) {}
            window.location.replace(backTo);
            
            // Reset button state
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });
})();


