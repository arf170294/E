import ExcelJS from 'exceljs';
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, HeadingLevel, WidthType } from 'docx';
import PptxGenJS from 'pptxgenjs';
import PDFDocument from 'pdfkit';
import { SpreadsheetSchema, WordDocSchema, PresentationSchema, PDFSchema } from '../src/types/documents';

export class DocumentGenerator {
  
  static async generateSpreadsheet(schema: SpreadsheetSchema): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    
    for (const sheetSchema of schema.sheets) {
      const worksheet = workbook.addWorksheet(sheetSchema.name);
      
      // Add columns
      worksheet.columns = sheetSchema.columns.map(col => ({ header: col, key: col, width: 20 }));
      
      // Add rows
      worksheet.addRows(sheetSchema.rows);
      
      // Apply basic styling to header
      worksheet.getRow(1).font = { bold: true };
      
      // Add formulas
      if (sheetSchema.formulas) {
        for (const f of sheetSchema.formulas) {
          worksheet.getCell(f.cell).value = { formula: f.formula, result: 0 };
        }
      }
    }
    
    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }

  static async generateWordDoc(schema: WordDocSchema): Promise<Buffer> {
    const sections = schema.sections.map(section => {
      const children: any[] = [];
      
      if (section.heading) {
        children.push(new Paragraph({
          text: section.heading,
          heading: section.level === 1 ? HeadingLevel.HEADING_1 : HeadingLevel.HEADING_2,
          spacing: { after: 200 }
        }));
      }
      
      if (Array.isArray(section.content)) {
        section.content.forEach(text => {
          children.push(new Paragraph({
            children: [new TextRun(text)],
            spacing: { after: 120 }
          }));
        });
      } else if (typeof section.content === 'string') {
        children.push(new Paragraph({
          children: [new TextRun(section.content)],
          spacing: { after: 120 }
        }));
      }

      if (section.type === 'table' && section.tableData) {
        const rows = [
          new TableRow({
            children: section.tableData.headers.map(h => new TableCell({
              children: [new Paragraph({ text: h, bullet: { level: 0 } })],
              width: { size: 100 / section.tableData!.headers.length, type: WidthType.PERCENTAGE }
            }))
          }),
          ...section.tableData.rows.map(row => new TableRow({
            children: row.map(cell => new TableCell({
              children: [new Paragraph(cell)]
            }))
          }))
        ];
        children.push(new Table({ rows }));
      }
      
      return { children };
    });

    const doc = new Document({ sections });
    const buffer = await Packer.toBuffer(doc);
    return Buffer.from(buffer);
  }

  static async generatePresentation(schema: PresentationSchema): Promise<Buffer> {
    const pres = new PptxGenJS();
    
    // Set Title
    pres.title = schema.title;

    for (const slideSchema of schema.slides) {
      const slide = pres.addSlide();
      
      slide.addText(slideSchema.title, {
        x: 0.5, y: 0.5, w: '90%', h: 1, 
        fontSize: 32, bold: true, color: '363636'
      });

      if (slideSchema.subtitle) {
        slide.addText(slideSchema.subtitle, {
          x: 0.5, y: 1.2, w: '90%', h: 0.5,
          fontSize: 20, color: '666666'
        });
      }

      const contentY = slideSchema.subtitle ? 2.0 : 1.5;
      slide.addText(slideSchema.content.join('\n'), {
        x: 0.5, y: contentY, w: '90%', h: 4,
        fontSize: 18, color: '000000', bullet: true
      });

      if (slideSchema.notes) {
        slide.addNotes(slideSchema.notes);
      }
    }

    const buffer = await pres.write('nodebuffer' as any);
    return Buffer.from(buffer as any);
  }

  static async generatePDF(schema: PDFSchema): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];
      const doc = new PDFDocument({ margin: 50 });
      
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header
      doc.fontSize(20).text(schema.title, { align: 'center' });
      doc.moveDown();

      if (schema.header) {
        doc.fontSize(12).text(schema.header.companyName, { align: 'right' });
        if (schema.header.address) doc.text(schema.header.address, { align: 'right' });
        doc.moveDown();
      }

      // Body
      for (const item of schema.body) {
        if (item.type === 'heading') {
          doc.fontSize(16).text(item.data, { underline: true });
          doc.moveDown(0.5);
        } else if (item.type === 'text') {
          doc.fontSize(12).text(item.data);
          doc.moveDown();
        } else if (item.type === 'table') {
          // Simple table rendering
          const { headers, rows } = item.data;
          doc.fontSize(12).font('Helvetica-Bold');
          headers.forEach((h: string, i: number) => doc.text(h, 50 + (i * 100), doc.y, { width: 90, continued: i < headers.length - 1 }));
          doc.moveDown();
          doc.font('Helvetica');
          rows.forEach((row: string[]) => {
            row.forEach((cell, i) => doc.text(cell, 50 + (i * 100), doc.y, { width: 90, continued: i < row.length - 1 }));
            doc.moveDown();
          });
        }
      }

      if (schema.footer) {
        doc.fontSize(10).text(schema.footer, 50, 700, { align: 'center', width: 500 });
      }

      doc.end();
    });
  }
}
