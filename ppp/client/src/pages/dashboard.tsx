import { useQuery } from "@tanstack/react-query";
import KPICard from "@/components/dashboard/kpi-card";
import RecentOrders from "@/components/dashboard/recent-orders";
import QuickActions from "@/components/dashboard/quick-actions";
import RevenueChart from "@/components/dashboard/revenue-chart";
import ServiceTypes from "@/components/dashboard/service-types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  ClipboardList, 
  DollarSign, 
  Users, 
  Package,
  TrendingUp,
  AlertTriangle,
  FileText,
  Globe,
  Download
} from "lucide-react";

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: reports } = useQuery({
    queryKey: ["/api/reports"],
  });

  const { data: templates } = useQuery({
    queryKey: ["/api/report-templates"],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6 animate-pulse">
              <div className="h-16 bg-secondary-100 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          title="Órdenes Activas"
          value={(stats as any)?.activeOrders?.toString() || "0"}
          change="+12% vs mes anterior"
          changeType="positive"
          icon={ClipboardList}
          iconBg="bg-primary-100"
          iconColor="text-primary-500"
        />
        
        <KPICard
          title="Ingresos del Mes"
          value={(stats as any)?.monthlyRevenue || "$0"}
          change="+8.5% vs mes anterior"
          changeType="positive"
          icon={DollarSign}
          iconBg="bg-success-100"
          iconColor="text-success-500"
        />
        
        <KPICard
          title="Clientes Nuevos"
          value={(stats as any)?.newCustomers?.toString() || "0"}
          change="+25% vs mes anterior"
          changeType="positive"
          icon={Users}
          iconBg="bg-accent-100"
          iconColor="text-accent-600"
        />
        
        <KPICard
          title="Stock Bajo"
          value={(stats as any)?.lowStock?.toString() || "0"}
          change="Requiere atención"
          changeType="warning"
          icon={Package}
          iconBg="bg-warning-100"
          iconColor="text-warning-600"
        />
      </div>

      {/* Recent Orders and Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentOrders />
        </div>
        <div>
          <QuickActions />
        </div>
      </div>

      {/* Portal Analytics & Report Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-primary-500" />
              Portal de Clientes
            </CardTitle>
            <CardDescription>
              Actividad del portal automatizado
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-primary-50 rounded-lg border">
              <div>
                <p className="font-semibold">Formularios Completados</p>
                <p className="text-sm text-muted-foreground">Este mes</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-primary-600">
                  {(reports as any)?.filter ? (reports as any).filter((r: any) => r.status === 'completed').length : 0}
                </p>
                <p className="text-sm text-success-600">+15% vs anterior</p>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-accent-50 rounded-lg border">
              <div>
                <p className="font-semibold">Plantillas Activas</p>
                <p className="text-sm text-muted-foreground">Disponibles para clientes</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-accent-600">
                  {(templates as any)?.filter ? (templates as any).filter((t: any) => t.isActive).length : 0}
                </p>
              </div>
            </div>

            <div className="pt-2">
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full"
                onClick={() => window.open('/portal', '_blank')}
              >
                <Globe className="w-4 h-4 mr-2" />
                Abrir Portal de Clientes
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-success-500" />
              Reportes Generados
            </CardTitle>
            <CardDescription>
              Documentos automáticos recientes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(reports as any)?.slice ? 
                (reports as any).slice(0, 4).map((report: any) => (
                  <div key={report.id} className="flex items-center justify-between p-3 bg-secondary-50 rounded-lg">
                    <div>
                      <p className="font-medium text-sm">{report.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {report.type === 'inspection' ? 'Inspección' : 'Cotización'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs px-2 py-1 bg-success-100 text-success-700 rounded">
                        {report.status}
                      </span>
                      <Button variant="ghost" size="sm">
                        <Download className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                )) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No hay reportes generados aún
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueChart />
        <ServiceTypes />
      </div>
    </div>
  );
}
