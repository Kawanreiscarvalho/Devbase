/**
 * SISTEMA DE GERENCIAMENTO DE PROGRESSO - DEVBASE
 * 
 * Controla o progresso do usuário nos cursos, usando localStorage.
 * 
 * FUTURA INTEGRAÇÃO:
 * - Sincronização com banco de dados via API
 * - Backup em nuvem do progresso
 * - Estatísticas detalhadas
 */

class ProgressManager {
    constructor() {
        this.storageKey = 'devBaseProgress'; // CORRIGIDO: codeDexProgress → devBaseProgress
        this.currentUser = this.getCurrentUser();
        this.progress = this.loadProgress();
    }
    
    /**
     * Obtém o usuário logado atualmente
     */
    getCurrentUser() {
        const userData = localStorage.getItem('devBaseUser'); // CORRIGIDO
        if (userData) {
            try {
                return JSON.parse(userData);
            } catch (error) {
                console.error('Erro ao parsear dados do usuário:', error);
                return null;
            }
        }
        return null;
    }
    
    /**
     * Carrega o progresso do localStorage
     */
    loadProgress() {
        if (!this.currentUser) return {};
        
        const progressData = localStorage.getItem(this.storageKey);
        if (progressData) {
            try {
                const allProgress = JSON.parse(progressData);
                return allProgress[this.currentUser.id] || this.createDefaultProgress();
            } catch (error) {
                console.error('Erro ao carregar progresso:', error);
                return this.createDefaultProgress();
            }
        }
        
        return this.createDefaultProgress();
    }
    
    /**
     * Cria estrutura padrão de progresso para novo usuário - VERSÃO OTIMIZADA
     */
    createDefaultProgress() {
        // VERSÃO LEVE: sem o array de 12 fases inicialmente
        return {
            'html-iniciante': {
                courseId: 'html-iniciante',
                courseName: 'HTML Iniciante',
                totalPhases: 12,
                completedPhases: 0,
                currentPhase: 1,
                // NÃO cria o array de fases inicialmente (economiza espaço)
                // phases: Array(12).fill().map((_, i) => ({...})),
                startedAt: new Date().toISOString(),
                lastActivity: new Date().toISOString()
            }
            // NOTA: Não criamos todos os 5 cursos inicialmente
            // Cada curso será criado quando o usuário começar
        };
    }
    
    /**
     * Salva o progresso no localStorage com verificação de espaço
     */
    saveProgress() {
        if (!this.currentUser) return false;
        
        try {
            // Verifica espaço antes de salvar
            if (!this.checkStorageSpace()) {
                console.warn('Espaço insuficiente no localStorage, otimizando dados...');
                this.optimizeProgressData();
            }
            
            // Carregar todo o progresso existente
            const allProgress = JSON.parse(localStorage.getItem(this.storageKey) || '{}');
            
            // Atualizar progresso do usuário atual
            allProgress[this.currentUser.id] = this.progress;
            
            // Verificar tamanho dos dados
            const dataToSave = JSON.stringify(allProgress);
            if (dataToSave.length > 5000000) { // 5MB
                console.warn('Dados muito grandes, salvando versão otimizada');
                this.optimizeProgressData();
                // Tenta novamente com dados otimizados
                allProgress[this.currentUser.id] = this.progress;
            }
            
            // Salvar de volta
            localStorage.setItem(this.storageKey, JSON.stringify(allProgress));
            return true;
        } catch (error) {
            console.error('Erro ao salvar progresso:', error);
            
            // Tenta salvar versão mínima em caso de erro
            try {
                this.saveMinimalProgress();
                return true;
            } catch (e) {
                console.error('Falha ao salvar progresso mínimo:', e);
                return false;
            }
        }
    }
    
    /**
     * Verifica se há espaço suficiente no localStorage
     */
    checkStorageSpace() {
        try {
            // Testa se consegue salvar 1KB
            const testKey = 'space_test_' + Date.now();
            const testData = new Array(1024).join('x');
            localStorage.setItem(testKey, testData);
            localStorage.removeItem(testKey);
            return true;
        } catch (error) {
            return false;
        }
    }
    
