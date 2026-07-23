export {
  calcExecutionScore,
  calcWeeklyScore,
  calcStreak,
  findActiveSkill,
  findMostNeglected,
  computeAllInsights,
} from './engine';

export type { DashboardInsights } from './engine';

export { searchAll } from './search';
export type { SearchResult } from './search';

export { generateSmartNotifications } from './notifications';
export type { SmartNotification } from './notifications';

export {
  generateDailySummary,
  generateWeeklySummary,
  generateMonthlySummary,
} from './summaries';
export type { ProductivitySummary } from './summaries';

export {
  saveToLocalStorage,
  loadFromLocalStorage,
  removeFromLocalStorage,
  clearAllLocalStorage,
  persistAllStores,
  restoreAllStores,
  getLocalStorageSize,
} from './storage';
