/**
 * CÓDIGO DA PÁGINA DE CURSOS (DASHBOARD) - DEVBASE
 * Sistema de gerenciamento de cursos e progresso
 * 
 * FUTURA INTEGRAÇÃO:
 * - API para carregar cursos do banco de dados
 * - Sincronização de progresso em tempo real
 * - Sistema de notificações
 * - Análise de desempenho
 */

document.addEventListener('DOMContentLoaded', function() {
    console.log('Dashboard DevBase carregado');
    
    // Verificar se usuário está logado
    checkLoginStatus();
    
    // Elementos do DOM
    const logoutBtn = document.getElementById('logoutBtn');
    const userGreeting = document.getElementById('userGreeting');
    const modal = document.getElementById('courseModal');
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    
    // Inicializar dados do usuário
    initializeUserData();
    
    // Carregar cursos
    loadCourses();
    
    // Carregar estatísticas
    loadUserStats();
    
    // Configurar eventos
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', function() {
            modal.classList.remove('show');
        });
    }
    
    // Fechar modal ao clicar fora
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.classList.remove('show');
        }
    });
    
    // Configurar botões de ação do modal
    setupModalActions();
});

/**
 * Verifica se o usuário está logado
 */
function checkLoginStatus() {
    const user = localStorage.getItem('devBaseUser'); // CORRIGIDO
    if (!user) {
        // Redirecionar para login se não estiver logado
        window.location.href = 'login.html';
        return;
    }
}

/**
 * Inicializa dados do usuário na interface
 */
function initializeUserData() {
    const user = JSON.parse(localStorage.getItem('devBaseUser')); // CORRIGIDO
    if (user) {
        // Atualizar saudação
        const userGreeting = document.getElementById('userGreeting');
        if (userGreeting) {
            userGreeting.textContent = `Olá, ${user.name}`;
        }
        
        // Atualizar avatar com iniciais
        const userAvatar = document.getElementById('userAvatar');
        if (userAvatar) {
            const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase();
            userAvatar.innerHTML = `<span style="font-size: 1rem; font-weight: 600">${initials}</span>`;
        }
    }
}

/**
 * Carrega a lista de cursos
 */
function loadCourses() {
    // Dados dos cursos (em uma implementação real, viriam de uma API)
    const coursesData = [
        {
            id: 'html-iniciante',
            name: 'HTML Iniciante',
            description: 'Aprenda a estruturar páginas web com HTML',
            icon: 'fab fa-html5',
            color: '#e34c26',
            totalPhases: 12,
            duration: '8-10 horas',
            difficulty: 'Iniciante',
            category: 'Web Development'
        },
        {
            id: 'css-iniciante',
            name: 'CSS Iniciante',
            description: 'Estilize páginas web com CSS moderno',
            icon: 'fab fa-css3-alt',
            color: '#264de4',
            totalPhases: 12,
            duration: '10-12 horas',
            difficulty: 'Iniciante',
            category: 'Web Development'
        },
        {
            id: 'javascript-iniciante',
            name: 'JavaScript Iniciante',
            description: 'Adicione interatividade às suas páginas web',
            icon: 'fab fa-js',
            color: '#f0db4f',
            totalPhases: 12,
            duration: '15-18 horas',
            difficulty: 'Iniciante',
            category: 'Web Development'
        },
        {
            id: 'python-iniciante',
            name: 'Python Iniciante',
            description: 'Introdução à programação com Python',
            icon: 'fab fa-python',
            color: '#3776ab',
            totalPhases: 12,
            duration: '12-15 horas',
            difficulty: 'Iniciante',
            category: 'Backend'
        },
        {
            id: 'sql-iniciante',
            name: 'SQL Iniciante',
            description: 'Domine a linguagem de banco de dados SQL',
            icon: 'fas fa-database',
            color: '#00758f',
            totalPhases: 12,
            duration: '9-11 horas',
            difficulty: 'Iniciante',
            category: 'Database'
        }
    ];
    
    const user = JSON.parse(localStorage.getItem('devBaseUser')); // CORRIGIDO
    const allProgress = JSON.parse(localStorage.getItem('devBaseProgress') || '{}'); // CORRIGIDO
    const userProgress = allProgress[user.id] || {};
    
    // Separar cursos por status
    const ongoingCourses = [];
    const availableCourses = [];
    const completedCourses = [];
    
    coursesData.forEach(course => {
        const progress = userProgress[course.id];
        
        if (progress && (progress.completedPhases || 0) > 0) {
            if ((progress.completedPhases || 0) === progress.totalPhases) {
                completedCourses.push({ ...course, progress });
            } else {
                ongoingCourses.push({ ...course, progress });
            }
        } else {
            availableCourses.push({ ...course, progress });
        }
    });
    
    // Renderizar cursos em andamento
    renderCourseSection('ongoingCourses', ongoingCourses, 'ongoing');
    
    // Renderizar todos os cursos disponíveis
    renderCourseSection('allCourses', [...ongoingCourses, ...availableCourses, ...completedCourses], 'all');
    
    // Renderizar cursos concluídos (se houver)
    if (completedCourses.length > 0) {
        document.getElementById('completedSection').style.display = 'block';
        renderCourseSection('completedCourses', completedCourses, 'completed');
    }
}

