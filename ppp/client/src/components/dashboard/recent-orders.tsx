import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

const getStatusVariant = (status: string) => {
  switch (status) {
    case "pending":
      return "bg-error-100 text-error-800 hover:bg-error-100";
    case "in_progress":
      return "bg-warning-100 text-warning-800 hover:bg-warning-100";
    case "completed":
      return "bg-success-100 text-success-800 hover:bg-success-100";
    case "cancelled":
      return "bg-secondary-100 text-secondary-800 hover:bg-secondary-100";
    default:
      return "bg-secondary-100 text-secondary-800 hover:bg-secondary-100";
  }
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case "pending":
      return "Pendiente";
    case "in_progress":
      return "En Progreso";
    case "completed":
      return "Completado";
    case "cancelled":
      return "Cancelado";
    default:
      return status;
  }
};

export default function RecentOrders() {
  const { data: orders, isLoading } = useQuery({
    queryKey: ["/api/dashboard/recent-orders"],
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Órdenes Recientes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-secondary-100 rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Órdenes Recientes</CardTitle>
          <Link href="/orders">
            <Button variant="link" className="text-primary-500 hover:text-primary-600">
              Ver todas
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary-50">
              <tr>
                <th className="text-left py-3 px-6 text-secondary-600 font-medium text-sm">Orden #</th>
                <th className="text-left py-3 px-6 text-secondary-600 font-medium text-sm">Cliente</th>
                <th className="text-left py-3 px-6 text-secondary-600 font-medium text-sm">Vehículo</th>
                <th className="text-left py-3 px-6 text-secondary-600 font-medium text-sm">Estado</th>
                <th className="text-left py-3 px-6 text-secondary-600 font-medium text-sm">Fecha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100">
              {Array.isArray(orders) ? orders.map((order: any) => (
                <tr key={order.id} className="hover:bg-secondary-50">
                  <td className="py-4 px-6">
                    <span className="font-medium text-primary-600">
                      {order.orderNumber}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div>
                      <p className="font-medium text-secondary-800">
                        {order.customer?.firstName} {order.customer?.lastName}
                      </p>
                      <p className="text-sm text-secondary-500">
                        {order.customer?.phone}
                      </p>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div>
                      <p className="font-medium text-secondary-800">
                        {order.vehicle?.brand} {order.vehicle?.model} {order.vehicle?.year}
                      </p>
                      <p className="text-sm text-secondary-500">
                        {order.vehicle?.plate}
                      </p>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <Badge className={cn("text-xs font-medium", getStatusVariant(order.status))}>
                      {getStatusLabel(order.status)}
                    </Badge>
                  </td>
                  <td className="py-4 px-6 text-sm text-secondary-500">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-secondary-500">
                    No hay órdenes recientes
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
