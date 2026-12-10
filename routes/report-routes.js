import { Router } from "express";
import * as reportCtrl from "../controllers/report-controller.js";
import { idParam, validate } from "../middlewares/validate.js";
import {
  createReportSchema,
  updateReportSchema,
} from "../validators/schemas.js";
import { cache } from "../middlewares/cache-middleware.js";

const router = Router();

router.get("/", reportCtrl.getAll);
router.get("/active", cache("/reports/active"), reportCtrl.getActive);
router.post("/", validate({ body: createReportSchema }), reportCtrl.create);
router.put(
  "/:id",
  validate({ params: idParam, body: updateReportSchema }),
  reportCtrl.update,
);
router.delete("/:id", validate({ params: idParam }), reportCtrl.remove);

export default router;
