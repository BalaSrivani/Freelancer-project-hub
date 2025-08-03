import mongoose from 'mongoose';

const deliverableSchema = new mongoose.Schema({
    project_id:{type:mongoose.Schema.Types.ObjectId, ref:'Project',required:true},
    file_url: {type: String, required: true},
    description: {type: String},
    upload_date: {type: Date, default: Date.now},
    status: {type: String, enum: ['pending-review', 'approved'], default: 'pending-review'}
},{timestamps: true});

export default mongoose.model('Deliverable', deliverableSchema);