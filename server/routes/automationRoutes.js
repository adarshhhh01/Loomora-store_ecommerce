import { Router } from 'express';
import SyncLog from '../models/SyncLog.js';
import { syncProducts } from '../services/productSync.js';
const router=Router();
function authorize(req,res,next){const secret=process.env.AUTOMATION_API_KEY;if(secret && req.get('x-automation-key')!==secret)return res.status(401).json({message:'Invalid automation key'});next();}
router.get('/status',authorize,async(_req,res)=>{const latest=await SyncLog.findOne().sort({createdAt:-1}).lean();res.json({enabled:Boolean(process.env.SHEETS_CSV_URL),schedule:process.env.SHEETS_SYNC_CRON||'not configured',lastSync:latest||null,features:['SKU-based upsert','duplicate prevention','manual price protection','sync history']});});
router.get('/logs',authorize,async(_req,res)=>res.json(await SyncLog.find().sort({createdAt:-1}).limit(50).lean()));
router.post('/sync',authorize,async(req,res,next)=>{try{let csvText=req.body?.csvText;let source='manual-upload';if(!csvText){const url=req.body?.url||process.env.SHEETS_CSV_URL;if(!url)return res.status(400).json({message:'Provide csvText or configure SHEETS_CSV_URL'});const response=await fetch(url);if(!response.ok)throw new Error(`Source fetch failed: ${response.status}`);csvText=await response.text();source='google-sheets-csv';}res.json(await syncProducts({csvText,source}));}catch(e){next(e);}});
export default router;
