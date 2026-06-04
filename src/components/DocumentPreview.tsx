import React from 'react';
import { Download, FileSpreadsheet, FileText, Presentation, FilePieChart, RefreshCw, Edit2 } from 'lucide-react';
import { AnyDocSchema, SpreadsheetSchema, WordDocSchema, PresentationSchema, PDFSchema } from '../types/documents';

interface DocumentPreviewProps {
  schema: AnyDocSchema;
  onDownload: () => void;
  onRegenerate: () => void;
  onEdit: () => void;
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({ schema, onDownload, onRegenerate, onEdit }) => {
  const renderSpreadsheet = (s: SpreadsheetSchema) => (
    <div className="space-y-6">
      {s.sheets.map(sheet => (
        <div key={sheet.name} className="overflow-hidden border border-[var(--color-border-dim)] rounded-xl bg-[var(--color-bg-primary)]">
          <div className="px-4 py-2 bg-[var(--color-bg-secondary)] border-b border-[var(--color-border-dim)] flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
            <span className="text-sm font-bold text-[var(--color-text-primary)]">{sheet.name}</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr>
                  {sheet.columns.map(col => (
                    <th key={col} className="px-4 py-2 text-[11px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/30">{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sheet.rows.slice(0, 10).map((row, i) => (
                  <tr key={i} className="hover:bg-[var(--color-bg-secondary)]/50 transition-colors">
                    {row.map((cell, j) => (
                      <td key={j} className="px-4 py-2 text-sm text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] whitespace-nowrap">{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {sheet.rows.length > 10 && (
              <div className="px-4 py-3 text-center text-[11px] text-[var(--color-text-tertiary)] font-bold italic tracking-wide">
                Showing first 10 rows of {sheet.rows.length} total rows
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  const renderWordDoc = (s: WordDocSchema) => (
    <div className="p-8 max-w-2xl mx-auto bg-white dark:bg-zinc-900 border border-[var(--color-border-dim)] rounded-xl shadow-sm text-[var(--color-text-primary)] min-h-[400px]">
      <h1 className="text-3xl font-bold mb-8 text-center border-b pb-4">{s.title}</h1>
      <div className="space-y-6">
        {s.sections.map((section, i) => (
          <div key={i}>
            {section.heading && (
              <h2 className={`${section.level === 1 ? 'text-xl' : 'text-lg'} font-bold mb-2 text-[var(--color-accent)]`}>
                {section.heading}
              </h2>
            )}
            <div className="text-[15px] leading-relaxed opacity-90">
              {Array.isArray(section.content) ? (
                <ul className="list-disc pl-5 space-y-1">
                  {section.content.map((c, j) => <li key={j}>{c}</li>)}
                </ul>
              ) : (
                <p>{section.content}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderPresentation = (s: PresentationSchema) => (
    <div className="flex flex-col gap-8">
      {s.slides.map((slide, i) => (
        <div key={i} className="aspect-video w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl overflow-hidden shadow-lg p-12 transition-transform hover:scale-[1.01]">
          <div className="flex flex-col h-full bg-white dark:bg-black rounded-lg p-8 border border-[var(--color-border-dim)]">
             <h3 className="text-3xl font-black mb-4 text-[var(--color-text-primary)] tracking-tight">
               {slide.title}
             </h3>
             {slide.subtitle && <p className="text-lg text-[var(--color-text-tertiary)] mb-6 font-bold">{slide.subtitle}</p>}
             <ul className="list-disc pl-6 space-y-4 text-xl">
               {slide.content.map((c, j) => (
                 <li key={j} className="text-[var(--color-text-primary)] font-medium leading-tight">{c}</li>
               ))}
             </ul>
             {slide.notes && (
               <div className="mt-auto pt-4 border-t border-[var(--color-border-dim)] opacity-40 text-[10px] font-mono italic">
                 Speaker Notes: {slide.notes}
               </div>
             )}
          </div>
        </div>
      ))}
    </div>
  );

  const renderPDF = (s: PDFSchema) => (
    <div className="max-w-3xl mx-auto p-12 bg-white text-black min-h-[600px] shadow-2xl rounded-sm font-serif">
      <div className="flex justify-between border-b-2 border-black pb-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold uppercase tracking-tighter italic">{s.title}</h1>
        </div>
        {s.header && (
           <div className="text-right">
             <div className="font-bold uppercase text-xs">{s.header.companyName}</div>
             {s.header.address && <div className="text-[10px] opacity-70 w-32 ml-auto">{s.header.address}</div>}
           </div>
        )}
      </div>
      
      <div className="space-y-8">
        {s.body.map((item, i) => (
          <div key={i}>
            {item.type === 'heading' && <h3 className="text-lg font-bold uppercase border-b border-black/10 mb-2">{item.data}</h3>}
            {item.type === 'text' && <p className="text-sm leading-relaxed">{item.data}</p>}
            {item.type === 'table' && (
              <table className="w-full text-xs text-left border-collapse mt-4">
                <thead>
                  <tr className="border-b-2 border-black">
                    {item.data.headers.map((h: string) => <th key={h} className="py-2 font-bold uppercase">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {item.data.rows.map((row: string[], j: number) => (
                    <tr key={j} className="border-b border-black/10">
                      {row.map((cell, k) => <td key={k} className="py-2">{cell}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ))}
      </div>
      
      {s.footer && (
        <div className="mt-auto pt-12 text-center text-[10px] border-t border-black/5 opacity-50 italic">
          {s.footer}
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-[var(--color-bg-secondary)]/30 backdrop-blur-sm rounded-2xl border border-[var(--color-border-strong)] overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-primary)]/80 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--color-accent)]/10 flex items-center justify-center text-[var(--color-accent)]">
            {schema.type === 'spreadsheet' && <FileSpreadsheet className="w-5 h-5" />}
            {schema.type === 'document' && <FileText className="w-5 h-5" />}
            {schema.type === 'presentation' && <Presentation className="w-5 h-5" />}
            {schema.type === 'pdf' && <FilePieChart className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="text-[14px] font-black uppercase tracking-[0.1em] text-[var(--color-text-primary)]">
              {schema.fileName}
            </h2>
            <div className="flex items-center gap-2 text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-widest">
              <span>{schema.type} generated</span>
              <span className="w-1 h-1 rounded-full bg-[var(--color-border-dim)]" />
              <span>Ready for export</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={onEdit} 
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[var(--color-text-primary)] text-xs font-bold hover:bg-[var(--color-bg-primary)] transition-all"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit</span>
          </button>
          <button 
            onClick={onRegenerate}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] text-[var(--color-text-primary)] text-xs font-bold hover:bg-[var(--color-bg-primary)] transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Regenerate</span>
          </button>
          <button 
            onClick={onDownload}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--color-accent)] text-white text-xs font-bold hover:opacity-90 transition-all shadow-lg shadow-[var(--color-accent)]/20"
          >
            <Download className="w-4 h-4" />
            <span>Download</span>
          </button>
        </div>
      </div>

      {/* Preview Area */}
      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        {schema.type === 'spreadsheet' && renderSpreadsheet(schema as SpreadsheetSchema)}
        {schema.type === 'document' && renderWordDoc(schema as WordDocSchema)}
        {schema.type === 'presentation' && renderPresentation(schema as PresentationSchema)}
        {schema.type === 'pdf' && renderPDF(schema as PDFSchema)}
      </div>

      {/* Footer Meta */}
      <div className="px-6 py-3 border-t border-[var(--color-border-dim)] bg-[var(--color-bg-primary)]/50 flex items-center justify-between text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-widest">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Engineered by EDYA Document Intelligence</span>
          </div>
        </div>
        <span>Security Scanned & Verified</span>
      </div>
    </div>
  );
};
