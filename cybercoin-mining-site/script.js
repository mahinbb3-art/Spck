// PWA Service Worker Registration
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/sw.js')
            .then(function(registration) {
                console.log('ServiceWorker registration successful');
            })
            .catch(function(err) {
                console.log('ServiceWorker registration failed');
            });
    });
}

// Timer and Claim System
class ClaimTimer {
    constructor() {
        this.claimInterval = 17 * 60 * 60 * 1000; // 17 hours in milliseconds
        this.lastClaimTime = this.getLastClaimTime();
        this.timerElement = document.getElementById('claim-timer');
        this.buttonElement = document.getElementById('claim-button');
        this.balanceElement = document.getElementById('user-balance');
        this.hoursElement = document.querySelector('.timer-hours');
        this.minutesElement = document.querySelector('.timer-minutes');
        this.secondsElement = document.querySelector('.timer-seconds');
        
        this.init();
    }
    
    init() {
        this.updateTimer();
        this.updateClaimButton();
        setInterval(() => this.updateTimer(), 1000);
        
        this.buttonElement.addEventListener('click', () => this.claimReward());
    }
    
    getLastClaimTime() {
        const stored = localStorage.getItem('lastClaimTime');
        return stored ? parseInt(stored) : 0;
    }
    
    setLastClaimTime(time) {
        localStorage.setItem('lastClaimTime', time.toString());
        this.lastClaimTime = time;
    }
    
    getTimeUntilNextClaim() {
        const now = Date.now();
        const timeSinceLastClaim = now - this.lastClaimTime;
        const timeUntilNext = this.claimInterval - timeSinceLastClaim;
        return Math.max(0, timeUntilNext);
    }
    
    canClaim() {
        return this.getTimeUntilNextClaim() === 0;
    }
    
    updateTimer() {
        const timeLeft = this.getTimeUntilNextClaim();
        
        if (timeLeft === 0) {
            this.hoursElement.textContent = '00';
            this.minutesElement.textContent = '00';
            this.secondsElement.textContent = '00';
            this.updateClaimButton();
            return;
        }
        
        const hours = Math.floor(timeLeft / (1000 * 60 * 60));
        const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);
        
        this.hoursElement.textContent = hours.toString().padStart(2, '0');
        this.minutesElement.textContent = minutes.toString().padStart(2, '0');
        this.secondsElement.textContent = seconds.toString().padStart(2, '0');
        
        this.updateClaimButton();
    }
    
    updateClaimButton() {
        const canClaim = this.canClaim();
        this.buttonElement.disabled = !canClaim;
        
        if (canClaim) {
            this.buttonElement.classList.remove('loading');
            this.buttonElement.querySelector('.claim-text').textContent = 'Claim 300 CC';
        } else {
            this.buttonElement.querySelector('.claim-text').textContent = 'Claim Unavailable';
        }
    }
    
    claimReward() {
        if (!this.canClaim()) return;
        
        // Add loading state
        this.buttonElement.classList.add('loading');
        this.buttonElement.disabled = true;
        
        // Simulate claim process
        setTimeout(() => {
            this.processClaim();
        }, 1500);
    }
    
    processClaim() {
        // Update last claim time
        this.setLastClaimTime(Date.now());
        
        // Update balance
        const currentBalance = parseFloat(this.balanceElement.textContent.replace(',', ''));
        const newBalance = currentBalance + 300;
        this.balanceElement.textContent = newBalance.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
        
        // Show success notification
        this.showNotification('Successfully claimed 300 CyberCoins!');
        
        // Add success animation
        const claimCard = document.querySelector('.claim-card');
        claimCard.classList.add('claim-success');
        setTimeout(() => claimCard.classList.remove('claim-success'), 600);
        
        // Add new activity
        this.addActivity('Daily Claim', '+300 CC', 'claim');
        
        // Remove loading state
        this.buttonElement.classList.remove('loading');
        
        // Update timer and button
        this.updateTimer();
        this.updateClaimButton();
    }
    
    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
    
    addActivity(title, amount, type) {
        const activityList = document.querySelector('.activity-list');
        const newActivity = document.createElement('div');
        newActivity.className = 'activity-item';
        newActivity.innerHTML = `
            <div class="activity-icon ${type}">${type === 'claim' ? '🎁' : '⛏️'}</div>
            <div class="activity-content">
                <div class="activity-title">${title}</div>
                <div class="activity-time">Just now</div>
            </div>
            <div class="activity-amount">${amount}</div>
        `;
        
        activityList.insertBefore(newActivity, activityList.firstChild);
        
        // Remove oldest activity if more than 5
        const activities = activityList.querySelectorAll('.activity-item');
        if (activities.length > 5) {
            activities[activities.length - 1].remove();
        }
    }
}

// Real-time Clock
function updateClock() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit'
    });
    document.getElementById('current-time').textContent = timeString;
}

