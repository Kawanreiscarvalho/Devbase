/**
 * CÓDIGO DA AULA HTML INICIANTE - FASE 2
 * Sistema completo da aula com editor de código, execução e validação
 * 
 * FASE 2: Listas em HTML - Listas não ordenadas
 */

document.addEventListener('DOMContentLoaded', function() {
    console.log('Aula HTML Iniciante - Fase 2 carregada');
    
    // Verificar se usuário está logado
    checkLoginStatus();
    
    // Inicializar variáveis globais
    let currentPhase = 2;
    let totalPhases = 12;
    let currentCourse = 'html-iniciante';
    let codeEditor;
    
    // Elementos do DOM
    const runCodeBtn = document.getElementById('runCodeBtn');
    const resetCodeBtn = document.getElementById('resetCodeBtn');
    const clearOutputBtn = document.getElementById('clearOutputBtn');
    const nextPhaseBtn = document.getElementById('nextPhaseBtn');
    const prevPhaseBtn = document.getElementById('prevPhaseBtn');
    const userNameElement = document.getElementById('userName');
    const logoutBtn = document.getElementById('logoutBtn');
    const currentPhaseElement = document.getElementById('currentPhase');
    const courseProgressElement = document.getElementById('courseProgress');
    const phasesListElement = document.getElementById('phasesList');
    const outputContentElement = document.getElementById('outputContent');
    const validationResultElement = document.getElementById('validationResult');
    const codeTextarea = document.getElementById('codeEditor');
    
    // Inicializar dados do usuário
    initializeUserData();
    
    // Carregar progresso do usuário
    loadUserProgress();
    
    // Inicializar editor de código (CodeMirror)
    initializeCodeEditor();
    
    // Configurar eventos
    setupEventListeners();
    
    /**
     * Inicializar dados do usuário na interface
     */
    function initializeUserData() {
        const user = JSON.parse(localStorage.getItem('devBaseUser'));
        if (user && userNameElement) {
            userNameElement.textContent = user.name;
        }
        
        // Configurar logout
        if (logoutBtn) {
            logoutBtn.addEventListener('click', function(e) {
                e.preventDefault();
                if (confirm('Tem certeza que deseja sair? Seu progresso será salvo.')) {
                    localStorage.removeItem('devBaseUser');
                    window.location.href = 'index.html';
                }
            });
        }
    }
    
    /**
     * Verificar se o usuário está logado
     */
    function checkLoginStatus() {
        const user = localStorage.getItem('devBaseUser');
        if (!user) {
            // Redirecionar para login se não estiver logado
            window.location.href = 'login.html';
            return;
        }
    }
    
    /**
     * Carregar progresso do usuário
     */
    function loadUserProgress() {
        const user = JSON.parse(localStorage.getItem('devBaseUser'));
        const allProgress = JSON.parse(localStorage.getItem('devBaseProgress') || '{}');
        const userProgress = allProgress[user.id] || {};
        const courseProgress = userProgress[currentCourse] || {};
        
        // Definir fase atual
        currentPhase = courseProgress.currentPhase || 2;
        
        // Se o usuário não completou a fase 1, redirecionar
        const completedPhases = courseProgress.completedPhases || 0;
        if (currentPhase === 2 && completedPhases < 1) {
            showNotification('Complete a Fase 1 primeiro!', 'warning');
            setTimeout(() => {
                window.location.href = 'htmlAula-iniciante1.html';
            }, 2000);
            return;
        }
        
        // Atualizar interface
        if (currentPhaseElement) {
            currentPhaseElement.textContent = currentPhase;
        }
        
        // Atualizar barra de progresso
        const progressPercentage = Math.round((completedPhases / totalPhases) * 100);
        if (courseProgressElement) {
            courseProgressElement.style.width = `${progressPercentage}%`;
        }
        
        // Gerar lista de fases
        generatePhasesList(completedPhases, currentPhase);
        
        // Atualizar botão de próxima fase
        updateNextPhaseButton(completedPhases, currentPhase);
    }
    
    /**
     * Gerar lista de fases na barra lateral
     */
    function generatePhasesList(completedPhases, currentPhase) {
        if (!phasesListElement) return;
        
        phasesListElement.innerHTML = '';
        
        for (let i = 1; i <= totalPhases; i++) {
            const phaseItem = document.createElement('div');
            phaseItem.className = 'phase-item';
            phaseItem.textContent = i;
            
            // Definir estado da fase
            if (i <= completedPhases) {
                phaseItem.classList.add('completed');
            } else if (i === currentPhase) {
                phaseItem.classList.add('current');
            } else if (i <= currentPhase) {
                phaseItem.classList.add('available');
            } else {
                phaseItem.classList.add('locked');
            }
            
            // Adicionar evento de clique apenas para fases disponíveis
            if (i <= currentPhase) {
                phaseItem.addEventListener('click', function() {
                    if (i !== currentPhase) {
                        if (confirm(`Deseja ir para a fase ${i}?`)) {
                            goToPhase(i);
                        }
                    }
                });
            }
            
            phasesListElement.appendChild(phaseItem);
        }
    }
    
    /**
     * Atualizar estado do botão de próxima fase
     */
    function updateNextPhaseButton(completedPhases, currentPhase) {
        if (!nextPhaseBtn) return;
        
        // Desabilitar se não completou a fase atual
        if (completedPhases < currentPhase) {
            nextPhaseBtn.disabled = true;
            nextPhaseBtn.title = 'Complete a fase atual para desbloquear a próxima';
        } else if (currentPhase === totalPhases) {
            nextPhaseBtn.disabled = true;
            nextPhaseBtn.textContent = 'Curso Concluído';
            nextPhaseBtn.title = 'Você completou todas as fases deste curso!';
        } else {
            nextPhaseBtn.disabled = false;
            nextPhaseBtn.title = 'Avançar para a próxima fase';
        }
    }
    
    /**
     * Inicializar editor de código CodeMirror
     */
    function initializeCodeEditor() {
        if (typeof CodeMirror === 'undefined') {
            console.error('CodeMirror não carregado. Usando textarea padrão.');
            return;
        }
        
        codeEditor = CodeMirror.fromTextArea(codeTextarea, {
            mode: 'htmlmixed',
            theme: 'dracula',
            lineNumbers: true,
            indentUnit: 2,
            tabSize: 2,
            indentWithTabs: false,
            lineWrapping: true,
            autoCloseTags: true,
            matchTags: true,
            extraKeys: {
                "Ctrl-Space": "autocomplete",
                "Tab": function(cm) {
                    if (cm.somethingSelected()) {
                        cm.indentSelection("add");
                    } else {
                        cm.replaceSelection("  ", "end");
                    }
                }
            }
        });
        
        // Definir valor inicial do editor
        const initialCode = `<!DOCTYPE html>
<html>
<head>
    <title>Minha Página</title>
</head>
<body>
    <h1>Minha Primeira Lista</h1>
    
    <!-- Crie sua lista não ordenada abaixo -->
    
    
    <!-- Sua lista deve estar acima desta linha -->
</body>
</html>`;
        
        codeEditor.setValue(initialCode);
        
        // Ajustar altura do editor
        codeEditor.setSize('100%', '300px');
    }
    
    /**
     * Configurar todos os event listeners
     */
    function setupEventListeners() {
        // Botão de executar código
        if (runCodeBtn) {
            runCodeBtn.addEventListener('click', executeCode);
        }
        
        // Botão de reiniciar código
        if (resetCodeBtn) {
            resetCodeBtn.addEventListener('click', resetCode);
        }
        
        // Botão de limpar saída
        if (clearOutputBtn) {
            clearOutputBtn.addEventListener('click', clearOutput);
        }
        
        // Botão de próxima fase
        if (nextPhaseBtn) {
            nextPhaseBtn.addEventListener('click', goToNextPhase);
        }
        
        // Botão de fase anterior
        if (prevPhaseBtn) {
            prevPhaseBtn.addEventListener('click', goToPrevPhase);
        }
        
        // Atalhos de teclado
        document.addEventListener('keydown', function(e) {
            // Ctrl+Enter ou Cmd+Enter para executar código
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                executeCode();
            }
            
            // Ctrl+S para salvar (apenas prevenindo comportamento padrão)
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                showNotification('Seu progresso é salvo automaticamente!', 'info');
            }
        });
    }
    
    /**
     * Executar código do usuário
     */
    function executeCode() {
        // Obter código do editor
        let userCode;
        if (codeEditor) {
            userCode = codeEditor.getValue();
        } else {
            userCode = document.getElementById('codeEditor').value;
        }
        
        // Mostrar indicador de carregamento
        showLoadingIndicator();
        
        // Simular processamento
        setTimeout(() => {
            // Executar código HTML
            const executionResult = executeHTMLCode(userCode);
            
            // Mostrar resultado
            displayOutput(executionResult);
            
            // Validar código
            validateCode(userCode);
            
        }, 500);
    }
    
    /**
     * Executar código HTML e retornar resultado
     */
    function executeHTMLCode(code) {
        try {
            // Criar iframe temporário para execução segura
            const iframe = document.createElement('iframe');
            iframe.style.cssText = 'position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); border: 0;';
            document.body.appendChild(iframe);
            
            const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
            
            // Escrever código no iframe
            iframeDoc.open();
            iframeDoc.write(code);
            iframeDoc.close();
            
            // Capturar conteúdo do body
            let output = iframeDoc.body.innerHTML;
            
            // Se estiver vazio, verificar se há texto direto no body
            if (!output || output.trim() === '') {
                output = iframeDoc.body.textContent || iframeDoc.body.innerText || '';
            }
            
            // Remover iframe
            document.body.removeChild(iframe);
            
            return {
                success: true,
                output: output || '(Nenhuma saída gerada)',
                error: null
            };
        } catch (error) {
            return {
                success: false,
                output: null,
                error: error.message
            };
        }
    }
    
    /**
     * Mostrar indicador de carregamento
     */
    function showLoadingIndicator() {
        if (outputContentElement) {
            outputContentElement.innerHTML = `
                <div class="loading-indicator">
                    <i class="fas fa-spinner fa-spin"></i>
                    <p>Executando seu código...</p>
                </div>
            `;
        }
        
        if (validationResultElement) {
            validationResultElement.innerHTML = `
                <div class="loading-indicator">
                    <i class="fas fa-spinner fa-spin"></i>
                    <p>Validando seu código...</p>
                </div>
            `;
        }
    }
    
    /**
     * Exibir resultado da execução
     */
    function displayOutput(result) {
        if (!outputContentElement) return;
        
        if (result.success) {
            // Se o resultado for HTML, renderizá-lo
            if (result.output.includes('<') && result.output.includes('>')) {
                // Criar container seguro para o HTML
                const safeContainer = document.createElement('div');
                safeContainer.innerHTML = result.output;
                
                // Limpar scripts e estilos perigosos (em produção, usar uma lib como DOMPurify)
                const scripts = safeContainer.querySelectorAll('script, style, link, meta');
                scripts.forEach(el => el.remove());
                
                outputContentElement.innerHTML = `
                    <div class="html-output">
                        <h4>Renderização:</h4>
                        <div class="html-render">${safeContainer.innerHTML}</div>
                        <hr>
                        <h4>Código fonte:</h4>
                        <pre>${escapeHTML(result.output)}</pre>
                    </div>
                `;
            } else {
                // Resultado de texto simples
                outputContentElement.innerHTML = `
                    <div class="text-output">
                        <pre>${escapeHTML(result.output)}</pre>
                    </div>
                `;
            }
        } else {
            outputContentElement.innerHTML = `
                <div class="error-output">
                    <h4><i class="fas fa-exclamation-triangle"></i> Erro na execução:</h4>
                    <pre class="error-message">${escapeHTML(result.error)}</pre>
                </div>
            `;
        }
    }
    
    /**
     * Validar código do usuário
     */
    function validateCode(userCode) {
        // Sistema de validação para Fase 2 do HTML (Listas)
        const validationRules = getValidationRules(currentPhase);
        const validationResult = validationRules.validate(userCode);
        
        // Exibir resultado da validação
        displayValidationResult(validationResult);
        
        // Se o código estiver correto, marcar fase como concluída
        if (validationResult.passed) {
            markPhaseAsCompleted();
        }
        
        return validationResult;
    }
    
    /**
     * Obter regras de validação para a fase atual
     */
    function getValidationRules(phase) {
        // Regras para cada fase
        const rules = {
            1: {
                description: 'Criar página HTML com h1 e p',
                validate: (code) => {
                    const hasH1 = /<h1[^>]*>\s*Olá,\s*Mundo!\s*<\/h1>/i.test(code);
                    const hasP = /<p[^>]*>\s*Estou aprendendo HTML no DevBase!\s*<\/p>/i.test(code);
                    
                    return {
                        passed: hasH1 && hasP,
                        message: hasH1 && hasP 
                            ? '✅ Parabéns! Você criou corretamente uma página HTML com título e parágrafo.' 
                            : '❌ Continue tentando! Você precisa incluir: <br>1. Um título h1 com "Olá, Mundo!" <br>2. Um parágrafo p com "Estou aprendendo HTML no DevBase!"',
                        details: { hasH1, hasP },
                        phase: phase
                    };
                }
            },
            2: {
                description: 'Criar lista não ordenada',
                validate: (code) => {
                    // Verificar se tem tag <ul>
                    const hasUl = /<ul[^>]*>/i.test(code);
                    
                    // Contar quantas tags <li> existem
                    const liMatches = code.match(/<li[^>]*>/gi) || [];
                    const liCount = liMatches.length;
                    
                    // Verificar se tem pelo menos 3 itens
                    const hasThreeLis = liCount >= 3;
                    
                    // Verificar se as tags estão fechadas corretamente
                    const hasUlClose = /<\/ul>/i.test(code);
                    const liCloseCount = (code.match(/<\/li>/gi) || []).length;
                    const hasAllLiClosed = liCloseCount >= 3;
                    
                    const passed = hasUl && hasThreeLis && hasUlClose && hasAllLiClosed;
                    
                    return {
                        passed: passed,
                        message: passed
                            ? '✅ Parabéns! Você criou corretamente uma lista não ordenada com pelo menos 3 itens.'
                            : '❌ Continue tentando! Você precisa: <br>1. Criar uma lista não ordenada com <code>&lt;ul&gt;</code><br>2. Adicionar pelo menos 3 itens com <code>&lt;li&gt;</code><br>3. Fechar todas as tags corretamente (<code>&lt;/li&gt;</code> e <code>&lt;/ul&gt;</code>)',
                        details: {
                            hasUl,
                            liCount,
                            hasThreeLis,
                            hasUlClose,
                            hasAllLiClosed
                        },
                        phase: phase
                    };
                }
            },
            3: {
                description: 'Criar links e imagens',
                validate: (code) => ({
                    passed: false,
                    message: 'Fase 3 ainda não implementada',
                    details: {}
                })
            }
        };
        
        return rules[phase] || {
            description: 'Validação padrão',
            validate: (code) => ({
                passed: true,
                message: '✅ Fase concluída!',
                details: {}
            })
        };
    }
    
    /**
     * Exibir resultado da validação
     */
    function displayValidationResult(result) {
        if (!validationResultElement) return;
        
        if (result.passed) {
            validationResultElement.innerHTML = `
                <div class="validation-success">
                    <h3><i class="fas fa-check-circle"></i> Sucesso!</h3>
                    <p>${result.message}</p>
                    <div class="validation-hint">
                        <p><strong>Próximo passo:</strong> Você pode avançar para a próxima fase!</p>
                    </div>
                </div>
            `;
        } else {
            validationResultElement.innerHTML = `
                <div class="validation-error">
                    <h3><i class="fas fa-exclamation-circle"></i> Ajuste necessário</h3>
                    <p>${result.message}</p>
                    <div class="validation-hint">
                        <p><strong>Dica:</strong> Revise os exemplos na teoria e tente novamente.</p>
                    </div>
                </div>
            `;
        }
    }
    
    /**
     * Marcar fase atual como concluída
     */
    function markPhaseAsCompleted() {
        const user = JSON.parse(localStorage.getItem('devBaseUser'));
        const allProgress = JSON.parse(localStorage.getItem('devBaseProgress') || '{}');
        const userProgress = allProgress[user.id] || {};
        
        // Inicializar progresso do curso se não existir
        if (!userProgress[currentCourse]) {
            userProgress[currentCourse] = {
                courseId: currentCourse,
                courseName: 'HTML Iniciante',
                totalPhases: 12,
                completedPhases: 0,
                currentPhase: 2,
                startedAt: new Date().toISOString(),
                lastActivity: new Date().toISOString()
            };
        }
        
        const courseProgress = userProgress[currentCourse];
        
        // Atualizar apenas se a fase atual não estiver concluída
        if (currentPhase > courseProgress.completedPhases) {
            courseProgress.completedPhases = currentPhase;
            courseProgress.currentPhase = Math.min(currentPhase + 1, totalPhases);
            courseProgress.lastActivity = new Date().toISOString();
            
            // Salvar progresso
            allProgress[user.id] = userProgress;
            localStorage.setItem('devBaseProgress', JSON.stringify(allProgress));
            
            // Atualizar interface
            updateProgressDisplay();
            
            // Mostrar notificação
            showNotification(`Fase ${currentPhase} concluída!`, 'success');
        }
    }
    
    /**
     * Atualizar display de progresso
     */
    function updateProgressDisplay() {
        const user = JSON.parse(localStorage.getItem('devBaseUser'));
        const allProgress = JSON.parse(localStorage.getItem('devBaseProgress') || '{}');
        const userProgress = allProgress[user.id] || {};
        const courseProgress = userProgress[currentCourse] || {};
        
        // Atualizar fase atual
        currentPhase = courseProgress.currentPhase || 2;
        if (currentPhaseElement) {
            currentPhaseElement.textContent = currentPhase;
        }
        
        // Atualizar barra de progresso
        const completedPhases = courseProgress.completedPhases || 0;
        const progressPercentage = Math.round((completedPhases / totalPhases) * 100);
        if (courseProgressElement) {
            courseProgressElement.style.width = `${progressPercentage}%`;
        }
        
        // Atualizar lista de fases
        generatePhasesList(completedPhases, currentPhase);
        
        // Atualizar botão de próxima fase
        updateNextPhaseButton(completedPhases, currentPhase);
    }
    
    /**
     * Reiniciar código para o padrão
     */
    function resetCode() {
        if (confirm('Tem certeza que deseja reiniciar o código? Todo o código escrito será perdido.')) {
            const initialCode = `<!DOCTYPE html>
<html>
<head>
    <title>Minha Página</title>
</head>
<body>
    <h1>Minha Primeira Lista</h1>
    
    <!-- Crie sua lista não ordenada abaixo -->
    
    
    <!-- Sua lista deve estar acima desta linha -->
</body>
</html>`;
            
            if (codeEditor) {
                codeEditor.setValue(initialCode);
            } else {
                document.getElementById('codeEditor').value = initialCode;
            }
            
            clearOutput();
            clearValidationResult();
            
            showNotification('Código reiniciado!', 'info');
        }
    }
    
    /**
     * Limpar área de saída
     */
    function clearOutput() {
        if (outputContentElement) {
            outputContentElement.innerHTML = `
                <div class="output-placeholder">
                    <i class="fas fa-play-circle"></i>
                    <p>Clique em "Executar Código" para ver o resultado do seu HTML aqui.</p>
                </div>
            `;
        }
    }
    
    /**
     * Limpar resultado da validação
     */
    function clearValidationResult() {
        if (validationResultElement) {
            validationResultElement.innerHTML = `
                <div class="result-placeholder">
                    <i class="fas fa-check-circle"></i>
                    <p>Execute seu código para verificar se está correto.</p>
                </div>
            `;
        }
    }
    
    /**
     * Ir para a próxima fase
     */
    function goToNextPhase() {
        if (currentPhase < totalPhases) {
            // Verificar se completou a fase atual
            const user = JSON.parse(localStorage.getItem('devBaseUser'));
            const allProgress = JSON.parse(localStorage.getItem('devBaseProgress') || '{}');
            const userProgress = allProgress[user.id] || {};
            const courseProgress = userProgress[currentCourse] || {};
            
            if (currentPhase <= courseProgress.completedPhases) {
                goToPhase(currentPhase + 1);
            } else {
                showNotification('Complete a fase atual antes de avançar!', 'warning');
            }
        } else {
            showNotification('Parabéns! Você completou todas as fases deste curso!', 'success');
        }
    }
    
    /**
     * Ir para a fase anterior
     */
    function goToPrevPhase() {
        if (currentPhase > 1) {
            goToPhase(currentPhase - 1);
        }
    }
    
    /**
     * Ir para uma fase específica
     */
    function goToPhase(phaseNumber) {
        // Redirecionar para a página da fase
        if (phaseNumber === 1) {
            window.location.href = 'htmlAula-iniciante1.html';
        } else if (phaseNumber === 2) {
            // Já estamos na fase 2
            return;
        } else if (phaseNumber === 3) {
            // FUTURA INTEGRAÇÃO: Criar arquivo para fase 3
            showNotification(`Fase ${phaseNumber} em desenvolvimento!`, 'info');
            // window.location.href = `htmlAula-iniciante${phaseNumber}.html`;
        } else {
            showNotification(`Fase ${phaseNumber} em desenvolvimento!`, 'info');
        }
    }
    
    /**
     * Exibir notificação temporária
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
     * Escapar HTML para exibição segura
     */
    function escapeHTML(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    // Sincronizar progresso periodicamente (a cada 30 segundos)
    setInterval(() => {
        // FUTURA INTEGRAÇÃO: Habilitar quando API estiver disponível
        // syncProgressWithAPI();
    }, 30000);
    
    // Sincronizar quando a página for fechada
    window.addEventListener('beforeunload', function() {
        // FUTURA INTEGRAÇÃO: Salvar progresso final
        // syncProgressWithAPI();
    });
});