import mongoose from 'mongoose';
const productSchema = new mongoose.Schema({
 sku:{type:String,unique:true,sparse:true,trim:true}, priceRequired:{type:Boolean,default:false}, published:{type:Boolean,default:true}, syncStatus:{type:String,default:'manual'}, sourceUpdatedAt:String, name:{type:String,required:true,trim:true}, slug:{type:String,unique:true,sparse:true}, category:{type:String,required:true}, description:String,
 price:{type:Number,required:true,min:0}, compareAtPrice:{type:Number,default:0}, stock:{type:Number,default:0,min:0}, images:[String], featured:{type:Boolean,default:false}, tags:[String], fabric:String, colors:[String], sizes:[String]
},{timestamps:true});
export default mongoose.model('Product',productSchema);
