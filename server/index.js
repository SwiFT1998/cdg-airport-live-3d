import express from "express";
import path from "node:path";
import {fileURLToPath} from "node:url";
const app=express(),PORT=Number(process.env.PORT||3001),LAT=49.0097,LON=2.5479;
const root=path.dirname(fileURLToPath(import.meta.url));
const radius=Number(process.env.AIRCRAFT_RADIUS_NM||18),poll=Number(process.env.POLL_INTERVAL_MS||8000);
let cache={at:0,data:null,error:null},pending=null;
async function getData(){
 if(cache.data&&Date.now()-cache.at<poll)return cache;
 if(pending)return pending;
 pending=(async()=>{try{
  const r=await fetch(`https://api.adsb.lol/v2/lat/${LAT}/lon/${LON}/dist/${radius}`,{headers:{"User-Agent":"CDG-Airport-Live-3D/0.1"},signal:AbortSignal.timeout(7000)});
  if(!r.ok)throw Error(`ADSB.lol HTTP ${r.status}`);
  cache={at:Date.now(),data:await r.json(),error:null};
 }catch(e){cache.error=e.message;}finally{pending=null;}return cache;})();
 return pending;
}
app.get("/api/aircraft",async(_req,res)=>{
 const c=await getData();
 if(!c.data)return res.status(503).json({status:"unavailable",message:c.error||"ADS-B indisponível",aircraft:[],fetchedAt:c.at});
 const aircraft=(c.data.ac||[]).filter(a=>Number.isFinite(a.lat)&&Number.isFinite(a.lon)).map(a=>({
  hex:a.hex,callsign:(a.flight||"").trim()||a.hex,lat:a.lat,lon:a.lon,altitude:a.alt_baro,
  speed:a.gs,track:a.track,verticalRate:a.baro_rate,squawk:a.squawk,type:a.t,registration:a.r,
  operator:a.ownOp,origin:a.from,destination:a.to,seen:a.seen,onGround:a.alt_baro==="ground"
 }));
 res.json({status:"ok",source:"ADSB.lol",fetchedAt:c.at,total:aircraft.length,aircraft});
});
app.get("/api/health",(_req,res)=>res.json({ok:true}));
app.use(express.static(path.resolve(root,"../dist")));
app.get(/.*/,(_req,res)=>res.sendFile(path.resolve(root,"../dist/index.html")));
app.listen(PORT,"0.0.0.0",()=>console.log(`CDG Airport Live 3D em http://localhost:${PORT}`));
