import {createContext,useContext,useEffect,useMemo,useState} from 'react';
import {products as seed} from '../data/products';

const StoreContext=createContext(null);
export const useStore=()=>useContext(StoreContext);

function readList(key,fallback=[]){
 try{const value=JSON.parse(localStorage.getItem(key));return Array.isArray(value)?value:fallback}catch{return fallback}
}
function persist(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch(error){console.warn(`Could not save ${key} in local storage.`,error)}}

export function StoreProvider({children}){
 const [catalog,setCatalog]=useState(()=>readList('loomora-products',seed));
 const [cart,setCart]=useState(()=>readList('loomora-cart').filter(i=>i&&typeof i.id==='string'&&Number.isFinite(i.price)&&Number.isFinite(i.quantity)&&i.quantity>0));
 const [orders,setOrders]=useState(()=>readList('loomora-orders'));
 useEffect(()=>persist('loomora-products',catalog),[catalog]);
 useEffect(()=>persist('loomora-cart',cart),[cart]);
 useEffect(()=>persist('loomora-orders',orders),[orders]);
 const addToCart=(product,quantity=1)=>setCart(old=>{
  const requested=Math.max(1,Math.floor(Number(quantity)||1));
  const current=old.find(i=>i.id===product.id)?.quantity||0;
  const maximum=Number.isFinite(product.stock)?product.stock:requested+current;
  const next=Math.min(maximum,current+requested);
  if(next<=current)return old;
  return current?old.map(i=>i.id===product.id?{...i,quantity:next}:i):[...old,{...product,quantity:next}];
 });
 const updateQty=(id,quantity)=>setCart(old=>{
  const item=old.find(i=>i.id===id);
  if(!item)return old;
  const next=Math.floor(Number(quantity));
  const bounded=Math.min(next,Number.isFinite(item.stock)?item.stock:next);
  if(bounded<1)return old.filter(i=>i.id!==id);
  return old.map(i=>i.id===id?{...i,quantity:bounded}:i);
 });
 const removeFromCart=id=>setCart(old=>old.filter(i=>i.id!==id));
 const subtotal=cart.reduce((sum,item)=>sum+item.price*item.quantity,0);
 const value=useMemo(()=>({catalog,setCatalog,cart,setCart,orders,setOrders,addToCart,updateQty,removeFromCart,subtotal}),[catalog,cart,orders,subtotal]);
 return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