    /**
     * Otimiza os dados de progresso para economizar espaço
     */
    optimizeProgressData() {
        const optimizedProgress = {};
        
        Object.keys(this.progress).forEach(courseId => {
            const course = this.progress[courseId];
            
            // Versão otimizada do curso
            optimizedProgress[courseId] = {
                courseId: course.courseId,
                courseName: course.courseName,
                totalPhases: course.totalPhases,
                completedPhases: course.completedPhases || 0,
                currentPhase: course.currentPhase || 1,
                startedAt: course.startedAt,
                lastActivity: course.lastActivity || new Date().toISOString()
            };
            
            // Remove o array de fases completo se existir
            // Mantém apenas fases concluídas se necessário
            if (course.phases && Array.isArray(course.phases)) {
                // Pode manter apenas fases concluídas para economia
                const completedPhases = course.phases
                    .filter(phase => phase.completed)
                    .map(phase => ({
                        phase: phase.phase,
                        completedAt: phase.completedAt
                    }));
                
                if (completedPhases.length > 0) {
                    optimizedProgress[courseId].completedPhasesList = completedPhases;
                }
            }
        });
        
        this.progress = optimizedProgress;
    }
    
    /**
     * Salva uma versão mínima do progresso em caso de erro
     */
    saveMinimalProgress() {
        if (!this.currentUser) return false;
        
        const minimalProgress = {};
        Object.keys(this.progress).forEach(courseId => {
            const course = this.progress[courseId];
            minimalProgress[courseId] = {
                c: course.completedPhases || 0, // c = completedPhases
                p: course.currentPhase || 1     // p = currentPhase
            };
        });
        
        const allProgress = JSON.parse(localStorage.getItem(this.storageKey) || '{}');
        allProgress[this.currentUser.id] = minimalProgress;
        
        localStorage.setItem(this.storageKey, JSON.stringify(allProgress));
        return true;
    }
    
    /**
     * Marca uma fase como concluída - VERSÃO OTIMIZADA
     */
    completePhase(courseId, phase) {
        if (!this.progress[courseId]) {
            this.initializeCourse(courseId);
        }
        
        const course = this.progress[courseId];
        
        // Marcar fase como concluída
        if (phase <= course.totalPhases) {
            // Inicializa array de fases se não existir
            if (!course.phases) {
                course.phases = [];
            }
            
            // Encontra ou cria a fase
            let phaseData = course.phases.find(p => p.phase === phase);
            if (!phaseData) {
                phaseData = {
                    phase: phase,
                    completed: false,
                    completedAt: null,
                    attempts: 0,
                    score: 0
                };
                course.phases.push(phaseData);
            }
            
            // Atualiza dados da fase
            phaseData.completed = true;
            phaseData.completedAt = new Date().toISOString();
            phaseData.attempts = (phaseData.attempts || 0) + 1;
            
            // Recalcular fases concluídas (mais eficiente)
            course.completedPhases = course.phases.filter(p => p.completed).length;
            
            // Atualizar fase atual
            course.currentPhase = Math.min(course.completedPhases + 1, course.totalPhases);
            
            // Atualizar última atividade
            course.lastActivity = new Date().toISOString();
            
            // Salvar progresso
            this.saveProgress();
            
            return true;
        }
        
        return false;
    }
    
    /**
     * Inicializa um novo curso para o usuário - VERSÃO OTIMIZADA
     */
    initializeCourse(courseId) {
        const courseName = this.getCourseName(courseId);
        
        this.progress[courseId] = {
            courseId,
            courseName,
            totalPhases: 12,
            completedPhases: 0,
            currentPhase: 1,
            // NÃO cria array de 12 fases inicialmente (economiza espaço)
            // phases será criado dinamicamente quando necessário
            startedAt: new Date().toISOString(),
            lastActivity: new Date().toISOString()
        };
        
        this.saveProgress();
    }
    
