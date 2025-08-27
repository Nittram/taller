import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { 
  Plus, 
  UserPlus, 
  Car, 
  TrendingUp 
} from "lucide-react";

const actions = [
  {
    title: "Nueva Orden",
    description: "Crear orden de trabajo",
    href: "/orders",
    icon: Plus,
    iconBg: "bg-primary-100",
    iconColor: "text-primary-500"
  },
  {
    title: "Nuevo Cliente",
    description: "Registrar cliente",
    href: "/customers",
    icon: UserPlus,
    iconBg: "bg-accent-100",
    iconColor: "text-accent-600"
  },
  {
    title: "Nuevo Vehículo",
    description: "Registrar vehículo",
    href: "/vehicles",
    icon: Car,
    iconBg: "bg-success-100",
    iconColor: "text-success-500"
  },
  {
    title: "Generar Reporte",
    description: "Reportes y análisis",
    href: "/reports",
    icon: TrendingUp,
    iconBg: "bg-warning-100",
    iconColor: "text-warning-600"
  }
];

export default function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Acciones Rápidas</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Link key={action.title} href={action.href}>
              <Button
                variant="outline"
                className="w-full justify-start h-auto p-4 hover:bg-primary-50 hover:border-primary-200"
              >
                <div className="flex items-center space-x-3">
                  <div className={`${action.iconBg} p-2 rounded-lg`}>
                    <Icon className={`${action.iconColor} w-4 h-4`} />
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-secondary-800">{action.title}</p>
                    <p className="text-sm text-secondary-500">{action.description}</p>
                  </div>
                </div>
              </Button>
            </Link>
          );
        })}
      </CardContent>
    </Card>
  );
}
