const STORAGE_KEY = 'voiddrift_high_scores_v1';
const MAX_ENTRIES = 5;

export class HighScores {
  constructor() {
    this.entries = this._load();
  }

  _load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.slice(0, MAX_ENTRIES) : [];
    } catch (_err) {
      return [];
    }
  }

  _save() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.entries));
    } catch (_err) {
      // Ignore storage quota or private mode errors
    }
  }

  getBest() {
    return this.entries.length > 0 ? this.entries[0].score : 0;
  }

  record(score, wave) {
    if (!score || score <= 0) return false;
    const previousBest = this.getBest();
    this.entries.push({
      score: Math.floor(score),
      wave: wave || 1,
      date: new Date().toISOString().slice(0, 10)
    });
    this.entries.sort((a, b) => b.score - a.score);
    if (this.entries.length > MAX_ENTRIES) {
      this.entries.length = MAX_ENTRIES;
    }
    this._save();
    return score > previousBest;
  }
}
