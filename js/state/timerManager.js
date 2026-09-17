// ============================================================
// BuildRush — Timer Manager
// ============================================================
// Manages the 30-minute countdown timer. Persists start time
// so refresh doesn't reset the clock.
// ============================================================

class TimerManager {
    constructor() {
        this.duration = 30 * 60; // 30 minutes in seconds
        this.startTime = null;
        this.intervalId = null;
        this.listeners = [];
        this.isExpired = false;
        this.onExpireCallbacks = [];
    }

    start(participantId) {
        this.stop();
        this.listeners = [];
        this.onExpireCallbacks = [];
        this.isExpired = false;

        const savedStart = localStorage.getItem(`buildrush-timer-${participantId}`);
        const now = Date.now();
        if (savedStart) {
            const parsed = parseInt(savedStart, 10);
            if (isNaN(parsed) || (now - parsed) >= this.duration * 1000) {
                // Reset timer for fresh build session if expired
                this.startTime = now;
                localStorage.setItem(`buildrush-timer-${participantId}`, now.toString());
            } else {
                this.startTime = parsed;
            }
        } else {
            this.startTime = now;
            localStorage.setItem(`buildrush-timer-${participantId}`, now.toString());
        }

        this._tick();
        this.intervalId = setInterval(() => this._tick(), 1000);
    }

    stop() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    getRemaining() {
        if (!this.startTime) return this.duration;
        const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
        return Math.max(0, this.duration - elapsed);
    }

    getFormatted() {
        const remaining = this.getRemaining();
        const minutes = Math.floor(remaining / 60);
        const seconds = remaining % 60;
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    getProgress() {
        return 1 - (this.getRemaining() / this.duration);
    }

    isWarning() {
        return this.getRemaining() <= 300 && this.getRemaining() > 60; // Last 5 minutes
    }

    isCritical() {
        return this.getRemaining() <= 60; // Last 1 minute
    }

    onChange(fn) {
        this.listeners.push(fn);
        return () => {
            this.listeners = this.listeners.filter(l => l !== fn);
        };
    }

    onExpire(fn) {
        this.onExpireCallbacks.push(fn);
        return () => {
            this.onExpireCallbacks = this.onExpireCallbacks.filter(c => c !== fn);
        };
    }

    _tick() {
        const remaining = this.getRemaining();
        this.listeners.forEach(fn => fn(remaining, this.getFormatted()));

        if (remaining <= 0 && !this.isExpired) {
            this.isExpired = true;
            this.stop();
            this.onExpireCallbacks.forEach(fn => fn());
        }
    }
}

export const timerManager = new TimerManager();
export default timerManager;