    /**
     * Obtém o nome do curso pelo ID
     */
    getCourseName(courseId) {
        const courseNames = {
            'html-iniciante': 'HTML Iniciante',
            'css-iniciante': 'CSS Iniciante',
            'javascript-iniciante': 'JavaScript Iniciante',
            'python-iniciante': 'Python Iniciante',
            'sql-iniciante': 'SQL Iniciante'
        };
        
        return courseNames[courseId] || courseId;
    }
    
    /**
     * Obtém o progresso de um curso específico
     */
    getCourseProgress(courseId) {
        return this.progress[courseId] || null;
    }
    
    /**
     * Obtém o progresso geral do usuário
     */
    getOverallProgress() {
        const courses = Object.values(this.progress);
        
        if (courses.length === 0) {
            return {
                totalCourses: 5,
                startedCourses: 0,
                completedCourses: 0,
                totalPhases: 60,
                completedPhases: 0,
                completionPercentage: 0
            };
        }
        
        const totalPhases = courses.reduce((sum, course) => sum + course.totalPhases, 0);
        const completedPhases = courses.reduce((sum, course) => sum + (course.completedPhases || 0), 0);
        const completedCourses = courses.filter(course => (course.completedPhases || 0) === course.totalPhases).length;
        
        return {
            totalCourses: 5,
            startedCourses: courses.length,
            completedCourses,
            totalPhases,
            completedPhases,
            completionPercentage: totalPhases > 0 ? Math.round((completedPhases / totalPhases) * 100) : 0
        };
    }
    
    /**
     * Obtém as fases disponíveis para um curso
     */
    getAvailablePhases(courseId) {
        const course = this.getCourseProgress(courseId);
        
        if (!course) {
            // Se o curso não foi iniciado, apenas a fase 1 está disponível
            return [1];
        }
        
        // Fases disponíveis: todas concluídas + a fase atual
        const availablePhases = [];
        const currentPhase = course.currentPhase || 1;
        for (let i = 1; i <= currentPhase; i++) {
            availablePhases.push(i);
        }
        
        return availablePhases;
    }
    
    /**
     * Verifica se uma fase específica está concluída
     */
    isPhaseCompleted(courseId, phase) {
        const course = this.getCourseProgress(courseId);
        if (!course || !course.phases) return false;
        
        const phaseData = course.phases.find(p => p.phase === phase);
        return phaseData ? phaseData.completed : false;
    }
    
    /**
     * Reinicia o progresso de um curso
     */
    resetCourseProgress(courseId) {
        if (this.progress[courseId]) {
            this.progress[courseId].completedPhases = 0;
            this.progress[courseId].currentPhase = 1;
            
            // Limpa array de fases se existir
            if (this.progress[courseId].phases) {
                this.progress[courseId].phases = [];
            }
            
            this.saveProgress();
            return true;
        }
        
        return false;
    }
    
    /**
     * Limpa todo o progresso do usuário atual (para testes/debug)
     */
    clearUserProgress() {
        if (!this.currentUser) return false;
        
        const allProgress = JSON.parse(localStorage.getItem(this.storageKey) || '{}');
        delete allProgress[this.currentUser.id];
        localStorage.setItem(this.storageKey, JSON.stringify(allProgress));
        
        this.progress = {};
        return true;
    }
    
    /**
     * Obtém estatísticas de uso do localStorage
     */
    getStorageStats() {
        const progressData = localStorage.getItem(this.storageKey);
        const size = progressData ? progressData.length : 0;
        
        return {
            totalUsers: progressData ? Object.keys(JSON.parse(progressData)).length : 0,
            dataSize: size,
            dataSizeKB: Math.round(size / 1024 * 100) / 100,
            userProgressSize: JSON.stringify(this.progress).length
        };
    }
}

// Exportar para uso global
window.ProgressManager = ProgressManager;