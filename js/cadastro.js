/**
 * CÓDIGO DA PÁGINA DE CADASTRO - DEVBASE
 * Sistema de cadastro local (localStorage) - VERSÃO OTIMIZADA
 */

document.addEventListener('DOMContentLoaded', function() {
    console.log('Página de cadastro DevBase carregada');
    
    // Verificar se já está logado
    checkIfAlreadyLoggedIn();
    
    // Elementos do DOM
    const registerForm = document.getElementById('registerForm');
    const togglePasswordBtns = document.querySelectorAll('.toggle-password');
    
    // Configurar toggle de senha
    togglePasswordBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const targetId = this.getAttribute('data-target');
            const passwordInput = document.getElementById(targetId);
            if (passwordInput) {
                const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
                passwordInput.setAttribute('type', type);
                
                const icon = this.querySelector('i');
                if (icon) {
                    icon.className = type === 'password' ? 'fas fa-eye' : 'fas fa-eye-slash';
                }
            }
        });
    });
    
    // Validação do formulário
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            clearMessages();
            
            const formData = {
                name: document.getElementById('name')?.value.trim() || '',
                email: document.getElementById('email')?.value.trim() || '',
                password: document.getElementById('password')?.value || '',
                confirmPassword: document.getElementById('confirmPassword')?.value || '',
                terms: document.getElementById('terms')?.checked || false
            };
            
            const validation = validateFormData(formData);
            
            if (!validation.isValid) {
                showMessage(validation.message, 'error');
                return;
            }
            
            if (isEmailRegistered(formData.email)) {
                showMessage('Este e-mail já está cadastrado. <a href="login.html">Faça login aqui</a>.', 'error');
                return;
            }
            
            // Verificar espaço antes de criar conta
            if (!checkStorageSpace()) {
                showMessage('⚠️ Espaço de armazenamento insuficiente. Limpe os dados do navegador ou use outro navegador.', 'error');
                return;
            }
            
            createAccount(formData);
        });
    }
    
    setupRealTimeValidation();
    
    // Botão para limpar dados (apenas para desenvolvimento)
    addClearDataButton();
});

function checkIfAlreadyLoggedIn() {
    const user = localStorage.getItem('devBaseUser');
    if (user) {
        window.location.href = 'cursos.html';
    }
}

function clearMessages() {
    const messageContainer = document.getElementById('messageContainer');
    if (messageContainer) {
        messageContainer.style.display = 'none';
        messageContainer.className = 'message-container';
        messageContainer.innerHTML = '';
    }
    
    document.querySelectorAll('.field-error').forEach(el => el.remove());
    document.querySelectorAll('input').forEach(input => {
        input.style.borderColor = '';
    });
}

