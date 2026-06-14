import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Legend, ReferenceLine, Cell,
} from "recharts";
import {
  Youtube, Music2, Instagram, Facebook, Globe, TrendingUp, TrendingDown,
  Clock, Eye, Plus, Play, Sparkles, RefreshCw, CheckCircle2, X, Upload,
  Heart, Timer, ChevronDown, ChevronUp, ArrowLeft, Scissors, Download,
  Film, BarChart2, Shield, Target, Zap, AlertCircle,
  ArrowRight, Check, Copy, Layers, Link, Search,
  Star, ExternalLink, AlertTriangle, Info,
} from "lucide-react";

/* ── TOKENS ── */
const C = {
  bg:"#09080A", panel:"#131115", panel2:"#1C1A1F", ink:"#EDE8F0",
  sub:"#847A8E", line:"#252029", amber:"#E8860A", gold:"#F5A623",
  ember:"#FF5A1F", green:"#3D9B6E", red:"#D94F2A", blue:"#4A8FD4",
  purple:"#9060C8", teal:"#26C8C4", pink:"#E040A0",
};
const serif = "'Georgia',serif";
const sans  = "'Inter',system-ui,sans-serif";
const mono  = "'SFMono-Regular',ui-monospace,monospace";

const PLAT = {
  YouTube:  {color:"#FF4A3D",icon:Youtube,   embedType:"youtube"},
  TikTok:   {color:"#26C8C4",icon:Music2,    embedType:"tiktok"},
  Instagram:{color:"#E040A0",icon:Instagram, embedType:"instagram"},
  Facebook: {color:"#4D9DE8",icon:Facebook,  embedType:"facebook"},
  Website:  {color:"#F5A623",icon:Globe,     embedType:"link"},
};
const TYPE_COLORS = {
  Teaching:C.blue, Education:C.amber, Testimony:C.green,
  Service:C.purple, Clip:C.teal, Resource:C.sub, Event:C.gold, Worship:C.pink,
};
const GT_CTX = `Church of Glad Tidings (GT) — Live Oak/Yuba City CA. Pastors Dave & Cheryl Bryan. Motto: "Get Free, Stay Free, Help Others Get Free." Known worldwide for the Isaiah 61 Conference on Spiritual Warfare & Deliverance — FREE, twice yearly, tens of thousands equipped globally. Origin: 1997 confrontation with Anton LaVey. Bold, direct, practical content. Current campaign: IS61 Conference Oct 26–30 2026, targeting 1,000 in-person + 100,000 online views.`;

/* ── HELPERS ── */
const fmt    = n => n>=1e6?(n/1e6).toFixed(1)+"M":n>=1000?(n/1000).toFixed(n>=10000?0:1)+"k":""+n;
const ms     = s => `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
const eng    = d => d.views?((d.likes+d.comments+d.shares)/d.views)*100:0;
const retPct = d => d.dur&&d.wt&&d.views?Math.min(100,((d.wt*60)/(d.views*d.dur))*100):0;
const DAYS   = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const daysTo = () => Math.max(0,Math.round((new Date("2026-10-26")-new Date())/86400000));

function getYouTubeId(url="") {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([^&\n?#]{11})/);
  return m?m[1]:null;
}
function calcScore(d) {
  const v = Math.min(100,(d.views/10000)*100);
  const r = retPct(d);
  const e = Math.min(100,eng(d)*20);
  const s = Math.min(100,d.views>0?(d.shares/d.views)*1000:0);
  return Math.round(v*.25+r*.35+e*.25+s*.15);
}
function detectDropOffs(ret) {
  if(!ret?.length) return [];
  const drops=[];
  for(let i=1;i<ret.length;i++){
    const drop=ret[i-1].audience-ret[i].audience;
    if(drop>=10) drops.push({pct:ret[i].pct,drop,note:`−${drop}% viewer loss`});
  }
  return drops;
}
function parseISO(dur="PT0S"){
  const m=dur.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  return ((+m[1]||0)*3600)+((+m[2]||0)*60)+(+m[3]||0);
}

/* ── SEED DATA (with video metadata) ── */
const mkRet=(s,m,e)=>Array.from({length:11},(_,i)=>{const p=i/10,v=p<.5?s+(m-s)*(p/.5):m+(e-m)*((p-.5)/.5);return{pct:i*10,audience:Math.round(v)};});
const SEED=[
  {id:"live1",platform:"YouTube",type:"Service",title:"Why Intercession: Agreement With Heaven | Ken Winton | LIVE",url:"https://www.youtube.com/live/Pt2dShBroAk",date:"2026-06-14",views:0,wt:0,dur:0,likes:0,comments:0,shares:0,day:6,hour:10,ret:[],isLive:true},
  {id:"s1",platform:"YouTube",  type:"Teaching",  title:"IS61 Spring 2026 — Night 1: Beautiful Theories & Ugly Facts",     url:"",date:"2026-04-07",views:5820, wt:2340,dur:3600,likes:412,comments:118,shares:180,day:0,hour:19,ret:mkRet(100,62,38)},
  {id:"s2",platform:"YouTube",  type:"Teaching",  title:"IS61 Spring 2026 — Tearing Down Strongholds Pt. 1",              url:"",date:"2026-04-09",views:4210, wt:1840,dur:3240,likes:301,comments:87, shares:130,day:2,hour:9, ret:mkRet(100,54,29)},
  {id:"s3",platform:"YouTube",  type:"Teaching",  title:"Pastor Dave Bryan — What Is Spiritual Warfare? (Full Teaching)",   url:"",date:"2026-05-15",views:7640, wt:2980,dur:2700,likes:598,comments:141,shares:310,day:4,hour:11,ret:mkRet(100,71,45)},
  {id:"s4",platform:"YouTube",  type:"Service",   title:"Sunday Service — Walking in Deliverance",                         url:"",date:"2026-06-01",views:3180, wt:1020,dur:2700,likes:197,comments:54, shares:72, day:0,hour:10,ret:mkRet(100,49,24)},
  {id:"s5",platform:"TikTok",   type:"Education", title:"60s — What No One Tells You About Spiritual Warfare",             url:"",date:"2026-05-20",views:28400,wt:710, dur:58,  likes:4120,comments:380,shares:1240,day:2,hour:18,ret:mkRet(100,74,61)},
  {id:"s6",platform:"TikTok",   type:"Testimony", title:"Testimony — Set Free After 12 Years of Bondage",                 url:"",date:"2026-05-28",views:19200,wt:480, dur:42,  likes:2980,comments:290,shares:880,day:3,hour:17,ret:mkRet(100,68,52)},
  {id:"s7",platform:"TikTok",   type:"Education", title:"Is Deliverance Still for Today? (60s Answer)",                   url:"",date:"2026-06-05",views:12800,wt:320, dur:39,  likes:1740,comments:210,shares:540,day:5,hour:12,ret:mkRet(100,58,44)},
  {id:"s8",platform:"TikTok",   type:"Education", title:"The Armor of God — Are You Actually Wearing It?",                url:"",date:"2026-06-10",views:7400, wt:186, dur:31,  likes:890, comments:94, shares:210,day:2,hour:19,ret:mkRet(100,44,28)},
  {id:"s9",platform:"Instagram",type:"Testimony", title:"Reel — 3 Signs of a Hindering Spirit",                          url:"",date:"2026-05-25",views:14800,wt:370, dur:48,  likes:2340,comments:198,shares:620,day:0,hour:20,ret:mkRet(100,66,47)},
  {id:"s10",platform:"Instagram",type:"Education",title:"Carousel — Isaiah 61 Promise Series",                            url:"",date:"2026-06-06",views:5200, wt:0,   dur:0,   likes:840, comments:62, shares:180,day:5,hour:9, ret:[]},
  {id:"s11",platform:"Facebook", type:"Service",  title:"Facebook Live — Sunday Service June 1",                          url:"",date:"2026-06-01",views:8900, wt:2640,dur:3300,likes:920, comments:310,shares:380,day:0,hour:10,ret:mkRet(100,47,22)},
  {id:"s12",platform:"Facebook", type:"Teaching", title:"IS61 Spring 2026 Replay — Night 3",                             url:"",date:"2026-04-10",views:3200, wt:960, dur:3480,likes:410, comments:88, shares:210,day:4,hour:14,ret:mkRet(100,51,28)},
  {id:"s13",platform:"Website",  type:"Resource", title:"Deliverance Resources & Appointments",                           url:"",date:"2026-06-02",views:4100, wt:820, dur:540, likes:0,   comments:0,  shares:124,day:1,hour:0, ret:mkRet(100,69,41)},
  {id:"s14",platform:"Website",  type:"Event",    title:"Isaiah 61 Conference Registration — Fall 2026",                 url:"",date:"2026-06-01",views:2840, wt:420, dur:95,  likes:0,   comments:0,  shares:0,  day:0,hour:11,ret:[]},
];

/* ── PIPELINE ── */
const STAGES=["Idea","Scripting","Production","Review","Published"];
const PRIO_COL={critical:C.red,high:C.amber,medium:C.gold,low:C.sub};
const INIT_PIPE=[
  {id:"p1",title:"Origin Story — 60s TikTok (1997 confrontation)",platform:"TikTok",  type:"Video",  stage:"Scripting",  priority:"critical",due:"Sept 20",notes:"Highest-priority asset. Entire campaign built around this going viral.",what:"The 60-second telling of the 1997 Anton LaVey confrontation — the single highest-probability viral asset of the whole campaign. Currently only scripted, not filmed.",fix:"Finish the script this week (60s = ~150 words). Read it aloud, time it, cut to exactly 60s. Then film Pastor Dave delivering it raw to camera — no graphics needed. Move to Production by Sept 16."},
  {id:"p2",title:"Origin Story — Full 5-min YouTube",            platform:"YouTube", type:"Video",  stage:"Idea",       priority:"high",    due:"Sept 28"},
  {id:"p3",title:"Session Hook: 'Under the Influence'",          platform:"TikTok",  type:"Clip",   stage:"Idea",       priority:"high",    due:"Oct 1"},
  {id:"p4",title:"Session Hook: 'Tearing Down Strongholds'",     platform:"TikTok",  type:"Clip",   stage:"Idea",       priority:"high",    due:"Oct 5"},
  {id:"p5",title:"Session Hook: 'Strongholds of Anxiety'",       platform:"Instagram",type:"Reel",  stage:"Idea",       priority:"high",    due:"Oct 8"},
  {id:"p6",title:"'Get Free' Testimony #1",                      platform:"TikTok",  type:"Testimony",stage:"Production",priority:"high",   due:"Sept 25"},
  {id:"p7",title:"Conference Announcement Video — Pastor Dave",   platform:"YouTube", type:"Video",  stage:"Scripting",  priority:"critical",due:"Sept 27",what:"The official 'Isaiah 61 Conference is happening' announcement from Pastor Dave. This is the post that opens registration and goes out across every platform on announcement day. Currently scripted only.",fix:"Lock the script: dates, what to expect, who it's for, the free + open message, and a clear call to register. Film against a clean backdrop. Needs to be done and edited before the Sept 14 announcement push — not Sept 27. Pull the due date forward."},
  {id:"p8",title:"IS61 Conference Graphics Pack",                 platform:"All",     type:"Design", stage:"Production", priority:"critical",due:"Sept 14",what:"The full visual system every post will use for 20 weeks — colors, fonts, templates for announcements, session cards, countdowns, and speaker graphics. In production but not finished, and everything downstream is blocked until it's locked.",fix:"Finalize one master template set this week. Define the IS61 color palette, two fonts, and reusable templates for: announcement, session title card, countdown, speaker card, and verse graphic. Once locked, every other asset moves fast."},
  {id:"p9",title:"YouTube + Facebook stream setup (StreamYard)",  platform:"YouTube", type:"Tech",   stage:"Idea",       priority:"critical",due:"Oct 15",what:"The technical backbone for conference week — simultaneous streaming to YouTube and Facebook. Without this, the 100k online goal is impossible. Still in the Idea stage with nothing set up.",fix:"Create the StreamYard account now. Connect both the YouTube channel and Facebook page. Run one full test stream to both at once and confirm video/audio quality. Do a second dress-rehearsal test by Oct 20. Move to Production this week."},
  {id:"p10",title:"Email sequence — 3-email pre-conference",      platform:"Website", type:"Copy",   stage:"Scripting",  priority:"high",    due:"Sept 28"},
];

const ROADMAP_WEEKS=[
  {w:1,dates:"June 14–20",phase:"prep",label:"Creative Prep",focus:"Build all assets. No posting yet.",quotas:{TikTok:0,Instagram:2,YouTube:0,Facebook:1},milestone:"Script origin story · Lock design system · Setup StreamYard · Brief team",views:1500},
  {w:2,dates:"June 21–27",phase:"build",label:"Establish Rhythm",focus:"Spiritual warfare education. No IS61 mention.",quotas:{TikTok:3,Instagram:4,YouTube:1,Facebook:3},milestone:"3 TikToks · 1 YouTube teaching · Repurpose to Instagram · Share to Facebook",views:18000},
  {w:3,dates:"June 28–July 4",phase:"build",label:"Warfare Content Push",focus:"Test hooks. First testimony.",quotas:{TikTok:5,Instagram:5,YouTube:1,Facebook:3},milestone:"5 TikToks — vary hooks · First Get Free testimony live",views:38000},
  {w:4,dates:"July 5–11",phase:"build",label:"Testimony Push",focus:"Testimonies outperform everything this week.",quotas:{TikTok:5,Instagram:5,YouTube:2,Facebook:4},milestone:"3 testimony clips · YouTube playlist starts · IG carousel",views:62000},
  {w:5,dates:"July 12–18",phase:"build",label:"Scale What Works",focus:"Double down on top-performing format.",quotas:{TikTok:7,Instagram:6,YouTube:2,Facebook:4},milestone:"Analytics review · 7 TikToks in best format · Session title teasers begin",views:90000},
  {w:6,dates:"July 19–25",phase:"build",label:"Community Build",focus:"Convert viewers to followers.",quotas:{TikTok:7,Instagram:7,YouTube:2,Facebook:5},milestone:"Share to 5+ Facebook groups · YouTube end-screen CTAs · Instagram 'Save this' post",views:118000},
  {w:7,dates:"July 26–Aug 1",phase:"build",label:"YouTube Deep Dive",focus:"Long-form SEO content.",quotas:{TikTok:7,Instagram:6,YouTube:3,Facebook:3},milestone:"3 YouTube uploads with optimized titles · Timestamps in every desc",views:148000},
  {w:8,dates:"Aug 2–8",phase:"build",label:"Clip Machine",focus:"All 13 session hooks recorded and posting.",quotas:{TikTok:9,Instagram:7,YouTube:2,Facebook:4},milestone:"Record all 13 session hooks · Post 3/week starting now",views:182000},
  {w:9,dates:"Aug 9–15",phase:"build",label:"Cross-Platform Push",focus:"Every platform in sync.",quotas:{TikTok:9,Instagram:9,YouTube:2,Facebook:5},milestone:"Same-day cross-post to Reels · Weekly Facebook Live · Spring IS61 replay series live",views:220000},
  {w:10,dates:"Aug 16–22",phase:"seed",label:"Pre-Seed Warmup",focus:"Isaiah 61 scripture in feeds.",quotas:{TikTok:10,Instagram:8,YouTube:2,Facebook:5},milestone:"IS61 verse series begins · 'Something coming Oct 26' in every bio",views:265000},
  {w:11,dates:"Aug 23–29",phase:"seed",label:"Seed Phase",focus:"Isaiah 61 verse series peak.",quotas:{TikTok:10,Instagram:8,YouTube:2,Facebook:5},milestone:"Full verse series · Email #1: 'Something is coming'",views:310000},
  {w:12,dates:"Aug 30–Sept 5",phase:"seed",label:"Curiosity Peak",focus:"Maximum curiosity before announcement.",quotas:{TikTok:12,Instagram:9,YouTube:2,Facebook:6},milestone:"Session title hooks posting · Reach out to 5 cross-promotion partners",views:360000},
  {w:13,dates:"Sept 6–12",phase:"seed",label:"Final Seed",focus:"Anticipation at peak. Announcement drops next week.",quotas:{TikTok:12,Instagram:9,YouTube:2,Facebook:6},milestone:"Every post ends 'Oct 26. Watch this space.' · Facebook Event drafted",views:415000},
  {w:14,dates:"Sept 13–19",phase:"announce",label:"⚡ ANNOUNCEMENT WEEK",focus:"Origin story drops. Full announcement. Registration opens.",quotas:{TikTok:14,Instagram:10,YouTube:3,Facebook:7},milestone:"Sept 14: Origin story TikTok LIVE · Full announcement all platforms · FB Event public · Email blast",views:490000},
  {w:15,dates:"Sept 20–26",phase:"announce",label:"Amplify",focus:"Drive announcement harder. Testimonies daily.",quotas:{TikTok:14,Instagram:10,YouTube:3,Facebook:7},milestone:"Origin story variations · 3 testimony clips · Boost FB event $50-100",views:570000},
  {w:16,dates:"Sept 27–Oct 3",phase:"build",label:"Momentum Build",focus:"Daily countdown starts. Logistics content.",quotas:{TikTok:14,Instagram:10,YouTube:2,Facebook:7},milestone:"Daily countdown posts · Logistics content · Email #2",views:650000},
  {w:17,dates:"Oct 4–10",phase:"build",label:"Final Push Start",focus:"2 weeks out. Urgency builds.",quotas:{TikTok:14,Instagram:10,YouTube:2,Facebook:8},milestone:"'Bring someone' campaign · Remaining session hooks post",views:720000},
  {w:18,dates:"Oct 11–17",phase:"final",label:"10-Day Countdown",focus:"Daily posts. One message.",quotas:{TikTok:14,Instagram:12,YouTube:2,Facebook:8},milestone:"10-day countdown · Email #3 with livestream link",views:790000},
  {w:19,dates:"Oct 18–24",phase:"final",label:"Final Push",focus:"Maximum saturation.",quotas:{TikTok:14,Instagram:12,YouTube:2,Facebook:9},milestone:"Share to 10+ Facebook groups · All post copy written and scheduled",views:850000},
  {w:20,dates:"Oct 25",phase:"conf",label:"Day Before",focus:"All systems go.",quotas:{TikTok:3,Instagram:3,YouTube:0,Facebook:2},milestone:"'Tomorrow it begins' post · Stream test live · Team briefed",views:860000},
  {w:21,dates:"Oct 26–30",phase:"conf",label:"⚔️ CONFERENCE WEEK",focus:"Maximum output. 5 clips/day minimum.",quotas:{TikTok:25,Instagram:15,YouTube:10,Facebook:10},milestone:"Stream all sessions YT+FB · 3–5 TikToks/day · Same-night recaps · 100k TARGET",views:1000000},
  {w:22,dates:"Nov 1–7",phase:"post",label:"Replay Push",focus:"Every replay pushed hard.",quotas:{TikTok:10,Instagram:8,YouTube:5,Facebook:6},milestone:"'Missed it?' series daily · Individual session uploads · Testimonies collection",views:1050000},
];
const PHASE_COL={prep:C.blue,build:C.amber,seed:C.purple,announce:C.red,final:C.ember,conf:C.gold,post:C.green};

/* ── SHARED UI ── */
const btn=(p,x={})=>({display:"inline-flex",alignItems:"center",gap:6,padding:"8px 14px",borderRadius:9,fontSize:13,fontWeight:600,cursor:"pointer",border:`1px solid ${p?C.amber:C.line}`,background:p?C.amber:C.panel,color:p?"#09080A":C.ink,...x});
const inp={width:"100%",padding:"8px 10px",borderRadius:8,border:`1px solid ${C.line}`,fontSize:13,fontFamily:sans,background:"#09080A",color:C.ink,boxSizing:"border-box"};
const scoreColor=s=>s>=75?C.green:s>=55?C.gold:s>=35?C.amber:C.red;

function Panel({children,style}){return <div style={{background:C.panel,border:`1px solid ${C.line}`,borderRadius:13,...style}}>{children}</div>;}
function Sect({children,style}){return <h2 style={{fontFamily:serif,fontSize:18,fontWeight:700,margin:"0 0 14px",...style}}>{children}</h2>;}
function Tag({children,color=C.sub}){return <span style={{fontSize:9,fontWeight:700,padding:"2px 8px",borderRadius:20,textTransform:"uppercase",letterSpacing:.5,background:`${color}22`,color,display:"inline-block"}}>{children}</span>;}
function ScoreBadge({score,size=36}){const c=scoreColor(score);return <div style={{width:size,height:size,borderRadius:"50%",border:`2px solid ${c}`,background:`${c}18`,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:mono,fontSize:size*.38,fontWeight:700,color:c,flexShrink:0}}>{score}</div>;}
function CopyBtn({text,id,copied,onCopy}){const a=copied===id;return <button onClick={()=>onCopy(text,id)} style={{flexShrink:0,display:"inline-flex",alignItems:"center",gap:4,padding:"4px 9px",borderRadius:6,border:`1px solid ${a?C.green:C.line}`,background:a?"#0D1E10":C.panel,color:a?C.green:C.sub,fontSize:10,fontFamily:mono,cursor:"pointer",whiteSpace:"nowrap"}}>{a?<Check size={9}/>:<Copy size={9}/>}{a?"Copied":"Copy"}</button>;}

/* ════════════════════════════════════════════
   YOUTUBE IMPORT FUNCTION (real API call)
════════════════════════════════════════════ */
async function importFromYouTube(apiKey, channelInput) {
  // Accept channel ID or handle (e.g. @churchofgladtidings)
  let channelId = channelInput.trim();

  // helper: fetch with clear network-vs-API error reporting
  async function ytFetch(url){
    let res;
    try{ res = await fetch(url); }
    catch(netErr){ throw new Error("Network blocked the request. This usually means the browser/sandbox blocked the call, or you're offline. Try opening the dashboard in a normal browser tab, or check the test URL."); }
    let d;
    try{ d = await res.json(); }
    catch(_){ throw new Error(`YouTube returned a non-JSON response (status ${res.status}). The API may not be enabled yet — wait 2-3 minutes and retry.`); }
    if(d.error) throw new Error(d.error.message + (d.error.errors?.[0]?.reason?` [${d.error.errors[0].reason}]`:""));
    return d;
  }

  // If it's a handle (@xxx) or URL, resolve to channelId first
  if(channelId.startsWith("@") || channelId.includes("youtube.com")) {
    const handle = channelId.replace(/.*@/,"@").replace(/[/?].*/,"");
    const d = await ytFetch(`https://www.googleapis.com/youtube/v3/channels?part=contentDetails,statistics,snippet&forHandle=${encodeURIComponent(handle)}&key=${apiKey}`);
    channelId = d.items?.[0]?.id;
    if(!channelId) throw new Error("Channel not found for that handle. Try the channel ID (starts with UC).");
  }

  // Get uploads playlist ID
  const chData = await ytFetch(`https://www.googleapis.com/youtube/v3/channels?part=contentDetails,statistics,snippet&id=${channelId}&key=${apiKey}`);
  if(!chData.items?.length) throw new Error("No channel found with that ID.");
  const uploadsId = chData.items[0].contentDetails.relatedPlaylists.uploads;
  const channelName = chData.items[0].snippet.title;

  // Get up to 50 most recent videos
  const plData = await ytFetch(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${uploadsId}&maxResults=50&key=${apiKey}`);

  const videoIds = plData.items.map(i=>i.snippet.resourceId.videoId).join(",");

  // Get video details + stats
  const vidData = await ytFetch(`https://www.googleapis.com/youtube/v3/videos?part=statistics,contentDetails,snippet&id=${videoIds}&key=${apiKey}`);

  const imported = vidData.items.map(v => ({
    id: "yt_"+v.id,
    platform:"YouTube",
    type:"Unclassified",
    title: v.snippet.title,
    url: `https://www.youtube.com/watch?v=${v.id}`,
    thumbnail: v.snippet.thumbnails?.high?.url || v.snippet.thumbnails?.medium?.url || "",
    date: v.snippet.publishedAt?.split("T")[0] || "",
    dur: parseISO(v.contentDetails.duration),
    views: parseInt(v.statistics.viewCount||0),
    likes: parseInt(v.statistics.likeCount||0),
    comments: parseInt(v.statistics.commentCount||0),
    shares: 0,
    wt: 0,
    day: new Date(v.snippet.publishedAt||"").getDay(),
    hour: 12,
    ret: [],
    aiAnalysis: null,
    imported: true,
  }));
  return { videos: imported, channelName };
}

