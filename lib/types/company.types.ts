export interface Company {
    id: string;
    name: string;
    industry: string;
    size: string;
    website?: string;
    description?: string;
    uploadedFiles: CompanyFile[];
}

export interface CompanyFile {
    id: string;
    name: string;
    type: 'pdf' | 'csv';
    size: number;
    uploadDate: string;
    status: 'processing' | 'completed' | 'error';
}

export interface CSVDataPreview {
    headers: string[];
    rows: any[][];
}
