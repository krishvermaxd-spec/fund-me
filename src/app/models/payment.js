//payment datas 
import mongoose from "mongoose";
const { Schema, model, models } = mongoose;

const paymentSchema = new Schema({
    name:{type:String,required:true},
    to_user:{type:String,required:true},
    oid:{type:String,required:true},
    amount:{type:Number,required:true},
    message:{type:String},
    createdAt:{type:Date,default:Date.now},
    done:{type:Boolean,default:false},
});

export default models.Payment || model("Payment", paymentSchema);