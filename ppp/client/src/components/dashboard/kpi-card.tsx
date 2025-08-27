import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { LucideIcon, TrendingUp, AlertTriangle } from "lucide-react";

interface KPICardProps {
  title: string;
  value: string;
  change: string;
  changeType: "positive" | "negative" | "warning";
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
}

export default function KPICard({ 
  title, 
  value, 
  change, 
  changeType, 
  icon: Icon, 
  iconBg, 
  iconColor 
}: KPICardProps) {
  return (
    <Card className="bg-white border-secondary-200">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-secondary-500 text-sm font-medium">{title}</p>
            <p className="text-3xl font-bold text-secondary-800">{value}</p>
            <p className={cn(
              "text-sm mt-1 flex items-center",
              changeType === "positive" && "text-success-500",
              changeType === "negative" && "text-error-500",
              changeType === "warning" && "text-warning-500"
            )}>
              {changeType === "positive" && <TrendingUp className="w-4 h-4 mr-1" />}
              {changeType === "warning" && <AlertTriangle className="w-4 h-4 mr-1" />}
              {change}
            </p>
          </div>
          <div className={cn("p-3 rounded-lg", iconBg)}>
            <Icon className={cn("text-xl w-6 h-6", iconColor)} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
