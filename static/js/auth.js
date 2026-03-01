document.addEventListener('DOMContentLoaded', () => {
    const loginFormContainer = document.getElementById('loginFormContainer');
    const registerFormContainer = document.getElementById('registerFormContainer');
    const showRegister = document.getElementById('showRegister');
    const showLogin = document.getElementById('showLogin');
    
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const authMessage = document.getElementById('authMessage');

    // Toggle Forms
    showRegister.addEventListener('click', (e) => {
        e.preventDefault();
        loginFormContainer.classList.add('hidden');
        registerFormContainer.classList.remove('hidden');
        authMessage.classList.add('hidden');
    });

    showLogin.addEventListener('click', (e) => {
        e.preventDefault();
        registerFormContainer.classList.add('hidden');
        loginFormContainer.classList.remove('hidden');
        authMessage.classList.add('hidden');
    });

    // Handle Login
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        const btnText = document.getElementById('loginText');
        const spinner = document.getElementById('loginSpinner');
        
        btnText.textContent = "Authenticating...";
        spinner.classList.remove('hidden');
        authMessage.classList.add('hidden');

        try {
            const formData = new URLSearchParams();
            formData.append('username', email);
            formData.append('password', password);

            const response = await axios.post('/auth/login', formData, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });

            localStorage.setItem('token', response.data.access_token);
            window.location.href = '/dashboard.html';
            
        } catch (error) {
            authMessage.textContent = error.response?.data?.detail || "Login failed.";
            authMessage.className = "mt-4 text-center text-sm text-red-500 font-semibold";
            authMessage.classList.remove('hidden');
        } finally {
            btnText.textContent = "Sign In";
            spinner.classList.add('hidden');
        }
    });

    // Handle Registration
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('regName').value;
        const email = document.getElementById('regEmail').value;
        const password = document.getElementById('regPassword').value;
        
        const btnText = document.getElementById('regText');
        const spinner = document.getElementById('regSpinner');
        
        btnText.textContent = "Creating Account...";
        spinner.classList.remove('hidden');
        authMessage.classList.add('hidden');

        try {
            await axios.post('/auth/register', {
                name, email, password
            });

            authMessage.textContent = "Registration successful! Please sign in.";
            authMessage.className = "mt-4 text-center text-sm text-green-500 font-semibold";
            authMessage.classList.remove('hidden');
            
            setTimeout(() => {
                showLogin.click();
            }, 1500);
            
        } catch (error) {
            authMessage.textContent = error.response?.data?.detail || "Registration failed.";
            authMessage.className = "mt-4 text-center text-sm text-red-500 font-semibold";
            authMessage.classList.remove('hidden');
        } finally {
            btnText.textContent = "Register";
            spinner.classList.add('hidden');
        }
    });
});
