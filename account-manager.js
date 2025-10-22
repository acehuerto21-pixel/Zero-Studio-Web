window.AccountManager = (function() {
    var ACCOUNTS_KEY = 'accounts';

    // Fallback to localStorage if Firebase is not available
    function getAccountsLocal() {
        try {
            var raw = localStorage.getItem('zr_accounts');
            return raw ? JSON.parse(raw) : [];
        } catch (e) {
            return [];
        }
    }

    function saveAccountLocal(account) {
        var accounts = getAccountsLocal();
        accounts.push(account);
        localStorage.setItem('zr_accounts', JSON.stringify(accounts));
        return account;
    }

    // Firebase functions
    function getAccounts() {
        return new Promise((resolve, reject) => {
            if (!window.firebaseDatabase) {
                // Fallback to localStorage
                resolve(getAccountsLocal());
                return;
            }

            // Use Firebase v8 SDK
            const accountsRef = window.firebaseDatabase.ref(ACCOUNTS_KEY);
            
            accountsRef.once('value')
                .then((snapshot) => {
                    if (snapshot.exists()) {
                        const data = snapshot.val();
                        const accounts = Object.keys(data).map(key => data[key]);
                        resolve(accounts);
                    } else {
                        resolve([]);
                    }
                })
                .catch((error) => {
                    console.error('Error fetching accounts:', error);
                    // Fallback to localStorage on error
                    resolve(getAccountsLocal());
                });
        });
    }

    function saveAccount(account) {
        return new Promise((resolve, reject) => {
            if (!window.firebaseDatabase) {
                // Fallback to localStorage
                resolve(saveAccountLocal(account));
                return;
            }

            // Use Firebase v8 SDK
            const accountsRef = window.firebaseDatabase.ref(ACCOUNTS_KEY);
            const newAccountRef = accountsRef.push();
            
            newAccountRef.set(account)
                .then(() => {
                    console.log('Account saved to Firebase successfully');
                    resolve(account);
                })
                .catch((error) => {
                    console.error('Error saving account to Firebase:', error);
                    // Fallback to localStorage on error
                    resolve(saveAccountLocal(account));
                });
        });
    }

    function updateAccountPassword(email, newPassword) {
        return new Promise((resolve) => {
            if (!window.firebaseDatabase) {
                var accounts = getAccountsLocal();
                var idx = accounts.findIndex(function(acc){ return acc.email === email; });
                if (idx !== -1) {
                    accounts[idx].password = newPassword;
                    try { localStorage.setItem('zr_accounts', JSON.stringify(accounts)); } catch (e) {}
                    resolve(true);
                } else {
                    resolve(false);
                }
                return;
            }

            const accountsRef = window.firebaseDatabase.ref(ACCOUNTS_KEY);
            accountsRef.orderByChild('email').equalTo(email).once('value')
                .then(function(snapshot){
                    if (!snapshot.exists()) { resolve(false); return; }
                    var updates = {};
                    snapshot.forEach(function(child){ updates[child.key + '/password'] = newPassword; });
                    return accountsRef.update(updates).then(function(){ resolve(true); });
                })
                .catch(function(){ resolve(false); });
        });
    }

    function findAccountByEmail(email) {
        return new Promise((resolve, reject) => {
            if (!window.firebaseDatabase) {
                // Fallback to localStorage
                const accounts = getAccountsLocal();
                const account = accounts.find(acc => acc.email === email);
                resolve(account);
                return;
            }

            // Use Firebase v8 SDK
            const accountsRef = window.firebaseDatabase.ref(ACCOUNTS_KEY);
            
            accountsRef.orderByChild('email').equalTo(email).once('value')
                .then((snapshot) => {
                    if (snapshot.exists()) {
                        const data = snapshot.val();
                        const account = Object.values(data)[0]; // Get first match
                        resolve(account);
                    } else {
                        resolve(null);
                    }
                })
                .catch((error) => {
                    console.error('Error finding account:', error);
                    // Fallback to localStorage on error
                    const accounts = getAccountsLocal();
                    const account = accounts.find(acc => acc.email === email);
                    resolve(account);
                });
        });
    }

    function checkEmailExists(email) {
        return new Promise((resolve, reject) => {
            findAccountByEmail(email)
                .then((account) => {
                    resolve(!!account);
                })
                .catch((error) => {
                    console.error('Error checking email:', error);
                    resolve(false);
                });
        });
    }

    return {
        getAccounts: getAccounts,
        saveAccount: saveAccount,
        findAccountByEmail: findAccountByEmail,
        checkEmailExists: checkEmailExists,
        updateAccountPassword: updateAccountPassword
    };
})();
