import express from "express";
import authenticate from "./middleware/authenticationMiddleware.js";
import authorizeRole from "./middleware/authorizationMiddleware.js";

import adminRoute from "./routes/adminRoutes.js";
import authRoute from "./routes/authRoutes.js";
import employeeRoutes from "./routes/employeeRoutes.js";
import projectRoute from "./routes/projectsRoutes.js";
import tasksRoutes from "./routes/taskRoutes.js";
import tenantRoute from "./routes/tenantRoute.js";
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
// Public route (no token needed)
app.use("/auth", authRoute);

// Protected routes (token required)
app.use("/employee", authenticate, authorizeRole("Employee"), employeeRoutes);
app.use("/admin", authenticate, authorizeRole("Admin"), adminRoute);
app.use("/project", authenticate, projectRoute);
app.use("/task", authenticate, tasksRoutes);
app.use("/tenant", authenticate, authorizeRole("Admin"), tenantRoute);

app.listen(PORT, () => {
  console.log(`App start listen on port: ${PORT}`);
});
