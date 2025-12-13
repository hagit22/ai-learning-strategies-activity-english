// Analytics and Progress Tracking for AI Learning Strategies Activity
class ActivityAnalytics {
    constructor() {
        this.sessionData = {
            startTime: Date.now(),
            moves: 0,
            completedRankings: 0,
            interactions: [],
            lastSaved: null
        };
        this.loadProgress();
        this.startTimer();
        console.log('✅ Analytics loaded successfully!');
    }

    startTimer() {
        // Update time display every second
        setInterval(() => {
            this.updateDisplay();
        }, 1000);
    }

    updateDisplay() {
        // Update time
        const timeEl = document.getElementById('timeDisplay');
        if (timeEl) {
            timeEl.textContent = this.getTimeSpent();
        }

        // Update moves
        const movesEl = document.getElementById('movesDisplay');
        if (movesEl) {
            movesEl.textContent = this.sessionData.moves;
        }

        // Update ranked count
        const rankedEl = document.getElementById('rankedDisplay');
        if (rankedEl) {
            const dropZones = document.querySelectorAll('.drop-zone');
            const filledCount = Array.from(dropZones).filter(zone =>
                zone.querySelector('.strategy-block')
            ).length;
            rankedEl.textContent = `${filledCount}/8`;
        }
    }

    trackMove(fromLocation, toLocation, strategyId) {
        this.sessionData.moves++;
        this.sessionData.interactions.push({
            timestamp: Date.now(),
            type: 'move',
            from: fromLocation,
            to: toLocation,
            strategy: strategyId
        });
        this.saveProgress();
        this.updateDisplay();
    }

    checkCompletion() {
        const dropZones = document.querySelectorAll('.drop-zone');
        const filledZones = Array.from(dropZones).filter(zone =>
            zone.querySelector('.strategy-block')
        );

        if (filledZones.length === 8) {
            this.sessionData.completedRankings++;
            this.showCompletionModal();
        }
    }

    getTimeSpent() {
        const milliseconds = Date.now() - this.sessionData.startTime;
        const minutes = Math.floor(milliseconds / 60000);
        const seconds = Math.floor((milliseconds % 60000) / 1000);
        return `${minutes}m ${seconds}s`;
    }

    showCompletionModal() {
        const modal = document.createElement('div');
        modal.className = 'completion-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>🎉 Great Work!</h2>
                </div>
                <div class="modal-body">
                    <p>You've completed ranking all 8 strategies!</p>
                    <div class="stats">
                        <div class="stat-item">
                            <span class="stat-icon">⏱️</span>
                            <span class="stat-label">Time Spent:</span>
                            <span class="stat-value">${this.getTimeSpent()}</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-icon">🔄</span>
                            <span class="stat-label">Total Moves:</span>
                            <span class="stat-value">${this.sessionData.moves}</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-icon">🎯</span>
                            <span class="stat-label">Efficiency:</span>
                            <span class="stat-value">${this.calculateEfficiency()}</span>
                        </div>
                    </div>
                    <p class="tip">💡 Tip: You can still rearrange your strategies if you'd like to change your ranking!</p>
                </div>
                <div class="modal-footer">
                    <button onclick="analytics.closeModal()" class="modal-button">Continue Editing</button>
                    <button onclick="analytics.exportResults()" class="modal-button primary">Export Results</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        // Fade in animation
        setTimeout(() => modal.classList.add('show'), 10);
    }

    calculateEfficiency() {
        // Optimal moves would be 8 (one per strategy)
        const efficiency = Math.max(0, 100 - ((this.sessionData.moves - 8) * 5));
        return `${Math.round(efficiency)}%`;
    }

    closeModal() {
        const modal = document.querySelector('.completion-modal');
        if (modal) {
            modal.classList.remove('show');
            setTimeout(() => modal.remove(), 300);
        }
    }

    exportResults() {
        const dropZones = document.querySelectorAll('.drop-zone');
        const ranking = [];

        dropZones.forEach((zone, index) => {
            const block = zone.querySelector('.strategy-block');
            if (block) {
                const strategyId = block.dataset.id;
                const steps = Array.from(block.querySelectorAll('.step-title'))
                    .map(step => step.textContent)
                    .join(' → ');
                ranking.push(`${index + 1}. ${steps}`);
            }
        });

        const results = {
            timestamp: new Date().toISOString(),
            timeSpent: this.getTimeSpent(),
            totalMoves: this.sessionData.moves,
            efficiency: this.calculateEfficiency(),
            ranking: ranking
        };

        // Create downloadable text file
        const blob = new Blob([JSON.stringify(results, null, 2)], { type: 'text/plain' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `ai_learning_strategies_results_${Date.now()}.json`;
        link.click();

        this.closeModal();
    }

    saveProgress() {
        this.sessionData.lastSaved = Date.now();
        localStorage.setItem('aiLearningActivity', JSON.stringify(this.sessionData));
    }

    loadProgress() {
        const saved = localStorage.getItem('aiLearningActivity');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                // Only load if from today's session
                if (Date.now() - data.lastSaved < 24 * 60 * 60 * 1000) {
                    this.sessionData = data;
                }
            } catch (e) {
                console.warn('Could not load saved progress');
            }
        }
    }

    reset() {
        this.sessionData = {
            startTime: Date.now(),
            moves: 0,
            completedRankings: 0,
            interactions: [],
            lastSaved: null
        };
        localStorage.removeItem('aiLearningActivity');
        this.updateDisplay();
    }
}

// Initialize analytics
const analytics = new ActivityAnalytics();
