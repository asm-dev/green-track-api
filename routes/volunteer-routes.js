import { Router } from "express";
import * as volunteerCtrl from "../controllers/volunteer-controller.js";

import { validate } from "../middlewares/validate.js";
import { eventIdParam, signupSchema } from "../validators/schemas.js";

const router = Router();

router.get(
  "/:eventId",
  validate({ params: eventIdParam }),
  volunteerCtrl.getVolunteers,
);
router.post("/", validate({ body: signupSchema }), volunteerCtrl.signup);

export default router;
