import express from "express";
import path from "node:path";
import {fileURLToPath} from "node:url";

const app=express(),PORT=Number(process.env.PORT||3001),LAT=49.0097,LON=2.5479;
const root=path.dirname(fileURLToPath(import.meta.url));
const radius=Number(process.env.AIRCRAFT_RADIUS_NM||18),poll=Number(process.env.POLL_INTERVAL_MS||8000);
const OPENSKY_PROXY=process.env.OPENSKY_PROXY_URL||"https://overhead-proxy.brunomferrao98.workers.dev/";
const BOX={lamin:48.80,lomin:2.20,lamax:49.30,lomax:2.90};
let cache={at:0,data:null,error:null,source:null},pending=null;

function normalizeOpenSky(payload){
 const states=Array.isArray(payload)?payload:(payload?.states||payload?.data?.states||payload?.aircraft||payload?.data?.aircraft||payload?.ac||payload?.data?.ac);
 const valid=v=>v!==null&&v!==undefined&&v!==""&&Number.isFinite(Number(v));
 if(!Array.isArray(states))throw Error(payload?.message||payload?.error||payload?.data?.message||"Resposta do proxy sem uma lista de estados OpenSky/ADS-B reconhecida");
 return states.filter(s=>Array.isArray(s)&&s[5]!==null&&s[5]!==undefined&&s[6]!==null&&s[6]!==undefined&&valid(s[5])&&valid(s[6])).map(s=>({
  hex:String(s[0]||"").toLowerCase(),callsign:String(s[1]||"").trim()||String(s[0]||"").toUpperCase(),
  lat:Number(s[6]),lon:Number(s[5]),
  altitude:s[8]===true?"ground":(valid(s[7])?Number(s[7])*3.28084:null),
  speed:valid(s[9])?Number(s[9])*1.94384:null,
  track:valid(s[10])?Number(s[10]):null,
  verticalRate:valid(s[11])?Number(s[11])*196.85:null,
  squawk:s[14]||null,type:null,registration:null,operator:s[2]||null,
  origin:null,destination:null,seen:s[4]??null,onGround:Boolean(s[8])
 })).filter(a=>a.hex);
}
function normalizeAdsb(payload){
 const rows=payload?.ac||payload?.aircraft||payload?.data?.ac||payload?.data?.aircraft;
 if(!Array.isArray(rows))throw Error("Resposta ADS-B sem lista de aeronaves");
 return rows.filter(a=>Number.isFinite(Number(a.lat))&&Number.isFinite(Number(a.lon))).map(a=>({
  hex:a.hex,callsign:(a.flight||a.callsign||"").trim()||a.hex,lat:Number(a.lat),lon:Number(a.lon),
  altitude:a.alt_baro==="ground"?"ground":a.alt_baro,speed:a.gs,track:a.track,
  verticalRate:a.baro_rate,squawk:a.squawk,type:a.t||a.type,registration:a.r||a.registration,
  operator:a.ownOp||a.operator,origin:a.from||a.origin,destination:a.to||a.destination,
  seen:a.seen,onGround:a.alt_baro==="ground"||a.onGround===true
 }));
}
async function requestJson(url,label){
 const r=await fetch(url,{headers:{"User-Agent":"CDG-Airport-Live-3D/0.2","Accept":"application/json"},signal:AbortSignal.timeout(9000)});
 if(!r.ok)throw Error(label+" HTTP "+r.status);
 const payload=await r.json();
 if(payload?.error===true)throw Error(payload.message||label+" devolveu erro");
 return payload;
}
async function getData(){
 if(cache.data&&Date.now()-cache.at<poll)return cache;
 if(pending)return pending;
 pending=(async()=>{
  try{
   const url=new URL(OPENSKY_PROXY);
   for(const [k,v] of Object.entries(BOX))url.searchParams.set(k,String(v));
   const payload=await requestJson(url,"Cloudflare/OpenSky");
   let aircraft;try{aircraft=normalizeOpenSky(payload)}catch{aircraft=normalizeAdsb(payload)}
   if(aircraft.length===0)throw Error("OpenSky/Cloudflare respondeu sem posições válidas para a área do CDG");
   cache={at:Date.now(),data:aircraft,error:null,source:"OpenSky via Cloudflare"};
  }catch(primaryError){
   try{
    const r=await requestJson(`https://api.adsb.lol/v2/lat/${LAT}/lon/${LON}/dist/${radius}`,"ADSB.lol");
    const aircraft=normalizeAdsb(r);if(!aircraft.length)throw Error("ADSB.lol não devolveu posições válidas na área");cache={at:Date.now(),data:aircraft,error:null,source:"ADSB.lol (fallback)"};
    console.warn("OpenSky indisponível; a usar fallback ADSB.lol:",primaryError.message);
   }catch(fallbackError){
    cache.error="OpenSky: "+primaryError.message+"; ADSB.lol: "+fallbackError.message;
    console.error("Falha nas fontes de radar:",cache.error);
   }
  }finally{pending=null;}
  return cache;
 })();
 return pending;
}
app.get("/api/aircraft",async(_req,res)=>{
 const c=await getData();
 if(!c.data)return res.status(503).json({status:"unavailable",message:c.error||"Fontes ADS-B indisponíveis",aircraft:[],fetchedAt:c.at});
 res.json({status:"ok",source:c.source,fetchedAt:c.at,total:c.data.length,aircraft:c.data});
});
app.get("/api/health",(_req,res)=>res.json({ok:true}));
app.use(express.static(path.resolve(root,"../dist")));
app.get(/.*/,(_req,res)=>res.sendFile(path.resolve(root,"../dist/index.html")));
app.listen(PORT,"0.0.0.0",()=>console.log(`CDG Airport Live 3D em http://localhost:${PORT}`));
