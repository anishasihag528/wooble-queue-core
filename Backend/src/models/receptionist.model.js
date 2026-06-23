import mongoose from "mongoose";

const receptionistSchema = new mongoose.Schema({
    
    clinicKey:{
        type:String,
        required:true,
        unique:true
    }
},{
    timestamps:true
})

const receptionist = mongoose.model("Receptionist",receptionistSchema);
export default receptionist;