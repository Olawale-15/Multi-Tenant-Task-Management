import express from "express";
import prisma from "../prismaClient.js";

const router = express.Router();

//Create Project
router.post("/", async (req, res) => {
  const { name, description, tenantId } = req.body;
  try {
    const getTenant = await prisma.project.findUnique({
      where: {
        id: tenantId,
      },
    });
    if (!getTenant) {
      return res.status(404).json({ message: "Tenant not found" });
    }

    const project = await prisma.project.create({
      data: {
        name: name,
        description: description,
        tenant: { connect: { id: tenantId } },
      },
    });
    res.status(201).json({
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Server error" });
  }
});

//Add Member to a Project
router.post("/:projectId/add-member", async (req, res) => {
  const { projectId } = req.params;
  const { userId } = req.body;
  try {
    const project = await prisma.project.findUnique({
      where: {
        id: parseInt(projectId),
      },
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const member = await prisma.user.findUnique({
      where: {
        id: parseInt(userId),
      },
    });

    if (!member) {
      return res.status(404).json({ message: "member not found" });
    }

    const existingMember = await prisma.projectMember.findUnique({
      where: {
        projectId_userId: {
          projectId: parseInt(projectId),
          userId: parseInt(userId),
        },
      },
    });
    if (existingMember) {
      return res.status(400).json({ message: "user already to a project" });
    }

    const newMember = await prisma.projectMember.create({
      data: {
        project: { connect: { id: parseInt(projectId) } },
        user: { connect: { id: parseInt(userId) } },
      },
    });
    res.status(201).json({
      message: "Member added to a project successfully",
      member: newMember,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Server error" });
  }
});

// Get Project
router.get("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const project = await prisma.project.findUnique({
      where: {
        id: parseInt(id),
      },
      include: {
        members: {
          include: {
            user: true,
          },
        },
      },
    });
    if (!project) {
      return res.status(404).json({ message: "project not found" });
    }
    res.status(200).json(project);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Server error" });
  }
});

//Get All Projects
router.get("/", async (req, res) => {
  try {
    const projects = await prisma.project.findMany({
      include: {
        tenant: true,
        tasks: true,
      },
    });

    if (projects.length === 0) {
      return res.status(404).json({
        message: "Projects not found",
      });
    }

    res.status(200).json(projects);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Server error" });
  }
});

//Delete Project
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const project = await prisma.project.findUnique({
      where: {
        id: parseInt(id),
      },
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    await prisma.project.delete({
      where: {
        id: project.id,
      },
    });
    res.status(200).json({ message: "Project deleted successfully" });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Server error" });
  }
});

//Update Project
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;
  try {
    const project = await prisma.project.findUnique({
      where: {
        id: parseInt(id),
      },
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    const updateProject = await prisma.project.update({
      where: {
        id: parseInt(id),
      },
      data: {
        name: name,
        description: description,
      },
    });
    res
      .status(200)
      .json({ message: "Project updated successfully", updateProject });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