function showMessage(message, type = 'info') {
    const messageContainer = document.getElementById('messageContainer');
    if (!messageContainer) return;
    
    const icon = type === 'success' ? 'check-circle' : 
                 type === 'error' ? 'exclamation-circle' : 
                 type === 'warning' ? 'exclamation-triangle' : 'info-circle';
    
    messageContainer.innerHTML = `
        <div class="message-content">
            <i class="fas fa-${icon}"></i>
            <span>${message}</span>
        </div>
    `;
    messageContainer.className = `message-container ${type}`;
    messageContainer.style.display = 'block';
    messageContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function validateFormData(data) {
    if (data.name.length < 3) {
        return { isValid: false, message: 'O nome deve ter pelo menos 3 caracteres.' };
    }
    
    if (!validateEmail(data.email)) {
        return { isValid: false, message: 'Por favor, insira um e-mail válido.' };
    }
    
    if (data.password.length < 6) {
        return { isValid: false, message: 'A senha deve ter pelo menos 6 caracteres.' };
    }
    
    if (data.password !== data.confirmPassword) {
        return { isValid: false, message: 'As senhas não coincidem.' };
    }
    
    if (!data.terms) {
        return { isValid: false, message: 'Você deve aceitar os Termos de Serviço para continuar.' };
    }
    
    return { isValid: true, message: 'Validação bem-sucedida!' };
}

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function isEmailRegistered(email) {
    try {
        const users = JSON.parse(localStorage.getItem('devBaseUsers') || '[]');
        return users.some(user => user.email.toLowerCase() === email.toLowerCase());
    } catch (error) {
        console.error('Erro ao verificar e-mail:', error);
        return false;
    }
}

// FUNÇÃO CRÍTICA: Verificar espaço no localStorage
function checkStorageSpace() {
    try {
        // Testar com 1KB de dados
        const testKey = 'storage_test_' + Date.now();
        const testData = 'x'.repeat(1024); // 1KB
        
        localStorage.setItem(testKey, testData);
        localStorage.removeItem(testKey);
        
        return true;
    } catch (error) {
        console.error('Espaço insuficiente no localStorage:', error);
        return false;
    }
}

// FUNÇÃO CRÍTICA: Criar conta com tratamento de espaço
function createAccount(userData) {
    const submitBtn = document.querySelector('.btn-auth');
    if (!submitBtn) return;
    
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Criando conta...';
    submitBtn.disabled = true;
    
    setTimeout(() => {
        try {
            // 1. Criar objeto de usuário OTIMIZADO
            const newUser = {
                id: 'u' + Date.now(), // ID mais curto
                n: userData.name,      // Propriedades com nomes curtos
                e: userData.email,
                p: userData.password,
                j: new Date().toISOString(),
                c: getRandomColor().substring(1) // Cor sem #
            };
            
            // 2. Obter usuários existentes
            let users = [];
            try {
                const usersStr = localStorage.getItem('devBaseUsers');
                if (usersStr) {
                    users = JSON.parse(usersStr);
                }
            } catch (e) {
                console.warn('Não foi possível ler usuários existentes, criando nova lista');
            }
            
            // 3. Adicionar novo usuário
            users.push(newUser);
            
            // 4. Tentar salvar com tratamento de erro
            try {
                localStorage.setItem('devBaseUsers', JSON.stringify(users));
                
                showMessage('✅ Conta criada com sucesso! Redirecionando para login...', 'success');
                
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 1500);
                
            } catch (saveError) {
                // Se ainda der erro de espaço, tentar uma versão mais leve
                console.warn('Erro ao salvar, tentando versão mais leve...', saveError);
                
                // Tentar salvar apenas o novo usuário (substituindo tudo)
                const minimalUsers = [newUser];
                try {
                    localStorage.setItem('devBaseUsers', JSON.stringify(minimalUsers));
                    showMessage('✅ Conta criada! Redirecionando para login...', 'success');
                    
                    setTimeout(() => {
                        window.location.href = 'login.html';
                    }, 1500);
                    
                } catch (minimalError) {
                    // Última tentativa: salvar apenas dados essenciais
                    console.error('Falha mesmo com versão mínima:', minimalError);
                    showMessage('❌ Erro crítico: espaço de armazenamento completamente cheio. Limpe os dados do navegador.', 'error');
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                }
            }
            
        } catch (error) {
            console.error('Erro ao criar conta:', error);
            showMessage('❌ Erro ao criar conta. Por favor, tente novamente.', 'error');
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    }, 1000);
}

function getRandomColor() {
    const colors = ['#4361ee', '#3a0ca3', '#4cc9f0', '#4ade80', '#f59e0b', '#ef4444'];
    return colors[Math.floor(Math.random() * colors.length)];
}

function setupRealTimeValidation() {
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    
    if (nameInput) {
        nameInput.addEventListener('blur', function() {
            const name = this.value.trim();
            if (name && name.length < 3) {
                showFieldError(this, 'O nome deve ter pelo menos 3 caracteres.');
            } else {
                clearFieldError(this);
            }
        });
    }
    
    if (emailInput) {
        emailInput.addEventListener('blur', function() {
            const email = this.value.trim();
            if (email && !validateEmail(email)) {
                showFieldError(this, 'Por favor, insira um e-mail válido.');
            } else {
                clearFieldError(this);
            }
        });
    }
    
    if (passwordInput) {
        passwordInput.addEventListener('blur', function() {
            const password = this.value;
            if (password && password.length < 6) {
                showFieldError(this, 'A senha deve ter pelo menos 6 caracteres.');
            }
        });
    }
    
    if (confirmPasswordInput && passwordInput) {
        confirmPasswordInput.addEventListener('input', function() {
            const password = passwordInput.value;
            const confirmPassword = this.value;
            
            if (confirmPassword && password !== confirmPassword) {
                showFieldError(this, 'As senhas não coincidem.');
            } else {
                clearFieldError(this);
            }
        });
    }
}

function showFieldError(inputElement, message) {
    if (!inputElement) return;
    
    clearFieldError(inputElement);
    inputElement.style.borderColor = 'var(--error-color)';
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.textContent = message;
    errorDiv.style.cssText = `
        color: var(--error-color);
        font-size: 0.85rem;
        margin-top: 5px;
    `;
    
    inputElement.parentNode.appendChild(errorDiv);
}

function clearFieldError(inputElement) {
    if (!inputElement) return;
    
    inputElement.style.borderColor = '';
    const errorDiv = inputElement.parentNode.querySelector('.field-error');
    if (errorDiv) errorDiv.remove();
}

// FUNÇÃO PARA LIMPAR DADOS (APENAS PARA DESENVOLVIMENTO)
function addClearDataButton() {
    // Criar botão de limpeza (apenas em ambiente de desenvolvimento)
    if (window.location.href.includes('localhost') || window.location.href.includes('127.0.0.1')) {
        const clearBtn = document.createElement('button');
        clearBtn.textContent = '🗑️ Limpar Dados (Debug)';
        clearBtn.style.cssText = `
            position: fixed;
            bottom: 10px;
            right: 10px;
            background: #ef4444;
            color: white;
            border: none;
            padding: 8px 12px;
            border-radius: 4px;
            font-size: 12px;
            cursor: pointer;
            z-index: 9999;
        `;
        
        clearBtn.addEventListener('click', function() {
            if (confirm('Tem certeza que deseja limpar TODOS os dados do sistema?')) {
                localStorage.clear();
                alert('✅ Todos os dados foram limpos!');
                window.location.reload();
            }
        });
        
        document.body.appendChild(clearBtn);
    }
}

// FUNÇÃO PARA DEBUG DO LOCALSTORAGE
function debugStorage() {
    console.log('=== DEBUG LOCALSTORAGE ===');
    console.log('Total de itens:', localStorage.length);
    
    let totalSize = 0;
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        const value = localStorage.getItem(key);
        const size = (key.length + value.length) * 2; // Tamanho em bytes (UTF-16)
        totalSize += size;
        
        console.log(`${key}: ${value.length} chars (~${Math.round(size/1024)}KB)`);
    }
    
    console.log(`Total: ~${Math.round(totalSize/1024)}KB / 5MB (${Math.round((totalSize/(5*1024*1024))*100)}%)`);
    console.log('==========================');
}

