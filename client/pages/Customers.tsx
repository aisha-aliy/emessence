import { useState } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Plus,
  Search,
  Edit,
  Eye,
  Users,
  Phone,
  Mail,
  Calendar,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  Download,
  Upload,
  Filter,
  User,
  Star,
  MapPin,
} from "lucide-react";
import CustomerAnalytics from "@/components/CustomerAnalytics";
import {
  exportCustomersToCSV,
  parseCustomerCSV,
  downloadCustomerTemplate,
} from "@/utils/customerUtils";

interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address?: string;
  dateJoined: Date;
  lastPurchase?: Date;
  totalSpent: number;
  totalOrders: number;
  status: "active" | "inactive";
  tier: "bronze" | "silver" | "gold" | "platinum";
  notes?: string;
}

interface Purchase {
  id: number;
  date: Date;
  items: number;
  total: number;
  status: "completed" | "refunded";
}

// Mock customer data - in real app, this would come from backend
const mockCustomers: Customer[] = [
  {
    id: 1,
    name: "Sarah Johnson",
    email: "sarah.johnson@email.com",
    phone: "+234 802 123 4567",
    address: "123 Victoria Island, Lagos",
    dateJoined: new Date(2023, 8, 15),
    lastPurchase: new Date(2024, 0, 15),
    totalSpent: 285500,
    totalOrders: 12,
    status: "active",
    tier: "gold",
    notes: "Preferred customer, loves luxury lipsticks",
  },
  {
    id: 2,
    name: "Emma Wilson",
    email: "emma.wilson@email.com",
    phone: "+234 813 987 6543",
    address: "456 Lekki Phase 1, Lagos",
    dateJoined: new Date(2023, 10, 22),
    lastPurchase: new Date(2024, 0, 14),
    totalSpent: 167800,
    totalOrders: 8,
    status: "active",
    tier: "silver",
    notes: "Interested in skincare products",
  },
  {
    id: 3,
    name: "Lisa Brown",
    email: "lisa.brown@email.com",
    phone: "+234 705 456 7890",
    address: "789 Ikeja, Lagos",
    dateJoined: new Date(2023, 6, 10),
    lastPurchase: new Date(2024, 0, 12),
    totalSpent: 425600,
    totalOrders: 18,
    status: "active",
    tier: "platinum",
    notes: "VIP customer, bulk buyer for events",
  },
  {
    id: 4,
    name: "Maria Garcia",
    email: "maria.garcia@email.com",
    phone: "+234 816 234 5678",
    address: "321 Surulere, Lagos",
    dateJoined: new Date(2023, 11, 5),
    lastPurchase: new Date(2023, 11, 20),
    totalSpent: 89200,
    totalOrders: 4,
    status: "inactive",
    tier: "bronze",
  },
  {
    id: 5,
    name: "Jennifer Davis",
    email: "jennifer.davis@email.com",
    phone: "+234 904 567 8901",
    address: "654 Ajah, Lagos",
    dateJoined: new Date(2023, 9, 18),
    lastPurchase: new Date(2024, 0, 10),
    totalSpent: 198300,
    totalOrders: 9,
    status: "active",
    tier: "silver",
    notes: "Makeup artist, professional discount applied",
  },
];

