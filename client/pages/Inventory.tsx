import { useState } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
  Package,
  Edit,
  AlertTriangle,
  DollarSign,
  Hash,
  Sparkles,
} from "lucide-react";

interface Product {
  id: number;
  name: string;
  price: number;
  quantityAvailable: number;
  quantitySold: number;
  category: string;
  lowStockThreshold: number;
}

// Mock data - in a real app, this would come from your backend
const mockProducts: Product[] = [
  {
    id: 1,
    name: "Luxury Lipstick - Ruby Red",
    price: 13500,
    quantityAvailable: 3,
    quantitySold: 27,
    category: "Lipstick",
    lowStockThreshold: 10,
  },
  {
    id: 2,
    name: "Glow Foundation - Medium",
    price: 16500,
    quantityAvailable: 2,
    quantitySold: 18,
    category: "Foundation",
    lowStockThreshold: 8,
  },
  {
    id: 3,
    name: "Sparkle Eyeshadow Palette",
    price: 26700,
    quantityAvailable: 1,
    quantitySold: 12,
    category: "Eyeshadow",
    lowStockThreshold: 5,
  },
  {
    id: 4,
    name: "Radiance Serum",
    price: 36000,
    quantityAvailable: 15,
    quantitySold: 8,
    category: "Skincare",
    lowStockThreshold: 5,
  },
  {
    id: 5,
    name: "Luxury Lipstick Set",
    price: 59700,
    quantityAvailable: 12,
    quantitySold: 6,
    category: "Set",
    lowStockThreshold: 8,
  },
  {
    id: 6,
    name: "Crystal Highlighter",
    price: 20400,
    quantityAvailable: 25,
    quantitySold: 14,
    category: "Highlighter",
    lowStockThreshold: 10,
  },
];

