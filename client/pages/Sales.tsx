import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import SalesHistory from "@/components/SalesHistory";
import {
  Plus,
  Minus,
  ShoppingCart,
  User,
  Receipt,
  Trash2,
  Search,
  Package,
  DollarSign,
  Clock,
  Calendar,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import jsPDF from "jspdf";

interface Product {
  id: number;
  name: string;
  price: number;
  quantityAvailable: number;
  category: string;
}

interface CartItem {
  product: Product;
  quantity: number;
  subtotal: number;
}

interface Customer {
  name: string;
  phone: string;
  email: string;
}

interface Sale {
  id: number;
  customer: Customer;
  items: CartItem[];
  total: number;
  timestamp: Date;
  cashier: string;
}

// Mock products from inventory - in real app, this would come from backend
const mockProducts: Product[] = [
  {
    id: 1,
    name: "Luxury Lipstick - Ruby Red",
    price: 13500,
    quantityAvailable: 3,
    category: "Lipstick",
  },
  {
    id: 2,
    name: "Glow Foundation - Medium",
    price: 16500,
    quantityAvailable: 2,
    category: "Foundation",
  },
  {
    id: 3,
    name: "Sparkle Eyeshadow Palette",
    price: 26700,
    quantityAvailable: 1,
    category: "Eyeshadow",
  },
  {
    id: 4,
    name: "Radiance Serum",
    price: 36000,
    quantityAvailable: 15,
    category: "Skincare",
  },
  {
    id: 5,
    name: "Luxury Lipstick Set",
    price: 59700,
    quantityAvailable: 12,
    category: "Set",
  },
  {
    id: 6,
    name: "Crystal Highlighter",
    price: 20400,
    quantityAvailable: 25,
    category: "Highlighter",
  },
];

export default function Sales() {
  const [products] = useState<Product[]>(mockProducts);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [customer, setCustomer] = useState<Customer>({
    name: "",
    phone: "",
    email: "",
  });
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [saleComplete, setSaleComplete] = useState(false);
  const [currentSale, setCurrentSale] = useState<Sale | null>(null);

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const cartTotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(amount);

  const addToCart = (product: Product) => {
    const existingItem = cart.find((item) => item.product.id === product.id);

    if (existingItem) {
      if (existingItem.quantity < product.quantityAvailable) {
        updateCartQuantity(product.id, existingItem.quantity + 1);
      }
    } else {
      const newItem: CartItem = {
        product,
        quantity: 1,
        subtotal: product.price,
      };
      setCart([...cart, newItem]);
    }
  };

  const updateCartQuantity = (productId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCart(
      cart.map((item) => {
        if (item.product.id === productId) {
          return {
            ...item,
            quantity: newQuantity,
            subtotal: item.product.price * newQuantity,
          };
        }
        return item;
      }),
    );
  };

  const removeFromCart = (productId: number) => {
    setCart(cart.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
    setCustomer({ name: "", phone: "", email: "" });
  };

  const generateReceipt = (sale: Sale) => {
    const doc = new jsPDF();

    // Header
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text("Em & Essence Cosmetics", 20, 30);

    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text("Feel the Aura. Be the Glow.", 20, 40);

    // Receipt details
    doc.setFontSize(10);
    doc.text(`Receipt #: ${sale.id.toString().padStart(6, "0")}`, 20, 60);
    doc.text(`Date: ${sale.timestamp.toLocaleDateString("en-NG")}`, 20, 70);
    doc.text(`Time: ${sale.timestamp.toLocaleTimeString("en-NG")}`, 20, 80);
    doc.text(`Cashier: ${sale.cashier}`, 20, 90);

    // Customer info
    if (sale.customer.name) {
      doc.text(`Customer: ${sale.customer.name}`, 20, 110);
      if (sale.customer.phone) {
        doc.text(`Phone: ${sale.customer.phone}`, 20, 120);
      }
    }

    // Items header
    doc.setFont("helvetica", "bold");
    doc.text("Item", 20, 140);
    doc.text("Qty", 120, 140);
    doc.text("Price", 140, 140);
    doc.text("Subtotal", 170, 140);

    // Draw line
    doc.line(20, 145, 190, 145);

    // Items
    doc.setFont("helvetica", "normal");
    let yPos = 155;
    sale.items.forEach((item) => {
      // Truncate long product names
      const productName =
        item.product.name.length > 25
          ? item.product.name.substring(0, 25) + "..."
          : item.product.name;

      doc.text(productName, 20, yPos);
      doc.text(item.quantity.toString(), 120, yPos);
      doc.text(formatCurrency(item.product.price), 140, yPos);
      doc.text(formatCurrency(item.subtotal), 170, yPos);
      yPos += 10;
    });

    // Total line
    yPos += 10;
    doc.line(20, yPos, 190, yPos);
    yPos += 15;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("TOTAL:", 140, yPos);
    doc.text(formatCurrency(sale.total), 170, yPos);

    // Footer
    yPos += 30;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("Thank you for shopping with Em & Essence!", 20, yPos);
    doc.text("Visit us again soon for more beauty essentials!", 20, yPos + 10);

    // Download the PDF
    doc.save(`receipt-${sale.id.toString().padStart(6, "0")}.pdf`);
  };

  const processCheckout = async () => {
    if (cart.length === 0) return;

    setIsProcessing(true);

    // Simulate processing time
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const sale: Sale = {
      id: Date.now(), // In real app, this would come from backend
      customer,
      items: [...cart],
      total: cartTotal,
      timestamp: new Date(),
      cashier: "Admin User", // In real app, this would come from auth context
    };

    setCurrentSale(sale);

    // Generate receipt
    generateReceipt(sale);

    // Clear cart and show success
    clearCart();
    setIsProcessing(false);
    setSaleComplete(true);
    setIsCheckoutOpen(false);

    // Auto-hide success message after 5 seconds
    setTimeout(() => setSaleComplete(false), 5000);
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Sales & Receipts
            </h1>
            <p className="text-muted-foreground mt-1">
              Process sales, manage cart, and generate receipts
            </p>
          </div>

          {/* Cart Summary */}
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Cart Total</p>
              <p className="text-xl font-bold text-blue-600">
                {formatCurrency(cartTotal)}
              </p>
            </div>
            <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
              <DialogTrigger asChild>
                <Button
                  className="relative bg-blue-gradient hover:bg-blue-gradient-dark"
                  disabled={cart.length === 0}
                >
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Checkout
                  {cartItemCount > 0 && (
                    <Badge className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 bg-blue-600 text-white">
                      {cartItemCount}
                    </Badge>
                  )}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Complete Sale</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="customer-name">
                      Customer Name (Optional)
                    </Label>
                    <Input
                      id="customer-name"
                      value={customer.name}
                      onChange={(e) =>
                        setCustomer({ ...customer, name: e.target.value })
                      }
                      placeholder="Enter customer name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="customer-phone">Phone (Optional)</Label>
                    <Input
                      id="customer-phone"
                      value={customer.phone}
                      onChange={(e) =>
                        setCustomer({ ...customer, phone: e.target.value })
                      }
                      placeholder="Enter phone number"
                    />
                  </div>
                  <div>
                    <Label htmlFor="customer-email">Email (Optional)</Label>
                    <Input
                      id="customer-email"
                      type="email"
                      value={customer.email}
                      onChange={(e) =>
                        setCustomer({ ...customer, email: e.target.value })
                      }
                      placeholder="Enter email address"
                    />
                  </div>

                  {/* Order Summary */}
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-2">Order Summary</h4>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {cart.map((item) => (
                        <div
                          key={item.product.id}
                          className="flex justify-between text-sm"
                        >
                          <span>
                            {item.product.name} x{item.quantity}
                          </span>
                          <span>{formatCurrency(item.subtotal)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-between font-bold text-lg border-t pt-2 mt-2">
                      <span>Total:</span>
                      <span className="text-blue-600">
                        {formatCurrency(cartTotal)}
                      </span>
                    </div>
                  </div>

                  <div className="flex space-x-2 pt-4">
                    <Button
                      onClick={processCheckout}
                      className="flex-1 bg-blue-gradient"
                      disabled={isProcessing}
                    >
                      {isProcessing ? (
                        <>
                          <Clock className="h-4 w-4 mr-2 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <Receipt className="h-4 w-4 mr-2" />
                          Complete Sale
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setIsCheckoutOpen(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Success Message */}
        {saleComplete && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center space-x-3">
            <CheckCircle className="h-6 w-6 text-green-600" />
            <div>
              <h4 className="font-semibold text-green-800">
                Sale Completed Successfully!
              </h4>
              <p className="text-green-600">
                Receipt has been generated and downloaded.
              </p>
            </div>
          </div>
        )}

        {/* Tabs for Point of Sale and Sales History */}
        <Tabs defaultValue="pos" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="pos" className="flex items-center space-x-2">
              <ShoppingCart className="h-4 w-4" />
              <span>Point of Sale</span>
            </TabsTrigger>
            <TabsTrigger
              value="history"
              className="flex items-center space-x-2"
            >
              <Receipt className="h-4 w-4" />
              <span>Sales History</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pos" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Product Selection */}
              <div className="lg:col-span-2 space-y-6">
                {/* Search */}
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <Search className="h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search products..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="flex-1"
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Products Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filteredProducts.map((product) => (
                    <Card
                      key={product.id}
                      className="hover:shadow-lg transition-shadow"
                    >
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1">
                            <h3 className="font-semibold text-foreground leading-tight">
                              {product.name}
                            </h3>
                            <Badge variant="outline" className="mt-1">
                              {product.category}
                            </Badge>
                          </div>
                        </div>

                        <div className="flex items-center justify-between mb-3">
                          <span className="text-lg font-bold text-blue-600">
                            {formatCurrency(product.price)}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            Stock: {product.quantityAvailable}
                          </span>
                        </div>

                        <Button
                          onClick={() => addToCart(product)}
                          disabled={product.quantityAvailable === 0}
                          className="w-full bg-blue-gradient hover:bg-blue-gradient-dark"
                          size="sm"
                        >
                          {product.quantityAvailable === 0 ? (
                            <>
                              <AlertCircle className="h-4 w-4 mr-2" />
                              Out of Stock
                            </>
                          ) : (
                            <>
                              <Plus className="h-4 w-4 mr-2" />
                              Add to Cart
                            </>
                          )}
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {filteredProducts.length === 0 && (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-foreground mb-2">
                        No products found
                      </h3>
                      <p className="text-muted-foreground">
                        Try adjusting your search terms or check back later.
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Shopping Cart */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <ShoppingCart className="h-5 w-5 text-blue-600 mr-2" />
                      Shopping Cart ({cartItemCount})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {cart.length === 0 ? (
                      <div className="text-center py-8">
                        <ShoppingCart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">
                          Your cart is empty
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                          Add products to get started
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="space-y-3 max-h-64 overflow-y-auto">
                          {cart.map((item) => (
                            <div
                              key={item.product.id}
                              className="border rounded-lg p-3 bg-blue-50/30"
                            >
                              <div className="flex justify-between items-start mb-2">
                                <h4 className="font-medium text-sm leading-tight">
                                  {item.product.name}
                                </h4>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() =>
                                    removeFromCart(item.product.id)
                                  }
                                  className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>

                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                      updateCartQuantity(
                                        item.product.id,
                                        item.quantity - 1,
                                      )
                                    }
                                    className="h-6 w-6 p-0"
                                  >
                                    <Minus className="h-3 w-3" />
                                  </Button>
                                  <span className="text-sm font-medium w-8 text-center">
                                    {item.quantity}
                                  </span>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                      updateCartQuantity(
                                        item.product.id,
                                        item.quantity + 1,
                                      )
                                    }
                                    disabled={
                                      item.quantity >=
                                      item.product.quantityAvailable
                                    }
                                    className="h-6 w-6 p-0"
                                  >
                                    <Plus className="h-3 w-3" />
                                  </Button>
                                </div>
                                <span className="font-semibold text-blue-600">
                                  {formatCurrency(item.subtotal)}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="border-t pt-4">
                          <div className="flex justify-between items-center mb-3">
                            <span className="font-semibold">Total:</span>
                            <span className="text-xl font-bold text-blue-600">
                              {formatCurrency(cartTotal)}
                            </span>
                          </div>

                          <div className="space-y-2">
                            <Button
                              onClick={() => setIsCheckoutOpen(true)}
                              className="w-full bg-blue-gradient hover:bg-blue-gradient-dark"
                              disabled={cart.length === 0}
                            >
                              <Receipt className="h-4 w-4 mr-2" />
                              Proceed to Checkout
                            </Button>
                            <Button
                              variant="outline"
                              onClick={clearCart}
                              className="w-full"
                              disabled={cart.length === 0}
                            >
                              Clear Cart
                            </Button>
                          </div>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="history" className="mt-6">
            <SalesHistory />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
