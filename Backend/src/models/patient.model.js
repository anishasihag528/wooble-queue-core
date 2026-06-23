import mongoose from "mongoose";

const patientSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    mobile:{
        type:String,
        required:true
    },
    isverified:{
        type:Boolean,
        default:false
    },
    tokenNumber:{
        type:Number,
        default:0
    },
    status:{
        type:String,
        enum:["waiting","consulting","completed"],
        default:"waiting"
    },
    avgConsultTime:{
        type:Number,
        default:10
    },
    completedAt:{
        type:Date
    },
    consultationDate:{
        type:Date,
        default:Date.now
    },
    resumeCode:{
        type:String,
        unique:true,
        sparse:true
    }
},{
    timestamps:true
})

const patient = mongoose.model("Patient",patientSchema);
export default patient;
