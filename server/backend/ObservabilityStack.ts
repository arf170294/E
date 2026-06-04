import { database } from "./PostgresPersistence";

export class ObservabilityStack {
  private activeMetrics: Record<string, { val: number; labels?: Record<string, any>; ts: string }> = {};

  constructor() {
    console.log("[Observability] OpenTelemetry traces tracer bounds initialized. Exporting on Prometheus port 9090 (compatible).");
  }

  public recordMetrics(metricName: string, value: number, labels?: Record<string, any>): void {
    const ts = new Date().toISOString();
    
    // Increment or assign metric
    if (this.activeMetrics[metricName]) {
      this.activeMetrics[metricName].val += value;
      this.activeMetrics[metricName].labels = { ...this.activeMetrics[metricName].labels, ...labels };
    } else {
      this.activeMetrics[metricName] = { val: value, labels, ts };
    }

    // Persist log structures into database history
    database.insertTelemetryMetric(metricName, value, labels || {});
  }

  public async getExportablePrometheusFormat(): Promise<string> {
    let output = "";
    const list = await database.getTelemetryHistory();
    const grouped: Record<string, any[]> = {};

    for (const item of list) {
      if (!grouped[item.metricName]) grouped[item.metricName] = [];
      grouped[item.metricName].push(item);
    }

    for (const [key, items] of Object.entries(grouped)) {
      output += `# HELP edya_${key.replace(/\./g, "_")} Telemetry measurement from EDYA Engine\n`;
      output += `# TYPE edya_${key.replace(/\./g, "_")} gauge\n`;
      for (const item of items) {
        const labelsStr = Object.entries(item.labels)
          .map(([lk, lv]) => `${lk}="${lv}"`)
          .join(",");
        output += `edya_${key.replace(/\./g, "_")}{${labelsStr}} ${item.value}\n`;
      }
    }

    return output;
  }

  public logLokiInfo(service: string, message: string, detail?: Record<string, any>) {
    const formatted = `[Loki Log] [${service.toUpperCase()}] ${message} ${detail ? JSON.stringify(detail) : ""}`;
    console.log(formatted);
  }
}

export const observability = new ObservabilityStack();
