import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  DollarSign,
  ShoppingBag,
  Package,
  TrendingUp,
  AlertTriangle,
  Eye,
  Plus,
  Sparkles,
  Calendar,
  Clock,
} from "lucide-react";
import { Link } from "react-router-dom";

// Mock data - in a real app, this would come from your backend
const mockData = {
  todaySales: 847500.0,
  todayTransactions: 23,
  inventoryValue: 5689500.0,
  lowStockItems: [
    { name: "Luxury Lipstick - Ruby Red", stock: 3, threshold: 10 },
    { name: "Glow Foundation - Medium", stock: 2, threshold: 8 },
    { name: "Sparkle Eyeshadow Palette", stock: 1, threshold: 5 },
  ],
  recentSales: [
    { id: 1, customer: "Sarah M.", items: 3, total: 38250.0, time: "2:45 PM" },
    { id: 2, customer: "Emma K.", items: 1, total: 13500.0, time: "2:30 PM" },
    { id: 3, customer: "Lisa R.", items: 5, total: 86925.0, time: "2:15 PM" },
  ],
  topProducts: [
    { name: "Glow Foundation", sales: 15, revenue: 202500.0 },
    { name: "Luxury Lipstick Set", sales: 8, revenue: 168000.0 },
    { name: "Radiance Serum", sales: 12, revenue: 144000.0 },
  ],
};

export default function Index() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(amount);

  const formatTime = (date: Date) =>
    date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Welcome to Em & Essence
            </h1>
            <p className="text-muted-foreground mt-1">
              Feel the Aura. Be the Glow.
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Current Time</p>
              <p className="font-mono text-lg font-semibold flex items-center">
                <Clock className="h-4 w-4 mr-2" />
                {formatTime(currentTime)}
              </p>
            </div>
            <Link to="/sales">
              <Button className="bg-blue-gradient hover:bg-blue-gradient-dark transition-all duration-200">
                <Plus className="h-4 w-4 mr-2" />
                New Sale
              </Button>
            </Link>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="glass-effect">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Today's Sales
              </CardTitle>
              <DollarSign className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-700">
                {formatCurrency(mockData.todaySales)}
              </div>
              <p className="text-xs text-muted-foreground">
                <TrendingUp className="h-3 w-3 inline mr-1 text-blue-500" />
                +12% from yesterday
              </p>
            </CardContent>
          </Card>

          <Card className="glass-effect">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Transactions Today
              </CardTitle>
              <ShoppingBag className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-700">
                {mockData.todayTransactions}
              </div>
              <p className="text-xs text-muted-foreground">
                <TrendingUp className="h-3 w-3 inline mr-1 text-blue-500" />
                +3 from yesterday
              </p>
            </CardContent>
          </Card>

          <Card className="glass-effect">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Inventory Value
              </CardTitle>
              <Package className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-700">
                {formatCurrency(mockData.inventoryValue)}
              </div>
              <p className="text-xs text-muted-foreground">Total stock value</p>
            </CardContent>
          </Card>

          <Card className="glass-effect border-l-4 border-l-blue-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Low Stock Alert
              </CardTitle>
              <AlertTriangle className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {mockData.lowStockItems.length}
              </div>
              <p className="text-xs text-muted-foreground">
                Items need restocking
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Low Stock Items */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <AlertTriangle className="h-5 w-5 text-blue-500 mr-2" />
                Low Stock Items
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {mockData.lowStockItems.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200"
                >
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{item.name}</p>
                    <div className="flex items-center space-x-2 mt-2">
                      <Progress
                        value={(item.stock / item.threshold) * 100}
                        className="flex-1 h-2"
                      />
                      <span className="text-sm text-muted-foreground">
                        {item.stock}/{item.threshold}
                      </span>
                    </div>
                  </div>
                  <Badge className="ml-4 bg-blue-500 text-white hover:bg-blue-600">
                    {item.stock} left
                  </Badge>
                </div>
              ))}
              <Link to="/inventory">
                <Button variant="outline" className="w-full">
                  <Eye className="h-4 w-4 mr-2" />
                  View All Inventory
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Recent Sales */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <ShoppingBag className="h-5 w-5 text-primary mr-2" />
                Recent Sales
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {mockData.recentSales.map((sale) => (
                <div
                  key={sale.id}
                  className="flex items-center justify-between p-4 bg-accent/10 rounded-lg"
                >
                  <div className="flex-1">
                    <p className="font-medium text-foreground">
                      {sale.customer}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {sale.items} items • {sale.time}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-foreground">
                      {formatCurrency(sale.total)}
                    </p>
                  </div>
                </div>
              ))}
              <Link to="/sales">
                <Button variant="outline" className="w-full">
                  <Eye className="h-4 w-4 mr-2" />
                  View All Sales
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Top Products */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Sparkles className="h-5 w-5 text-blue-500 mr-2" />
              Top Selling Products Today
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {mockData.topProducts.map((product, index) => (
                <div
                  key={index}
                  className="text-center p-6 bg-gradient-to-br from-accent/10 to-primary/5 rounded-lg border"
                >
                  <div className="mb-4">
                    <Badge variant="secondary" className="mb-2">
                      #{index + 1}
                    </Badge>
                    <h3 className="font-semibold text-foreground">
                      {product.name}
                    </h3>
                  </div>
                  <div className="space-y-2">
                    <p className="text-2xl font-bold text-blue-600">
                      {formatCurrency(product.revenue)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {product.sales} units sold
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link to="/sales">
            <Button
              variant="outline"
              className="w-full h-16 flex-col space-y-2"
            >
              <ShoppingBag className="h-5 w-5" />
              <span>Process Sale</span>
            </Button>
          </Link>
          <Link to="/inventory">
            <Button
              variant="outline"
              className="w-full h-16 flex-col space-y-2"
            >
              <Package className="h-5 w-5" />
              <span>Manage Inventory</span>
            </Button>
          </Link>
          <Link to="/customers">
            <Button
              variant="outline"
              className="w-full h-16 flex-col space-y-2"
            >
              <Calendar className="h-5 w-5" />
              <span>View Customers</span>
            </Button>
          </Link>
          <Button variant="outline" className="w-full h-16 flex-col space-y-2">
            <TrendingUp className="h-5 w-5" />
            <span>View Reports</span>
          </Button>
        </div>
      </div>
    </Layout>
  );
}
