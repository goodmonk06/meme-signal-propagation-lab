// Export adapter interface for data export

export type ExportFormat = 'csv' | 'json' | 'parquet';

export interface ExportOptions {
  format: ExportFormat;
  filters?: Record<string, unknown>;
  filename?: string;
}

export interface ExportResult {
  url?: string;
  data?: string | Buffer;
  rowCount: number;
}

export interface IExportAdapter {
  export(data: any[], options: ExportOptions): Promise<ExportResult>;
}

// In-memory implementation (returns data directly)
export class InMemoryExportAdapter implements IExportAdapter {
  async export(data: any[], options: ExportOptions): Promise<ExportResult> {
    const { format } = options;

    let exportedData: string;

    switch (format) {
      case 'json':
        exportedData = JSON.stringify(data, null, 2);
        break;

      case 'csv':
        exportedData = this.convertToCSV(data);
        break;

      case 'parquet':
        throw new Error('Parquet export not implemented in-memory adapter');

      default:
        throw new Error(`Unsupported export format: ${format}`);
    }

    return {
      data: exportedData,
      rowCount: data.length,
    };
  }

  private convertToCSV(data: any[]): string {
    if (data.length === 0) return '';

    const headers = Object.keys(data[0]);
    const rows = data.map((row) =>
      headers.map((header) => JSON.stringify(row[header] ?? '')).join(',')
    );

    return [headers.join(','), ...rows].join('\n');
  }
}

// S3/Cloud storage implementation (stub)
export class CloudStorageExportAdapter implements IExportAdapter {
  constructor(private bucketName: string, private baseUrl: string) {}

  async export(data: any[], options: ExportOptions): Promise<ExportResult> {
    // In production, this would upload to S3/GCS/Azure Blob
    const filename = options.filename || `export-${Date.now()}.${options.format}`;

    // Simulate export
    const inMemory = new InMemoryExportAdapter();
    const result = await inMemory.export(data, options);

    // Simulated URL
    const url = `${this.baseUrl}/${this.bucketName}/${filename}`;

    console.log(`[CloudStorageExport] Would upload to: ${url}`);

    return {
      url,
      rowCount: result.rowCount,
    };
  }
}

// Singleton instance
let exportAdapter: IExportAdapter = new InMemoryExportAdapter();

export const setExportAdapter = (adapter: IExportAdapter) => {
  exportAdapter = adapter;
};

export const getExportAdapter = (): IExportAdapter => {
  return exportAdapter;
};
