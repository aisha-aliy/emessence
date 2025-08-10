import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Clock,
  User,
  Receipt,
  Calendar,
  Search,
  Download,
  Eye,
  Filter,
} from "lucide-react";

interface SaleRecord {
  id: number;
  customer: string;
  items: number;
  total: number;
  timestamp: Date;
  cashier: string;
  status: "completed" | "refunded";
}

// Mock sales data - in real app, this would come from backend
const mockSales: SaleRecord[] = [
  {
    id: 1001,
    customer: "Sarah Johnson",
    items: 3,
    total: 85500,
    timestamp: new Date(2024, 0, 15, 14, 30),
    cashier: "Admin User",
    status: "completed",
  },
  {
    id: 1002,
    customer: "Walk-in Customer",
    items: 1,
    total: 13500,
    timestamp: new Date(2024, 0, 15, 13, 45),
    cashier: "Admin User",
    status: "completed",
  },
  {
    id: 1003,
    customer: "Emma Wilson",
    items: 5,
    total: 142800,
    timestamp: new Date(2024, 0, 15, 12, 20),
    cashier: "Admin User",
    status: "completed",
  },
  {
    id: 1004,
    customer: "Lisa Brown",
    items: 2,
    total: 46200,
    timestamp: new Date(2024, 0, 15, 11, 15),
    cashier: "Admin User",
    status: "completed",
  },
  {
    id: 1005,
    customer: "Maria Garcia",
    items: 4,
    total: 98700,
    timestamp: new Date(2024, 0, 14, 16, 45),
    cashier: "Admin User",
    status: "refunded",
  },
];

export default function SalesHistory() {
  const [sales] = useState<SaleRecord[]>(mockSales);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "completed" | "refunded"
  >("all");

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(amount);

  const formatDateTime = (date: Date) => {
    return {
      date: date.toLocaleDateString("en-NG"),
      time: date.toLocaleTimeString("en-NG", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  };

  const filteredSales = sales.filter((sale) => {
    const matchesSearch =
      sale.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.id.toString().includes(searchTerm);
    const matchesFilter =
      filterStatus === "all" || sale.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const todaysSales = sales.filter((sale) => {
    const today = new Date();
    return sale.timestamp.toDateString() === today.toDateString();
  });

  const todaysTotal = todaysSales.reduce(
    (sum, sale) => (sale.status === "completed" ? sum + sale.total : sum),
    0,
  );

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="blue-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <Calendar className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Today's Sales</p>
                <p className="text-xl font-bold text-blue-700">
                  {formatCurrency(todaysTotal)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="blue-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <Receipt className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">
                  Transactions Today
                </p>
                <p className="text-xl font-bold text-blue-700">
                  {todaysSales.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="blue-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <User className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Average Sale</p>
                <p className="text-xl font-bold text-blue-700">
                  {todaysSales.length > 0
                    ? formatCurrency(todaysTotal / todaysSales.length)
                    : formatCurrency(0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex items-center space-x-2 flex-1">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by customer name or receipt number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <select
                value={filterStatus}
                onChange={(e) =>
                  setFilterStatus(
                    e.target.value as "all" | "completed" | "refunded",
                  )
                }
                className="px-3 py-2 border border-input rounded-md bg-background text-sm"
              >
                <option value="all">All Sales</option>
                <option value="completed">Completed</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sales List */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredSales.length === 0 ? (
            <div className="text-center py-8">
              <Receipt className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                No transactions found
              </h3>
              <p className="text-muted-foreground">
                {searchTerm
                  ? "Try adjusting your search terms"
                  : "No sales have been recorded yet"}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSales.map((sale) => {
                const { date, time } = formatDateTime(sale.timestamp);
                return (
                  <div
                    key={sale.id}
                    className="border rounded-lg p-4 hover:bg-accent/30 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h4 className="font-semibold text-foreground">
                            Receipt #{sale.id.toString().padStart(6, "0")}
                          </h4>
                          <Badge
                            className={
                              sale.status === "completed"
                                ? "bg-green-100 text-green-800 border-green-200"
                                : "bg-red-100 text-red-800 border-red-200"
                            }
                          >
                            {sale.status === "completed"
                              ? "Completed"
                              : "Refunded"}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-muted-foreground">
                          <div className="flex items-center space-x-2">
                            <User className="h-3 w-3" />
                            <span>{sale.customer}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Clock className="h-3 w-3" />
                            <span>
                              {date} at {time}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">
                            {sale.items} items
                          </p>
                          <p className="text-lg font-bold text-blue-600">
                            {formatCurrency(sale.total)}
                          </p>
                        </div>

                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <Eye className="h-3 w-3 mr-1" />
                            View
                          </Button>
                          <Button variant="outline" size="sm">
                            <Download className="h-3 w-3 mr-1" />
                            Receipt
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
