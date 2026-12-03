import mongoose from 'mongoose';
const syncLogSchema = new mongoose.Schema({ source:{type:String,default:'google-sheets-csv'}, status:{type:String,enum:['success','failed'],required:true}, created:{type:Number,default:0}, updated:{type:Number,default:0}, skipped:{type:Number,default:0}, message:String, startedAt:Date, finishedAt:Date },{timestamps:true});
export default mongoose.model('SyncLog',syncLogSchema);
