import { useState, useEffect, useRef } from "react";

// ── COLORS ──────────────────────────────────────────────────────
const C = {
  saffron:"#FF6B00", saffronDark:"#CC5500", green:"#1B8A4C",
  greenBg:"#E8F5EE", gold:"#F5A623", goldLight:"#FFF3DC",
  red:"#E53E3E", bg:"#FFF8F0", card:"#FFFFFF",
  text:"#1A1A1A", textMid:"#555555", textLight:"#999999",
  border:"#F0E8DF", wheat:"#D4A017", wheatBg:"#FDF6E3",
  purple:"#7C4DFF",
};
const FF = "'Noto Sans Devanagari','Segoe UI',sans-serif";

// ── INITIAL DATA ─────────────────────────────────────────────────
const INIT_PRODUCTS = [
  { id:1, name:"बासमती चावल 10 किलो", category:"किराना", img:"🍚",
    tiers:[{qty:1,price:850},{qty:5,price:720},{qty:10,price:640}],
    group:{joined:6,target:10,timeLeft:240}, rating:4.5, reviews:128, seller:"रामेश्वर ट्रेडर्स" },
  { id:2, name:"यूरिया खाद 50 किलो", category:"खेती", img:"🌱",
    tiers:[{qty:1,price:1200},{qty:5,price:980},{qty:10,price:850}],
    group:{joined:3,target:5,timeLeft:720}, rating:4.2, reviews:64, seller:"किसान केंद्र" },
  { id:3, name:"सरसों का तेल 5 लीटर", category:"किराना", img:"🫙",
    tiers:[{qty:1,price:680},{qty:5,price:580},{qty:10,price:520}],
    group:{joined:8,target:10,timeLeft:60}, rating:4.7, reviews:203, seller:"शुद्ध भारत" },
  { id:4, name:"कपास के बीज 2 किलो", category:"बीज", img:"🌾",
    tiers:[{qty:1,price:450},{qty:5,price:380},{qty:10,price:320}],
    group:{joined:2,target:5,timeLeft:2880}, rating:4.0, reviews:41, seller:"अग्रवाल सीड्स" },
  { id:5, name:"स्टील की कुदाल", category:"औजार", img:"⛏️",
    tiers:[{qty:1,price:320},{qty:5,price:270},{qty:10,price:230}],
    group:{joined:4,target:5,timeLeft:360}, rating:4.3, reviews:87, seller:"लोहार हार्डवेयर" },
  { id:6, name:"कंबल (ऊनी) डबल", category:"घरेलू", img:"🛏️",
    tiers:[{qty:1,price:560},{qty:5,price:480},{qty:10,price:420}],
    group:{joined:7,target:10,timeLeft:480}, rating:4.6, reviews:156, seller:"उष्मा टेक्सटाइल्स" },
];
const CATS = ["सब","किराना","खेती","बीज","औजार","घरेलू","कपड़े"];
const INIT_COINS = 120;
const INIT_FRIENDS = 6;
const INIT_AGENT_TASKS = [
  { id:1, name:"रमेश कुमार", village:"धनगांव", item:"15 किलो गेहूं", amount:"₹330", product:"🍚 चावल 10kg", urgent:true, done:false },
  { id:2, name:"सुनीता देवी", village:"रामपुर", item:"डिलीवरी", amount:"₹850", product:"🌱 यूरिया खाद", urgent:false, done:false },
  { id:3, name:"महेश पटेल", village:"कांठा", item:"उधार सत्यापन", amount:"₹680", product:"🫙 सरसों तेल", urgent:true, done:false },
  { id:4, name:"गीता बाई", village:"नवगांव", item:"10 किलो चावल", amount:"₹400", product:"🛏️ कंबल", urgent:false, done:true },
];
const INIT_ORDERS = [
  { id:"#IND-2847", product:"🍚 बासमती चावल 10 किलो", sc:2, amount:"₹640", date:"10 मार्च", pay:"UPI", steps:["ऑर्डर मिला","पैक हो रहा","रास्ते में","पहुंच गया"] },
  { id:"#IND-2831", product:"🌱 यूरिया खाद 50 किलो", sc:1, amount:"₹850", date:"9 मार्च", pay:"🌾 गेहूं 38kg", steps:["ऑर्डर मिला","ग्रुप पूरा","पैक हो रहा","पहुंच गया"] },
];

// ── UTILS ────────────────────────────────────────────────────────
const priceFor = (tiers, qty) => { let p=tiers[0].price; for(const t of tiers){if(qty>=t.qty)p=t.price;} return p; };
const pct = (a,b) => Math.round(((b-a)/b)*100);
const fmtTime = (mins) => {
  if(mins<=0) return "समय खत्म!";
  if(mins<60) return `${mins} मिनट`;
  if(mins<1440) return `${Math.floor(mins/60)} घंटे`;
  return `${Math.floor(mins/1440)} दिन`;
};

// ── SHARED COMPONENTS ─────────────────────────────────────────────
const Screen = ({children}) => <div style={{background:C.bg,minHeight:"100%",fontFamily:FF,color:C.text,paddingBottom:88}}>{children}</div>;

const NavBar = ({title,onBack,right}) => (
  <div style={{background:C.saffron,color:"#fff",padding:"14px 16px",display:"flex",alignItems:"center",gap:12,position:"sticky",top:0,zIndex:100,boxShadow:"0 2px 8px rgba(255,107,0,0.3)"}}>
    {onBack && <button onClick={onBack} style={{background:"rgba(255,255,255,0.2)",border:"none",color:"#fff",fontSize:18,cursor:"pointer",padding:"4px 10px",borderRadius:8,fontWeight:700}}>← वापस</button>}
    <span style={{flex:1,fontSize:17,fontWeight:700,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{title}</span>
    {right}
  </div>
);

const BottomNav = ({screen,go}) => {
  const tabs=[{id:"home",icon:"🏠",label:"होम"},{id:"groups",icon:"👥",label:"ग्रुप"},{id:"orders",icon:"📦",label:"ऑर्डर"},{id:"agent",icon:"🤝",label:"एजेंट"},{id:"profile",icon:"👤",label:"मैं"}];
  return (
    <div style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:420,background:"#fff",borderTop:`2px solid ${C.border}`,display:"flex",boxShadow:"0 -4px 20px rgba(0,0,0,0.08)",zIndex:200}}>
      {tabs.map(t=>(
        <button key={t.id} onClick={()=>go(t.id)} style={{flex:1,padding:"10px 0",background:"none",border:"none",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:2}}>
          <span style={{fontSize:22}}>{t.icon}</span>
          <span style={{fontSize:11,fontWeight:screen===t.id?700:400,color:screen===t.id?C.saffron:C.textLight}}>{t.label}</span>
          {screen===t.id&&<div style={{width:4,height:4,borderRadius:"50%",background:C.saffron}}/>}
        </button>
      ))}
    </div>
  );
};

const GroupBar = ({joined,target,size="md"}) => {
  const p=Math.min((joined/target)*100,100);
  return (
    <div>
      <div style={{background:"#F0E8DF",borderRadius:99,height:size==="sm"?8:12,overflow:"hidden"}}>
        <div style={{width:`${p}%`,height:"100%",background:`linear-gradient(90deg,${C.saffron},${C.gold})`,borderRadius:99,transition:"width 0.6s ease"}}/>
      </div>
      {size!=="sm"&&<div style={{display:"flex",justifyContent:"space-between",marginTop:5,fontSize:12,color:C.textMid}}>
        <span><b style={{color:C.saffron}}>{joined}</b>/{target} लोग जुड़े</span>
        <span style={{color:C.green,fontWeight:600}}>{joined>=target?"✅ ग्रुप पूरा!":`${target-joined} और चाहिए`}</span>
      </div>}
    </div>
  );
};

const Btn = ({children,onClick,variant="primary",size="lg",disabled=false,style:s={}}) => {
  const V={
    primary:{background:C.saffron,color:"#fff",boxShadow:`0 4px 16px ${C.saffron}44`},
    secondary:{background:C.greenBg,color:C.green,border:`2px solid ${C.green}`},
    ghost:{background:"transparent",color:C.saffron,border:`2px solid ${C.saffron}`},
    wheat:{background:C.wheat,color:"#fff",boxShadow:`0 4px 16px ${C.wheat}44`},
    purple:{background:C.purple,color:"#fff",boxShadow:`0 4px 16px ${C.purple}44`},
    red:{background:C.red,color:"#fff"},
  };
  const S={sm:{padding:"8px 14px",fontSize:13},md:{padding:"12px 20px",fontSize:15},lg:{padding:"16px 24px",fontSize:17,width:"100%"}};
  return <button onClick={disabled?undefined:onClick} style={{border:"none",borderRadius:14,cursor:disabled?"not-allowed":"pointer",fontFamily:FF,fontWeight:700,letterSpacing:0.3,transition:"all 0.15s",opacity:disabled?0.5:1,...V[variant],...S[size],...s}}>{children}</button>;
};
const Card = ({children,style:s={}}) => <div style={{background:C.card,borderRadius:16,padding:16,boxShadow:"0 2px 12px rgba(0,0,0,0.06)",...s}}>{children}</div>;
const Badge = ({children,color=C.saffron}) => <span style={{background:color+"22",color,borderRadius:6,padding:"2px 8px",fontSize:11,fontWeight:700}}>{children}</span>;

