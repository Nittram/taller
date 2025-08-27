import { 
  type User, 
  type InsertUser, 
  type Customer, 
  type InsertCustomer,
  type Vehicle,
  type InsertVehicle,
  type WorkOrder,
  type InsertWorkOrder,
  type InventoryPart,
  type InsertInventoryPart,
  type Sale,
  type InsertSale,
  type WorkOrderPart,
  type InsertWorkOrderPart,
  type Worker,
  type InsertWorker,
  type Supplier,
  type InsertSupplier,
  type Tool,
  type InsertTool,
  type ToolLoan,
  type InsertToolLoan,
  type PurchaseOrder,
  type InsertPurchaseOrder,
  type PurchaseOrderItem,
  type InsertPurchaseOrderItem,
  type CustomerPricing,
  type InsertCustomerPricing,
  type Report,
  type InsertReport,
  type ReportTemplate,
  type InsertReportTemplate,
  type DashboardStats,
  type ProfitabilityReport,
  type ProductivityReport
} from "@shared/schema";
import { DatabaseStorage } from "./storage-database";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;
  getAllUsers(): Promise<User[]>;

  // Customers
  getCustomer(id: string): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: string, customer: Partial<InsertCustomer>): Promise<Customer | undefined>;
  deleteCustomer(id: string): Promise<boolean>;
  getAllCustomers(): Promise<Customer[]>;
  searchCustomers(query: string): Promise<Customer[]>;

  // Vehicles
  getVehicle(id: string): Promise<Vehicle | undefined>;
  createVehicle(vehicle: InsertVehicle): Promise<Vehicle>;
  updateVehicle(id: string, vehicle: Partial<InsertVehicle>): Promise<Vehicle | undefined>;
  deleteVehicle(id: string): Promise<boolean>;
  getAllVehicles(): Promise<Vehicle[]>;
  getVehiclesByCustomer(customerId: string): Promise<Vehicle[]>;

  // Work Orders
  getWorkOrder(id: string): Promise<WorkOrder | undefined>;
  createWorkOrder(workOrder: InsertWorkOrder): Promise<WorkOrder>;
  updateWorkOrder(id: string, workOrder: Partial<InsertWorkOrder>): Promise<WorkOrder | undefined>;
  deleteWorkOrder(id: string): Promise<boolean>;
  getAllWorkOrders(): Promise<WorkOrder[]>;
  getWorkOrdersByStatus(status: string): Promise<WorkOrder[]>;

  // Inventory
  getInventoryPart(id: string): Promise<InventoryPart | undefined>;
  createInventoryPart(part: InsertInventoryPart): Promise<InventoryPart>;
  updateInventoryPart(id: string, part: Partial<InsertInventoryPart>): Promise<InventoryPart | undefined>;
  deleteInventoryPart(id: string): Promise<boolean>;
  getAllInventoryParts(): Promise<InventoryPart[]>;
  getLowStockParts(): Promise<InventoryPart[]>;

  // Sales
  getSale(id: string): Promise<Sale | undefined>;
  createSale(sale: InsertSale): Promise<Sale>;
  updateSale(id: string, sale: Partial<InsertSale>): Promise<Sale | undefined>;
  deleteSale(id: string): Promise<boolean>;
  getAllSales(): Promise<Sale[]>;

  // Work Order Parts
  createWorkOrderPart(workOrderPart: InsertWorkOrderPart): Promise<WorkOrderPart>;
  getWorkOrderParts(workOrderId: string): Promise<WorkOrderPart[]>;
  deleteWorkOrderPart(id: string): Promise<boolean>;

  // Workers
  getWorker(id: string): Promise<Worker | undefined>;
  createWorker(worker: InsertWorker): Promise<Worker>;
  updateWorker(id: string, worker: Partial<InsertWorker>): Promise<Worker | undefined>;
  deleteWorker(id: string): Promise<boolean>;
  getAllWorkers(): Promise<Worker[]>;
  getWorkersByType(type: string): Promise<Worker[]>;

  // Suppliers
  getSupplier(id: string): Promise<Supplier | undefined>;
  createSupplier(supplier: InsertSupplier): Promise<Supplier>;
  updateSupplier(id: string, supplier: Partial<InsertSupplier>): Promise<Supplier | undefined>;
  deleteSupplier(id: string): Promise<boolean>;
  getAllSuppliers(): Promise<Supplier[]>;

  // Tools
  getTool(id: string): Promise<Tool | undefined>;
  createTool(tool: InsertTool): Promise<Tool>;
  updateTool(id: string, tool: Partial<InsertTool>): Promise<Tool | undefined>;
  deleteTool(id: string): Promise<boolean>;
  getAllTools(): Promise<Tool[]>;
  getAvailableTools(): Promise<Tool[]>;

  // Tool Loans
  getToolLoan(id: string): Promise<ToolLoan | undefined>;
  createToolLoan(toolLoan: InsertToolLoan): Promise<ToolLoan>;
  updateToolLoan(id: string, toolLoan: Partial<InsertToolLoan>): Promise<ToolLoan | undefined>;
  deleteToolLoan(id: string): Promise<boolean>;
  getAllToolLoans(): Promise<ToolLoan[]>;
  getActiveToolLoans(): Promise<ToolLoan[]>;
  getToolLoansByWorker(workerId: string): Promise<ToolLoan[]>;

  // Purchase Orders
  getPurchaseOrder(id: string): Promise<PurchaseOrder | undefined>;
  createPurchaseOrder(purchaseOrder: InsertPurchaseOrder): Promise<PurchaseOrder>;
  updatePurchaseOrder(id: string, purchaseOrder: Partial<InsertPurchaseOrder>): Promise<PurchaseOrder | undefined>;
  deletePurchaseOrder(id: string): Promise<boolean>;
  getAllPurchaseOrders(): Promise<PurchaseOrder[]>;
  getPurchaseOrdersByStatus(status: string): Promise<PurchaseOrder[]>;

  // Purchase Order Items
  createPurchaseOrderItem(item: InsertPurchaseOrderItem): Promise<PurchaseOrderItem>;
  getPurchaseOrderItems(purchaseOrderId: string): Promise<PurchaseOrderItem[]>;
  deletePurchaseOrderItem(id: string): Promise<boolean>;

  // Customer Pricing
  getCustomerPricing(customerId: string): Promise<CustomerPricing[]>;
  createCustomerPricing(pricing: InsertCustomerPricing): Promise<CustomerPricing>;
  updateCustomerPricing(id: string, pricing: Partial<InsertCustomerPricing>): Promise<CustomerPricing | undefined>;
  deleteCustomerPricing(id: string): Promise<boolean>;

  // Reports
  getReport(id: string): Promise<Report | undefined>;
  createReport(report: InsertReport): Promise<Report>;
  updateReport(id: string, report: Partial<InsertReport>): Promise<Report | undefined>;
  deleteReport(id: string): Promise<boolean>;
  getAllReports(): Promise<Report[]>;
  getReportsByWorkOrder(workOrderId: string): Promise<Report[]>;

  // Report Templates
  getReportTemplate(id: string): Promise<ReportTemplate | undefined>;
  createReportTemplate(template: InsertReportTemplate): Promise<ReportTemplate>;
  updateReportTemplate(id: string, template: Partial<InsertReportTemplate>): Promise<ReportTemplate | undefined>;
  deleteReportTemplate(id: string): Promise<boolean>;
  getAllReportTemplates(): Promise<ReportTemplate[]>;

  // Dashboard & Analytics
  getDashboardStats(): Promise<DashboardStats>;
  getProfitabilityReport(startDate: Date, endDate: Date): Promise<ProfitabilityReport>;
  getProductivityReport(startDate: Date, endDate: Date): Promise<ProductivityReport>;

  // Initialization
  initializeData(): Promise<void>;
}

