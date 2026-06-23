import express from "express";
import authcontroller from "../controllers/auth.controller.js";
import {authmiddleware} from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/patient/send-otp", authcontroller.sendOTP);
router.post("/patient/verify-otp",authcontroller.verifyOTP);
router.post("/receptionist/login", authcontroller.receptionistLogin);
router.post("/patient/resume",authcontroller.resumeSession);
router.post("/receptionist/lookup-resume-code",authmiddleware,authcontroller.lookupResumeCode);


export default router;