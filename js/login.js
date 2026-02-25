/**
 * LOGIN - VERSÃO SIMPLIFICADA QUE FUNCIONA
 */

document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ Login carregado');
    
    const loginForm = document.getElementById('loginForm');
    
    // Verificar se já está logado
    const currentUser = localStorage.getItem('devBaseUser');
    if (currentUser) {
        console.log('Usuário já logado, redirecionando...');
        setTimeout(() => {
            window.location.href = 'cursos.html';
        }, 500);
    }
    
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;
            
            // Validar
            if (!email || !password) {
                showError('Preencha todos os campos');
                return;
            }
            
            // Tentar login
            tryLogin(email, password);
        });
    }
    
    // Botão de visualizar senha
    const toggleBtn = document.getElementById('togglePassword');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', function() {
            const passInput = document.getElementById('password');
            const type = passInput.type === 'password' ? 'text' : 'password';
            passInput.type = type;
            this.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
        });
    }
});

function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    if (errorDiv) {
        errorDiv.style.display = 'block';
        errorDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
    } else {
        alert(message);
    }
}

function tryLogin(email, password) {
    console.log('Tentando login com:', email);
    
    // Pegar botão para mostrar carregamento
    const btn = document.querySelector('.btn-auth');
    const originalText = btn.textContent;
    btn.textContent = 'Verificando...';
    btn.disabled = true;
    
    setTimeout(() => {
        try {
            // Buscar usuários
            const usersStr = localStorage.getItem('devBaseUsers');
            if (!usersStr) {
                showError('Nenhum usuário cadastrado. <a href="cadastro.html">Cadastre-se primeiro</a>.');
                btn.textContent = originalText;
                btn.disabled = false;
                return;
            }
            
            const users = JSON.parse(usersStr);
            console.log('Usuários encontrados:', users.length);
            
            // Encontrar usuário
            const user = users.find(u => 
                u.email.toLowerCase() === email.toLowerCase() && 
                u.password === password
            );
            
            if (user) {
                // Login bem-sucedido
                console.log('✅ Login bem-sucedido:', user.name);
                
                // Salvar sessão (apenas dados importantes)
                const sessionData = {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    loggedAt: new Date().toISOString()
                };
                
                localStorage.setItem('devBaseUser', JSON.stringify(sessionData));
                
                // Mostrar sucesso
                const errorDiv = document.getElementById('errorMessage');
                if (errorDiv) {
                    errorDiv.style.display = 'block';
                    errorDiv.style.backgroundColor = '#d4edda';
                    errorDiv.style.color = '#155724';
                    errorDiv.style.borderLeftColor = '#c3e6cb';
                    errorDiv.innerHTML = '<i class="fas fa-check-circle"></i> Login realizado! Redirecionando...';
                }
                
                // Redirecionar
                setTimeout(() => {
                    window.location.href = 'cursos.html';
                }, 1500);
                
            } else {
                showError('E-mail ou senha incorretos');
                btn.textContent = originalText;
                btn.disabled = false;
            }
            
        } catch (error) {
            console.error('Erro no login:', error);
            showError('Erro: ' + error.message);
            btn.textContent = originalText;
            btn.disabled = false;
        }
    }, 1000);
}

// Debug helper
console.log('=== LOGIN DEBUG ===');
console.log('devBaseUsers:', localStorage.getItem('devBaseUsers'));
console.log('devBaseUser:', localStorage.getItem('devBaseUser'));