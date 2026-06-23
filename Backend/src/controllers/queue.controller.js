import patient from "../models/patient.model.js"
let avgConsultTime = 10;



//GET /api/queue
const getQueue = async (req,res)=>{
    try{
      const waiting =await patient.find({status : "waiting"}).sort({tokenNumber:1});
      const currentToken = waiting.length >0 ? waiting[0].tokenNumber : 0;
      return res.status(200).json({
          queue:waiting,
          currentToken,
          avgConsultTime
      })
    }catch(err){
        return res.status(500).json({
          message: err.message
        });
    }
};


//GET /api/queue/estimate
const getEstimate = async(req,res)=>{
    try{
      const countPatient = await patient.countDocuments({
        status:"waiting"}); 
      const estimatedTime = countPatient * avgConsultTime;
      return res.status(200).json({
        estimatedTime,
        countPatient
      })
    }
    catch(err){
        return res.status(500).json({
          message: err.message
        });
    }
};




//POST /api/queue/add
const addPatient = async(req, res) => {
   console.log("API HIT");
  try{
  const { name , mobile } = req.body;
  if(!name || !mobile){
    return res.status(400).json({
      message:"name and mobile is required"
    });
  }

  const alreadyWaiting = await patient.findOne({ mobile, status: "waiting" });
    if (alreadyWaiting) {
      return res.status(400).json({
        message: `You are already in queue with token #${alreadyWaiting.tokenNumber}`
      });
   }
  const lastPatient = await patient.findOne().sort({tokenNumber:-1});
  const tokenNumber = lastPatient?lastPatient.tokenNumber+1 : 1;

  const newpatient = await patient.create({
    name,
    mobile,
    tokenNumber,
    status:"waiting",
    consultationDate: new Date(),
  });
  // updated queue
  const waiting = await patient.find({status:"waiting"}).sort({tokenNumber:1});
  console.log("🔍 req.io exists?", !!req.io);          // add this
  console.log("🔍 emitting to", req.io?.sockets?.sockets?.size, "clients");
  req.io.emit("queue_updated",{queue : waiting, currentToken:1 , avgConsultTime});

  return res.status(200).json({
    message:"patient added to queue",
    newpatient
  })
}catch(err){
  console.error(err);   
  return res.status(500).json({
      message:err.message
    });
  }
};


// POST  /api/queue/callNext
 const callNext = async(req, res) => {
  try{
    const markCompleteStatus = await patient.findOne({status: "waiting"}).sort({tokenNumber:1});

     if(!markCompleteStatus){
      return res.status(400).json({
        message:"queue is empty"
      });
     }

     markCompleteStatus.status = "completed";
     markCompleteStatus.completedAt = new Date();
     console.log(typeof markCompleteStatus.save);
     
     await markCompleteStatus.save();

      
     const waiting = await patient.find({status:"waiting"}).sort({tokenNumber:1});
     const currentToken = waiting.length>0 ? waiting[0].tokenNumber :0;

     req.io.emit("queue_updated", {
      queue:waiting,
      currentToken,
      avgConsultTime
     });

     return res.status(200).json({
      message:"patient completed and next token called",
      completed: markCompleteStatus
     })
  }catch(err){
    return res.status(500).json({
      message:err.message
    });
    
  }
};

const AllRecords = async(req, res)=>{
  try{
    const {mobile} = req.query;
    const filter = {status:"completed"};
    if(mobile){
      filter.mobile = {
        $regex :mobile,
        $options: "i"
      };
    }

    const recordsPatient = await patient.find(filter).sort({completedAt:-1});

    //group by month
    const grouped = {};
    recordsPatient.forEach((p) =>{
      const date = new Date(p.completedAt || p.createdAt);

      const key = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}`;
      const label = date.toLocaleString("default",{month:"long", year:"numeric"});

      if (!grouped[key]) grouped[key] = {label , patient:[]};
      grouped[key].patient.push(p);

    });
     return res.status(200).json({
        grouped
      });
  }
  catch(err){
    return res.status(500).json({
      message:err.message
    });
  }

}

export default {
  callNext,
  getQueue,
  addPatient,
  getEstimate,
  AllRecords
     
}