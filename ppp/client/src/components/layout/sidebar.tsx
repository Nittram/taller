import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  Wrench,
  LayoutDashboard,
  ClipboardList,
  Users,
  Car,
  Package,
  CreditCard,
  BarChart3,
  UserCog
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Órdenes de Trabajo", href: "/orders", icon: ClipboardList },
  { name: "Clientes", href: "/customers", icon: Users },
  { name: "Vehículos", href: "/vehicles", icon: Car },
  { name: "Inventario", href: "/inventory", icon: Package },
  { name: "Ventas", href: "/sales", icon: CreditCard },
  { name: "Reportes", href: "/reports", icon: BarChart3 },
  { name: "Usuarios", href: "/users", icon: UserCog },
];

export default function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white w-64 shadow-lg flex flex-col border-r border-secondary-200">
      {/* Logo Section */}
      <div className="p-6 border-b border-secondary-200">
        <div className="flex items-center space-x-3">
          <div className="bg-primary p-2 rounded-lg">
            <Wrench className="text-white text-xl h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-secondary-800">TallerPro</h1>
            <p className="text-sm text-secondary-500">Gestión Integral</p>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <div className="flex-1 py-6">
        <ul className="space-y-2 px-4">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            
            return (
              <li key={item.name}>
                <Link href={item.href}>
                  <a className={cn(
                    "flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors",
                    isActive
                      ? "bg-primary-50 text-primary-600 border-l-4 border-primary-500"
                      : "text-secondary-600 hover:bg-secondary-100"
                  )}>
                    <Icon className="w-5 h-5" />
                    <span className={cn("font-medium", isActive ? "font-semibold" : "")}>
                      {item.name}
                    </span>
                  </a>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* User Profile Section */}
      <div className="p-4 border-t border-secondary-200">
        <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-secondary-100 cursor-pointer group">
          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
            <span className="text-white font-medium">
              {user?.firstName?.charAt(0) || 'U'}
            </span>
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-secondary-800">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-secondary-500 capitalize">{user?.role}</p>
          </div>
          <button
            onClick={logout}
            className="opacity-0 group-hover:opacity-100 transition-opacity text-secondary-400 hover:text-secondary-600"
            title="Cerrar sesión"
          >
            <i className="fas fa-sign-out-alt"></i>
          </button>
        </div>
      </div>
    </nav>
  );
}
