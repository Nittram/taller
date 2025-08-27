import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Bell } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

const pageHeaders = {
  "/dashboard": { title: "Dashboard", description: "Resumen general del taller" },
  "/orders": { title: "Órdenes de Trabajo", description: "Gestión de órdenes de servicio" },
  "/customers": { title: "Clientes", description: "Gestión de clientes" },
  "/vehicles": { title: "Vehículos", description: "Registro de vehículos" },
  "/inventory": { title: "Inventario", description: "Control de repuestos y materiales" },
  "/sales": { title: "Ventas", description: "Facturación y ventas" },
  "/reports": { title: "Reportes", description: "Análisis y estadísticas" },
  "/users": { title: "Usuarios", description: "Gestión de usuarios del sistema" },
};

export default function TopBar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const header = pageHeaders[location as keyof typeof pageHeaders] || 
    { title: "TallerPro", description: "Sistema de gestión" };

  return (
    <header className="bg-white shadow-sm border-b border-secondary-200 px-6 py-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-secondary-800">{header.title}</h2>
          <p className="text-secondary-500">{header.description}</p>
        </div>
        <div className="flex items-center space-x-4">
          {/* Search */}
          <div className="relative">
            <Input
              type="text"
              placeholder="Buscar..."
              className="bg-secondary-100 border-0 pl-10 w-64 focus:bg-white"
            />
            <Search className="absolute left-3 top-3 h-4 w-4 text-secondary-400" />
          </div>
          
          {/* Notifications */}
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 bg-error-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              3
            </span>
          </Button>
          
          {/* Profile Menu */}
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-medium">
                {user?.firstName?.charAt(0) || 'U'}
              </span>
            </div>
            <Button
              variant="ghost"
              onClick={logout}
              className="text-sm"
            >
              Cerrar sesión
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
