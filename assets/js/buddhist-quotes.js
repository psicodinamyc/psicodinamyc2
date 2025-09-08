// Buddhist Quotes Management System
class BuddhistQuotesManager {
    constructor() {
        this.quotes = JSON.parse(localStorage.getItem('buddhistQuotes')) || [];
        this.form = document.getElementById('quoteForm');
        this.textInput = document.getElementById('quoteText');
        this.authorInput = document.getElementById('quoteAuthor');
        this.quotesList = document.getElementById('quotesList');
        
        this.init();
    }

    init() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        this.renderQuotes();
        this.updateQuotesCount();
        
        // Add fade in animation to main content
        document.addEventListener('DOMContentLoaded', () => {
            document.querySelector('.main-card').classList.add('animate-fade-in');
        });
    }

    handleSubmit(e) {
        e.preventDefault();
        
        const text = this.textInput.value.trim();
        const author = this.authorInput.value.trim();
        
        if (!text || !author) {
            this.showNotification('Por favor, preencha todos os campos.', 'error');
            return;
        }

        const newQuote = {
            id: Date.now(),
            text: text,
            author: author,
            createdAt: new Date().toISOString()
        };

        this.quotes.push(newQuote);
        this.saveQuotes();
        this.renderQuotes();
        this.updateQuotesCount();
        this.form.reset();
        
        this.showNotification('Frase adicionada com sucesso!', 'success');
    }

    deleteQuote(id) {
        this.quotes = this.quotes.filter(quote => quote.id !== id);
        this.saveQuotes();
        this.renderQuotes();
        this.updateQuotesCount();
        
        this.showNotification('Frase removida com sucesso!', 'info');
    }

    saveQuotes() {
        localStorage.setItem('buddhistQuotes', JSON.stringify(this.quotes));
        
        // Sync with main inspiration page
        this.syncWithMainPage();
    }

    syncWithMainPage() {
        // Update the main inspiration page with new Buddhist quotes
        const inspirationQuotes = JSON.parse(localStorage.getItem('inspirationQuotes')) || {};
        inspirationQuotes.budismo = this.quotes.map(quote => `"${quote.text}" - ${quote.author}`);
        localStorage.setItem('inspirationQuotes', JSON.stringify(inspirationQuotes));
    }

    renderQuotes() {
        if (this.quotes.length === 0) {
            this.quotesList.innerHTML = `
                <div class="text-center p-4">
                    <i class="bi bi-lotus buddhist-icon"></i>
                    <p class="text-muted">Nenhuma frase adicionada ainda. Seja o primeiro a compartilhar uma sabedoria budista!</p>
                </div>
            `;
            return;
        }

        this.quotesList.innerHTML = this.quotes.map(quote => `
            <div class="quote-item">
                <div class="quote-text">"${quote.text}"</div>
                <div class="quote-author">- ${quote.author}</div>
                <button class="delete-btn" onclick="quotesManager.deleteQuote(${quote.id})">
                    <i class="bi bi-trash"></i> Remover
                </button>
            </div>
        `).join('');
    }

    updateQuotesCount() {
        const countElement = document.getElementById('quotesCount');
        if (countElement) {
            countElement.textContent = this.quotes.length;
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `alert alert-${type === 'error' ? 'danger' : type === 'success' ? 'success' : 'info'} position-fixed`;
        notification.style.cssText = `
            top: 20px;
            right: 20px;
            z-index: 9999;
            max-width: 300px;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
            animation: slideInRight 0.3s ease;
        `;
        notification.innerHTML = `
            <i class="bi bi-${type === 'error' ? 'exclamation-triangle' : type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            ${message}
        `;

        document.body.appendChild(notification);

        // Auto remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    exportQuotes() {
        if (this.quotes.length === 0) {
            this.showNotification('Não há frases para exportar.', 'error');
            return;
        }

        const dataStr = JSON.stringify(this.quotes, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = 'frases-budistas.json';
        link.click();
        
        URL.revokeObjectURL(url);
        this.showNotification('Frases exportadas com sucesso!', 'success');
    }

    importQuotes(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedQuotes = JSON.parse(e.target.result);
                if (Array.isArray(importedQuotes)) {
                    this.quotes = [...this.quotes, ...importedQuotes];
                    this.saveQuotes();
                    this.renderQuotes();
                    this.updateQuotesCount();
                    this.showNotification(`${importedQuotes.length} frases importadas com sucesso!`, 'success');
                } else {
                    this.showNotification('Formato de arquivo inválido.', 'error');
                }
            } catch (error) {
                this.showNotification('Erro ao importar arquivo.', 'error');
            }
        };
        reader.readAsText(file);
    }
}

// Animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100%);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
`;
document.head.appendChild(style);

// Initialize the quotes manager when the page loads
let quotesManager;
document.addEventListener('DOMContentLoaded', () => {
    quotesManager = new BuddhistQuotesManager();
});

// Navigation functions
function goBack() {
    window.location.href = 'inspiration.html';
}

// Export functions to global scope for inline event handlers
window.quotesManager = quotesManager;
window.goBack = goBack;
