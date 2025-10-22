(function() {
    function getUser() {
        try {
            var raw = localStorage.getItem('zr_user');
            return raw ? JSON.parse(raw) : null;
        } catch (e) { return null; }
    }

    function createSidebar(user) {
        var sidebar = document.createElement('aside');
        sidebar.className = 'sidebar';
        sidebar.innerHTML = '' +
            '<div class="sidebar-header">' +
            '  <a href="mainpage.html" class="logo">ZERØ<span class="highlight">STUDIO</span></a>' +
            '</div>' +
            '<div class="account" id="sidebarProfileArea" style="cursor:pointer;">' +
            '  <div class="name">' + (user && (user.fullName || user.name) ? (user.fullName || user.name) : 'Guest') + '</div>' +
            '  <div class="email">' + (user && user.email ? user.email : 'Not signed in') + '</div>' +
            '</div>' +
            '<nav>' +
            '  <a href="mainpage.html">Home</a>' +
            '  <a href="schedule.html">Schedule</a>' +
            '  <a href="coachespage.html">Coaches</a>' +
            '  <a href="appointment.html">Book Class</a>' +
            '  <a href="aboutus.html">About Us</a>' +
            '  <a href="contactus.html">Contact Us</a>' +
            '</nav>' +
            '<div class="actions">' +
            (user ?
                '  <button class="btn-logout" id="btnSidebarLogout">Log out</button>' :
                '  <button class="btn-login" id="btnSidebarLogin">Log in</button>' +
                '  <div style="height:8px"></div>' +
                '  <button class="btn-create" id="btnSidebarCreate">Create account</button>'
            ) +
            '</div>';
        document.body.appendChild(sidebar);
        document.body.classList.add('with-sidebar');

        var currentPath = location.pathname.split('/').pop();
        var links = sidebar.querySelectorAll('nav a');
        links.forEach(function(a) {
            if (a.getAttribute('href') === currentPath) {
                a.classList.add('active');
            }
        });

        var logoutBtn = document.getElementById('btnSidebarLogout');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', function() {
                localStorage.removeItem('zr_user');
                window.location.reload();
            });
        }

        var createBtn = document.getElementById('btnSidebarCreate');
        if (createBtn) {
            createBtn.addEventListener('click', function() {
                window.location.href = 'createaccount.html';
            });
        }

        var loginBtn = document.getElementById('btnSidebarLogin');
        if (loginBtn) {
            loginBtn.addEventListener('click', function() {
                try { sessionStorage.setItem('zr_after_login_redirect', location.pathname.split('/').pop() || 'mainpage.html'); } catch (e) {}
                window.location.href = 'login.html';
            });
        }

        var profileArea = document.getElementById('sidebarProfileArea');
        if (profileArea && user) {
            profileArea.addEventListener('click', function() {
                window.location.href = 'profile.html';
            });
        }

        // Toggle button
        var toggle = document.createElement('button');
        toggle.className = 'sidebar-toggle';
        toggle.setAttribute('aria-label', 'Toggle sidebar');
        toggle.textContent = '☰';
        document.body.appendChild(toggle);

        function setCollapsed(collapsed) {
            if (collapsed) {
                sidebar.classList.add('collapsed');
                document.body.classList.add('sidebar-collapsed');
            } else {
                sidebar.classList.remove('collapsed');
                document.body.classList.remove('sidebar-collapsed');
            }
            try { localStorage.setItem('zr_sidebar_collapsed', collapsed ? '1' : '0'); } catch (e) {}
        }

        var saved = null;
        try { saved = localStorage.getItem('zr_sidebar_collapsed'); } catch (e) {}
        if (saved === '1') setCollapsed(true);

        toggle.addEventListener('click', function() {
            toggle.classList.add('active');
            setTimeout(function(){ toggle.classList.remove('active'); }, 120);
            var isCollapsed = sidebar.classList.contains('collapsed');
            setCollapsed(!isCollapsed);
        });

        // Allow clicking header to toggle as well
        var header = sidebar.querySelector('.sidebar-header');
        if (header) {
            header.addEventListener('click', function(e) {
                // Ignore clicks on inner links
                if (e.target && e.target.tagName === 'A') return;
                var isCollapsed = sidebar.classList.contains('collapsed');
                setCollapsed(!isCollapsed);
            });
        }
    }

    document.addEventListener('DOMContentLoaded', function() {
        createSidebar(getUser());
    });
})();