// Mining Animation and Stats
class MiningSimulator {
    constructor() {
        this.isActive = true;
        this.hashRate = 2.4;
        this.earningsPerHour = 12.5;
        this.efficiency = 98.7;
        this.balanceElement = document.getElementById('user-balance');
        
        this.init();
    }
    
    init() {
        // Simulate mining earnings every 30 seconds
        setInterval(() => {
            if (this.isActive) {
                this.addMiningReward();
            }
        }, 30000);
        
        // Update mining stats with small variations
        setInterval(() => {
            this.updateMiningStats();
        }, 5000);
    }
    
    addMiningReward() {
        const reward = (this.earningsPerHour / 120); // 30 seconds worth
        const currentBalance = parseFloat(this.balanceElement.textContent.replace(',', ''));
        const newBalance = currentBalance + reward;
        
        this.balanceElement.textContent = newBalance.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
        
        // Add mining activity occasionally
        if (Math.random() < 0.3) {
            const claimTimer = window.claimTimer;
            if (claimTimer) {
                claimTimer.addActivity('Mining Reward', `+${reward.toFixed(1)} CC`, 'mining');
            }
        }
    }
    
    updateMiningStats() {
        // Add small random variations to make it feel alive
        const hashRateElement = document.querySelector('.stat-item:nth-child(1) .stat-value');
        const earningsElement = document.querySelector('.stat-item:nth-child(2) .stat-value');
        const efficiencyElement = document.querySelector('.stat-item:nth-child(3) .stat-value');
        
        const hashVariation = (Math.random() - 0.5) * 0.1;
        const earningsVariation = (Math.random() - 0.5) * 1;
        const efficiencyVariation = (Math.random() - 0.5) * 0.5;
        
        hashRateElement.textContent = `${(this.hashRate + hashVariation).toFixed(1)} TH/s`;
        earningsElement.textContent = `${(this.earningsPerHour + earningsVariation).toFixed(1)} CC`;
        efficiencyElement.textContent = `${(this.efficiency + efficiencyVariation).toFixed(1)}%`;
    }
}

// Navigation System
class Navigation {
    constructor() {
        this.navItems = document.querySelectorAll('.nav-item');
        this.init();
    }
    
    init() {
        this.navItems.forEach((item, index) => {
            item.addEventListener('click', () => {
                this.setActive(index);
                this.handleNavigation(index);
            });
        });
    }
    
    setActive(activeIndex) {
        this.navItems.forEach((item, index) => {
            if (index === activeIndex) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    }
    
    handleNavigation(index) {
        // Add haptic feedback if available
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
        
        // Handle different navigation items
        switch(index) {
            case 0: // Home
                // Already on home
                break;
            case 1: // Mining
                this.showComingSoon('Mining Dashboard');
                break;
            case 2: // Stats
                this.showComingSoon('Detailed Statistics');
                break;
            case 3: // Profile
                this.showComingSoon('User Profile');
                break;
        }
    }
    
    showComingSoon(feature) {
        const claimTimer = window.claimTimer;
        if (claimTimer) {
            claimTimer.showNotification(`${feature} coming soon!`);
        }
    }
}

// Quick Actions Handler
class QuickActions {
    constructor() {
        this.actionCards = document.querySelectorAll('.action-card');
        this.init();
    }
    
    init() {
        this.actionCards.forEach((card, index) => {
            card.addEventListener('click', () => {
                this.handleAction(index);
            });
        });
    }
    
    handleAction(index) {
        // Add haptic feedback
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
        
        const actions = ['Boost Mining', 'Analytics', 'Withdraw', 'Settings'];
        const claimTimer = window.claimTimer;
        
        if (claimTimer) {
            claimTimer.showNotification(`${actions[index]} feature coming soon!`);
        }
    }
}

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all systems
    window.claimTimer = new ClaimTimer();
    window.miningSimulator = new MiningSimulator();
    window.navigation = new Navigation();
    window.quickActions = new QuickActions();
    
    // Start clock
    updateClock();
    setInterval(updateClock, 1000);
    
    // Add touch feedback to all buttons
    document.querySelectorAll('button').forEach(button => {
        button.addEventListener('touchstart', function() {
            this.style.transform = 'scale(0.95)';
        });
        
        button.addEventListener('touchend', function() {
            this.style.transform = 'scale(1)';
        });
    });
    
    // Prevent zoom on double tap
    let lastTouchEnd = 0;
    document.addEventListener('touchend', function(event) {
        const now = (new Date()).getTime();
        if (now - lastTouchEnd <= 300) {
            event.preventDefault();
        }
        lastTouchEnd = now;
    }, false);
    
    // Add install prompt for PWA
    let deferredPrompt;
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        
        // Show install notification after 5 seconds
        setTimeout(() => {
            if (window.claimTimer) {
                window.claimTimer.showNotification('Add CyberCoin to your home screen!');
            }
        }, 5000);
    });
    
    console.log('CyberCoin Mining App initialized successfully!');
});