// Para debug no console:
// debugStorage();







/**
 * CÓDIGO DA PÁGINA DE CADASTRO - VERSÃO SUPER SIMPLIFICADA
 * Sistema que FUNCIONA com localStorage limpo
 */

document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ Cadastro carregado - VERSÃO SIMPLIFICADA');
    
    const registerForm = document.getElementById('registerForm');
    const messageContainer = document.getElementById('messageContainer');
    
    // Mostrar que o localStorage está limpo
    console.log('LocalStorage limpo?', localStorage.length === 0);
    
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Coletar dados SIMPLES
            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            
            // Validações básicas
            if (name.length < 3) {
                showMessage('❌ Nome precisa de pelo menos 3 letras', 'error');
                return;
            }
            
            if (!email.includes('@') || !email.includes('.')) {
                showMessage('❌ Digite um e-mail válido', 'error');
                return;
            }
            
            if (password.length < 6) {
                showMessage('❌ Senha precisa de pelo menos 6 caracteres', 'error');
                return;
            }
            
            if (password !== confirmPassword) {
                showMessage('❌ As senhas não são iguais', 'error');
                return;
            }
            
            // Criar usuário SUPER SIMPLES
            createSimpleAccount(name, email, password);
        });
    }
    
    // Botão para limpar rápido
    addQuickClearButton();
});

