import mongoose from "mongoose";

const projectschema = new mongoose.Schema({
    title:{type:String, required:true},
    description:{type:String, required:true},
    budget:{type:Number, required:true},
    status:{type:String,enum:["open", "in-progress", "completed", "cancelled"], default:"open"},
    client_id:{type:mongoose.Schema.Types.ObjectId, ref:"User", required:true},
    freelancer_id:{type:mongoose.Schema.Types.ObjectId, ref:"User"},
},{timestamps:true});

export const Project= mongoose.model("Project", projectschema);
