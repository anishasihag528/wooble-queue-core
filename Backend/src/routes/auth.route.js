import express from "express";
import authcontroller from "../controllers/auth.controller.js";
import {authmiddleware} from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/patient/login", authcontroller.patientLogin);
router.post("/receptionist/login", authcontroller.receptionistLogin);
router.post("/patient/resume",authcontroller.resumeSession);
router.post("/receptionist/lookup-resume-code",authmiddleware,authcontroller.lookupResumeCode);


export default router;