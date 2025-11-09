import express from "express";
import prisma from "../prismaClient.js";

const router = express.Router();

router.post("/", async (req, res) => {
  const { name } = req.body;
  try {
    const existingTenant = await prisma.tenant.findUnique({
      where: {
        name: name,
      },
    });
    if (existingTenant) {
      return res.status(400).json({ message: "Tenant already exist" });
    }

    const tenant = await prisma.tenant.create({
      data: {
        name: name,
      },
    });

    res
      .status(201)
      .json({ message: "Tenant created successfully", tenant: tenant });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
