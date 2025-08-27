import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';

// Types for report generation
export interface ReportField {
  id: string;
  type: 'text' | 'number' | 'date' | 'textarea' | 'select' | 'checkbox' | 'image';
  label: string;
  required?: boolean;
  options?: string[]; // For select fields
  placeholder?: string;
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
}

export interface ReportTemplate {
  id: string;
  name: string;
  type: string;
  fields: ReportField[];
  htmlTemplate: string;
  isActive: boolean;
}

export interface ReportData {
  [key: string]: any;
}

export class ReportGenerator {
  private outputDir: string;

  constructor() {
    this.outputDir = join(process.cwd(), 'generated_reports');
    if (!existsSync(this.outputDir)) {
      mkdirSync(this.outputDir, { recursive: true });
    }
  }

  // Generate HTML from template and data
  generateHTML(template: ReportTemplate, data: ReportData): string {
    let html = template.htmlTemplate;

    // Replace placeholders with actual data
    template.fields.forEach(field => {
      const placeholder = `{{${field.id}}}`;
      const value = data[field.id] || '';
      
      // Format value based on field type
      let formattedValue = '';
      
      switch (field.type) {
        case 'date':
          formattedValue = value ? new Date(value).toLocaleDateString('es-CL') : '';
          break;
        case 'checkbox':
          formattedValue = value ? '☑' : '☐';
          break;
        case 'number':
          formattedValue = value ? Number(value).toLocaleString('es-CL') : '0';
          break;
        case 'textarea':
          formattedValue = value ? value.replace(/\n/g, '<br>') : '';
          break;
        default:
          formattedValue = String(value || '');
      }
      
      html = html.replace(new RegExp(placeholder, 'g'), formattedValue);
    });

    // Add current date and time
    html = html.replace(/{{current_date}}/g, new Date().toLocaleDateString('es-CL'));
    html = html.replace(/{{current_time}}/g, new Date().toLocaleTimeString('es-CL'));

    return html;
  }

  // Generate PDF using Puppeteer (placeholder - would need puppeteer package)
  async generatePDF(html: string, filename: string): Promise<string> {
    // This is a placeholder implementation
    // In a real implementation, you would use Puppeteer or similar library
    const pdfPath = join(this.outputDir, `${filename}.pdf`);
    
    // For now, just save the HTML
    writeFileSync(pdfPath.replace('.pdf', '.html'), html);
    
    return pdfPath;
  }

  // Generate Word document (placeholder - would need docx package)
  async generateWord(template: ReportTemplate, data: ReportData, filename: string): Promise<string> {
    // This is a placeholder implementation
    // In a real implementation, you would use docx library
    const wordPath = join(this.outputDir, `${filename}.docx`);
    
    // Generate HTML version for now
    const html = this.generateHTML(template, data);
    writeFileSync(wordPath.replace('.docx', '.html'), html);
    
    return wordPath;
  }

