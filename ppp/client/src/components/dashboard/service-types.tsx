import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const services = [
  { name: "Cambio de Aceite", percentage: 85, color: "bg-primary" },
  { name: "Revisión General", percentage: 68, color: "bg-accent-500" },
  { name: "Cambio de Frenos", percentage: 52, color: "bg-success-500" },
  { name: "Diagnóstico", percentage: 35, color: "bg-warning-500" },
  { name: "Reparación Motor", percentage: 28, color: "bg-error-500" },
];

export default function ServiceTypes() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Servicios Más Solicitados</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {services.map((service) => (
          <div key={service.name} className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`w-3 h-3 ${service.color} rounded-full`}></div>
              <span className="text-secondary-700">{service.name}</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-24 h-2 bg-secondary-200 rounded-full">
                <div 
                  className={`h-2 ${service.color} rounded-full`}
                  style={{ width: `${(service.percentage / 100) * 100}%` }}
                ></div>
              </div>
              <span className="text-sm text-secondary-500 w-8 text-right">
                {service.percentage}%
              </span>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
