/**
 * CÓDIGO PRINCIPAL DA PLATAFORMA CODEDEX
 * Este arquivo controla a interatividade da página inicial
 * 
 * FUTURA INTEGRAÇÃO: 
 * - Conexão com API para verificar status de login
 * - Carregamento dinâmico de cursos do banco de dados
 * - Sistema de notificações em tempo real
 */

document.addEventListener('DOMContentLoaded', function() {
    console.log('devBase Platform inicializada com sucesso!');
    
    // Elementos do DOM
    const mobileMenuBtn = document.querySelector('.mobile-menu');
    const navMenu = document.querySelector('.nav-menu');
    
    // Verificar se usuário está logado
    checkLoginStatus();
    
    // Configurar menu mobile
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function() {
            navMenu.style.display = navMenu.style.display === 'flex' ? 'none' : 'flex';
            if (navMenu.style.display === 'flex') {
                navMenu.style.flexDirection = 'column';
                navMenu.style.position = 'absolute';
                navMenu.style.top = '100%';
                navMenu.style.left = '0';
                navMenu.style.width = '100%';
                navMenu.style.backgroundColor = 'white';
                navMenu.style.padding = '20px';
                navMenu.style.boxShadow = '0 10px 20px rgba(0,0,0,0.1)';
                
                // Reposicionar itens do menu
                const menuItems = navMenu.querySelectorAll('li');
                menuItems.forEach(item => {
                    item.style.margin = '10px 0';
                    item.style.width = '100%';
                    item.style.textAlign = 'center';
                });
                
                const authButtons = document.querySelector('.auth-buttons');
                if (authButtons) {
                    authButtons.style.flexDirection = 'column';
                    authButtons.style.gap = '10px';
                    authButtons.style.marginTop = '15px';
                }
            }
        });
    }
    
    // Adicionar animação aos cards de curso
    const courseCards = document.querySelectorAll('.course-card');
    courseCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
    
    // Simular contagem dos stats
    animateStats();
    
    // Configurar smooth scrolling para links âncora
    setupSmoothScrolling();
});

/**
 * Verifica se o usuário está logado consultando o localStorage
 * FUTURA INTEGRAÇÃO: Verificar token de autenticação via API
 */
function checkLoginStatus() {
    const user = localStorage.getItem('devBaseUser');
    const authButtons = document.querySelector('.auth-buttons');
    
    if (user && authButtons) {
        try {
            const userData = JSON.parse(user);
            // Substituir botões de login/cadastro por perfil do usuário
            authButtons.innerHTML = `
                <a href="cursos.html" class="btn-login">Meus Cursos</a>
                <a href="#" id="logoutBtn" class="btn-primary">Sair</a>
            `;
            
            // Adicionar evento de logout
            document.getElementById('logoutBtn').addEventListener('click', function(e) {
                e.preventDefault();
                localStorage.removeItem('devBaseUser');
                window.location.href = 'index.html';
            });
        } catch (error) {
            console.error('Erro ao processar dados do usuário:', error);
            localStorage.removeItem('devBaseUser');
        }
    }
}

/**
 * Anima os números das estatísticas
 */
function animateStats() {
    const stats = document.querySelectorAll('.stat-number');
    
    stats.forEach(stat => {
        const target = parseInt(stat.textContent);
        const suffix = stat.textContent.replace(target, '');
        let current = 0;
        const increment = target / 50;
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            stat.textContent = Math.floor(current) + suffix;
        }, 30);
    });
}

/**
 * Configura smooth scrolling para links âncora
 */
function setupSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
                
                // Fechar menu mobile se aberto
                const navMenu = document.querySelector('.nav-menu');
                if (window.innerWidth <= 768 && navMenu.style.display === 'flex') {
                    navMenu.style.display = 'none';
                }
            }
        });
    });
}

/**
 * Exibe notificação temporária (simulação)
 * FUTURA INTEGRAÇÃO: Sistema de notificações em tempo real via WebSocket
 */
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button class="notification-close">&times;</button>
    `;
    
    // Estilos da notificação
    notification.style.position = 'fixed';
    notification.style.top = '20px';
    notification.style.right = '20px';
    notification.style.padding = '15px 20px';
    notification.style.borderRadius = 'var(--border-radius)';
    notification.style.backgroundColor = type === 'success' ? 'var(--success-color)' : 
                                      type === 'error' ? 'var(--error-color)' : 
                                      type === 'warning' ? 'var(--warning-color)' : 'var(--primary-color)';
    notification.style.color = 'white';
    notification.style.boxShadow = 'var(--box-shadow)';
    notification.style.zIndex = '10000';
    notification.style.display = 'flex';
    notification.style.alignItems = 'center';
    notification.style.justifyContent = 'space-between';
    notification.style.minWidth = '300px';
    notification.style.maxWidth = '400px';
    
    // Botão de fechar
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.style.background = 'none';
    closeBtn.style.border = 'none';
    closeBtn.style.color = 'white';
    closeBtn.style.fontSize = '1.5rem';
    closeBtn.style.cursor = 'pointer';
    closeBtn.style.marginLeft = '15px';
    
    closeBtn.addEventListener('click', function() {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    });
    
    document.body.appendChild(notification);
    
    // Auto-remover após 5 segundos
    setTimeout(() => {
        if (notification.parentNode) {
            closeBtn.click();
        }
    }, 5000);
}

// Exemplo de uso da notificação (para demonstração)
// showNotification('Bem-vindo à plataforma CodeDex!', 'success');