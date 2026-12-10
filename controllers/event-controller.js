import { invalidateCache } from "../middlewares/cache-middleware.js";
import { Op } from "sequelize";
import Event from "../models/event-model.js";

export const getUpcoming = async (req, res) => {
  const now = new Date();
  const events = await Event.findAll({
    where: {
      date: {
        [Op.gt]: now,
      },
    },
    order: [["date", "ASC"]],
  });

  res.json(events);
};

export const create = async (req, res) => {
  const event = await Event.create(req.body);
  await invalidateCache(["/events/upcoming"]);
  res.status(201).json(event);
};