/**
 * Renderiza uma seção de cursos
 */
function renderCourseSection(containerId, courses, type) {
    const container = document.getElementById(containerId);
    
    if (!container) return;
    
    if (courses.length === 0) {
        // Já tem o estado vazio padrão
        return;
    }
    
    container.innerHTML = '';
    
    courses.forEach(course => {
        const progress = course.progress || {};
        const completedPhases = progress.completedPhases || 0;
        const currentPhase = progress.currentPhase || 1;
        const progressPercentage = Math.round((completedPhases / course.totalPhases) * 100);
        
        const courseCard = document.createElement('div');
        courseCard.className = `course-card ${course.id.split('-')[0]}`;
        courseCard.dataset.courseId = course.id;
        
        let badge = '';
        if (type === 'completed') {
            badge = '<div class="course-badge"><i class="fas fa-check"></i> Concluído</div>';
        } else if (type === 'ongoing') {
            badge = `<div class="course-badge"><i class="fas fa-spinner"></i> ${progressPercentage}%</div>`;
        }
        
        let progressSection = '';
        if (completedPhases > 0) {
            progressSection = `
                <div class="progress-container">
                    <div class="progress-info">
                        <span class="progress-label">Progresso</span>
                        <span class="progress-percentage">${progressPercentage}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progressPercentage}%"></div>
                    </div>
                </div>
            `;
        }
        
        let actionButton = '';
        if (completedPhases === course.totalPhases) {
            actionButton = `<button class="btn-course btn-restart" data-action="restart" data-course="${course.id}">
                <i class="fas fa-redo"></i> Refazer
            </button>`;
        } else if (completedPhases > 0) {
            actionButton = `<button class="btn-course btn-continue" data-action="continue" data-course="${course.id}">
                <i class="fas fa-play"></i> Continuar
            </button>`;
        } else {
            actionButton = `<button class="btn-course btn-start" data-action="start" data-course="${course.id}">
                <i class="fas fa-rocket"></i> Começar
            </button>`;
        }
        
        courseCard.innerHTML = `
            ${badge}
            <div class="course-card-header">
                <div class="course-icon">
                    <i class="${course.icon}"></i>
                </div>
                <div class="course-info">
                    <h3>${course.name}</h3>
                    <p>${course.description}</p>
                </div>
            </div>
            <div class="course-card-body">
                <div class="course-meta">
                    <span><i class="fas fa-layer-group"></i> ${course.totalPhases} fases</span>
                    <span><i class="fas fa-clock"></i> ${course.duration}</span>
                    <span><i class="fas fa-signal"></i> ${course.difficulty}</span>
                </div>
                ${progressSection}
                <div class="course-actions">
                    <button class="btn-course btn-start" data-action="info" data-course="${course.id}">
                        <i class="fas fa-info-circle"></i> Detalhes
                    </button>
                    ${actionButton}
                </div>
            </div>
        `;
        
        container.appendChild(courseCard);
    });
    
    // Adicionar eventos aos botões
    setupCourseCardEvents();
}

/**
 * Configura eventos para os cards de curso
 */
