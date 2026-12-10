import { Router } from "express";
import * as eventCtrl from "../controllers/event-controller.js";
import { validate } from "../middlewares/validate.js";
import { createEventSchema } from "../validators/schemas.js";
import { cache } from "../middlewares/cache-middleware.js";

const router = Router();

router.get("/upcoming", cache("/events/upcoming"), eventCtrl.getUpcoming);
router.post("/", validate({ body: createEventSchema }), eventCtrl.create);

export default router;
