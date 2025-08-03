import mongoose from "mongoose";

const taskschema = new mongoose.Schema({
    project_id:{type:mongoose.Schema.Types.ObjectId,ref:"Project",required:true},
    title:{type:String, required:true},
    status:{type:String, enum:["todo", "in-progress", "done"], default:"todo"},
    assigned_to:{type:mongoose.Schema.Types.ObjectId, ref:"User"},
},{timestampls:true});

export default mongoose.model("Task", taskschema);