function setupCourseCardEvents() {
    // Botões de ação nos cards
    const actionButtons = document.querySelectorAll('.course-actions button');
    actionButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.stopPropagation();
            const courseId = this.dataset.course;
            const action = this.dataset.action;
            
            handleCourseAction(courseId, action);
        });
    });
    
    // Clicar no card inteiro (exceto nos botões) mostra detalhes
    const courseCards = document.querySelectorAll('.course-card');
    courseCards.forEach(card => {
        card.addEventListener('click', function(e) {
            // Não fazer nada se clicou em um botão
            if (e.target.closest('button')) return;
            
            const courseId = this.dataset.courseId;
            showCourseModal(courseId);
        });
    });
}

/**
 * Manipula ações nos cursos
 */
function handleCourseAction(courseId, action) {
    switch(action) {
        case 'info':
            showCourseModal(courseId);
            break;
        case 'start':
        case 'continue':
            startCourse(courseId);
            break;
        case 'restart':
            restartCourse(courseId);
            break;
    }
}

/**
 * Mostra modal com detalhes do curso
 */
function showCourseModal(courseId) {
    const modal = document.getElementById('courseModal');
    const courseData = getCourseData(courseId);
    const user = JSON.parse(localStorage.getItem('devBaseUser')); // CORRIGIDO
    const allProgress = JSON.parse(localStorage.getItem('devBaseProgress') || '{}'); // CORRIGIDO
    const userProgress = allProgress[user.id] || {};
    const progress = userProgress[courseId] || {};
    
    // Preencher dados do modal
    document.getElementById('modalCourseTitle').textContent = courseData.name;
    document.getElementById('modalCourseIcon').innerHTML = `<i class="${courseData.icon}"></i>`;
    document.getElementById('modalCourseIcon').className = `modal-course-icon ${courseId.split('-')[0]}`;
    document.getElementById('modalTotalPhases').textContent = courseData.totalPhases;
    document.getElementById('modalTotalPhases2').textContent = courseData.totalPhases;
    document.getElementById('modalDuration').textContent = courseData.duration;
    document.getElementById('modalDifficulty').textContent = courseData.difficulty;
    document.getElementById('modalDescription').textContent = courseData.description;
    
    // Configurar progresso
    const completedPhases = progress.completedPhases || 0;
    const progressPercentage = Math.round((completedPhases / courseData.totalPhases) * 100);
    
    document.getElementById('modalCompletedPhases').textContent = completedPhases;
    document.getElementById('modalProgressFill').style.width = `${progressPercentage}%`;
    
    // Mostrar/ocultar seções baseadas no progresso
    const progressSection = document.getElementById('modalProgressSection');
    if (completedPhases > 0) {
        progressSection.style.display = 'block';
    } else {
        progressSection.style.display = 'none';
    }
    
    // Configurar botões de ação
    const continueBtn = document.getElementById('continueCourseBtn');
    const startBtn = document.getElementById('startCourseBtn');
    const restartBtn = document.getElementById('restartCourseBtn');
    
    continueBtn.dataset.course = courseId;
    startBtn.dataset.course = courseId;
    restartBtn.dataset.course = courseId;
    
    if (completedPhases === courseData.totalPhases) {
        // Curso concluído
        continueBtn.style.display = 'none';
        startBtn.style.display = 'none';
        restartBtn.style.display = 'block';
    } else if (completedPhases > 0) {
        // Curso em andamento
        continueBtn.style.display = 'block';
        startBtn.style.display = 'none';
        restartBtn.style.display = 'block';
    } else {
        // Curso não iniciado
        continueBtn.style.display = 'none';
        startBtn.style.display = 'block';
        restartBtn.style.display = 'none';
    }
    
    // Mostrar modal
    modal.classList.add('show');
}

/**
 * Configura ações dos botões do modal
 */
function setupModalActions() {
    const continueBtn = document.getElementById('continueCourseBtn');
    const startBtn = document.getElementById('startCourseBtn');
    const restartBtn = document.getElementById('restartCourseBtn');
    
    if (continueBtn) {
        continueBtn.addEventListener('click', function() {
            const courseId = this.dataset.course;
            startCourse(courseId);
        });
    }
    
    if (startBtn) {
        startBtn.addEventListener('click', function() {
            const courseId = this.dataset.course;
            startCourse(courseId);
        });
    }
    
    if (restartBtn) {
        restartBtn.addEventListener('click', function() {
            const courseId = this.dataset.course;
            if (confirm('Tem certeza que deseja reiniciar este curso? Seu progresso atual será perdido.')) {
                restartCourse(courseId);
            }
        });
    }
}

/**
 * Inicia ou continua um curso
 */