// Toast notification
const Toast = ({msg,onDone}) => {
  useEffect(()=>{const t=setTimeout(onDone,2200);return()=>clearTimeout(t);},[]);
  return (
    <div style={{position:"fixed",top:80,left:"50%",transform:"translateX(-50%)",background:"#1A1A1A",color:"#fff",padding:"10px 20px",borderRadius:99,fontSize:14,fontWeight:600,zIndex:9999,whiteSpace:"nowrap",boxShadow:"0 4px 20px rgba(0,0,0,0.3)",animation:"slideDown 0.3s ease"}}>
      {msg}
    </div>
  );
};

// Modal / Share Sheet
const ShareSheet = ({link,onClose,onWhatsApp,onSMS}) => (
  <div style={{position:"fixed",inset:0,zIndex:5000,display:"flex",flexDirection:"column",justifyContent:"flex-end"}}>
    <div onClick={onClose} style={{flex:1,background:"rgba(0,0,0,0.5)"}}/>
    <div style={{background:"#fff",borderRadius:"20px 20px 0 0",padding:24,fontFamily:FF}}>
      <div style={{width:40,height:4,borderRadius:99,background:C.border,margin:"0 auto 16px"}}/>
      <div style={{fontSize:16,fontWeight:700,marginBottom:4}}>📲 शेयर करो</div>
      <div style={{fontSize:13,color:C.textLight,marginBottom:16}}>दोस्तों को बुलाओ, सबको सस्ता मिलेगा!</div>
      <div style={{background:C.bg,borderRadius:10,padding:"10px 14px",fontSize:13,color:C.textMid,marginBottom:16,wordBreak:"break-all"}}>{link}</div>
      <div style={{display:"flex",gap:10,marginBottom:12}}>
        <button onClick={onWhatsApp} style={{flex:1,padding:"14px 0",borderRadius:12,background:"#25D366",border:"none",color:"#fff",fontSize:15,fontWeight:700,cursor:"pointer",fontFamily:FF}}>📱 WhatsApp</button>
        <button onClick={onSMS} style={{flex:1,padding:"14px 0",borderRadius:12,background:"#1976D2",border:"none",color:"#fff",fontSize:15,fontWeight:700,cursor:"pointer",fontFamily:FF}}>💬 SMS</button>
      </div>
      <Btn variant="ghost" onClick={onClose}>बंद करो</Btn>
    </div>
  </div>
);

// Coins animation
const CoinPop = ({amount,onDone}) => {
  useEffect(()=>{const t=setTimeout(onDone,1800);return()=>clearTimeout(t);},[]);
  return (
    <div style={{position:"fixed",top:"40%",left:"50%",transform:"translate(-50%,-50%)",zIndex:9999,textAlign:"center",pointerEvents:"none"}}>
      <div style={{fontSize:56,animation:"coinPop 1.8s ease forwards"}}>🪙</div>
      <div style={{fontSize:28,fontWeight:900,color:C.gold,marginTop:8}}>+{amount} सिक्के!</div>
    </div>
  );
};

// ── SCREENS ──────────────────────────────────────────────────────

// 1. SPLASH
const Splash = ({onDone}) => {
  useEffect(()=>{const t=setTimeout(onDone,2500);return()=>clearTimeout(t);},[]);
  return (
    <div style={{background:`linear-gradient(135deg,${C.saffron} 0%,${C.saffronDark} 50%,#8B2500 100%)`,height:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:20,color:"#fff",fontFamily:FF}}>
      <div style={{fontSize:80,animation:"pulse 1.5s ease infinite"}}>🤝</div>
      <div style={{textAlign:"center"}}>
        <div style={{fontSize:48,fontWeight:900,letterSpacing:-1}}>Induo</div>
        <div style={{fontSize:16,opacity:0.85,marginTop:6}}>इंडुओ — मिलकर खरीदो, सस्ता पाओ</div>
      </div>
      <div style={{fontSize:13,opacity:0.55,marginTop:20}}>भारत का अपना ग्रुप बाज़ार 🇮🇳</div>
      <div style={{position:"absolute",bottom:50,display:"flex",gap:6}}>
        {[0,1,2].map(i=><div key={i} style={{width:i===0?24:8,height:8,borderRadius:99,background:i===0?"#fff":"rgba(255,255,255,0.35)"}}/>)}
      </div>
    </div>
  );
};

