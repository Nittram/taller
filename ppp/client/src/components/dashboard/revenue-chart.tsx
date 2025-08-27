import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const monthlyData = [
  { month: "Ene", value: 32000, height: "h-32" },
  { month: "Feb", value: 38000, height: "h-40" },
  { month: "Mar", value: 35000, height: "h-36" },
  { month: "Abr", value: 42000, height: "h-48" },
  { month: "May", value: 39000, height: "h-44" },
  { month: "Jun", value: 45280, height: "h-52" },
];

export default function RevenueChart() {
  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Ingresos Mensuales</CardTitle>
          <Select defaultValue="6months">
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="6months">Últimos 6 meses</SelectItem>
              <SelectItem value="year">Último año</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-64 flex items-end justify-between space-x-2">
          {monthlyData.map((data) => (
            <div key={data.month} className="flex flex-col items-center space-y-2">
              <div 
                className={`bg-primary w-8 rounded-t transition-all hover:bg-primary-600 ${data.height}`}
                title={`$${data.value.toLocaleString()}`}
              ></div>
              <span className="text-xs text-secondary-500">{data.month}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex justify-between text-sm text-secondary-500">
          <span>$0</span>
          <span>$50,000</span>
        </div>
      </CardContent>
    </Card>
  );
}
