import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, decimal, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  role: text("role").notNull().default("employee"), // admin, manager, employee
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Customers table
export const customers = pgTable("customers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  run: text("run").notNull().unique(), // Chilean national ID
  firstName: text("first_name").notNull(),
  secondName: text("second_name"),
  firstLastName: text("first_last_name").notNull(),
  secondLastName: text("second_last_name"),
  email: text("email"),
  phone: text("phone").notNull(),
  address: text("address"),
  city: text("city"),
  customerType: text("customer_type").default("individual"), // individual, company
  taxId: text("tax_id"), // For companies
  companyName: text("company_name"), // For companies
  createdAt: timestamp("created_at").defaultNow(),
});

// Vehicles table
export const vehicles = pgTable("vehicles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").notNull(),
  plate: text("plate").notNull().unique(), // Primary key as specified
  brand: text("brand").notNull(),
  model: text("model").notNull(),
  year: integer("year").notNull(),
  color: text("color"),
  vin: text("vin"),
  engineType: text("engine_type"),
  transmission: text("transmission"), // manual, automatic
  fuelType: text("fuel_type"), // gasoline, diesel, electric, hybrid
  mileage: integer("mileage"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Work Orders table
export const workOrders = pgTable("work_orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderNumber: text("order_number").notNull().unique(),
  customerId: varchar("customer_id").notNull(),
  vehicleId: varchar("vehicle_id").notNull(),
  status: text("status").notNull().default("pending"), // pending, in_progress, completed, cancelled
  description: text("description").notNull(),
  diagnosis: text("diagnosis"),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).default("0"),
  laborCost: decimal("labor_cost", { precision: 10, scale: 2 }).default("0"),
  partsCost: decimal("parts_cost", { precision: 10, scale: 2 }).default("0"),
  assignedTo: varchar("assigned_to"),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Workers table - Base table for all employees
export const workers = pgTable("workers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique(), // Reference to users table
  run: text("run").notNull().unique(), // Chilean national ID
  firstName: text("first_name").notNull(),
  secondName: text("second_name"),
  firstLastName: text("first_last_name").notNull(),
  secondLastName: text("second_last_name"),
  workerType: text("worker_type").notNull(), // mechanic, cleaning, administrative
  specialization: text("specialization"), // For mechanics
  hourlyRate: decimal("hourly_rate", { precision: 8, scale: 2 }),
  phone: text("phone"),
  address: text("address"),
  hireDate: timestamp("hire_date").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Suppliers table
export const suppliers = pgTable("suppliers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  taxId: text("tax_id").notNull().unique(),
  contactName: text("contact_name"),
  email: text("email"),
  phone: text("phone").notNull(),
  address: text("address"),
  city: text("city"),
  paymentTerms: text("payment_terms"), // 30 days, 60 days, etc.
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Inventory Parts table (Enhanced)
export const inventoryParts = pgTable("inventory_parts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partNumber: text("part_number").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  brand: text("brand"),
  category: text("category").notNull(),
  condition: text("condition").notNull().default("new"), // new, used, refurbished
  currentStock: integer("current_stock").notNull().default(0),
  minStock: integer("min_stock").notNull().default(0),
  maxStock: integer("max_stock").notNull().default(100),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }).notNull(),
  costPrice: decimal("cost_price", { precision: 10, scale: 2 }), // Purchase price
  supplierId: varchar("supplier_id"),
  location: text("location"), // Warehouse location
  alertLevel: text("alert_level").default("in_stock"), // in_stock, low_stock, out_of_stock
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Tools table
export const tools = pgTable("tools", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  brand: text("brand"),
  model: text("model"),
  serialNumber: text("serial_number").unique(),
  category: text("category").notNull(), // hand_tool, power_tool, diagnostic, lifting
  condition: text("condition").default("good"), // excellent, good, fair, poor
  location: text("location"), // Storage location
  purchaseDate: timestamp("purchase_date"),
  purchasePrice: decimal("purchase_price", { precision: 10, scale: 2 }),
  isAvailable: boolean("is_available").default(true),
  maintenanceDue: timestamp("maintenance_due"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Tool Loans table
export const toolLoans = pgTable("tool_loans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  toolId: varchar("tool_id").notNull(),
  workerId: varchar("worker_id").notNull(),
  workOrderId: varchar("work_order_id"), // Optional: link to specific work order
  loanDate: timestamp("loan_date").notNull().defaultNow(),
  expectedReturnDate: timestamp("expected_return_date"),
  actualReturnDate: timestamp("actual_return_date"),
  condition: text("condition"), // Condition when returned
  notes: text("notes"),
  status: text("status").default("active"), // active, returned, lost, damaged
  createdAt: timestamp("created_at").defaultNow(),
});

// Purchase Orders table
export const purchaseOrders = pgTable("purchase_orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderNumber: text("order_number").notNull().unique(),
  supplierId: varchar("supplier_id").notNull(),
  status: text("status").default("pending"), // pending, ordered, received, cancelled
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
  tax: decimal("tax", { precision: 10, scale: 2 }).default("0"),
  total: decimal("total", { precision: 10, scale: 2 }).notNull(),
  orderDate: timestamp("order_date").defaultNow(),
  expectedDate: timestamp("expected_date"),
  receivedDate: timestamp("received_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Purchase Order Items table
export const purchaseOrderItems = pgTable("purchase_order_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  purchaseOrderId: varchar("purchase_order_id").notNull(),
  partId: varchar("part_id").notNull(),
  quantity: integer("quantity").notNull(),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }).notNull(),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
  receivedQuantity: integer("received_quantity").default(0),
});

// Customer Pricing table (Special pricing for specific customers)
export const customerPricing = pgTable("customer_pricing", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").notNull(),
  partId: varchar("part_id"),
  serviceType: text("service_type"), // labor, diagnostic, etc.
  discountPercentage: decimal("discount_percentage", { precision: 5, scale: 2 }).default("0"),
  specialPrice: decimal("special_price", { precision: 10, scale: 2 }),
  validFrom: timestamp("valid_from").defaultNow(),
  validUntil: timestamp("valid_until"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Reports table
export const reports = pgTable("reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(), // inspection, estimate, completion, custom
  workOrderId: varchar("work_order_id"),
  customerId: varchar("customer_id").notNull(),
  vehicleId: varchar("vehicle_id").notNull(),
  templateId: varchar("template_id"), // Link to report template
  data: text("data"), // JSON data for report fields
  status: text("status").default("draft"), // draft, completed, sent
  generatedBy: varchar("generated_by").notNull(), // Worker who created the report
  filePath: text("file_path"), // Path to generated PDF/Word file
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Report Templates table
export const reportTemplates = pgTable("report_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(),
  fields: text("fields").notNull(), // JSON definition of form fields
  template: text("template").notNull(), // HTML/Markdown template
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Sales/Invoices table
export const sales = pgTable("sales", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceNumber: text("invoice_number").notNull().unique(),
  workOrderId: varchar("work_order_id"),
  customerId: varchar("customer_id").notNull(),
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
  tax: decimal("tax", { precision: 10, scale: 2 }).notNull().default("0"),
  total: decimal("total", { precision: 10, scale: 2 }).notNull(),
  paymentStatus: text("payment_status").notNull().default("pending"), // pending, paid, partial
  paymentMethod: text("payment_method"), // cash, card, transfer, check
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Work Order Parts (junction table)
export const workOrderParts = pgTable("work_order_parts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  workOrderId: varchar("work_order_id").notNull(),
  partId: varchar("part_id").notNull(),
  quantity: integer("quantity").notNull(),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }).notNull(),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  worker: one(workers, { fields: [users.id], references: [workers.userId] }),
  workOrders: many(workOrders),
  reports: many(reports),
}));

export const workersRelations = relations(workers, ({ one, many }) => ({
  user: one(users, { fields: [workers.userId], references: [users.id] }),
  toolLoans: many(toolLoans),
  assignedWorkOrders: many(workOrders),
}));

export const customersRelations = relations(customers, ({ many }) => ({
  vehicles: many(vehicles),
  workOrders: many(workOrders),
  sales: many(sales),
  pricing: many(customerPricing),
  reports: many(reports),
}));

export const vehiclesRelations = relations(vehicles, ({ one, many }) => ({
  customer: one(customers, { fields: [vehicles.customerId], references: [customers.id] }),
  workOrders: many(workOrders),
  reports: many(reports),
}));

export const workOrdersRelations = relations(workOrders, ({ one, many }) => ({
  customer: one(customers, { fields: [workOrders.customerId], references: [customers.id] }),
  vehicle: one(vehicles, { fields: [workOrders.vehicleId], references: [vehicles.id] }),
  assignedWorker: one(workers, { fields: [workOrders.assignedTo], references: [workers.id] }),
  parts: many(workOrderParts),
  sale: one(sales, { fields: [workOrders.id], references: [sales.workOrderId] }),
  toolLoans: many(toolLoans),
  reports: many(reports),
}));

export const suppliersRelations = relations(suppliers, ({ many }) => ({
  parts: many(inventoryParts),
  purchaseOrders: many(purchaseOrders),
}));

export const inventoryPartsRelations = relations(inventoryParts, ({ one, many }) => ({
  supplier: one(suppliers, { fields: [inventoryParts.supplierId], references: [suppliers.id] }),
  workOrderParts: many(workOrderParts),
  purchaseOrderItems: many(purchaseOrderItems),
  customerPricing: many(customerPricing),
}));

export const toolsRelations = relations(tools, ({ many }) => ({
  loans: many(toolLoans),
}));

export const toolLoansRelations = relations(toolLoans, ({ one }) => ({
  tool: one(tools, { fields: [toolLoans.toolId], references: [tools.id] }),
  worker: one(workers, { fields: [toolLoans.workerId], references: [workers.id] }),
  workOrder: one(workOrders, { fields: [toolLoans.workOrderId], references: [workOrders.id] }),
}));

export const purchaseOrdersRelations = relations(purchaseOrders, ({ one, many }) => ({
  supplier: one(suppliers, { fields: [purchaseOrders.supplierId], references: [suppliers.id] }),
  items: many(purchaseOrderItems),
}));

export const purchaseOrderItemsRelations = relations(purchaseOrderItems, ({ one }) => ({
  purchaseOrder: one(purchaseOrders, { fields: [purchaseOrderItems.purchaseOrderId], references: [purchaseOrders.id] }),
  part: one(inventoryParts, { fields: [purchaseOrderItems.partId], references: [inventoryParts.id] }),
}));

export const salesRelations = relations(sales, ({ one }) => ({
  customer: one(customers, { fields: [sales.customerId], references: [customers.id] }),
  workOrder: one(workOrders, { fields: [sales.workOrderId], references: [workOrders.id] }),
}));

export const workOrderPartsRelations = relations(workOrderParts, ({ one }) => ({
  workOrder: one(workOrders, { fields: [workOrderParts.workOrderId], references: [workOrders.id] }),
  part: one(inventoryParts, { fields: [workOrderParts.partId], references: [inventoryParts.id] }),
}));

export const customerPricingRelations = relations(customerPricing, ({ one }) => ({
  customer: one(customers, { fields: [customerPricing.customerId], references: [customers.id] }),
  part: one(inventoryParts, { fields: [customerPricing.partId], references: [inventoryParts.id] }),
}));

export const reportsRelations = relations(reports, ({ one }) => ({
  workOrder: one(workOrders, { fields: [reports.workOrderId], references: [workOrders.id] }),
  customer: one(customers, { fields: [reports.customerId], references: [customers.id] }),
  vehicle: one(vehicles, { fields: [reports.vehicleId], references: [vehicles.id] }),
  template: one(reportTemplates, { fields: [reports.templateId], references: [reportTemplates.id] }),
  generator: one(workers, { fields: [reports.generatedBy], references: [workers.id] }),
}));

export const reportTemplatesRelations = relations(reportTemplates, ({ many }) => ({
  reports: many(reports),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertCustomerSchema = createInsertSchema(customers).omit({
  id: true,
  createdAt: true,
});

export const insertVehicleSchema = createInsertSchema(vehicles).omit({
  id: true,
  createdAt: true,
});

export const insertWorkOrderSchema = createInsertSchema(workOrders).omit({
  id: true,
  orderNumber: true,
  createdAt: true,
});

export const insertInventoryPartSchema = createInsertSchema(inventoryParts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSaleSchema = createInsertSchema(sales).omit({
  id: true,
  invoiceNumber: true,
  createdAt: true,
});

export const insertWorkOrderPartSchema = createInsertSchema(workOrderParts).omit({
  id: true,
});

// New insert schemas
export const insertWorkerSchema = createInsertSchema(workers).omit({
  id: true,
  createdAt: true,
});

export const insertSupplierSchema = createInsertSchema(suppliers).omit({
  id: true,
  createdAt: true,
});

export const insertToolSchema = createInsertSchema(tools).omit({
  id: true,
  createdAt: true,
});

export const insertToolLoanSchema = createInsertSchema(toolLoans).omit({
  id: true,
  createdAt: true,
});

export const insertPurchaseOrderSchema = createInsertSchema(purchaseOrders).omit({
  id: true,
  orderNumber: true,
  createdAt: true,
});

export const insertPurchaseOrderItemSchema = createInsertSchema(purchaseOrderItems).omit({
  id: true,
});

export const insertCustomerPricingSchema = createInsertSchema(customerPricing).omit({
  id: true,
  createdAt: true,
});

export const insertReportSchema = createInsertSchema(reports).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertReportTemplateSchema = createInsertSchema(reportTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;

export type Vehicle = typeof vehicles.$inferSelect;
export type InsertVehicle = z.infer<typeof insertVehicleSchema>;

export type WorkOrder = typeof workOrders.$inferSelect;
export type InsertWorkOrder = z.infer<typeof insertWorkOrderSchema>;

export type InventoryPart = typeof inventoryParts.$inferSelect;
export type InsertInventoryPart = z.infer<typeof insertInventoryPartSchema>;

export type Sale = typeof sales.$inferSelect;
export type InsertSale = z.infer<typeof insertSaleSchema>;

export type WorkOrderPart = typeof workOrderParts.$inferSelect;
export type InsertWorkOrderPart = z.infer<typeof insertWorkOrderPartSchema>;

// New types
export type Worker = typeof workers.$inferSelect;
export type InsertWorker = z.infer<typeof insertWorkerSchema>;

export type Supplier = typeof suppliers.$inferSelect;
export type InsertSupplier = z.infer<typeof insertSupplierSchema>;

export type Tool = typeof tools.$inferSelect;
export type InsertTool = z.infer<typeof insertToolSchema>;

export type ToolLoan = typeof toolLoans.$inferSelect;
export type InsertToolLoan = z.infer<typeof insertToolLoanSchema>;

export type PurchaseOrder = typeof purchaseOrders.$inferSelect;
export type InsertPurchaseOrder = z.infer<typeof insertPurchaseOrderSchema>;

export type PurchaseOrderItem = typeof purchaseOrderItems.$inferSelect;
export type InsertPurchaseOrderItem = z.infer<typeof insertPurchaseOrderItemSchema>;

export type CustomerPricing = typeof customerPricing.$inferSelect;
export type InsertCustomerPricing = z.infer<typeof insertCustomerPricingSchema>;

export type Report = typeof reports.$inferSelect;
export type InsertReport = z.infer<typeof insertReportSchema>;

export type ReportTemplate = typeof reportTemplates.$inferSelect;
export type InsertReportTemplate = z.infer<typeof insertReportTemplateSchema>;

// Auth schemas
export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export type LoginData = z.infer<typeof loginSchema>;

// Dashboard stats type (Enhanced)
export type DashboardStats = {
  activeOrders: number;
  monthlyRevenue: string;
  newCustomers: number;
  lowStock: number;
  outOfStock: number;
  activeWorkers: number;
  toolsOnLoan: number;
  pendingPurchaseOrders: number;
  profitMargin: string;
  completedOrdersToday: number;
};

// Enhanced analytics types
export type ProfitabilityReport = {
  period: string;
  totalRevenue: string;
  totalCosts: string;
  grossProfit: string;
  profitMargin: string;
  orderCount: number;
  avgOrderValue: string;
  topCustomers: Array<{
    customerId: string;
    customerName: string;
    revenue: string;
    orderCount: number;
  }>;
  topParts: Array<{
    partId: string;
    partName: string;
    quantitySold: number;
    revenue: string;
  }>;
};

export type ProductivityReport = {
  period: string;
  workers: Array<{
    workerId: string;
    workerName: string;
    completedOrders: number;
    avgCompletionTime: number; // in hours
    revenue: string;
    efficiency: number; // percentage
  }>;
  avgOrderCompletionTime: number;
  totalOrdersCompleted: number;
  workloadDistribution: Array<{
    workerId: string;
    workerName: string;
    activeOrders: number;
    workloadPercentage: number;
  }>;
};