// 2. HOME
const Home = ({products,coins,setScreen,setProd,setSearch,search}) => {
  const [cat,setCat]=useState("सब");
  const [showNotifs,setShowNotifs]=useState(false);
  const filtered = products.filter(p=>
    (cat==="सब"||p.category===cat) &&
    (!search || p.name.includes(search) || p.category.includes(search) || p.seller.includes(search))
  );
  const notifs = [
    {icon:"👥",msg:"आपका ग्रुप पूरा हो गया! चावल 10kg",time:"2 मिनट पहले"},
    {icon:"🪙",msg:"रमेश ने जॉइन किया — 20 सिक्के मिले!",time:"1 घंटे पहले"},
    {icon:"📦",msg:"ऑर्डर #IND-2847 रास्ते में है",time:"3 घंटे पहले"},
  ];
  return (
    <Screen>
      {/* Header */}
      <div style={{background:`linear-gradient(135deg,${C.saffron},${C.saffronDark})`,padding:"16px 16px 24px",color:"#fff"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
          <div><div style={{fontSize:12,opacity:0.8}}>नमस्ते 👋</div><div style={{fontSize:20,fontWeight:800}}>रमेश जी</div></div>
          <div style={{display:"flex",gap:8}}>
            <button onClick={()=>setScreen("invite")} style={{background:"rgba(255,255,255,0.2)",border:"none",borderRadius:10,padding:"8px 12px",color:"#fff",cursor:"pointer",fontSize:13,fontWeight:600,fontFamily:FF}}>🎁 बुलाओ</button>
            <button onClick={()=>setShowNotifs(v=>!v)} style={{position:"relative",background:"rgba(255,255,255,0.2)",border:"none",borderRadius:10,padding:"8px 10px",color:"#fff",cursor:"pointer",fontSize:18}}>
              🔔
              <span style={{position:"absolute",top:4,right:4,width:8,height:8,borderRadius:"50%",background:C.red,border:"2px solid transparent"}}/>
            </button>
          </div>
        </div>
        {/* Search */}
        <div style={{background:"#fff",borderRadius:12,padding:"10px 14px",display:"flex",alignItems:"center",gap:8}}>
          <span style={{fontSize:18}}>🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="चावल, खाद, कुदाल..."
            style={{border:"none",outline:"none",fontSize:15,flex:1,fontFamily:FF,color:C.text,background:"transparent"}}/>
          {search&&<button onClick={()=>setSearch("")} style={{background:"none",border:"none",fontSize:18,cursor:"pointer",color:C.textLight}}>✕</button>}
        </div>
      </div>

      {/* Notification panel */}
      {showNotifs&&(
        <div style={{background:"#fff",borderLeft:`3px solid ${C.saffron}`,marginBottom:2,boxShadow:"0 4px 12px rgba(0,0,0,0.1)"}}>
          {notifs.map((n,i)=>(
            <div key={i} style={{padding:"10px 16px",borderBottom:i<notifs.length-1?`1px solid ${C.border}`:"none",display:"flex",gap:10,alignItems:"flex-start"}}>
              <span style={{fontSize:22}}>{n.icon}</span>
              <div style={{flex:1}}><div style={{fontSize:13,fontWeight:600}}>{n.msg}</div><div style={{fontSize:11,color:C.textLight}}>{n.time}</div></div>
            </div>
          ))}
        </div>
      )}

      {/* Coins Banner */}
      <div style={{padding:"0 16px",marginTop:-12}}>
        <div onClick={()=>setScreen("profile")} style={{background:C.goldLight,border:`1.5px solid ${C.gold}`,borderRadius:14,padding:"12px 16px",display:"flex",alignItems:"center",gap:10,cursor:"pointer"}}>
          <span style={{fontSize:28}}>🪙</span>
          <div style={{flex:1}}><div style={{fontSize:13,fontWeight:700,color:C.saffronDark}}>आपके {coins} Induo सिक्के</div><div style={{fontSize:11,color:C.textMid}}>अगला ग्रुप जीतने पर 50 सिक्के!</div></div>
          <Badge color={C.gold}>देखो →</Badge>
        </div>
      </div>

      {/* Active Groups Alert */}
      <div style={{padding:"10px 16px 0"}}>
        <div style={{background:C.greenBg,border:`1.5px solid ${C.green}`,borderRadius:14,padding:"12px 16px",display:"flex",alignItems:"center",gap:10}}>
          <span style={{fontSize:24}}>⏱️</span>
          <div style={{flex:1}}><div style={{fontSize:13,fontWeight:700,color:C.green}}>{products.filter(p=>p.group.joined>0).length} ग्रुप खरीदारी चल रही है!</div><div style={{fontSize:11,color:C.textMid}}>जल्दी करो — समय कम है</div></div>
          <button onClick={()=>setScreen("groups")} style={{background:C.green,color:"#fff",border:"none",borderRadius:8,padding:"6px 10px",fontSize:12,cursor:"pointer",fontWeight:600,fontFamily:FF}}>देखो</button>
        </div>
      </div>

      {/* Categories */}
      <div style={{padding:"14px 0 8px"}}>
        <div style={{overflowX:"auto",display:"flex",gap:8,padding:"0 16px",scrollbarWidth:"none"}}>
          {CATS.map(c=>(
            <button key={c} onClick={()=>setCat(c)} style={{whiteSpace:"nowrap",padding:"8px 16px",borderRadius:99,border:"none",cursor:"pointer",fontSize:14,fontWeight:600,background:cat===c?C.saffron:"#fff",color:cat===c?"#fff":C.textMid,boxShadow:cat===c?`0 2px 8px ${C.saffron}44`:"0 1px 4px rgba(0,0,0,0.08)",transition:"all 0.2s",fontFamily:FF}}>{c}</button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      {filtered.length===0?(
        <div style={{textAlign:"center",padding:"40px 20px",color:C.textLight}}>
          <div style={{fontSize:48}}>🔍</div>
          <div style={{fontSize:16,marginTop:8}}>"{search}" नहीं मिला</div>
          <button onClick={()=>setSearch("")} style={{marginTop:12,background:C.saffron,color:"#fff",border:"none",borderRadius:10,padding:"8px 16px",cursor:"pointer",fontFamily:FF,fontWeight:600}}>सब देखो</button>
        </div>
      ):(
        <div style={{padding:"0 16px",display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          {filtered.map(p=>(
            <div key={p.id} onClick={()=>{setProd(p);setScreen("product");}} style={{background:"#fff",borderRadius:16,overflow:"hidden",boxShadow:"0 2px 12px rgba(0,0,0,0.07)",cursor:"pointer",transition:"transform 0.15s"}}
              onMouseDown={e=>e.currentTarget.style.transform="scale(0.97)"}
              onMouseUp={e=>e.currentTarget.style.transform="scale(1)"}
              onTouchStart={e=>e.currentTarget.style.transform="scale(0.97)"}
              onTouchEnd={e=>e.currentTarget.style.transform="scale(1)"}>
              <div style={{background:`linear-gradient(135deg,${C.goldLight},#FFF)`,fontSize:52,textAlign:"center",padding:"20px 0"}}>{p.img}</div>
              <div style={{padding:"10px 10px 12px"}}>
                <div style={{fontSize:13,fontWeight:700,lineHeight:1.3,marginBottom:4}}>{p.name}</div>
                <div style={{fontSize:11,color:C.textLight,marginBottom:6}}>{p.category}</div>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                  <div>
                    <span style={{fontSize:16,fontWeight:800,color:C.saffron}}>₹{p.tiers[2].price}</span>
                    <span style={{fontSize:11,color:C.textLight,textDecoration:"line-through",marginLeft:4}}>₹{p.tiers[0].price}</span>
                  </div>
                  <Badge color={C.green}>{pct(p.tiers[2].price,p.tiers[0].price)}% छूट</Badge>
                </div>
                <GroupBar joined={p.group.joined} target={p.group.target} size="sm"/>
                <div style={{fontSize:11,color:C.textMid,marginTop:4}}>⏰ {fmtTime(p.group.timeLeft)}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Screen>
  );
};

// 3. PRODUCT DETAIL
const ProductDetail = ({p,setScreen,setCtx,addOrder,addCoins,toast}) => {
  const [qty,setQty]=useState(1);
  if(!p) return null;

  // FIX: correct tier highlight based on qty
  let tierIdx=0;
  for(let i=p.tiers.length-1;i>=0;i--){if(qty>=p.tiers[i].qty){tierIdx=i;break;}}
  const cur=priceFor(p.tiers,qty);
  const saved=p.tiers[0].price-cur;

  return (
    <Screen>
      <NavBar title={p.name} onBack={()=>setScreen("home")}/>
      <div style={{background:`linear-gradient(160deg,${C.goldLight} 60%,${C.saffron}22)`,fontSize:96,textAlign:"center",padding:"28px 0 18px"}}>{p.img}</div>
      <div style={{padding:"0 16px"}}>
        <div style={{marginTop:14,marginBottom:4}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
            <div style={{flex:1,paddingRight:12}}>
              <h2 style={{margin:0,fontSize:20,fontWeight:800,lineHeight:1.2}}>{p.name}</h2>
              <div style={{fontSize:13,color:C.textLight,marginTop:3}}>by {p.seller}</div>
            </div>
            <div style={{textAlign:"right",flexShrink:0}}>
              <div style={{fontSize:26,fontWeight:900,color:C.saffron}}>₹{cur}</div>
              {saved>0&&<div style={{fontSize:12,color:C.green,fontWeight:600}}>₹{saved} बचत 🎉</div>}
            </div>
          </div>
          <div style={{display:"flex",gap:6,marginTop:8,flexWrap:"wrap"}}>
            <span style={{fontSize:13}}>⭐ {p.rating}</span>
            <span style={{fontSize:13,color:C.textLight}}>({p.reviews} समीक्षा)</span>
            <Badge>{p.category}</Badge>
          </div>
        </div>

        {/* FIXED: Price Tiers — highlight updates live with qty */}
        <Card style={{margin:"14px 0"}}>
          <div style={{fontSize:14,fontWeight:700,marginBottom:10}}>💰 ग्रुप प्राइस — जितने लोग, उतना सस्ता</div>
          <div style={{display:"flex",gap:8}}>
            {p.tiers.map((t,i)=>(
              <div key={i} onClick={()=>setQty(t.qty)} style={{flex:1,padding:"10px 6px",borderRadius:12,textAlign:"center",cursor:"pointer",
                background:tierIdx===i?C.saffron:i===0?"#FFF":C.greenBg,
                border:`2px solid ${tierIdx===i?C.saffron:i===0?C.border:C.green}`,
                transform:tierIdx===i?"scale(1.04)":"scale(1)",transition:"all 0.2s"}}>
                <div style={{fontSize:11,color:tierIdx===i?"#fff":C.textLight,marginBottom:2}}>{t.qty===1?"अकेले":`${t.qty}+ लोग`}</div>
                <div style={{fontSize:17,fontWeight:800,color:tierIdx===i?"#fff":i===0?C.text:C.green}}>₹{t.price}</div>
                {i>0&&<div style={{fontSize:10,color:tierIdx===i?"#FFE0B2":C.green,marginTop:2}}>{pct(t.price,p.tiers[0].price)}% बचत</div>}
              </div>
            ))}
          </div>
          <div style={{fontSize:12,color:C.textMid,marginTop:8,textAlign:"center"}}>👆 किसी पर टैप करो या नीचे मात्रा बदलो</div>
        </Card>

        {/* Active Group */}
        <Card style={{marginBottom:14,border:`2px solid ${C.saffron}`}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
            <div style={{fontSize:14,fontWeight:700}}>👥 चल रहा ग्रुप</div>
            <div style={{background:"#FFF3E0",color:C.saffron,borderRadius:8,padding:"3px 8px",fontSize:12,fontWeight:600}}>⏰ {fmtTime(p.group.timeLeft)}</div>
          </div>
          <GroupBar joined={p.group.joined} target={p.group.target}/>
          <div style={{marginTop:12}}>
            <Btn size="md" onClick={()=>{setCtx({product:p});setScreen("joinGroup");}}>इस ग्रुप में जुड़ो →</Btn>
          </div>
        </Card>

        {/* Qty Picker */}
        <Card style={{marginBottom:14}}>
          <div style={{fontSize:14,fontWeight:700,marginBottom:10}}>कितना चाहिए?</div>
          <div style={{display:"flex",alignItems:"center",gap:16,justifyContent:"center"}}>
            <button onClick={()=>setQty(q=>Math.max(1,q-1))} style={{width:46,height:46,borderRadius:12,background:C.border,border:"none",fontSize:22,cursor:"pointer",fontWeight:700}}>−</button>
            <span style={{fontSize:26,fontWeight:900,minWidth:44,textAlign:"center"}}>{qty}</span>
            <button onClick={()=>setQty(q=>q+1)} style={{width:46,height:46,borderRadius:12,background:C.saffron,border:"none",fontSize:22,color:"#fff",cursor:"pointer",fontWeight:700}}>+</button>
          </div>
          <div style={{textAlign:"center",marginTop:8,fontSize:13,color:C.textMid}}>
            कुल: <b style={{color:C.saffron}}>₹{cur*qty}</b>
            {saved>0&&<span style={{color:C.green,marginLeft:8}}>• ₹{saved*qty} बचत!</span>}
          </div>
        </Card>

        <div style={{display:"flex",flexDirection:"column",gap:10,paddingBottom:20}}>
          <Btn onClick={()=>{setCtx({product:p});setScreen("startGroup");}}>🚀 नया ग्रुप शुरू करो</Btn>
          <Btn variant="ghost" onClick={()=>{setCtx({product:p,solo:true});setScreen("payment");}}>अकेले खरीदो ₹{p.tiers[0].price*qty}</Btn>
        </div>
      </div>
    </Screen>
  );
};

// 4. START GROUP
const StartGroup = ({ctx,setScreen,addCoins,toast,setProducts}) => {
  const p=ctx?.product;
  const [targetSize,setTargetSize]=useState(5);
  const [hours,setHours]=useState(24);
  const [created,setCreated]=useState(false);
  const [showShare,setShowShare]=useState(false);
  if(!p) return null;
  const gp=priceFor(p.tiers,targetSize);
  const save=p.tiers[0].price-gp;
  const link=`induo.app/group/${p.id}-${Date.now().toString(36)}`;

  const handleCreate = () => {
    setProducts(ps=>ps.map(pr=>pr.id===p.id?{...pr,group:{...pr.group,target:targetSize,timeLeft:hours*60}}:pr));
    addCoins(10);
    toast("✅ ग्रुप बन गया! 10 सिक्के मिले 🪙");
    setCreated(true);
  };

  if(created) return (
    <Screen>
      <NavBar title="ग्रुप बन गया!" onBack={()=>setScreen("home")}/>
      <div style={{padding:20,textAlign:"center"}}>
        <div style={{fontSize:72,marginBottom:8}}>🎉</div>
        <div style={{fontSize:22,fontWeight:900,color:C.green,marginBottom:6}}>ग्रुप बन गया!</div>
        <div style={{fontSize:15,color:C.textMid,marginBottom:20}}>{targetSize} लोग जुड़ेंगे तो ₹{save} की बचत!</div>
        <Card style={{marginBottom:20,textAlign:"left"}}>
          {[["प्रोडक्ट",p.name],["ग्रुप साइज",`${targetSize} लोग`],["समय",`${hours} घंटे`],["ग्रुप प्राइस",`₹${gp}`],["बचत",`₹${save} प्रति व्यक्ति`]].map(([k,v])=>(
            <div key={k} style={{display:"flex",justifyContent:"space-between",marginBottom:8,fontSize:14}}>
              <span style={{color:C.textMid}}>{k}</span><span style={{fontWeight:700}}>{v}</span>
            </div>
          ))}
        </Card>
        <Btn onClick={()=>setShowShare(true)}>📲 दोस्तों को बुलाओ</Btn>
        <div style={{marginTop:10}}><Btn variant="ghost" onClick={()=>setScreen("home")}>होम पर जाओ</Btn></div>
      </div>
      {showShare&&<ShareSheet link={link} onClose={()=>setShowShare(false)} onWhatsApp={()=>{toast("📱 WhatsApp खुल रहा है!");setShowShare(false);addCoins(5);}} onSMS={()=>{toast("💬 SMS भेजा गया!");setShowShare(false);}}/>}
    </Screen>
  );

  return (
    <Screen>
      <NavBar title="नया ग्रुप बनाओ" onBack={()=>setScreen("product")}/>
      <div style={{padding:16}}>
        <Card style={{display:"flex",gap:14,alignItems:"center",marginBottom:16}}>
          <span style={{fontSize:42}}>{p.img}</span>
          <div><div style={{fontWeight:700,fontSize:15}}>{p.name}</div><div style={{fontSize:13,color:C.textLight}}>{p.seller}</div></div>
        </Card>

        <Card style={{marginBottom:14}}>
          <div style={{fontSize:15,fontWeight:700,marginBottom:4}}>ग्रुप का आकार चुनो</div>
          <div style={{fontSize:12,color:C.textLight,marginBottom:12}}>जितने लोग, उतना सस्ता</div>
          <div style={{display:"flex",gap:8}}>
            {[3,5,10,20].map(s=>(
              <button key={s} onClick={()=>setTargetSize(s)} style={{flex:1,padding:"14px 0",borderRadius:12,border:`2px solid ${targetSize===s?C.saffron:C.border}`,background:targetSize===s?"#FFF3E0":"#fff",cursor:"pointer",fontWeight:700,fontSize:18,color:targetSize===s?C.saffron:C.textMid,transition:"all 0.2s",fontFamily:FF}}>{s}</button>
            ))}
          </div>
        </Card>

        <Card style={{marginBottom:14}}>
          <div style={{fontSize:15,fontWeight:700,marginBottom:12}}>समय सीमा</div>
          <div style={{display:"flex",gap:8}}>
            {[12,24,48,72].map(h=>(
              <button key={h} onClick={()=>setHours(h)} style={{flex:1,padding:"12px 0",borderRadius:12,border:`2px solid ${hours===h?C.green:C.border}`,background:hours===h?C.greenBg:"#fff",cursor:"pointer",fontWeight:600,fontSize:14,color:hours===h?C.green:C.textMid,transition:"all 0.2s",fontFamily:FF}}>{h}घं.</button>
            ))}
          </div>
        </Card>

        <div style={{background:`linear-gradient(135deg,${C.saffron}12,${C.gold}10)`,border:`2px solid ${C.saffron}40`,borderRadius:16,padding:16,marginBottom:20}}>
          <div style={{fontSize:15,fontWeight:700,marginBottom:10}}>📊 सारांश</div>
          {[["एक दाम",`₹${p.tiers[0].price}`],[`ग्रुप दाम (${targetSize} लोग)`,`₹${gp}`],["हर व्यक्ति की बचत",`₹${save} 🎉`]].map(([k,v])=>(
            <div key={k} style={{display:"flex",justifyContent:"space-between",marginBottom:7}}>
              <span style={{fontSize:14,color:C.textMid}}>{k}</span>
              <span style={{fontSize:14,fontWeight:700,color:k.includes("बचत")?C.green:C.text}}>{v}</span>
            </div>
          ))}
        </div>
        <Btn onClick={handleCreate}>🎉 ग्रुप बनाओ!</Btn>
      </div>
    </Screen>
  );
};

// 5. JOIN GROUP
const JoinGroup = ({ctx,setScreen,setCtx,addCoins,updateGroupJoined,toast}) => {
  const p=ctx?.product;
  const [joined,setJoined]=useState(false);
  const [showShare,setShowShare]=useState(false);
  if(!p) return null;
  const {joined:cur,target,timeLeft}=p.group;
  const gp=priceFor(p.tiers,target);
  const newCount=Math.min(cur+1,target);
  const link=`induo.app/join/${p.id}`;

  const handleJoin = () => {
    updateGroupJoined(p.id, newCount);
    addCoins(5);
    toast("✅ ग्रुप में जुड़ गए! 5 सिक्के मिले 🪙");
    setJoined(true);
    setCtx({...ctx, product:{...p,group:{...p.group,joined:newCount}}});
  };

  if(joined) return (
    <Screen>
      <NavBar title="बधाई हो!" onBack={()=>setScreen("home")}/>
      <div style={{padding:20,textAlign:"center"}}>
        <div style={{fontSize:80,marginBottom:12}}>🎊</div>
        <div style={{fontSize:24,fontWeight:900,color:C.green,marginBottom:6}}>बधाई हो!</div>
        <div style={{fontSize:16,color:C.textMid,marginBottom:4}}>आप ग्रुप में जुड़ गए हैं</div>
        <div style={{fontSize:28,fontWeight:900,color:C.saffron,marginBottom:20}}>₹{p.tiers[0].price-gp} बचाए! 💰</div>
        <Card style={{marginBottom:16}}>
          <GroupBar joined={newCount} target={target}/>
          {newCount<target&&<div style={{marginTop:10,fontSize:13,color:C.textMid,textAlign:"center"}}>{target-newCount} और लोग चाहिए — और सस्ता होगा!</div>}
        </Card>
        <Btn onClick={()=>setShowShare(true)}>📲 दोस्तों को बुलाओ — 20 सिक्के!</Btn>
        <div style={{marginTop:10}}><Btn variant="ghost" onClick={()=>setScreen("payment")}>💳 अभी पेमेंट करो</Btn></div>
        <div style={{marginTop:10}}><Btn variant="secondary" onClick={()=>setScreen("home")}>🏠 होम</Btn></div>
      </div>
      {showShare&&<ShareSheet link={link} onClose={()=>setShowShare(false)} onWhatsApp={()=>{addCoins(20);toast("🎉 शेयर किया! 20 सिक्के मिले 🪙");setShowShare(false);}} onSMS={()=>{addCoins(10);toast("💬 SMS भेजा! 10 सिक्के मिले 🪙");setShowShare(false);}}/>}
    </Screen>
  );

  return (
    <Screen>
      <NavBar title="ग्रुप में जुड़ो" onBack={()=>setScreen("product")}/>
      <div style={{padding:16}}>
        <div style={{background:`linear-gradient(135deg,${C.saffron},${C.saffronDark})`,borderRadius:20,padding:24,color:"#fff",textAlign:"center",marginBottom:16}}>
          <div style={{fontSize:60,marginBottom:8}}>{p.img}</div>
          <div style={{fontSize:18,fontWeight:800,marginBottom:4}}>{p.name}</div>
          <div style={{fontSize:30,fontWeight:900,marginBottom:4}}>₹{gp}</div>
          <div style={{fontSize:14,opacity:0.9,textDecoration:"line-through"}}>₹{p.tiers[0].price} (अकेले)</div>
          <div style={{fontSize:16,fontWeight:700,marginTop:4,color:C.goldLight}}>💰 ₹{p.tiers[0].price-gp} की बचत!</div>
        </div>

        <Card style={{marginBottom:14}}>
          <div style={{fontSize:15,fontWeight:700,marginBottom:12}}>ग्रुप की स्थिति</div>
          <GroupBar joined={cur} target={target}/>
          <div style={{background:"#FFF3E0",borderRadius:10,padding:"10px 12px",marginTop:12,fontSize:13,color:C.saffronDark,fontWeight:600}}>⏰ सिर्फ {fmtTime(timeLeft)} बाकी — जल्दी करो!</div>
        </Card>

        <Card style={{marginBottom:16}}>
          <div style={{fontSize:14,fontWeight:700,marginBottom:8}}>👥 {cur} लोग पहले से जुड़े हैं</div>
          <div style={{display:"flex"}}>
            {Array.from({length:Math.min(cur,6)}).map((_,i)=>(
              <div key={i} style={{width:36,height:36,borderRadius:"50%",background:`hsl(${i*45+15},65%,60%)`,border:"2.5px solid #fff",marginLeft:i>0?-10:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14}}>👤</div>
            ))}
            {cur>6&&<div style={{width:36,height:36,borderRadius:"50%",background:C.border,border:"2.5px solid #fff",marginLeft:-10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:C.textMid}}>+{cur-6}</div>}
          </div>
        </Card>

        <Btn onClick={handleJoin}>✅ ग्रुप में जुड़ो — ₹{gp} में</Btn>
      </div>
    </Screen>
  );
};

// 6. PAYMENT
const Payment = ({ctx,setScreen,addOrder,addCoins,toast}) => {
  const p=ctx?.product;
  const [method,setMethod]=useState(null);
  const [step,setStep]=useState(1);
  const [commodity,setCommodity]=useState("गेहूं");
  const [kg,setKg]=useState(5);
  const [upiId,setUpiId]=useState("");
  const gp = p ? (ctx.solo ? p.tiers[0].price : priceFor(p.tiers,p.group.target)) : 0;

  const methods=[
    {id:"upi",icon:"📱",label:"UPI",sub:"PhonePe, GPay, Paytm",color:C.green},
    {id:"cash",icon:"💵",label:"कैश",sub:"एजेंट को दो",color:C.saffron},
    {id:"commodity",icon:"🌾",label:"अनाज में",sub:"गेहूं / चावल / मक्का",color:C.wheat},
    {id:"credit",icon:"🤝",label:"उधार",sub:"फसल बेचने के बाद — 0% ब्याज",color:C.purple},
  ];

  const handlePay = () => {
    if(method==="upi"&&!upiId.trim()){toast("⚠️ UPI ID डालो");return;}
    addCoins(15);
    if(p) addOrder({id:`#IND-${Math.floor(Math.random()*9000+1000)}`,product:`${p.img} ${p.name}`,sc:1,amount:`₹${gp}`,date:"आज",pay:method==="commodity"?`🌾 ${commodity} ${kg}kg`:method==="credit"?"उधार (फसल बाद)":method==="cash"?"कैश":"UPI",steps:["ऑर्डर मिला","पैक हो रहा","रास्ते में","पहुंच गया"]});
    toast("✅ ऑर्डर हो गया! 15 सिक्के मिले 🪙");
    setStep(2);
  };

  if(step===2) return (
    <Screen>
      <NavBar title="✅ ऑर्डर हो गया!"/>
      <div style={{padding:20,textAlign:"center"}}>
        <div style={{fontSize:80,marginBottom:12}}>{method==="upi"?"✅":method==="cash"?"🤝":method==="commodity"?"🌾":"📝"}</div>
        <div style={{fontSize:22,fontWeight:900,color:C.green,marginBottom:6}}>{method==="credit"?"उधार दर्ज हो गया!":"ऑर्डर हो गया!"}</div>
        <div style={{fontSize:16,color:C.textMid,marginBottom:20}}>राशि: ₹{gp}</div>
        {method==="commodity"&&(
          <Card style={{marginBottom:16,textAlign:"left",background:C.wheatBg,border:`2px solid ${C.wheat}`}}>
            <div style={{fontWeight:700,marginBottom:8,fontSize:15}}>🌾 अनाज विवरण</div>
            <div style={{fontSize:14,color:C.textMid}}>अनाज: <b>{commodity}</b></div>
            <div style={{fontSize:14,color:C.textMid}}>मात्रा: <b>{kg} किलो</b></div>
            <div style={{fontSize:14,color:C.textMid,marginTop:8}}>एजेंट <b>रमेश पटेल</b> 2-3 दिन में आएंगे।</div>
          </Card>
        )}
        {method==="credit"&&(
          <Card style={{marginBottom:16,textAlign:"left",background:"#EDE7F6",border:`2px solid ${C.purple}`}}>
            <div style={{fontWeight:700,marginBottom:8,color:C.purple}}>📝 उधार विवरण</div>
            <div style={{fontSize:14}}>राशि: ₹{gp} | ब्याज: 0% (3 महीने)</div>
            <div style={{fontSize:14,marginTop:4,color:C.textMid}}>फसल कटाई के बाद चुकाएं</div>
          </Card>
        )}
        {method==="cash"&&(
          <Card style={{marginBottom:16,textAlign:"left",background:C.greenBg,border:`2px solid ${C.green}`}}>
            <div style={{fontWeight:700,marginBottom:8,color:C.green}}>💵 कैश भुगतान</div>
            <div style={{fontSize:14}}>एजेंट <b>रमेश पटेल</b> डिलीवरी पर ₹{gp} लेंगे।</div>
          </Card>
        )}
        <Btn onClick={()=>setScreen("orders")}>📦 ऑर्डर ट्रैक करो</Btn>
        <div style={{marginTop:10}}><Btn variant="ghost" onClick={()=>setScreen("home")}>🏠 होम पर जाओ</Btn></div>
      </div>
    </Screen>
  );

  return (
    <Screen>
      <NavBar title="पेमेंट चुनो" onBack={()=>setScreen(ctx?.solo?"product":"joinGroup")}/>
      <div style={{padding:16}}>
        {p&&<Card style={{display:"flex",gap:12,alignItems:"center",marginBottom:18}}>
          <span style={{fontSize:38}}>{p.img}</span>
          <div style={{flex:1}}><div style={{fontWeight:700,fontSize:15}}>{p.name}</div><div style={{fontSize:12,color:C.textLight}}>{p.seller}</div></div>
          <div style={{textAlign:"right"}}><div style={{fontSize:22,fontWeight:900,color:C.saffron}}>₹{gp}</div><div style={{fontSize:11,color:C.textLight}}>{ctx?.solo?"अकेले":"ग्रुप प्राइस"}</div></div>
        </Card>}

        <div style={{fontSize:15,fontWeight:700,marginBottom:12}}>भुगतान का तरीका चुनो</div>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {methods.map(m=>(
            <div key={m.id} onClick={()=>setMethod(m.id)} style={{background:method===m.id?m.color+"18":"#fff",border:`2px solid ${method===m.id?m.color:C.border}`,borderRadius:14,padding:"14px 16px",display:"flex",alignItems:"center",gap:14,cursor:"pointer",transition:"all 0.2s"}}>
              <span style={{fontSize:28}}>{m.icon}</span>
              <div style={{flex:1}}><div style={{fontWeight:700,fontSize:15}}>{m.label}</div><div style={{fontSize:12,color:C.textLight}}>{m.sub}</div></div>
              <div style={{width:22,height:22,borderRadius:"50%",border:`2.5px solid ${method===m.id?m.color:C.border}`,background:method===m.id?m.color:"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                {method===m.id&&<span style={{color:"#fff",fontSize:14,fontWeight:900}}>✓</span>}
              </div>
            </div>
          ))}
        </div>

        {/* UPI detail */}
        {method==="upi"&&(
          <Card style={{marginTop:14,border:`2px solid ${C.green}`}}>
            <div style={{fontSize:14,fontWeight:700,marginBottom:10}}>📱 UPI ID डालो</div>
            <input value={upiId} onChange={e=>setUpiId(e.target.value)} placeholder="yourname@upi"
              style={{width:"100%",padding:"12px 14px",borderRadius:10,border:`1.5px solid ${C.border}`,fontSize:15,fontFamily:FF,outline:"none",boxSizing:"border-box"}}/>
            <div style={{fontSize:12,color:C.textLight,marginTop:6}}>PhonePe, Google Pay, Paytm — सब चलेगा</div>
          </Card>
        )}

        {/* Commodity detail */}
        {method==="commodity"&&(
          <Card style={{marginTop:14,border:`2px solid ${C.wheat}`}}>
            <div style={{fontSize:14,fontWeight:700,marginBottom:10}}>🌾 अनाज चुनो</div>
            <div style={{display:"flex",gap:8,marginBottom:14}}>
              {["गेहूं","चावल","मक्का","ज्वार"].map(c=>(
                <button key={c} onClick={()=>setCommodity(c)} style={{flex:1,padding:"10px 0",borderRadius:10,border:"none",background:commodity===c?C.wheat:C.border,color:commodity===c?"#fff":C.textMid,fontWeight:600,fontSize:13,cursor:"pointer",fontFamily:FF,transition:"all 0.2s"}}>{c}</button>
              ))}
            </div>
            <div style={{fontSize:14,fontWeight:700,marginBottom:8}}>
              मात्रा: <span style={{color:C.wheat}}>{kg} किलो</span>
              <span style={{fontSize:12,color:C.textLight,marginLeft:8}}>(≈ ₹{Math.round(kg*(commodity==="गेहूं"?22:commodity==="चावल"?40:commodity==="मक्का"?18:25))})</span>
            </div>
            <input type="range" min={1} max={50} value={kg} onChange={e=>setKg(Number(e.target.value))} style={{width:"100%",accentColor:C.wheat}}/>
            <div style={{fontSize:12,color:C.textMid,marginTop:8}}>एजेंट रमेश पटेल 2-3 दिन में {commodity} लेने आएंगे</div>
          </Card>
        )}

        {/* Credit detail */}
        {method==="credit"&&(
          <Card style={{marginTop:14,border:`2px solid ${C.purple}`}}>
            <div style={{fontSize:14,fontWeight:700,marginBottom:10,color:C.purple}}>📝 उधार की शर्तें</div>
            {[["राशि",`₹${gp}`],["ब्याज","0% (3 महीने तक)"],["चुकाने का समय","फसल कटाई के बाद"],["गारंटी","एजेंट की पुष्टि जरूरी"]].map(([k,v])=>(
              <div key={k} style={{display:"flex",justifyContent:"space-between",marginBottom:7,fontSize:14}}><span style={{color:C.textMid}}>{k}</span><span style={{fontWeight:700}}>{v}</span></div>
            ))}
          </Card>
        )}

        <div style={{marginTop:20}}>
          <Btn onClick={handlePay} disabled={!method}
            style={{background:method==="commodity"?C.wheat:method==="credit"?C.purple:method==="cash"?C.saffron:C.green}}>
            {method?`✅ ${methods.find(m=>m.id===method)?.label} से पेमेंट करो — ₹${gp}`:"👆 ऊपर से तरीका चुनो"}
          </Btn>
        </div>
      </div>
    </Screen>
  );
};

// 7. AGENT DASHBOARD
const AgentScreen = ({tasks,setTasks,toast}) => {
  const [tab,setTab]=useState("pending");
  const pending=tasks.filter(t=>!t.done);
  const done=tasks.filter(t=>t.done);
  const current=tab==="pending"?pending:done;
  const earnings=done.length*60;

  const markDone = (id) => {
    setTasks(ts=>ts.map(t=>t.id===id?{...t,done:true}:t));
    toast("✅ काम पूरा! ₹60 कमाई");
  };
  const callUser = (name) => toast(`📞 ${name} को कॉल जा रहा है...`);

  return (
    <Screen>
      <NavBar title="🤝 एजेंट डैशबोर्ड" right={<Badge color="#fff" style={{background:"rgba(255,255,255,0.2)"}}>रमेश पटेल ⭐4.8</Badge>}/>
      <div style={{padding:"16px 16px 0"}}>
        {/* Stats */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:16}}>
          {[[`${pending.length}`,"बाकी काम","📋",C.saffron],[`₹${earnings}`,"कमाई आज","💰",C.green],["4.8⭐","रेटिंग","🏆",C.gold]].map(([v,l,i,c])=>(
            <Card key={l} style={{textAlign:"center",padding:"12px 8px"}}>
              <div style={{fontSize:22}}>{i}</div>
              <div style={{fontSize:18,fontWeight:800,color:c}}>{v}</div>
              <div style={{fontSize:10,color:C.textLight}}>{l}</div>
            </Card>
          ))}
        </div>

        {/* Commodity Rates */}
        <Card style={{marginBottom:16,background:C.wheatBg,border:`1.5px solid ${C.wheat}`}}>
          <div style={{fontSize:14,fontWeight:700,marginBottom:8}}>📊 आज के अनाज भाव (मंडी)</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
            {[["🌾 गेहूं","₹22/kg","▲"],["🍚 चावल","₹40/kg","▲"],["🌽 मक्का","₹18/kg","▼"],["🌻 ज्वार","₹25/kg","━"]].map(([n,v,t])=>(
              <div key={n} style={{display:"flex",justifyContent:"space-between",alignItems:"center",fontSize:13}}>
                <span>{n}</span>
                <span style={{fontWeight:700}}>{v} <span style={{color:t==="▲"?C.green:t==="▼"?C.red:C.textLight,fontSize:11}}>{t}</span></span>
              </div>
            ))}
          </div>
        </Card>

        {/* Tabs */}
        <div style={{display:"flex",gap:8,marginBottom:14}}>
          {["pending","done"].map(t=>(
            <button key={t} onClick={()=>setTab(t)} style={{flex:1,padding:"10px 0",borderRadius:10,border:"none",background:tab===t?C.saffron:C.border,color:tab===t?"#fff":C.textMid,fontWeight:700,fontSize:14,cursor:"pointer",fontFamily:FF}}>
              {t==="pending"?`⏳ बाकी (${pending.length})`:`✅ पूरा (${done.length})`}
            </button>
          ))}
        </div>

        {current.length===0&&<div style={{textAlign:"center",padding:"30px 0",color:C.textLight}}>
          <div style={{fontSize:40}}>{tab==="pending"?"🎉":"📋"}</div>
          <div style={{marginTop:8}}>{tab==="pending"?"सब काम पूरे हो गए!":"अभी कोई काम नहीं"}</div>
        </div>}

        {current.map(task=>(
          <Card key={task.id} style={{marginBottom:10}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
              <div>
                <div style={{fontWeight:700,fontSize:15}}>{task.name}</div>
                <div style={{fontSize:12,color:C.textLight}}>📍 {task.village}</div>
              </div>
              <div style={{textAlign:"right"}}>
                <div style={{fontWeight:800,color:C.green,fontSize:16}}>{task.amount}</div>
                {task.urgent&&<Badge color={C.red}>⚡ जरूरी</Badge>}
              </div>
            </div>
            <div style={{fontSize:13,color:C.textMid,marginBottom:10}}>{task.product} • {task.item}</div>
            {!task.done&&(
              <div style={{display:"flex",gap:8}}>
                <button onClick={()=>callUser(task.name)} style={{flex:1,padding:"10px 0",borderRadius:10,background:C.greenBg,border:`2px solid ${C.green}`,color:C.green,fontWeight:700,fontSize:13,cursor:"pointer",fontFamily:FF}}>📞 कॉल करो</button>
                <button onClick={()=>markDone(task.id)} style={{flex:1,padding:"10px 0",borderRadius:10,background:C.saffron,border:"none",color:"#fff",fontWeight:700,fontSize:13,cursor:"pointer",fontFamily:FF}}>✅ पूरा हुआ</button>
              </div>
            )}
            {task.done&&<div style={{background:C.greenBg,borderRadius:8,padding:"6px 10px",fontSize:13,color:C.green,fontWeight:600,textAlign:"center"}}>✅ पूरा हो गया</div>}
          </Card>
        ))}
      </div>
    </Screen>
  );
};

// 8. ORDER TRACKING
const Orders = ({orders,setOrders,setScreen,toast}) => {
  const advanceOrder = (id) => {
    setOrders(os=>os.map(o=>o.id===id&&o.sc<3?{...o,sc:o.sc+1}:o));
    toast("📦 ऑर्डर अपडेट हो गया!");
  };
  return (
    <Screen>
      <NavBar title="📦 मेरे ऑर्डर"/>
      <div style={{padding:16}}>
        {orders.length===0&&<div style={{textAlign:"center",padding:"50px 20px",color:C.textLight}}>
          <div style={{fontSize:56}}>📦</div>
          <div style={{fontSize:16,marginTop:10}}>अभी कोई ऑर्डर नहीं है</div>
          <div style={{marginTop:16}}><Btn onClick={()=>setScreen("home")}>खरीदारी शुरू करो</Btn></div>
        </div>}
        {orders.map(o=>(
          <Card key={o.id} style={{marginBottom:16}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
              <div style={{flex:1,paddingRight:8}}>
                <div style={{fontSize:15,fontWeight:700}}>{o.product}</div>
                <div style={{fontSize:12,color:C.textLight,marginTop:2}}>{o.id} • {o.date}</div>
              </div>
              <div style={{textAlign:"right",flexShrink:0}}>
                <div style={{fontWeight:800,fontSize:16}}>{o.amount}</div>
                <div style={{fontSize:11,color:C.textLight}}>{o.pay}</div>
              </div>
            </div>

            {/* Step tracker */}
            <div style={{display:"flex",alignItems:"flex-start",marginBottom:12}}>
              {o.steps.map((s,i)=>(
                <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center"}}>
                  <div style={{display:"flex",alignItems:"center",width:"100%"}}>
                    {i>0&&<div style={{flex:1,height:3,background:i<=o.sc?C.saffron:C.border,transition:"background 0.4s"}}/>}
                    <div style={{width:26,height:26,borderRadius:"50%",flexShrink:0,background:i<o.sc?C.green:i===o.sc?C.saffron:C.border,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,color:i<=o.sc?"#fff":C.textLight,transition:"all 0.4s",fontWeight:700}}>
                      {i<o.sc?"✓":i===o.sc?"●":""}
                    </div>
                    {i<o.steps.length-1&&<div style={{flex:1,height:3,background:i<o.sc?C.saffron:C.border,transition:"background 0.4s"}}/>}
                  </div>
                  <div style={{fontSize:9,color:i<=o.sc?C.saffron:C.textLight,marginTop:5,textAlign:"center",lineHeight:1.3,padding:"0 2px"}}>{s}</div>
                </div>
              ))}
            </div>

            <div style={{background:o.sc===3?C.greenBg:"#FFF3E0",borderRadius:10,padding:"8px 12px",fontSize:13,fontWeight:600,color:o.sc===3?C.green:C.saffronDark,marginBottom:o.sc<3?10:0}}>
              {o.sc===3?"✅ पहुंच गया!":"📍 "+o.steps[o.sc]}
            </div>

            {/* Demo: advance order button */}
            {o.sc<3&&<button onClick={()=>advanceOrder(o.id)} style={{width:"100%",padding:"8px 0",background:"transparent",border:`1.5px dashed ${C.border}`,borderRadius:8,fontSize:12,color:C.textLight,cursor:"pointer",fontFamily:FF}}>
              🔄 अगला स्टेप देखो (demo)
            </button>}
          </Card>
        ))}
      </div>
    </Screen>
  );
};

// 9. INVITE
const Invite = ({setScreen,coins,friends,addCoins,addFriend,toast}) => {
  const [copied,setCopied]=useState(false);
  const [showShare,setShowShare]=useState(false);
  const link="induo.app/refer/RAM123";

  const handleCopy = () => {
    setCopied(true);
    toast("📋 लिंक कॉपी हो गया!");
    setTimeout(()=>setCopied(false),2200);
  };

  return (
    <Screen>
      <NavBar title="🎁 दोस्तों को बुलाओ" onBack={()=>setScreen("home")}/>
      <div style={{padding:16}}>
        <div style={{background:`linear-gradient(135deg,${C.saffron},${C.gold})`,borderRadius:20,padding:24,color:"#fff",textAlign:"center",marginBottom:16}}>
          <div style={{fontSize:60,marginBottom:8}}>🎊</div>
          <div style={{fontSize:22,fontWeight:900,marginBottom:4}}>मिलकर बचाओ!</div>
          <div style={{fontSize:14,opacity:0.92}}>हर दोस्त जो जुड़े — आपको 20 सिक्के मिलेंगे</div>
        </div>

        {/* Live Stats */}
        <Card style={{marginBottom:16}}>
          <div style={{fontSize:15,fontWeight:700,marginBottom:12}}>🏆 आपकी उपलब्धि</div>
          <div style={{display:"flex",gap:10}}>
            {[[`${coins}🪙`,"मेरे सिक्के"],[`₹${Math.floor(coins/2)}`,"बचत राशि"],[`${friends}`,"दोस्त जुड़े"]].map(([v,l])=>(
              <div key={l} style={{flex:1,textAlign:"center",background:C.goldLight,borderRadius:12,padding:"12px 6px"}}>
                <div style={{fontSize:20,fontWeight:900,color:C.saffronDark}}>{v}</div>
                <div style={{fontSize:11,color:C.textMid}}>{l}</div>
              </div>
            ))}
          </div>
        </Card>

        {/* Referral code */}
        <Card style={{marginBottom:14,textAlign:"center"}}>
          <div style={{fontSize:14,fontWeight:700,marginBottom:6}}>🎟️ आपका रेफरल कोड</div>
          <div style={{fontSize:34,fontWeight:900,letterSpacing:5,color:C.saffron,padding:"8px 0"}}>RAM123</div>
          <div style={{fontSize:12,color:C.textMid}}>दोस्त यह कोड डालें — दोनों को ₹20 मिलेंगे!</div>
        </Card>

        {/* Share link */}
        <Card style={{marginBottom:16}}>
          <div style={{fontSize:14,fontWeight:700,marginBottom:10}}>📲 लिंक शेयर करो</div>
          <div style={{background:C.bg,borderRadius:10,padding:"10px 12px",display:"flex",justifyContent:"space-between",alignItems:"center",border:`1.5px dashed ${C.saffron}`,marginBottom:12}}>
            <span style={{fontSize:12,color:C.textMid,flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{link}</span>
            <button onClick={handleCopy} style={{background:copied?C.green:C.saffron,color:"#fff",border:"none",borderRadius:8,padding:"6px 12px",fontSize:12,cursor:"pointer",fontWeight:600,fontFamily:FF,flexShrink:0,marginLeft:8}}>{copied?"✓ हो गया!":"कॉपी"}</button>
          </div>
          <Btn onClick={()=>setShowShare(true)}>📱 WhatsApp / SMS से शेयर करो</Btn>
        </Card>

        {/* Simulate friend joined */}
        <Card style={{marginBottom:16,border:`2px dashed ${C.green}`,background:C.greenBg}}>
          <div style={{fontSize:14,fontWeight:700,marginBottom:6,color:C.green}}>🧪 टेस्ट करो</div>
          <div style={{fontSize:12,color:C.textMid,marginBottom:10}}>एक दोस्त जोड़ो और देखो सिक्के कैसे मिलते हैं</div>
          <Btn variant="secondary" onClick={()=>{addFriend();addCoins(20);toast(`🎉 नया दोस्त जुड़ा! 20 सिक्के मिले 🪙`);}}>
            + एक दोस्त जोड़ो (demo)
          </Btn>
        </Card>

        {/* How it works */}
        <div style={{fontSize:14,fontWeight:700,marginBottom:10}}>कैसे काम करता है?</div>
        {[["1️⃣","लिंक या कोड दोस्त को भेजो"],["2️⃣","वो Induo पर जुड़ें और पहला ऑर्डर करें"],["3️⃣","आपको 20 सिक्के तुरंत मिलेंगे"],["4️⃣","सिक्के अगली खरीदारी में काम आएंगे"]].map(([i,t])=>(
          <div key={i} style={{display:"flex",gap:12,marginBottom:10,alignItems:"center"}}>
            <span style={{fontSize:22}}>{i}</span><span style={{fontSize:14,color:C.textMid}}>{t}</span>
          </div>
        ))}
      </div>
      {showShare&&<ShareSheet link={link} onClose={()=>setShowShare(false)}
        onWhatsApp={()=>{addCoins(20);addFriend();toast("🎉 WhatsApp शेयर! 20 सिक्के मिले 🪙");setShowShare(false);}}
        onSMS={()=>{addCoins(10);toast("💬 SMS भेजा! 10 सिक्के मिले 🪙");setShowShare(false);}}/>}
    </Screen>
  );
};

// GROUPS LIST
const GroupsList = ({products,setScreen,setProd,setCtx}) => (
  <Screen>
    <NavBar title="👥 चल रहे ग्रुप"/>
    <div style={{padding:16}}>
      <div style={{fontSize:13,color:C.textMid,marginBottom:12}}>ग्रुप में जुड़ो — मिलकर बचाओ!</div>
      {products.map(p=>{
        const gp=priceFor(p.tiers,p.group.target);
        const save=p.tiers[0].price-gp;
        return (
          <Card key={p.id} style={{marginBottom:12}}>
            <div style={{display:"flex",gap:12,marginBottom:10}}>
              <span style={{fontSize:42}}>{p.img}</span>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontWeight:700,fontSize:15,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.name}</div>
                <div style={{fontSize:12,color:C.textLight}}>{p.seller}</div>
                <div style={{marginTop:4,display:"flex",alignItems:"center",gap:8}}>
                  <span style={{fontSize:20,fontWeight:900,color:C.green}}>₹{gp}</span>
                  <span style={{fontSize:12,textDecoration:"line-through",color:C.textLight}}>₹{p.tiers[0].price}</span>
                  <Badge color={C.green}>₹{save} बचत</Badge>
                </div>
              </div>
              <div style={{background:"#FFF3E0",color:C.saffron,borderRadius:8,padding:"4px 8px",fontSize:11,fontWeight:600,height:"fit-content",flexShrink:0}}>⏰ {fmtTime(p.group.timeLeft)}</div>
            </div>
            <GroupBar joined={p.group.joined} target={p.group.target}/>
            <div style={{marginTop:10}}>
              <Btn size="md" onClick={()=>{setProd(p);setCtx({product:p});setScreen("joinGroup");}}>👥 इस ग्रुप में जुड़ो →</Btn>
            </div>
          </Card>
        );
      })}
    </div>
  </Screen>
);

// PROFILE
const ProfileScreen = ({coins,orders,friends}) => {
  const [expanded,setExpanded]=useState(null);
  const items=[
    {icon:"🌾",title:"मेरा एजेंट",sub:"रमेश पटेल — धनगांव",detail:"रमेश पटेल आपके गांव के एजेंट हैं। वो अनाज कलेक्शन, डिलीवरी और उधार सत्यापन करते हैं। मोबाइल: 98765XXXXX"},
    {icon:"💳",title:"भुगतान तरीके",sub:"UPI, अनाज, उधार, कैश",detail:"आप UPI (PhonePe/GPay), कैश, अनाज (गेहूं/चावल), या 3 महीने के उधार से पेमेंट कर सकते हैं।"},
    {icon:"📍",title:"पता",sub:"धनगांव, मंडला जिला, MP",detail:"पिन: 481661 | पोस्ट: धनगांव | तहसील: मंडला"},
    {icon:"🌐",title:"भाषा",sub:"हिंदी ✓",detail:"अभी हिंदी उपलब्ध है। जल्द आएगा: मराठी, भोजपुरी, तेलुगू, तमिल"},
    {icon:"🔔",title:"सूचनाएं",sub:"WhatsApp + App",detail:"ग्रुप अपडेट, ऑर्डर ट्रैकिंग और ऑफर की सूचनाएं WhatsApp और App दोनों पर मिलती हैं।"},
    {icon:"❓",title:"मदद",sub:"सहायता केंद्र",detail:"📞 टोल फ्री: 1800-XXX-XXXX (सुबह 9 - रात 9) | WhatsApp: induo.app/help"},
  ];
  return (
    <Screen>
      <NavBar title="👤 मेरी प्रोफाइल"/>
      <div style={{padding:16}}>
        <Card style={{textAlign:"center",marginBottom:16}}>
          <div style={{width:80,height:80,borderRadius:"50%",background:`linear-gradient(135deg,${C.saffron},${C.gold})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:36,margin:"0 auto 12px"}}>👤</div>
          <div style={{fontSize:20,fontWeight:800}}>रमेश कुमार</div>
          <div style={{fontSize:13,color:C.textLight}}>धनगांव, मध्य प्रदेश</div>
          <div style={{display:"flex",justifyContent:"center",gap:20,marginTop:14}}>
            {[[`${orders.length+2}`,"ऑर्डर"],[`${friends}`,"दोस्त"],[`${coins}🪙`,"सिक्के"]].map(([v,l])=>(
              <div key={l} style={{textAlign:"center"}}>
                <div style={{fontSize:18,fontWeight:800,color:C.saffron}}>{v}</div>
                <div style={{fontSize:11,color:C.textLight}}>{l}</div>
              </div>
            ))}
          </div>
          {/* Coins progress */}
          <div style={{marginTop:14,background:C.goldLight,borderRadius:10,padding:"10px 12px"}}>
            <div style={{fontSize:12,color:C.saffronDark,marginBottom:6,fontWeight:600}}>अगले पुरस्कार तक: {200-coins} सिक्के और</div>
            <div style={{background:"#F0E8DF",borderRadius:99,height:8,overflow:"hidden"}}>
              <div style={{width:`${Math.min((coins/200)*100,100)}%`,height:"100%",background:`linear-gradient(90deg,${C.saffron},${C.gold})`,borderRadius:99}}/>
            </div>
          </div>
        </Card>

        {items.map((item,i)=>(
          <div key={item.title}>
            <Card style={{marginBottom:expanded===i?0:10,borderRadius:expanded===i?"16px 16px 0 0":16,cursor:"pointer"}} >
              <div onClick={()=>setExpanded(expanded===i?null:i)} style={{display:"flex",alignItems:"center",gap:14}}>
                <span style={{fontSize:24}}>{item.icon}</span>
                <div style={{flex:1}}><div style={{fontWeight:600}}>{item.title}</div><div style={{fontSize:12,color:C.textLight}}>{item.sub}</div></div>
                <span style={{color:C.textLight,fontSize:18,transition:"transform 0.2s",transform:expanded===i?"rotate(90deg)":"none"}}>›</span>
              </div>
            </Card>
            {expanded===i&&(
              <div style={{background:"#F8F0E8",borderRadius:"0 0 16px 16px",padding:"12px 16px",marginBottom:10,fontSize:13,color:C.textMid,lineHeight:1.6,border:`1px solid ${C.border}`,borderTop:"none"}}>
                {item.detail}
              </div>
            )}
          </div>
        ))}
      </div>
    </Screen>
  );
};

// ── MAIN APP ─────────────────────────────────────────────────────
export default function InduoApp() {
  const [screen,setScreen]=useState("splash");
  const [prod,setProd]=useState(null);
  const [ctx,setCtx]=useState(null);
  const [search,setSearch]=useState("");
  const [coins,setCoins]=useState(INIT_COINS);
  const [friends,setFriends]=useState(INIT_FRIENDS);
  const [products,setProducts]=useState(INIT_PRODUCTS);
  const [agentTasks,setAgentTasks]=useState(INIT_AGENT_TASKS);
  const [orders,setOrders]=useState(INIT_ORDERS);
  const [toastMsg,setToastMsg]=useState(null);
  const [coinPop,setCoinPop]=useState(null);

  const addCoins = (n) => { setCoins(c=>c+n); setCoinPop(n); };
  const toast = (msg) => setToastMsg(msg);
  const addOrder = (o) => setOrders(os=>[o,...os]);
  const addFriend = () => setFriends(f=>f+1);
  const updateGroupJoined = (id,n) => setProducts(ps=>ps.map(p=>p.id===id?{...p,group:{...p.group,joined:n}}:p));

  // Sync product in ctx when products update
  useEffect(()=>{
    if(ctx?.product){
      const updated=products.find(p=>p.id===ctx.product.id);
      if(updated) setCtx(c=>({...c,product:updated}));
    }
  },[products]);

  const navTab = {
    home:"home",product:"home",startGroup:"groups",joinGroup:"groups",groups:"groups",
    payment:"orders",orders:"orders",agent:"agent",invite:"home",profile:"profile"
  }[screen]||"home";

  const go = (s) => { setSearch(""); setScreen(s); };

  const sharedProps = {setScreen,toast,addCoins};

  const SCREENS = {
    splash: <Splash onDone={()=>setScreen("home")}/>,
    home: <Home products={products} coins={coins} setScreen={setScreen} setProd={setProd} setSearch={setSearch} search={search}/>,
    product: <ProductDetail p={prod} setScreen={setScreen} setCtx={setCtx} addOrder={addOrder} addCoins={addCoins} toast={toast}/>,
    startGroup: <StartGroup ctx={ctx} setScreen={setScreen} addCoins={addCoins} toast={toast} setProducts={setProducts}/>,
    joinGroup: <JoinGroup ctx={ctx} setScreen={setScreen} setCtx={setCtx} addCoins={addCoins} updateGroupJoined={updateGroupJoined} toast={toast}/>,
    payment: <Payment ctx={ctx} setScreen={setScreen} addOrder={addOrder} addCoins={addCoins} toast={toast}/>,
    agent: <AgentScreen tasks={agentTasks} setTasks={setAgentTasks} toast={toast}/>,
    orders: <Orders orders={orders} setOrders={setOrders} setScreen={setScreen} toast={toast}/>,
    invite: <Invite setScreen={setScreen} coins={coins} friends={friends} addCoins={addCoins} addFriend={addFriend} toast={toast}/>,
    groups: <GroupsList products={products} setScreen={setScreen} setProd={setProd} setCtx={setCtx}/>,
    profile: <ProfileScreen coins={coins} orders={orders} friends={friends}/>,
  };

  return (
    <div style={{display:"flex",justifyContent:"center",background:"#D4C4B0",minHeight:"100vh",padding:"16px 0",fontFamily:FF}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700;900&display=swap');
        *{box-sizing:border-box;} ::-webkit-scrollbar{width:0;height:0;}
        @keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}
        @keyframes slideDown{from{opacity:0;transform:translateX(-50%) translateY(-10px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
        @keyframes coinPop{0%{opacity:0;transform:scale(0.5)}30%{opacity:1;transform:scale(1.3)}70%{opacity:1;transform:scale(1)}100%{opacity:0;transform:translateY(-40px) scale(0.8)}}
        input{box-sizing:border-box;}
        button:active{opacity:0.85;}
      `}</style>

      {toastMsg&&<Toast msg={toastMsg} onDone={()=>setToastMsg(null)}/>}
      {coinPop&&<CoinPop amount={coinPop} onDone={()=>setCoinPop(null)}/>}

      <div style={{width:"100%",maxWidth:420,background:C.bg,minHeight:"100vh",position:"relative",boxShadow:"0 0 50px rgba(0,0,0,0.25)"}}>
        <div style={{height:"100vh",overflowY:"auto",overflowX:"hidden"}}>
          {SCREENS[screen]||SCREENS["home"]}
        </div>
        {screen!=="splash"&&<BottomNav screen={navTab} go={go}/>}
      </div>
    </div>
  );
}
