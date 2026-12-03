import Product from '../models/Product.js';
import SyncLog from '../models/SyncLog.js';

// Handles quoted CSV cells, escaped quotes, and commas inside quoted values.
export function parseCSV(input){
 const rows=[]; let row=[], cell='', quoted=false;
 for(let i=0;i<input.length;i++){ const c=input[i];
  if(c==='"' && quoted && input[i+1]==='"'){cell+='"';i++;}
  else if(c==='"') quoted=!quoted;
  else if(c===',' && !quoted){row.push(cell.trim());cell='';}
  else if((c==='\n'||c==='\r')&&!quoted){ if(c==='\r'&&input[i+1]==='\n')i++;row.push(cell.trim());cell='';if(row.some(v=>v!==''))rows.push(row);row=[];}
  else cell+=c;
 }
 if(cell.length||row.length){row.push(cell.trim());rows.push(row);}
 if(!rows.length)return [];
 const headers=rows.shift().map(h=>h.trim().toLowerCase().replace(/[^a-z0-9]+/g,''));
 return rows.map(r=>Object.fromEntries(headers.map((h,i)=>[h,r[i]??''])));
}
const get=(r,...keys)=>{for(const k of keys){if(r[k]!==undefined&&r[k]!=='')return r[k]}return undefined};
const truthy=v=>['true','1','yes','active','published'].includes(String(v||'').toLowerCase());
export async function syncProducts({csvText,source='google-sheets-csv'}){
 const startedAt=new Date(); let created=0,updated=0,skipped=0;
 try{
  const rows=parseCSV(csvText);
  for(const r of rows){
   const sku=get(r,'sku','productid','uniqueproductid','id');
   const name=get(r,'productname','name'); const category=get(r,'category');
   const stockRaw=get(r,'stockquantity','stock','quantity');
   if(!sku||!name||!category||stockRaw===undefined){skipped++;continue;}
   const stock=Number(stockRaw); if(!Number.isFinite(stock)||stock<0){skipped++;continue;}
   const existing=await Product.findOne({sku:String(sku).trim()});
   const priceRaw=get(r,'sellingprice','price'); const price=Number(priceRaw);
   const payload={name,category,description:get(r,'description')||'',stock,
    images:(get(r,'imageurl','images')||'').split('|').map(x=>x.trim()).filter(Boolean),
    fabric:get(r,'fabric')||'',colors:(get(r,'color','colors')||'').split('|').map(x=>x.trim()).filter(Boolean),
    syncStatus:'synced', sourceUpdatedAt:get(r,'lastupdated')||new Date().toISOString()};
   const status=get(r,'productstatus','status'); if(status!==undefined)payload.published=truthy(status);
   if(existing){
    // Price is deliberately excluded: sheet sync never overwrites manually approved pricing.
    await Product.updateOne({_id:existing._id},{$set:payload}); updated++;
   } else {
    if(!Number.isFinite(price)||price<=0){payload.priceRequired=true;payload.price=0;payload.published=false;}
    else {payload.price=price;payload.priceRequired=false;}
    payload.sku=String(sku).trim();
    payload.slug=`${String(name).toLowerCase().replace(/[^a-z0-9]+/g,'-')}-${String(sku).toLowerCase().replace(/[^a-z0-9]+/g,'-')}`;
    await Product.create(payload); created++;
   }
  }
  const log=await SyncLog.create({source,status:'success',created,updated,skipped,message:`Processed ${rows.length} rows`,startedAt,finishedAt:new Date()});
  return {created,updated,skipped,rows:rows.length,log};
 }catch(error){await SyncLog.create({source,status:'failed',created,updated,skipped,message:error.message,startedAt,finishedAt:new Date()});throw error;}
}
