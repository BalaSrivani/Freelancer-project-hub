import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();
const connectDB = async () => {
    try{
      mongoose.connect(process.env.MONGO_URI).then(() => {
          console.log("Connected to MongoDB");
      })
    }catch(err){
        console.error("Error connecting to the database:", err);
        throw err;
    }
};

export default connectDB;