  // Create default inspection report template
  createInspectionTemplate(): ReportTemplate {
    return {
      id: 'inspection-template',
      name: 'Informe de Inspección Vehicular',
      type: 'inspection',
      isActive: true,
      fields: [
        { id: 'customer_name', type: 'text', label: 'Nombre del Cliente', required: true },
        { id: 'vehicle_plate', type: 'text', label: 'Patente del Vehículo', required: true },
        { id: 'vehicle_brand', type: 'text', label: 'Marca', required: true },
        { id: 'vehicle_model', type: 'text', label: 'Modelo', required: true },
        { id: 'vehicle_year', type: 'number', label: 'Año', required: true },
        { id: 'inspection_date', type: 'date', label: 'Fecha de Inspección', required: true },
        { id: 'mileage', type: 'number', label: 'Kilometraje', required: true },
        
        // Inspection items
        { id: 'engine_condition', type: 'select', label: 'Estado del Motor', 
          options: ['Excelente', 'Bueno', 'Regular', 'Malo'], required: true },
        { id: 'brake_condition', type: 'select', label: 'Estado de Frenos', 
          options: ['Excelente', 'Bueno', 'Regular', 'Malo'], required: true },
        { id: 'tire_condition', type: 'select', label: 'Estado de Neumáticos', 
          options: ['Excelente', 'Bueno', 'Regular', 'Malo'], required: true },
        { id: 'battery_condition', type: 'select', label: 'Estado de Batería', 
          options: ['Excelente', 'Bueno', 'Regular', 'Malo'], required: true },
        { id: 'lights_working', type: 'checkbox', label: 'Luces Funcionando' },
        { id: 'air_conditioning', type: 'checkbox', label: 'Aire Acondicionado Funcionando' },
        
        { id: 'general_observations', type: 'textarea', label: 'Observaciones Generales', 
          placeholder: 'Describa cualquier problema o recomendación...' },
        { id: 'recommended_services', type: 'textarea', label: 'Servicios Recomendados' },
        { id: 'next_inspection', type: 'date', label: 'Próxima Inspección Recomendada' },
        { id: 'inspector_name', type: 'text', label: 'Nombre del Inspector', required: true }
      ],
      htmlTemplate: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <title>Informe de Inspección Vehicular</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.6; }
            .header { text-align: center; border-bottom: 3px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
            .section { margin-bottom: 25px; }
            .field-group { display: flex; margin-bottom: 10px; }
            .field-label { font-weight: bold; min-width: 200px; }
            .field-value { flex: 1; }
            .observations { background-color: #f5f5f5; padding: 15px; border-left: 4px solid #007bff; }
            .footer { margin-top: 30px; border-top: 1px solid #ccc; padding-top: 20px; text-align: center; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
            th { background-color: #f2f2f2; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>INFORME DE INSPECCIÓN VEHICULAR</h1>
            <h2>TallerPro - Taller Especializado</h2>
            <p>Fecha de Generación: {{current_date}}</p>
          </div>

          <div class="section">
            <h3>DATOS DEL CLIENTE Y VEHÍCULO</h3>
            <div class="field-group">
              <div class="field-label">Cliente:</div>
              <div class="field-value">{{customer_name}}</div>
            </div>
            <div class="field-group">
              <div class="field-label">Patente:</div>
              <div class="field-value">{{vehicle_plate}}</div>
            </div>
            <div class="field-group">
              <div class="field-label">Marca:</div>
              <div class="field-value">{{vehicle_brand}}</div>
            </div>
            <div class="field-group">
              <div class="field-label">Modelo:</div>
              <div class="field-value">{{vehicle_model}}</div>
            </div>
            <div class="field-group">
              <div class="field-label">Año:</div>
              <div class="field-value">{{vehicle_year}}</div>
            </div>
            <div class="field-group">
              <div class="field-label">Kilometraje:</div>
              <div class="field-value">{{mileage}} km</div>
            </div>
            <div class="field-group">
              <div class="field-label">Fecha de Inspección:</div>
              <div class="field-value">{{inspection_date}}</div>
            </div>
          </div>

          <div class="section">
            <h3>RESULTADOS DE LA INSPECCIÓN</h3>
            <table>
              <tr>
                <th>Componente</th>
                <th>Estado</th>
              </tr>
              <tr>
                <td>Motor</td>
                <td>{{engine_condition}}</td>
              </tr>
              <tr>
                <td>Sistema de Frenos</td>
                <td>{{brake_condition}}</td>
              </tr>
              <tr>
                <td>Neumáticos</td>
                <td>{{tire_condition}}</td>
              </tr>
              <tr>
                <td>Batería</td>
                <td>{{battery_condition}}</td>
              </tr>
              <tr>
                <td>Sistema de Luces</td>
                <td>{{lights_working}} Funcionando</td>
              </tr>
              <tr>
                <td>Aire Acondicionado</td>
                <td>{{air_conditioning}} Funcionando</td>
              </tr>
            </table>
          </div>

          <div class="section observations">
            <h3>OBSERVACIONES GENERALES</h3>
            <p>{{general_observations}}</p>
          </div>

          <div class="section observations">
            <h3>SERVICIOS RECOMENDADOS</h3>
            <p>{{recommended_services}}</p>
          </div>

          <div class="section">
            <div class="field-group">
              <div class="field-label">Próxima Inspección:</div>
              <div class="field-value">{{next_inspection}}</div>
            </div>
          </div>

          <div class="footer">
            <p><strong>Inspector:</strong> {{inspector_name}}</p>
            <p>Este informe ha sido generado automáticamente por el Sistema TallerPro</p>
            <p>Para consultas, contáctenos al teléfono: +56 2 2345 6789</p>
          </div>
        </body>
        </html>
      `
    };
  }

  // Create estimate template
  createEstimateTemplate(): ReportTemplate {
    return {
      id: 'estimate-template',
      name: 'Cotización de Servicios',
      type: 'estimate',
      isActive: true,
      fields: [
        { id: 'customer_name', type: 'text', label: 'Nombre del Cliente', required: true },
        { id: 'customer_email', type: 'text', label: 'Email del Cliente' },
        { id: 'customer_phone', type: 'text', label: 'Teléfono del Cliente', required: true },
        { id: 'vehicle_plate', type: 'text', label: 'Patente del Vehículo', required: true },
        { id: 'vehicle_info', type: 'text', label: 'Marca, Modelo, Año', required: true },
        { id: 'service_description', type: 'textarea', label: 'Descripción del Servicio', required: true },
        { id: 'labor_hours', type: 'number', label: 'Horas de Trabajo Estimadas', required: true },
        { id: 'labor_rate', type: 'number', label: 'Tarifa por Hora', required: true },
        { id: 'parts_cost', type: 'number', label: 'Costo de Repuestos', required: true },
        { id: 'additional_costs', type: 'number', label: 'Costos Adicionales' },
        { id: 'discount_percentage', type: 'number', label: 'Descuento (%)' },
        { id: 'valid_until', type: 'date', label: 'Válido Hasta', required: true },
        { id: 'estimated_days', type: 'number', label: 'Días Estimados de Trabajo', required: true },
        { id: 'warranty_period', type: 'text', label: 'Período de Garantía' },
        { id: 'terms_conditions', type: 'textarea', label: 'Términos y Condiciones' }
      ],
      htmlTemplate: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <title>Cotización de Servicios</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.6; }
            .header { text-align: center; border-bottom: 3px solid #007bff; padding-bottom: 20px; margin-bottom: 30px; }
            .section { margin-bottom: 25px; }
            .field-group { display: flex; margin-bottom: 10px; }
            .field-label { font-weight: bold; min-width: 200px; }
            .field-value { flex: 1; }
            .cost-breakdown { background-color: #f8f9fa; padding: 20px; border: 1px solid #dee2e6; }
            .total-section { background-color: #007bff; color: white; padding: 15px; text-align: center; margin: 20px 0; }
            .footer { margin-top: 30px; border-top: 1px solid #ccc; padding-top: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>COTIZACIÓN DE SERVICIOS</h1>
            <h2>TallerPro - Taller Especializado</h2>
            <p>Fecha: {{current_date}}</p>
          </div>

          <div class="section">
            <h3>DATOS DEL CLIENTE</h3>
            <div class="field-group">
              <div class="field-label">Cliente:</div>
              <div class="field-value">{{customer_name}}</div>
            </div>
            <div class="field-group">
              <div class="field-label">Email:</div>
              <div class="field-value">{{customer_email}}</div>
            </div>
            <div class="field-group">
              <div class="field-label">Teléfono:</div>
              <div class="field-value">{{customer_phone}}</div>
            </div>
            <div class="field-group">
              <div class="field-label">Vehículo:</div>
              <div class="field-value">{{vehicle_info}} - Patente: {{vehicle_plate}}</div>
            </div>
          </div>

          <div class="section">
            <h3>DESCRIPCIÓN DEL SERVICIO</h3>
            <p>{{service_description}}</p>
          </div>

          <div class="cost-breakdown">
            <h3>DESGLOSE DE COSTOS</h3>
            <div class="field-group">
              <div class="field-label">Horas de Trabajo:</div>
              <div class="field-value">{{labor_hours}} hrs × ${{labor_rate}} = $<span id="labor_total"></span></div>
            </div>
            <div class="field-group">
              <div class="field-label">Costo de Repuestos:</div>
              <div class="field-value">${{parts_cost}}</div>
            </div>
            <div class="field-group">
              <div class="field-label">Costos Adicionales:</div>
              <div class="field-value">${{additional_costs}}</div>
            </div>
            <hr>
            <div class="field-group">
              <div class="field-label">Subtotal:</div>
              <div class="field-value">$<span id="subtotal"></span></div>
            </div>
            <div class="field-group">
              <div class="field-label">Descuento ({{discount_percentage}}%):</div>
              <div class="field-value">-$<span id="discount"></span></div>
            </div>
          </div>

          <div class="total-section">
            <h2>TOTAL: $<span id="final_total"></span></h2>
          </div>

          <div class="section">
            <h3>INFORMACIÓN ADICIONAL</h3>
            <div class="field-group">
              <div class="field-label">Tiempo Estimado:</div>
              <div class="field-value">{{estimated_days}} días hábiles</div>
            </div>
            <div class="field-group">
              <div class="field-label">Garantía:</div>
              <div class="field-value">{{warranty_period}}</div>
            </div>
            <div class="field-group">
              <div class="field-label">Cotización Válida Hasta:</div>
              <div class="field-value">{{valid_until}}</div>
            </div>
          </div>

          <div class="section">
            <h3>TÉRMINOS Y CONDICIONES</h3>
            <p>{{terms_conditions}}</p>
          </div>

          <div class="footer">
            <p>Para aceptar esta cotización, contacte con nosotros.</p>
            <p>Teléfono: +56 2 2345 6789 | Email: cotizaciones@tallerpro.com</p>
            <p>Dirección: Av. Principal 123, Santiago, Chile</p>
          </div>

          <script>
            // Calculate totals (this would be done server-side in real implementation)
            const laborHours = parseFloat('{{labor_hours}}') || 0;
            const laborRate = parseFloat('{{labor_rate}}') || 0;
            const partsCost = parseFloat('{{parts_cost}}') || 0;
            const additionalCosts = parseFloat('{{additional_costs}}') || 0;
            const discountPercentage = parseFloat('{{discount_percentage}}') || 0;
            
            const laborTotal = laborHours * laborRate;
            const subtotal = laborTotal + partsCost + additionalCosts;
            const discount = subtotal * (discountPercentage / 100);
            const finalTotal = subtotal - discount;
            
            document.getElementById('labor_total').textContent = laborTotal.toLocaleString();
            document.getElementById('subtotal').textContent = subtotal.toLocaleString();
            document.getElementById('discount').textContent = discount.toLocaleString();
            document.getElementById('final_total').textContent = finalTotal.toLocaleString();
          </script>
        </body>
        </html>
      `
    };
  }
}

export const reportGenerator = new ReportGenerator();