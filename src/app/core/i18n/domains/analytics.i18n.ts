import {
  EN_ANALYTICS_SHELL,
  ES_ANALYTICS_SHELL,
  AnalyticsShellI18n,
} from './analytics/analytics-shell.i18n';
import {
  EN_ANALYTICS_CHARTS,
  ES_ANALYTICS_CHARTS,
  AnalyticsChartsI18n,
} from './analytics/analytics-charts.i18n';
import {
  EN_ANALYTICS_INSIGHTS,
  ES_ANALYTICS_INSIGHTS,
  AnalyticsInsightsI18n,
} from './analytics/analytics-insights.i18n';

export interface AnalyticsI18n {
  stats: AnalyticsShellI18n & AnalyticsChartsI18n & AnalyticsInsightsI18n;
}

export const ES_ANALYTICS: AnalyticsI18n = {
  stats: {
    ...ES_ANALYTICS_SHELL,
    ...ES_ANALYTICS_CHARTS,
    ...ES_ANALYTICS_INSIGHTS,
  },
};

export const EN_ANALYTICS: AnalyticsI18n = {
  stats: {
    ...EN_ANALYTICS_SHELL,
    ...EN_ANALYTICS_CHARTS,
    ...EN_ANALYTICS_INSIGHTS,
  },
};
