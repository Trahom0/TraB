export class PerformanceMonitor {
  private static metrics: Map<string, number[]> = new Map();

  static startMeasure(label: string) {
    performance.mark(`${label}-start`);
  }

  static endMeasure(label: string) {
    performance.mark(`${label}-end`);
    try {
      performance.measure(label, `${label}-start`, `${label}-end`);
      const measure = performance.getEntriesByName(label)[0];
      if (!this.metrics.has(label)) {
        this.metrics.set(label, []);
      }
      this.metrics.get(label)!.push(measure.duration);
      if (import.meta.env.DEV && measure.duration > 1000) {
        console.warn(`⚠️ Slow operation: ${label} took ${measure.duration.toFixed(2)}ms`);
      }
      performance.clearMarks(`${label}-start`);
      performance.clearMarks(`${label}-end`);
      performance.clearMeasures(label);
    } catch (error) {
      console.error("Performance measurement error:", error);
    }
  }

  static getAverageTime(label: string): number {
    const times = this.metrics.get(label) || [];
    if (times.length === 0) return 0;
    return times.reduce((a, b) => a + b, 0) / times.length;
  }
}
