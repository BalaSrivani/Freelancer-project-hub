import mongoose from "mongoose";

const proposalschema = new mongoose.Schema({
    project_id: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    freelancer_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    cover_letter: { type: String, required: true },
    proposed_amount: { type: Number, required: true },
    proposed_duration: { type: String, required: true },
    status: { type: String, enum: ["pending", "accepted", "rejected"], default: "pending" }
},{timestamps:true});

export default mongoose.model('Proposal', proposalschema);