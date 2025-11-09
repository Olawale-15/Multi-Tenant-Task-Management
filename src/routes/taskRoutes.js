import express from "express";
import prisma from "../prismaClient.js";

const router = express.Router();

// Create Task
router.post("/", async (req, res) => {
  const { title, discription, dueDate, projectId, asignTo } = req.body;
  try {
    const findUser = await prisma.user.findUnique({
      where: {
        id: asignTo,
      },
    });
    if (!findUser) {
      return res.status(400).json({ message: "User not found" });
    }

    const findProject = await prisma.project.findUnique({
      where: {
        id: projectId,
      },
    });

    if (!findProject) {
      return res.status(400).json({ message: "Project not found" });
    }

    const createTask = await prisma.task.create({
      data: {
        title,
        discription,
        dueDate: new Date(dueDate),
        projectId: findProject.id,
        assignedTo: findUser.id,
        project: { connect: { id: findProject.id } },
        asignTo: { connect: { id: findUser.id } },
      },
    });
    res.status(201).json({ createTask, message: "Task created successfully" });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Server error" });
  }
});

//Get All Task
router.get("/", async (req, res) => {
  try {
    const tasks = await prisma.task.findMany({
      include: {
        project: true,
        assignedTo: true,
      },
    });
    res.json(tasks);
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Server error" });
  }
});

//Get Task By Id
router.get("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const findTaskById = await prisma.task.findUnique({
      where: {
        id: parseInt(id),
      },
      include: {
        project: true,
        assignedTo: true,
      },
    });
    if (!findTaskById) {
      return res.status(400).json({ message: "Task not found" });
    }
    res.json(findTaskById);
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Server error" });
  }
});

//Get All Completed Task
router.get("/completed", async (req, res) => {
  try {
    const findCompletedTask = await prisma.task.findMany({
      where: {
        status: "COMPLETED",
      },
      include: {
        project: true,
        assignedTo: true,
      },
    });

    if (findCompletedTask.length === 0) {
      return res.status(404).json({ message: "No completed task" });
    }
    res.json(findCompletedTask);
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Server error" });
  }
});

//Get all pending task
router.get("/pending", async (req, res) => {
  try {
    const findAllPendingTasks = await prisma.task.findMany({
      where: {
        status: "PENDING",
      },
      include: {
        project: true,
        assignedTo: true,
      },
    });
    if (findAllPendingTasks.length === 0) {
      return res.status(404).json({ message: "No pending task" });
    }
    res.json(findAllPendingTasks);
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Server error" });
  }
});

// Get All InProgress Task
router.get("/inprogress", async (req, res) => {
  try {
    const findAllInprogressTask = await prisma.task.findMany({
      where: {
        status: "IN_PROGRESS",
      },
      include: {
        project: true,
        assignedTo: true,
      },
    });
    if (findAllInprogressTask.length === 0) {
      return res.status(404).json({ message: "No Inprogress tasks" });
    }
    res.json(findAllInprogressTask);
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Server error" });
  }
});

//Delete Task
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const findTask = await prisma.task.findUnique({
      where: {
        id: parseInt(id),
      },
    });
    if (!findTask) {
      return res.status(404).json({ message: "Task not found" });
    }
    await prisma.task.delete({
      where: {
        id: findTask.id,
      },
    });
    res.status(200).json({ message: "Task deleted" });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Server error" });
  }
});

//Update Task
router.put("/:id", async (req, res) => {
  const { title, description, dueDate } = req.body;
  const { id } = req.params;
  try {
    const findTask = await prisma.task.findUnique({
      where: {
        id: parseInt(id),
      },
    });
    if (!findTask) {
      return res.status(404).json({ message: "Task not found" });
    }
    const updatedTask = await prisma.task.update({
      where: {
        id: parseInt(id),
      },
      data: {
        title,
        description,
        dueDate: dueDate ? new Date(dueDate) : findTask.dueDate,
      },
    });
    res
      .status(200)
      .json({ message: "Updated successfully", task: updatedTask });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Server error" });
  }
});

//Assign Task To User
router.put("/:id/assign", async (req, res) => {
  const { assignedTo } = req.body;
  const { id } = req.params;
  try {
    const findTask = await prisma.task.findUnique({
      where: {
        id: parseInt(id),
      },
    });
    if (!findTask) {
      return res.status(404).json({ message: "Task not found" });
    }

    const findUser = await prisma.user.findUnique({
      where: {
        id: parseInt(assignedTo),
      },
    });
    if (!findUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const assignTaskToUser = await prisma.task.update({
      where: {
        id: parseInt(id),
      },
      data: {
        assignedTo: { connect: { id: findUser.id } },
        status: "INPROGRESS",
      },
      include: {
        assignedTo: true,
      },
    });
    res.status(200).json({
      message: "Task assign to user successfully",
      task: assignTaskToUser,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Server error" });
  }
});

//Unassign Task
router.put("/:id/unassign-task", async (req, res) => {
  const { assignedTo } = req.body;
  const { id } = req.params;
  try {
    const findTask = await prisma.task.findUnique({
      where: {
        id: parseInt(id),
      },
    });

    if (!findTask) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (findTask.status === "PENDING") {
      return res
        .status(400)
        .json({ message: "Cannot change status from pending to pending" });
    }

    const unassignTask = await prisma.task.update({
      where: {
        id: parseInt(findTask.id),
      },
      data: {
        assignedTo: { disconnect: true },
        status: "PENDING",
      },
      include: {
        assignedTo: true,
      },
    });
    res
      .status(200)
      .json({ message: "Task unassigned successfully", task: unassignTask });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