/* ════════════════════════════════════════════
   ROBUST JSON PARSE — repairs and completes broken/partial LLM JSON
════════════════════════════════════════════ */
function safeParseJSON(raw){
  let t=(raw||"").replace(/```json|```/gi,"").trim();
  const s=t.indexOf("{");
  if(s>=0) t=t.slice(s);
  const lastBrace=t.lastIndexOf("}");
  if(lastBrace>=0){ try{ return JSON.parse(t.slice(0,lastBrace+1)); }catch(_){} }
  let r=t
    .replace(/,\s*([}\]])/g,"$1")
    .replace(/}\s*\n*\s*{/g,"},{")
    .replace(/]\s*\n*\s*\[/g,"],[")
    .replace(/("(?:[^"\\]|\\.)*"|\d|true|false|null|\]|\})\s*\n\s*(")/g,'$1,\n$2')
    .replace(/("(?:[^"\\]|\\.)*"|\d|true|false|null|\]|\})\s*\n\s*([{\[])/g,'$1,\n$2');
  const rb=r.lastIndexOf("}");
  if(rb>=0){ try{ return JSON.parse(r.slice(0,rb+1)); }catch(_){} }
  function autoComplete(str){
    let depth=[],inStr=false,esc=false,out="";
    for(let i=0;i<str.length;i++){
      const c=str[i];
      if(esc){esc=false;out+=c;continue;}
      if(c==="\\"){esc=true;out+=c;continue;}
      if(c==='"'){inStr=!inStr;out+=c;continue;}
      out+=c;
      if(inStr)continue;
      if(c==="{"||c==="[")depth.push(c);
      else if(c==="}"||c==="]")depth.pop();
    }
    if(inStr)out+='"';
    out=out.replace(/\s*$/,"").replace(/,\s*$/,"");
    if(/:\s*$/.test(out))out=out.replace(/:\s*$/,":null");
    out=out.replace(/,\s*"[^"]*$/,"").replace(/\{\s*"[^"]*$/,"{").replace(/,\s*$/,"");
    for(let i=depth.length-1;i>=0;i--)out+= depth[i]==="{"?"}":"]";
    return out.replace(/,\s*([}\]])/g,"$1");
  }
  try{ return JSON.parse(autoComplete(r)); }catch(_){}
  for(let i=r.length;i>0;i--){
    const ch=r[i-1];
    if(ch==="}"||ch==="]"||ch==='"'){
      try{ return JSON.parse(autoComplete(r.slice(0,i))); }catch(_){}
    }
  }
  throw new Error("Response had malformed JSON. Tap Analyze to retry.");
}

