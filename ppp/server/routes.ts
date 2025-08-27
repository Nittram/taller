import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { 
  insertUserSchema, 
  insertCustomerSchema, 
  insertVehicleSchema, 
  insertWorkOrderSchema,
  insertInventoryPartSchema,
  insertSaleSchema,
  insertWorkOrderPartSchema,
  loginSchema,
  type User
} from "@shared/schema";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Middleware to verify JWT token
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token == null) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Debug endpoint to list all users
  app.get("/api/debug/users", async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      const usersInfo = users.map(user => ({
        username: user.username,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName
      }));
      res.json(usersInfo);
    } catch (error) {
      res.status(500).json({ message: "Error fetching users" });
    }
  });

  // Debug endpoint to initialize sample data
  app.post("/api/debug/init-data", async (req, res) => {
    try {
      await storage.initializeData();
      res.json({ message: "Data initialized successfully" });
    } catch (error) {
      console.error('Init data error:', error);
      res.status(500).json({ message: "Error initializing data" });
    }
  });

  // Auth routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      console.log('Login attempt:', { username, password: '***' });
      
      const user = await storage.getUserByUsername(username);
      console.log('User found:', user ? `${user.username} (${user.role})` : 'none');
      
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      console.log('Password valid:', isValidPassword);
      
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = jwt.sign(
        { userId: user.id, username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      const { password: _, ...userWithoutPassword } = user;
      res.json({ token, user: userWithoutPassword });
    } catch (error) {
      console.error('Login error:', error);
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.get("/api/auth/verify", authenticateToken, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  // Dashboard routes
  app.get("/api/dashboard/stats", authenticateToken, async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  app.get("/api/dashboard/recent-orders", authenticateToken, async (req, res) => {
    try {
      const orders = await storage.getAllWorkOrders();
      const recentOrders = orders
        .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
        .slice(0, 5);

      // Fetch customer and vehicle data for each order
      const ordersWithDetails = await Promise.all(
        recentOrders.map(async (order) => {
          const customer = await storage.getCustomer(order.customerId);
          const vehicle = await storage.getVehicle(order.vehicleId);
          return {
            ...order,
            customer,
            vehicle
          };
        })
      );

      res.json(ordersWithDetails);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch recent orders" });
    }
  });

  // Users routes
  app.get("/api/users", authenticateToken, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      const usersWithoutPasswords = users.map(({ password, ...user }) => user);
      res.json(usersWithoutPasswords);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.post("/api/users", authenticateToken, async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      const user = await storage.createUser({ ...userData, password: hashedPassword });
      const { password: _, ...userWithoutPassword } = user;
      res.status(201).json(userWithoutPassword);
    } catch (error) {
      res.status(400).json({ message: "Failed to create user" });
    }
  });

  app.put("/api/users/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const userData = insertUserSchema.partial().parse(req.body);
      
      if (userData.password) {
        userData.password = await bcrypt.hash(userData.password, 10);
      }
      
      const user = await storage.updateUser(id, userData);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(400).json({ message: "Failed to update user" });
    }
  });

  app.delete("/api/users/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteUser(id);
      if (!success) {
        return res.status(404).json({ message: "User not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete user" });
    }
  });

  // Customers routes
  app.get("/api/customers", authenticateToken, async (req, res) => {
    try {
      const { search } = req.query;
      let customers;
      
      if (search) {
        customers = await storage.searchCustomers(search as string);
      } else {
        customers = await storage.getAllCustomers();
      }
      
      res.json(customers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch customers" });
    }
  });

  app.get("/api/customers/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const customer = await storage.getCustomer(id);
      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }
      res.json(customer);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch customer" });
    }
  });

  app.post("/api/customers", authenticateToken, async (req, res) => {
    try {
      const customerData = insertCustomerSchema.parse(req.body);
      const customer = await storage.createCustomer(customerData);
      res.status(201).json(customer);
    } catch (error) {
      res.status(400).json({ message: "Failed to create customer" });
    }
  });

  app.put("/api/customers/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const customerData = insertCustomerSchema.partial().parse(req.body);
      const customer = await storage.updateCustomer(id, customerData);
      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }
      res.json(customer);
    } catch (error) {
      res.status(400).json({ message: "Failed to update customer" });
    }
  });

  app.delete("/api/customers/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteCustomer(id);
      if (!success) {
        return res.status(404).json({ message: "Customer not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete customer" });
    }
  });

  // Vehicles routes
  app.get("/api/vehicles", authenticateToken, async (req, res) => {
    try {
      const { customerId } = req.query;
      let vehicles;
      
      if (customerId) {
        vehicles = await storage.getVehiclesByCustomer(customerId as string);
      } else {
        vehicles = await storage.getAllVehicles();
      }
      
      res.json(vehicles);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch vehicles" });
    }
  });

  app.post("/api/vehicles", authenticateToken, async (req, res) => {
    try {
      const vehicleData = insertVehicleSchema.parse(req.body);
      const vehicle = await storage.createVehicle(vehicleData);
      res.status(201).json(vehicle);
    } catch (error) {
      res.status(400).json({ message: "Failed to create vehicle" });
    }
  });

  app.put("/api/vehicles/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const vehicleData = insertVehicleSchema.partial().parse(req.body);
      const vehicle = await storage.updateVehicle(id, vehicleData);
      if (!vehicle) {
        return res.status(404).json({ message: "Vehicle not found" });
      }
      res.json(vehicle);
    } catch (error) {
      res.status(400).json({ message: "Failed to update vehicle" });
    }
  });

  app.delete("/api/vehicles/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteVehicle(id);
      if (!success) {
        return res.status(404).json({ message: "Vehicle not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete vehicle" });
    }
  });

  // Work Orders routes
  app.get("/api/orders", authenticateToken, async (req, res) => {
    try {
      const { status } = req.query;
      let orders;
      
      if (status) {
        orders = await storage.getWorkOrdersByStatus(status as string);
      } else {
        orders = await storage.getAllWorkOrders();
      }
      
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch work orders" });
    }
  });

  app.post("/api/orders", authenticateToken, async (req, res) => {
    try {
      const orderData = insertWorkOrderSchema.parse(req.body);
      const order = await storage.createWorkOrder(orderData);
      res.status(201).json(order);
    } catch (error) {
      res.status(400).json({ message: "Failed to create work order" });
    }
  });

  app.put("/api/orders/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const orderData = insertWorkOrderSchema.partial().parse(req.body);
      const order = await storage.updateWorkOrder(id, orderData);
      if (!order) {
        return res.status(404).json({ message: "Work order not found" });
      }
      res.json(order);
    } catch (error) {
      res.status(400).json({ message: "Failed to update work order" });
    }
  });

  app.delete("/api/orders/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteWorkOrder(id);
      if (!success) {
        return res.status(404).json({ message: "Work order not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete work order" });
    }
  });

  // Inventory routes
  app.get("/api/inventory", authenticateToken, async (req, res) => {
    try {
      const { lowStock } = req.query;
      let parts;
      
      if (lowStock === 'true') {
        parts = await storage.getLowStockParts();
      } else {
        parts = await storage.getAllInventoryParts();
      }
      
      res.json(parts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch inventory parts" });
    }
  });

  app.post("/api/inventory", authenticateToken, async (req, res) => {
    try {
      const partData = insertInventoryPartSchema.parse(req.body);
      const part = await storage.createInventoryPart(partData);
      res.status(201).json(part);
    } catch (error) {
      res.status(400).json({ message: "Failed to create inventory part" });
    }
  });

  app.put("/api/inventory/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const partData = insertInventoryPartSchema.partial().parse(req.body);
      const part = await storage.updateInventoryPart(id, partData);
      if (!part) {
        return res.status(404).json({ message: "Inventory part not found" });
      }
      res.json(part);
    } catch (error) {
      res.status(400).json({ message: "Failed to update inventory part" });
    }
  });

  app.delete("/api/inventory/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteInventoryPart(id);
      if (!success) {
        return res.status(404).json({ message: "Inventory part not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete inventory part" });
    }
  });

  // Sales routes
  app.get("/api/sales", authenticateToken, async (req, res) => {
    try {
      const sales = await storage.getAllSales();
      res.json(sales);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch sales" });
    }
  });

  app.post("/api/sales", authenticateToken, async (req, res) => {
    try {
      const saleData = insertSaleSchema.parse(req.body);
      const sale = await storage.createSale(saleData);
      res.status(201).json(sale);
    } catch (error) {
      res.status(400).json({ message: "Failed to create sale" });
    }
  });

  app.put("/api/sales/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const saleData = insertSaleSchema.partial().parse(req.body);
      const sale = await storage.updateSale(id, saleData);
      if (!sale) {
        return res.status(404).json({ message: "Sale not found" });
      }
      res.json(sale);
    } catch (error) {
      res.status(400).json({ message: "Failed to update sale" });
    }
  });

  app.delete("/api/sales/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteSale(id);
      if (!success) {
        return res.status(404).json({ message: "Sale not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete sale" });
    }
  });

  // Customer Portal routes (public access - no auth required)
  app.post("/api/customer-portal/auth", async (req, res) => {
    try {
      const { run, phone } = req.body;
      
      if (!run || !phone) {
        return res.status(400).json({ error: "RUN y teléfono son requeridos" });
      }
      
      // Find customer by RUN and phone
      const customers = await storage.getAllCustomers();
      const customer = customers.find(c => 
        c.run === run && c.phone === phone
      );
      
      if (!customer) {
        return res.status(401).json({ 
          error: "Cliente no encontrado. Verifique su RUN y teléfono." 
        });
      }

      res.json({ 
        success: true, 
        customer: {
          id: customer.id,
          name: `${customer.firstName} ${customer.firstLastName}`,
          run: customer.run
        }
      });
    } catch (error) {
      console.error('Customer auth error:', error);
      res.status(500).json({ error: "Error interno del servidor" });
    }
  });

  app.get("/api/report-templates/public", async (req, res) => {
    try {
      const templates = await storage.getAllReportTemplates();
      
      // Only return basic template info for customer portal
      const publicTemplates = templates.map(template => ({
        id: template.id,
        name: template.name,
        type: template.type,
        fields: JSON.parse(template.fields || '[]'),
        isActive: template.isActive || false
      }));
      
      res.json(publicTemplates.filter(t => t.isActive));
    } catch (error) {
      console.error('Error fetching templates:', error);
      res.status(500).json({ error: "Error al obtener plantillas" });
    }
  });

  app.post("/api/customer-portal/submit-report", async (req, res) => {
    try {
      const { templateId, data, customerRun } = req.body;
      
      if (!templateId || !data || !customerRun) {
        return res.status(400).json({ error: "Datos incompletos" });
      }
      
      // Find customer
      const customers = await storage.getAllCustomers();
      const customer = customers.find(c => c.run === customerRun);
      
      if (!customer) {
        return res.status(404).json({ error: "Cliente no encontrado" });
      }

      // Get template
      const template = await storage.getReportTemplate(templateId);
      if (!template) {
        return res.status(404).json({ error: "Plantilla no encontrada" });
      }

      // Get customer's vehicle (use first one if multiple)
      const vehicles = await storage.getVehiclesByCustomer(customer.id);
      const vehicle = vehicles[0];
      
      if (!vehicle) {
        return res.status(400).json({ 
          error: "No se encontró vehículo asociado al cliente" 
        });
      }

      // Create report
      const report = await storage.createReport({
        name: `${template.name} - ${customer.firstName} ${customer.firstLastName}`,
        type: template.type,
        workOrderId: null,
        customerId: customer.id,
        vehicleId: vehicle.id,
        templateId: template.id,
        data: JSON.stringify(data),
        status: 'completed',
        generatedBy: customer.id
      });

      res.json({ 
        success: true, 
        reportId: report.id,
        message: "Formulario enviado exitosamente. Su reporte ha sido generado." 
      });
    } catch (error) {
      console.error('Report submission error:', error);
      res.status(500).json({ error: "Error al procesar el formulario" });
    }
  });

  app.get("/api/customer-reports/:customerRun", async (req, res) => {
    try {
      const { customerRun } = req.params;
      
      // Find customer
      const customers = await storage.getAllCustomers();
      const customer = customers.find(c => c.run === customerRun);
      
      if (!customer) {
        return res.status(404).json({ error: "Cliente no encontrado" });
      }

      // Get all reports for this customer
      const allReports = await storage.getAllReports();
      const customerReports = allReports.filter(r => r.customerId === customer.id);
      
      res.json(customerReports);
    } catch (error) {
      console.error('Error fetching customer reports:', error);
      res.status(500).json({ error: "Error al obtener reportes" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
