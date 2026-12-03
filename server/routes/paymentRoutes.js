import {Router} from 'express';
const router=Router();
// Safe demo endpoint. Real payment confirmation must be verified server-side with Cashfree webhooks.
router.post('/create-session',async(req,res)=>{const {amount,orderId}=req.body;if(!amount||amount<=0)return res.status(400).json({message:'A valid amount is required'});if(!process.env.CASHFREE_APP_ID||!process.env.CASHFREE_SECRET_KEY)return res.json({mode:'demo',paymentSessionId:null,orderId:orderId||`demo_${Date.now()}`,message:'Demo checkout enabled. Add Cashfree credentials to server/.env to integrate live payments.'});res.status(501).json({message:'Cashfree credentials are present. Implement the current Cashfree PG API session creation and webhook verification before enabling live payments.'});});
export default router;
