import { Router } from "express";
import prisma from "../prismaClient";
import { z } from "zod";
import { isoDateToDate, dateToIsoDate } from "../utils/dateUtils";
import { ok } from "assert";

const Exceptionrouter = Router();

const createSchema = z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    type: z.enum(["MODIFY", "DELETE", "ONE_OFF"]),
    recurringSlotId: z.number().int().optional().nullable(),
    startTime: z.string().regex(/^\d{2}:\d{2}:\d{2}$/).optional().nullable(),
    endTime: z.string().regex(/^\d{2}:\d{2}:\d{2}$/).optional().nullable(),
    note: z.string().optional()
  });

// helper to count slots after applying a prospective exception for a date
async function willExceedTwoSlots({ dateIso, newExceptionData, excludeExceptionId }: { dateIso: string; newExceptionData?: any; excludeExceptionId?: number | null }) {
    // Build current slots for the date
    const d = isoDateToDate(dateIso);
    const weekday = d.getUTCDay();
  
    const recurring = await prisma.recurringSlot.findMany({ where: { weekday, active: true } });
    const exceptions = await prisma.exception.findMany({ where: { date: d } });
  
    // Apply the prospective exception in memory
    const exs = exceptions.filter(e => excludeExceptionId ? e.id !== excludeExceptionId : true);
    if (newExceptionData) {
      exs.push(newExceptionData as any);
    }
  
    // compute resultant slots
    let slotsCount = 0;
  
    for (const r of recurring) {
      const ex = exs.find((e: any) => e.recurringSlotId === r.id);
      if (ex) {
        if (ex.type === "DELETE") continue;
        // MODIFY -> counts as slot
        if (ex.type === "MODIFY") slotsCount++;
      } else {
        slotsCount++; // recurring occurrence
      }
    }
  
    // add ONE_OFFs
    slotsCount += exs.filter((e: any) => e.type === "ONE_OFF").length;
  
    return slotsCount > 2;
  }


  Exceptionrouter.get("/health", (req, res) => {
    res.send("Halth checkpoint working");
  })

  Exceptionrouter.post("/", async (req, res) => {
    try {
      const body = createSchema.parse(req.body);
      if ((body.type === "MODIFY" || body.type === "ONE_OFF") && (!body.startTime || !body.endTime)) {
        return res.status(400).json({ error: "startTime and endTime required for MODIFY/ONE_OFF" });
      }
      if (body.startTime && body.endTime && body.startTime >= body.endTime) return res.status(400).json({ error: "startTime must be before endTime" });
  
      const date = isoDateToDate(body.date);
  
      // Validate slot count in transaction
      const violates = await willExceedTwoSlots({ dateIso: body.date, newExceptionData: { ...body, date } });
      if (violates) return res.status(400).json({ error: `Maximum 2 slots allowed on ${body.date}` });
  
      const created = await prisma.exception.create({ data: { ...body, date } });
      res.status(201).json(created);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });
  
  Exceptionrouter.put("/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      const body = createSchema.partial().parse(req.body);
      // find existing
      const existing = await prisma.exception.findUnique({ where: { id } });
      if (!existing) return res.status(404).json({ error: "Exception not found" });
  
      const merged = { ...existing, ...body };
      const violates = await willExceedTwoSlots({ dateIso: dateToIsoDate(existing.date), newExceptionData: merged, excludeExceptionId: id });
      if (violates) return res.status(400).json({ error: `Maximum 2 slots allowed on ${dateToIsoDate(existing.date)}` });
  
      const updated = await prisma.exception.update({ where: { id }, data: body as any });
      res.json(updated);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });
  
  Exceptionrouter.delete("/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      await prisma.exception.delete({ where: { id } });
      res.status(204).end();
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  export default Exceptionrouter;