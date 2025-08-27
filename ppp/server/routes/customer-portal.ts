import { Router } from "express";
import { z } from "zod";
import { storage } from "../storage";
import { reportGenerator } from "../report-generator";

const router = Router();

// Schema for customer authentication
const customerAuthSchema = z.object({
  run: z.string().min(7, "RUN debe tener al menos 7 caracteres"),
  phone: z.string().min(8, "Teléfono debe tener al menos 8 caracteres")
});

// Schema for report submission
const reportSubmissionSchema = z.object({
  templateId: z.string().min(1, "Template ID es requerido"),
  data: z.record(z.any()),
  customerRun: z.string().min(7, "RUN del cliente es requerido")
});

// Authenticate customer (simplified - in production would need proper auth)
router.post('/auth', async (req, res) => {
  try {
    const { run, phone } = customerAuthSchema.parse(req.body);
    
    // Find customer by RUN and phone
    const customers = await storage.getAllCustomers();
    const customer = customers.find(c => 
      c.run === run && c.phone === phone
    );
    
    if (!customer) {
      return res.status(401).json({ 
        error: "Cliente no encontrado. Verifique su RUN y teléfono." 
      });
    }

    // In a real implementation, you'd generate a proper session token
    res.json({ 
      success: true, 
      customer: {
        id: customer.id,
        name: `${customer.firstName} ${customer.firstLastName}`,
        run: customer.run
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors[0].message });
    }
    console.error('Customer auth error:', error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// Get public report templates (available to customers)
router.get('/templates', async (req, res) => {
  try {
    const templates = await storage.getAllReportTemplates();
    
    // Only return basic template info for customer portal
    const publicTemplates = templates.map(template => ({
      id: template.id,
      name: template.name,
      type: template.type,
      fields: JSON.parse(template.fields),
      isActive: template.isActive
    }));
    
    res.json(publicTemplates);
  } catch (error) {
    console.error('Error fetching templates:', error);
    res.status(500).json({ error: "Error al obtener plantillas" });
  }
});

// Submit customer report
router.post('/submit-report', async (req, res) => {
  try {
    const { templateId, data, customerRun } = reportSubmissionSchema.parse(req.body);
    
    // Find customer
    const customers = await storage.getAllCustomers();
    const customer = customers.find(c => c.run === customerRun);
    
    if (!customer) {
      return res.status(404).json({ error: "Cliente no encontrado" });
    }

    // Get template
    const template = await storage.getReportTemplate(templateId);
    if (!template) {
      return res.status(404).json({ error: "Plantilla no encontrada" });
    }

    // Get customer's vehicle (use first one if multiple)
    const vehicles = await storage.getVehiclesByCustomer(customer.id);
    const vehicle = vehicles[0];
    
    if (!vehicle) {
      return res.status(400).json({ 
        error: "No se encontró vehículo asociado al cliente" 
      });
    }

    // Create report
    const report = await storage.createReport({
      name: `${template.name} - ${customer.firstName} ${customer.firstLastName}`,
      type: template.type,
      workOrderId: null, // Customer portal reports don't need work order
      customerId: customer.id,
      vehicleId: vehicle.id,
      templateId: template.id,
      data: JSON.stringify(data),
      status: 'completed',
      generatedBy: customer.id // Using customer ID as generator for portal reports
    });

    // Generate HTML document
    const templateObj = {
      id: template.id,
      name: template.name,
      type: template.type,
      fields: JSON.parse(template.fields),
      htmlTemplate: template.template,
      isActive: template.isActive
    };

    const html = reportGenerator.generateHTML(templateObj, data);
    const filename = `report_${report.id}_${Date.now()}`;
    const filePath = await reportGenerator.generatePDF(html, filename);
    
    // Update report with file path
    await storage.updateReport(report.id, { filePath });

    res.json({ 
      success: true, 
      reportId: report.id,
      message: "Formulario enviado exitosamente. Su reporte ha sido generado." 
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors[0].message });
    }
    console.error('Report submission error:', error);
    res.status(500).json({ error: "Error al procesar el formulario" });
  }
});

// Get customer reports
router.get('/reports/:customerRun', async (req, res) => {
  try {
    const { customerRun } = req.params;
    
    // Find customer
    const customers = await storage.getAllCustomers();
    const customer = customers.find(c => c.run === customerRun);
    
    if (!customer) {
      return res.status(404).json({ error: "Cliente no encontrado" });
    }

    // Get all reports for this customer
    const allReports = await storage.getAllReports();
    const customerReports = allReports.filter(r => r.customerId === customer.id);
    
    res.json(customerReports);
  } catch (error) {
    console.error('Error fetching customer reports:', error);
    res.status(500).json({ error: "Error al obtener reportes" });
  }
});

// Download report file
router.get('/download/:reportId', async (req, res) => {
  try {
    const { reportId } = req.params;
    const report = await storage.getReport(reportId);
    
    if (!report || !report.filePath) {
      return res.status(404).json({ error: "Reporte no encontrado" });
    }

    // In a real implementation, you would serve the actual file
    // For now, just return the HTML content
    res.setHeader('Content-Type', 'text/html');
    res.setHeader('Content-Disposition', `attachment; filename="report_${reportId}.html"`);
    
    // This would read the actual file in production
    res.send(`<h1>Reporte ${reportId}</h1><p>Contenido del reporte aquí...</p>`);
  } catch (error) {
    console.error('Error downloading report:', error);
    res.status(500).json({ error: "Error al descargar reporte" });
  }
});

export default router;