import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Search, Edit, Trash2, FileText, CreditCard, DollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertSaleSchema, type Sale, type Customer, type WorkOrder } from "@shared/schema";
import { cn } from "@/lib/utils";

const paymentStatusOptions = [
  { value: "pending", label: "Pendiente" },
  { value: "paid", label: "Pagado" },
  { value: "partial", label: "Parcial" },
];

const paymentMethodOptions = [
  { value: "cash", label: "Efectivo" },
  { value: "card", label: "Tarjeta" },
  { value: "transfer", label: "Transferencia" },
  { value: "check", label: "Cheque" },
];

const getPaymentStatusVariant = (status: string) => {
  switch (status) {
    case "pending":
      return "bg-error-100 text-error-800 hover:bg-error-100";
    case "paid":
      return "bg-success-100 text-success-800 hover:bg-success-100";
    case "partial":
      return "bg-warning-100 text-warning-800 hover:bg-warning-100";
    default:
      return "bg-secondary-100 text-secondary-800 hover:bg-secondary-100";
  }
};

export default function Sales() {
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: sales, isLoading } = useQuery({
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

  const { data: workOrders } = useQuery({
    queryKey: ["/api/orders"],
    queryFn: async () => {
      const response = await fetch("/api/orders", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch work orders");
      return response.json();
    },
  });

  const form = useForm({
    resolver: zodResolver(insertSaleSchema),
    defaultValues: {
      workOrderId: "",
      customerId: "",
      subtotal: "0",
      tax: "0",
      total: "0",
      paymentStatus: "pending",
      paymentMethod: "",
      notes: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/sales", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sales"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      setIsDialogOpen(false);
      form.reset();
      toast({
        title: "Venta registrada",
        description: "La venta ha sido registrada exitosamente.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo registrar la venta.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("PUT", `/api/sales/${selectedSale?.id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sales"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      setIsDialogOpen(false);
      setSelectedSale(null);
      form.reset();
      toast({
        title: "Venta actualizada",
        description: "Los datos de la venta han sido actualizados.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo actualizar la venta.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/sales/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sales"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      toast({
        title: "Venta eliminada",
        description: "La venta ha sido eliminada del sistema.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo eliminar la venta.",
        variant: "destructive",
      });
    },
  });

  const handleEdit = (sale: Sale) => {
    setSelectedSale(sale);
    form.reset({
      workOrderId: sale.workOrderId || "",
      customerId: sale.customerId,
      subtotal: sale.subtotal,
      tax: sale.tax,
      total: sale.total,
      paymentStatus: sale.paymentStatus,
      paymentMethod: sale.paymentMethod || "",
      notes: sale.notes || "",
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("¿Está seguro de que desea eliminar esta venta?")) {
      deleteMutation.mutate(id);
    }
  };

  const onSubmit = (data: any) => {
    if (selectedSale) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const getCustomerName = (customerId: string) => {
    const customer = customers?.find((c: Customer) => c.id === customerId);
    return customer ? `${customer.firstName} ${customer.lastName}` : "Cliente no encontrado";
  };

  const getWorkOrderNumber = (workOrderId: string) => {
    const order = workOrders?.find((o: WorkOrder) => o.id === workOrderId);
    return order?.orderNumber || "N/A";
  };

  const getPaymentStatusLabel = (status: string) => {
    const option = paymentStatusOptions.find(opt => opt.value === status);
    return option?.label || status;
  };

  const getPaymentMethodLabel = (method: string) => {
    const option = paymentMethodOptions.find(opt => opt.value === method);
    return option?.label || method;
  };

  const filteredSales = sales?.filter((sale: Sale) => 
    paymentStatusFilter === "all" || sale.paymentStatus === paymentStatusFilter
  );

  // Calculate total amounts
  const totalSales = filteredSales?.reduce((sum: number, sale: Sale) => sum + parseFloat(sale.total), 0) || 0;
  const paidSales = filteredSales?.filter((sale: Sale) => sale.paymentStatus === "paid").length || 0;

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-secondary-500 text-sm font-medium">Total Ventas</p>
                <p className="text-3xl font-bold text-secondary-800">${totalSales.toLocaleString()}</p>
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
                <p className="text-secondary-500 text-sm font-medium">Ventas Pagadas</p>
                <p className="text-3xl font-bold text-secondary-800">{paidSales}</p>
              </div>
              <div className="bg-success-100 p-3 rounded-lg">
                <CreditCard className="text-success-500 w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-secondary-500 text-sm font-medium">Total Facturas</p>
                <p className="text-3xl font-bold text-secondary-800">{filteredSales?.length || 0}</p>
              </div>
              <div className="bg-accent-100 p-3 rounded-lg">
                <FileText className="text-accent-600 w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Header with filters and add button */}
      <div className="flex justify-between items-center gap-4">
        <div className="flex gap-4">
          <Select value={paymentStatusFilter} onValueChange={setPaymentStatusFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filtrar por estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              {paymentStatusOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => {
              setSelectedSale(null);
              form.reset();
            }}>
              <Plus className="w-4 h-4 mr-2" />
              Nueva Venta
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {selectedSale ? "Editar Venta" : "Nueva Venta"}
              </DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="customerId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cliente</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seleccionar cliente" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {customers?.map((customer: Customer) => (
                              <SelectItem key={customer.id} value={customer.id}>
                                {customer.firstName} {customer.lastName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="workOrderId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Orden de Trabajo (Opcional)</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seleccionar orden" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="">Sin orden asociada</SelectItem>
                            {workOrders?.map((order: WorkOrder) => (
                              <SelectItem key={order.id} value={order.id}>
                                {order.orderNumber}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="subtotal"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Subtotal</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="tax"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Impuestos</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="total"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Total</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="paymentStatus"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Estado de Pago</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {paymentStatusOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="paymentMethod"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Método de Pago</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seleccionar método" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {paymentMethodOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notas</FormLabel>
                      <FormControl>
                        <Textarea {...field} rows={3} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="flex gap-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                    className="flex-1"
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    disabled={createMutation.isPending || updateMutation.isPending}
                    className="flex-1"
                  >
                    {selectedSale ? "Actualizar" : "Crear"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Sales table */}
      <Card>
        <CardHeader>
          <CardTitle>Ventas y Facturación</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-secondary-100 rounded animate-pulse"></div>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium">Factura #</th>
                    <th className="text-left py-3 px-4 font-medium">Cliente</th>
                    <th className="text-left py-3 px-4 font-medium">Orden</th>
                    <th className="text-left py-3 px-4 font-medium">Total</th>
                    <th className="text-left py-3 px-4 font-medium">Estado Pago</th>
                    <th className="text-left py-3 px-4 font-medium">Método</th>
                    <th className="text-left py-3 px-4 font-medium">Fecha</th>
                    <th className="text-right py-3 px-4 font-medium">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSales?.map((sale: Sale) => (
                    <tr key={sale.id} className="border-b hover:bg-secondary-50">
                      <td className="py-3 px-4">
                        <span className="font-medium text-primary-600">
                          {sale.invoiceNumber}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-sm">{getCustomerName(sale.customerId)}</p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-sm">
                          {sale.workOrderId ? getWorkOrderNumber(sale.workOrderId) : "N/A"}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium">${parseFloat(sale.total).toLocaleString()}</p>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={cn("text-xs font-medium", getPaymentStatusVariant(sale.paymentStatus))}>
                          {getPaymentStatusLabel(sale.paymentStatus)}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-sm">
                          {sale.paymentMethod ? getPaymentMethodLabel(sale.paymentMethod) : "-"}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-sm text-secondary-500">
                        {new Date(sale.createdAt!).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(sale)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(sale.id)}
                            className="text-error-500 hover:text-error-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {filteredSales?.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-secondary-500">No se encontraron ventas</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
