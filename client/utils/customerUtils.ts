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

export const exportCustomersToCSV = (customers: Customer[]) => {
  const headers = [
    "ID",
    "Name",
    "Email",
    "Phone",
    "Address",
    "Date Joined",
    "Last Purchase",
    "Total Spent",
    "Total Orders",
    "Status",
    "Tier",
    "Notes",
  ];

  const csvContent = [
    headers.join(","),
    ...customers.map((customer) =>
      [
        customer.id,
        `"${customer.name}"`,
        `"${customer.email}"`,
        `"${customer.phone}"`,
        `"${customer.address || ""}"`,
        customer.dateJoined.toISOString().split("T")[0],
        customer.lastPurchase
          ? customer.lastPurchase.toISOString().split("T")[0]
          : "",
        customer.totalSpent,
        customer.totalOrders,
        customer.status,
        customer.tier,
        `"${customer.notes || ""}"`,
      ].join(","),
    ),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `customers-export-${new Date().toISOString().split("T")[0]}.csv`,
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

export const parseCustomerCSV = (file: File): Promise<Partial<Customer>[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const lines = text.split("\n");
        const headers = lines[0].split(",").map((h) => h.trim());

        const customers: Partial<Customer>[] = [];

        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim();
          if (!line) continue;

          const values = line
            .split(",")
            .map((v) => v.replace(/^"|"$/g, "").trim());

          const customer: Partial<Customer> = {
            name: values[headers.indexOf("Name")] || "",
            email: values[headers.indexOf("Email")] || "",
            phone: values[headers.indexOf("Phone")] || "",
            address: values[headers.indexOf("Address")] || "",
            status:
              (values[headers.indexOf("Status")] as "active" | "inactive") ||
              "active",
            tier:
              (values[headers.indexOf("Tier")] as
                | "bronze"
                | "silver"
                | "gold"
                | "platinum") || "bronze",
            notes: values[headers.indexOf("Notes")] || "",
            totalSpent: parseFloat(values[headers.indexOf("Total Spent")]) || 0,
            totalOrders: parseInt(values[headers.indexOf("Total Orders")]) || 0,
          };

          if (customer.name && customer.email && customer.phone) {
            customers.push(customer);
          }
        }

        resolve(customers);
      } catch (error) {
        reject(new Error("Failed to parse CSV file. Please check the format."));
      }
    };

    reader.onerror = () => {
      reject(new Error("Failed to read file."));
    };

    reader.readAsText(file);
  });
};

export const downloadCustomerTemplate = () => {
  const headers = [
    "Name",
    "Email",
    "Phone",
    "Address",
    "Status",
    "Tier",
    "Notes",
  ];

  const sampleData = [
    [
      "John Doe",
      "john.doe@email.com",
      "+234 800 123 4567",
      "123 Sample Street, Lagos",
      "active",
      "bronze",
      "Sample customer notes",
    ],
  ];

  const csvContent = [
    headers.join(","),
    ...sampleData.map((row) => row.map((cell) => `"${cell}"`).join(",")),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "customer-import-template.csv");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};
