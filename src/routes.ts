import { PrismaClient } from "@prisma/client";
import { Router } from "express";

const router = Router();
const prisma = new PrismaClient();

router.post("/bookings/reserve", async (req, res) => {
  const { event_id, user_id } = req.body;

  try {
    const event = await prisma.event.findUnique({
      where: { id: event_id },
      include: { bookings: true }
    });

    if (!event) return res.status(404).json({ error: "Event not found" });

    const existing = await prisma.booking.findUnique({
      where: { event_id_user_id: { event_id, user_id } }
    });

    if (existing)
      return res.status(400).json({ error: "You already reserved a seat" });

    if (event.bookings.length >= event.total_seats)
      return res.status(400).json({ error: "No seats available" });

    const booking = await prisma.booking.create({
      data: { event_id, user_id }
    });

    res.json({ success: true, booking });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;