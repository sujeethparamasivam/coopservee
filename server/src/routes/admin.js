import {Router} from 'express';import User from '../models/User.js';import Worker from '../models/Worker.js';import Booking from '../models/Booking.js';import {protect,adminOnly} from '../middleware/auth.js';
const router=Router();
router.get('/stats',protect,adminOnly,async(req,res)=>{try{const [users,workers,bookings]=await Promise.all([User.find().select('-password'),Worker.find(),Booking.find().select('-serviceLocation').populate('worker').populate('customer','name')]);res.json({users,workers,bookings})}catch{res.status(500).json({message:'Could not load admin data'})}});
router.patch('/workers/:id/approve',protect,adminOnly,async(req,res)=>{try{const worker=await Worker.findByIdAndUpdate(req.params.id,{status:'approved',verified:true},{new:true,runValidators:true});if(!worker)return res.status(404).json({message:'Worker not found'});res.json({worker})}catch{res.status(400).json({message:'Could not approve worker'})}});
export default router;
