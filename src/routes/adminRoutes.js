import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../prismaClient.js";

const router = express.Router();

router.post("/register-admin", async (req, res) => {
  const { firstName, lastName, email, phonenumber, password } = req.body;
  try {
    const existingEmail = await prisma.user.findUnique({
      where: {
        email: email,
      },
    });

    if (existingEmail) {
      return res.status(400).json({ message: "Email already exist" });
    }
    const existingRole = await prisma.role.findUnique({
      where: {
        name: "Admin",
      },
    });

    if (!existingRole) {
      return res.status(400).json({ message: "Role not found" });
    }
    const hashedPassword = await bcrypt.hash(password, 8);
    const admin = await prisma.user.create({
      data: {
        firstName,
        lastName,
        email,
        phonenumber,
        password: hashedPassword,
        role: { connect: { id: existingRole.id } },
      },
    });

    //Create token
    const token = jwt.sign(
      { id: admin.id, role: "Admin" },
      process.env.JWT_SECRET,
      {
        expiresIn: "24h",
      }
    );
    res.json(token);
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: "Server error" });
  }
});

// //Add Employee to Tenant
// router.post("/:userId/add-employee-tenant", async (req, res) => {
//   const { userId } = req.params;
//   const { tenantId } = req.body;
//   try {
//     const user = await prisma.user.findUnique({
//       where: {
//         id: parseInt(userId),
//       },
//     });
//     if (!user) {
//       return res.status(404).json({ message: "User not found" });
//     }

//     const tenant = await prisma.tenant.findUnique({
//       where: {
//         id: parseInt(tenantId),
//       },
//     });

//     if (!tenant) {
//       return res.status(404).json({ message: "Tenant not found" });
//     }

//     const addUserToTenant = await prisma.user.update({
//       where: {
//         id: parseInt(userId),
//       },
//       data: {
//         tenantId: tenant.id,
//       },
//     });

//     res
//       .status(200)
//       .json({
//         message: "Employee add successfully to tenant",
//         user: addUserToTenant,
//       });
//   } catch (error) {
//     console.error(error.message);
//     return res.status(500).json({ message: "Server error" });
//   }
// });

export default router;
