import Ticket from "../models/Ticket.js";
import User from "../models/User.js";
import { analyzeTicket } from "../utils/priorityEngine.js";

const populate = "customer assignedTo";
export async function createTicket(req, res, next) {
  try {
    const {
      title,
      description,
      category,
      impact,
      affectedUsers,
      requestedPriority,
    } = req.body;
    if (!title?.trim() || !description?.trim())
      return res
        .status(400)
        .json({ message: "Title and description are required" });
    const ticket = await Ticket.create({
      title,
      description,
      category,
      impact,
      affectedUsers: Math.max(1, Number(affectedUsers) || 1),
      requestedPriority,
      customer: req.user._id,
    });
    ticket.analysis = await analyzeTicket(ticket);
    ticket.finalPriority = ticket.analysis.priority;
    await ticket.save();
    await ticket.populate(populate);
    res.status(201).json(ticket);
  } catch (e) {
    next(e);
  }
}

export async function listTickets(req, res, next) {
  try {
    const { search = "", priority, status, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (req.user.role === "customer") filter.customer = req.user._id;
    if (req.user.role === "agent")
      filter.$or = [{ assignedTo: req.user._id }, { assignedTo: null }];
    if (priority) filter.finalPriority = priority;
    if (status) filter.status = status;
    if (search)
      filter.$and = [
        {
          $or: [
            { title: { $regex: search, $options: "i" } },
            { description: { $regex: search, $options: "i" } },
          ],
        },
      ];
    const safeLimit = Math.min(50, Math.max(1, Number(limit) || 10));
    const currentPage = Math.max(1, Number(page) || 1);
    const [tickets, total] = await Promise.all([
      Ticket.find(filter)
        .populate(populate)
        .sort({ "analysis.score": -1, createdAt: -1 })
        .skip((currentPage - 1) * safeLimit)
        .limit(safeLimit),
      Ticket.countDocuments(filter),
    ]);
    res.json({
      tickets,
      pagination: {
        total,
        page: currentPage,
        pages: Math.ceil(total / safeLimit),
      },
    });
  } catch (e) {
    next(e);
  }
}

export async function getTicket(req, res, next) {
  try {
    const ticket = await Ticket.findById(req.params.id).populate(populate);
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    if (
      req.user.role === "customer" &&
      String(ticket.customer._id) !== String(req.user._id)
    )
      return res.status(403).json({ message: "Access denied" });
    if (
      req.user.role === "agent" &&
      ticket.assignedTo &&
      String(ticket.assignedTo._id) !== String(req.user._id)
    )
      return res
        .status(403)
        .json({ message: "This ticket is assigned to another agent" });
    res.json(ticket);
  } catch (e) {
    next(e);
  }
}

export async function reanalyzeTicket(req, res, next) {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    ticket.analysis = await analyzeTicket(ticket);
    if (!ticket.priorityOverridden)
      ticket.finalPriority = ticket.analysis.priority;
    await ticket.save();
    res.json(ticket);
  } catch (e) {
    next(e);
  }
}

export async function updateTicket(req, res, next) {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    if (
      req.user.role === "customer" &&
      String(ticket.customer) !== String(req.user._id)
    )
      return res.status(403).json({ message: "Access denied" });
    const { status, finalPriority, assignedTo, overrideReason } = req.body;
    if (
      status &&
      ["Open", "In Progress", "Waiting", "Resolved", "Closed"].includes(status)
    )
      ticket.status = status;
    if (req.user.role !== "customer") {
      if (
        finalPriority &&
        ["Low", "Medium", "High", "Critical"].includes(finalPriority)
      ) {
        ticket.finalPriority = finalPriority;
        ticket.priorityOverridden = finalPriority !== ticket.analysis?.priority;
        ticket.overrideReason = overrideReason || "";
      }
      if (assignedTo !== undefined) {
        if (
          assignedTo &&
          !(await User.findOne({ _id: assignedTo, role: "agent" }))
        )
          return res
            .status(400)
            .json({ message: "Assigned user must be an agent" });
        ticket.assignedTo = assignedTo || null;
      }
    }
    await ticket.save();
    await ticket.populate(populate);
    res.json(ticket);
  } catch (e) {
    next(e);
  }
}

export async function dashboard(req, res, next) {
  try {
    const filter =
      req.user.role === "customer" ? { customer: req.user._id } : {};
    const [total, critical, high, medium, low, open, resolved, sentiment] =
      await Promise.all([
        Ticket.countDocuments(filter),
        Ticket.countDocuments({ ...filter, finalPriority: "Critical" }),
        Ticket.countDocuments({ ...filter, finalPriority: "High" }),
        Ticket.countDocuments({ ...filter, finalPriority: "Medium" }),
        Ticket.countDocuments({ ...filter, finalPriority: "Low" }),
        Ticket.countDocuments({
          ...filter,
          status: { $in: ["Open", "In Progress", "Waiting"] },
        }),
        Ticket.countDocuments({ ...filter, status: "Resolved" }),
        Ticket.aggregate([
          { $match: filter },
          { $group: { _id: "$analysis.sentiment", count: { $sum: 1 } } },
        ]),
      ]);
    res.json({ total, critical, high, medium, low, open, resolved, sentiment });
  } catch (e) {
    next(e);
  }
}
