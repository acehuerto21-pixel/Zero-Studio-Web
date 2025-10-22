(function(){
    var form = document.getElementById('forgotForm');
    if (!form) return;

    form.addEventListener('submit', function(ev){
        ev.preventDefault();
        var email = document.getElementById('fp_email').value.trim();
        var question = document.getElementById('fp_question').value;
        var answer = document.getElementById('fp_answer').value.trim();
        var pass = document.getElementById('fp_new').value;
        var confirm = document.getElementById('fp_confirm').value;

        if (!email || !question || !answer || !pass || !confirm) { alert('Please fill in all fields.'); return; }
        if (pass !== confirm) { alert('Passwords do not match.'); return; }
        if (!window.AccountManager || !window.AccountManager.updateAccountPassword) {
            alert('Password reset service unavailable.');
            return;
        }

        var submitBtn = form.querySelector('button[type="submit"]');
        var original = submitBtn.textContent;
        submitBtn.textContent = 'Updating...';
        submitBtn.disabled = true;

        // Verify security answer before allowing reset
        var verifyAndReset = function(account){
            if (!account) { alert('No account found for that email.'); return; }
            var ok = account.securityQuestion === question && (account.securityAnswer || '').toLowerCase() === answer.toLowerCase();
            if (!ok) { alert('Security answer is incorrect.'); return; }
            window.AccountManager.updateAccountPassword(email, pass)
                .then(function(done){
                    if (!done) { alert('Could not update password.'); return; }
                    var existingUserRaw = null; try { existingUserRaw = localStorage.getItem('zr_user'); } catch (e) {}
                    if (existingUserRaw) {
                        alert('Password updated successfully.');
                        window.location.href = 'profile.html';
                    } else {
                        alert('Password updated. Please log in.');
                        window.location.href = 'login.html';
                    }
                })
                .catch(function(){ alert('Could not update password. Please try again.'); })
                .finally(function(){ submitBtn.textContent = original; submitBtn.disabled = false; });
        };

        if (window.AccountManager && window.AccountManager.findAccountByEmail) {
            window.AccountManager.findAccountByEmail(email)
                .then(verifyAndReset)
                .catch(function(){ alert('Could not verify account.'); })
                .finally(function(){ submitBtn.textContent = original; submitBtn.disabled = false; });
            return;
        }

        window.AccountManager.updateAccountPassword(email, pass)
            .then(function(ok){
                if (!ok) { alert('No account found for that email.'); return; }
                var existingUserRaw = null; try { existingUserRaw = localStorage.getItem('zr_user'); } catch (e) {}
                if (existingUserRaw) {
                    alert('Password updated successfully.');
                    window.location.href = 'profile.html';
                } else {
                    alert('Password updated. Please log in.');
                    window.location.href = 'login.html';
                }
            })
            .catch(function(){
                alert('Could not update password. Please try again.');
            })
            .finally(function(){ submitBtn.textContent = original; submitBtn.disabled = false; });
    });
})();


