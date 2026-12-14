const mongoose=require("mongoose");
mongoose.connect(process.env.mongodb_atlas_uri)
.then(()=>{
    console.log("mongodb connected");
})
.catch((err)=>{
    console.log("mongodb connection error")
})