// Mock purchase history
const mockPurchases: { [customerId: number]: Purchase[] } = {
  1: [
    {
      id: 1001,
      date: new Date(2024, 0, 15),
      items: 3,
      total: 85500,
      status: "completed",
    },
    {
      id: 998,
      date: new Date(2023, 11, 28),
      items: 2,
      total: 46200,
      status: "completed",
    },
    {
      id: 985,
      date: new Date(2023, 11, 10),
      items: 4,
      total: 98700,
      status: "completed",
    },
  ],
  2: [
    {
      id: 1003,
      date: new Date(2024, 0, 14),
      items: 5,
      total: 142800,
      status: "completed",
    },
    {
      id: 976,
      date: new Date(2023, 10, 25),
      items: 1,
      total: 25000,
      status: "completed",
    },
  ],
  3: [
    {
      id: 1004,
      date: new Date(2024, 0, 12),
      items: 2,
      total: 46200,
      status: "completed",
    },
    {
      id: 1005,
      date: new Date(2024, 0, 8),
      items: 6,
      total: 156800,
      status: "completed",
    },
    {
      id: 987,
      date: new Date(2023, 11, 15),
      items: 3,
      total: 78900,
      status: "refunded",
    },
  ],
};

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>(mockCustomers);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [filterTier, setFilterTier] = useState<
    "all" | "bronze" | "silver" | "gold" | "platinum"
  >("all");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null,
  );
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [newCustomer, setNewCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    notes: "",
  });
  const [isImporting, setIsImporting] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(amount);

  const formatDate = (date: Date) => date.toLocaleDateString("en-NG");

  const getTierColor = (tier: string) => {
    switch (tier) {
      case "platinum":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "gold":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "silver":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-orange-100 text-orange-800 border-orange-200";
    }
  };

  const getStatusColor = (status: string) => {
    return status === "active"
      ? "bg-green-100 text-green-800 border-green-200"
      : "bg-red-100 text-red-800 border-red-200";
  };

  const filteredCustomers = customers.filter((customer) => {
    const matchesSearch =
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone.includes(searchTerm);
    const matchesStatus =
      filterStatus === "all" || customer.status === filterStatus;
    const matchesTier = filterTier === "all" || customer.tier === filterTier;
    return matchesSearch && matchesStatus && matchesTier;
  });

  const addCustomer = () => {
    if (!newCustomer.name || !newCustomer.email || !newCustomer.phone) return;

    const customer: Customer = {
      id: Math.max(...customers.map((c) => c.id)) + 1,
      name: newCustomer.name,
      email: newCustomer.email,
      phone: newCustomer.phone,
      address: newCustomer.address,
      dateJoined: new Date(),
      totalSpent: 0,
      totalOrders: 0,
      status: "active",
      tier: "bronze",
      notes: newCustomer.notes,
    };

    setCustomers([...customers, customer]);
    setNewCustomer({ name: "", email: "", phone: "", address: "", notes: "" });
    setIsAddDialogOpen(false);
  };

  const updateCustomer = () => {
    if (!selectedCustomer) return;

    const updatedCustomers = customers.map((c) =>
      c.id === selectedCustomer.id
        ? {
            ...c,
            name: newCustomer.name,
            email: newCustomer.email,
            phone: newCustomer.phone,
            address: newCustomer.address,
            notes: newCustomer.notes,
          }
        : c,
    );

    setCustomers(updatedCustomers);
    setSelectedCustomer(null);
    setNewCustomer({ name: "", email: "", phone: "", address: "", notes: "" });
    setIsEditDialogOpen(false);
  };

  const openEditDialog = (customer: Customer) => {
    setSelectedCustomer(customer);
    setNewCustomer({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      address: customer.address || "",
      notes: customer.notes || "",
    });
    setIsEditDialogOpen(true);
  };

  const openProfile = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsProfileOpen(true);
  };

  const totalCustomers = customers.length;
  const activeCustomers = customers.filter((c) => c.status === "active").length;
  const totalRevenue = customers.reduce((sum, c) => sum + c.totalSpent, 0);
  const avgOrderValue =
    totalRevenue / customers.reduce((sum, c) => sum + c.totalOrders, 0) || 0;

  const handleExport = () => {
    exportCustomersToCSV(customers);
  };

  const handleImport = async (file: File) => {
    setIsImporting(true);
    try {
      const importedCustomers = await parseCustomerCSV(file);
      const validCustomers = importedCustomers.filter(
        (c) => c.name && c.email && c.phone,
      );

      const newCustomers: Customer[] = validCustomers.map((c, index) => ({
        id: Math.max(...customers.map((customer) => customer.id)) + index + 1,
        name: c.name!,
        email: c.email!,
        phone: c.phone!,
        address: c.address,
        dateJoined: new Date(),
        totalSpent: c.totalSpent || 0,
        totalOrders: c.totalOrders || 0,
        status: c.status || "active",
        tier: c.tier || "bronze",
        notes: c.notes,
      }));

      setCustomers([...customers, ...newCustomers]);
      setImportDialogOpen(false);
    } catch (error) {
      console.error("Import failed:", error);
      alert("Import failed. Please check your file format.");
    } finally {
      setIsImporting(false);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleImport(file);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Customer Management
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage customers, track purchases, and build relationships
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Upload className="h-4 w-4 mr-2" />
                  Import
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Import Customers</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-4">
                      Upload a CSV file with customer data. The file should
                      include columns for Name, Email, Phone, Address, Status,
                      Tier, and Notes.
                    </p>
                    <Button
                      variant="outline"
                      onClick={downloadCustomerTemplate}
                      className="w-full mb-4"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download Template
                    </Button>
                  </div>
                  <div>
                    <Label htmlFor="csv-file">Select CSV File</Label>
                    <Input
                      id="csv-file"
                      type="file"
                      accept=".csv"
                      onChange={handleFileSelect}
                      disabled={isImporting}
                    />
                  </div>
                  {isImporting && (
                    <div className="flex items-center space-x-2 text-blue-600">
                      <div className="animate-spin h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full"></div>
                      <span>Importing customers...</span>
                    </div>
                  )}
                </div>
              </DialogContent>
            </Dialog>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-blue-gradient hover:bg-blue-gradient-dark">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Customer
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Add New Customer</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      value={newCustomer.name}
                      onChange={(e) =>
                        setNewCustomer({ ...newCustomer, name: e.target.value })
                      }
                      placeholder="Enter customer name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={newCustomer.email}
                      onChange={(e) =>
                        setNewCustomer({
                          ...newCustomer,
                          email: e.target.value,
                        })
                      }
                      placeholder="Enter email address"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone *</Label>
                    <Input
                      id="phone"
                      value={newCustomer.phone}
                      onChange={(e) =>
                        setNewCustomer({
                          ...newCustomer,
                          phone: e.target.value,
                        })
                      }
                      placeholder="+234 XXX XXX XXXX"
                    />
                  </div>
                  <div>
                    <Label htmlFor="address">Address</Label>
                    <Input
                      id="address"
                      value={newCustomer.address}
                      onChange={(e) =>
                        setNewCustomer({
                          ...newCustomer,
                          address: e.target.value,
                        })
                      }
                      placeholder="Enter address"
                    />
                  </div>
                  <div>
                    <Label htmlFor="notes">Notes</Label>
                    <Input
                      id="notes"
                      value={newCustomer.notes}
                      onChange={(e) =>
                        setNewCustomer({
                          ...newCustomer,
                          notes: e.target.value,
                        })
                      }
                      placeholder="Customer preferences, notes..."
                    />
                  </div>
                  <div className="flex space-x-2 pt-4">
                    <Button
                      onClick={addCustomer}
                      className="flex-1 bg-blue-gradient"
                    >
                      Add Customer
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setIsAddDialogOpen(false)}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Tabs for Customer Directory and Analytics */}
        <Tabs defaultValue="directory" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger
              value="directory"
              className="flex items-center space-x-2"
            >
              <Users className="h-4 w-4" />
              <span>Customer Directory</span>
            </TabsTrigger>
            <TabsTrigger
              value="analytics"
              className="flex items-center space-x-2"
            >
              <TrendingUp className="h-4 w-4" />
              <span>Analytics & Insights</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="directory" className="mt-6">
            {/* Analytics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card className="blue-card">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <Users className="h-8 w-8 text-blue-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Total Customers
                      </p>
                      <p className="text-2xl font-bold text-blue-700">
                        {totalCustomers}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="blue-card">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <TrendingUp className="h-8 w-8 text-blue-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Active Customers
                      </p>
                      <p className="text-2xl font-bold text-blue-700">
                        {activeCustomers}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="blue-card">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <DollarSign className="h-8 w-8 text-blue-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Total Revenue
                      </p>
                      <p className="text-2xl font-bold text-blue-700">
                        {formatCurrency(totalRevenue)}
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
                      <p className="text-sm text-muted-foreground">
                        Avg Order Value
                      </p>
                      <p className="text-2xl font-bold text-blue-700">
                        {formatCurrency(avgOrderValue)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Search and Filters */}
            <Card>
              <CardContent className="p-4">
                <div className="flex flex-col lg:flex-row gap-4">
                  <div className="flex items-center space-x-2 flex-1">
                    <Search className="h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search customers by name, email, or phone..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="flex-1"
                    />
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <Filter className="h-4 w-4 text-muted-foreground" />
                      <select
                        value={filterStatus}
                        onChange={(e) =>
                          setFilterStatus(
                            e.target.value as "all" | "active" | "inactive",
                          )
                        }
                        className="px-3 py-2 border border-input rounded-md bg-background text-sm"
                      >
                        <option value="all">All Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Star className="h-4 w-4 text-muted-foreground" />
                      <select
                        value={filterTier}
                        onChange={(e) => setFilterTier(e.target.value as any)}
                        className="px-3 py-2 border border-input rounded-md bg-background text-sm"
                      >
                        <option value="all">All Tiers</option>
                        <option value="bronze">Bronze</option>
                        <option value="silver">Silver</option>
                        <option value="gold">Gold</option>
                        <option value="platinum">Platinum</option>
                      </select>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Customers List */}
            <Card>
              <CardHeader>
                <CardTitle>
                  Customer Directory ({filteredCustomers.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {filteredCustomers.length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-foreground mb-2">
                      No customers found
                    </h3>
                    <p className="text-muted-foreground">
                      {searchTerm
                        ? "Try adjusting your search terms"
                        : "Get started by adding your first customer"}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredCustomers.map((customer) => (
                      <div
                        key={customer.id}
                        className="border rounded-lg p-4 hover:bg-accent/30 transition-colors"
                      >
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <h4 className="font-semibold text-foreground text-lg">
                                {customer.name}
                              </h4>
                              <Badge className={getTierColor(customer.tier)}>
                                {customer.tier}
                              </Badge>
                              <Badge
                                className={getStatusColor(customer.status)}
                              >
                                {customer.status}
                              </Badge>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-sm text-muted-foreground">
                              <div className="flex items-center space-x-2">
                                <Mail className="h-3 w-3" />
                                <span>{customer.email}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Phone className="h-3 w-3" />
                                <span>{customer.phone}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Calendar className="h-3 w-3" />
                                <span>
                                  Joined {formatDate(customer.dateJoined)}
                                </span>
                              </div>
                              {customer.address && (
                                <div className="flex items-center space-x-2">
                                  <MapPin className="h-3 w-3" />
                                  <span>{customer.address}</span>
                                </div>
                              )}
                              <div className="flex items-center space-x-2">
                                <ShoppingBag className="h-3 w-3" />
                                <span>{customer.totalOrders} orders</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <DollarSign className="h-3 w-3" />
                                <span>
                                  {formatCurrency(customer.totalSpent)} spent
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openProfile(customer)}
                            >
                              <Eye className="h-3 w-3 mr-1" />
                              Profile
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openEditDialog(customer)}
                            >
                              <Edit className="h-3 w-3 mr-1" />
                              Edit
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Edit Customer Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Edit Customer</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="edit-name">Full Name *</Label>
                    <Input
                      id="edit-name"
                      value={newCustomer.name}
                      onChange={(e) =>
                        setNewCustomer({ ...newCustomer, name: e.target.value })
                      }
                      placeholder="Enter customer name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-email">Email *</Label>
                    <Input
                      id="edit-email"
                      type="email"
                      value={newCustomer.email}
                      onChange={(e) =>
                        setNewCustomer({
                          ...newCustomer,
                          email: e.target.value,
                        })
                      }
                      placeholder="Enter email address"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-phone">Phone *</Label>
                    <Input
                      id="edit-phone"
                      value={newCustomer.phone}
                      onChange={(e) =>
                        setNewCustomer({
                          ...newCustomer,
                          phone: e.target.value,
                        })
                      }
                      placeholder="+234 XXX XXX XXXX"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-address">Address</Label>
                    <Input
                      id="edit-address"
                      value={newCustomer.address}
                      onChange={(e) =>
                        setNewCustomer({
                          ...newCustomer,
                          address: e.target.value,
                        })
                      }
                      placeholder="Enter address"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-notes">Notes</Label>
                    <Input
                      id="edit-notes"
                      value={newCustomer.notes}
                      onChange={(e) =>
                        setNewCustomer({
                          ...newCustomer,
                          notes: e.target.value,
                        })
                      }
                      placeholder="Customer preferences, notes..."
                    />
                  </div>
                  <div className="flex space-x-2 pt-4">
                    <Button
                      onClick={updateCustomer}
                      className="flex-1 bg-blue-gradient"
                    >
                      Update Customer
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setIsEditDialogOpen(false)}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            {/* Customer Profile Dialog */}
            <Dialog open={isProfileOpen} onOpenChange={setIsProfileOpen}>
              <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="flex items-center space-x-2">
                    <User className="h-5 w-5" />
                    <span>Customer Profile</span>
                  </DialogTitle>
                </DialogHeader>
                {selectedCustomer && (
                  <div className="space-y-6">
                    {/* Customer Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h3 className="font-semibold text-lg mb-3">
                          {selectedCustomer.name}
                        </h3>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center space-x-2">
                            <Mail className="h-4 w-4 text-blue-500" />
                            <span>{selectedCustomer.email}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Phone className="h-4 w-4 text-blue-500" />
                            <span>{selectedCustomer.phone}</span>
                          </div>
                          {selectedCustomer.address && (
                            <div className="flex items-center space-x-2">
                              <MapPin className="h-4 w-4 text-blue-500" />
                              <span>{selectedCustomer.address}</span>
                            </div>
                          )}
                          <div className="flex items-center space-x-2">
                            <Calendar className="h-4 w-4 text-blue-500" />
                            <span>
                              Joined {formatDate(selectedCustomer.dateJoined)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center space-x-2">
                          <Badge
                            className={getTierColor(selectedCustomer.tier)}
                          >
                            {selectedCustomer.tier} Customer
                          </Badge>
                          <Badge
                            className={getStatusColor(selectedCustomer.status)}
                          >
                            {selectedCustomer.status}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-center">
                          <div className="bg-blue-50 p-3 rounded-lg">
                            <p className="text-2xl font-bold text-blue-600">
                              {selectedCustomer.totalOrders}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Total Orders
                            </p>
                          </div>
                          <div className="bg-blue-50 p-3 rounded-lg">
                            <p className="text-lg font-bold text-blue-600">
                              {formatCurrency(selectedCustomer.totalSpent)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Total Spent
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Notes */}
                    {selectedCustomer.notes && (
                      <div>
                        <h4 className="font-semibold mb-2">Notes</h4>
                        <p className="text-sm text-muted-foreground bg-accent/30 p-3 rounded-lg">
                          {selectedCustomer.notes}
                        </p>
                      </div>
                    )}

                    {/* Purchase History */}
                    <div>
                      <h4 className="font-semibold mb-3">Recent Purchases</h4>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {mockPurchases[selectedCustomer.id]?.map((purchase) => (
                          <div
                            key={purchase.id}
                            className="flex items-center justify-between p-3 bg-accent/20 rounded-lg"
                          >
                            <div>
                              <p className="font-medium">
                                Receipt #
                                {purchase.id.toString().padStart(6, "0")}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {formatDate(purchase.date)} • {purchase.items}{" "}
                                items
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold text-blue-600">
                                {formatCurrency(purchase.total)}
                              </p>
                              <Badge
                                className={
                                  purchase.status === "completed"
                                    ? "bg-green-100 text-green-800"
                                    : "bg-red-100 text-red-800"
                                }
                              >
                                {purchase.status}
                              </Badge>
                            </div>
                          </div>
                        )) || (
                          <p className="text-muted-foreground text-center py-4">
                            No purchase history available
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </TabsContent>

          <TabsContent value="analytics" className="mt-6">
            <CustomerAnalytics customers={customers} />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