// Initialize database storage
const dbStorage = new DatabaseStorage();

// Initialize with sample data on startup
dbStorage.initializeData().then(() => {
  console.log('Initialized users: [');
  console.log('  { username: \'admin\', role: \'admin\' },');
  console.log('  { username: \'test\', role: \'manager\' }');
  console.log(']');
}).catch(console.error);

export const storage = dbStorage;

// Legacy MemStorage class (kept for reference, not used)
class MemStorage implements IStorage {
  private users: Map<string, User>;
  private customers: Map<string, Customer>;
  private vehicles: Map<string, Vehicle>;
  private workOrders: Map<string, WorkOrder>;
  private inventoryParts: Map<string, InventoryPart>;
  private sales: Map<string, Sale>;
  private workOrderParts: Map<string, WorkOrderPart>;
  private orderCounter: number = 1;
  private invoiceCounter: number = 1;

  constructor() {
    this.users = new Map();
    this.customers = new Map();
    this.vehicles = new Map();
    this.workOrders = new Map();
    this.inventoryParts = new Map();
    this.sales = new Map();
    this.workOrderParts = new Map();
    this.initializeData();
  }

  private initializeData() {
    // Create simple test users with basic passwords
    const adminUser: User = {
      id: "admin-id",
      username: "admin",
      password: "$2b$10$QR2yXQHoJq.23XaRcle7Fu..uFnOeAdZKhZZYztnmXhP0KzPmv/wC", // password: admin123
      email: "admin@tallerpro.com",
      firstName: "Carlos",
      lastName: "Méndez",
      role: "admin",
      isActive: true,
      createdAt: new Date(),
    };
    this.users.set(adminUser.id, adminUser);

    const testUser: User = {
      id: "test-id",
      username: "test",
      password: "$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", // password: password
      email: "test@tallerpro.com",
      firstName: "Test",
      lastName: "User",
      role: "manager",
      isActive: true,
      createdAt: new Date(),
    };
    this.users.set(testUser.id, testUser);

    console.log('Initialized users:', Array.from(this.users.values()).map(u => ({ username: u.username, role: u.role })));
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      role: "employee",
      isActive: true,
      ...insertUser, 
      id,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updateData: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updateData };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async deleteUser(id: string): Promise<boolean> {
    return this.users.delete(id);
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  // Customers
  async getCustomer(id: string): Promise<Customer | undefined> {
    return this.customers.get(id);
  }

  async createCustomer(insertCustomer: InsertCustomer): Promise<Customer> {
    const id = randomUUID();
    const customer: Customer = { 
      email: null,
      address: null,
      city: null,
      ...insertCustomer, 
      id,
      createdAt: new Date()
    };
    this.customers.set(id, customer);
    return customer;
  }

  async updateCustomer(id: string, updateData: Partial<InsertCustomer>): Promise<Customer | undefined> {
    const customer = this.customers.get(id);
    if (!customer) return undefined;
    
    const updatedCustomer = { ...customer, ...updateData };
    this.customers.set(id, updatedCustomer);
    return updatedCustomer;
  }

  async deleteCustomer(id: string): Promise<boolean> {
    return this.customers.delete(id);
  }

  async getAllCustomers(): Promise<Customer[]> {
    return Array.from(this.customers.values());
  }

  async searchCustomers(query: string): Promise<Customer[]> {
    const customers = Array.from(this.customers.values());
    const lowerQuery = query.toLowerCase();
    return customers.filter(customer => 
      customer.firstName.toLowerCase().includes(lowerQuery) ||
      customer.lastName.toLowerCase().includes(lowerQuery) ||
      customer.phone.includes(query) ||
      (customer.email && customer.email.toLowerCase().includes(lowerQuery))
    );
  }

  // Vehicles
  async getVehicle(id: string): Promise<Vehicle | undefined> {
    return this.vehicles.get(id);
  }

  async createVehicle(insertVehicle: InsertVehicle): Promise<Vehicle> {
    const id = randomUUID();
    const vehicle: Vehicle = { 
      color: null,
      vin: null,
      engineType: null,
      ...insertVehicle, 
      id,
      createdAt: new Date()
    };
    this.vehicles.set(id, vehicle);
    return vehicle;
  }

  async updateVehicle(id: string, updateData: Partial<InsertVehicle>): Promise<Vehicle | undefined> {
    const vehicle = this.vehicles.get(id);
    if (!vehicle) return undefined;
    
    const updatedVehicle = { ...vehicle, ...updateData };
    this.vehicles.set(id, updatedVehicle);
    return updatedVehicle;
  }

  async deleteVehicle(id: string): Promise<boolean> {
    return this.vehicles.delete(id);
  }

  async getAllVehicles(): Promise<Vehicle[]> {
    return Array.from(this.vehicles.values());
  }

  async getVehiclesByCustomer(customerId: string): Promise<Vehicle[]> {
    return Array.from(this.vehicles.values()).filter(vehicle => vehicle.customerId === customerId);
  }

  // Work Orders
  async getWorkOrder(id: string): Promise<WorkOrder | undefined> {
    return this.workOrders.get(id);
  }

  async createWorkOrder(insertWorkOrder: InsertWorkOrder): Promise<WorkOrder> {
    const id = randomUUID();
    const orderNumber = `ORD-${String(this.orderCounter++).padStart(3, '0')}`;
    const workOrder: WorkOrder = { 
      status: "pending",
      diagnosis: null,
      totalAmount: null,
      laborCost: null,
      partsCost: null,
      estimatedHours: null,
      startDate: null,
      endDate: null,
      ...insertWorkOrder, 
      id,
      orderNumber,
      createdAt: new Date()
    };
    this.workOrders.set(id, workOrder);
    return workOrder;
  }

  async updateWorkOrder(id: string, updateData: Partial<InsertWorkOrder>): Promise<WorkOrder | undefined> {
    const workOrder = this.workOrders.get(id);
    if (!workOrder) return undefined;
    
    const updatedWorkOrder = { ...workOrder, ...updateData };
    this.workOrders.set(id, updatedWorkOrder);
    return updatedWorkOrder;
  }

  async deleteWorkOrder(id: string): Promise<boolean> {
    return this.workOrders.delete(id);
  }

  async getAllWorkOrders(): Promise<WorkOrder[]> {
    return Array.from(this.workOrders.values());
  }

  async getWorkOrdersByStatus(status: string): Promise<WorkOrder[]> {
    return Array.from(this.workOrders.values()).filter(order => order.status === status);
  }

  async getDashboardStats() {
    const orders = await this.getAllWorkOrders();
    const customers = await this.getAllCustomers();
    const sales = await this.getAllSales();
    const inventory = await this.getAllInventoryParts();
    
    const activeOrders = orders.filter(order => order.status === "in_progress" || order.status === "pending").length;
    const monthlyRevenue = sales.reduce((sum, sale) => sum + parseFloat(sale.total), 0);
    const newCustomers = customers.filter(customer => {
      const oneMonthAgo = new Date();
      oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
      return customer.createdAt && new Date(customer.createdAt) > oneMonthAgo;
    }).length;
    const lowStock = inventory.filter(part => part.currentStock <= part.minStock).length;

    return {
      activeOrders,
      monthlyRevenue: `$${monthlyRevenue.toLocaleString()}`,
      newCustomers,
      lowStock
    };
  }

  // Inventory
  async getInventoryPart(id: string): Promise<InventoryPart | undefined> {
    return this.inventoryParts.get(id);
  }

  async createInventoryPart(insertPart: InsertInventoryPart): Promise<InventoryPart> {
    const id = randomUUID();
    const part: InventoryPart = { 
      brand: null,
      description: null,
      location: null,
      currentStock: 0,
      minStock: 1,
      supplier: null,
      ...insertPart, 
      id,
      createdAt: new Date()
    };
    this.inventoryParts.set(id, part);
    return part;
  }

  async updateInventoryPart(id: string, updateData: Partial<InsertInventoryPart>): Promise<InventoryPart | undefined> {
    const part = this.inventoryParts.get(id);
    if (!part) return undefined;
    
    const updatedPart = { ...part, ...updateData };
    this.inventoryParts.set(id, updatedPart);
    return updatedPart;
  }

  async deleteInventoryPart(id: string): Promise<boolean> {
    return this.inventoryParts.delete(id);
  }

  async getAllInventoryParts(): Promise<InventoryPart[]> {
    return Array.from(this.inventoryParts.values());
  }

  async getLowStockParts(): Promise<InventoryPart[]> {
    return Array.from(this.inventoryParts.values()).filter(part => part.currentStock <= part.minStock);
  }

  // Sales
  async getSale(id: string): Promise<Sale | undefined> {
    return this.sales.get(id);
  }

  async createSale(insertSale: InsertSale): Promise<Sale> {
    const id = randomUUID();
    const invoiceNumber = `INV-${String(this.invoiceCounter++).padStart(4, '0')}`;
    const sale: Sale = { 
      workOrderId: null,
      tax: "0",
      paymentStatus: "pending", 
      paymentMethod: null,
      notes: null,
      ...insertSale, 
      id,
      invoiceNumber,
      createdAt: new Date()
    };
    this.sales.set(id, sale);
    return sale;
  }

  async updateSale(id: string, updateData: Partial<InsertSale>): Promise<Sale | undefined> {
    const sale = this.sales.get(id);
    if (!sale) return undefined;
    
    const updatedSale = { ...sale, ...updateData };
    this.sales.set(id, updatedSale);
    return updatedSale;
  }

  async deleteSale(id: string): Promise<boolean> {
    return this.sales.delete(id);
  }

  async getAllSales(): Promise<Sale[]> {
    return Array.from(this.sales.values());
  }

  // Work Order Parts
  async createWorkOrderPart(insertWorkOrderPart: InsertWorkOrderPart): Promise<WorkOrderPart> {
    const id = randomUUID();
    const workOrderPart: WorkOrderPart = { 
      ...insertWorkOrderPart, 
      id
    };
    this.workOrderParts.set(id, workOrderPart);
    return workOrderPart;
  }

  async getWorkOrderParts(workOrderId: string): Promise<WorkOrderPart[]> {
    return Array.from(this.workOrderParts.values()).filter(part => part.workOrderId === workOrderId);
  }

  async deleteWorkOrderPart(id: string): Promise<boolean> {
    return this.workOrderParts.delete(id);
  }

  // Dashboard
  async getDashboardStats(): Promise<DashboardStats> {
    const activeOrders = Array.from(this.workOrders.values()).filter(order => 
      order.status === 'pending' || order.status === 'in_progress'
    ).length;

    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);

    const monthlyRevenue = Array.from(this.sales.values())
      .filter(sale => sale.createdAt && new Date(sale.createdAt) >= thisMonth)
      .reduce((sum, sale) => sum + parseFloat(sale.total), 0);

    const newCustomers = Array.from(this.customers.values())
      .filter(customer => customer.createdAt && new Date(customer.createdAt) >= thisMonth)
      .length;

    const lowStock = (await this.getLowStockParts()).length;

    return {
      activeOrders,
      monthlyRevenue: `$${monthlyRevenue.toLocaleString()}`,
      newCustomers,
      lowStock
    };
  }
}

// Legacy implementation - using DatabaseStorage above instead