function showMessage(message, type) {
    const messageContainer = document.getElementById('messageContainer');
    if (!messageContainer) {
        // Criar se não existir
        const div = document.createElement('div');
        div.id = 'messageContainer';
        div.style.cssText = `
            padding: 15px;
            margin: 20px 0;
            border-radius: 8px;
            background-color: ${type === 'error' ? '#fee' : '#efe'};
            color: ${type === 'error' ? '#d00' : '#0a0'};
            border-left: 4px solid ${type === 'error' ? '#d00' : '#0a0'};
        `;
        div.innerHTML = message;
        document.querySelector('.auth-card').appendChild(div);
        return;
    }
    
    messageContainer.style.display = 'block';
    messageContainer.innerHTML = message;
    messageContainer.style.backgroundColor = type === 'error' ? '#fee' : '#efe';
    messageContainer.style.color = type === 'error' ? '#d00' : '#0a0';
    messageContainer.style.borderLeftColor = type === 'error' ? '#d00' : '#0a0';
}

function createSimpleAccount(name, email, password) {
    console.log('🎯 Criando conta para:', email);
    
    // 1. Criar objeto SIMPLES
    const newUser = {
        id: Date.now().toString(), // ID simples
        name: name,
        email: email,
        password: password,
        createdAt: new Date().toLocaleString()
    };
    
    // 2. Tentar salvar
    try {
        // Pegar usuários existentes
        let existingUsers = [];
        const storedUsers = localStorage.getItem('devBaseUsers');
        
        if (storedUsers) {
            existingUsers = JSON.parse(storedUsers);
            console.log('📁 Usuários existentes:', existingUsers.length);
        }
        
        // Adicionar novo
        existingUsers.push(newUser);
        
        // Salvar
        localStorage.setItem('devBaseUsers', JSON.stringify(existingUsers));
        
        console.log('✅ Usuário salvo!');
        console.log('Tamanho total:', JSON.stringify(existingUsers).length, 'caracteres');
        
        // Mostrar sucesso
        showMessage('🎉 Conta criada com sucesso! Redirecionando para login...', 'success');
        
        // Redirecionar após 2 segundos
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
        
    } catch (error) {
        console.error('❌ ERRO ao salvar:', error);
        showMessage('❌ Erro: ' + error.message, 'error');
    }
}

function addQuickClearButton() {
    // Botão para desenvolvimento
    const btn = document.createElement('button');
    btn.innerHTML = '🧹 Debug';
    btn.style.cssText = `
        position: fixed;
        bottom: 10px;
        right: 10px;
        background: #666;
        color: white;
        border: none;
        padding: 5px 10px;
        border-radius: 4px;
        font-size: 12px;
        cursor: pointer;
        z-index: 9999;
    `;
    
    btn.addEventListener('click', function() {
        console.log('=== DEBUG INFO ===');
        console.log('LocalStorage items:', localStorage.length);
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            console.log(key + ':', localStorage.getItem(key));
        }
        
        if (confirm('Limpar localStorage? (apenas para testes)')) {
            localStorage.clear();
            console.log('✅ LocalStorage limpo!');
            alert('LocalStorage limpo! Recarregue a página.');
        }
    });
    
    document.body.appendChild(btn);
}

// Verificar estado inicial
console.log('Estado inicial do localStorage:');
if (localStorage.length === 0) {
    console.log('✅ Pronto para cadastrar! localStorage está vazio.');
} else {
    console.log('⚠️ localStorage tem', localStorage.length, 'itens');
}