/* ════════════════════════════════════════════
   APP
════════════════════════════════════════════ */
export default function App(){
  const [page,setPage]         = useState("dashboard");
  const [data,setData]         = useState(SEED);
  const [pipeline,setPipe]     = useState(INIT_PIPE);
  const [planData,setPlan]     = useState(null);
  const [genErr,setGenErr]     = useState(null);
  const [active,setActive]     = useState(Object.keys(PLAT));
  const [sel,setSel]           = useState(SEED[0]);
  const [showAdd,setShowAdd]   = useState(false);
  const [sortKey,setSort]      = useState("views");
  const [copied,setCopied]     = useState("");
  const [showConnect,setConn]  = useState(false);
  const [ytConnected,setYTConn]= useState(false);
  const [importStatus,setImpSt]= useState("");
  const [expandedCrit,setExpCrit] = useState(null);
  const [showConsole,setConsole] = useState(false);
  const [liveStream,setLiveStream] = useState(null);

  const copy=(t,id)=>{navigator.clipboard.writeText(t).then(()=>{setCopied(id);setTimeout(()=>setCopied(""),2000);});};

  const rows   = useMemo(()=>data.filter(d=>active.includes(d.platform)),[data,active]);
  const kpis   = useMemo(()=>{const v=rows.reduce((a,d)=>a+d.views,0),w=rows.reduce((a,d)=>a+d.wt,0),rv=rows.map(retPct).filter(v=>v>0),ev=rows.map(eng).filter(v=>v>0);return{views:v,wt:w,avgRet:rv.length?rv.reduce((a,b)=>a+b)/rv.length:0,avgEng:ev.length?ev.reduce((a,b)=>a+b)/ev.length:0,posts:rows.length};},[rows]);
  const byPlat = useMemo(()=>Object.keys(PLAT).map(p=>{const it=data.filter(d=>d.platform===p);return{platform:p,views:it.reduce((a,d)=>a+d.views,0),wt:it.reduce((a,d)=>a+d.wt,0),posts:it.length};}),[data]);
  const timeline=useMemo(()=>{const m={};rows.forEach(d=>{m[d.date]=m[d.date]||{date:d.date};m[d.date][d.platform]=(m[d.date][d.platform]||0)+d.views;});return Object.values(m).sort((a,b)=>a.date.localeCompare(b.date));},[rows]);
  const heat   = useMemo(()=>{const g=Array.from({length:7},()=>Array(24).fill(0));rows.forEach(d=>{g[d.day][d.hour]+=d.views;});return{g,max:Math.max(1,...g.flat())};},[rows]);
  const sorted = useMemo(()=>[...rows].sort((a,b)=>sortKey==="ret"?retPct(b)-retPct(a):sortKey==="eng"?eng(b)-eng(a):(b[sortKey]||0)-(a[sortKey]||0)),[rows,sortKey]);
  const byType = useMemo(()=>{const m={};data.forEach(d=>{if(!m[d.type])m[d.type]={type:d.type,views:0,posts:0,totalEng:0};m[d.type].views+=d.views;m[d.type].posts++;m[d.type].totalEng+=eng(d);});return Object.values(m).map(t=>({...t,avgViews:Math.round(t.views/t.posts),avgEng:+(t.totalEng/t.posts).toFixed(2)})).sort((a,b)=>b.avgViews-a.avgViews);},[data]);
  const bestTimes=useMemo(()=>{const s=[];for(let d=0;d<7;d++)for(let h=0;h<24;h++)if(heat.g[d][h]>0)s.push({day:DAYS[d],hour:h,views:heat.g[d][h]});return s.sort((a,b)=>b.views-a.views).slice(0,5);},[heat]);
  const critItems=pipeline.filter(p=>p.priority==="critical"&&p.stage!=="Published");
  const weekViews=data.reduce((a,d)=>d.date>="2026-06-07"?a+d.views:a,0);
  const prevViews=data.reduce((a,d)=>d.date<"2026-06-07"&&d.date>="2026-05-31"?a+d.views:a,0);
  const velocity=prevViews?Math.round(((weekViews-prevViews)/prevViews)*100):0;

  async function generate(){
    setGenErr(null);setPage("generating");
    const summary={context:GT_CTX,totals:{views:kpis.views,watchMinutes:kpis.wt,avgRetPct:+kpis.avgRet.toFixed(1),avgEngPct:+kpis.avgEng.toFixed(2)},byPlatform:byPlat,byContentType:byType,bestPostingTimes:bestTimes,content:data.map(d=>({id:d.id,title:d.title,platform:d.platform,type:d.type,views:d.views,watchMin:d.wt,dur:d.dur,retPct:+retPct(d).toFixed(1),engPct:+eng(d).toFixed(2),score:calcScore(d)}))};
    const prompt=`${GT_CTX}\n\nAnalyze this GT media analytics. Produce a ministry-specific bold growth plan. All content type insights should be specific to spiritual warfare/deliverance content.\n\nDATA:\n${JSON.stringify(summary,null,2)}\n\nRespond with ONLY a single valid JSON object — no markdown, no preamble, no trailing text. Keep all string values concise (one or two sentences max) so the JSON is complete and well-formed. Use this exact shape:\n{"score":<0-100>,"headline":"<direct>","diagnosis":"<3-4 sentences>","platforms":[{"name":"<p>","score":<0-100>,"verdict":"strong|steady|underperforming","pros":["<text>"],"cons":["<text>"],"topAction":"<this week>","actions":["<1>","<2>","<3>"]}],"contentTypeInsights":[{"type":"<type>","verdict":"<text>","recommendation":"<specific>"}],"videos":[{"id":"<id>","title":"<t>","platform":"<p>","score":<0-100>,"issues":[{"title":"<t>","description":"<d>","severity":"high|medium|low","fix":"<f>"}],"strengths":["<s>"],"editRecs":{"trimStart":<s>,"suggestedLength":"<l>","hookFix":"<h>","cta":"<c>"}}],"priorities":[{"title":"<t>","why":"<w>","impact":"high|medium|low","timeframe":"this week|this month|this quarter"}],"contentIdeas":["<idea>","<2>","<3>","<4>","<5>"],"postingPlan":"<2-3 sentences>"}`;
    try{
      const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-6",max_tokens:4000,messages:[{role:"user",content:prompt}]})});
      if(!res.ok)throw new Error(`API returned ${res.status}. Tap Analyze again.`);
      const json=await res.json();
      const text=(json.content||[]).filter(b=>b.type==="text").map(b=>b.text).join("");
      if(!text)throw new Error("Empty response. Tap Analyze again.");
      const parsed=safeParseJSON(text);
      if(typeof parsed.score!=="number"&&!parsed.headline&&!parsed.platforms)throw new Error("Incomplete response. Tap Analyze again.");
      setPlan(parsed);setPage("plan");
    }
    catch(e){setGenErr(e.message||"Could not generate plan. Tap Analyze to retry.");setPage("dashboard");}
  }

  async function handleYTImport(apiKey,channelId){
    setImpSt("Connecting to YouTube…");
    try{
      const {videos,channelName}=await importFromYouTube(apiKey,channelId);
      setData(prev=>{
        const existingIds=new Set(prev.map(d=>d.id));
        const newVids=videos.filter(v=>!existingIds.has(v.id));
        return[...newVids,...prev];
      });
      setYTConn(true);
      setImpSt(`✓ Imported ${videos.length} videos from ${channelName}`);
      setTimeout(()=>{setConn(false);setImpSt("");},2000);
    }catch(e){setImpSt(`Error: ${e.message}`);}
  }

  if(page==="generating") return <GeneratingPage/>;
  if(page==="plan")       return <PlanPage data={planData} byType={byType} onBack={()=>setPage("dashboard")} onEditor={()=>setPage("editor")}/>;
  if(page==="editor")     return <EditorPage plan={planData} onBack={()=>setPage("plan")}/>;
  if(page==="library")    return <LibraryPage data={data} setData={setData} onBack={()=>setPage("dashboard")} onConnect={()=>setConn(true)}/>;
  if(page==="pipeline")   return <PipelinePage items={pipeline} setItems={setPipe} onBack={()=>setPage("dashboard")}/>;
  if(page==="roadmap")    return <RoadmapPage onBack={()=>setPage("dashboard")}/>;
  if(page==="campaigns")  return <CampaignPage onBack={()=>setPage("dashboard")} copied={copied} copy={copy}/>;
  if(page==="live")        return <LiveMonitorPage data={data} onBack={()=>setPage("dashboard")} copied={copied} copy={copy}/>;

  /* ── DASHBOARD ── */
  return(
    <div style={{background:C.bg,color:C.ink,fontFamily:sans,minHeight:"100vh"}}>
      <header style={{borderBottom:`1px solid ${C.line}`,background:C.bg+"EE",backdropFilter:"blur(12px)",position:"sticky",top:0,zIndex:20}}>
        <div style={{maxWidth:1320,margin:"0 auto",padding:"13px 24px",display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:9}}>
          <div>
            <div style={{fontSize:9,letterSpacing:3,textTransform:"uppercase",color:C.gold,fontFamily:mono,fontWeight:600}}>Church of Glad Tidings · Media Command</div>
            <div style={{fontSize:12,color:C.sub,marginTop:1,fontStyle:"italic"}}>"Get Free. Stay Free. Help Others Get Free."</div>
          </div>
          <div style={{display:"flex",gap:7,flexWrap:"wrap",alignItems:"center"}}>
            <NavBtn icon={<span style={{width:7,height:7,borderRadius:"50%",background:C.red,display:"inline-block"}} className="live-dot"/>} label="Live" onClick={()=>setPage("live")} color={C.red}/>
            <NavBtn icon={<Film size={12}/>} label="Library" onClick={()=>setPage("library")} color={C.blue}/>
            <NavBtn icon={<Layers size={12}/>} label="Pipeline" onClick={()=>setPage("pipeline")} color={C.amber} badge={critItems.length}/>
            <NavBtn icon={<Target size={12}/>} label="Roadmap" onClick={()=>setPage("roadmap")} color={C.green}/>
            <NavBtn icon={<Shield size={12}/>} label="IS61" onClick={()=>setPage("campaigns")} color={C.purple}/>
            <button onClick={()=>setConn(true)} style={{...btn(false),borderColor:ytConnected?C.green:C.line,color:ytConnected?C.green:C.sub,gap:5}}>{ytConnected?<Check size={11}/>:<Link size={11}/>}Connect</button>
            <button onClick={()=>setShowAdd(true)} style={btn(false)}><Plus size={12}/></button>
            <button onClick={()=>setConsole(true)} style={{...btn(false),borderColor:C.teal,color:C.teal,gap:5}}><Sparkles size={12}/> Ask</button>
            <button onClick={generate} style={btn(true)}><Sparkles size={12}/> Analyze</button>
          </div>
        </div>
      </header>

      <main style={{maxWidth:1320,margin:"0 auto",padding:"20px 24px"}}>
        {genErr&&<div style={{background:"#2A0A0A",border:`1px solid ${C.red}44`,color:C.red,padding:"9px 14px",borderRadius:9,marginBottom:12,fontSize:13}}>{genErr}</div>}

        {/* IS61 banner */}
        <div onClick={()=>setPage("campaigns")} style={{background:"linear-gradient(135deg,#1A0E02,#100C06)",border:`1px solid ${C.amber}44`,borderRadius:13,padding:"13px 20px",marginBottom:18,cursor:"pointer",display:"flex",alignItems:"center",gap:14,flexWrap:"wrap"}}>
          <Shield size={20} color={C.amber}/>
          <div style={{flex:1}}><div style={{fontSize:9,color:C.amber,textTransform:"uppercase",letterSpacing:2,fontFamily:mono}}>Active Campaign · Spiritual Warfare & Deliverance</div><div style={{fontSize:14,fontWeight:700,marginTop:1}}>Isaiah 61 Conference · Oct 26–30, 2026 · FREE</div></div>
          {[[daysTo(),"days out",C.amber],[`${critItems.length}`,`critical asset${critItems.length!==1?"s":""}`,C.red],["1k","in-person",C.green],["100k","online",C.blue]].map(([v,l,c])=>(<div key={l} style={{textAlign:"center"}}><div style={{fontFamily:mono,fontSize:16,fontWeight:700,color:c}}>{v}</div><div style={{color:C.sub,fontSize:8,textTransform:"uppercase",letterSpacing:1}}>{l}</div></div>))}
          <ArrowRight size={14} color={C.amber}/>
        </div>

        {/* critical alert */}
        {critItems.length&&(
          <div style={{background:"#1A0A08",border:`1px solid ${C.red}44`,borderRadius:11,padding:"13px 16px",marginBottom:18}}>
            <div style={{display:"flex",gap:9,alignItems:"center",marginBottom:11}}>
              <AlertTriangle size={15} color={C.red} style={{flexShrink:0}}/>
              <div style={{fontSize:12,fontWeight:700,color:C.red}}>Critical assets not yet ready — tap any for the fix</div>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {critItems.map(it=>{
                const open=expandedCrit===it.id;
                const Icon=PLAT[it.platform]?.icon||Film;
                return(
                  <div key={it.id} style={{background:C.panel,border:`1px solid ${open?C.red+"66":C.line}`,borderRadius:9,overflow:"hidden"}}>
                    <button onClick={()=>setExpCrit(open?null:it.id)} style={{width:"100%",display:"flex",alignItems:"center",gap:9,padding:"10px 12px",background:"none",border:"none",cursor:"pointer",color:C.ink,textAlign:"left"}}>
                      <Icon size={14} color={PLAT[it.platform]?.color||C.sub} style={{flexShrink:0}}/>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontSize:12,fontWeight:600,lineHeight:1.35}}>{it.title}</div>
                        <div style={{fontSize:10,color:C.sub,marginTop:2,display:"flex",gap:8,flexWrap:"wrap"}}><span>Stage: {it.stage}</span><span>·</span><span>Due {it.due}</span></div>
                      </div>
                      {open?<ChevronUp size={14} color={C.sub}/>:<ChevronDown size={14} color={C.sub}/>}
                    </button>
                    {open&&(
                      <div style={{padding:"2px 12px 13px 35px",borderTop:`1px solid ${C.line}`}}>
                        {it.what&&<div style={{marginTop:10}}><div style={{fontSize:9,textTransform:"uppercase",letterSpacing:1,color:C.sub,marginBottom:3}}>What it is</div><p style={{margin:0,fontSize:12,color:C.ink,lineHeight:1.6}}>{it.what}</p></div>}
                        {it.fix&&<div style={{marginTop:11,background:"#2A1D0A",border:`1px solid ${C.amber}30`,borderRadius:8,padding:"9px 11px"}}><div style={{fontSize:9,textTransform:"uppercase",letterSpacing:1,color:C.amber,marginBottom:3}}>The fix</div><p style={{margin:0,fontSize:12,color:C.amber,lineHeight:1.6}}>{it.fix}</p></div>}
                        <button onClick={()=>setPage("pipeline")} style={{...btn(false),marginTop:11,fontSize:11,padding:"6px 11px"}}><Layers size={11}/> Open in pipeline</button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* best times */}
        <div style={{background:C.panel2,border:`1px solid ${C.line}`,borderRadius:10,padding:"11px 16px",marginBottom:18,display:"flex",gap:16,alignItems:"center",flexWrap:"wrap"}}>
          <div style={{display:"flex",alignItems:"center",gap:6}}><Zap size={13} color={C.gold}/><strong style={{fontSize:12}}>Best times to post</strong></div>
          {bestTimes.map((t,i)=>(<span key={i} style={{fontSize:11,color:C.amber,fontFamily:mono,background:"#2A1D0A",border:`1px solid ${C.amber}33`,borderRadius:20,padding:"3px 9px"}}>{t.day} {t.hour}:00 · {fmt(t.views)} avg</span>))}
        </div>

        {/* KPIs */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:11,marginBottom:18}}>
          <KpiCard icon={Eye}   label="Total views"    value={fmt(kpis.views)} accent={C.amber}/>
          <KpiCard icon={Clock} label="Watch minutes"  value={fmt(kpis.wt)}   accent={C.gold}/>
          <KpiCard icon={Timer} label="Avg retention"  value={kpis.avgRet.toFixed(0)+"%"} accent={C.green}/>
          <KpiCard icon={Heart} label="Avg engagement" value={kpis.avgEng.toFixed(1)+"%"} accent={C.red}/>
          <KpiCard icon={TrendingUp} label="View velocity" value={(velocity>=0?"+":"")+velocity+"%"} accent={velocity>=0?C.green:C.red} sub="vs last week"/>
          <KpiCard icon={Film}  label="Content pieces" value={data.length} accent={C.purple}/>
        </div>

        {/* charts */}
        <div style={{display:"grid",gridTemplateColumns:"1.4fr 1fr",gap:14,marginBottom:18}}>
          <Panel style={{padding:16}}>
            <h3 style={{fontFamily:serif,fontSize:14,margin:"0 0 10px"}}>Views over time by platform</h3>
            <ResponsiveContainer width="100%" height={200}><LineChart data={timeline} margin={{top:6,right:6,left:-16,bottom:0}}><CartesianGrid stroke={C.line} vertical={false}/><XAxis dataKey="date" tick={{fontSize:10,fill:C.sub}} tickFormatter={d=>d.slice(5)}/><YAxis tick={{fontSize:10,fill:C.sub}} tickFormatter={fmt}/><Tooltip contentStyle={{background:C.panel,border:`1px solid ${C.line}`,color:C.ink}}/><Legend wrapperStyle={{fontSize:10}}/>{active.map(p=><Line key={p} type="monotone" dataKey={p} stroke={PLAT[p].color} strokeWidth={2} dot={false}/>)}</LineChart></ResponsiveContainer>
          </Panel>
          <Panel style={{padding:16}}>
            <h3 style={{fontFamily:serif,fontSize:14,margin:"0 0 10px"}}>Avg views by content type</h3>
            <ResponsiveContainer width="100%" height={200}><BarChart data={byType} margin={{top:6,right:6,left:-16,bottom:0}}><CartesianGrid stroke={C.line} vertical={false}/><XAxis dataKey="type" tick={{fontSize:9,fill:C.sub}}/><YAxis tick={{fontSize:10,fill:C.sub}} tickFormatter={fmt}/><Tooltip contentStyle={{background:C.panel,border:`1px solid ${C.line}`,color:C.ink}}/><Bar dataKey="avgViews" radius={[4,4,0,0]}>{byType.map((t,i)=><Cell key={i} fill={TYPE_COLORS[t.type]||C.amber}/>)}</Bar></BarChart></ResponsiveContainer>
          </Panel>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:18}}>
          <Panel style={{padding:16}}>
            <h3 style={{fontFamily:serif,fontSize:14,margin:"0 0 10px"}}>Retention drop-off</h3>
            <select value={sel.id} onChange={e=>setSel(data.find(d=>d.id==e.target.value))} style={{...inp,marginBottom:9}}>{data.filter(d=>d.ret.length).map(d=>(<option key={d.id} value={d.id}>{d.platform} — {d.title.slice(0,42)}</option>))}</select>
            {sel.ret.length?<ResponsiveContainer width="100%" height={160}><AreaChart data={sel.ret} margin={{top:4,right:6,left:-20,bottom:0}}><defs><linearGradient id="rg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.amber} stopOpacity={.4}/><stop offset="100%" stopColor={C.amber} stopOpacity={.02}/></linearGradient></defs><CartesianGrid stroke={C.line} vertical={false}/><XAxis dataKey="pct" tick={{fontSize:9,fill:C.sub}} tickFormatter={v=>v+"%"}/><YAxis tick={{fontSize:10,fill:C.sub}} tickFormatter={v=>v+"%"}/><Tooltip contentStyle={{background:C.panel,border:`1px solid ${C.line}`,color:C.ink}} formatter={v=>v+"% watching"}/><Area type="monotone" dataKey="audience" stroke={C.amber} strokeWidth={2} fill="url(#rg)"/>{detectDropOffs(sel.ret).map((d,i)=><ReferenceLine key={i} x={d.pct} stroke={C.red} strokeDasharray="3 3" label={{value:"↓",fill:C.red,fontSize:10}}/>)}</AreaChart></ResponsiveContainer>:<p style={{color:C.sub,fontSize:12}}>No retention data.</p>}
          </Panel>
          <Panel style={{padding:16}}>
            <h3 style={{fontFamily:serif,fontSize:14,margin:"0 0 10px"}}>Posting heatmap (day × hour)</h3>
            <div style={{overflowX:"auto"}}><div style={{display:"grid",gridTemplateColumns:"30px repeat(24,1fr)",gap:1.5,minWidth:480}}><div/>{Array.from({length:24},(_,h)=>(<div key={h} style={{fontSize:7,color:C.sub,textAlign:"center"}}>{h%6===0?h:""}</div>))}{heat.g.map((row,d)=>(<React.Fragment key={d}><div style={{fontSize:9,color:C.sub,alignSelf:"center"}}>{DAYS[d].slice(0,2)}</div>{row.map((v,h)=>{const a=v/heat.max;return <div key={h} title={`${DAYS[d]} ${h}:00 — ${fmt(v)} views`} style={{aspectRatio:"1",borderRadius:1.5,background:a?`rgba(232,134,10,${.1+a*.9})`:"#1C1A1F"}}/>;})}</React.Fragment>))}</div></div>
          </Panel>
        </div>

        {/* content table */}
        <Panel style={{padding:0,overflow:"hidden"}}>
          <div style={{padding:"13px 16px",display:"flex",justifyContent:"space-between",alignItems:"center",borderBottom:`1px solid ${C.line}`,flexWrap:"wrap",gap:9}}>
            <div style={{display:"flex",alignItems:"center",gap:10}}><h2 style={{fontFamily:serif,fontSize:16,margin:0}}>All content</h2><button onClick={()=>setPage("library")} style={{fontSize:11,color:C.blue,background:"none",border:"none",cursor:"pointer",textDecoration:"underline"}}>Open library →</button></div>
            <div style={{display:"flex",gap:6}}>{[["views","Views"],["wt","Watch"],["ret","Retention"],["eng","Engagement"]].map(([k,l])=>(<button key={k} onClick={()=>setSort(k)} style={{padding:"4px 9px",borderRadius:6,fontSize:11,cursor:"pointer",border:`1px solid ${sortKey===k?C.amber:C.line}`,background:sortKey===k?C.amber:C.panel,color:sortKey===k?"#09080A":C.sub}}>{l}</button>))}</div>
          </div>
          <div style={{overflowX:"auto"}}>
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:12,minWidth:800}}>
              <thead><tr style={{color:C.sub,textAlign:"left"}}>{["Content","Type","Platform","Score","Views","Watch min","Retention","Engagement","Date"].map(h=>(<th key={h} style={{padding:"8px 13px",fontWeight:600,fontSize:9,textTransform:"uppercase",letterSpacing:.5,borderBottom:`1px solid ${C.line}`}}>{h}</th>))}</tr></thead>
              <tbody>{sorted.map(d=>{const Icon=PLAT[d.platform].icon;const r=retPct(d);const sc=calcScore(d);return(<tr key={d.id} onClick={()=>setPage("library")} style={{borderBottom:`1px solid ${C.line}`,cursor:"pointer"}} onMouseOver={e=>e.currentTarget.style.background=C.panel2} onMouseOut={e=>e.currentTarget.style.background=""}><td style={{padding:"9px 13px",maxWidth:240}}><div style={{fontSize:12,fontWeight:500,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",maxWidth:240}}>{d.title}</div></td><td style={{padding:"9px 13px"}}><Tag color={TYPE_COLORS[d.type]||C.sub}>{d.type}</Tag></td><td style={{padding:"9px 13px"}}><span style={{display:"inline-flex",alignItems:"center",gap:5,color:PLAT[d.platform].color,fontWeight:600,fontSize:11}}><Icon size={12}/>{d.platform}</span></td><td style={{padding:"9px 13px"}}><ScoreBadge score={sc} size={28}/></td><td style={{padding:"9px 13px",fontFamily:mono,fontSize:11}}>{fmt(d.views)}</td><td style={{padding:"9px 13px",fontFamily:mono,fontSize:11}}>{fmt(d.wt)}</td><td style={{padding:"9px 13px",fontFamily:mono,fontSize:11}}>{r?r.toFixed(0)+"%":"—"}</td><td style={{padding:"9px 13px",fontFamily:mono,fontSize:11}}>{eng(d).toFixed(1)}%</td><td style={{padding:"9px 13px",fontFamily:mono,fontSize:11,color:C.sub}}>{d.date.slice(5)}</td></tr>);})}
              </tbody>
            </table>
          </div>
        </Panel>
      </main>

      {showConnect&&<ConnectModal onClose={()=>{setConn(false);setImpSt("");}} onImport={handleYTImport} status={importStatus} connected={ytConnected}/>}
      {showAdd&&<AddModal onClose={()=>setShowAdd(false)} onAdd={item=>{setData(d=>[{...item,id:"m"+Date.now()},...d]);setShowAdd(false);}}/>}
      {!showConsole&&<button onClick={()=>setConsole(true)} title="Ask or command" style={{position:"fixed",bottom:20,right:20,width:54,height:54,borderRadius:"50%",border:`1px solid ${C.teal}`,background:C.teal,color:"#09080A",cursor:"pointer",zIndex:90,display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 6px 24px rgba(38,200,196,.4)"}}><Sparkles size={22}/></button>}
      {showConsole&&<ConsolePanel onClose={()=>setConsole(false)} ctx={{data,pipeline,kpis,byPlat,byType,bestTimes,critItems,page}} actions={{setPage,setData,setPipe,setActive,setSort,setSel,setShowAdd,setConn,generate}}/>}
      <style>{`.spin{animation:sp 1s linear infinite}@keyframes sp{to{transform:rotate(360deg)}}.live-dot{animation:pulse 1.4s ease-in-out infinite}@keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}`}</style>
    </div>
  );
}

/* ════════════════════════════════════════════
   LIBRARY PAGE — full video management
════════════════════════════════════════════ */
function LibraryPage({data,setData,onBack,onConnect}){
  const [search,setSearch]     = useState("");
  const [platFilter,setPlatF]  = useState("All");
  const [typeFilter,setTypeF]  = useState("All");
  const [sortBy,setSortBy]     = useState("views");
  const [selected,setSelected] = useState(null); // video detail modal

  const platforms=["All",...Object.keys(PLAT)];
  const types=["All",...[...new Set(data.map(d=>d.type))]];

  const filtered=useMemo(()=>{
    let v=[...data];
    if(platFilter!=="All") v=v.filter(d=>d.platform===platFilter);
    if(typeFilter!=="All") v=v.filter(d=>d.type===typeFilter);
    if(search) v=v.filter(d=>d.title.toLowerCase().includes(search.toLowerCase()));
    return v.sort((a,b)=>sortBy==="ret"?retPct(b)-retPct(a):sortBy==="eng"?eng(b)-eng(a):sortBy==="score"?calcScore(b)-calcScore(a):(b[sortBy]||0)-(a[sortBy]||0));
  },[data,platFilter,typeFilter,search,sortBy]);

  return(
    <div style={{background:C.bg,color:C.ink,fontFamily:sans,minHeight:"100vh"}}>
      <header style={{borderBottom:`1px solid ${C.line}`,background:C.bg+"EE",backdropFilter:"blur(12px)",position:"sticky",top:0,zIndex:20}}>
        <div style={{maxWidth:1400,margin:"0 auto",padding:"12px 24px",display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}>
          <button onClick={onBack} style={btn(false)}><ArrowLeft size={12}/> Dashboard</button>
          <div style={{fontSize:9,letterSpacing:2,textTransform:"uppercase",color:C.gold,fontFamily:mono,fontWeight:600,flex:1}}>Media Library · {data.length} Videos</div>
          <button onClick={onConnect} style={{...btn(false),borderColor:C.blue,color:C.blue,gap:5}}><Link size={12}/> Connect YouTube</button>
          <div style={{position:"relative"}}><Search size={13} color={C.sub} style={{position:"absolute",left:9,top:"50%",transform:"translateY(-50%)"}}/><input placeholder="Search videos…" value={search} onChange={e=>setSearch(e.target.value)} style={{...inp,paddingLeft:28,width:200,height:34}}/></div>
        </div>
        {/* filter bar */}
        <div style={{maxWidth:1400,margin:"0 auto",padding:"8px 24px",display:"flex",gap:8,alignItems:"center",flexWrap:"wrap",borderTop:`1px solid ${C.line}`}}>
          <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
            {platforms.map(p=>(<button key={p} onClick={()=>setPlatF(p)} style={{padding:"4px 10px",borderRadius:20,fontSize:11,cursor:"pointer",border:`1px solid ${platFilter===p?(PLAT[p]?.color||C.amber):C.line}`,background:platFilter===p?(PLAT[p]?.color||C.amber)+"22":C.panel,color:platFilter===p?PLAT[p]?.color||C.amber:C.sub}}>{p==="All"?"All Platforms":p}</button>))}
          </div>
          <div style={{width:1,height:18,background:C.line}}/>
          <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
            {types.map(t=>(<button key={t} onClick={()=>setTypeF(t)} style={{padding:"4px 10px",borderRadius:20,fontSize:11,cursor:"pointer",border:`1px solid ${typeFilter===t?(TYPE_COLORS[t]||C.amber):C.line}`,background:typeFilter===t?(TYPE_COLORS[t]||C.amber)+"22":C.panel,color:typeFilter===t?TYPE_COLORS[t]||C.amber:C.sub}}>{t}</button>))}
          </div>
          <div style={{marginLeft:"auto",display:"flex",gap:6}}>
            {[["views","Views"],["score","Score"],["ret","Retention"],["eng","Engagement"],["date","Recent"]].map(([k,l])=>(<button key={k} onClick={()=>setSortBy(k)} style={{padding:"3px 8px",borderRadius:6,fontSize:10,cursor:"pointer",border:`1px solid ${sortBy===k?C.amber:C.line}`,background:sortBy===k?C.amber:C.panel,color:sortBy===k?"#09080A":C.sub}}>{l}</button>))}
          </div>
        </div>
      </header>

      <main style={{maxWidth:1400,margin:"0 auto",padding:"20px 24px"}}>
        {filtered.length===0?<div style={{textAlign:"center",padding:60,color:C.sub}}><Film size={40} style={{marginBottom:12,opacity:.3}}/><p>No videos match your filters.</p></div>:(
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:14}}>
            {filtered.map(d=>{
              const sc=calcScore(d);const r=retPct(d);const ytId=getYouTubeId(d.url);
              const thumb=d.thumbnail||(ytId?`https://img.youtube.com/vi/${ytId}/hqdefault.jpg`:"");
              const Icon=PLAT[d.platform].icon;
              return(
                <div key={d.id} onClick={()=>setSelected(d)} style={{background:C.panel,border:`1px solid ${C.line}`,borderRadius:12,overflow:"hidden",cursor:"pointer",transition:"border-color .15s,transform .15s"}} onMouseOver={e=>{e.currentTarget.style.borderColor=PLAT[d.platform].color+"88";e.currentTarget.style.transform="translateY(-1px)";}} onMouseOut={e=>{e.currentTarget.style.borderColor=C.line;e.currentTarget.style.transform="";}}>
                  {/* thumbnail */}
                  <div style={{position:"relative",aspectRatio:"16/9",background:C.panel2,overflow:"hidden"}}>
                    {thumb?<img src={thumb} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}} onError={e=>e.target.style.display="none"}/>:<div style={{width:"100%",height:"100%",display:"flex",alignItems:"center",justifyContent:"center",opacity:.2}}><Film size={36}/></div>}
                    <div style={{position:"absolute",top:8,left:8}}><Tag color={PLAT[d.platform].color}>{d.platform}</Tag></div>
                    <div style={{position:"absolute",top:8,right:8}}><ScoreBadge score={sc} size={30}/></div>
                    {d.dur>0&&<div style={{position:"absolute",bottom:6,right:8,background:"#000A",color:"#fff",fontSize:10,fontFamily:mono,padding:"2px 6px",borderRadius:4}}>{ms(d.dur)}</div>}
                    {(ytId||(d.url&&d.platform!=="Instagram"))&&<div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",opacity:0,background:"#0007",transition:"opacity .15s"}} className="play-overlay"><Play size={32} fill="#fff" color="#fff"/></div>}
                  </div>
                  {/* info */}
                  <div style={{padding:"12px 14px"}}>
                    <div style={{fontSize:13,fontWeight:600,lineHeight:1.4,marginBottom:8,display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden"}}>{d.title}</div>
                    <div style={{display:"flex",gap:6,marginBottom:9,flexWrap:"wrap"}}>
                      <Tag color={TYPE_COLORS[d.type]||C.sub}>{d.type}</Tag>
                      {d.imported&&<Tag color={C.blue}>Live import</Tag>}
                    </div>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:6}}>
                      {[["Views",fmt(d.views),C.amber],[r?r.toFixed(0)+"%":"—","Retention",C.green],[eng(d).toFixed(1)+"%","Engagement",C.blue]].map(([v,l,c])=>(<div key={l} style={{background:C.panel2,borderRadius:7,padding:"6px 8px",textAlign:"center"}}><div style={{fontFamily:mono,fontSize:13,fontWeight:600,color:c}}>{v}</div><div style={{fontSize:8,color:C.sub,textTransform:"uppercase",letterSpacing:.5,marginTop:1}}>{l}</div></div>))}
                    </div>
                    {/* mini retention bar */}
                    {r>0&&<div style={{marginTop:10}}>
                      <div style={{display:"flex",justifyContent:"space-between",fontSize:9,color:C.sub,marginBottom:3}}><span>Retention</span><span>{r.toFixed(0)}%</span></div>
                      <div style={{height:3,background:C.line,borderRadius:2}}><div style={{height:"100%",width:`${r}%`,background:r>=60?C.green:r>=40?C.gold:C.red,borderRadius:2}}/></div>
                    </div>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {selected&&<VideoModal video={selected} onClose={()=>setSelected(null)} onUpdate={updated=>setData(d=>d.map(v=>v.id===updated.id?updated:v))}/>}
      <style>{`.play-overlay:hover{opacity:1!important}`}</style>
    </div>
  );
}

/* ════════════════════════════════════════════
   VIDEO MODAL — player + analytics + AI
════════════════════════════════════════════ */
function VideoModal({video,onClose,onUpdate}){
  const [tab,setTab]     = useState("analytics");
  const [analyzing,setAn]= useState(false);
  const [analysis,setAn2]= useState(video.aiAnalysis||null);
  const [err,setErr]     = useState("");
  const [typeEdit,setTE] = useState(video.type);

  const ytId=getYouTubeId(video.url);
  const thumb=video.thumbnail||(ytId?`https://img.youtube.com/vi/${ytId}/hqdefault.jpg`:"");
  const drops=detectDropOffs(video.ret);
  const sc=calcScore(video);
  const r=retPct(video);
  const Icon=PLAT[video.platform].icon;

  async function runAnalysis(){
    setAn(true);setErr("");
    const retSummary=video.ret.length?`Retention curve: ${video.ret.map(p=>`${p.pct}%→${p.audience}%`).join(", ")}`:"No retention data available.";
    const dropDesc=drops.length?`Major drop-offs: ${drops.map(d=>`at ${d.pct}% mark (−${d.drop}%)`).join(", ")}`:"No major drop-offs detected.";
    const prompt=`${GT_CTX}\n\nAnalyze this GT video in depth. Be specific to spiritual warfare & deliverance content.\n\nTITLE: ${video.title}\nPLATFORM: ${video.platform}\nCURRENT TYPE: ${video.type}\nVIEWS: ${video.views.toLocaleString()}\nAVG WATCH TIME: ${video.wt} minutes\nDURATION: ${ms(video.dur||0)}\nRETENTION: ${r.toFixed(0)}%\nENGAGEMENT: ${eng(video).toFixed(2)}%\nLIKES: ${video.likes} · COMMENTS: ${video.comments} · SHARES: ${video.shares}\n${retSummary}\n${dropDesc}\n\nReturn ONLY valid JSON:\n{"grade":"<A+|A|B+|B|C+|C|D|F>","hookScore":<0-10>,"hookFeedback":"<3-4 sentences about opening — is the hook strong enough for warfare audience?>","retentionAnalysis":"<3-4 sentences on WHY viewers drop where they do and what that tells us>","dropOffReasons":[{"pct":<number>,"reason":"<why viewers left here>","fix":"<specific fix to retain them>"}],"peakMoments":[{"pct":<number>,"what":"<what's happening>","why":"<why it worked>"}],"improvements":[{"rank":<1-5>,"title":"<improvement>","impact":"high|medium|low","timeframe":"immediate|this month|long term","detail":"<specific actionable detail>","expectedLift":"<e.g. +15% retention>"}],"platformCuts":{"tiktok":"<specific timestamp range and hook for 60s cut>","instagram":"<Reels cut recommendation with timestamps>","youtube":"<YouTube optimization — chapters, end screen, etc>"},"classification":{"type":"<Teaching|Education|Testimony|Service|Worship|Clip|Resource|Event>","topics":["<topic1>","<topic2>"],"audienceLevel":"beginner|intermediate|advanced","bestPlatform":"<platform that would perform best>","repurposeIdeas":["<idea>","<idea>"]},"captionHooks":["<hook1>","<hook2>","<hook3>"],"overallVerdict":"<2-3 sentences: what is this video doing well, what is its biggest problem, and what is the #1 change that would move the needle most>"}`;
    try{
      const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-6",max_tokens:3000,messages:[{role:"user",content:prompt}]})});
      if(!res.ok)throw new Error(`API returned ${res.status}. Try again.`);
      const json=await res.json();
      const text=(json.content||[]).filter(b=>b.type==="text").map(b=>b.text).join("");
      if(!text)throw new Error("Empty response. Try again.");
      const result=safeParseJSON(text);
      setAn2(result);
      onUpdate({...video,aiAnalysis:result,type:result.classification?.type||video.type});
      setTypeEdit(result.classification?.type||video.type);
    }catch(e){setErr(e.message||"Analysis failed. Retry.");}
    finally{setAn(false);}
  }

  const gCol=g=>g?.startsWith("A")?C.green:g?.startsWith("B")?C.gold:g?.startsWith("C")?C.amber:C.red;
  const impCol={high:C.red,medium:C.gold,low:C.sub};

  return(
    <div style={{position:"fixed",inset:0,background:"#09080AF0",zIndex:100,overflowY:"auto",display:"flex",flexDirection:"column"}}>
      {/* modal header */}
      <div style={{borderBottom:`1px solid ${C.line}`,background:C.bg,padding:"12px 24px",display:"flex",alignItems:"center",gap:12,position:"sticky",top:0,zIndex:10,flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:8,flex:1,minWidth:0}}>
          <Icon size={16} color={PLAT[video.platform].color}/>
          <Tag color={PLAT[video.platform].color}>{video.platform}</Tag>
          <div style={{fontSize:14,fontWeight:700,flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{video.title}</div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <ScoreBadge score={sc} size={32}/>
          {video.url&&<a href={video.url} target="_blank" rel="noopener noreferrer" style={{color:C.sub,display:"flex",alignItems:"center",gap:4,fontSize:11,textDecoration:"none"}}><ExternalLink size={12}/>Open original</a>}
          <button onClick={onClose} style={{background:"none",border:`1px solid ${C.line}`,borderRadius:8,color:C.sub,cursor:"pointer",padding:"6px 10px",display:"flex",alignItems:"center",gap:4,fontSize:12}}><X size={14}/>Close</button>
        </div>
      </div>

      <div style={{maxWidth:1300,margin:"0 auto",padding:"20px 24px",width:"100%",flex:1}}>
        {/* top section: player + key stats */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 320px",gap:16,marginBottom:20}}>
          {/* player */}
          <div>
            {ytId?(
              <div style={{borderRadius:12,overflow:"hidden",aspectRatio:"16/9",background:"#000"}}>
                <iframe src={`https://www.youtube.com/embed/${ytId}?rel=0&modestbranding=1`} style={{width:"100%",height:"100%",border:"none"}} allowFullScreen title={video.title}/>
              </div>
            ):video.url&&video.platform==="Facebook"?(
              <div style={{borderRadius:12,overflow:"hidden",aspectRatio:"16/9",background:"#000"}}>
                <iframe src={`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(video.url)}&show_text=false`} style={{width:"100%",height:"100%",border:"none"}} allowFullScreen/>
              </div>
            ):(
              <div style={{borderRadius:12,overflow:"hidden",aspectRatio:"16/9",background:C.panel,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:14}}>
                {thumb&&<img src={thumb} alt="" style={{width:"100%",height:"100%",objectFit:"cover",position:"absolute",opacity:.3}}/>}
                <div style={{position:"relative",textAlign:"center"}}>
                  <div style={{fontSize:13,color:C.sub,marginBottom:10}}>
                    {video.url?`${video.platform} videos can't be embedded directly.`:"No URL added for this video."}
                  </div>
                  {video.url&&<a href={video.url} target="_blank" rel="noopener noreferrer"><button style={{...btn(true),fontSize:13}}><ExternalLink size={13}/>Watch on {video.platform}</button></a>}
                </div>
              </div>
            )}
          </div>

          {/* key stats */}
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            <Panel style={{padding:14}}>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                {[[fmt(video.views),"Views",C.amber],[fmt(video.wt)+"min","Watch time",C.gold],[r>0?r.toFixed(0)+"%":"—","Retention",r>=60?C.green:r>=40?C.gold:C.red],[eng(video).toFixed(1)+"%","Engagement",C.blue],[fmt(video.likes),"Likes",C.pink],[fmt(video.comments),"Comments",C.purple],[fmt(video.shares),"Shares",C.teal],[video.dur>0?ms(video.dur):"—","Duration",C.sub]].map(([v,l,c])=>(<div key={l} style={{background:C.panel2,borderRadius:8,padding:"9px 10px",textAlign:"center"}}><div style={{fontFamily:mono,fontSize:16,fontWeight:700,color:c}}>{v}</div><div style={{fontSize:8,color:C.sub,textTransform:"uppercase",letterSpacing:.5,marginTop:2}}>{l}</div></div>))}
              </div>
            </Panel>

            {/* content type */}
            <Panel style={{padding:14}}>
              <div style={{fontSize:10,textTransform:"uppercase",letterSpacing:1,color:C.sub,marginBottom:8}}>Content classification</div>
              <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:10}}>
                {Object.keys(TYPE_COLORS).map(t=>(<button key={t} onClick={()=>{setTypeEdit(t);onUpdate({...video,type:t});}} style={{padding:"4px 10px",borderRadius:20,fontSize:11,cursor:"pointer",border:`1px solid ${typeEdit===t?TYPE_COLORS[t]:C.line}`,background:typeEdit===t?TYPE_COLORS[t]+"22":C.panel,color:typeEdit===t?TYPE_COLORS[t]:C.sub}}>{t}</button>))}
              </div>
              {analysis?.classification?.topics?.length&&<div style={{display:"flex",gap:5,flexWrap:"wrap"}}>{analysis.classification.topics.map(t=>(<Tag key={t} color={C.sub}>{t}</Tag>))}</div>}
              {analysis?.classification?.audienceLevel&&<div style={{marginTop:8,fontSize:11,color:C.sub}}>Audience level: <strong style={{color:C.ink}}>{analysis.classification.audienceLevel}</strong></div>}
            </Panel>

            {/* AI analysis button */}
            <button onClick={runAnalysis} disabled={analyzing} style={{...btn(true),justifyContent:"center",width:"100%",opacity:analyzing?0.7:1,padding:"11px 14px"}}>
              {analyzing?<RefreshCw size={14} className="spin"/>:<Sparkles size={14}/>}
              {analyzing?"Analyzing video…":"Run Deep AI Analysis"}
            </button>
            {err&&<p style={{color:C.red,fontSize:12,margin:0}}>{err}</p>}
            {analysis&&<div style={{background:"#2A1D0A",border:`1px solid ${C.amber}44`,borderRadius:9,padding:"10px 12px"}}><div style={{fontSize:9,color:C.amber,textTransform:"uppercase",letterSpacing:1,fontFamily:mono,marginBottom:5}}>AI Verdict</div><p style={{margin:0,fontSize:12,color:C.ink,lineHeight:1.65}}>{analysis.overallVerdict}</p></div>}
          </div>
        </div>

        {/* tabs */}
        <div style={{borderBottom:`1px solid ${C.line}`,marginBottom:18,display:"flex",gap:0,overflowX:"auto"}}>
          {[["analytics","Analytics"],["retention","Retention Analysis"],["ai","AI Improvements"],["cuts","Platform Cuts"]].map(([id,label])=>(<button key={id} onClick={()=>setTab(id)} style={{padding:"11px 16px",border:"none",background:"none",cursor:"pointer",fontSize:12,fontWeight:600,fontFamily:sans,color:tab===id?C.amber:C.sub,borderBottom:`2px solid ${tab===id?C.amber:"transparent"}`,whiteSpace:"nowrap"}}>{label}</button>))}
        </div>

        {/* ANALYTICS TAB */}
        {tab==="analytics"&&(
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
            <Panel style={{padding:16}}>
              <h3 style={{fontFamily:serif,fontSize:15,margin:"0 0 12px"}}>Retention curve</h3>
              {video.ret.length?(
                <div>
                  <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={video.ret} margin={{top:6,right:6,left:-20,bottom:0}}>
                      <defs><linearGradient id="retGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.amber} stopOpacity={.4}/><stop offset="100%" stopColor={C.amber} stopOpacity={.02}/></linearGradient></defs>
                      <CartesianGrid stroke={C.line} vertical={false}/>
                      <XAxis dataKey="pct" tick={{fontSize:9,fill:C.sub}} tickFormatter={v=>v+"%"}/>
                      <YAxis tick={{fontSize:9,fill:C.sub}} tickFormatter={v=>v+"%"} domain={[0,100]}/>
                      <Tooltip contentStyle={{background:C.panel,border:`1px solid ${C.line}`,color:C.ink}} formatter={v=>[v+"% watching","Retention"]}/>
                      <Area type="monotone" dataKey="audience" stroke={C.amber} strokeWidth={2} fill="url(#retGrad)"/>
                      {drops.map((d,i)=>(<ReferenceLine key={i} x={d.pct} stroke={C.red} strokeDasharray="3 3" strokeWidth={1.5} label={{value:`↓${d.drop}%`,fill:C.red,fontSize:9,position:"top"}}/>))}
                    </AreaChart>
                  </ResponsiveContainer>
                  {drops.length&&(<div style={{marginTop:12}}><div style={{fontSize:10,textTransform:"uppercase",letterSpacing:1,color:C.sub,marginBottom:8}}>Drop-off events detected</div>{drops.map((d,i)=>(<div key={i} style={{display:"flex",gap:10,alignItems:"center",padding:"7px 10px",background:"#2A0A0A",border:`1px solid ${C.red}33`,borderRadius:8,marginBottom:6}}><AlertCircle size={13} color={C.red}/><div style={{flex:1}}><span style={{fontFamily:mono,fontSize:11,color:C.red}}>At {d.pct}% mark</span><span style={{fontSize:11,color:C.sub,marginLeft:8}}>Lost {d.drop}% of remaining viewers</span></div><Tag color={d.drop>=20?"#D94F2A":C.gold}>{d.drop>=20?"Critical":"High"}</Tag></div>))}</div>)}
                </div>
              ):<div style={{textAlign:"center",padding:30,color:C.sub}}><p style={{fontSize:13}}>No retention data. Add it via dashboard → add content, or connect YouTube Analytics.</p></div>}
            </Panel>

            <Panel style={{padding:16}}>
              <h3 style={{fontFamily:serif,fontSize:15,margin:"0 0 12px"}}>Performance breakdown</h3>
              {[["Views",video.views,"vs 10k benchmark",Math.min(100,(video.views/10000)*100),C.amber],[r>0?"Retention":"—",r,r>0?"benchmark: 50%+ is strong":"",(r/100)*100,r>=60?C.green:r>=40?C.gold:C.red],[eng(video).toFixed(2)+"%",null,"2%+ is strong engagement",Math.min(100,eng(video)*50),C.blue],["Shares/Views ratio",null,`${video.views>0?((video.shares/video.views)*100).toFixed(2):0}% (1%+ is viral potential)`,Math.min(100,(video.shares/(video.views||1))*10000),C.purple]].map(([label,val,sub,pct,col])=>(<div key={label} style={{marginBottom:14}}><div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:4}}><span style={{fontWeight:600}}>{label}</span><span style={{color:col,fontFamily:mono,fontWeight:700}}>{typeof val==="number"&&val>100?fmt(val):val!==null?val:""}</span></div><div style={{height:6,background:C.line,borderRadius:3,overflow:"hidden",marginBottom:3}}><div style={{height:"100%",width:`${pct}%`,background:col,borderRadius:3}}/></div><div style={{fontSize:10,color:C.sub}}>{sub}</div></div>))}

              {analysis&&(<div style={{marginTop:16,padding:12,background:C.panel2,borderRadius:9}}><div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}><div style={{fontFamily:mono,fontSize:28,fontWeight:700,color:gCol(analysis.grade)}}>{analysis.grade}</div><div><div style={{fontSize:11,color:C.sub}}>AI Grade</div><div style={{display:"flex",gap:4,alignItems:"center"}}><div style={{height:4,width:60,background:C.line,borderRadius:2}}><div style={{height:"100%",width:`${(analysis.hookScore/10)*100}%`,background:C.amber,borderRadius:2}}/></div><span style={{fontSize:10,color:C.amber,fontFamily:mono}}>{analysis.hookScore}/10 hook</span></div></div></div><p style={{margin:0,fontSize:12,color:C.sub,lineHeight:1.6}}>{analysis.hookFeedback}</p></div>)}
            </Panel>
          </div>
        )}

        {/* RETENTION ANALYSIS TAB */}
        {tab==="retention"&&(
          <div style={{display:"grid",gap:12}}>
            {analysis?.retentionAnalysis&&(<Panel style={{padding:16}}><div style={{fontSize:10,textTransform:"uppercase",letterSpacing:1,color:C.sub,marginBottom:8}}>Why viewers are dropping off</div><p style={{margin:0,fontSize:14,fontFamily:serif,lineHeight:1.85,color:C.ink}}>{analysis.retentionAnalysis}</p></Panel>)}
            {analysis?.dropOffReasons?.length&&(<Panel style={{padding:16}}><div style={{fontSize:10,textTransform:"uppercase",letterSpacing:1,color:C.sub,marginBottom:12}}>Drop-off breakdown</div><div style={{display:"grid",gap:10}}>{analysis.dropOffReasons.map((d,i)=>(<div key={i} style={{background:C.panel2,border:`1px solid ${C.line}`,borderRadius:10,padding:14}}><div style={{display:"flex",gap:10,marginBottom:8}}><div style={{fontFamily:mono,fontSize:13,fontWeight:700,color:C.red,minWidth:40}}>{d.pct}%</div><strong style={{fontSize:13}}>{d.reason}</strong></div><div style={{background:"#2A1D0A",border:`1px solid ${C.amber}30`,borderRadius:8,padding:"8px 10px",fontSize:12,color:C.amber}}>💡 Fix: {d.fix}</div></div>))}</div></Panel>)}
            {analysis?.peakMoments?.length&&(<Panel style={{padding:16}}><div style={{fontSize:10,textTransform:"uppercase",letterSpacing:1,color:C.sub,marginBottom:12}}>Peak engagement moments</div><div style={{display:"grid",gap:9}}>{analysis.peakMoments.map((p,i)=>(<div key={i} style={{display:"flex",gap:12,background:C.panel2,border:`1px solid ${C.green}33`,borderRadius:9,padding:12}}><div style={{fontFamily:mono,fontSize:13,fontWeight:700,color:C.green,minWidth:40}}>{p.pct}%</div><div><div style={{fontSize:13,fontWeight:600,marginBottom:3}}>{p.what}</div><p style={{margin:0,fontSize:12,color:C.sub}}>{p.why}</p></div></div>))}</div></Panel>)}
            {!analysis&&<div style={{textAlign:"center",padding:40,color:C.sub}}><p>Run the AI analysis first to get retention breakdown.</p><button onClick={runAnalysis} disabled={analyzing} style={btn(true)}>{analyzing?<RefreshCw size={13} className="spin"/>:<Sparkles size={13}/>}{analyzing?"Analyzing…":"Run AI Analysis"}</button></div>}
          </div>
        )}

        {/* IMPROVEMENTS TAB */}
        {tab==="ai"&&(
          <div>
            {!analysis&&!analyzing&&<div style={{textAlign:"center",padding:40,color:C.sub}}><Sparkles size={36} color={C.amber} style={{marginBottom:12,opacity:.5}}/><p style={{marginBottom:16}}>Run the AI analysis to get specific, ranked improvements for this video.</p><button onClick={runAnalysis} style={btn(true)}><Sparkles size={13}/> Run AI Analysis</button></div>}
            {analyzing&&<div style={{textAlign:"center",padding:40}}><RefreshCw size={30} color={C.amber} className="spin" style={{marginBottom:12}}/><p style={{color:C.sub}}>Analyzing video performance…</p></div>}
            {analysis&&<div style={{display:"grid",gap:12}}>
              {analysis.improvements?.sort((a,b)=>a.rank-b.rank).map((imp,i)=>(<div key={i} style={{background:C.panel,border:`1px solid ${imp.impact==="high"?C.red+"44":imp.impact==="medium"?C.amber+"44":C.line}`,borderRadius:12,padding:18}}>
                <div style={{display:"flex",alignItems:"flex-start",gap:12,marginBottom:10}}>
                  <div style={{fontFamily:mono,fontSize:24,fontWeight:700,color:impCol[imp.impact],lineHeight:1,minWidth:28}}>#{imp.rank}</div>
                  <div style={{flex:1}}><div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap",marginBottom:6}}><strong style={{fontSize:15}}>{imp.title}</strong><Tag color={impCol[imp.impact]}>{imp.impact} impact</Tag><Tag color={C.sub}>{imp.timeframe}</Tag></div><p style={{margin:"0 0 10px",fontSize:13,color:C.sub,lineHeight:1.65}}>{imp.detail}</p><div style={{background:C.panel2,border:`1px solid ${C.line}`,borderRadius:8,padding:"8px 12px",display:"flex",justifyContent:"space-between",alignItems:"center"}}><span style={{fontSize:12,color:C.sub}}>Expected lift</span><span style={{fontFamily:mono,fontSize:13,fontWeight:700,color:C.green}}>{imp.expectedLift}</span></div></div>
                </div>
              </div>))}
              {analysis.captionHooks?.length&&(<Panel style={{padding:16}}><div style={{fontSize:10,textTransform:"uppercase",letterSpacing:1,color:C.sub,marginBottom:10}}>Caption hook suggestions</div>{analysis.captionHooks.map((h,i)=>(<div key={i} style={{background:"#2A1D0A",border:`1px solid ${C.amber}22`,borderRadius:8,padding:"9px 12px",marginBottom:8,fontSize:13,color:C.amber,fontStyle:"italic"}}>"{h}"</div>))}</Panel>)}
            </div>}
          </div>
        )}

        {/* PLATFORM CUTS TAB */}
        {tab==="cuts"&&(
          <div style={{display:"grid",gap:12}}>
            {!analysis&&<div style={{textAlign:"center",padding:40,color:C.sub}}><p style={{marginBottom:16}}>Run AI Analysis to get platform-specific cut recommendations.</p><button onClick={runAnalysis} style={btn(true)}><Sparkles size={13}/> Run AI Analysis</button></div>}
            {analysis?.platformCuts&&Object.entries(analysis.platformCuts).map(([plat,desc])=>{
              const key=plat.charAt(0).toUpperCase()+plat.slice(1);
              const PI=PLAT[key];
              return(<Panel key={plat} style={{padding:18}}>
                <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
                  {PI&&React.createElement(PI.icon,{size:18,color:PI.color})}
                  <strong style={{fontSize:16,color:PI?.color||C.amber,textTransform:"capitalize"}}>{plat}</strong>
                </div>
                <p style={{margin:"0 0 14px",fontSize:14,color:C.ink,lineHeight:1.75}}>{desc}</p>
              </Panel>);
            })}
            {analysis?.classification?.repurposeIdeas?.length&&(<Panel style={{padding:16}}><div style={{fontSize:10,textTransform:"uppercase",letterSpacing:1,color:C.sub,marginBottom:10}}>Repurpose ideas</div>{analysis.classification.repurposeIdeas.map((idea,i)=>(<div key={i} style={{display:"flex",gap:8,marginBottom:7,fontSize:13}}><span style={{color:C.amber}}>✦</span>{idea}</div>))}</Panel>)}
          </div>
        )}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════
   CONNECT PLATFORMS MODAL
════════════════════════════════════════════ */
function ConnectModal({onClose,onImport,status,connected}){
  const [apiKey,setApiKey]   = useState("");
  const [channelId,setChId]  = useState("UCpkZ4m9-0F7cl3J2f0JNM0g");
  const [importing,setImp]   = useState(false);

  async function handleConnect(){
    if(!apiKey.trim()||!channelId.trim()) return;
    setImp(true);
    await onImport(apiKey,channelId);
    setImp(false);
  }

  return(
    <div onClick={onClose} style={{position:"fixed",inset:0,background:"#09080AF5",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div onClick={e=>e.stopPropagation()} style={{background:C.panel,border:`1px solid ${C.line}`,borderRadius:16,padding:28,width:520,maxWidth:"100%",color:C.ink,fontFamily:sans}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <h2 style={{fontFamily:serif,fontSize:20,margin:0}}>Connect Platforms</h2>
          <button onClick={onClose} style={{background:"none",border:"none",cursor:"pointer",color:C.sub}}><X size={18}/></button>
        </div>

        {/* YouTube */}
        <div style={{background:C.panel2,border:`1px solid ${connected?"#FF4A3D55":C.line}`,borderRadius:12,padding:18,marginBottom:14}}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
            <Youtube size={20} color="#FF4A3D"/>
            <strong style={{fontSize:15}}>YouTube</strong>
            <Tag color={connected?C.green:C.sub}>{connected?"Connected":"Not connected"}</Tag>
          </div>
          <p style={{fontSize:12,color:C.sub,margin:"0 0 14px",lineHeight:1.6}}>Imports all public channel videos with view counts, likes, comments, duration, and thumbnails. Requires a YouTube Data API v3 key (free via Google Cloud Console).</p>
          <div style={{display:"grid",gap:9}}>
            <Fld label="YouTube Data API v3 Key"><input value={apiKey} onChange={e=>setApiKey(e.target.value)} placeholder="AIza..." style={{...inp,fontFamily:mono,fontSize:11}}/></Fld>
            <Fld label="Channel ID or Handle"><input value={channelId} onChange={e=>setChId(e.target.value)} placeholder="UCxxxxxxxx  or  @channelhandle" style={{...inp,fontFamily:mono,fontSize:11}}/></Fld>
          </div>
          {status&&<div style={{marginTop:10,padding:"8px 12px",borderRadius:8,background:status.startsWith("✓")?"#0D1E10":"#1A0A0A",border:`1px solid ${status.startsWith("✓")?C.green:C.red}44`,fontSize:12,color:status.startsWith("✓")?C.green:status.startsWith("Error")?C.red:C.sub}}>{status}</div>}
          <button onClick={handleConnect} disabled={importing||!apiKey||!channelId} style={{...btn(true),marginTop:12,width:"100%",justifyContent:"center",opacity:(importing||!apiKey||!channelId)?0.7:1}}>
            {importing?<RefreshCw size={13} className="spin"/>:<Youtube size={13}/>}
            {importing?"Importing videos…":"Import YouTube channel"}
          </button>
          <p style={{fontSize:10,color:C.sub,margin:"10px 0 0",lineHeight:1.6}}>How to get an API key: <a href="https://console.cloud.google.com" target="_blank" rel="noopener noreferrer" style={{color:C.blue}}>console.cloud.google.com</a> → Create project → Enable "YouTube Data API v3" → Credentials → Create API key.</p>
        </div>

        {/* Other platforms */}
        {[{name:"TikTok",icon:Music2,color:C.teal,note:"TikTok Display API requires business account and app approval through TikTok for Developers. Manual import available now."},
          {name:"Instagram",icon:Instagram,color:C.pink,note:"Instagram Graph API requires a Facebook Business account and Meta app review. Manual import available now."},
          {name:"Facebook",icon:Facebook,color:C.blue,note:"Facebook Graph API access requires Meta Business Suite and app approval. Manual import available now."}].map(p=>(<div key={p.name} style={{background:C.panel2,border:`1px solid ${C.line}`,borderRadius:11,padding:14,marginBottom:10,display:"flex",gap:12,alignItems:"flex-start"}}>
          <p.icon size={17} color={p.color}/>
          <div><div style={{fontSize:13,fontWeight:700,marginBottom:4}}>{p.name}<Tag color={C.sub} style={{marginLeft:8}}>Manual import</Tag></div><p style={{margin:0,fontSize:11,color:C.sub,lineHeight:1.6}}>{p.note}</p></div>
        </div>))}

        <button onClick={onClose} style={{...btn(false),width:"100%",justifyContent:"center",marginTop:6}}>Done</button>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════
   PIPELINE PAGE
════════════════════════════════════════════ */
function PipelinePage({items,setItems,onBack}){
  const [filter,setFilter]=useState("All");
  const move=(id,dir)=>setItems(prev=>prev.map(it=>it.id===id?{...it,stage:STAGES[Math.max(0,Math.min(STAGES.length-1,STAGES.indexOf(it.stage)+dir))]}:it));
  const filtered=items.filter(it=>filter==="All"||it.priority===filter);
  return(
    <div style={{background:C.bg,color:C.ink,fontFamily:sans,minHeight:"100vh"}}>
      <header style={{borderBottom:`1px solid ${C.line}`,background:C.bg+"EE",backdropFilter:"blur(12px)",position:"sticky",top:0,zIndex:20}}><div style={{maxWidth:1500,margin:"0 auto",padding:"12px 24px",display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}><button onClick={onBack} style={btn(false)}><ArrowLeft size={12}/> Dashboard</button><div style={{flex:1,fontSize:9,letterSpacing:2,textTransform:"uppercase",color:C.gold,fontFamily:mono,fontWeight:600}}>Content Pipeline</div><div style={{display:"flex",gap:6}}>{["All","critical","high","medium","low"].map(f=>(<button key={f} onClick={()=>setFilter(f)} style={{padding:"4px 9px",borderRadius:6,fontSize:10,cursor:"pointer",border:`1px solid ${filter===f?PRIO_COL[f]||C.amber:C.line}`,background:filter===f?(PRIO_COL[f]||C.amber)+"22":C.panel,color:filter===f?PRIO_COL[f]||C.amber:C.sub,textTransform:"capitalize"}}>{f}</button>))}</div></div></header>
      <main style={{padding:"20px 24px",overflowX:"auto"}}><div style={{display:"grid",gridTemplateColumns:`repeat(${STAGES.length},270px)`,gap:12,minWidth:1400}}>
        {STAGES.map(stage=>{const stageItems=filtered.filter(it=>it.stage===stage);return(<div key={stage}><div style={{display:"flex",alignItems:"center",gap:7,marginBottom:10}}><div style={{fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:1,color:C.sub}}>{stage}</div><span style={{fontSize:9,background:C.panel,border:`1px solid ${C.line}`,borderRadius:20,padding:"2px 6px",color:C.sub,fontFamily:mono}}>{stageItems.length}</span></div>
        <div style={{display:"flex",flexDirection:"column",gap:9,minHeight:180}}>
          {stageItems.map(it=>(<div key={it.id} style={{background:C.panel,border:`1px solid ${it.priority==="critical"?C.red+"55":C.line}`,borderRadius:11,padding:13}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:7,gap:7}}><Tag color={PRIO_COL[it.priority]||C.sub}>{it.priority}</Tag><span style={{fontSize:9,color:C.sub,fontFamily:mono}}>{it.due}</span></div><div style={{fontSize:13,fontWeight:600,marginBottom:7,lineHeight:1.4}}>{it.title}</div><div style={{display:"flex",gap:5,marginBottom:7,flexWrap:"wrap"}}><Tag color={PLAT[it.platform]?.color||C.sub}>{it.platform}</Tag><Tag color={C.sub}>{it.type}</Tag></div>{it.notes&&<p style={{margin:"0 0 9px",fontSize:11,color:C.sub,lineHeight:1.55}}>{it.notes}</p>}{it.fix&&<div style={{margin:"0 0 9px",background:"#2A1D0A",border:`1px solid ${C.amber}30`,borderRadius:7,padding:"7px 9px"}}><div style={{fontSize:8,textTransform:"uppercase",letterSpacing:1,color:C.amber,marginBottom:2}}>Fix</div><p style={{margin:0,fontSize:10,color:C.amber,lineHeight:1.5}}>{it.fix}</p></div>}<div style={{display:"flex",gap:5}}>{STAGES.indexOf(it.stage)>0&&<button onClick={()=>move(it.id,-1)} style={{flex:1,padding:"4px 0",borderRadius:6,border:`1px solid ${C.line}`,background:C.panel2,color:C.sub,fontSize:10,cursor:"pointer"}}>← Back</button>}{STAGES.indexOf(it.stage)<STAGES.length-1&&<button onClick={()=>move(it.id,1)} style={{flex:1,padding:"4px 0",borderRadius:6,border:`1px solid ${C.amber}`,background:"#2A1D0A",color:C.amber,fontSize:10,cursor:"pointer"}}>Advance →</button>}</div></div>))}
        </div></div>);})}
      </div></main>
    </div>
  );
}

/* ════════════════════════════════════════════
   ROADMAP PAGE (condensed)
════════════════════════════════════════════ */
function RoadmapPage({onBack}){
  const [tab,setTab]=useState("plan");
  const projData=ROADMAP_WEEKS.map(w=>({w:`W${w.w}`,target:w.views,dates:w.dates}));
  const quotaData=ROADMAP_WEEKS.slice(0,12).map(w=>({w:w.dates.split("–")[0].slice(0,6),TikTok:w.quotas.TikTok,Instagram:w.quotas.Instagram,YouTube:w.quotas.YouTube,Facebook:w.quotas.Facebook}));
  return(
    <div style={{background:C.bg,color:C.ink,fontFamily:sans,minHeight:"100vh"}}>
      <header style={{borderBottom:`1px solid ${C.line}`,background:C.bg+"EE",backdropFilter:"blur(12px)",position:"sticky",top:0,zIndex:20}}><div style={{maxWidth:1200,margin:"0 auto",padding:"12px 24px",display:"flex",alignItems:"center",gap:12}}><button onClick={onBack} style={btn(false)}><ArrowLeft size={12}/> Dashboard</button><div style={{flex:1,fontSize:9,letterSpacing:2,textTransform:"uppercase",color:C.gold,fontFamily:mono,fontWeight:600}}>Growth Roadmap · 22 Weeks to IS61</div><div style={{fontSize:10,color:C.amber,fontFamily:mono}}>{daysTo()} days until conference</div></div></header>
      <div style={{borderBottom:`1px solid ${C.line}`,background:C.panel,overflowX:"auto"}}><div style={{display:"flex",padding:"0 24px",maxWidth:1200,margin:"0 auto"}}>{[["plan","Week Plan"],["quotas","Quotas"],["projections","Projections"],["now","This Week"]].map(([id,l])=>(<button key={id} onClick={()=>setTab(id)} style={{padding:"12px 16px",border:"none",background:"none",cursor:"pointer",fontSize:12,fontWeight:600,fontFamily:sans,color:tab===id?C.amber:C.sub,borderBottom:`2px solid ${tab===id?C.amber:"transparent"}`}}>{l}</button>))}</div></div>
      <main style={{maxWidth:1200,margin:"0 auto",padding:"24px"}}>
        {tab==="plan"&&<div style={{display:"grid",gap:7}}>{ROADMAP_WEEKS.map(w=>(<div key={w.w} style={{background:w.w===1?"#1A1208":w.phase==="conf"?"#1A1408":C.panel,border:`1px solid ${w.w===1?C.amber+"66":w.phase==="conf"?C.gold+"44":C.line}`,borderRadius:11,padding:"13px 16px",display:"grid",gridTemplateColumns:"80px 1fr auto",gap:14,alignItems:"start"}}><div><div style={{fontFamily:mono,fontSize:10,color:C.sub}}>W{w.w}</div><div style={{fontSize:10,color:C.sub}}>{w.dates}</div><div style={{marginTop:5}}><Tag color={PHASE_COL[w.phase]||C.sub}>{w.phase}</Tag></div></div><div><div style={{fontSize:13,fontWeight:700,marginBottom:3,color:w.phase==="conf"?C.gold:C.ink}}>{w.label}</div><div style={{fontSize:11,color:C.sub,marginBottom:5,lineHeight:1.5}}>{w.focus}</div><div style={{fontSize:11,color:C.amber}}>→ {w.milestone}</div></div><div style={{textAlign:"right",minWidth:80}}><div style={{fontFamily:mono,fontSize:14,fontWeight:700,color:w.phase==="conf"?C.gold:C.amber}}>{fmt(w.views)}</div><div style={{fontSize:8,color:C.sub,textTransform:"uppercase",letterSpacing:1}}>cumulative views</div><div style={{marginTop:4,display:"flex",gap:3,justifyContent:"flex-end",flexWrap:"wrap"}}>{Object.entries(w.quotas).filter(([,v])=>v>0).map(([p,v])=>(<span key={p} style={{fontSize:8,fontFamily:mono,color:PLAT[p]?.color||C.sub}}>{p.slice(0,2)}:{v}</span>))}</div></div></div>))}</div>}
        {tab==="quotas"&&<div><Panel style={{padding:16,marginBottom:16}}><h3 style={{fontFamily:serif,fontSize:15,margin:"0 0 12px"}}>Posts per platform per week (first 12 weeks)</h3><ResponsiveContainer width="100%" height={280}><BarChart data={quotaData}><CartesianGrid stroke={C.line} vertical={false}/><XAxis dataKey="w" tick={{fontSize:9,fill:C.sub}}/><YAxis tick={{fontSize:9,fill:C.sub}}/><Tooltip contentStyle={{background:C.panel,border:`1px solid ${C.line}`,color:C.ink}}/><Legend wrapperStyle={{fontSize:10}}/><Bar dataKey="TikTok" stackId="a" fill={PLAT.TikTok.color}/><Bar dataKey="Instagram" stackId="a" fill={PLAT.Instagram.color}/><Bar dataKey="YouTube" stackId="a" fill={PLAT.YouTube.color}/><Bar dataKey="Facebook" stackId="a" fill={PLAT.Facebook.color} radius={[3,3,0,0]}/></BarChart></ResponsiveContainer></Panel></div>}
        {tab==="projections"&&<div><Panel style={{padding:16,marginBottom:16}}><h3 style={{fontFamily:serif,fontSize:15,margin:"0 0 12px"}}>Cumulative view projection to IS61 conference</h3><ResponsiveContainer width="100%" height={300}><LineChart data={projData}><CartesianGrid stroke={C.line} vertical={false}/><XAxis dataKey="w" tick={{fontSize:9,fill:C.sub}}/><YAxis tick={{fontSize:9,fill:C.sub}} tickFormatter={fmt}/><Tooltip contentStyle={{background:C.panel,border:`1px solid ${C.line}`,color:C.ink}} formatter={v=>[fmt(v),"Cumulative views"]}/><ReferenceLine x="W21" stroke={C.gold} strokeDasharray="4 4" label={{value:"IS61",fill:C.gold,fontSize:10}}/><ReferenceLine y={100000} stroke={C.green} strokeDasharray="4 4" label={{value:"100k goal",fill:C.green,fontSize:10,position:"insideTopRight"}}/><Line type="monotone" dataKey="target" stroke={C.amber} strokeWidth={2} dot={false}/></LineChart></ResponsiveContainer></Panel><div style={{display:"grid",gap:9}}>{[["Origin Story TikTok (Sept 14)","Highest-probability viral asset. 60s raw video of 1997 confrontation. One clip = potential 20–50k views."],["Simultaneous YouTube+Facebook stream","Every session streamed to both platforms doubles live view count. Set up StreamYard by Oct 15."],["Same-night clip posting","Clip each session within 2 hours of ending. The emotional window closes by morning."],["Cross-promotion partners","5 spiritual warfare/deliverance accounts with 10k+ followers. One repost = 10k overnight."]].map(([t,d])=>(<Panel key={t} style={{padding:13}}><strong style={{fontSize:13}}>{t}</strong><p style={{margin:"5px 0 0",fontSize:12,color:C.sub,lineHeight:1.6}}>{d}</p></Panel>))}</div></div>}
        {tab==="now"&&<div><div style={{background:"#1A0E02",border:`1px solid ${C.amber}55`,borderRadius:13,padding:"18px 22px",marginBottom:20}}><div style={{fontSize:9,color:C.amber,textTransform:"uppercase",letterSpacing:2,fontFamily:mono,marginBottom:8}}>This week · June 14–20 · Phase: Creative Prep</div><p style={{color:C.sub,fontSize:14,lineHeight:1.75,margin:"0 0 16px"}}>No posts go live yet. Build everything before a single post goes out — inconsistent assets early means re-doing work later.</p><div style={{display:"grid",gap:9}}>{[{t:"Script the 60s origin story",p:"Critical",d:"Every word = one second. Draft, read aloud, time it, cut until it's exactly 60s. The entire campaign runs on this video.",c:C.red},{t:"Lock the design system",p:"Critical",d:"One set of colors, fonts, and templates. Every post for 20 weeks uses this system. 2 hours now saves 20 hours later.",c:C.red},{t:"Set up StreamYard",p:"Critical",d:"Create account, connect YouTube + Facebook, run a test stream. Conference week has no room for tech problems.",c:C.red},{t:"Brief the team",p:"High",d:"Who posts TikTok? Who cuts clips? Who manages Stories? Who replies to comments? Define it before Week 2.",c:C.amber},{t:"Start cross-promotion outreach",p:"High",d:"Email 3 deliverance/warfare ministries with 10k+ followers. Personal outreach, not mass mail. Build relationship now.",c:C.amber}].map(item=>(<div key={item.t} style={{background:C.panel2,border:`1px solid ${C.line}`,borderRadius:9,padding:"12px 14px",display:"flex",gap:12,alignItems:"flex-start"}}><Tag color={item.c}>{item.p}</Tag><div><strong style={{fontSize:13}}>{item.t}</strong><p style={{margin:"4px 0 0",fontSize:12,color:C.sub,lineHeight:1.55}}>{item.d}</p></div></div>))}</div></div></div>}
      </main>
    </div>
  );
}

/* ════════════════════════════════════════════
   REMAINING PAGES (generating, plan, editor, campaign)
════════════════════════════════════════════ */
function GeneratingPage(){const cvRef=useRef(null);const animRef=useRef(null);const [dots,setDots]=useState(".");useEffect(()=>{const id=setInterval(()=>setDots(d=>d.length>=3?".":d+"."),450);return()=>clearInterval(id);},[]);useEffect(()=>{const cv=cvRef.current;if(!cv)return;const resize=()=>{cv.width=cv.offsetWidth;cv.height=cv.offsetHeight;};resize();window.addEventListener("resize",resize);const ctx=cv.getContext("2d");const W=()=>cv.width,H=()=>cv.height;const particles=Array.from({length:90},(_,i)=>({x:Math.random()*800,y:700+Math.random()*200,vx:(Math.random()-.5)*1.8,vy:-(Math.random()*2.2+.8),size:Math.random()*10+2,life:Math.random()*80,maxLife:Math.random()*90+50,spark:i%3===0}));function drawFrame(){ctx.clearRect(0,0,W(),H());ctx.fillStyle=C.bg;ctx.fillRect(0,0,W(),H());const grd=ctx.createRadialGradient(W()/2,H(),0,W()/2,H(),W()*.7);grd.addColorStop(0,"rgba(232,100,10,.2)");grd.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=grd;ctx.fillRect(0,0,W(),H());particles.forEach(p=>{p.x+=p.vx+Math.sin(p.life*.09)*.9;p.y+=p.vy;p.life++;if(p.life>p.maxLife||p.y<-20){p.x=W()*.15+Math.random()*W()*.7;p.y=H()+10;p.life=0;p.maxLife=Math.random()*90+50;p.vy=-(Math.random()*2.5+.8);p.vx=(Math.random()-.5)*1.8;}const r=p.life/p.maxLife;ctx.globalAlpha=Math.sin(r*Math.PI)*(p.spark?0.9:0.65);ctx.beginPath();if(p.spark)ctx.arc(p.x,p.y,p.size*(1-r*.4),0,Math.PI*2);else ctx.ellipse(p.x,p.y,p.size*.5,p.size,0,0,Math.PI*2);ctx.fillStyle=`rgb(255,${Math.round(80+r*120)},0)`;ctx.fill();});ctx.globalAlpha=1;animRef.current=requestAnimationFrame(drawFrame);}animRef.current=requestAnimationFrame(drawFrame);return()=>{cancelAnimationFrame(animRef.current);window.removeEventListener("resize",resize);};},[]);return(<div style={{position:"fixed",inset:0,background:C.bg,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",fontFamily:sans}}><canvas ref={cvRef} style={{position:"absolute",inset:0,width:"100%",height:"100%"}}/><div style={{position:"relative",textAlign:"center",zIndex:1,padding:"0 24px"}}><Shield size={52} color={C.amber} style={{filter:"drop-shadow(0 0 28px rgba(232,134,10,.95))",marginBottom:24}}/><h1 style={{fontFamily:serif,fontSize:38,color:C.ink,margin:"0 0 14px"}}>Analyzing GT Media</h1><p style={{color:C.sub,fontSize:16,margin:"0 0 6px"}}>Spiritual warfare content strategy in progress</p><p style={{color:C.amber,fontSize:14,fontFamily:mono,margin:"16px 0 0"}}>Processing analytics{dots}</p></div></div>);}

function PlanPage({data,byType,onBack,onEditor}){const [openId,setOpen]=useState(null);const impCol={high:C.red,medium:C.gold,low:C.sub};const vrdCol={strong:C.green,steady:C.gold,underperforming:C.red};if(!data)return(<div style={{background:C.bg,color:C.ink,minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:sans}}><div style={{textAlign:"center"}}><p style={{color:C.sub,marginBottom:14}}>No plan data.</p><button onClick={onBack} style={btn(true)}>Go back</button></div></div>);return(<div style={{background:C.bg,color:C.ink,fontFamily:sans,minHeight:"100vh"}}><header style={{borderBottom:`1px solid ${C.line}`,background:C.bg+"EE",backdropFilter:"blur(12px)",position:"sticky",top:0,zIndex:20}}><div style={{maxWidth:1100,margin:"0 auto",padding:"12px 24px",display:"flex",alignItems:"center",justifyContent:"space-between",gap:10}}><button onClick={onBack} style={btn(false)}><ArrowLeft size={12}/> Dashboard</button><div style={{fontSize:9,letterSpacing:2,textTransform:"uppercase",color:C.gold,fontFamily:mono,fontWeight:600}}>AI Media Plan</div><button onClick={onEditor} style={btn(true)}><Film size={12}/> Open editor</button></div></header><main style={{maxWidth:1100,margin:"0 auto",padding:"30px 24px"}}><div style={{textAlign:"center",marginBottom:40}}><div style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:130,height:130,borderRadius:"50%",border:`4px solid ${scoreColor(data.score)}`,background:`${scoreColor(data.score)}18`,marginBottom:14}}><span style={{fontFamily:mono,fontSize:54,fontWeight:700,color:scoreColor(data.score),letterSpacing:-4}}>{data.score}</span></div><div style={{fontSize:10,color:C.sub,textTransform:"uppercase",letterSpacing:2,marginBottom:7}}>Media health score</div><h2 style={{fontFamily:serif,fontSize:24,margin:"0 0 10px"}}>{data.headline}</h2><p style={{color:C.sub,maxWidth:600,margin:"0 auto",lineHeight:1.75,fontSize:14}}>{data.diagnosis}</p></div>{data.contentTypeInsights?.length&&(<div style={{marginBottom:30}}><Sect>Content type insights</Sect><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(210px,1fr))",gap:9}}>{data.contentTypeInsights.map((t,i)=>(<Panel key={i} style={{padding:13}}><div style={{marginBottom:6}}><Tag color={TYPE_COLORS[t.type]||C.sub}>{t.type}</Tag></div><p style={{margin:"0 0 5px",fontSize:13}}>{t.verdict}</p><p style={{margin:0,fontSize:12,color:C.amber}}>→ {t.recommendation}</p></Panel>))}</div></div>)}<Sect>Platforms</Sect><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:11,marginBottom:28}}>{data.platforms?.map(p=>{const Icon=PLAT[p.name]?.icon||Globe;return(<div key={p.name} style={{background:C.panel,border:`1px solid ${C.line}`,borderRadius:13,padding:16}}><div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:9}}><div style={{display:"flex",alignItems:"center",gap:7}}><Icon size={16} color={PLAT[p.name]?.color||C.amber}/><strong style={{fontSize:13}}>{p.name}</strong></div><span style={{fontFamily:mono,fontSize:20,fontWeight:700,color:scoreColor(p.score)}}>{p.score}</span></div><Tag color={vrdCol[p.verdict]}>{p.verdict}</Tag><div style={{marginTop:9}}>{p.pros?.map((s,i)=><div key={i} style={{fontSize:11,color:C.sub,marginBottom:2,display:"flex",gap:5}}><span style={{color:C.green}}>✓</span>{s}</div>)}{p.cons?.map((s,i)=><div key={i} style={{fontSize:11,color:C.sub,marginBottom:2,display:"flex",gap:5}}><span style={{color:C.red}}>✗</span>{s}</div>)}<div style={{marginTop:9,background:"#2A1D0A",border:`1px solid ${C.amber}30`,borderRadius:7,padding:"6px 9px",fontSize:11,color:C.amber}}>→ {p.topAction}</div></div></div>);})}
</div><Sect>Videos</Sect><div style={{marginBottom:28}}>{data.videos?.map(v=>{const isOpen=openId===v.id;const Icon=PLAT[v.platform]?.icon||Film;return(<div key={v.id} style={{border:`1px solid ${C.line}`,borderRadius:11,marginBottom:7,overflow:"hidden",background:C.panel}}><button onClick={()=>setOpen(isOpen?null:v.id)} style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"12px 16px",background:"none",border:"none",cursor:"pointer",color:C.ink,textAlign:"left"}}><Icon size={14} color={PLAT[v.platform]?.color||C.amber}/><span style={{flex:1,fontSize:13,fontWeight:600}}>{v.platform} — {v.title}</span><span style={{fontFamily:mono,fontWeight:700,color:scoreColor(v.score),fontSize:14,marginRight:5}}>{v.score}</span>{isOpen?<ChevronUp size={14} color={C.sub}/>:<ChevronDown size={14} color={C.sub}/>}</button>{isOpen&&(<div style={{padding:"4px 16px 16px",borderTop:`1px solid ${C.line}`}}>{v.issues?.length&&(<div style={{marginTop:12}}><div style={{fontSize:9,textTransform:"uppercase",letterSpacing:1,color:C.sub,marginBottom:7}}>Issues</div><div style={{display:"grid",gap:7}}>{v.issues.map((iss,i)=>(<div key={i} style={{background:"#1E1510",border:`1px solid ${C.line}`,borderRadius:8,padding:11}}><div style={{display:"flex",gap:6,alignItems:"center",marginBottom:4}}><Tag color={impCol[iss.severity]}>{iss.severity}</Tag><strong style={{fontSize:12}}>{iss.title}</strong></div><p style={{fontSize:11,color:C.sub,margin:"0 0 6px",lineHeight:1.5}}>{iss.description}</p><div style={{background:"#2A1D0A",border:`1px solid ${C.amber}30`,borderRadius:6,padding:"6px 9px",fontSize:11,color:C.amber}}>💡 {iss.fix}</div></div>))}</div></div>)}{v.strengths?.length&&(<div style={{marginTop:12}}><div style={{fontSize:9,textTransform:"uppercase",letterSpacing:1,color:C.sub,marginBottom:6}}>Strengths</div>{v.strengths.map((s,i)=>(<div key={i} style={{display:"flex",gap:6,fontSize:12,marginBottom:4}}><span style={{color:C.green}}>✓</span>{s}</div>))}</div>)}<button onClick={onEditor} style={{...btn(true),marginTop:12,fontSize:11}}><Scissors size={12}/> Edit</button></div>)}</div>);})}</div><Sect>Priorities</Sect><div style={{display:"grid",gap:8,marginBottom:28}}>{data.priorities?.map((p,i)=>(<div key={i} style={{display:"flex",gap:12,background:C.panel,border:`1px solid ${C.line}`,borderRadius:10,padding:"12px 15px"}}><span style={{fontFamily:mono,fontSize:10,color:C.sub,marginTop:2}}>0{i+1}</span><div style={{flex:1}}><div style={{display:"flex",alignItems:"center",gap:8,marginBottom:3,flexWrap:"wrap"}}><strong style={{fontSize:13}}>{p.title}</strong><Tag color={impCol[p.impact]}>{p.impact}</Tag><span style={{fontSize:10,color:C.sub}}>{p.timeframe}</span></div><p style={{margin:0,fontSize:12,color:C.sub,lineHeight:1.5}}>{p.why}</p></div></div>))}</div>{data.contentIdeas?.length&&(<div style={{marginBottom:28}}><Sect>Content ideas</Sect><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:8}}>{data.contentIdeas.map((idea,i)=>(<div key={i} style={{background:"#2A1D0A",border:`1px solid ${C.amber}30`,borderRadius:9,padding:"10px 13px",fontSize:12}}><span style={{color:C.amber,marginRight:5}}>✦</span>{idea}</div>))}</div></div>)}{data.postingPlan&&<Panel style={{padding:16,marginBottom:28}}><Sect style={{fontSize:16,marginBottom:8}}>Posting schedule</Sect><p style={{margin:0,color:C.sub,lineHeight:1.75,fontSize:13}}>{data.postingPlan}</p></Panel>}</main></div>);}

function EditorPage({plan,onBack}){const [videoUrl,setUrl]=useState(null);const [analyzing,setAnal]=useState(false);const [analysis,setAnal2]=useState(null);const [analErr,setAErr]=useState(null);const [trimS,setTrimS]=useState(0);const [trimE,setTrimE]=useState(100);const [exporting,setExp]=useState(false);const [expPct,setExpPct]=useState(0);const [expUrl,setExpUrl]=useState(null);const [drag,setDrag]=useState(false);const videoRef=useRef(null);const canvasRef=useRef(null);const handleFile=file=>{if(!file||!file.type.startsWith("video/"))return;setUrl(URL.createObjectURL(file));setAnal2(null);setAErr(null);setExpUrl(null);setTrimS(0);setTrimE(100);};async function analyze(){const v=videoRef.current;if(!v?.duration)return;setAnal(true);setAErr(null);const cv=document.createElement("canvas");cv.width=640;cv.height=360;const ctx=cv.getContext("2d");const frames=[];for(const t of[.03,.15,.3,.5,.7,.9]){v.currentTime=v.duration*t;await new Promise(r=>{const to=setTimeout(r,1200);v.addEventListener("seeked",()=>{clearTimeout(to);r();},{once:true});});ctx.drawImage(v,0,0,640,360);frames.push({sec:Math.round(v.duration*t),b64:cv.toDataURL("image/jpeg",.65).split(",")[1]});}v.currentTime=0;const content=[{type:"text",text:`${GT_CTX}\n\nAnalyze these frames (${Math.round(v.duration)}s video). Return ONLY JSON:\n{"hookScore":<0-10>,"overallGrade":"<A+|A|B+|B|C+|C|D|F>","hookFeedback":"<3-4 sentences>","autoEditSummary":"<2-3 sentences>","trimStart":<sec or 0>,"trimEnd":<0=keep>,"deadZones":[[s,e]],"issues":[{"time":"<M:SS>","issue":"<text>","fix":"<text>","severity":"high|medium|low"}],"strengths":["<text>"],"platformCuts":{"tiktok":"<recommendation>","instagram":"<recommendation>","youtube":"<recommendation>"},"captionSuggestions":["<hook>","<hook>"],"thumbnailTime":<sec>}`},...frames.map(f=>({type:"image",source:{type:"base64",media_type:"image/jpeg",data:f.b64}})),{type:"text",text:`Timestamps: ${frames.map(f=>f.sec+"s").join(", ")}. GT spiritual warfare content.`}];try{const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-6",max_tokens:1200,messages:[{role:"user",content}]})});if(!res.ok)throw new Error(`API ${res.status}. Retry.`);const json=await res.json();const text=(json.content||[]).filter(b=>b.type==="text").map(b=>b.text).join("");if(!text)throw new Error("Empty response. Retry.");const result=safeParseJSON(text);setAnal2(result);if(result.trimStart>0)setTrimS((result.trimStart/v.duration)*100);setTrimE(result.trimEnd>0?(result.trimEnd/v.duration)*100:100);}catch(e){setAErr(e.message||"Analysis failed.");}finally{setAnal(false);}};async function doExport(){const v=videoRef.current;const cv=canvasRef.current;if(!v||!cv)return;setExp(true);setExpPct(0);setExpUrl(null);const dur=v.duration;const t0=(trimS/100)*dur,t1=(trimE/100)*dur;cv.width=v.videoWidth||1280;cv.height=v.videoHeight||720;const ctx=cv.getContext("2d");const vStream=cv.captureStream(30);let stream=vStream;try{const a=v.captureStream();const at=a.getAudioTracks();if(at.length)stream=new MediaStream([...vStream.getTracks(),...at]);}catch(_){}const mime=MediaRecorder.isTypeSupported("video/webm;codecs=vp9")?"video/webm;codecs=vp9":"video/webm";const rec=new MediaRecorder(stream,{mimeType:mime});const chunks=[];rec.ondataavailable=e=>{if(e.data.size>0)chunks.push(e.data);};rec.onstop=()=>{setExpUrl(URL.createObjectURL(new Blob(chunks,{type:"video/webm"})));setExp(false);setExpPct(100);};v.currentTime=t0;await new Promise(r=>{const to=setTimeout(r,600);v.addEventListener("seeked",()=>{clearTimeout(to);r();},{once:true});});rec.start(200);const draw=()=>{if(v.ended||v.currentTime>=t1){v.pause();rec.stop();return;}ctx.drawImage(v,0,0,cv.width,cv.height);setExpPct(Math.min(99,Math.round(((v.currentTime-t0)/(t1-t0))*100)));requestAnimationFrame(draw);};v.addEventListener("playing",()=>requestAnimationFrame(draw),{once:true});v.play();};const dur=videoRef.current?.duration||0;const gCol=g=>g?.startsWith("A")?C.green:g?.startsWith("B")?C.gold:g?.startsWith("C")?C.amber:C.red;const sevCol={high:C.red,medium:C.gold,low:C.sub};return(<div style={{background:C.bg,color:C.ink,fontFamily:sans,minHeight:"100vh"}}><header style={{borderBottom:`1px solid ${C.line}`,background:C.bg+"EE",backdropFilter:"blur(12px)",position:"sticky",top:0,zIndex:20}}><div style={{maxWidth:1240,margin:"0 auto",padding:"12px 24px",display:"flex",alignItems:"center",justifyContent:"space-between",gap:10}}><button onClick={onBack} style={btn(false)}><ArrowLeft size={12}/> Back</button><div style={{fontSize:9,letterSpacing:2,textTransform:"uppercase",color:C.gold,fontFamily:mono,fontWeight:600}}>Video Editor</div><div/></div></header><main style={{maxWidth:1240,margin:"0 auto",padding:"20px",display:"grid",gridTemplateColumns:videoUrl?"1fr 360px":"1fr",gap:16,alignItems:"start"}}><div>{!videoUrl?(<div onDrop={e=>{e.preventDefault();setDrag(false);handleFile(e.dataTransfer.files[0]);}} onDragOver={e=>{e.preventDefault();setDrag(true);}} onDragLeave={()=>setDrag(false)} onClick={()=>{const i=document.createElement("input");i.type="file";i.accept="video/*";i.onchange=e=>handleFile(e.target.files[0]);i.click();}} style={{border:`2px dashed ${drag?C.amber:C.line}`,borderRadius:13,padding:"60px 20px",textAlign:"center",cursor:"pointer",background:drag?"#2A1D0A":C.panel,transition:"all .2s"}}><Upload size={40} color={C.amber} style={{marginBottom:14}}/><h3 style={{fontFamily:serif,fontSize:21,margin:"0 0 7px"}}>Upload conference video</h3><p style={{color:C.sub,fontSize:13,margin:0}}>MP4, MOV, WebM</p></div>):(<div><div style={{background:"#000",borderRadius:11,overflow:"hidden",marginBottom:11,border:`1px solid ${C.line}`}}><video ref={videoRef} src={videoUrl} controls style={{width:"100%",display:"block",maxHeight:420}}/></div><Panel style={{padding:13,marginBottom:11}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}><h3 style={{margin:0,fontSize:12,fontWeight:700}}>Trim timeline</h3>{dur>0&&<span style={{fontSize:10,color:C.sub,fontFamily:mono}}>{ms(Math.round((trimS/100)*dur))} → {ms(Math.round((trimE/100)*dur))}</span>}</div><div style={{position:"relative",height:42,borderRadius:7,background:"#09080A",border:`1px solid ${C.line}`,marginBottom:8,overflow:"hidden",userSelect:"none"}}>{dur>0&&analysis?.deadZones?.map(([s,e],i)=>(<div key={i} style={{position:"absolute",left:`${(s/dur)*100}%`,width:`${Math.max(1,((e-s)/dur)*100)}%`,top:0,bottom:0,background:"rgba(217,79,42,.28)",borderLeft:`2px solid ${C.red}`,borderRight:`2px solid ${C.red}`}}/>))}<div style={{position:"absolute",left:`${trimS}%`,width:`${trimE-trimS}%`,top:0,bottom:0,background:"rgba(232,134,10,.15)",border:`1px solid ${C.amber}44`}}/>{dur>0&&analysis?.thumbnailTime&&<div style={{position:"absolute",left:`${(analysis.thumbnailTime/dur)*100}%`,top:0,bottom:0,width:2,background:C.green,zIndex:2}}/>}<div style={{position:"absolute",left:`${trimS}%`,top:0,bottom:0,width:6,background:C.amber,cursor:"ew-resize",transform:"translateX(-3px)",zIndex:3}} onMouseDown={e=>{e.preventDefault();const bar=e.currentTarget.parentElement;const mv=ev=>{const r=bar.getBoundingClientRect();setTrimS(Math.max(0,Math.min((ev.clientX-r.left)/r.width*100,trimE-2)));};const up=()=>{window.removeEventListener("mousemove",mv);window.removeEventListener("mouseup",up);};window.addEventListener("mousemove",mv);window.addEventListener("mouseup",up);}}/><div style={{position:"absolute",left:`${trimE}%`,top:0,bottom:0,width:6,background:C.amber,cursor:"ew-resize",transform:"translateX(-3px)",zIndex:3}} onMouseDown={e=>{e.preventDefault();const bar=e.currentTarget.parentElement;const mv=ev=>{const r=bar.getBoundingClientRect();setTrimE(Math.max(trimS+2,Math.min((ev.clientX-r.left)/r.width*100,100)));};const up=()=>{window.removeEventListener("mousemove",mv);window.removeEventListener("mouseup",up);};window.addEventListener("mousemove",mv);window.addEventListener("mouseup",up);}}/></div></Panel><div style={{display:"flex",gap:7,flexWrap:"wrap",marginBottom:11}}><button onClick={analyze} disabled={analyzing} style={{...btn(false),opacity:analyzing?0.7:1}}>{analyzing?<RefreshCw size={12} className="spin"/>:<BarChart2 size={12}/>}{analyzing?"Analyzing…":"Analyze"}</button><button onClick={doExport} disabled={exporting} style={{...btn(true),opacity:exporting?0.7:1}}>{exporting?<RefreshCw size={12} className="spin"/>:<Scissors size={12}/>}{exporting?`${expPct}%`:"Export"}</button>{expUrl&&<a href={expUrl} download={`gt-${Date.now()}.webm`} style={{textDecoration:"none"}}><button style={{...btn(false),borderColor:C.green,color:C.green}}><Download size={12}/> Download</button></a>}</div>{exporting&&<Panel style={{padding:11,marginBottom:11}}><div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:C.sub,marginBottom:6}}><span>Exporting…</span><span style={{fontFamily:mono,color:C.amber}}>{expPct}%</span></div><div style={{height:4,background:C.line,borderRadius:2}}><div style={{height:"100%",width:`${expPct}%`,background:C.amber,borderRadius:2}}/></div></Panel>}{expUrl&&!exporting&&<div style={{background:"#0D1E10",border:`1px solid ${C.green}44`,borderRadius:8,padding:10,marginBottom:10,display:"flex",gap:8,alignItems:"center"}}><CheckCircle2 size={14} color={C.green}/><span style={{fontSize:12,color:C.green}}>Export complete — ready to download</span></div>}{analErr&&<div style={{background:"#1E0A0A",border:`1px solid ${C.red}44`,borderRadius:8,padding:10,color:C.red,fontSize:12}}>{analErr}</div>}</div>)}</div>{videoUrl&&(<div>{!analysis&&!analyzing&&<Panel style={{padding:20,textAlign:"center"}}><BarChart2 size={28} color={C.amber} style={{marginBottom:9}}/><h3 style={{fontFamily:serif,fontSize:15,margin:"0 0 6px"}}>AI Frame Analysis</h3><p style={{color:C.sub,fontSize:12,margin:0}}>Analyze to get hook score, dead zones, platform cuts.</p></Panel>}{analyzing&&<Panel style={{padding:20,textAlign:"center"}}><RefreshCw size={28} color={C.amber} className="spin" style={{marginBottom:9}}/><p style={{color:C.sub,fontSize:12}}>Extracting frames…</p></Panel>}{analysis&&<div style={{display:"grid",gap:10}}><Panel style={{padding:15}}><div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}><h3 style={{fontFamily:serif,fontSize:15,margin:0}}>Grade</h3><span style={{fontFamily:mono,fontSize:38,fontWeight:700,color:gCol(analysis.overallGrade)}}>{analysis.overallGrade}</span></div><div style={{display:"flex",alignItems:"center",gap:7,marginBottom:10}}><span style={{fontSize:10,color:C.sub,whiteSpace:"nowrap"}}>Hook</span><div style={{flex:1,height:4,background:C.line,borderRadius:2}}><div style={{height:"100%",width:`${(analysis.hookScore/10)*100}%`,background:C.amber,borderRadius:2}}/></div><span style={{fontFamily:mono,fontSize:10,color:C.amber}}>{analysis.hookScore}/10</span></div><p style={{margin:0,fontSize:11,color:C.sub,lineHeight:1.6}}>{analysis.hookFeedback}</p></Panel>{analysis.autoEditSummary&&<div style={{background:"#2A1D0A",border:`1px solid ${C.amber}44`,borderRadius:10,padding:12}}><div style={{fontSize:9,textTransform:"uppercase",letterSpacing:1,color:C.amber,marginBottom:4}}>Auto-edit plan</div><p style={{margin:0,fontSize:11,color:C.ink,lineHeight:1.6}}>{analysis.autoEditSummary}</p></div>}{analysis.issues?.length&&<Panel style={{padding:13}}><div style={{fontSize:9,textTransform:"uppercase",letterSpacing:1,color:C.sub,marginBottom:8}}>Issues</div>{analysis.issues.map((iss,i)=>(<div key={i} style={{borderBottom:i<analysis.issues.length-1?`1px solid ${C.line}`:"none",paddingBottom:8,marginBottom:8}}><div style={{display:"flex",gap:5,alignItems:"center",marginBottom:3,flexWrap:"wrap"}}><Tag color={sevCol[iss.severity]}>{iss.severity}</Tag><span style={{fontSize:9,color:C.sub,fontFamily:mono}}>{iss.time}</span><strong style={{fontSize:11}}>{iss.issue}</strong></div><p style={{margin:0,fontSize:10,color:C.amber}}>→ {iss.fix}</p></div>))}</Panel>}{analysis.captionSuggestions?.length&&<Panel style={{padding:13}}><div style={{fontSize:9,textTransform:"uppercase",letterSpacing:1,color:C.sub,marginBottom:7}}>Caption hooks</div>{analysis.captionSuggestions.map((c,i)=>(<div key={i} style={{background:"#2A1D0A",border:`1px solid ${C.amber}22`,borderRadius:6,padding:"6px 9px",marginBottom:5,fontSize:11,color:C.amber,fontStyle:"italic"}}>"{c}"</div>))}</Panel>}{analysis.platformCuts&&<Panel style={{padding:13}}><div style={{fontSize:9,textTransform:"uppercase",letterSpacing:1,color:C.sub,marginBottom:8}}>Platform cuts</div>{Object.entries(analysis.platformCuts).map(([p,d])=>{const key=p.charAt(0).toUpperCase()+p.slice(1);return(<div key={p} style={{marginBottom:8}}><div style={{fontSize:9,fontWeight:700,textTransform:"uppercase",letterSpacing:.5,marginBottom:2,color:PLAT[key]?.color||C.amber}}>{p}</div><p style={{margin:0,fontSize:10,color:C.sub,lineHeight:1.5}}>{d}</p></div>);})}</Panel>}</div>}</div>)}</main><canvas ref={canvasRef} style={{display:"none"}}/></div>);}

function CampaignPage({onBack,copied,copy}){const days=daysTo();return(<div style={{background:C.bg,color:C.ink,fontFamily:sans,minHeight:"100vh"}}><header style={{borderBottom:`1px solid ${C.line}`,background:C.bg+"EE",backdropFilter:"blur(12px)",position:"sticky",top:0,zIndex:20}}><div style={{maxWidth:1100,margin:"0 auto",padding:"12px 24px",display:"flex",alignItems:"center",gap:10}}><button onClick={onBack} style={btn(false)}><ArrowLeft size={12}/> Dashboard</button><div style={{flex:1,fontSize:9,letterSpacing:2,textTransform:"uppercase",color:C.gold,fontFamily:mono,fontWeight:600}}>IS61 Campaign · Oct 26–30 2026</div></div></header><main style={{maxWidth:1100,margin:"0 auto",padding:"24px"}}><div style={{background:"linear-gradient(135deg,#1A0E02,#0F0B04)",border:`1px solid ${C.amber}44`,borderRadius:16,padding:"22px 24px",marginBottom:22,textAlign:"center"}}><div style={{fontSize:9,color:C.amber,textTransform:"uppercase",letterSpacing:3,fontFamily:mono,marginBottom:8}}>Isaiah 61 · Spiritual Warfare & Deliverance</div><h1 style={{fontFamily:serif,fontSize:"clamp(20px,4vw,34px)",margin:"0 0 8px"}}>Get Free. Stay Free. Help Others Get Free.</h1><p style={{color:C.sub,fontSize:13,fontStyle:"italic",margin:"0 0 18px"}}>October 26–30, 2026 · Church of Glad Tidings · Live Oak, CA · FREE</p><div style={{display:"flex",gap:14,justifyContent:"center",flexWrap:"wrap"}}>{[[days,"Days Out",C.amber],["1,000","In-Person Goal",C.green],["100,000","Online Goal",C.blue],["FREE","Entry Cost",C.gold]].map(([v,l,c])=>(<div key={l}><div style={{fontFamily:mono,fontSize:26,fontWeight:700,color:c}}>{v}</div><div style={{color:C.sub,fontSize:8,textTransform:"uppercase",letterSpacing:1}}>{l}</div></div>))}</div></div><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:22}}><Panel style={{padding:16}}><Sect style={{fontSize:16}}>The 1997 Origin</Sect><p style={{margin:0,fontFamily:serif,fontSize:14,lineHeight:1.85}}>Pastor Dave and Cheryl Bryan were thrust into spiritual warfare through a confrontation with Anton LaVey and the Church of Satan. LaVey died. His daughter was set free from decades of satanic ritual abuse. That event launched a deliverance ministry equipping <strong>tens of thousands worldwide</strong> — and the Isaiah 61 Conference is its flagship.</p></Panel><Panel style={{padding:16}}><Sect style={{fontSize:16}}>The Biggest Marketing Asset</Sect><p style={{margin:"0 0 12px",fontFamily:serif,fontSize:14,lineHeight:1.85}}>The 60-second TikTok of the 1997 origin story is the highest-probability viral asset in this campaign. One clip, told raw and direct, can add 20–50k views before the conference doors open. Record it first. Post it Sept 14 with the full announcement.</p><div style={{background:"#2A1D0A",border:`1px solid ${C.amber}44`,borderRadius:9,padding:10}}><div style={{fontSize:9,color:C.amber,textTransform:"uppercase",letterSpacing:1,marginBottom:4}}>Session hooks (each = one TikTok)</div>{["Beautiful Theories & Ugly Facts","Under the Influence","Strongholds of Anxiety","Tearing Down Strongholds","Recognizing Hindering Spirits"].map((s,i)=>{const hookCopy=`HOOK: "What does '${s}' actually mean — and how does it affect you spiritually?"\n\nIsaiah 61 Conference · FREE · Oct 26–30 · Church of Glad Tidings, Live Oak CA or online. Link in bio.\n\n#Isaiah61Conference #SpiritualWarfare #Deliverance #GetFree`;return(<div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"6px 0",borderBottom:i<4?`1px solid ${C.line}33`:"none",gap:8}}><span style={{fontSize:11}}>{s}</span><CopyBtn text={hookCopy} id={`camp-s${i}`} copied={copied} onCopy={copy}/></div>);})}</div></Panel></div><Sect>Campaign Phases</Sect><div style={{display:"grid",gap:7}}>{[{p:"Creative Prep",d:"Now – Sept 13",c:C.blue,j:"Build all assets. No posting yet. Script, design, setup."},{ p:"Seed",d:"Sept 14–27",c:C.purple,j:"Isaiah 61 verse series. Session title hooks. No conference name yet."},{ p:"Announcement",d:"Sept 28",c:C.red,j:"Origin story drops. Full announcement. Facebook Event live."},{ p:"Build",d:"Oct 1–19",c:C.amber,j:"Daily countdown. Testimonies. Session hooks. Cross-promotion."},{ p:"Final Push",d:"Oct 20–25",c:C.ember,j:"Saturation. One message: be there or tune in."},{ p:"⚔️ Conference Week",d:"Oct 26–30",c:C.gold,j:"Stream all sessions. 3–5 TikToks/day. Same-night clips. 100k target."},{ p:"Replay Push",d:"Nov 1–15",c:C.green,j:"Replays daily. Session uploads. Testimonies collection."}].map(p=>(<div key={p.p} style={{display:"flex",gap:12,background:C.panel,border:`1px solid ${C.line}`,borderRadius:10,padding:"11px 15px",alignItems:"center"}}><span style={{fontSize:9,fontWeight:700,padding:"3px 8px",borderRadius:20,background:`${p.c}22`,color:p.c,textTransform:"uppercase",letterSpacing:.5,whiteSpace:"nowrap"}}>{p.p}</span><div style={{fontSize:10,color:C.sub,fontFamily:mono,minWidth:80}}>{p.d}</div><p style={{margin:0,fontSize:12,color:C.ink}}>{p.j}</p></div>))}</div></main></div>);}

/* ════════════════════════════════════════════
   LIVE MONITOR — autopilot stream + channel manager
════════════════════════════════════════════ */
function LiveMonitorPage({data,onBack,copied,copy}){
  const liveVid=data.find(d=>d.isLive)||data.find(d=>d.platform==="YouTube");
  const ytId=getYouTubeId(liveVid?.url||"");
  const [running,setRunning]=useState(false);
  const [pts,setPts]=useState([]);            // {t, viewers, joined, left}
  const [events,setEvents]=useState([]);       // alerts
  const [tick,setTick]=useState(0);
  const [aiClips,setAiClips]=useState(null);
  const [aiBusy,setAiBusy]=useState(false);
  const [genOut,setGenOut]=useState(null);
  const [genBusy,setGenBusy]=useState(false);
  const timerRef=useRef(null);
  const vRef=useRef({viewers:0,peak:0,lastTrend:0});

  // SIMULATION ENGINE — replace pollLive() body with real YouTube API call later
  function pollLive(){
    const s=vRef.current;
    const minute=pts.length;
    // organic curve: ramp up, plateau with worship/teaching swings, occasional surge
    const base=s.viewers;
    const drift=Math.sin(minute/6)*8;
    const noise=(Math.random()-0.45)*14;
    const surge=Math.random()<0.08?Math.random()*40:0;
    const dip=Math.random()<0.06?-(Math.random()*35):0;
    let next=Math.max(0,Math.round(base+drift+noise+surge+dip+(minute<6?18:0)));
    const joined=Math.max(0,next-base)+Math.round(Math.random()*6);
    const left=Math.max(0,base-next)+Math.round(Math.random()*4);
    s.viewers=next;
    if(next>s.peak)s.peak=next;
    const t=new Date();
    const label=`${String(t.getHours()).padStart(2,"0")}:${String(t.getMinutes()).padStart(2,"0")}:${String(t.getSeconds()).padStart(2,"0")}`;
    setPts(p=>[...p.slice(-59),{t:label,viewers:next,joined,left}]);
    // EVENT DETECTION
    const newEv=[];
    if(surge>0&&joined>15)newEv.push({type:"surge",text:`Viewer surge: +${joined} joined. Whatever was just said is resonating — clip this moment.`,t:label,color:C.green});
    if(dip<0&&left>15)newEv.push({type:"drop",text:`Drop-off: ${left} viewers left. Energy dipped — a hook or transition may help here.`,t:label,color:C.red});
    if(next>0&&next===s.peak&&minute>3)newEv.push({type:"peak",text:`New peak: ${next} concurrent viewers. Pin a comment with the conference link now.`,t:label,color:C.amber});
    if(newEv.length)setEvents(e=>[...newEv,...e].slice(0,30));
    setTick(x=>x+1);
  }

  useEffect(()=>{
    if(running){
      vRef.current={viewers:pts.length?pts[pts.length-1].viewers:24,peak:vRef.current.peak,lastTrend:0};
      timerRef.current=setInterval(pollLive,2000);
      return()=>clearInterval(timerRef.current);
    }
  // eslint-disable-next-line
  },[running]);

  const cur=pts.length?pts[pts.length-1].viewers:0;
  const peak=vRef.current.peak;
  const totalJoined=pts.reduce((a,p)=>a+p.joined,0);
  const totalLeft=pts.reduce((a,p)=>a+p.left,0);
  const trend=pts.length>=2?cur-pts[pts.length-2].viewers:0;

  async function suggestClips(){
    setAiBusy(true);
    const recent=pts.slice(-20).map(p=>`${p.t}:${p.viewers}`).join(", ");
    const evtSummary=events.slice(0,8).map(e=>`${e.t} ${e.type}`).join("; ");
    const prompt=`${GT_CTX}\n\nLive stream now: "${liveVid?.title}". Current viewers ${cur}, peak ${peak}. Recent viewer counts: ${recent}. Recent events: ${evtSummary||"none yet"}.\n\nAs the media manager, recommend how to maximize views from this stream. Balance virality with staying on-message for a prayer/intercession ministry teaching. Respond ONLY with JSON:\n{"liveActions":["<2-4 things to do RIGHT NOW during the stream to retain/grow viewers>"],"clipMoments":[{"when":"<describe the moment to clip>","why":"<why it will perform>","platform":"TikTok|Instagram|YouTube","caption":"<ready-to-post caption with hooks>"}],"afterStream":["<2-3 post-stream actions to maximize replay views>"]}`;
    try{
      const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-6",max_tokens:1500,messages:[{role:"user",content:prompt}]})});
      if(!res.ok)throw new Error();
      const json=await res.json();
      const text=(json.content||[]).filter(b=>b.type==="text").map(b=>b.text).join("");
      setAiClips(safeParseJSON(text));
    }catch(e){setAiClips({error:"Could not generate. Retry."});}
    finally{setAiBusy(false);}
  }

  async function genContent(){
    setGenBusy(true);
    const prompt=`${GT_CTX}\n\nGenerate promotional content from this stream: "${liveVid?.title}" by Ken Winton. Topic: intercession and agreement with heaven (prayer ministry). Balance virality with on-message integrity. Respond ONLY with JSON:\n{"tiktokHooks":["<3 short 30-60s TikTok hook scripts on intercession>"],"titles":["<3 SEO-optimized YouTube titles for the replay>"],"clipIdeas":["<3 specific clip concepts>"],"captions":["<2 Instagram/Facebook captions with hooks and CTA>"]}`;
    try{
      const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-6",max_tokens:1800,messages:[{role:"user",content:prompt}]})});
      if(!res.ok)throw new Error();
      const json=await res.json();
      const text=(json.content||[]).filter(b=>b.type==="text").map(b=>b.text).join("");
      setGenOut(safeParseJSON(text));
    }catch(e){setGenOut({error:"Could not generate. Retry."});}
    finally{setGenBusy(false);}
  }

  return(
    <div style={{background:C.bg,color:C.ink,fontFamily:sans,minHeight:"100vh"}}>
      <header style={{borderBottom:`1px solid ${C.line}`,background:C.bg+"EE",backdropFilter:"blur(12px)",position:"sticky",top:0,zIndex:20}}>
        <div style={{maxWidth:1240,margin:"0 auto",padding:"12px 24px",display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}>
          <button onClick={onBack} style={btn(false)}><ArrowLeft size={12}/> Dashboard</button>
          <div style={{flex:1,fontSize:9,letterSpacing:2,textTransform:"uppercase",color:C.red,fontFamily:mono,fontWeight:600,display:"flex",alignItems:"center",gap:6}}><span style={{width:7,height:7,borderRadius:"50%",background:running?C.red:C.sub,display:"inline-block"}} className={running?"live-dot":""}/>{running?"Monitoring Live":"Live Monitor"}</div>
          <button onClick={()=>setRunning(r=>!r)} style={{...btn(running?false:true),borderColor:running?C.red:C.red,background:running?C.panel:C.red,color:running?C.red:"#09080A"}}>{running?"Stop monitor":"Start monitor"}</button>
        </div>
      </header>

      <main style={{maxWidth:1240,margin:"0 auto",padding:"20px 24px"}}>
        {/* stream header */}
        <Panel style={{padding:0,overflow:"hidden",marginBottom:16}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:0}}>
            <div style={{aspectRatio:"16/9",background:"#000"}}>
              {ytId?<iframe src={`https://www.youtube.com/embed/${ytId}?rel=0&modestbranding=1`} style={{width:"100%",height:"100%",border:"none"}} allowFullScreen title="live"/>:<div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100%",color:C.sub}}>No live stream linked</div>}
            </div>
            <div style={{padding:18,display:"flex",flexDirection:"column",justifyContent:"center"}}>
              <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:8}}><span style={{fontSize:9,fontWeight:700,padding:"2px 8px",borderRadius:20,background:C.red+"22",color:C.red,textTransform:"uppercase",letterSpacing:1}}>● Live</span><Tag color={C.purple}>Intercession</Tag></div>
              <h2 style={{fontFamily:serif,fontSize:18,margin:"0 0 6px",lineHeight:1.35}}>{liveVid?.title||"No live video"}</h2>
              <p style={{fontSize:12,color:C.sub,margin:"0 0 14px"}}>Church of Glad Tidings · Ken Winton</p>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9}}>
                {[[fmt(cur),"Live viewers",trend>=0?C.green:C.red,(trend>=0?"▲ ":"▼ ")+Math.abs(trend)],[fmt(peak),"Peak",C.amber,""],[fmt(totalJoined),"Total joined",C.green,""],[fmt(totalLeft),"Total left",C.red,""]].map(([v,l,c,sub])=>(<div key={l} style={{background:C.panel2,borderRadius:8,padding:"9px 11px"}}><div style={{fontFamily:mono,fontSize:20,fontWeight:700,color:c}}>{v}</div><div style={{fontSize:9,color:C.sub,textTransform:"uppercase",letterSpacing:.5}}>{l}{sub&&<span style={{color:c,marginLeft:5}}>{sub}</span>}</div></div>))}
              </div>
            </div>
          </div>
        </Panel>

        {!running&&pts.length===0&&(
          <div style={{background:"#12100C",border:`1px solid ${C.amber}33`,borderRadius:11,padding:"14px 18px",marginBottom:16,display:"flex",gap:11,alignItems:"flex-start"}}>
            <Info size={15} color={C.amber} style={{flexShrink:0,marginTop:1}}/>
            <div style={{fontSize:12,color:C.sub,lineHeight:1.65}}>Tap <strong style={{color:C.red}}>Start monitor</strong> to begin tracking viewers in real time. This runs a realistic live simulation now; once you add a YouTube Data API key in Connect, the same panel reads true concurrent-viewer data. The manager flags surges, drop-offs, and peaks, and tells you exactly when to clip.</div>
          </div>
        )}

        {/* live chart */}
        <div style={{display:"grid",gridTemplateColumns:"1.5fr 1fr",gap:16,marginBottom:16}}>
          <Panel style={{padding:16}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}><h3 style={{fontFamily:serif,fontSize:15,margin:0}}>Concurrent viewers (live)</h3>{running&&<span style={{fontSize:10,color:C.red,fontFamily:mono,display:"flex",alignItems:"center",gap:5}}><span style={{width:6,height:6,borderRadius:"50%",background:C.red,display:"inline-block"}} className="live-dot"/>updating every 2s</span>}</div>
            {pts.length?(
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={pts} margin={{top:6,right:8,left:-18,bottom:0}}>
                  <defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.red} stopOpacity={.4}/><stop offset="100%" stopColor={C.red} stopOpacity={.02}/></linearGradient></defs>
                  <CartesianGrid stroke={C.line} vertical={false}/>
                  <XAxis dataKey="t" tick={{fontSize:8,fill:C.sub}} interval="preserveEnd" minTickGap={40}/>
                  <YAxis tick={{fontSize:9,fill:C.sub}}/>
                  <Tooltip contentStyle={{background:C.panel,border:`1px solid ${C.line}`,color:C.ink,fontSize:12}}/>
                  <Area type="monotone" dataKey="viewers" stroke={C.red} strokeWidth={2} fill="url(#lg)" isAnimationActive={false}/>
                </AreaChart>
              </ResponsiveContainer>
            ):<div style={{height:220,display:"flex",alignItems:"center",justifyContent:"center",color:C.sub,fontSize:13}}>Start the monitor to see live data.</div>}
          </Panel>
          <Panel style={{padding:16}}>
            <h3 style={{fontFamily:serif,fontSize:15,margin:"0 0 12px"}}>Join / leave flow</h3>
            {pts.length?(
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={pts.slice(-20)} margin={{top:6,right:8,left:-18,bottom:0}} stackOffset="sign">
                  <CartesianGrid stroke={C.line} vertical={false}/>
                  <XAxis dataKey="t" tick={{fontSize:8,fill:C.sub}} interval="preserveEnd" minTickGap={30}/>
                  <YAxis tick={{fontSize:9,fill:C.sub}}/>
                  <Tooltip contentStyle={{background:C.panel,border:`1px solid ${C.line}`,color:C.ink,fontSize:12}}/>
                  <ReferenceLine y={0} stroke={C.line}/>
                  <Bar dataKey="joined" fill={C.green} radius={[2,2,0,0]} isAnimationActive={false}/>
                  <Bar dataKey="left" fill={C.red} radius={[2,2,0,0]} isAnimationActive={false} data={pts.slice(-20).map(p=>({...p,left:-p.left}))}/>
                </BarChart>
              </ResponsiveContainer>
            ):<div style={{height:220,display:"flex",alignItems:"center",justifyContent:"center",color:C.sub,fontSize:13}}>No flow data yet.</div>}
          </Panel>
        </div>

        {/* AI manager + events */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:16}}>
          {/* live alerts */}
          <Panel style={{padding:16}}>
            <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:12}}><AlertCircle size={15} color={C.amber}/><h3 style={{fontFamily:serif,fontSize:15,margin:0}}>Manager alerts</h3></div>
            <div style={{display:"flex",flexDirection:"column",gap:8,maxHeight:300,overflowY:"auto"}}>
              {events.length?events.map((e,i)=>(
                <div key={i} style={{background:C.panel2,border:`1px solid ${e.color}33`,borderRadius:9,padding:"10px 12px"}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}><Tag color={e.color}>{e.type}</Tag><span style={{fontSize:9,color:C.sub,fontFamily:mono}}>{e.t}</span></div>
                  <p style={{margin:0,fontSize:12,color:C.ink,lineHeight:1.5}}>{e.text}</p>
                </div>
              )):<div style={{color:C.sub,fontSize:12,padding:"20px 0",textAlign:"center"}}>{running?"Watching for surges and drop-offs…":"Alerts appear here once monitoring starts."}</div>}
            </div>
          </Panel>
          {/* AI clip recommendations */}
          <Panel style={{padding:16}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
              <div style={{display:"flex",alignItems:"center",gap:7}}><Sparkles size={15} color={C.teal}/><h3 style={{fontFamily:serif,fontSize:15,margin:0}}>AI clip strategy</h3></div>
              <button onClick={suggestClips} disabled={aiBusy} style={{...btn(false),borderColor:C.teal,color:C.teal,fontSize:11,padding:"6px 10px",opacity:aiBusy?0.6:1}}>{aiBusy?<RefreshCw size={11} className="spin"/>:<Zap size={11}/>}{aiBusy?"Thinking":"Get strategy"}</button>
            </div>
            {aiClips?.error&&<p style={{color:C.red,fontSize:12}}>{aiClips.error}</p>}
            {aiClips&&!aiClips.error?(
              <div style={{display:"flex",flexDirection:"column",gap:11,maxHeight:280,overflowY:"auto"}}>
                {aiClips.liveActions?.length&&<div><div style={{fontSize:9,textTransform:"uppercase",letterSpacing:1,color:C.amber,marginBottom:5}}>Do now (during stream)</div>{aiClips.liveActions.map((a,i)=>(<div key={i} style={{fontSize:12,color:C.ink,display:"flex",gap:6,marginBottom:4,lineHeight:1.5}}><span style={{color:C.amber}}>→</span>{a}</div>))}</div>}
                {aiClips.clipMoments?.length&&<div><div style={{fontSize:9,textTransform:"uppercase",letterSpacing:1,color:C.teal,marginBottom:6}}>Clip these moments</div>{aiClips.clipMoments.map((c,i)=>(<div key={i} style={{background:C.panel2,border:`1px solid ${C.line}`,borderRadius:8,padding:10,marginBottom:7}}><div style={{display:"flex",gap:6,marginBottom:4}}><Tag color={PLAT[c.platform]?.color||C.teal}>{c.platform}</Tag></div><div style={{fontSize:12,fontWeight:600,marginBottom:3}}>{c.when}</div><p style={{margin:"0 0 6px",fontSize:11,color:C.sub,lineHeight:1.5}}>{c.why}</p>{c.caption&&<div style={{display:"flex",gap:6,alignItems:"flex-start"}}><p style={{margin:0,fontSize:11,color:C.teal,fontStyle:"italic",flex:1,lineHeight:1.5}}>"{c.caption}"</p><CopyBtn text={c.caption} id={`clip-${i}`} copied={copied} onCopy={copy}/></div>}</div>))}</div>}
                {aiClips.afterStream?.length&&<div><div style={{fontSize:9,textTransform:"uppercase",letterSpacing:1,color:C.green,marginBottom:5}}>After stream ends</div>{aiClips.afterStream.map((a,i)=>(<div key={i} style={{fontSize:12,color:C.ink,display:"flex",gap:6,marginBottom:4,lineHeight:1.5}}><span style={{color:C.green}}>✓</span>{a}</div>))}</div>}
              </div>
            ):!aiClips&&<p style={{color:C.sub,fontSize:12,lineHeight:1.6}}>Get live, AI-driven direction on what to do during the stream and exactly which moments to clip for maximum reach.</p>}
          </Panel>
        </div>

        {/* stream-to-content generator */}
        <Panel style={{padding:18,marginBottom:16}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14,flexWrap:"wrap",gap:10}}>
            <div><h3 style={{fontFamily:serif,fontSize:16,margin:"0 0 3px"}}>Turn this stream into content</h3><p style={{fontSize:12,color:C.sub,margin:0}}>Generate TikTok hooks, replay titles, and captions from "{(liveVid?.title||"").slice(0,40)}…"</p></div>
            <button onClick={genContent} disabled={genBusy} style={{...btn(true),opacity:genBusy?0.6:1}}>{genBusy?<RefreshCw size={13} className="spin"/>:<Sparkles size={13}/>}{genBusy?"Generating":"Generate content"}</button>
          </div>
          {genOut?.error&&<p style={{color:C.red,fontSize:12}}>{genOut.error}</p>}
          {genOut&&!genOut.error&&(
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:12}}>
              {genOut.tiktokHooks?.length&&<div><div style={{fontSize:9,textTransform:"uppercase",letterSpacing:1,color:PLAT.TikTok.color,marginBottom:7}}>TikTok hooks</div>{genOut.tiktokHooks.map((h,i)=>(<div key={i} style={{background:C.panel2,border:`1px solid ${C.line}`,borderRadius:8,padding:"8px 10px",marginBottom:6,display:"flex",gap:7,alignItems:"flex-start"}}><p style={{margin:0,fontSize:11,color:C.ink,flex:1,lineHeight:1.5}}>{h}</p><CopyBtn text={h} id={`tk-${i}`} copied={copied} onCopy={copy}/></div>))}</div>}
              {genOut.titles?.length&&<div><div style={{fontSize:9,textTransform:"uppercase",letterSpacing:1,color:PLAT.YouTube.color,marginBottom:7}}>Replay titles</div>{genOut.titles.map((h,i)=>(<div key={i} style={{background:C.panel2,border:`1px solid ${C.line}`,borderRadius:8,padding:"8px 10px",marginBottom:6,display:"flex",gap:7,alignItems:"flex-start"}}><p style={{margin:0,fontSize:11,color:C.ink,flex:1,lineHeight:1.5}}>{h}</p><CopyBtn text={h} id={`ti-${i}`} copied={copied} onCopy={copy}/></div>))}</div>}
              {genOut.clipIdeas?.length&&<div><div style={{fontSize:9,textTransform:"uppercase",letterSpacing:1,color:C.teal,marginBottom:7}}>Clip ideas</div>{genOut.clipIdeas.map((h,i)=>(<div key={i} style={{background:C.panel2,border:`1px solid ${C.line}`,borderRadius:8,padding:"8px 10px",marginBottom:6,fontSize:11,color:C.ink,lineHeight:1.5}}>{h}</div>))}</div>}
              {genOut.captions?.length&&<div><div style={{fontSize:9,textTransform:"uppercase",letterSpacing:1,color:PLAT.Instagram.color,marginBottom:7}}>Captions</div>{genOut.captions.map((h,i)=>(<div key={i} style={{background:C.panel2,border:`1px solid ${C.line}`,borderRadius:8,padding:"8px 10px",marginBottom:6,display:"flex",gap:7,alignItems:"flex-start"}}><p style={{margin:0,fontSize:11,color:C.ink,flex:1,lineHeight:1.5}}>{h}</p><CopyBtn text={h} id={`ca-${i}`} copied={copied} onCopy={copy}/></div>))}</div>}
            </div>
          )}
        </Panel>

        {/* channel growth toward 100k */}
        <Panel style={{padding:18}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14}}><Target size={16} color={C.green}/><h3 style={{fontFamily:serif,fontSize:16,margin:0}}>Channel growth toward 100k online (IS61)</h3></div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:11,marginBottom:14}}>
            {(()=>{const total=data.reduce((a,d)=>a+d.views,0);const pct=Math.min(100,(total/100000)*100);return[[fmt(total),"Total views to date",C.amber],[pct.toFixed(1)+"%","Of 100k goal",C.green],[fmt(Math.max(0,100000-total)),"Views still needed",C.blue],[daysTo()+"","Days to conference",C.red]].map(([v,l,c])=>(<div key={l} style={{background:C.panel2,borderRadius:8,padding:"11px 13px"}}><div style={{fontFamily:mono,fontSize:18,fontWeight:700,color:c}}>{v}</div><div style={{fontSize:9,color:C.sub,textTransform:"uppercase",letterSpacing:.5,marginTop:2}}>{l}</div></div>));})()}
          </div>
          {(()=>{const total=data.reduce((a,d)=>a+d.views,0);const pct=Math.min(100,(total/100000)*100);return(<div><div style={{height:10,background:C.line,borderRadius:5,overflow:"hidden",marginBottom:6}}><div style={{height:"100%",width:`${pct}%`,background:`linear-gradient(90deg,${C.amber},${C.green})`,borderRadius:5}}/></div><div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:C.sub}}><span>0</span><span>100,000 online views</span></div></div>);})()}
          <p style={{fontSize:12,color:C.sub,lineHeight:1.65,margin:"14px 0 0"}}>Every live stream feeds this number. The manager watches each one, flags the clip-worthy moments in real time, and converts them to short-form content — the fastest path to closing the gap before Oct 26.</p>
        </Panel>
      </main>
    </div>
  );
}

/* ════════════════════════════════════════════
   CONSOLE PANEL — ask questions + run commands
════════════════════════════════════════════ */
function ConsolePanel({onClose,ctx,actions}){
  const [msgs,setMsgs]=useState([{role:"system",text:"Ask about your media data, or give a command. Examples below."}]);
  const [input,setInput]=useState("");
  const [busy,setBusy]=useState(false);
  const scrollRef=useRef(null);
  useEffect(()=>{if(scrollRef.current)scrollRef.current.scrollTop=scrollRef.current.scrollHeight;},[msgs,busy]);

  const examples=[
    "Which content type performs best?",
    "Open the library",
    "Show only TikTok",
    "What should I post this week?",
    "Move the origin story to Production",
    "Sort by engagement",
  ];

  function runCommand(cmd){
    const a=actions;
    switch(cmd.action){
      case "navigate": if(["dashboard","library","pipeline","roadmap","campaigns"].includes(cmd.page)){a.setPage(cmd.page);return`Opened ${cmd.page}.`;} return "Unknown page.";
      case "filter_platform":
        if(cmd.platform==="all"){a.setActive(Object.keys(PLAT));return "Showing all platforms.";}
        if(PLAT[cmd.platform]){a.setActive([cmd.platform]);return `Filtered to ${cmd.platform}.`;}
        return "Unknown platform.";
      case "sort": if(["views","wt","ret","eng"].includes(cmd.key)){a.setSort(cmd.key);return `Sorted by ${cmd.key}.`;} return "Unknown sort key.";
      case "move_asset":{
        let moved=null;
        a.setPipe(prev=>prev.map(it=>{
          if(it.title.toLowerCase().includes((cmd.match||"").toLowerCase())&&!moved){moved=it.title;return{...it,stage:cmd.stage};}
          return it;
        }));
        return moved?`Moved "${moved.slice(0,40)}" to ${cmd.stage}.`:"No matching asset found.";
      }
      case "add_content": a.setShowAdd(true); return "Opened the add-content form.";
      case "connect": a.setConn(true); return "Opened the connect panel.";
      case "analyze": a.generate(); return "Running full analysis…";
      default: return null;
    }
  }

  async function send(q){
    const query=(q||input).trim();
    if(!query||busy)return;
    setInput("");
    setMsgs(m=>[...m,{role:"user",text:query}]);
    setBusy(true);
    const snapshot={
      page:ctx.page,
      totalViews:ctx.kpis.views, avgRetention:+ctx.kpis.avgRet.toFixed(1), avgEngagement:+ctx.kpis.avgEng.toFixed(2),
      byPlatform:ctx.byPlat.map(p=>({platform:p.platform,views:p.views,posts:p.posts})),
      byContentType:ctx.byType.map(t=>({type:t.type,avgViews:t.avgViews,avgEng:t.avgEng,posts:t.posts})),
      bestTimes:ctx.bestTimes.map(t=>`${t.day} ${t.hour}:00`),
      criticalAssets:ctx.critItems.map(c=>({title:c.title,stage:c.stage,due:c.due})),
      pipelineTitles:ctx.pipeline.map(p=>p.title),
      topVideos:[...ctx.data].sort((a,b)=>b.views-a.views).slice(0,5).map(v=>({title:v.title,platform:v.platform,type:v.type,views:v.views})),
    };
    const prompt=`${GT_CTX}\n\nYou are the in-app assistant for the GT Media Command dashboard. The user asked: "${query}"\n\nCurrent app data:\n${JSON.stringify(snapshot)}\n\nDecide if this is a QUESTION (answer it) or a COMMAND (execute it). Respond with ONLY one JSON object:\n{"reply":"<concise helpful answer or confirmation, 1-3 sentences, ministry-aware>","command":<null OR one of these objects>}\n\nValid commands:\n{"action":"navigate","page":"dashboard|library|pipeline|roadmap|campaigns"}\n{"action":"filter_platform","platform":"YouTube|TikTok|Instagram|Facebook|Website|all"}\n{"action":"sort","key":"views|wt|ret|eng"}\n{"action":"move_asset","match":"<words from asset title>","stage":"Idea|Scripting|Production|Review|Published"}\n{"action":"add_content"}\n{"action":"connect"}\n{"action":"analyze"}\n\nIf it's purely a question, set "command":null and put the full answer in "reply". If it's a command, set "reply" to a short confirmation and fill "command". Keep replies concise and specific to this spiritual warfare ministry's data.`;
    try{
      const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-6",max_tokens:700,messages:[{role:"user",content:prompt}]})});
      if(!res.ok)throw new Error(`API ${res.status}`);
      const json=await res.json();
      const text=(json.content||[]).filter(b=>b.type==="text").map(b=>b.text).join("");
      const parsed=safeParseJSON(text);
      let reply=parsed.reply||"Done.";
      if(parsed.command){
        const result=runCommand(parsed.command);
        if(result)reply=reply+(reply.endsWith(".")?"":".")+" "+result;
      }
      setMsgs(m=>[...m,{role:"assistant",text:reply}]);
    }catch(e){
      setMsgs(m=>[...m,{role:"assistant",text:"Could not process that. Tap to retry, or rephrase.",error:true}]);
    }finally{setBusy(false);}
  }

  return(
    <div style={{position:"fixed",inset:0,zIndex:95,display:"flex",flexDirection:"column",justifyContent:"flex-end"}}>
      <div onClick={onClose} style={{position:"absolute",inset:0,background:"#000A"}}/>
      <div style={{position:"relative",background:C.panel,borderTop:`1px solid ${C.teal}44`,borderRadius:"18px 18px 0 0",maxWidth:680,width:"100%",margin:"0 auto",maxHeight:"82vh",display:"flex",flexDirection:"column",boxShadow:"0 -10px 40px #000A"}}>
        <div style={{padding:"14px 18px",borderBottom:`1px solid ${C.line}`,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div style={{display:"flex",alignItems:"center",gap:8}}><Sparkles size={16} color={C.teal}/><div><div style={{fontSize:14,fontWeight:700}}>Media Assistant</div><div style={{fontSize:10,color:C.sub}}>Ask questions or give commands</div></div></div>
          <button onClick={onClose} style={{background:"none",border:`1px solid ${C.line}`,borderRadius:8,color:C.sub,cursor:"pointer",padding:"6px 9px"}}><X size={15}/></button>
        </div>
        <div ref={scrollRef} style={{flex:1,overflowY:"auto",padding:"14px 18px",display:"flex",flexDirection:"column",gap:10}}>
          {msgs.map((m,i)=>(
            m.role==="system"?(
              <div key={i} style={{textAlign:"center"}}>
                <p style={{fontSize:12,color:C.sub,margin:"0 0 12px"}}>{m.text}</p>
                <div style={{display:"flex",gap:7,flexWrap:"wrap",justifyContent:"center"}}>{examples.map((ex,j)=>(<button key={j} onClick={()=>send(ex)} style={{fontSize:11,padding:"6px 11px",borderRadius:20,border:`1px solid ${C.line}`,background:C.panel2,color:C.teal,cursor:"pointer"}}>{ex}</button>))}</div>
              </div>
            ):(
              <div key={i} style={{alignSelf:m.role==="user"?"flex-end":"flex-start",maxWidth:"85%",background:m.role==="user"?C.teal:m.error?"#2A0A0A":C.panel2,color:m.role==="user"?"#09080A":m.error?C.red:C.ink,border:m.role==="user"?"none":`1px solid ${m.error?C.red+"44":C.line}`,borderRadius:m.role==="user"?"12px 12px 4px 12px":"12px 12px 12px 4px",padding:"10px 13px",fontSize:13,lineHeight:1.6,whiteSpace:"pre-wrap"}}>{m.text}</div>
            )
          ))}
          {busy&&<div style={{alignSelf:"flex-start",display:"flex",alignItems:"center",gap:8,color:C.sub,fontSize:12,padding:"6px 4px"}}><RefreshCw size={13} className="spin"/> Thinking…</div>}
        </div>
        <div style={{padding:"12px 16px",borderTop:`1px solid ${C.line}`,display:"flex",gap:9,alignItems:"center"}}>
          <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")send();}} placeholder="Ask or command…" style={{flex:1,padding:"11px 14px",borderRadius:11,border:`1px solid ${C.line}`,background:"#09080A",color:C.ink,fontSize:14,fontFamily:sans,boxSizing:"border-box"}}/>
          <button onClick={()=>send()} disabled={busy||!input.trim()} style={{width:44,height:44,borderRadius:11,border:"none",background:C.teal,color:"#09080A",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",opacity:(busy||!input.trim())?0.5:1,flexShrink:0}}><ArrowRight size={18}/></button>
        </div>
      </div>
    </div>
  );
}

/* ── SHARED SMALL COMPONENTS ── */
function NavBtn({label,icon,onClick,color=C.amber,badge}){return(<button onClick={onClick} style={{display:"inline-flex",alignItems:"center",gap:5,padding:"7px 12px",borderRadius:9,fontSize:12,fontWeight:600,cursor:"pointer",border:`1px solid ${color}44`,background:C.panel,color,position:"relative"}}>{icon}{label}{badge>0&&<span style={{position:"absolute",top:-4,right:-4,width:15,height:15,borderRadius:"50%",background:C.red,color:"#fff",fontSize:8,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center"}}>{badge}</span>}</button>);}
function KpiCard({icon:Icon,label,value,accent,sub}){return(<Panel style={{padding:"13px 16px"}}><div style={{display:"flex",alignItems:"center",gap:5,color:C.sub,fontSize:10,marginBottom:6}}><Icon size={12} color={accent}/>{label}</div><div style={{fontFamily:mono,fontSize:24,fontWeight:600,letterSpacing:-1}}>{value}</div>{sub&&<div style={{fontSize:9,color:C.sub,marginTop:2}}>{sub}</div>}</Panel>);}
function AddModal({onClose,onAdd}){const [f,setF]=useState({platform:"YouTube",type:"Teaching",title:"",url:"",views:0,wt:0,dur:0,likes:0,comments:0,shares:0,date:"2026-06-14",day:0,hour:12,ret:[]});const set=(k,v)=>setF(s=>({...s,[k]:v}));const N=({k})=>(<input type="number" value={f[k]} onChange={e=>set(k,+e.target.value)} style={inp}/>);return(<div onClick={onClose} style={{position:"fixed",inset:0,background:"#09080AF8",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200,padding:20}}><div onClick={e=>e.stopPropagation()} style={{background:C.panel,border:`1px solid ${C.line}`,borderRadius:15,padding:24,width:480,maxWidth:"100%",maxHeight:"90vh",overflowY:"auto",color:C.ink,fontFamily:sans}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}><h2 style={{fontFamily:serif,fontSize:18,margin:0}}>Add content</h2><button onClick={onClose} style={{background:"none",border:"none",cursor:"pointer",color:C.sub}}><X size={17}/></button></div><div style={{display:"grid",gap:10}}><Fld label="Platform"><select value={f.platform} onChange={e=>set("platform",e.target.value)} style={inp}>{Object.keys(PLAT).map(p=><option key={p}>{p}</option>)}</select></Fld><Fld label="Content Type"><select value={f.type} onChange={e=>set("type",e.target.value)} style={inp}>{Object.keys(TYPE_COLORS).map(t=><option key={t}>{t}</option>)}</select></Fld><Fld label="Title"><input value={f.title} onChange={e=>set("title",e.target.value)} style={inp}/></Fld><Fld label="URL (YouTube, TikTok, etc.)"><input value={f.url} onChange={e=>set("url",e.target.value)} placeholder="https://..." style={inp}/></Fld><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9}}><Fld label="Views"><N k="views"/></Fld><Fld label="Watch minutes"><N k="wt"/></Fld><Fld label="Avg view (sec)"><N k="dur"/></Fld><Fld label="Date"><input type="date" value={f.date} onChange={e=>set("date",e.target.value)} style={inp}/></Fld><Fld label="Likes"><N k="likes"/></Fld><Fld label="Comments"><N k="comments"/></Fld><Fld label="Shares"><N k="shares"/></Fld><Fld label="Post hour (0-23)"><N k="hour"/></Fld></div><button onClick={()=>onAdd(f)} disabled={!f.title} style={{...btn(true),justifyContent:"center",opacity:f.title?1:.5}}><CheckCircle2 size={14}/> Save content</button></div></div></div>);}
function Fld({label,children}){return(<label style={{display:"block"}}><span style={{fontSize:9,color:C.sub,textTransform:"uppercase",letterSpacing:.5,display:"block",marginBottom:3}}>{label}</span>{children}</label>);}
