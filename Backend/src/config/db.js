import mongoose from "mongoose";


function connectDB(){
    console.log("MONGO_URI :", process.env.MONGODB_URI);

    mongoose.connect(process.env.MONGODB_URI)
    .then(()=>{
        console.log("server is connected to DB")
    })
    .catch((err)=>{
        console.log(err)
        process.exit(1)
    })
}

export default connectDB;