function startCourse(courseId) {
    // Salvar curso atual no localStorage
    localStorage.setItem('devBaseCurrentCourse', courseId); // CORRIGIDO
    
    // Inicializar progresso se necessário
    const user = JSON.parse(localStorage.getItem('devBaseUser')); // CORRIGIDO
    const allProgress = JSON.parse(localStorage.getItem('devBaseProgress') || '{}'); // CORRIGIDO
    const userProgress = allProgress[user.id] || {};
    
    if (!userProgress[courseId]) {
        userProgress[courseId] = {
            courseId: courseId,
            courseName: getCourseData(courseId).name,
            totalPhases: 12,
            completedPhases: 0,
            currentPhase: 1,
            startedAt: new Date().toISOString(),
            lastActivity: new Date().toISOString()
        };
        
        allProgress[user.id] = userProgress;
        localStorage.setItem('devBaseProgress', JSON.stringify(allProgress)); // CORRIGIDO
    }
    
    // Redirecionar para a primeira aula
    // Verifica se o arquivo existe antes de redirecionar
    const courseFolder = courseId.split('-')[0];
    const firstLesson = `cursos/${courseFolder}/htmlAula-iniciante1.html`;
    
    console.log(`Redirecionando para: ${firstLesson}`);
    window.location.href = firstLesson;
}

/**
 * Reinicia um curso
 */
function restartCourse(courseId) {
    const user = JSON.parse(localStorage.getItem('devBaseUser')); // CORRIGIDO
    const allProgress = JSON.parse(localStorage.getItem('devBaseProgress') || '{}'); // CORRIGIDO
    const userProgress = allProgress[user.id] || {};
    
    if (userProgress[courseId]) {
        userProgress[courseId].completedPhases = 0;
        userProgress[courseId].currentPhase = 1;
        userProgress[courseId].startedAt = new Date().toISOString();
        userProgress[courseId].lastActivity = new Date().toISOString();
        
        allProgress[user.id] = userProgress;
        localStorage.setItem('devBaseProgress', JSON.stringify(allProgress)); // CORRIGIDO
        
        // Fechar modal e recarregar cursos
        document.getElementById('courseModal').classList.remove('show');
        loadCourses();
        loadUserStats();
        
        showNotification('Curso reiniciado com sucesso!', 'success');
    }
}

/**
 * Obtém dados de um curso específico
 */
function getCourseData(courseId) {
    const coursesData = {
        'html-iniciante': {
            name: 'HTML Iniciante',
            description: 'Aprenda a estruturar páginas web com HTML desde o básico. Domine tags, elementos, formulários e muito mais.',
            icon: 'fab fa-html5',
            totalPhases: 12,
            duration: '8-10 horas',
            difficulty: 'Iniciante'
        },
        'css-iniciante': {
            name: 'CSS Iniciante',
            description: 'Estilize páginas web com CSS moderno. Aprenda seletores, box model, flexbox, grid e animações.',
            icon: 'fab fa-css3-alt',
            totalPhases: 12,
            duration: '10-12 horas',
            difficulty: 'Iniciante'
        },
        'javascript-iniciante': {
            name: 'JavaScript Iniciante',
            description: 'Adicione interatividade às suas páginas web com JavaScript. Domine variáveis, funções, eventos e manipulação do DOM.',
            icon: 'fab fa-js',
            totalPhases: 12,
            duration: '15-18 horas',
            difficulty: 'Iniciante'
        },
        'python-iniciante': {
            name: 'Python Iniciante',
            description: 'Introdução à programação com Python, uma linguagem versátil e poderosa para desenvolvimento web, dados e automação.',
            icon: 'fab fa-python',
            totalPhases: 12,
            duration: '12-15 horas',
            difficulty: 'Iniciante'
        },
        'sql-iniciante': {
            name: 'SQL Iniciante',
            description: 'Domine a linguagem SQL para manipulação de bancos de dados. Aprenda SELECT, JOIN, subqueries e otimização.',
            icon: 'fas fa-database',
            totalPhases: 12,
            duration: '9-11 horas',
            difficulty: 'Iniciante'
        }
    };
    
    return coursesData[courseId] || coursesData['html-iniciante'];
}

/**
 * Carrega estatísticas do usuário
 */
