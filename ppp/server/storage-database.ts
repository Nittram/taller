import { 
  users, customers, vehicles, workOrders, inventoryParts, sales, workOrderParts,
  workers, suppliers, tools, toolLoans, purchaseOrders, purchaseOrderItems,
  customerPricing, reports, reportTemplates,
  type User, type InsertUser, type Customer, type InsertCustomer,
  type Vehicle, type InsertVehicle, type WorkOrder, type InsertWorkOrder,
  type InventoryPart, type InsertInventoryPart, type Sale, type InsertSale,
  type WorkOrderPart, type InsertWorkOrderPart, type Worker, type InsertWorker,
  type Supplier, type InsertSupplier, type Tool, type InsertTool,
  type ToolLoan, type InsertToolLoan, type PurchaseOrder, type InsertPurchaseOrder,
  type PurchaseOrderItem, type InsertPurchaseOrderItem,
  type CustomerPricing, type InsertCustomerPricing,
  type Report, type InsertReport, type ReportTemplate, type InsertReportTemplate,
  type DashboardStats, type ProfitabilityReport, type ProductivityReport
} from "@shared/schema";
import { db } from "./db";
import { eq, like, desc, asc, count, sum, sql, and, gte, lte } from "drizzle-orm";
import bcrypt from "bcrypt";
import { IStorage } from "./storage";

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const [user] = await db
      .insert(users)
      .values({ ...insertUser, password: hashedPassword })
      .returning();
    return user;
  }

  async updateUser(id: string, userData: Partial<InsertUser>): Promise<User | undefined> {
    const updateData = { ...userData };
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }
    const [user] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async deleteUser(id: string): Promise<boolean> {
    const result = await db.delete(users).where(eq(users.id, id));
    return result.rowCount! > 0;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(asc(users.firstName));
  }

  // Customers
  async getCustomer(id: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.id, id));
    return customer || undefined;
  }

  async createCustomer(insertCustomer: InsertCustomer): Promise<Customer> {
    const [customer] = await db
      .insert(customers)
      .values(insertCustomer)
      .returning();
    return customer;
  }

  async updateCustomer(id: string, customerData: Partial<InsertCustomer>): Promise<Customer | undefined> {
    const [customer] = await db
      .update(customers)
      .set(customerData)
      .where(eq(customers.id, id))
      .returning();
    return customer || undefined;
  }

  async deleteCustomer(id: string): Promise<boolean> {
    const result = await db.delete(customers).where(eq(customers.id, id));
    return result.rowCount! > 0;
  }

  async getAllCustomers(): Promise<Customer[]> {
    return await db.select().from(customers).orderBy(asc(customers.firstName));
  }

  async searchCustomers(query: string): Promise<Customer[]> {
    return await db
      .select()
      .from(customers)
      .where(
        sql`${customers.firstName} ILIKE ${`%${query}%`} OR ${customers.firstLastName} ILIKE ${`%${query}%`} OR ${customers.run} ILIKE ${`%${query}%`}`
      )
      .orderBy(asc(customers.firstName));
  }

  // Vehicles
  async getVehicle(id: string): Promise<Vehicle | undefined> {
    const [vehicle] = await db.select().from(vehicles).where(eq(vehicles.id, id));
    return vehicle || undefined;
  }

  async createVehicle(insertVehicle: InsertVehicle): Promise<Vehicle> {
    const [vehicle] = await db
      .insert(vehicles)
      .values(insertVehicle)
      .returning();
    return vehicle;
  }

  async updateVehicle(id: string, vehicleData: Partial<InsertVehicle>): Promise<Vehicle | undefined> {
    const [vehicle] = await db
      .update(vehicles)
      .set(vehicleData)
      .where(eq(vehicles.id, id))
      .returning();
    return vehicle || undefined;
  }

  async deleteVehicle(id: string): Promise<boolean> {
    const result = await db.delete(vehicles).where(eq(vehicles.id, id));
    return result.rowCount! > 0;
  }

  async getAllVehicles(): Promise<Vehicle[]> {
    return await db.select().from(vehicles).orderBy(asc(vehicles.plate));
  }

  async getVehiclesByCustomer(customerId: string): Promise<Vehicle[]> {
    return await db
      .select()
      .from(vehicles)
      .where(eq(vehicles.customerId, customerId))
      .orderBy(asc(vehicles.plate));
  }

  // Work Orders
  async getWorkOrder(id: string): Promise<WorkOrder | undefined> {
    const [workOrder] = await db.select().from(workOrders).where(eq(workOrders.id, id));
    return workOrder || undefined;
  }

  async createWorkOrder(insertWorkOrder: InsertWorkOrder): Promise<WorkOrder> {
    // Generate order number
    const orderCount = await db.select({ count: count() }).from(workOrders);
    const orderNumber = `WO-${new Date().getFullYear()}-${String(orderCount[0].count + 1).padStart(4, '0')}`;
    
    const [workOrder] = await db
      .insert(workOrders)
      .values({ ...insertWorkOrder, orderNumber })
      .returning();
    return workOrder;
  }

  async updateWorkOrder(id: string, workOrderData: Partial<InsertWorkOrder>): Promise<WorkOrder | undefined> {
    const [workOrder] = await db
      .update(workOrders)
      .set(workOrderData)
      .where(eq(workOrders.id, id))
      .returning();
    return workOrder || undefined;
  }

  async deleteWorkOrder(id: string): Promise<boolean> {
    const result = await db.delete(workOrders).where(eq(workOrders.id, id));
    return result.rowCount! > 0;
  }

  async getAllWorkOrders(): Promise<WorkOrder[]> {
    return await db.select().from(workOrders).orderBy(desc(workOrders.createdAt));
  }

  async getWorkOrdersByStatus(status: string): Promise<WorkOrder[]> {
    return await db
      .select()
      .from(workOrders)
      .where(eq(workOrders.status, status))
      .orderBy(desc(workOrders.createdAt));
  }

  // Inventory Parts
  async getInventoryPart(id: string): Promise<InventoryPart | undefined> {
    const [part] = await db.select().from(inventoryParts).where(eq(inventoryParts.id, id));
    return part || undefined;
  }

  async createInventoryPart(insertPart: InsertInventoryPart): Promise<InventoryPart> {
    const [part] = await db
      .insert(inventoryParts)
      .values(insertPart)
      .returning();
    return part;
  }

  async updateInventoryPart(id: string, partData: Partial<InsertInventoryPart>): Promise<InventoryPart | undefined> {
    const [part] = await db
      .update(inventoryParts)
      .set({ ...partData, updatedAt: new Date() })
      .where(eq(inventoryParts.id, id))
      .returning();
    return part || undefined;
  }

  async deleteInventoryPart(id: string): Promise<boolean> {
    const result = await db.delete(inventoryParts).where(eq(inventoryParts.id, id));
    return result.rowCount! > 0;
  }

  async getAllInventoryParts(): Promise<InventoryPart[]> {
    return await db.select().from(inventoryParts).orderBy(asc(inventoryParts.name));
  }

  async getLowStockParts(): Promise<InventoryPart[]> {
    return await db
      .select()
      .from(inventoryParts)
      .where(sql`${inventoryParts.currentStock} <= ${inventoryParts.minStock}`)
      .orderBy(asc(inventoryParts.currentStock));
  }

  // Sales
  async getSale(id: string): Promise<Sale | undefined> {
    const [sale] = await db.select().from(sales).where(eq(sales.id, id));
    return sale || undefined;
  }

  async createSale(insertSale: InsertSale): Promise<Sale> {
    // Generate invoice number
    const salesCount = await db.select({ count: count() }).from(sales);
    const invoiceNumber = `INV-${new Date().getFullYear()}-${String(salesCount[0].count + 1).padStart(4, '0')}`;
    
    const [sale] = await db
      .insert(sales)
      .values({ ...insertSale, invoiceNumber })
      .returning();
    return sale;
  }

  async updateSale(id: string, saleData: Partial<InsertSale>): Promise<Sale | undefined> {
    const [sale] = await db
      .update(sales)
      .set(saleData)
      .where(eq(sales.id, id))
      .returning();
    return sale || undefined;
  }

  async deleteSale(id: string): Promise<boolean> {
    const result = await db.delete(sales).where(eq(sales.id, id));
    return result.rowCount! > 0;
  }

  async getAllSales(): Promise<Sale[]> {
    return await db.select().from(sales).orderBy(desc(sales.createdAt));
  }

  // Work Order Parts
  async createWorkOrderPart(insertWorkOrderPart: InsertWorkOrderPart): Promise<WorkOrderPart> {
    const [workOrderPart] = await db
      .insert(workOrderParts)
      .values(insertWorkOrderPart)
      .returning();
    return workOrderPart;
  }

  async getWorkOrderParts(workOrderId: string): Promise<WorkOrderPart[]> {
    return await db
      .select()
      .from(workOrderParts)
      .where(eq(workOrderParts.workOrderId, workOrderId));
  }

  async deleteWorkOrderPart(id: string): Promise<boolean> {
    const result = await db.delete(workOrderParts).where(eq(workOrderParts.id, id));
    return result.rowCount! > 0;
  }

  // Enhanced Dashboard Stats
  async getDashboardStats(): Promise<DashboardStats> {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    
    // Active work orders
    const [activeOrdersResult] = await db
      .select({ count: count() })
      .from(workOrders)
      .where(sql`${workOrders.status} IN ('pending', 'in_progress')`);
    
    // Monthly revenue
    const [monthlyRevenueResult] = await db
      .select({ total: sum(sales.total) })
      .from(sales)
      .where(gte(sales.createdAt, startOfMonth));
    
    // New customers this month
    const [newCustomersResult] = await db
      .select({ count: count() })
      .from(customers)
      .where(gte(customers.createdAt, startOfMonth));
    
    // Low stock parts
    const [lowStockResult] = await db
      .select({ count: count() })
      .from(inventoryParts)
      .where(sql`${inventoryParts.currentStock} <= ${inventoryParts.minStock}`);
    
    // Out of stock parts
    const [outOfStockResult] = await db
      .select({ count: count() })
      .from(inventoryParts)
      .where(eq(inventoryParts.currentStock, 0));
    
    // Active workers
    const [activeWorkersResult] = await db
      .select({ count: count() })
      .from(workers)
      .where(eq(workers.isActive, true));
    
    // Tools on loan
    const [toolsOnLoanResult] = await db
      .select({ count: count() })
      .from(toolLoans)
      .where(eq(toolLoans.status, "active"));
    
    // Pending purchase orders
    const [pendingPOResult] = await db
      .select({ count: count() })
      .from(purchaseOrders)
      .where(eq(purchaseOrders.status, "pending"));
    
    // Completed orders today
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const [completedTodayResult] = await db
      .select({ count: count() })
      .from(workOrders)
      .where(and(
        eq(workOrders.status, "completed"),
        gte(workOrders.endDate, startOfDay)
      ));

    return {
      activeOrders: activeOrdersResult.count || 0,
      monthlyRevenue: monthlyRevenueResult.total || "0",
      newCustomers: newCustomersResult.count || 0,
      lowStock: lowStockResult.count || 0,
      outOfStock: outOfStockResult.count || 0,
      activeWorkers: activeWorkersResult.count || 0,
      toolsOnLoan: toolsOnLoanResult.count || 0,
      pendingPurchaseOrders: pendingPOResult.count || 0,
      profitMargin: "0", // Will be calculated with more complex logic
      completedOrdersToday: completedTodayResult.count || 0,
    };
  }

  // Workers
  async getWorker(id: string): Promise<Worker | undefined> {
    const [worker] = await db.select().from(workers).where(eq(workers.id, id));
    return worker || undefined;
  }

  async createWorker(insertWorker: InsertWorker): Promise<Worker> {
    const [worker] = await db.insert(workers).values(insertWorker).returning();
    return worker;
  }

  async updateWorker(id: string, workerData: Partial<InsertWorker>): Promise<Worker | undefined> {
    const [worker] = await db.update(workers).set(workerData).where(eq(workers.id, id)).returning();
    return worker || undefined;
  }

  async deleteWorker(id: string): Promise<boolean> {
    const result = await db.delete(workers).where(eq(workers.id, id));
    return result.rowCount! > 0;
  }

  async getAllWorkers(): Promise<Worker[]> {
    return await db.select().from(workers).where(eq(workers.isActive, true)).orderBy(asc(workers.firstName));
  }

  async getWorkersByType(type: string): Promise<Worker[]> {
    return await db.select().from(workers).where(and(eq(workers.workerType, type), eq(workers.isActive, true))).orderBy(asc(workers.firstName));
  }

  // Suppliers
  async getSupplier(id: string): Promise<Supplier | undefined> {
    const [supplier] = await db.select().from(suppliers).where(eq(suppliers.id, id));
    return supplier || undefined;
  }

  async createSupplier(insertSupplier: InsertSupplier): Promise<Supplier> {
    const [supplier] = await db.insert(suppliers).values(insertSupplier).returning();
    return supplier;
  }

  async updateSupplier(id: string, supplierData: Partial<InsertSupplier>): Promise<Supplier | undefined> {
    const [supplier] = await db.update(suppliers).set(supplierData).where(eq(suppliers.id, id)).returning();
    return supplier || undefined;
  }

  async deleteSupplier(id: string): Promise<boolean> {
    const result = await db.delete(suppliers).where(eq(suppliers.id, id));
    return result.rowCount! > 0;
  }

  async getAllSuppliers(): Promise<Supplier[]> {
    return await db.select().from(suppliers).where(eq(suppliers.isActive, true)).orderBy(asc(suppliers.name));
  }

  // Tools
  async getTool(id: string): Promise<Tool | undefined> {
    const [tool] = await db.select().from(tools).where(eq(tools.id, id));
    return tool || undefined;
  }

  async createTool(insertTool: InsertTool): Promise<Tool> {
    const [tool] = await db.insert(tools).values(insertTool).returning();
    return tool;
  }

  async updateTool(id: string, toolData: Partial<InsertTool>): Promise<Tool | undefined> {
    const [tool] = await db.update(tools).set(toolData).where(eq(tools.id, id)).returning();
    return tool || undefined;
  }

  async deleteTool(id: string): Promise<boolean> {
    const result = await db.delete(tools).where(eq(tools.id, id));
    return result.rowCount! > 0;
  }

  async getAllTools(): Promise<Tool[]> {
    return await db.select().from(tools).orderBy(asc(tools.name));
  }

  async getAvailableTools(): Promise<Tool[]> {
    return await db.select().from(tools).where(eq(tools.isAvailable, true)).orderBy(asc(tools.name));
  }

  // Tool Loans
  async getToolLoan(id: string): Promise<ToolLoan | undefined> {
    const [toolLoan] = await db.select().from(toolLoans).where(eq(toolLoans.id, id));
    return toolLoan || undefined;
  }

  async createToolLoan(insertToolLoan: InsertToolLoan): Promise<ToolLoan> {
    // Mark tool as unavailable
    await db.update(tools).set({ isAvailable: false }).where(eq(tools.id, insertToolLoan.toolId));
    
    const [toolLoan] = await db.insert(toolLoans).values(insertToolLoan).returning();
    return toolLoan;
  }

  async updateToolLoan(id: string, toolLoanData: Partial<InsertToolLoan>): Promise<ToolLoan | undefined> {
    const [toolLoan] = await db.update(toolLoans).set(toolLoanData).where(eq(toolLoans.id, id)).returning();
    
    // If returning tool, mark as available
    if (toolLoanData.status === "returned" && toolLoan) {
      await db.update(tools).set({ isAvailable: true }).where(eq(tools.id, toolLoan.toolId));
    }
    
    return toolLoan || undefined;
  }

  async deleteToolLoan(id: string): Promise<boolean> {
    const result = await db.delete(toolLoans).where(eq(toolLoans.id, id));
    return result.rowCount! > 0;
  }

  async getAllToolLoans(): Promise<ToolLoan[]> {
    return await db.select().from(toolLoans).orderBy(desc(toolLoans.loanDate));
  }

  async getActiveToolLoans(): Promise<ToolLoan[]> {
    return await db.select().from(toolLoans).where(eq(toolLoans.status, "active")).orderBy(desc(toolLoans.loanDate));
  }

  async getToolLoansByWorker(workerId: string): Promise<ToolLoan[]> {
    return await db.select().from(toolLoans).where(eq(toolLoans.workerId, workerId)).orderBy(desc(toolLoans.loanDate));
  }

  // Purchase Orders
  async getPurchaseOrder(id: string): Promise<PurchaseOrder | undefined> {
    const [purchaseOrder] = await db.select().from(purchaseOrders).where(eq(purchaseOrders.id, id));
    return purchaseOrder || undefined;
  }

  async createPurchaseOrder(insertPurchaseOrder: InsertPurchaseOrder): Promise<PurchaseOrder> {
    // Generate order number
    const orderCount = await db.select({ count: count() }).from(purchaseOrders);
    const orderNumber = `PO-${new Date().getFullYear()}-${String(orderCount[0].count + 1).padStart(4, '0')}`;
    
    const [purchaseOrder] = await db.insert(purchaseOrders).values({ ...insertPurchaseOrder, orderNumber }).returning();
    return purchaseOrder;
  }

  async updatePurchaseOrder(id: string, purchaseOrderData: Partial<InsertPurchaseOrder>): Promise<PurchaseOrder | undefined> {
    const [purchaseOrder] = await db.update(purchaseOrders).set(purchaseOrderData).where(eq(purchaseOrders.id, id)).returning();
    return purchaseOrder || undefined;
  }

  async deletePurchaseOrder(id: string): Promise<boolean> {
    const result = await db.delete(purchaseOrders).where(eq(purchaseOrders.id, id));
    return result.rowCount! > 0;
  }

  async getAllPurchaseOrders(): Promise<PurchaseOrder[]> {
    return await db.select().from(purchaseOrders).orderBy(desc(purchaseOrders.orderDate));
  }

  async getPurchaseOrdersByStatus(status: string): Promise<PurchaseOrder[]> {
    return await db.select().from(purchaseOrders).where(eq(purchaseOrders.status, status)).orderBy(desc(purchaseOrders.orderDate));
  }

  // Purchase Order Items
  async createPurchaseOrderItem(insertItem: InsertPurchaseOrderItem): Promise<PurchaseOrderItem> {
    const [item] = await db.insert(purchaseOrderItems).values(insertItem).returning();
    return item;
  }

  async getPurchaseOrderItems(purchaseOrderId: string): Promise<PurchaseOrderItem[]> {
    return await db.select().from(purchaseOrderItems).where(eq(purchaseOrderItems.purchaseOrderId, purchaseOrderId));
  }

  async deletePurchaseOrderItem(id: string): Promise<boolean> {
    const result = await db.delete(purchaseOrderItems).where(eq(purchaseOrderItems.id, id));
    return result.rowCount! > 0;
  }

  // Customer Pricing
  async getCustomerPricing(customerId: string): Promise<CustomerPricing[]> {
    return await db.select().from(customerPricing).where(eq(customerPricing.customerId, customerId));
  }

  async createCustomerPricing(insertPricing: InsertCustomerPricing): Promise<CustomerPricing> {
    const [pricing] = await db.insert(customerPricing).values(insertPricing).returning();
    return pricing;
  }

  async updateCustomerPricing(id: string, pricingData: Partial<InsertCustomerPricing>): Promise<CustomerPricing | undefined> {
    const [pricing] = await db.update(customerPricing).set(pricingData).where(eq(customerPricing.id, id)).returning();
    return pricing || undefined;
  }

  async deleteCustomerPricing(id: string): Promise<boolean> {
    const result = await db.delete(customerPricing).where(eq(customerPricing.id, id));
    return result.rowCount! > 0;
  }

  // Reports
  async getReport(id: string): Promise<Report | undefined> {
    const [report] = await db.select().from(reports).where(eq(reports.id, id));
    return report || undefined;
  }

  async createReport(insertReport: InsertReport): Promise<Report> {
    const [report] = await db.insert(reports).values(insertReport).returning();
    return report;
  }

  async updateReport(id: string, reportData: Partial<InsertReport>): Promise<Report | undefined> {
    const [report] = await db.update(reports).set({ ...reportData, updatedAt: new Date() }).where(eq(reports.id, id)).returning();
    return report || undefined;
  }

  async deleteReport(id: string): Promise<boolean> {
    const result = await db.delete(reports).where(eq(reports.id, id));
    return result.rowCount! > 0;
  }

  async getAllReports(): Promise<Report[]> {
    return await db.select().from(reports).orderBy(desc(reports.createdAt));
  }

  async getReportsByWorkOrder(workOrderId: string): Promise<Report[]> {
    return await db.select().from(reports).where(eq(reports.workOrderId, workOrderId));
  }

  // Report Templates
  async getReportTemplate(id: string): Promise<ReportTemplate | undefined> {
    const [template] = await db.select().from(reportTemplates).where(eq(reportTemplates.id, id));
    return template || undefined;
  }

  async createReportTemplate(insertTemplate: InsertReportTemplate): Promise<ReportTemplate> {
    const [template] = await db.insert(reportTemplates).values(insertTemplate).returning();
    return template;
  }

  async updateReportTemplate(id: string, templateData: Partial<InsertReportTemplate>): Promise<ReportTemplate | undefined> {
    const [template] = await db.update(reportTemplates).set({ ...templateData, updatedAt: new Date() }).where(eq(reportTemplates.id, id)).returning();
    return template || undefined;
  }

  async deleteReportTemplate(id: string): Promise<boolean> {
    const result = await db.delete(reportTemplates).where(eq(reportTemplates.id, id));
    return result.rowCount! > 0;
  }

  async getAllReportTemplates(): Promise<ReportTemplate[]> {
    return await db.select().from(reportTemplates).where(eq(reportTemplates.isActive, true)).orderBy(asc(reportTemplates.name));
  }

  // Analytics Reports (placeholder implementations)
  async getProfitabilityReport(startDate: Date, endDate: Date): Promise<ProfitabilityReport> {
    // This would need complex calculations - placeholder for now
    return {
      period: `${startDate.toISOString().split('T')[0]} to ${endDate.toISOString().split('T')[0]}`,
      totalRevenue: "0",
      totalCosts: "0", 
      grossProfit: "0",
      profitMargin: "0%",
      orderCount: 0,
      avgOrderValue: "0",
      topCustomers: [],
      topParts: []
    };
  }

  async getProductivityReport(startDate: Date, endDate: Date): Promise<ProductivityReport> {
    // This would need complex calculations - placeholder for now
    return {
      period: `${startDate.toISOString().split('T')[0]} to ${endDate.toISOString().split('T')[0]}`,
      workers: [],
      avgOrderCompletionTime: 0,
      totalOrdersCompleted: 0,
      workloadDistribution: []
    };
  }

  // Initialize database with sample data
  async initializeData(): Promise<void> {
    // Check if sample data already exists
    const customers = await this.getAllCustomers();
    const templates = await this.getAllReportTemplates();
    
    if (customers.length > 0 && templates.length > 0) {
      console.log('Database already has sample data');
      return;
    }

    // Create admin user if not exists
    try {
      const existingAdmin = await this.getUserByUsername("admin");
      if (!existingAdmin) {
        await this.createUser({
          username: "admin",
          password: "admin123",
          email: "admin@tallerpro.com",
          firstName: "Carlos",
          lastName: "Méndez",
          role: "admin",
          isActive: true,
        });
      }
    } catch (error) {
      console.log('Admin user already exists');
    }

    // Create test manager user if not exists
    try {
      const existingTest = await this.getUserByUsername("test");
      if (!existingTest) {
        await this.createUser({
          username: "test",
          password: "password",
          email: "test@tallerpro.com",
          firstName: "Test",
          lastName: "User",
          role: "manager",
          isActive: true,
        });
      }
    } catch (error) {
      console.log('Test user already exists');
    }

    // Create default report templates
    try {
      const existingTemplates = await this.getAllReportTemplates();
      if (existingTemplates.length === 0) {
        // Create inspection template
        await this.createReportTemplate({
          name: "Informe de Inspección Vehicular",
          type: "inspection",
          fields: JSON.stringify([
            { id: 'customer_name', type: 'text', label: 'Nombre del Cliente', required: true },
            { id: 'vehicle_plate', type: 'text', label: 'Patente del Vehículo', required: true },
            { id: 'vehicle_brand', type: 'text', label: 'Marca', required: true },
            { id: 'vehicle_model', type: 'text', label: 'Modelo', required: true },
            { id: 'vehicle_year', type: 'number', label: 'Año', required: true },
            { id: 'inspection_date', type: 'date', label: 'Fecha de Inspección', required: true },
            { id: 'mileage', type: 'number', label: 'Kilometraje', required: true },
            { id: 'engine_condition', type: 'select', label: 'Estado del Motor', 
              options: ['Excelente', 'Bueno', 'Regular', 'Malo'], required: true },
            { id: 'brake_condition', type: 'select', label: 'Estado de Frenos', 
              options: ['Excelente', 'Bueno', 'Regular', 'Malo'], required: true },
            { id: 'tire_condition', type: 'select', label: 'Estado de Neumáticos', 
              options: ['Excelente', 'Bueno', 'Regular', 'Malo'], required: true },
            { id: 'battery_condition', type: 'select', label: 'Estado de Batería', 
              options: ['Excelente', 'Bueno', 'Regular', 'Malo'], required: true },
            { id: 'lights_working', type: 'checkbox', label: 'Luces Funcionando' },
            { id: 'air_conditioning', type: 'checkbox', label: 'Aire Acondicionado Funcionando' },
            { id: 'general_observations', type: 'textarea', label: 'Observaciones Generales' },
            { id: 'recommended_services', type: 'textarea', label: 'Servicios Recomendados' },
            { id: 'next_inspection', type: 'date', label: 'Próxima Inspección Recomendada' },
            { id: 'inspector_name', type: 'text', label: 'Nombre del Inspector', required: true }
          ]),
          template: `<!DOCTYPE html>
            <html><head><meta charset="UTF-8"><title>Informe de Inspección</title>
            <style>body{font-family:Arial,sans-serif;margin:20px;line-height:1.6}
            .header{text-align:center;border-bottom:3px solid #333;padding-bottom:20px;margin-bottom:30px}
            .section{margin-bottom:25px}.field-group{display:flex;margin-bottom:10px}
            .field-label{font-weight:bold;min-width:200px}.field-value{flex:1}
            table{width:100%;border-collapse:collapse;margin:20px 0}
            th,td{border:1px solid #ddd;padding:10px;text-align:left}
            th{background-color:#f2f2f2}</style></head>
            <body><div class="header"><h1>INFORME DE INSPECCIÓN VEHICULAR</h1>
            <h2>TallerPro - Taller Especializado</h2><p>Fecha: {{current_date}}</p></div>
            <div class="section"><h3>DATOS DEL VEHÍCULO</h3>
            <div class="field-group"><div class="field-label">Cliente:</div><div class="field-value">{{customer_name}}</div></div>
            <div class="field-group"><div class="field-label">Patente:</div><div class="field-value">{{vehicle_plate}}</div></div>
            <div class="field-group"><div class="field-label">Vehículo:</div><div class="field-value">{{vehicle_brand}} {{vehicle_model}} ({{vehicle_year}})</div></div>
            <div class="field-group"><div class="field-label">Kilometraje:</div><div class="field-value">{{mileage}} km</div></div>
            <div class="field-group"><div class="field-label">Fecha de Inspección:</div><div class="field-value">{{inspection_date}}</div></div></div>
            <div class="section"><h3>RESULTADOS</h3><table>
            <tr><th>Componente</th><th>Estado</th></tr>
            <tr><td>Motor</td><td>{{engine_condition}}</td></tr>
            <tr><td>Frenos</td><td>{{brake_condition}}</td></tr>
            <tr><td>Neumáticos</td><td>{{tire_condition}}</td></tr>
            <tr><td>Batería</td><td>{{battery_condition}}</td></tr>
            <tr><td>Luces</td><td>{{lights_working}} Funcionando</td></tr>
            <tr><td>Aire Acondicionado</td><td>{{air_conditioning}} Funcionando</td></tr></table></div>
            <div class="section"><h3>OBSERVACIONES</h3><p>{{general_observations}}</p>
            <h3>SERVICIOS RECOMENDADOS</h3><p>{{recommended_services}}</p>
            <p><strong>Próxima Inspección:</strong> {{next_inspection}}</p></div>
            <div style="margin-top:30px;text-align:center;border-top:1px solid #ccc;padding-top:20px">
            <p><strong>Inspector:</strong> {{inspector_name}}</p></div></body></html>`,
          isActive: true
        });

        // Create estimate template  
        await this.createReportTemplate({
          name: "Cotización de Servicios",
          type: "estimate",
          fields: JSON.stringify([
            { id: 'customer_name', type: 'text', label: 'Nombre del Cliente', required: true },
            { id: 'customer_email', type: 'text', label: 'Email del Cliente' },
            { id: 'customer_phone', type: 'text', label: 'Teléfono del Cliente', required: true },
            { id: 'vehicle_plate', type: 'text', label: 'Patente del Vehículo', required: true },
            { id: 'vehicle_info', type: 'text', label: 'Marca, Modelo, Año', required: true },
            { id: 'service_description', type: 'textarea', label: 'Descripción del Servicio', required: true },
            { id: 'labor_hours', type: 'number', label: 'Horas de Trabajo Estimadas', required: true },
            { id: 'labor_rate', type: 'number', label: 'Tarifa por Hora', required: true },
            { id: 'parts_cost', type: 'number', label: 'Costo de Repuestos', required: true },
            { id: 'additional_costs', type: 'number', label: 'Costos Adicionales' },
            { id: 'discount_percentage', type: 'number', label: 'Descuento (%)' },
            { id: 'valid_until', type: 'date', label: 'Válido Hasta', required: true },
            { id: 'estimated_days', type: 'number', label: 'Días Estimados de Trabajo', required: true }
          ]),
          template: `<!DOCTYPE html>
            <html><head><meta charset="UTF-8"><title>Cotización</title>
            <style>body{font-family:Arial,sans-serif;margin:20px;line-height:1.6}
            .header{text-align:center;border-bottom:3px solid #007bff;padding-bottom:20px;margin-bottom:30px}
            .section{margin-bottom:25px}.field-group{display:flex;margin-bottom:10px}
            .field-label{font-weight:bold;min-width:200px}.field-value{flex:1}
            .total-section{background-color:#007bff;color:white;padding:15px;text-align:center;margin:20px 0}</style></head>
            <body><div class="header"><h1>COTIZACIÓN DE SERVICIOS</h1>
            <h2>TallerPro - Taller Especializado</h2><p>Fecha: {{current_date}}</p></div>
            <div class="section"><h3>DATOS DEL CLIENTE</h3>
            <div class="field-group"><div class="field-label">Cliente:</div><div class="field-value">{{customer_name}}</div></div>
            <div class="field-group"><div class="field-label">Email:</div><div class="field-value">{{customer_email}}</div></div>
            <div class="field-group"><div class="field-label">Teléfono:</div><div class="field-value">{{customer_phone}}</div></div>
            <div class="field-group"><div class="field-label">Vehículo:</div><div class="field-value">{{vehicle_info}} - {{vehicle_plate}}</div></div></div>
            <div class="section"><h3>SERVICIO</h3><p>{{service_description}}</p></div>
            <div class="section"><h3>COSTOS</h3>
            <div class="field-group"><div class="field-label">Mano de Obra:</div><div class="field-value">{{labor_hours}} hrs × ${{labor_rate}}</div></div>
            <div class="field-group"><div class="field-label">Repuestos:</div><div class="field-value">${{parts_cost}}</div></div>
            <div class="field-group"><div class="field-label">Adicionales:</div><div class="field-value">${{additional_costs}}</div></div>
            <div class="field-group"><div class="field-label">Descuento:</div><div class="field-value">{{discount_percentage}}%</div></div></div>
            <div class="section"><h3>INFORMACIÓN</h3>
            <div class="field-group"><div class="field-label">Tiempo Estimado:</div><div class="field-value">{{estimated_days}} días</div></div>
            <div class="field-group"><div class="field-label">Válido Hasta:</div><div class="field-value">{{valid_until}}</div></div></div>
            <div style="margin-top:30px;text-align:center">
            <p>Teléfono: +56 2 2345 6789 | Email: cotizaciones@tallerpro.com</p></div></body></html>`,
          isActive: true
        });

        console.log('Default report templates created');
      }
    } catch (error) {
      if (!error.message?.includes('duplicate key')) {
        console.error('Error creating default templates:', error);
      }
    }

    // Create sample customer for testing portal
    try {
      const existingCustomers = await this.getAllCustomers();
      if (existingCustomers.length === 0) {
        const sampleCustomer = await this.createCustomer({
          firstName: "Juan",
          firstLastName: "Pérez",
          secondLastName: "González",
          run: "12345678",
          phone: "+56912345678",
          email: "juan.perez@email.com",
          address: "Av. Principal 123",
          city: "Santiago"
        });

        // Create sample vehicle for the customer
        await this.createVehicle({
          customerId: sampleCustomer.id,
          plate: "ABCD12",
          brand: "Toyota",
          model: "Corolla",
          year: 2020,
          color: "Blanco",
          vin: "JTDKB20U123456789",
          engineType: "1.8L 4 cilindros"
        });

        console.log('Sample customer and vehicle created for portal testing');
        console.log('Portal login credentials: RUN: 12345678, Phone: +56912345678');
      }
    } catch (error) {
      if (!error.message?.includes('duplicate key')) {
        console.error('Error creating sample data:', error);
      }
    }

    console.log('Database initialized with sample users, templates, and test data');
  }
}