import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { FileText, Download, Eye, Send } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface ReportField {
  id: string;
  type: 'text' | 'number' | 'date' | 'textarea' | 'select' | 'checkbox';
  label: string;
  required?: boolean;
  options?: string[];
  placeholder?: string;
}

interface ReportTemplate {
  id: string;
  name: string;
  type: string;
  fields: ReportField[];
  isActive: boolean;
}

interface CustomerReport {
  id: string;
  name: string;
  type: string;
  templateId: string;
  customerId: string;
  vehicleId: string;
  status: string;
  data: Record<string, any>;
  filePath?: string;
  createdAt: string;
  updatedAt: string;
}

export function CustomerPortalPage() {
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [customerInfo, setCustomerInfo] = useState({ run: "", phone: "" });
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  const queryClient = useQueryClient();

  // Query for available templates
  const { data: templates = [] } = useQuery<ReportTemplate[]>({
    queryKey: ['/api/report-templates/public'],
    enabled: true
  });

  // Query for customer reports
  const { data: customerReports = [] } = useQuery<CustomerReport[]>({
    queryKey: ['/api/customer-reports', customerInfo.run],
    enabled: isAuthenticated && customerInfo.run.length > 0
  });

  // Mutation to authenticate customer
  const authenticateCustomer = useMutation({
    mutationFn: async (credentials: { run: string; phone: string }) => {
      const response = await fetch('/api/customer-portal/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });
      if (!response.ok) throw new Error('Authentication failed');
      return response.json();
    },
    onSuccess: (data) => {
      setIsAuthenticated(true);
      queryClient.invalidateQueries({ queryKey: ['/api/customer-reports'] });
    }
  });

  // Mutation to submit report
  const submitReport = useMutation({
    mutationFn: async (reportData: any) => {
      const response = await fetch('/api/customer-portal/submit-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reportData)
      });
      if (!response.ok) throw new Error('Submit failed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/customer-reports'] });
      setSelectedTemplate(null);
      setFormData({});
    }
  });

  const handleFieldChange = (fieldId: string, value: any) => {
    setFormData(prev => ({ ...prev, [fieldId]: value }));
  };

  const handleSubmitReport = async () => {
    if (!selectedTemplate) return;

    const reportData = {
      templateId: selectedTemplate.id,
      data: formData,
      customerRun: customerInfo.run
    };

    submitReport.mutate(reportData);
  };

  const renderField = (field: ReportField) => {
    const value = formData[field.id] || '';

    switch (field.type) {
      case 'text':
        return (
          <Input
            id={field.id}
            value={value}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            placeholder={field.placeholder}
            required={field.required}
          />
        );

      case 'number':
        return (
          <Input
            id={field.id}
            type="number"
            value={value}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            placeholder={field.placeholder}
            required={field.required}
          />
        );

      case 'date':
        return (
          <Input
            id={field.id}
            type="date"
            value={value}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            required={field.required}
          />
        );

      case 'textarea':
        return (
          <Textarea
            id={field.id}
            value={value}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            placeholder={field.placeholder}
            required={field.required}
            rows={4}
          />
        );

      case 'select':
        return (
          <Select value={value} onValueChange={(newValue) => handleFieldChange(field.id, newValue)}>
            <SelectTrigger>
              <SelectValue placeholder="Seleccionar..." />
            </SelectTrigger>
            <SelectContent>
              {field.options?.map(option => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case 'checkbox':
        return (
          <div className="flex items-center space-x-2">
            <Checkbox
              id={field.id}
              checked={value || false}
              onCheckedChange={(checked) => handleFieldChange(field.id, checked)}
            />
            <Label htmlFor={field.id}>{field.label}</Label>
          </div>
        );

      default:
        return null;
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Portal de Cliente</CardTitle>
            <CardDescription>
              Ingrese sus datos para acceder a sus reportes y completar formularios
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="run">RUN (sin puntos ni guión)</Label>
              <Input
                id="run"
                value={customerInfo.run}
                onChange={(e) => setCustomerInfo(prev => ({ ...prev, run: e.target.value }))}
                placeholder="12345678"
              />
            </div>
            <div>
              <Label htmlFor="phone">Teléfono</Label>
              <Input
                id="phone"
                value={customerInfo.phone}
                onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="+56912345678"
              />
            </div>
            <Button 
              onClick={() => authenticateCustomer.mutate(customerInfo)}
              disabled={authenticateCustomer.isPending || !customerInfo.run || !customerInfo.phone}
              className="w-full"
            >
              {authenticateCustomer.isPending ? "Verificando..." : "Ingresar"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl">Portal de Cliente - TallerPro</CardTitle>
            <CardDescription>
              Bienvenido al portal de cliente. Aquí puede completar formularios y descargar sus reportes.
            </CardDescription>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Available Templates */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Formularios Disponibles
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {templates.map(template => (
                <div
                  key={template.id}
                  className="p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => setSelectedTemplate(template)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">{template.name}</h3>
                      <p className="text-sm text-gray-500">Tipo: {template.type}</p>
                    </div>
                    <Badge variant="outline">{template.type}</Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Customer Reports */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-5 w-5" />
                Mis Reportes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {customerReports.map(report => (
                <div key={report.id} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">{report.name}</h3>
                      <p className="text-sm text-gray-500">
                        {new Date(report.createdAt).toLocaleDateString('es-CL')}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge 
                        variant={report.status === 'completed' ? 'default' : 'secondary'}
                      >
                        {report.status === 'completed' ? 'Completado' : 'En Proceso'}
                      </Badge>
                      {report.filePath && (
                        <Button size="sm" variant="outline">
                          <Download className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {customerReports.length === 0 && (
                <p className="text-gray-500 text-center py-4">
                  No hay reportes disponibles
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Selected Template Form */}
        {selectedTemplate && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Completar: {selectedTemplate.name}</span>
                <Button 
                  variant="outline" 
                  onClick={() => setSelectedTemplate(null)}
                >
                  Cerrar
                </Button>
              </CardTitle>
              <CardDescription>
                Complete todos los campos requeridos y envíe el formulario.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {selectedTemplate.fields.map(field => {
                  if (field.type === 'checkbox') {
                    return (
                      <div key={field.id} className="col-span-full">
                        {renderField(field)}
                      </div>
                    );
                  }

                  return (
                    <div key={field.id} className={field.type === 'textarea' ? 'col-span-full' : ''}>
                      <Label htmlFor={field.id}>
                        {field.label}
                        {field.required && <span className="text-red-500 ml-1">*</span>}
                      </Label>
                      {renderField(field)}
                    </div>
                  );
                })}
              </div>
              
              <Separator className="my-6" />
              
              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setSelectedTemplate(null)}>
                  Cancelar
                </Button>
                <Button 
                  onClick={handleSubmitReport}
                  disabled={submitReport.isPending}
                  className="flex items-center gap-2"
                >
                  <Send className="h-4 w-4" />
                  {submitReport.isPending ? "Enviando..." : "Enviar Formulario"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}