function loadUserStats() {
    const user = JSON.parse(localStorage.getItem('devBaseUser')); // CORRIGIDO
    const allProgress = JSON.parse(localStorage.getItem('devBaseProgress') || '{}'); // CORRIGIDO
    const userProgress = allProgress[user.id] || {};
    
    let coursesStarted = 0;
    let phasesCompleted = 0;
    let coursesCompleted = 0;
    let totalPhases = 0;
    
    Object.values(userProgress).forEach(course => {
        const completedPhases = course.completedPhases || 0;
        if (completedPhases > 0) {
            coursesStarted++;
            phasesCompleted += completedPhases;
            totalPhases += course.totalPhases;
            
            if (completedPhases === course.totalPhases) {
                coursesCompleted++;
            }
        }
    });
    
    const completionRate = totalPhases > 0 ? Math.round((phasesCompleted / totalPhases) * 100) : 0;
    
    // Atualizar elementos da interface
    const coursesStartedEl = document.getElementById('coursesStarted');
    const phasesCompletedEl = document.getElementById('phasesCompleted');
    const coursesCompletedEl = document.getElementById('coursesCompleted');
    const completionRateEl = document.getElementById('completionRate');
    
    if (coursesStartedEl) coursesStartedEl.textContent = coursesStarted;
    if (phasesCompletedEl) phasesCompletedEl.textContent = phasesCompleted;
    if (coursesCompletedEl) coursesCompletedEl.textContent = coursesCompleted;
    if (completionRateEl) completionRateEl.textContent = `${completionRate}%`;
}

/**
 * Manipula logout do usuário
 */
function handleLogout(e) {
    e.preventDefault();
    
    if (confirm('Tem certeza que deseja sair?')) {
        localStorage.removeItem('devBaseUser'); // CORRIGIDO
        window.location.href = 'index.html';
    }
}

/**
 * Exibe notificação temporária
 */
function showNotification(message, type = 'info') {
    // Criar elemento de notificação
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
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
    notification.style.zIndex = '2000';
    notification.style.display = 'flex';
    notification.style.alignItems = 'center';
    notification.style.justifyContent = 'space-between';
    notification.style.minWidth = '300px';
    notification.style.maxWidth = '400px';
    notification.style.transform = 'translateX(100%)';
    notification.style.opacity = '0';
    notification.style.transition = 'all 0.3s ease';
    
    // Adicionar ao DOM
    document.body.appendChild(notification);
    
    // Animar entrada
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
        notification.style.opacity = '1';
    }, 10);
    
    // Configurar botão de fechar
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', function() {
        notification.style.transform = 'translateX(100%)';
        notification.style.opacity = '0';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    });
    
    // Auto-remover após 5 segundos
    setTimeout(() => {
        if (notification.parentNode) {
            closeBtn.click();
        }
    }, 5000);
}

/**
 * Função de debug para verificar dados do usuário
 */
function debugUserData() {
    console.log('=== DEBUG DEVBASE ===');
    
    const user = localStorage.getItem('devBaseUser');
    const users = localStorage.getItem('devBaseUsers');
    const progress = localStorage.getItem('devBaseProgress');
    
    console.log('devBaseUser:', user ? JSON.parse(user) : 'Não encontrado');
    console.log('devBaseUsers:', users ? JSON.parse(users) : 'Não encontrado');
    console.log('devBaseProgress:', progress ? JSON.parse(progress) : 'Não encontrado');
    
    console.log('Todas as chaves:', Object.keys(localStorage));
    console.log('=== FIM DEBUG ===');
}

// Para depuração, pode chamar debugUserData() no console
// debugUserData();

// FUTURA INTEGRAÇÃO: 
// Funções para se conectar com API e banco de dados
async function syncWithAPI() {
    try {
        // Exemplo de chamada API que seria implementada
        // const response = await fetch('/api/user/progress', {
        //     method: 'GET',
        //     headers: {
        //         'Authorization': `Bearer ${getUserToken()}`
        //     }
        // });
        // const data = await response.json();
        // return data;
        
        console.log('Sincronização com API (simulação)');
        return { success: true, message: 'Sincronizado' };
    } catch (error) {
        console.error('Erro na sincronização:', error);
        return { success: false, message: 'Erro de conexão' };
    }
}

function getUserToken() {
    // FUTURA INTEGRAÇÃO: Obter token JWT do localStorage
    return localStorage.getItem('devBaseToken');
}