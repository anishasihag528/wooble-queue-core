import express from "express";
import queueController from "../controllers/queue.controller.js";

const router = express.Router();

router.get("/getQueue", queueController.getQueue);
router.get("/estimateTime", queueController.getEstimate);
router.post("/addPatient", queueController.addPatient);
router.post("/callNextPatient", queueController.callNext);
router.get("/all-records", queueController.AllRecords);

export default router;