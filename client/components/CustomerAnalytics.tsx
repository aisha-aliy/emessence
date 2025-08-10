import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Users,
  TrendingUp,
  Calendar,
  Star,
  DollarSign,
  ShoppingBag,
  Percent,
  Award,
} from "lucide-react";

interface Customer {
  id: number;
  name: string;
  totalSpent: number;
  totalOrders: number;
  tier: "bronze" | "silver" | "gold" | "platinum";
  status: "active" | "inactive";
  dateJoined: Date;
  lastPurchase?: Date;
}

interface CustomerAnalyticsProps {
  customers: Customer[];
}

export default function CustomerAnalytics({
  customers,
}: CustomerAnalyticsProps) {
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(amount);

  // Customer segmentation by tier
  const tierStats = {
    bronze: customers.filter((c) => c.tier === "bronze").length,
    silver: customers.filter((c) => c.tier === "silver").length,
    gold: customers.filter((c) => c.tier === "gold").length,
    platinum: customers.filter((c) => c.tier === "platinum").length,
  };

  // Top customers by spending
  const topCustomers = [...customers]
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .slice(0, 5);

  // Customer acquisition by month (simplified)
  const now = new Date();
  const thisMonth = customers.filter(
    (c) =>
      c.dateJoined.getMonth() === now.getMonth() &&
      c.dateJoined.getFullYear() === now.getFullYear(),
  ).length;

  const lastMonth = customers.filter((c) => {
    const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return (
      c.dateJoined.getMonth() === lastMonthDate.getMonth() &&
      c.dateJoined.getFullYear() === lastMonthDate.getFullYear()
    );
  }).length;

  // Customer retention (active customers with recent purchases)
  const activeCustomers = customers.filter((c) => c.status === "active").length;
  const retentionRate =
    customers.length > 0 ? (activeCustomers / customers.length) * 100 : 0;

  // Average order value
  const totalOrders = customers.reduce((sum, c) => sum + c.totalOrders, 0);
  const totalRevenue = customers.reduce((sum, c) => sum + c.totalSpent, 0);
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  // Customer lifetime value
  const avgCustomerValue =
    customers.length > 0 ? totalRevenue / customers.length : 0;

  const getTierColor = (tier: string) => {
    switch (tier) {
      case "platinum":
        return {
          bg: "bg-purple-100",
          text: "text-purple-800",
          border: "border-purple-200",
        };
      case "gold":
        return {
          bg: "bg-yellow-100",
          text: "text-yellow-800",
          border: "border-yellow-200",
        };
      case "silver":
        return {
          bg: "bg-gray-100",
          text: "text-gray-800",
          border: "border-gray-200",
        };
      default:
        return {
          bg: "bg-orange-100",
          text: "text-orange-800",
          border: "border-orange-200",
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="blue-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <Calendar className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">New This Month</p>
                <p className="text-2xl font-bold text-blue-700">{thisMonth}</p>
                <p className="text-xs text-muted-foreground">
                  {lastMonth > 0 && (
                    <span
                      className={
                        thisMonth >= lastMonth
                          ? "text-green-600"
                          : "text-red-600"
                      }
                    >
                      {thisMonth >= lastMonth ? "+" : ""}
                      {thisMonth - lastMonth} vs last month
                    </span>
                  )}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="blue-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <Percent className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Retention Rate</p>
                <p className="text-2xl font-bold text-blue-700">
                  {retentionRate.toFixed(1)}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="blue-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <ShoppingBag className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Avg Order Value</p>
                <p className="text-xl font-bold text-blue-700">
                  {formatCurrency(avgOrderValue)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="blue-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <Award className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">
                  Avg Customer LTV
                </p>
                <p className="text-xl font-bold text-blue-700">
                  {formatCurrency(avgCustomerValue)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Customer Tiers */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Star className="h-5 w-5 text-blue-600 mr-2" />
              Customer Tiers
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(tierStats).map(([tier, count]) => {
              const percentage =
                customers.length > 0 ? (count / customers.length) * 100 : 0;
              const colors = getTierColor(tier);

              return (
                <div key={tier} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Badge
                        className={`${colors.bg} ${colors.text} ${colors.border}`}
                      >
                        {tier.charAt(0).toUpperCase() + tier.slice(1)}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {count} customers
                      </span>
                    </div>
                    <span className="text-sm font-medium">
                      {percentage.toFixed(1)}%
                    </span>
                  </div>
                  <Progress value={percentage} className="h-2" />
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Top Customers */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="h-5 w-5 text-blue-600 mr-2" />
              Top Customers
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {topCustomers.map((customer, index) => (
              <div
                key={customer.id}
                className="flex items-center justify-between p-3 bg-accent/20 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-blue-gradient flex items-center justify-center text-white font-bold">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium">{customer.name}</p>
                    <div className="flex items-center space-x-2">
                      <Badge
                        className={
                          getTierColor(customer.tier).bg +
                          " " +
                          getTierColor(customer.tier).text
                        }
                      >
                        {customer.tier}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {customer.totalOrders} orders
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-blue-600">
                    {formatCurrency(customer.totalSpent)}
                  </p>
                </div>
              </div>
            ))}

            {topCustomers.length === 0 && (
              <div className="text-center py-6">
                <Users className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground">
                  No customer data available
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Customer Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Customer Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <DollarSign className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <h4 className="font-semibold mb-1">High Value Customers</h4>
              <p className="text-2xl font-bold text-blue-600">
                {customers.filter((c) => c.totalSpent > 200000).length}
              </p>
              <p className="text-sm text-muted-foreground">
                Spent over ₦200,000
              </p>
            </div>

            <div className="text-center p-4 bg-green-50 rounded-lg">
              <Users className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <h4 className="font-semibold mb-1">Loyal Customers</h4>
              <p className="text-2xl font-bold text-green-600">
                {customers.filter((c) => c.totalOrders >= 10).length}
              </p>
              <p className="text-sm text-muted-foreground">10+ orders placed</p>
            </div>

            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <Calendar className="h-8 w-8 text-orange-600 mx-auto mb-2" />
              <h4 className="font-semibold mb-1">New Customers</h4>
              <p className="text-2xl font-bold text-orange-600">
                {
                  customers.filter((c) => {
                    const threeMonthsAgo = new Date();
                    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
                    return c.dateJoined >= threeMonthsAgo;
                  }).length
                }
              </p>
              <p className="text-sm text-muted-foreground">
                Joined in last 3 months
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
