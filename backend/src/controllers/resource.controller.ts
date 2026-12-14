import { Request, Response } from "express";
import { memoryStore } from "../config/database";
import { broadcastSocketEvent } from "../sockets";

export function getResources(req: Request, res: Response): void {
  const { category } = req.query;
  let items = Array.from(memoryStore.resources.values());

  if (category && category !== "All") {
    items = items.filter((r) => r.category === category);
  }

  res.status(200).json({ success: true, data: items });
}

export function updateResourceStock(req: Request, res: Response): void {
  const { id } = req.params;
  const { available_quantity, total_quantity } = req.body;

  const resItem = memoryStore.resources.get(id);
  if (!resItem) {
    res.status(404).json({ success: false, error: "Resource item not found." });
    return;
  }

  if (available_quantity !== undefined) {
    resItem.available_quantity = Math.max(0, parseInt(available_quantity, 10));
  }
  if (total_quantity !== undefined) {
    resItem.total_quantity = Math.max(0, parseInt(total_quantity, 10));
  }

  broadcastSocketEvent("resource:updated", resItem);

  res.status(200).json({ success: true, data: resItem });
}
