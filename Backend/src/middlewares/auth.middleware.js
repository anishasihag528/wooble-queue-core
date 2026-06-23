import jwt from "jsonwebtoken";


 const authmiddleware = (req,res,next)=>{
    //get token from cookies
    const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];

    if(!token){
        return res.status(401).json({
            message:"no token provided"
        });
    }

    //verify token 
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    //find user 
    req.user = decoded;
    next();
 }

 export {
    authmiddleware
 }
