import PatientModel from "../models/patient.model.js"
import jwt from "jsonwebtoken"
import OTP from "../models/otp.model.js"
import Receptionist from "../models/receptionist.model.js"
import dotenv from "dotenv";

dotenv.config();

const generateOTP = ()=>{
    return Math.floor(100000 + Math.random()*900000).toString();
}

const sendOTP = async(req, res)=>{
    try {
        const{mobile, name}= req.body;

        if(!mobile || !name){
            return res.status(400).json({
                message:"name and mobile are required"
            })
        }
        
        //generate OTP 
        const otp = generateOTP();
        const expiresAt = new Date(Date.now()+ 5*60*1000);


        //save
        await OTP.findOneAndUpdate(
            {mobile},
            {otp, expiresAt},
            {upsert:true, new:true}
        ) 
        console.log(`OTP sent to ${mobile} is ${otp}`)

        return res.status(200).json({
            message:"OTP sent successfully"
        })
        
    } catch (error) {
        return res.status(500).json({
            message:error.message
        });
    }
};

const verifyOTP = async(req,res)=>{
    try {
        const {mobile, name, otp} = req.body;

        if(!mobile || !name || !otp){
            return res.status(400).json({
                message:"mobile, name and otp are required"
            })
        }

        //check otp is exix=st or not and not expired 
        const record = await OTP.findOne({mobile});
        if(!record){
            return res.status(400).json({
                message:"OTP not found"
            })
        }
        if(record.otp !== otp){
            return res.status(400).json({
                message:"Invalid OTP"
            })
        }
        if(record.expiresAt < new Date()){
            return res.status(400).json({
                message:"OTP expired"
            })
        };
   
        //check patient already exist 
        //if yes register and if no create a new patient
        let patient = await PatientModel.findOne({mobile});
        if(!patient){
            patient = await PatientModel.create({
                mobile,
                name,
                isverified:true,
                resumeCode: generateResumeCode()
            });
        }
        else{
            patient.isverified = true;
            if (!patient.resumeCode) {
                patient.resumeCode = generateResumeCode();
            };
            await patient.save();
        }

        await OTP.findOneAndDelete({mobile});

        //create JWT token
        const token = jwt.sign({_id: patient._id , role:"patient"},
            process.env.JWT_SECRET,
            {expiresIn:"7d"}
        );

        return res.status(200).json({
            token,
            role:"patient",
            name:patient.name,
            resumeCode: patient.resumeCode
        })
        
    } catch (error) {
        return res.status(500).json({
            message:error.message
        });
    }
}

const receptionistLogin = async (req,res)=>{
    try {
        const {clinicKey}= req.body;
        if(!clinicKey){
            return res.status(400).json({
                message:"Clinic key is required"
            });
        }
        const receptionist = await Receptionist.findOne({clinicKey});
        if(!receptionist){
            return res.status(404).json({
                message:"Receptionist not found"
            })
        }
        
        const token = jwt.sign({_id : receptionist._id,role: "receptionist"},
                              process.env.JWT_SECRET,
                              {expiresIn:"7d"}
);

        return res.status(200).json({
            token,
            role:"receptionist"
        })
        
    } catch (error) {
        return res.status(500).json({
            message:error.message
        });
    }
}
const generateResumeCode = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I to avoid confusion
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `QC-${code}`;
};
const resumeSession = async (req, res) => {
    try {
        const { resumeCode, mobile } = req.body;

        if (!resumeCode || !mobile) {
            return res.status(400).json({
                message: "Resume code and mobile are required"
            });
        }

        const patient = await PatientModel.findOne({
            resumeCode: resumeCode.trim().toUpperCase(),
            mobile: mobile.trim()
        });

        if (!patient) {
            return res.status(404).json({
                message: "Invalid resume code or mobile number"
            });
        }

        const token = jwt.sign(
            { _id: patient._id, role: "patient" },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        return res.status(200).json({
            token,
            role: "patient",
            name: patient.name,
            resumeCode: patient.resumeCode
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};
const lookupResumeCode = async (req, res) => {
    try {
        if (req.user.role !== "receptionist") {
            return res.status(403).json({
                message: "Access denied"
            });
        }
        const { mobile } = req.body;

        if (!mobile) {
            return res.status(400).json({
                message: "Mobile number is required"
            });
        }

        const patient = await PatientModel.findOne({ mobile: mobile.trim() });

        if (!patient) {
            return res.status(404).json({
                message: "No patient found with this mobile number"
            });
        }

        return res.status(200).json({
            name: patient.name,
            mobile: patient.mobile,
            resumeCode: patient.resumeCode || "Not generated yet"
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

export default {
    sendOTP,
    verifyOTP,
    receptionistLogin,
    generateResumeCode,
    resumeSession,
    lookupResumeCode
}