export default function Inventory() {
  const [products, setProducts] = useState<Product[]>(mockProducts);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newProduct, setNewProduct] = useState({
    name: "",
    price: "",
    quantityAvailable: "",
    category: "",
    lowStockThreshold: "10",
  });

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const lowStockProducts = products.filter(
    (p) => p.quantityAvailable <= p.lowStockThreshold,
  );
  const totalValue = products.reduce(
    (sum, p) => sum + p.price * p.quantityAvailable,
    0,
  );

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(amount);

  const handleAddProduct = () => {
    if (!newProduct.name || !newProduct.price || !newProduct.quantityAvailable)
      return;

    const product: Product = {
      id: Math.max(...products.map((p) => p.id)) + 1,
      name: newProduct.name,
      price: parseFloat(newProduct.price),
      quantityAvailable: parseInt(newProduct.quantityAvailable),
      quantitySold: 0,
      category: newProduct.category || "General",
      lowStockThreshold: parseInt(newProduct.lowStockThreshold),
    };

    setProducts([...products, product]);
    setNewProduct({
      name: "",
      price: "",
      quantityAvailable: "",
      category: "",
      lowStockThreshold: "10",
    });
    setIsAddDialogOpen(false);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setNewProduct({
      name: product.name,
      price: product.price.toString(),
      quantityAvailable: product.quantityAvailable.toString(),
      category: product.category,
      lowStockThreshold: product.lowStockThreshold.toString(),
    });
  };

  const handleUpdateProduct = () => {
    if (
      !editingProduct ||
      !newProduct.name ||
      !newProduct.price ||
      !newProduct.quantityAvailable
    )
      return;

    const updatedProducts = products.map((p) =>
      p.id === editingProduct.id
        ? {
            ...p,
            name: newProduct.name,
            price: parseFloat(newProduct.price),
            quantityAvailable: parseInt(newProduct.quantityAvailable),
            category: newProduct.category || "General",
            lowStockThreshold: parseInt(newProduct.lowStockThreshold),
          }
        : p,
    );

    setProducts(updatedProducts);
    setEditingProduct(null);
    setNewProduct({
      name: "",
      price: "",
      quantityAvailable: "",
      category: "",
      lowStockThreshold: "10",
    });
  };

  const getStockStatus = (product: Product) => {
    if (product.quantityAvailable === 0)
      return {
        label: "Out of Stock",
        className: "bg-blue-100 text-blue-800 border-blue-200",
      };
    if (product.quantityAvailable <= product.lowStockThreshold)
      return {
        label: "Low Stock",
        className: "bg-blue-100 text-blue-800 border-blue-200",
      };
    return {
      label: "In Stock",
      className: "bg-green-100 text-green-800 border-green-200",
    };
  };

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Inventory Management
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage your cosmetics inventory and track stock levels
            </p>
          </div>

          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-gradient hover:bg-blue-gradient-dark transition-all duration-200">
                <Plus className="h-4 w-4 mr-2" />
                Add Product
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Add New Product</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Product Name</Label>
                  <Input
                    id="name"
                    value={newProduct.name}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, name: e.target.value })
                    }
                    placeholder="Enter product name"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="price">Price (₦)</Label>
                    <Input
                      id="price"
                      type="number"
                      step="1"
                      value={newProduct.price}
                      onChange={(e) =>
                        setNewProduct({ ...newProduct, price: e.target.value })
                      }
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <Label htmlFor="quantity">Quantity</Label>
                    <Input
                      id="quantity"
                      type="number"
                      value={newProduct.quantityAvailable}
                      onChange={(e) =>
                        setNewProduct({
                          ...newProduct,
                          quantityAvailable: e.target.value,
                        })
                      }
                      placeholder="0"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Input
                      id="category"
                      value={newProduct.category}
                      onChange={(e) =>
                        setNewProduct({
                          ...newProduct,
                          category: e.target.value,
                        })
                      }
                      placeholder="Lipstick, Foundation, etc."
                    />
                  </div>
                  <div>
                    <Label htmlFor="threshold">Low Stock Alert</Label>
                    <Input
                      id="threshold"
                      type="number"
                      value={newProduct.lowStockThreshold}
                      onChange={(e) =>
                        setNewProduct({
                          ...newProduct,
                          lowStockThreshold: e.target.value,
                        })
                      }
                      placeholder="10"
                    />
                  </div>
                </div>
                <div className="flex space-x-2 pt-4">
                  <Button onClick={handleAddProduct} className="flex-1">
                    Add Product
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

        {/* Inventory Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="glass-effect">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Products
              </CardTitle>
              <Package className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-700">
                {products.length}
              </div>
              <p className="text-xs text-muted-foreground">
                Items in inventory
              </p>
            </CardContent>
          </Card>

          <Card className="glass-effect">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Inventory Value
              </CardTitle>
              <DollarSign className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-700">
                {formatCurrency(totalValue)}
              </div>
              <p className="text-xs text-muted-foreground">Total stock value</p>
            </CardContent>
          </Card>

          <Card className="glass-effect border-l-4 border-l-blue-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Low Stock Items
              </CardTitle>
              <AlertTriangle className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {lowStockProducts.length}
              </div>
              <p className="text-xs text-muted-foreground">Need restocking</p>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products by name or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1"
              />
            </div>
          </CardContent>
        </Card>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => {
            const stockStatus = getStockStatus(product);

            return (
              <Card
                key={product.id}
                className="glass-effect hover:shadow-lg transition-shadow"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg leading-tight">
                        {product.name}
                      </CardTitle>
                      <Badge variant="outline" className="mt-2">
                        {product.category}
                      </Badge>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditProduct(product)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-blue-600">
                      {formatCurrency(product.price)}
                    </span>
                    <Badge className={stockStatus.className}>
                      {stockStatus.label}
                    </Badge>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground flex items-center">
                        <Hash className="h-3 w-3 mr-1 text-blue-500" />
                        In Stock
                      </span>
                      <span className="font-medium">
                        {product.quantityAvailable}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground flex items-center">
                        <Sparkles className="h-3 w-3 mr-1 text-blue-500" />
                        Sold
                      </span>
                      <span className="font-medium">
                        {product.quantitySold}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Stock Value</span>
                      <span className="font-medium">
                        {formatCurrency(
                          product.price * product.quantityAvailable,
                        )}
                      </span>
                    </div>
                  </div>

                  {product.quantityAvailable <= product.lowStockThreshold && (
                    <div className="flex items-center space-x-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <AlertTriangle className="h-4 w-4 text-blue-500" />
                      <span className="text-sm text-blue-600">
                        Low stock: {product.quantityAvailable} remaining
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {filteredProducts.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                No products found
              </h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm
                  ? "Try adjusting your search terms"
                  : "Get started by adding your first product"}
              </p>
              {!searchTerm && (
                <Button onClick={() => setIsAddDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Product
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Edit Product Dialog */}
        <Dialog
          open={!!editingProduct}
          onOpenChange={(open) => !open && setEditingProduct(null)}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Edit Product</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-name">Product Name</Label>
                <Input
                  id="edit-name"
                  value={newProduct.name}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, name: e.target.value })
                  }
                  placeholder="Enter product name"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-price">Price (₦)</Label>
                  <Input
                    id="edit-price"
                    type="number"
                    step="1"
                    value={newProduct.price}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, price: e.target.value })
                    }
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-quantity">Quantity</Label>
                  <Input
                    id="edit-quantity"
                    type="number"
                    value={newProduct.quantityAvailable}
                    onChange={(e) =>
                      setNewProduct({
                        ...newProduct,
                        quantityAvailable: e.target.value,
                      })
                    }
                    placeholder="0"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-category">Category</Label>
                  <Input
                    id="edit-category"
                    value={newProduct.category}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, category: e.target.value })
                    }
                    placeholder="Lipstick, Foundation, etc."
                  />
                </div>
                <div>
                  <Label htmlFor="edit-threshold">Low Stock Alert</Label>
                  <Input
                    id="edit-threshold"
                    type="number"
                    value={newProduct.lowStockThreshold}
                    onChange={(e) =>
                      setNewProduct({
                        ...newProduct,
                        lowStockThreshold: e.target.value,
                      })
                    }
                    placeholder="10"
                  />
                </div>
              </div>
              <div className="flex space-x-2 pt-4">
                <Button onClick={handleUpdateProduct} className="flex-1">
                  Update Product
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setEditingProduct(null)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
