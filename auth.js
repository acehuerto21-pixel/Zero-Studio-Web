window.Auth = (function() {
    function getUser() {
        try {
            var raw = localStorage.getItem('zr_user');
            if (!raw) return null;
            return JSON.parse(raw);
        } catch (e) {
            return null;
        }
    }

    function isAuthenticated() {
        return !!getUser();
    }

    function requireUser(options) {
        options = options || {};
        var redirectTo = options.redirectTo || 'createaccount.html';
        var message = options.message || 'Please create an account before booking.';
        if (!isAuthenticated()) {
            alert(message);
            window.location.replace(redirectTo);
            return false;
        }
        return true;
    }

    return {
        getUser: getUser,
        isAuthenticated: isAuthenticated,
        requireUser: requireUser
    };
})();


