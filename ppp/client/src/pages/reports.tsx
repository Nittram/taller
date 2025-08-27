import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  BarChart3, 
  TrendingUp, 
  DollarSign, 
  Users, 
  Car, 
  Package,
  FileText,
  Download
} from "lucide-react";
import { useState } from "react";

export default function Reports() {
  const [selectedPeriod, setSelectedPeriod] = useState("month");

  // Fetch data for reports
  const { data: stats } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: orders } = useQuery({
    queryKey: ["/api/orders"],
    queryFn: async () => {
      const response = await fetch("/api/orders", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch orders");
      return response.json();
    },
  });

  const { data: sales } = useQuery({
    queryKey: ["/api/sales"],
    queryFn: async () => {
      const response = await fetch("/api/sales", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch sales");
      return response.json();
    },
  });

  const { data: customers } = useQuery({
    queryKey: ["/api/customers"],
    queryFn: async () => {
      const response = await fetch("/api/customers", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch customers");
      return response.json();
    },
  });

  const { data: vehicles } = useQuery({
    queryKey: ["/api/vehicles"],
    queryFn: async () => {
      const response = await fetch("/api/vehicles", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch vehicles");
      return response.json();
    },
  });

  const { data: inventory } = useQuery({
    queryKey: ["/api/inventory"],
    queryFn: async () => {
      const response = await fetch("/api/inventory", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch inventory");
      return response.json();
    },
  });

  // Calculate report data
  const totalRevenue = sales?.reduce((sum: number, sale: any) => sum + parseFloat(sale.total), 0) || 0;
  const completedOrders = orders?.filter((order: any) => order.status === "completed").length || 0;
  const pendingOrders = orders?.filter((order: any) => order.status === "pending").length || 0;
  const inProgressOrders = orders?.filter((order: any) => order.status === "in_progress").length || 0;
  
  // Order status distribution
  const orderStatusData = [
    { label: "Completadas", value: completedOrders, color: "bg-success-500" },
    { label: "En Progreso", value: inProgressOrders, color: "bg-warning-500" },
    { label: "Pendientes", value: pendingOrders, color: "bg-error-500" },
  ];

  // Top customers by revenue
  const customerRevenue = customers?.map((customer: any) => {
    const customerSales = sales?.filter((sale: any) => sale.customerId === customer.id) || [];
    const revenue = customerSales.reduce((sum: number, sale: any) => sum + parseFloat(sale.total), 0);
    return {
      name: `${customer.firstName} ${customer.lastName}`,
      revenue,
      orders: customerSales.length,
    };
  }).sort((a: any, b: any) => b.revenue - a.revenue).slice(0, 5) || [];

  // Vehicle brands distribution
  const vehicleBrands = vehicles?.reduce((acc: any, vehicle: any) => {
    acc[vehicle.brand] = (acc[vehicle.brand] || 0) + 1;
    return acc;
  }, {}) || {};

  const brandData = Object.entries(vehicleBrands).map(([brand, count]) => ({
    brand,
    count: count as number,
  })).sort((a, b) => b.count - a.count).slice(0, 5);

  // Low stock items
  const lowStockItems = inventory?.filter((item: any) => item.currentStock <= item.minStock).length || 0;

  return (
    <div className="space-y-6">
      {/* Header with period selector */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-secondary-800">Reportes y Análisis</h2>
          <p className="text-secondary-500">Análisis detallado del rendimiento del taller</p>
        </div>
        <div className="flex gap-4">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Esta semana</SelectItem>
              <SelectItem value="month">Este mes</SelectItem>
              <SelectItem value="quarter">Este trimestre</SelectItem>
              <SelectItem value="year">Este año</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-secondary-500 text-sm font-medium">Ingresos Totales</p>
                <p className="text-3xl font-bold text-secondary-800">${totalRevenue.toLocaleString()}</p>
              </div>
              <div className="bg-primary-100 p-3 rounded-lg">
                <DollarSign className="text-primary-500 w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-secondary-500 text-sm font-medium">Total Órdenes</p>
                <p className="text-3xl font-bold text-secondary-800">{orders?.length || 0}</p>
              </div>
              <div className="bg-success-100 p-3 rounded-lg">
                <FileText className="text-success-500 w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-secondary-500 text-sm font-medium">Total Clientes</p>
                <p className="text-3xl font-bold text-secondary-800">{customers?.length || 0}</p>
              </div>
              <div className="bg-accent-100 p-3 rounded-lg">
                <Users className="text-accent-600 w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-secondary-500 text-sm font-medium">Vehículos Registrados</p>
                <p className="text-3xl font-bold text-secondary-800">{vehicles?.length || 0}</p>
              </div>
              <div className="bg-warning-100 p-3 rounded-lg">
                <Car className="text-warning-600 w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Order Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Estado de Órdenes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {orderStatusData.map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-4 h-4 ${item.color} rounded`}></div>
                    <span className="text-secondary-700">{item.label}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-lg font-semibold">{item.value}</span>
                    <span className="text-sm text-secondary-500">
                      ({orders?.length ? Math.round((item.value / orders.length) * 100) : 0}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Vehicle Brands */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Car className="w-5 h-5" />
              Marcas de Vehículos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {brandData.map((item, index) => (
                <div key={item.brand} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-bold">
                      {index + 1}
                    </div>
                    <span className="text-secondary-700">{item.brand}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-16 h-2 bg-secondary-200 rounded-full">
                      <div 
                        className="h-2 bg-primary rounded-full"
                        style={{ width: `${(item.count / Math.max(...brandData.map(b => b.count))) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-semibold w-6 text-right">{item.count}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Customers */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Mejores Clientes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {customerRevenue.map((customer: any, index: number) => (
                <div key={customer.name} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-secondary-800">{customer.name}</p>
                      <p className="text-sm text-secondary-500">{customer.orders} órdenes</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-lg">${customer.revenue.toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Inventory Alerts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5" />
              Estado del Inventario
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 border rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-secondary-800">Total de Repuestos</p>
                  <p className="text-sm text-secondary-500">En inventario</p>
                </div>
                <p className="text-2xl font-bold">{inventory?.length || 0}</p>
              </div>
            </div>
            
            <div className="p-4 border rounded-lg bg-warning-50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-warning-800">Stock Bajo</p>
                  <p className="text-sm text-warning-600">Requiere reposición</p>
                </div>
                <p className="text-2xl font-bold text-warning-800">{lowStockItems}</p>
              </div>
            </div>

            <div className="p-4 border rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-secondary-800">Valor Total</p>
                  <p className="text-sm text-secondary-500">Inventario estimado</p>
                </div>
                <p className="text-2xl font-bold">
                  ${inventory?.reduce((sum: number, item: any) => 
                    sum + (item.currentStock * parseFloat(item.unitPrice)), 0
                  ).toLocaleString() || "0"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
