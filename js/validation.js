/**
 * SISTEMA DE VALIDAÇÃO DE CÓDIGO
 * 
 * Este módulo valida o código do usuário para verificar se atende aos requisitos
 * de cada fase. Inicialmente usa lógica simples (regex, comparação de strings).
 * 
 * FUTURA INTEGRAÇÃO:
 * - API de IA para correção inteligente
 * - Análise de código mais complexa
 * - Feedback personalizado
 */

class CodeValidator {
    constructor() {
        this.validationRules = {
            'html-iniciante-1': {
                description: 'Criar uma página HTML com h1 e p',
                validate: (code) => {
                    // Verificar se contém <h1>Olá, Mundo!</h1>
                    const hasH1 = /<h1[^>]*>\s*Olá,\s*Mundo!\s*<\/h1>/i.test(code);
                    
                    // Verificar se contém <p>Estou aprendendo HTML no CodeDex!</p>
                    const hasP = /<p[^>]*>\s*Estou aprendendo HTML no CodeDex!\s*<\/p>/i.test(code);
                    
                    return {
                        passed: hasH1 && hasP,
                        message: hasH1 && hasP 
                            ? '✅ Parabéns! Sua página HTML está correta.' 
                            : '❌ Verifique se você incluiu: 1) Um título h1 com "Olá, Mundo!" 2) Um parágrafo p com "Estou aprendendo HTML no CodeDex!"',
                        details: {
                            hasH1,
                            hasP
                        }
                    };
                }
            },
            'html-iniciante-2': {
                description: 'Criar lista não ordenada com 3 itens',
                validate: (code) => {
                    // Esta é uma validação de exemplo para a fase 2
                    const hasUl = /<ul>/.test(code);
                    const hasThreeLis = (code.match(/<li>/g) || []).length >= 3;
                    
                    return {
                        passed: hasUl && hasThreeLis,
                        message: hasUl && hasThreeLis
                            ? '✅ Lista criada com sucesso!'
                            : '❌ Você precisa criar uma lista não ordenada (<ul>) com pelo menos 3 itens (<li>)',
                        details: {
                            hasUl,
                            liCount: (code.match(/<li>/g) || []).length
                        }
                    };
                }
            }
            // Mais regras seriam adicionadas para outras fases
        };
    }
    
    /**
     * Valida o código do usuário para uma fase específica
     * @param {string} courseId - ID do curso (ex: 'html-iniciante')
     * @param {number} phase - Número da fase (1-12)
     * @param {string} code - Código do usuário
     * @returns {object} Resultado da validação
     */
    validateCode(courseId, phase, code) {
        const ruleKey = `${courseId}-${phase}`;
        
        if (this.validationRules[ruleKey]) {
            return this.validationRules[ruleKey].validate(code);
        } else {
            // Regra padrão para fases sem validação específica
            return {
                passed: true,
                message: '✅ Fase concluída! (Validação não configurada para esta fase)',
                details: {}
            };
        }
    }
    
    /**
     * Simula validação por IA (para demonstração)
     * FUTURA INTEGRAÇÃO: Chamada para API de IA real
     */
    async validateWithAI(courseId, phase, code, requirements) {
        console.log('Simulando validação por IA...');
        
        // Simular delay de rede
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Em uma implementação real, aqui seria a chamada à API
        // const response = await fetch('/api/validate-code', {
        //     method: 'POST',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify({ courseId, phase, code, requirements })
        // });
        // return await response.json();
        
        // Simulação local
        return {
            passed: Math.random() > 0.3, // 70% de chance de passar
            message: Math.random() > 0.3 
                ? '✅ Seu código atende aos requisitos! Excelente trabalho.' 
                : '❌ Seu código precisa de ajustes. Verifique se está seguindo todos os requisitos.',
            suggestions: [
                'Verifique a indentação do código',
                'Certifique-se de que todas as tags estão fechadas',
                'Teste o código em diferentes navegadores'
            ],
            score: Math.floor(Math.random() * 100)
        };
    }
    
    /**
     * Executa código HTML e retorna o resultado
     */
    executeHTML(code) {
        try {
            // Criar iframe para executar HTML de forma segura
            const iframe = document.createElement('iframe');
            iframe.style.display = 'none';
            document.body.appendChild(iframe);
            
            // Escrever código no iframe
            const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
            iframeDoc.open();
            iframeDoc.write(code);
            iframeDoc.close();
            
            // Capturar o conteúdo do body
            const result = iframeDoc.body.innerHTML;
            
            // Limpar
            document.body.removeChild(iframe);
            
            return {
                success: true,
                output: result,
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
     * Executa código JavaScript e retorna o resultado
     */
    executeJavaScript(code) {
        try {
            // Criar contexto isolado para executar JS
            const consoleOutput = [];
            const originalConsoleLog = console.log;
            
            // Capturar console.log
            console.log = (...args) => {
                consoleOutput.push(args.join(' '));
                originalConsoleLog(...args);
            };
            
            // Executar código
            eval(code);
            
            // Restaurar console.log
            console.log = originalConsoleLog;
            
            return {
                success: true,
                output: consoleOutput.join('\n'),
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
}

// Exportar para uso global
window.CodeValidator = CodeValidator;