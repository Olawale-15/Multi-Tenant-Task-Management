import express from "express";
import prisma from "../prismaClient.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
const router = express.Router();
//Create Employee
router.post("/", async (req, res) => {
  const { firstName, lastName, email, phonenumber, password, tenantId } =
    req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 8);
    const findExistingEmail = await prisma.user.findUnique({
      where: {
        email: email,
      },
    });

    if (findExistingEmail) {
      return res.status(400).json({ message: "Email already exist" });
    }

    const findRole = await prisma.role.findUnique({
      where: {
        name: "Employee",
      },
    });

    if (!findRole) {
      return res.status(400).json({ message: "Role not existing" });
    }

    const tenant = await prisma.tenant.findUnique({
      where: {
        id: parseInt(tenantId),
      },
    });

    if (!tenant) {
      return res.status(404).json({ message: "Tenant not found" });
    }

    const createEmployee = await prisma.user.create({
      data: {
        firstName,
        lastName,
        email,
        phonenumber,
        password: hashedPassword,
        tenant: { connect: { id: tenant.id } },
        role: { connect: { id: findRole.id } },
      },
    });

    // Create Token
    const token = jwt.sign(
      {
        id: createEmployee.id,
        role: "Employee",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "24h",
      }
    );
    res.status(201).json({ message: "Employee created successfully", token });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
