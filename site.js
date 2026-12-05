const menu=document.querySelector('.menu');const links=document.querySelector('.navlinks');
  menu?.setAttribute('aria-expanded','false');
  menu?.addEventListener('click',()=>{const open=links.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
  document.querySelectorAll('.navlinks a').forEach(a=>a.addEventListener('click',()=>{links.classList.remove('open');menu?.setAttribute('aria-expanded','false');}));
  const caseDetails=document.getElementById('caseDetails');
  let activeCaseLink=null;
  const closeCases=document.getElementById('closeCases');
  const caseTargets=new Set(['#nikan','#nikan365','#hamrah','#khanoumi','#baman','#azki','#caseDetails']);
  const mobileLayout=window.matchMedia('(max-width: 900px)');
  const revealAncestors=el=>{
    for(let parent=el?.parentElement;parent;parent=parent.parentElement){if(parent.tagName==='DETAILS')parent.open=true;}
  };
  const header=document.querySelector('header');
  if(header && 'ResizeObserver' in window)new ResizeObserver(()=>document.documentElement.style.setProperty('--header-height',`${header.offsetHeight}px`)).observe(header);
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && links?.classList.contains('open')){links.classList.remove('open');menu?.setAttribute('aria-expanded','false');menu?.focus();}
  });
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href^="#"]');
    if(!link)return;
    const target=document.getElementById(link.getAttribute('href').slice(1));
    if(target)revealAncestors(target);
  });
  const prefersReducedMotion=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const moveTo=(target,focus=true)=>requestAnimationFrame(()=>{
    const el=document.querySelector(target);
    if(!el)return;
    if(focus){
      const focusTarget=el===caseDetails?closeCases:el.querySelector('h2')||el;
      if(focusTarget){
        if(focusTarget!==closeCases)focusTarget.setAttribute('tabindex','-1');
        focusTarget.focus({preventScroll:true});
      }
    }
    el.scrollIntoView({behavior:prefersReducedMotion()?'auto':'smooth',block:'start'});
  });
  const showCases=(targetId='#caseDetails',focus=true)=>{
    if(!caseDetails || !caseTargets.has(targetId))return;
    const target=document.querySelector(targetId==='#caseDetails'?'#nikan':targetId);
    const selected=target?.closest('.case-disclosure');
    if(!selected)return;
    caseDetails.querySelectorAll('.case-disclosure').forEach(el=>{el.hidden=el!==selected;el.open=el===selected;});
    selected.querySelectorAll('img[data-src]').forEach(img=>{if(!img.getAttribute('src'))img.src=img.dataset.src;});
    caseDetails.hidden=false;
    revealAncestors(target);
    moveTo(`#${target.id}`,focus);
  };
  const navigateCase=(target)=>{
    if(!caseTargets.has(target))return;
    if(location.hash!==target)history.pushState(null,'',target);
    showCases(target);
  };
  const hideCases=()=>{
    const returnLink=activeCaseLink||[...document.querySelectorAll('.work-card')].find(link=>link.getAttribute('href')===location.hash)||document.querySelector('.work-card');
    if(caseDetails)caseDetails.hidden=true;
    history.replaceState(null,'','#work');
    revealAncestors(returnLink);
    returnLink?.focus({preventScroll:true});
    moveTo('#work',false);
  };
  closeCases?.addEventListener('click',hideCases);
  document.querySelectorAll('[data-close-case]').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();hideCases();}));
  document.querySelectorAll('.work-link,.work-card').forEach(a=>a.addEventListener('click',(e)=>{
    const href=a.getAttribute('href');
    if(caseTargets.has(href)){e.preventDefault();activeCaseLink=a;navigateCase(href);}
  }));
  const restoreCase=()=>{
    const target=document.getElementById(location.hash.slice(1));
    if(target)revealAncestors(target);
    if(caseTargets.has(location.hash))showCases(location.hash,false);
    else if(caseDetails)caseDetails.hidden=true;
  };
  window.addEventListener('hashchange',restoreCase);
  window.addEventListener('popstate',restoreCase);
  restoreCase();
  const io=new IntersectionObserver((entries)=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

/* ---- consolidated from index.html ---- */

(() => {
  const intro=document.getElementById('siteIntro');
  const canvas=document.getElementById('burnCanvas');
  const hit=document.getElementById('featherHit');
  if(!intro || !canvas || !hit) return;
  const reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let introSeen=false;
  try{introSeen=sessionStorage.getItem('mm-intro-seen')==='1'}catch(e){}
  if(introSeen || reducedMotion){
    document.body.classList.remove('intro-active');
    intro.remove();
    return;
  }
  const background=[document.querySelector('header'),document.querySelector('main'),document.querySelector('footer')].filter(Boolean);
  background.forEach(el=>el.inert=true);
  let loadTimer;
  const finishIntro=()=>{
    clearTimeout(loadTimer);
    document.body.classList.remove('intro-active');
    intro.remove();
    background.forEach(el=>el.inert=false);
    document.removeEventListener('keydown',escapeIntro);
    try{sessionStorage.setItem('mm-intro-seen','1')}catch(e){}
    const target=document.getElementById(location.hash.slice(1))||document.querySelector('main');
    if(target){target.setAttribute('tabindex','-1');target.focus({preventScroll:true});}
  };
  const escapeIntro=ev=>{if(ev.key==='Escape')finishIntro();};
  document.addEventListener('keydown',escapeIntro);
  document.getElementById('skipIntro')?.addEventListener('click',finishIntro);
  const ctx=canvas.getContext('2d');
  if(!ctx){finishIntro();return;}
  loadTimer=setTimeout(finishIntro,8000);
  const W=canvas.width,H=canvas.height;
  const img=new Image();
  let ready=false,locked=false;
  let clickX=W*.5, clickY=H*.72;
  let edgeNoise=[];
  let embers=[];

  function drawBase(){
    ctx.clearRect(0,0,W,H);
    ctx.drawImage(img,0,0,W,H);
  }

  img.onload=()=>{clearTimeout(loadTimer);ready=true;drawBase();};
  img.onerror=finishIntro;
  img.src='assets/optimized/single_feather_pearl.webp';

  function easeOut(t){return 1-Math.pow(1-t,2.25)}
  function pointRadius(i,r,phase){
    const a=(i/96)*Math.PI*2;
    const n=edgeNoise[i]||0;
    return r*(1 + .045*Math.sin(a*5+phase) + .027*Math.sin(a*11-phase*1.4) + .018*n);
  }
  function pathFor(cx,cy,r,phase){
    const p=new Path2D();
    for(let i=0;i<96;i++){
      const a=(i/96)*Math.PI*2;
      const rr=pointRadius(i,r,phase);
      const x=cx+Math.cos(a)*rr;
      const y=cy+Math.sin(a)*rr*.92;
      if(i===0)p.moveTo(x,y); else p.lineTo(x,y);
    }
    p.closePath();return p;
  }

  function drawFlame(x,y,s,phase,alpha){
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(Math.sin(phase*1.7)*.08);
    const grad=ctx.createRadialGradient(0,s*.18,2,0,s*.15,s*.72);
    grad.addColorStop(0,`rgba(255,255,225,${.94*alpha})`);
    grad.addColorStop(.22,`rgba(255,221,104,${.93*alpha})`);
    grad.addColorStop(.54,`rgba(255,137,35,${.88*alpha})`);
    grad.addColorStop(.78,`rgba(225,67,14,${.55*alpha})`);
    grad.addColorStop(1,'rgba(170,35,5,0)');
    ctx.fillStyle=grad;
    ctx.beginPath();
    ctx.moveTo(0,-s);
    ctx.bezierCurveTo(s*.35,-s*.72,s*.42,-s*.34,s*.28,0);
    ctx.bezierCurveTo(s*.13,s*.22,-s*.12,s*.23,-s*.29,0);
    ctx.bezierCurveTo(-s*.42,-s*.33,-s*.27,-s*.69,0,-s);
    ctx.fill();
    ctx.restore();
  }

  function redrawBurn(p,time){
    drawBase();
    const e=easeOut(p);
    const r=28 + e*1180;
    const phase=time*.0016;
    const outer=pathFor(clickX,clickY,r+18,phase);
    const inner=pathFor(clickX,clickY,Math.max(0,r-7),phase+.22);

    // dark char rim, restricted to feather pixels
    ctx.save();
    ctx.globalCompositeOperation='source-atop';
    ctx.fillStyle=`rgba(56,32,18,${.42 + .34*Math.min(1,p*2)})`;
    ctx.fill(outer);
    ctx.globalCompositeOperation='destination-out';
    ctx.fillStyle='#000';
    ctx.fill(inner);
    ctx.restore();

    // warm glowing edge just ahead of char
    ctx.save();
    ctx.globalCompositeOperation='source-atop';
    ctx.strokeStyle=`rgba(247,133,42,${Math.max(0,.82-p*.42)})`;
    ctx.lineWidth=7;
    ctx.shadowColor='rgba(255,127,32,.62)';ctx.shadowBlur=13;
    ctx.stroke(inner);
    ctx.restore();

    // erase consumed tissue/feather
    ctx.save();
    ctx.globalCompositeOperation='destination-out';
    ctx.fillStyle='#000';
    ctx.fill(inner);
    ctx.restore();

    // flames ride the moving burn front for first 80%
    if(p<.82){
      const flameAlpha=Math.sin(Math.min(1,p/.12)*Math.PI/2) * (1-p/.92);
      const angles=[-2.2,-1.65,-1.1,-.55,.15,.75,1.35,2.0];
      angles.forEach((a,idx)=>{
        const rr=r*(.96 + .025*Math.sin(idx*1.8+phase));
        const x=clickX+Math.cos(a)*rr;
        const y=clickY+Math.sin(a)*rr*.92;
        const s=24 + 15*(.5+.5*Math.sin(phase*4+idx));
        drawFlame(x,y,s,phase+idx,Math.max(0,flameAlpha));
      });
    }

    // ember particles
    embers.forEach((em,idx)=>{
      const local=(p-em.start)/(1-em.start);
      if(local<=0||local>=1)return;
      const rr=r*(.96+em.radial);
      const bx=clickX+Math.cos(em.a)*rr;
      const by=clickY+Math.sin(em.a)*rr*.92;
      const x=bx+em.dx*local;
      const y=by-em.rise*local;
      const a=Math.sin(local*Math.PI)*.88;
      ctx.fillStyle=`rgba(245,139,46,${a})`;
      ctx.shadowColor='rgba(255,154,64,.75)';ctx.shadowBlur=5;
      ctx.beginPath();ctx.arc(x,y,em.size,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
    });

    // soft smoke from ignition area
    if(p>.08 && p<.88){
      for(let i=0;i<5;i++){
        const q=(p*.95+i*.13)%1;
        const sx=clickX+(i-2)*12+Math.sin(phase+i)*9;
        const sy=clickY-r*.18-q*125;
        const gr=ctx.createRadialGradient(sx,sy,0,sx,sy,22+q*22);
        gr.addColorStop(0,`rgba(92,92,92,${.12*(1-q)})`);
        gr.addColorStop(1,'rgba(120,120,120,0)');
        ctx.fillStyle=gr;ctx.beginPath();ctx.arc(sx,sy,26+q*25,0,Math.PI*2);ctx.fill();
      }
    }
  }

  function burn(ev){
    if(locked||!ready)return;
    locked=true;intro.classList.add('burning');hit.disabled=true;
    try{sessionStorage.setItem('mm-intro-seen','1')}catch(e){}
    const rect=canvas.getBoundingClientRect();
    clickX=(ev.clientX-rect.left)/rect.width*W;
    clickY=(ev.clientY-rect.top)/rect.height*H;
    // keep ignition on the feather's central body
    clickX=Math.max(W*.30,Math.min(W*.70,clickX));
    clickY=Math.max(H*.16,Math.min(H*.88,clickY));
    edgeNoise=Array.from({length:96},(_,i)=>Math.sin(i*12.9898)*.7+Math.sin(i*4.77)*.3);
    embers=Array.from({length:44},(_,i)=>({a:(i/44)*Math.PI*2 + (i%5)*.07,start:.04+(i%11)*.045,dx:(i%2?1:-1)*(12+(i*7)%38),rise:45+(i*19)%105,size:1+(i%3)*.55,radial:(i%4)*.008}));
    const t0=performance.now(),dur=1950;
    function frame(t){
      const p=Math.min(1,(t-t0)/dur);
      if(!intro.isConnected)return;
      redrawBurn(p,t);
      if(p<1)requestAnimationFrame(frame);
      else{
        setTimeout(()=>intro.classList.add('exit'),120);
        setTimeout(finishIntro,920);
      }
    }
    requestAnimationFrame(frame);
  }
  hit.addEventListener('click',burn);
})();

/* ---- consolidated from index.html ---- */

(() => {
  const FA={
  "Narrative Architect": "معمار روایت",
  "The story behind the feather": "قصهٔ پر سیمرغ",
  "Narrative & background": "معمار روایت؛ قصه و مسیر من",
  "Enter directly": "ورود مستقیم",
  "Start a conversation": "شروع گفت‌وگو",
  "In your first message, share the question or decision on your mind and a little context about your business.": "در پیام اول، سؤال یا تصمیمی را که ذهنتان را درگیر کرده، همراه با توضیح کوتاهی درباره کسب‌وکارتان بفرستید.",
  "Screenwriting sharpened the way I look at motivation, conflict, contradiction and the gap between what people say and what they do.": "فیلمنامه‌نویسی نگاهم را به انگیزه، کشمکش، تناقض و فاصله میان حرف و عمل آدم‌ها دقیق‌تر کرد.",
  "PORTFOLIO ↗": "پورتفولیو ↗",
  "Why the feather": "قصهٔ پر",
  "Story & About": "قصه و مسیر من",
  "The Simorgh feather": "قصهٔ پر سیمرغ",
  "If the work gets stuck, burn the feather.": "اگر کار گره خورد، پر را آتش بزنید.",
  "In the Shahnameh, the Simorgh gives Zal a few feathers from her plumage and tells him: when you need me, burn one — and I will come.": "در شاهنامه، سیمرغ هنگام خداحافظی با زال چند پر از بال خود به او می‌دهد و می‌گوید: هر وقت به یاری نیاز داشتی، یکی را در آتش بینداز؛ من خواهم آمد.",
  "The feather on this site comes from that story. If your business reaches a knot — a complex problem, a difficult decision, or a question that refuses to go away — burn the feather.": "پر این سایت از همان قصه آمده است. اگر در کسب‌وکارتان با مسئله‌ای پیچیده، تصمیمی دشوار یا گرهی روبه‌رو شدید که راهش روشن نیست، پر را آتش بزنید.",
  "I come for those moments.": "من برای همین لحظه‌ها می‌آیم.",
  "Burn the feather": "پر را آتش بزنید",
  "Start with the real problem.": "از خودِ مسئله شروع کنیم.",
  "The problem you see may not be the problem you have. I help business leaders find what actually deserves attention before teams spend time, energy and budget solving the wrong thing.": "مسئله‌ای که می‌بینیم، همیشه همان مسئله‌ای نیست که واقعاً داریم. من به مدیران کسب‌وکار کمک می‌کنم قبل از اینکه تیم‌ها وقت، انرژی و بودجه را صرف حلِ مسئلهٔ اشتباه کنند، بفهمند واقعاً چه چیزی ارزش توجه دارد.",
  "What is actually happening?": "واقعاً چه اتفاقی دارد می‌افتد؟",
  "What is the real problem?": "مسئلهٔ واقعی چیست؟",
  "What deserves action now?": "الان واقعاً کجا باید دست‌به‌کار شد؟",
  "How does the direction stay clear?": "چطور مسیر روشن می‌ماند؟",
  "You don’t need the answer to start.": "برای شروع لازم نیست جواب را بدانید.",
  "You need the right question.": "سؤالِ درست را لازم دارید.",
  "Ongoing context, sharper conversations and decision support beside the leadership team.": "همراهیِ مستمر برای فهمِ عمیق‌ترِ زمینه، گفت‌وگوهای دقیق‌تر و تصمیم‌گیری بهتر کنار تیم رهبری.",
  "Focused work around brand, positioning, customer experience, human insight or communication.": "یک همکاریِ متمرکز حول برند، جایگاه‌یابی، تجربهٔ مشتری، بینش انسانی یا ارتباطات.",
  "Four lenses": "چهار زاویه برای دیدنِ مسئله",
  "Business": "کسب‌وکار",
  "Human": "انسان",
  "Brand & Experience": "برند و تجربه",
  "Narrative": "روایت",
  "View detailed cases": "دیدن جزئیات تجربه‌ها",
  "Hide detailed cases": "بستن جزئیات تجربه‌ها",
  "Mohammadmahdi Azizmohammadi — Advisory": "محمدمهدی عزیزمحمدی — مشاوره استراتژیک",
  "Light the feather to enter.": "فقط کافی‌ست پر را آتش بزنید.",
  "MM / ADVISORY": "MM / مشاوره",
  "MENU": "منو",
  "Advisory": "مشاوره",
  "Thinking": "رویکرد فکری",
  "Work": "تجربه‌ها",
  "Story": "قصه و روایت",
  "About": "درباره من",
  "Contact": "تماس",
  "See clearly.": "واضح‌تر ببینید.",
  "Decide better.": "بهتر تصمیم بگیرید.",
  "I help business leaders make sense of complex problems — finding what really matters before deciding what to do next.": "من به مدیران کسب‌وکار کمک می‌کنم وسطِ مسئله‌های پیچیده، اصل ماجرا را پیدا کنند؛ قبل از این‌که برای حلِ مسئله‌ی اشتباه وقت، انرژی و بودجه بگذارند.",
  "Brand": "برند",
  "Customer Experience": "تجربه مشتری",
  "Creative Strategy": "استراتژی خلاق",
  "Human Insight": "بینش انسانی",
  "Available for focused advisory partnerships.": "برای همکاری‌های مشاوره‌ای متمرکز، در دسترس‌ام.",
  "Problem framing": "تعریف مسئله",
  "The problem you see may not be the problem you have.": "مسئله‌ای که می‌بینیم، همیشه همان مسئله‌ای نیست که واقعاً داریم.",
  "The work starts with finding the right problem.": "کار من از پیدا کردنِ مسئله‌ی درست شروع می‌شود؛ نه از عجله برای پیدا کردنِ جواب.",
  "“Our content isn’t working.”": "«محتوای ما نتیجه نمی‌دهد.»",
  "Maybe. Or maybe the brand has nothing meaningful to say.": "شاید. شاید هم مسئله خودِ محتوا نباشد؛ شاید برند هنوز حرف روشن و مهمی برای گفتن ندارد.",
  "“Customers don’t trust us.”": "«مشتری‌ها به ما اعتماد ندارند.»",
  "Maybe it’s communication. Or maybe the experience is telling a different story.": "شاید مشکل از چیزی باشد که می‌گوییم؛ شاید هم تجربه‌ای که مشتری از ما می‌گیرد، با حرف‌هایمان هم‌خوان نیست.",
  "“Sales are slowing down.”": "«سرعت فروش پایین آمده.»",
  "Advertising may be part of it. More advertising may not be the answer.": "تبلیغات شاید بخشی از راه‌حل باشد؛ اما جوابِ هر افت فروشی، تبلیغات بیشتر نیست.",
  "“Our brand feels inconsistent.”": "«برندمان یکدست نیست.»",
  "Maybe there is no shared direction behind the decisions.": "شاید مشکل از اجرا نباشد؛ شاید تصمیم‌ها از یک جهت و منطق مشترک نمی‌آیند.",
  "A senior second brain for complex decisions.": "یک هم‌فکرِ ارشد برای وقت‌هایی که تصمیم ساده نیست.",
  "My focus is the problem, the direction and the decisions. Internal teams and specialist partners bring them to life.": "من روی فهمِ مسئله، روشن‌کردنِ مسیر و بهترشدنِ تصمیم‌ها تمرکز می‌کنم؛ اجرا را تیم داخلی و متخصصان هر حوزه پیش می‌برند.",
  "Strategic Advisory": "مشاوره استراتژیک",
  "Independent perspective for complex questions, decisions and problem framing.": "یک نگاه مستقل برای سؤال‌های سخت، تصمیم‌های مهم و وقت‌هایی که هنوز خودِ مسئله هم کاملاً روشن نیست.",
  "Strategic Partnership": "همراهی استراتژیک",
  "An ongoing relationship built around deeper context, strategic conversations and decision support.": "یک همکاری مستمر برای فهم عمیق‌تر کسب‌وکار، گفت‌وگوی استراتژیک و همراهی در تصمیم‌های کلیدی.",
  "Strategic Transformation": "تحول استراتژیک",
  "A focused engagement around a defined challenge: brand, positioning, CX, insight or communication transformation.": "یک همکاری متمرکز برای یک چالش مشخص؛ از برند و جایگاه‌یابی تا تجربه مشتری، بینش یا بازطراحی ارتباطات.",
  "Advisory philosophy": "فلسفه همکاری",
  "The seat beside the decision-maker.": "جای من کنارِ تصمیم‌گیرنده است.",
  "Close enough to understand the context. Independent enough to see it differently.": "آن‌قدر نزدیک که مسئله را از داخل بفهمم؛ آن‌قدر مستقل که اسیر عادت‌ها و پیش‌فرض‌های داخل سازمان نشوم.",
  "There is room for independent thinking.": "برای نگاه مستقل جا باشد.",
  "Decision-makers are part of the conversation.": "خودِ تصمیم‌گیرنده پای گفت‌وگو باشد.",
  "There is a capable team around the work.": "تیمی باشد که بتواند تصمیم را به اجرا برساند.",
  "Questions matter as much as answers.": "سؤالِ درست به اندازه جوابِ درست اهمیت داشته باشد.",
  "Clarity matters more than activity.": "وضوح از شلوغی و حجمِ کار مهم‌تر باشد.",
  "I don’t sit above the team.": "بالای سرِ تیم نمی‌ایستم.",
  "I sit beside the problem.": "کنارِ مسئله می‌ایستم.",
  "I start with the question, not the answer.": "من از سؤال شروع می‌کنم، نه از جوابِ آماده.",
  "The useful part of strategy often happens before the solution: seeing what is actually happening and framing the problem clearly enough to make a better decision.": "بخش مهمِ استراتژی قبل از رسیدن به راه‌حل اتفاق می‌افتد: اول باید بفهمیم واقعاً چه خبر است، بعد مسئله را درست تعریف کنیم؛ تازه آن‌وقت می‌شود تصمیم بهتری گرفت.",
  "SEE": "دیدن",
  "What’s actually happening?": "واقعاً چه اتفاقی دارد می‌افتد؟",
  "UNDERSTAND": "فهم",
  "Why is it happening?": "چرا این اتفاق می‌افتد؟",
  "FRAME": "تعریف مسئله",
  "What’s the real problem?": "اصلِ مسئله چیست؟",
  "DECIDE": "تصمیم",
  "What deserves action?": "کجا واقعاً باید دست‌به‌کار شد؟",
  "GUIDE": "هدایت",
  "How does direction stay clear?": "چطور مسیر را در ادامه روشن نگه داریم؟",
  "From a complex world to a clearer path.": "از دلِ پیچیدگی، به یک مسیر روشن‌تر.",
  "Reality.": "واقعیت.",
  "Behavior.": "رفتار.",
  "Perception.": "برداشت.",
  "Meaning.": "معنا.",
  "Working together": "مدل‌های همکاری",
  "Bring me the problem.": "مسئله را بیاورید؛ از همان‌جا شروع می‌کنیم.",
  "You’re dealing with a real, non-obvious business question.": "با یک مسئلهٔ واقعی و نه‌چندان بدیهی در کسب‌وکارتان طرف هستید.",
  "You need sharper framing before faster execution.": "قبل از سریع‌تر عمل‌کردن، باید مسئله را دقیق‌تر و روشن‌تر ببینید.",
  "You value both strategy and action.": "هم کیفیتِ فکر برایتان مهم است، هم کیفیتِ اجرا.",
  "You’re open to seeing the situation differently.": "آماده‌اید وضعیت را از زاویه‌ای تازه ببینید.",
  "“Sometimes clarity begins with one good question.”": "«بعضی وقت‌ها وضوح، از یک سؤال درست شروع می‌شود.»",
  "How I work": "شیوهٔ همکاری",
  "You don’t need a finished brief.": "لازم نیست با بریفِ آماده بیایید.",
  "Bring the question that keeps circling back.": "همان سؤالی را بیاورید که مدام برمی‌گردد و هنوز جواب روشنی ندارد.",
  "We frame it, challenge it and decide what actually deserves action.": "با هم بازش می‌کنیم، فرض‌ها را به چالش می‌کشیم و مشخص می‌کنیم واقعاً کجا باید دست‌به‌کار شد.",
  "Then your team can move with a clearer direction.": "بعد تیم شما می‌تواند با مسیر روشن‌تری جلو برود.",
  "“You don’t need the answer to start. You need the right question.”": "«برای شروع لازم نیست جواب را بدانید؛ کافی‌ست سؤالِ درست را روی میز بگذارید.»",
  "Storytelling & cinema": "قصه‌گویی و سینما",
  "Stories taught me something strategy couldn’t.": "قصه‌گویی چیزهایی به من یاد داد که استراتژی به‌تنهایی نمی‌توانست.",
  "People want things. Fear things. Resist things. Contradict themselves. Change their minds. Businesses are made of those same people.": "آدم‌ها چیزی می‌خواهند، از چیزی می‌ترسند، مقاومت می‌کنند، با خودشان تناقض دارند و نظرشان عوض می‌شود. همین آدم‌ها هستند که کسب‌وکارها را می‌سازند.",
  "Human behavior, under pressure.": "رفتارِ آدم‌ها، وقتی پای فشار و انتخاب وسط است.",
  "Screenwriting sharpened the way I look at motivation, conflict, contradiction, emotional pacing and the gap between what people say and what they do.": "فیلمنامه‌نویسی باعث شده دقیق‌تر به انگیزه، تعارض، تناقض، ریتم احساسی و فاصله‌ی میان حرف و رفتارِ آدم‌ها نگاه کنم.",
  "I didn’t get here in a straight line.": "مسیر حرفه‌ای من هیچ‌وقت خطِ مستقیم نبوده.",
  "Engineering taught me systems. Field sales taught me real customers. Marketing taught me markets. Brand taught me meaning. CX taught me experience. Screenwriting taught me human motivation.": "مهندسی به من نگاهِ سیستمی داد. فروش میدانی، مواجهه‌ی واقعی با مشتری و جوابِ رد. بازاریابی، بازار و رقابت. برند، معنا. تجربه مشتری، فاصله‌ی وعده تا واقعیت. و فیلمنامه‌نویسی، فهمِ عمیق‌ترِ انگیزه‌ی آدم‌ها.",
  "Engineering": "مهندسی",
  "Systems and industrial reality.": "نگاه سیستمی و واقعیتِ صنعت.",
  "Field Sales": "فروش میدانی",
  "Real customers and real rejection.": "مشتری واقعی، مذاکره واقعی و جوابِ رد واقعی.",
  "Marketing": "بازاریابی",
  "Markets and attention.": "بازار، رقابت و جلبِ توجه.",
  "The distance between promise and reality.": "فاصله‌ی وعده تا واقعیت.",
  "Screenwriting": "فیلمنامه‌نویسی",
  "Motivation, conflict and contradiction.": "انگیزه، تعارض و تناقض.",
  "Selected work": "چند تجربه منتخب",
  "Six stories.": "شش تجربه.",
  "One way of thinking.": "یک شیوه‌ی نگاه.",
  "Less about what was produced. More about what changed in the way the problem was seen.": "اینجا بیشتر از خودِ خروجی، روی تغییری تمرکز کرده‌ام که در تعریفِ مسئله و مسیرِ تصمیم اتفاق افتاد.",
  "Nikan Hospitals": "بیمارستان‌های نیکان",
  "Brand → Experience": "از برند تا تجربه",
  "Nikan365": "نیکان ۳۶۵",
  "Visit → Relationship": "از مراجعه تا رابطه",
  "Hamrah Mechanic": "همراه مکانیک",
  "Trust → Familiarity": "از اعتماد تا آشنایی",
  "Khanoumi": "خانومی",
  "Campaign → Participation": "از کمپین تا مشارکت",
  "Baman": "بامن",
  "Product → Relevance": "از محصول تا ارتباط با زندگیِ آدم‌ها",
  "Azki Seller": "ازکی‌سلر",
  "Communication → Trust → Activation → Growth": "ارتباطات ← اعتماد ← شروع همکاری ← رشد",
  "Selected case": "تجربهٔ منتخب",
  "Signal": "آنچه دیدیم",
  "Nikan was investing across brand, marketing, content, digital products and patient-facing touchpoints.": "نیکان هم‌زمان روی برند، بازاریابی، محتوا، محصولات دیجیتال و تجربه‌ی بیمار سرمایه‌گذاری می‌کرد.",
  "Real problem": "مسئله واقعی",
  "The brand wasn’t only being communicated. It was being experienced.": "برند فقط چیزی نبود که می‌گفتیم؛ بیمار آن را در تمام نقاط تماس تجربه می‌کرد.",
  "Direction": "مسیر",
  "From Brand Management to Brand Experience.": "از مدیریتِ برند به مدیریتِ تجربه‌ی برند.",
  "Role": "نقش",
  "Manager — Branding, Marketing & CX": "مدیر برند، بازاریابی و تجربه‌ی مشتری",
  "Contribution": "سهم در کار",
  "Led the shift from brand communication toward a broader patient-experience system.": "مسیر را از «ارتباطات برند» به سمتِ طراحی و مدیریتِ یکپارچه‌ترِ تجربه‌ی بیمار بردم.",
  "digital healthcare platforms": "پلتفرم سلامت دیجیتال",
  "Brand → CX": "از برند به تجربه‌ی مشتری",
  "a broader experience system": "نگاهی یکپارچه‌تر به تجربه‌ی بیمار",
  "A patient’s relationship with a hospital is usually concentrated around a visit.": "رابطه‌ی بیمار با بیمارستان معمولاً حولِ همان مراجعه شکل می‌گیرد و خیلی زود تمام می‌شود.",
  "The opportunity wasn’t just to digitize the visit. It was to extend the relationship beyond it.": "فرصت فقط دیجیتال‌کردنِ فرایندِ مراجعه نبود؛ می‌شد رابطه‌ی بیمار و بیمارستان را بعد از مراجعه هم ادامه داد.",
  "From a digital platform to an ongoing patient relationship.": "از یک سرویس دیجیتال به رابطه‌ای مداوم با بیمار.",
  "Helped shape Nikan365 as an ongoing patient-relationship layer within the wider digital ecosystem.": "در شکل‌گیری نیکان ۳۶۵ به‌عنوان بخشی از اکوسیستم دیجیتال نیکان برای حفظِ ارتباطِ مستمر با بیمار نقش داشتم.",
  "digital platforms in the wider transformation": "پلتفرم دیجیتال در این مسیر",
  "continuity beyond the hospital encounter": "ادامه‌ی ارتباط پس از مراجعه",
  "Buying and selling a car is high-friction: significant money, asymmetric information and fragile trust.": "خریدوفروش خودرو پرتنش است: پای پولِ زیادی در میان است، اطلاعاتِ دو طرف برابر نیست و اعتماد به‌سادگی آسیب می‌بیند.",
  "Trust wasn’t only a rational issue. It was a relationship issue.": "اعتماد فقط با عدد و استدلال ساخته نمی‌شد؛ جنسِ رابطه هم باید عوض می‌شد.",
  "From an automotive service to a familiar companion — «آشنا».": "از یک سرویسِ خودرو به یک همراهِ آشنا و قابل‌اعتماد: «آشنا».",
  "Creative Director": "مدیر خلاقیت",
  "Led creative direction, cultural reframing and brand storytelling around familiarity and trust.": "جهتِ خلاقه، بازتعریفِ مفهومِ «آشنایی» و روایتِ برند حول اعتماد را هدایت کردم.",
  "the cultural framing of familiarity": "بازتعریفِ فرهنگیِ «آشنایی»",
  "a more human relationship model": "رابطه‌ای انسانی‌تر با مخاطب",
  "Beauty is emotionally rich, yet communication can collapse into offers, products and promotional messages.": "دنیای زیبایی پر از احساس، هویت و میل است؛ اما ارتباطاتش خیلی راحت می‌تواند به محصول، تخفیف و پیامِ تبلیغاتی خلاصه شود.",
  "The opportunity wasn’t simply to make campaigns more visible. It was to give people something to enter.": "هدف فقط این نبود که کمپین بیشتر دیده شود؛ می‌خواستیم مخاطب بتواند واردِ تجربه شود و در آن نقش داشته باشد.",
  "From campaign communication to participatory brand experience.": "از یک کمپینِ یک‌طرفه به تجربه‌ای مشارکتی از برند.",
  "Led campaign concepts, participatory ideas and phygital experiences across the brand.": "ایده و جهتِ خلاقِ کمپین‌ها، ایده‌های مشارکتی و تجربه‌های فیجیتالِ برند را هدایت کردم.",
  "Audience → Participant": "از مخاطب به مشارکت‌کننده",
  "interaction over one-way messaging": "تعامل به‌جای پیامِ یک‌طرفه",
  "Phygital": "فیجیتال",
  "physical + digital participation": "ترکیب تجربه‌ی فیزیکی و دیجیتال",
  "Digital financial products can be useful and still feel distant.": "یک محصول مالیِ دیجیتال ممکن است مفید باشد، اما هنوز برای آدم‌ها دور از زندگیِ واقعی‌شان به نظر برسد.",
  "The gap wasn’t only between product and communication. It was between product logic and human relevance.": "فاصله فقط میان محصول و ارتباطات نبود؛ محصول هنوز دلیلِ کافی برای مهم‌بودن در زندگیِ کاربر نداشت.",
  "From product communication to meaningful use.": "از توضیحِ محصول به پیدا کردنِ یک دلیلِ واقعی برای استفاده.",
  "Creative Mind Lead": "رهبر ایده‌پردازی خلاق",
  "Connected product communication with relevance, acquisition and growth-oriented creative work.": "ارتباطاتِ محصول را به نیازِ واقعیِ کاربر، جذب و ایده‌های رشد پیوند دادم.",
  "Creative × Growth": "خلاقیت × رشد",
  "product communication linked to acquisition": "پیوندِ ارتباطات محصول با جذبِ کاربر",
  "a more human reason to matter": "دلیلی ملموس‌تر و انسانی‌تر برای انتخابِ محصول",
  "Flagship case · Azki Seller": "تجربه محوری · ازکی‌سلر",
  "Communication was only the surface.": "ارتباطات فقط نوکِ مسئله بود.",
  "The first problem wasn’t awareness. It was confidence.": "مسئله‌ی اول دیده‌شدن نبود؛ اطمینان بود.",
  "Seller hesitation appeared around customer ownership, renewal, data, operational reliability and business value.": "تردیدِ فروشنده‌ها دورِ چند سؤال می‌چرخید: مشتری برای چه کسی می‌ماند؟ تمدید چه می‌شود؟ داده‌ها چقدر امن‌اند؟ عملیات چقدر قابل‌اتکاست؟ و در نهایت، این همکاری واقعاً چه ارزشی دارد؟",
  "Supervisor Brand & Marketing Communications": "سرپرست ارتباطات برند و بازاریابی",
  "Built the problem frame, trust architecture, seller lifecycle and growth-system direction.": "صورتِ مسئله، معماریِ اعتماد، مسیرِ رشدِ فروشنده و جهتِ کلیِ سیستم رشد را طراحی کردم.",
  "Trust architecture": "معماری اعتماد",
  "Don’t say “trust us.”": "فقط نگوییم «به ما اعتماد کنید».",
  "Make trust inspectable.": "اعتماد را با شواهد نشان بدهیم، نه با ادعا.",
  "Product Truth": "واقعیت محصول",
  "Customer ownership · Renewal · Data · Rules": "مالکیت مشتری · تمدید · داده · قواعد",
  "Operational Truth": "واقعیت عملیات",
  "SLA · Issuance · Support · Problem resolution": "SLA · صدور · پشتیبانی · حل مسئله",
  "Human Proof": "شواهد واقعی",
  "Seller stories · Networks · Centers": "تجربه‌ی فروشنده‌ها · شبکه‌ها · مراکز",
  "Seller journey": "مسیر فروشنده",
  "A seller growth system.": "یک مسیرِ روشن برای رشدِ فروشنده.",
  "DISCOVER": "آشنایی",
  "Is this for me?": "آیا این مدل به دردِ من می‌خورد؟",
  "TRUST": "اعتماد",
  "Is my customer safe?": "آیا مشتری‌ام برای خودم می‌ماند؟",
  "ACTIVATE": "شروع",
  "Can I start?": "چقدر راحت می‌توانم شروع کنم؟",
  "EARN": "درآمد",
  "Does it make money?": "واقعاً برایم درآمد دارد؟",
  "EXPAND": "گسترش",
  "What else can I sell?": "چه چیزهای دیگری می‌توانم بفروشم؟",
  "BUILD": "رشد",
  "How do I grow?": "چطور کارم را بزرگ‌تر کنم؟",
  "ADVOCATE": "توصیه",
  "Why recommend it?": "چرا باید به بقیه پیشنهادش بدهم؟",
  "Growth engines": "موتورهای رشد",
  "Five growth engines.": "پنج موتور برای رشدِ فروشنده.",
  "Seller Activation": "شروعِ کارِ فروشنده",
  "Registration → Productive Seller": "از ثبت‌نام تا فروشنده‌ی فعال",
  "Seller Economics": "منطقِ درآمدیِ فروشنده",
  "Commission → Tangible Value": "از کمیسیون تا ارزشِ واقعی",
  "Product Growth": "رشد محصول",
  "Product × Ops × Marketing": "محصول × عملیات × بازاریابی",
  "Business Growth": "رشد کسب‌وکار",
  "Seller → Network → Center": "از فروشنده به شبکه و مرکز",
  "Trust & Advocacy": "اعتماد و توصیه",
  "Claim → Proof → Seller Voice": "از ادعا به شواهد واقعی، بعد به روایتِ خودِ فروشنده",
  "Strategic output": "خروجی استراتژیک",
  "The website as a Seller Decision Engine.": "وب‌سایت؛ نه فقط ویترین، بلکه ابزارِ تصمیم‌گیریِ فروشنده.",
  "The website can do more than explain the product. It can help a seller make a decision.": "وب‌سایت فقط برای توضیحِ محصول نیست؛ باید به فروشنده کمک کند تصمیم بگیرد.",
  "Question": "سؤال",
  "What do I need to know?": "چه چیزهایی باید بدانم؟",
  "Proof": "دلیل",
  "Why should I believe it?": "چرا باید باورش کنم؟",
  "Economics": "صرفه اقتصادی",
  "Does it make sense?": "آیا برای من می‌صرفد؟",
  "Opportunity": "فرصت رشد",
  "Can this grow with me?": "آیا می‌توانم با این فرصت رشد کنم؟",
  "Outputs": "خروجی‌ها",
  "Seller-growth architecture · Trust-proof framework · Lifecycle & CRM direction · Website decision architecture · Claims governance · Five growth engines · Cross-functional operating model · 90-day roadmap · Creative territories.": "معماریِ رشدِ فروشنده · چارچوبِ اثباتِ اعتماد · طراحیِ چرخه‌ی عمر و CRM · معماریِ تصمیم‌گیریِ وب‌سایت · چارچوبِ مدیریتِ ادعاها · پنج موتورِ رشد · مدلِ همکاریِ بین‌تیمی · نقشه‌ی راهِ ۹۰روزه · قلمروهای خلاقه.",
  "Azki Seller · The lesson": "ازکی‌سلر · آنچه از این تجربه یاد گرفتم",
  "What problem framing does.": "وقتی مسئله را درست تعریف کنیم، مسیرِ راه‌حل عوض می‌شود.",
  "What looked like a communication problem became a trust problem.": "چیزی که اول مسئله‌ی ارتباطات به نظر می‌رسید، در اصل مسئله‌ی اعتماد بود.",
  "What looked like a trust problem became an activation problem.": "بعد معلوم شد مسئله فقط اعتماد هم نیست؛ فروشنده بعد از ثبت‌نام چطور واقعاً شروع به کار می‌کند؟",
  "What looked like an activation problem became a growth-system problem.": "و همین سؤال ما را به مسئله‌ای بزرگ‌تر رساند: سیستمِ رشدِ فروشنده چطور باید کار کند؟",
  "You don’t need a polished brief. If something in the business feels stuck, unclear, or important enough to deserve a sharper look, that’s enough to start.": "لازم نیست بریفِ بی‌نقص داشته باشید. اگر چیزی در کسب‌وکارتان گیر کرده، تصمیمی هنوز روشن نیست یا حس می‌کنید مسئلهٔ واقعی جای دیگری است، همان برای شروع کافی است.",
  "Project-based engagements, strategic reviews and ongoing advisory are all possible.": "همکاری می‌تواند پروژه‌ای، دوره‌ای یا به‌صورت همراهیِ مستمر باشد.",
  "Mohammadmahdi Azizmohammadi": "محمدمهدی عزیزمحمدی",
  "Mohammadmahdi Azizmohammadi · Marketing and Brand Strategy Advisor · Story & Narrative Architect": "محمدمهدی عزیزمحمدی · مشاور استراتژی بازاریابی و برند · معمار قصه و روایت",
  "Actions taken": "اقدامات انجام‌شده",
  "Rebuilding the brand": "بازآفرینی برند",
  "I led visual and verbal identity and their expression in the hospital environment, connecting the promise of “In praise of life” to the way the organization communicates and is experienced.": "هویت بصری و کلامی و حضور آن‌ها در محیط بیمارستان را هدایت کردم؛ با هدف پیوند دادن وعدهٔ «در ستایش زندگی» به شیوهٔ ارتباط سازمان و تجربه‌ای که آدم‌ها از آن دارند.",
  "Connecting the digital experience": "یکپارچه‌سازی تجربهٔ دیجیتال",
  "The scope included redesigning and renewing nine websites. The aim was to bring digital touchpoints into the same brand direction and connect them more closely with the patient experience.": "دامنهٔ کار، بازطراحی و نوسازی ۹ وب‌سایت را در بر می‌گرفت. هدف این بود که نقاط تماس دیجیتال در یک جهت با برند قرار بگیرند و به تجربهٔ بیمار پیوند نزدیک‌تری داشته باشند.",
  "Designing a more human patient experience": "طراحی تجربهٔ انسانی بیمار",
  "That direction also shaped everyday service decisions. Four examples show how human insight informed the experience of arriving, staying and receiving support.": "این جهت‌گیری در تصمیم‌های روزمرهٔ خدمات هم جریان پیدا کرد. چهار نمونهٔ زیر نشان می‌دهند چطور بینش انسانی به طراحی تجربهٔ ورود، اقامت و دریافت همراهی شکل داد.",
  "websites": "وب‌سایت",
  "websites in the wider transformation": "وب‌سایت در این مسیر",
  "View the full Nikan rebranding outputs in Portfolio ↗": "مشاهدهٔ مجموعهٔ کامل خروجی‌های ریبرندینگ نیکان در پورتفولیو ↗",
  "I led Nikan’s rebranding across visual and verbal identity, hospital spaces, websites and patient experience. The brand had to come to life across every touchpoint. The starting question: how could a hospital feel more familiar, reassuring and human?": "هدایت ریبرندینگ نیکان را بر عهده داشتم؛ از هویت بصری و کلامی تا فضای بیمارستان، وب‌سایت‌ها و طراحی تجربهٔ بیمار. برند باید در تمام نقاط تماس جان می‌گرفت. سؤال اصلی این بود: بیمارستان چطور می‌تواند برای آدم‌ها آشناتر، آرامش‌بخش‌تر و انسانی‌تر باشد؟",
  "Human-centered rebranding": "ریبرندینگ انسان‌محور",
  "Nikan: from brand promise to patient experience.": "نیکان؛ از وعدهٔ برند تا تجربهٔ بیمار",
  "I led Nikan’s rebranding across visual and verbal identity, hospital spaces, websites and patient experience. The starting question: how could a hospital feel more familiar, reassuring and human?": "هدایت ریبرندینگ نیکان را بر عهده داشتم؛ از هویت بصری و کلامی تا فضای بیمارستان، وب‌سایت‌ها و طراحی تجربهٔ بیمار. سؤال آغازین این بود: بیمارستان چطور می‌تواند برای آدم‌ها آشناتر، آرامش‌بخش‌تر و انسانی‌تر باشد؟",
  "The scent of bread. A sense of home.": "بوی نان؛ حسِ خانه",
  "By redirecting the café-bakery’s flue into the hospital lobby, we brought a sense of calm into the space. The idea: bread smells like home, and home evokes a mother’s presence. That familiar scent was intended to help arriving patients feel welcome and at ease.": "با تغییر مسیر دودکش کافه‌بیکری به داخل لابی بیمارستان، احساس آرامش را به لابی آوردیم. چرا؟ چون بوی نان، بوی خانه است و خانه، حس حضور مادر را زنده می‌کند. هدف این بود که بیمار هنگام ورود، با این بوی آشنا احساس خوب و آرامش داشته باشد.",
  "Space for spiritual needs.": "جایی برای نیازهای معنوی",
  "Spiritual care became part of the stay: religious books in rooms, a direct connection to the Imam Reza shrine, meditation and calming podcasts. These options made room for people’s personal sources of comfort.": "توجه به نیازهای معنوی را وارد تجربهٔ اقامت کردیم؛ از کتاب‌های مذهبی در اتاق‌ها و ارتباط مستقیم با حرم رضوی تا درمان معنوی، مثل مدیتیشن، و پادکست‌های آرامش‌بخش. این امکانات، جایی برای منابع شخصیِ آرامش آدم‌ها باز می‌کرد.",
  "A more welcoming experience for children.": "تجربه‌ای پذیراتر برای کودکان",
  "Storytelling, cartoons, animation and children’s stories became part of the experience, alongside children’s books and drawing sheets in the pediatric ward and hospital. For autistic children, we designed more supportive services: less time in queues and more attentive staff interactions tailored to their needs.": "قصه‌گویی، کارتون، انیمیشن و قصه‌های کودک را به تجربهٔ کودکان اضافه کردیم؛ همراه با کتاب‌های کودک و برگه‌های نقاشی در بخش کودکان و بیمارستان. برای ساختن بیمارستانی دوستدار کودکان اوتیستیک، خدمات را با توجه به نیازهای آن‌ها طراحی کردیم: انتظار کمتر در صف و برخوردی ویژه‌تر، آگاهانه‌تر و همراهانه‌تر از سوی کارکنان.",
  "Guidance that stays beside older patients.": "همراهی در کنار سالمندان",
  "I redesigned the experience for older patients around less waiting and confusion, with guides to accompany them and help with digital tasks. Access to care should not depend on confidence with technology.": "تجربهٔ سالمندان را با هدف کاهش انتظار و سردرگمی بازنگری کردم؛ با راهنما برای همراهی و کمک در انجام امور دیجیتال. دریافت خدمات نباید به مهارت استفاده از فناوری وابسته باشد.",
  "My role: translating human insight into connected decisions across brand, space, service and organizational behavior.": "نقش من، تبدیل بینش انسانی به تصمیم‌های هماهنگ در برند، فضا، خدمات و رفتار سازمان بود.",
  "View project documentation in Portfolio ↗": "مستندات پروژه در پورتفولیو ↗",
  "Conceptual sketches illustrate the ideas; project documentation is linked separately.": "اسکیس‌ها تصویر مفهومی ایده‌ها هستند؛ مستندات پروژه از لینک بالا در دسترس است.",
  "A Distinctive Lens": "لنز متمایز",
  "Behind every choice, there is a story.": "پشت هر انتخاب، یک قصه است.",
  "From a Storytelling Brand to a Story-Literate Brand": "از برند قصه‌گو تا برند قصه‌فهم",
  "People don't always buy products. Sometimes, they are choosing a different way of living: more independence, caring for someone they love, greater ease, a sense of identity, or a future that has yet to arrive. For me, brand strategy begins by understanding these hidden layers.": "آدم‌ها همیشه فقط کالا نمی‌خرند. گاهی در حال انتخاب شکل تازه‌ای از زندگی‌اند: استقلال بیشتر، مراقبت از کسی که دوستش دارند، آسایش، هویت، یا آینده‌ای که هنوز نرسیده است. برای من، استراتژی برند از فهم همین لایه‌های پنهان آغاز می‌شود.",
  "A storytelling brand creates a story to sell a product. A story-literate brand discovers a person's story to understand what truly matters in their life. That is where human insight, customer experience, brand narrative and strategy meet.": "برند قصه‌گو، قصه‌ای می‌سازد تا محصولی بفروشد؛ اما برند قصه‌فهم، قصه‌ای را کشف می‌کند تا بفهمد چه چیزی در زندگی انسان واقعاً معنا دارد. این همان جایی است که بینش انسانی، تجربه مشتری، روایت برند و استراتژی به هم می‌رسند.",
  "Storytelling Brand": "برند قصه‌گو",
  "Creates a story to sell a product.": "قصه‌ای می‌سازد تا محصولی بفروشد.",
  "Story-Literate Brand": "برند قصه‌فهم",
  "Understands the human story to uncover the meaning behind a choice.": "قصه زندگی انسان را می‌فهمد تا معنای انتخابش را کشف کند.",
  "A human moment": "یک موقعیت انسانی",
  "A son wants to buy his mother an advanced washing machine, but she prefers a simpler model. On the surface, they are choosing between products. Beneath that, his desire to care for her may be meeting her need for independence. A story-literate approach notices this before recommending anything.": "پسری می‌خواهد برای مادرش ماشین لباس‌شویی پیشرفته‌ای بخرد، اما مادر مدل ساده‌تری را ترجیح می‌دهد. اختلاف در ظاهر بر سر دو محصول است؛ شاید در لایه عمیق‌تر، مراقبت پسر با نیاز مادر به استقلال روبه‌رو شده است. قصه‌فهمی یعنی پیش از توصیه‌کردن، این تفاوت را دیدن.",
  "This is not a standalone service. It is part of how I think across brand strategy, human insight, customer experience, narrative architecture and creative strategy.": "این یک سرویس جداگانه نیست؛ بخشی از شیوه فکر من در استراتژی برند، شناخت انسان، تجربه مشتری، معماری روایت و استراتژی خلاق است.",
  "Observe": "مشاهده",
  "Understand": "فهم",
  "Interpret": "تفسیر",
  "Design": "طراحی",
  "When to call": "چه زمانی؟",
  "Approach": "رویکرد",
  "Marketing & Brand Strategy Advisor": "مشاور استراتژی مارکتینگ و برند",
  "See Clearly.": "واضح‌تر ببینید.",
  "Decide Better.": "بهتر تصمیم بگیرید.",
  "Human Insight–Driven Strategy": "استراتژی مبتنی بر بینش انسانی",
  "I help leaders turn a deeper understanding of people into clearer marketing and brand decisions, distinctive customer experiences and meaningful business value.": "به مدیران کمک می‌کنم با شناخت عمیق‌تر انسان‌ها، مسئله‌های مارکتینگ و برند را روشن‌تر ببینند و این شناخت را به تصمیم استراتژیک، تجربهٔ متمایز و ارزش تجاری تبدیل کنند.",
  "Let’s explore your challenge.": "دربارهٔ یک مسئلهٔ واقعی گفت‌وگو کنیم.",
  "Explore the work": "تجربه‌ها را ببینید",
  "Behind the numbers, there are people.": "پشت عددها، آدم‌ها ایستاده‌اند.",
  "Data helps us see what happened. Human insight helps us investigate why and decide what to test or change.": "داده‌ها به دیدن آنچه اتفاق افتاده کمک می‌کنند. بینش انسانی کمک می‌کند چرایی آن را بررسی کنیم و دربارهٔ آنچه باید آزمود یا تغییر داد، تصمیم بگیریم.",
  "Conversion": "تبدیل",
  "Making a choice": "تصمیم گرفتن",
  "Retention": "بازگشت",
  "A reason to return": "دلیلی برای بازگشت",
  "Loyalty": "وفاداری",
  "Trust & belonging": "اعتماد و تعلق",
  "Demand": "تقاضا",
  "Needs & motivation": "نیاز، میل و انگیزه",
  "When to call me": "چه زمانی گفت‌وگو کنیم؟",
  "Recognize the situation?": "این موقعیت آشناست؟",
  "Marketing spend is rising. Growth is not keeping pace.": "هزینهٔ مارکتینگ بیشتر شده؛ رشد متناسب با آن نیست.",
  "Marketing, sales, product and operations disagree on the real problem.": "مارکتینگ، فروش، محصول و عملیات دربارهٔ مسئلهٔ اصلی توافق ندارند.",
  "A rebrand, product expansion or important strategic choice is ahead.": "ریبرندینگ، توسعهٔ محصول یا تصمیمی مهم پیش روست.",
  "The brand promise and the customer’s actual experience have drifted apart.": "میان وعدهٔ برند و تجربهٔ واقعی مشتری فاصله افتاده است.",
  "You need an independent perspective beside the leadership team.": "کنار تیم راهبری، به یک نگاه مستقل نیاز دارید.",
  "When Brand Became an Experience": "وقتی برند از لوگو خارج شد.",
  "Rebranding across identity, nine websites and the patient experience.": "بازآفرینی برند در هویت، ۹ وب‌سایت و تجربهٔ بیمار.",
  "When Communication Was Only the Surface": "وقتی ارتباطات فقط سطح مسئله بود.",
  "Problem framing and system design around seller trust and activation.": "صورت‌بندی مسئله و طراحی چارچوب اعتماد و فعال‌سازی فروشنده.",
  "Beyond Trust: The Power of Familiarity": "فراتر از اعتماد؛ قدرت آشنایی.",
  "A creative direction rooted in the culture and anxieties of buying a car.": "جهت خلاقه بر پایهٔ فرهنگ خودرو و نگرانی‌های تصمیم خرید.",
  "Beyond the Hospital Visit": "زندگی بعد از بیمارستان.",
  "A related initiative within Nikan’s wider experience ecosystem.": "تجربه‌ای مرتبط در اکوسیستم گسترده‌تر نیکان.",
  "From Audience to Participant": "از مخاطب تا مشارکت‌کننده.",
  "A store-opening concept built around curiosity and participation.": "کانسپت افتتاح فروشگاه بر پایهٔ کنجکاوی و مشارکت.",
  "Why Should This Product Matter?": "چرا این محصول باید برای من مهم باشد؟",
  "Connecting shopping and everyday value with memory and human relevance.": "پیوند خرید و ارزش روزمره با خاطره و معنای انسانی.",
  "Rebranding, verbal identity & patient-experience direction": "هدایت ریبرندینگ، هویت کلامی و تجربهٔ بیمار",
  "Scope: nine redesigned websites, verbal identity and patient touchpoints.": "دامنهٔ کار: بازطراحی ۹ وب‌سایت، هویت کلامی و نقاط تماس بیمار.",
  "We brought the café-bakery’s bread aroma into the lobby experience. The idea linked fresh bread with home and a mother’s presence: a familiar sensory cue intended to make arrival feel more reassuring.": "بوی نان کافه‌بیکری را وارد تجربهٔ لابی کردیم. ایده، پیوند نان تازه با خانه و حضور مادر بود؛ نشانه‌ای حسی و آشنا با هدف آرامش‌بخش‌تر کردن تجربهٔ ورود.",
  "Spiritual support became part of the stay: religious books, access to the Imam Reza shrine connection, meditation and calming podcasts. These options made room for personal sources of comfort.": "حمایت از نیازهای معنوی بخشی از تجربهٔ اقامت شد؛ از کتاب‌های مذهبی و امکان ارتباط با حرم رضوی تا مدیتیشن و پادکست‌های آرامش‌بخش. این امکانات، جایی برای منابع شخصیِ آرامش آدم‌ها باز می‌کرد.",
  "This account describes brand and experience work. No measured clinical or commercial uplift is claimed here.": "این روایت، اقدامات برند و طراحی تجربه را توضیح می‌دهد؛ نتیجهٔ کمی درمانی یا تجاری در آن ادعا نمی‌شود.",
  "Back to selected work": "بازگشت به تجربه‌ها",
  "Problem framing, trust narrative & system design": "صورت‌بندی مسئله، روایت اعتماد و طراحی سیستم",
  "Seller hesitation reached beyond communication: ownership of customer relationships, renewals, data, support and the value of joining a platform all shaped confidence. The design question became how trust could be made visible in the system itself.": "تردید فروشنده فقط مسئلهٔ ارتباطات نبود؛ مالکیت رابطه با مشتری، تمدید، داده، پشتیبانی و ارزش همکاری با پلتفرم بر اطمینان او اثر می‌گذاشت. سؤال طراحی این شد: اعتماد چطور در خودِ سیستم قابل‌دیدن شود؟",
  "Human insight": "بینش انسانی",
  "A seller needs to understand what remains theirs and what changes when they join.": "فروشنده باید بداند با شروع همکاری، چه چیزی برای او می‌ماند و چه چیزی تغییر می‌کند.",
  "Strategic reframing": "بازتعریف استراتژیک",
  "Connect communication to inspectable product rules, operational support and seller evidence.": "ارتباطات به قواعد روشن محصول، پشتیبانی عملیاتی و شواهد فروشندگان متصل شود.",
  "Design contribution": "سهم در طراحی",
  "Framed trust architecture, seller lifecycle, growth engines and the website as a seller decision tool.": "صورت‌بندی معماری اعتماد، چرخهٔ عمر فروشنده، موتورهای رشد و وب‌سایت به‌عنوان ابزار تصمیم‌گیری فروشنده.",
  "Expected value": "ارزش مورد انتظار",
  "Reduce uncertainty around joining and make activation and growth questions easier to navigate.": "کاهش ابهام دربارهٔ همکاری و روشن‌تر شدن مسیر پرسش‌های شروع فعالیت و رشد.",
  "This case presents problem framing and proposed system architecture. Implementation milestones and measured results are not reported as established outcomes.": "این کیس بر صورت‌بندی مسئله و معماری پیشنهادی سیستم تمرکز دارد. مراحل اجرا و نتایج اندازه‌گیری‌شده به‌عنوان دستاورد قطعی گزارش نشده‌اند.",
  "Explore the designed system": "جزئیات چارچوب طراحی‌شده",
  "Product rules, operational reliability and human evidence must support the same promise.": "قواعد محصول، اتکاپذیری عملیات و شواهد انسانی باید از یک وعده پشتیبانی کنند.",
  "Seller lifecycle & growth engines": "چرخهٔ عمر و موتورهای رشد فروشنده",
  "Discover, trust, activate, earn, expand, build and advocate. Five proposed growth engines connect activation, economics, product, business and advocacy.": "آشنایی، اعتماد، شروع، درآمد، گسترش، رشد و توصیه. پنج موتور پیشنهادی، فعال‌سازی، منطق درآمد، محصول، کسب‌وکار و توصیه را به هم پیوند می‌دهند.",
  "Website as a Seller Decision Engine": "وب‌سایت؛ ابزار تصمیم‌گیری فروشنده",
  "Organize the experience around questions, proof, economics and opportunity so sellers can assess the collaboration.": "تجربه بر پایهٔ سؤال، شواهد، صرفهٔ اقتصادی و فرصت رشد سازمان پیدا کند تا فروشنده بتواند همکاری را ارزیابی کند.",
  "Creative direction, content strategy & cultural framing": "هدایت خلاقیت، استراتژی محتوا و صورت‌بندی فرهنگی",
  "Buying a car combines financial stakes with uncertainty and fragile trust. The opportunity was to make a complex service feel recognizable through the language and shared memories of car culture.": "خرید خودرو با هزینه، ابهام و اعتماد شکننده همراه است. فرصت این بود که یک خدمت پیچیده با زبان و خاطره‌های مشترکِ فرهنگ خودرو، آشناتر و قابل‌فهم‌تر شود.",
  "Observation": "مشاهده",
  "Service explanations alone leave many of the buyer’s anxieties unanswered.": "توضیح خدمات به‌تنهایی همهٔ نگرانی‌های خریدار را پاسخ نمی‌دهد.",
  "Strategic choice": "انتخاب استراتژیک",
  "Build familiarity alongside explanations of expertise, inspection and protection from fraud.": "آشنایی در کنار توضیح تخصص، کارشناسی و آگاهی از تقلب ساخته شود.",
  "Personal contribution": "سهم شخصی",
  "Content strategy, campaign concepts, cultural storytelling and participatory ideas. Project material includes the Paykan birthday narrative.": "استراتژی محتوا، کانسپت کمپین، روایت فرهنگی و ایده‌های مشارکتی؛ روایت تولد پیکان یکی از نمونه‌های موجود در مستندات است.",
  "Intended value": "اثر مورد انتظار",
  "A more familiar relationship through which people can understand and assess the service.": "رابطه‌ای آشناتر که مخاطب از طریق آن بتواند خدمت را بفهمد و ارزیابی کند.",
  "Project narratives and creative material support this account. No quantified audience or sales uplift is claimed.": "روایت پروژه و مواد خلاقه مبنای این کیس‌اند؛ رشد عددی مخاطب یا فروش در این نسخه ادعا نمی‌شود.",
  "Contribution within Nikan’s brand and patient-experience work": "مشارکت در چارچوب کار برند و تجربهٔ بیمار نیکان",
  "A hospital visit is one moment in a longer care relationship. Nikan365 is presented here as a connected initiative within the wider Nikan ecosystem, rather than a separate unrelated engagement.": "مراجعه به بیمارستان یک لحظه از رابطه‌ای طولانی‌تر با مراقبت است. نیکان۳۶۵ در اینجا تجربه‌ای مرتبط در اکوسیستم نیکان است، نه همکاری‌ای مستقل و بی‌ارتباط.",
  "Reframing": "بازتعریف مسئله",
  "From digitizing a visit to considering the relationship before and after it.": "از دیجیتال‌کردن مراجعه به دیدن رابطهٔ پیش و پس از آن.",
  "Helped frame the brand and experience implications of an ongoing patient relationship.": "مشارکت در صورت‌بندی ابعاد برند و تجربهٔ رابطهٔ مستمر با بیمار.",
  "Continuity and clearer connections between the digital experience and the wider hospital experience.": "تداوم رابطه و پیوند روشن‌تر تجربهٔ دیجیتال با تجربهٔ گسترده‌تر بیمارستان.",
  "Related to the Nikan case. No user-volume or growth claim is made; implementation ownership beyond this stated contribution is not implied.": "این تجربه به کیس نیکان مرتبط است. آمار کاربر یا رشد ادعا نمی‌شود و مالکیت اجرا فراتر از سهم توضیح‌داده‌شده نتیجه گرفته نمی‌شود.",
  "Concept, character and interaction-path design": "طراحی کانسپت، شخصیت و مسیر تعامل",
  "A store opening needed more than an announcement. The creative question was how passers-by could become curious enough to enter an experience and discover the store.": "افتتاح فروشگاه به چیزی فراتر از اعلام افتتاح نیاز داشت. سؤال خلاقه این بود که رهگذر چطور کنجکاو شود، وارد تجربه شود و فروشگاه را کشف کند.",
  "Curiosity and a personal discovery can give an audience a role in the encounter.": "کنجکاوی و کشف شخصی می‌توانند برای مخاطب در مواجهه با برند نقش بسازند.",
  "Creative response": "پاسخ خلاقانه",
  "A beauty-fortune character and a QR-led discovery path connected the encounter to the store.": "شخصیت فال زیبایی و مسیر کشف مبتنی بر QR، مواجهه را به فروشگاه پیوند می‌دادند.",
  "Developed the concept, character idea, interaction path and store-activation direction.": "طراحی کانسپت، ایدهٔ شخصیت، مسیر تعامل و جهت فعال‌سازی فروشگاه.",
  "Creative concepts and project material are the evidence here. No measured footfall, conversion or sales result is asserted.": "کانسپت‌ها و مواد پروژه، شواهد این روایت‌اند. نتیجهٔ اندازه‌گیری‌شدهٔ مراجعه، تبدیل یا فروش ادعا نمی‌شود.",
  "Campaign architecture, verbal identity & emotional concept": "معماری کمپین، هویت کلامی و کانسپت احساسی",
  "A shopping and discount platform can be useful without feeling personally meaningful. The creative opportunity was to connect everyday shopping with memory, music and participation.": "یک پلتفرم خرید و تخفیف می‌تواند مفید باشد، اما هنوز معنایی شخصی برای مخاطب نداشته باشد. فرصت خلاقه، پیوند خرید روزمره با خاطره، موسیقی و مشارکت بود.",
  "Memory and absence can make an everyday occasion feel personal.": "خاطره و غیاب می‌توانند یک موقعیت روزمره را شخصی کنند.",
  "“Wish you were here with Baman” connected nostalgia and expression to a participatory brand idea.": "«کاش بامن بودی و می‌دیدی» خاطره و بیان احساس را به یک ایدهٔ مشارکتی برند پیوند می‌داد.",
  "Campaign architecture, emotional concept, verbal identity and audience-participation direction.": "معماری کمپین، کانسپت احساسی، هویت کلامی و جهت مشارکت مخاطب.",
  "This is a focused account of the creative work. User acquisition and commercial uplift have not been established here.": "این روایت محدود به کار خلاقهٔ مشخص است؛ جذب کاربر و رشد تجاری در آن به‌عنوان نتیجهٔ تأییدشده گزارش نمی‌شود.",
  "Selected evidence": "شواهد منتخب",
  "Decisions made tangible.": "وقتی نگاه، به تصمیم و اقدام می‌رسد.",
  "Six selected experiences. Explore the problem, contribution and evidence behind each.": "شش تجربهٔ منتخب؛ مسئله، سهم شخصی و شواهد هرکدام را ببینید.",
  "Project in focus": "روایت یک تجربه",
  "Marketing Strategy": "استراتژی مارکتینگ",
  "Marketing direction, market opportunities, growth hypotheses and strategic priorities.": "جهت مارکتینگ، فرصت‌های بازار، فرضیه‌های رشد و اولویت‌های استراتژیک.",
  "Brand Strategy & Transformation": "استراتژی و تحول برند",
  "Positioning, brand architecture, value proposition, rebranding and organizational brand alignment.": "جایگاه‌یابی، معماری برند، ارزش پیشنهادی، ریبرندینگ و هم‌جهتی سازمان با برند.",
  "Human Insight & Customer Experience": "بینش انسانی و تجربهٔ مشتری",
  "Customer motivations, journey, barriers, experience principles and service touchpoints.": "انگیزه‌های مشتری، مسیر تجربه، موانع، اصول تجربه و نقاط تماس خدمات.",
  "Creative Strategy & Narrative": "استراتژی خلاق و معماری روایت",
  "Creative territories, narrative, campaign direction, cultural relevance and brand meaning.": "قلمروهای خلاقه، روایت، جهت کمپین، ارتباط فرهنگی و معنای برند.",
  "Executive Advisory": "مشاوره به مدیرعامل و تیم راهبری",
  "Problem framing, strategic reviews, decision support, leadership alignment and an advisory roadmap.": "صورت‌بندی مسئله، مرور استراتژیک، پشتیبانی تصمیم، هم‌جهتی راهبری و نقشهٔ مسیر مشاوره.",
  "Areas of expertise": "قلمروهای تخصص",
  "Human insight. Strategic direction. Creative response.": "از بینش انسانی تا تصمیم و اقدام",
  "These are areas in which we can define a focused collaboration. The starting point is your decision, not a preselected list of outputs.": "این‌ها قلمروهایی برای تعریف همکاری متمرکزند. نقطهٔ شروع، تصمیم و مسئلهٔ شماست؛ خروجی‌ها بر همان اساس انتخاب می‌شوند.",
  "The Human-to-Value Framework": "چارچوب تبدیل بینش انسانی به ارزش تجاری",
  "My working framework for connecting understanding with action and evaluation.": "چارچوب کاری من برای پیوند شناخت با اقدام و ارزیابی.",
  "OBSERVE": "مشاهده",
  "Look at the situation, evidence and constraints.": "دیدن وضعیت، شواهد و محدودیت‌ها.",
  "Explore motivations, behaviors and lived experience.": "بررسی انگیزه، رفتار و تجربهٔ آدم‌ها.",
  "REFRAME": "بازتعریف",
  "Formulate the problem worth addressing.": "صورت‌بندی مسئله‌ای که ارزش حل‌کردن دارد.",
  "DESIGN": "طراحی",
  "Develop the strategic and creative response.": "طراحی پاسخ استراتژیک و خلاقانه.",
  "ALIGN": "هم‌جهتی",
  "Connect the decision with teams and touchpoints.": "پیوند تصمیم با تیم‌ها و نقاط تماس.",
  "VALIDATE": "ارزیابی",
  "Review evidence of value and adjust the direction.": "مرور شواهد ارزش و اصلاح مسیر.",
  "A lens within the framework: connect the human story to positioning, value proposition and experience decisions.": "لنزی در همین چارچوب: پیوند قصهٔ انسانی با تصمیم‌های جایگاه‌یابی، ارزش پیشنهادی و طراحی تجربه.",
  "Strategic Diagnosis": "تشخیص استراتژیک",
  "Clarify the problem and the next decision.": "روشن‌کردن مسئله و تصمیم بعدی.",
  "Best suited to": "مناسب برای",
  "A leadership team facing an unclear problem or competing priorities.": "تیم راهبری با مسئلهٔ مبهم یا اولویت‌های متعارض.",
  "Process": "فرایند",
  "Review the context and available evidence, talk with relevant stakeholders and frame the decision.": "مرور زمینه و شواهد موجود، گفت‌وگو با افراد مرتبط و صورت‌بندی تصمیم.",
  "Tangible output": "خروجی ملموس",
  "A problem brief, key hypotheses and prioritized next questions or actions.": "صورت مسئله، فرضیه‌های کلیدی و پرسش‌ها یا اقدام‌های اولویت‌دار.",
  "My responsibility": "مسئولیت من",
  "Synthesis, problem framing and independent recommendations.": "جمع‌بندی، صورت‌بندی مسئله و پیشنهاد مستقل.",
  "Your team’s role": "نقش تیم شما",
  "Provide context, evidence, stakeholder access and decision ownership.": "ارائهٔ زمینه، شواهد و دسترسی به افراد؛ مالکیت تصمیم با تیم شماست.",
  "Brand & CX Audit": "ارزیابی برند و تجربهٔ مشتری",
  "Find gaps between promise and experience.": "دیدن شکاف میان وعده و تجربه.",
  "An organization reconsidering its brand or customer experience.": "سازمانی که برند یا تجربهٔ مشتری خود را بازبینی می‌کند.",
  "Review brand expression, customer journeys and selected touchpoints.": "مرور بیان برند، مسیر مشتری و نقاط تماس منتخب.",
  "A gap map, experience principles and a prioritized improvement roadmap.": "نقشهٔ شکاف‌ها، اصول تجربه و مسیر اولویت‌دار بهبود.",
  "Diagnosis, strategic interpretation and direction.": "تشخیص، تفسیر استراتژیک و تعیین جهت.",
  "Share material and customer evidence, validate operational constraints and own delivery.": "ارائهٔ مواد و شواهد مشتری، روشن‌کردن محدودیت‌های عملیات و مسئولیت اجرا.",
  "Human Insight Sprint": "مطالعهٔ متمرکز بینش انسانی",
  "Explore motivations behind a customer decision.": "فهم انگیزه‌های پشت تصمیم مشتری.",
  "A defined customer question that current explanations do not resolve.": "یک پرسش مشخص دربارهٔ مشتری که توضیح‌های فعلی پاسخ کافی به آن نمی‌دهند.",
  "Agree a focused question and suitable observation, interview and evidence-review methods.": "توافق بر پرسشی متمرکز و روش مناسب مشاهده، مصاحبه و مرور شواهد.",
  "Insight hypotheses, customer tensions and implications for brand or experience.": "فرضیه‌های بینش، تنش‌های مشتری و پیامدهای آن برای برند یا تجربه.",
  "Qualitative synthesis and strategic interpretation.": "جمع‌بندی کیفی و تفسیر استراتژیک.",
  "Enable appropriate participant access, consent and relevant business context.": "فراهم‌کردن دسترسی مناسب و رضایت مشارکت‌کنندگان و زمینهٔ مرتبط کسب‌وکار.",
  "Strategic Workshop": "کارگاه راهبری استراتژیک",
  "Work through a specific decision together.": "هم‌فکری برای یک تصمیم مشخص.",
  "Leaders who need a shared view of an important question.": "مدیرانی که برای پرسشی مهم به نگاه مشترک نیاز دارند.",
  "Frame the question, surface assumptions and work through options and trade-offs.": "صورت‌بندی پرسش، آشکارکردن فرض‌ها و بررسی گزینه‌ها و بده‌بستان‌ها.",
  "A decision record, priorities and agreed next responsibilities.": "جمع‌بندی تصمیم، اولویت‌ها و مسئولیت‌های بعدی مورد توافق.",
  "Preparation, facilitation and synthesis.": "آماده‌سازی، تسهیل گفت‌وگو و جمع‌بندی.",
  "Bring the relevant decision-makers, evidence and authority to act.": "حضور تصمیم‌گیرندگان مرتبط، ارائهٔ شواهد و اختیار اقدام.",
  "Executive Advisory Partnership": "همراهی مشاوره‌ای با مدیرعامل",
  "An independent perspective alongside leadership.": "نگاهی مستقل در کنار راهبری.",
  "An executive team working through connected brand, marketing and experience decisions.": "تیم راهبری درگیر تصمیم‌های پیوستهٔ برند، مارکتینگ و تجربه.",
  "Agree a review rhythm and revisit key choices as context and evidence change.": "توافق بر شیوهٔ مرور و بازبینی انتخاب‌های کلیدی با تغییر زمینه و شواهد.",
  "Decision briefs, strategic priorities and an evolving advisory roadmap.": "یادداشت‌های تصمیم، اولویت‌های استراتژیک و نقشهٔ مسیر مشاورهٔ قابل‌اصلاح.",
  "Independent challenge, synthesis and decision support.": "پرسشگری مستقل، جمع‌بندی و پشتیبانی تصمیم.",
  "Own management, execution and operating decisions.": "مالکیت مدیریت، اجرا و تصمیم‌های عملیاتی.",
  "A defined problem. A useful outcome.": "مسئله‌ای مشخص، خروجی‌ای قابل‌استفاده.",
  "We agree the question, scope, deliverables and working arrangement before starting. My role is independent advisory and direction; day-to-day marketing management stays with your organization.": "پیش از شروع، دربارهٔ پرسش، دامنه، خروجی و شیوهٔ همکاری توافق می‌کنیم. نقش من مشاورهٔ مستقل و جهت‌دهی است؛ مدیریت روزمرهٔ مارکتینگ با سازمان شما می‌ماند.",
  "Independent explorations of a decision, not client commissions or reported research findings. Each note ends with a practical question for leadership.": "کاوش مستقل دربارهٔ یک تصمیم؛ نه سفارش مشتری یا گزارش یافتهٔ پژوهش. هر یادداشت به پرسشی کاربردی برای راهبری می‌رسد.",
  "Independent analysis": "تحلیل مستقل",
  "The Cost of Solving the Wrong Problem": "هزینهٔ حل‌کردن مسئلهٔ اشتباه",
  "Suppose visits to a product page rise while purchases do not. “We need more traffic” is only one possible diagnosis. The audience may be mismatched, the value unclear, or the buying journey difficult. Each explanation calls for a different action.": "فرض کنیم بازدید صفحهٔ محصول بیشتر شده، اما خرید نه. «ترافیک بیشتری لازم داریم» فقط یکی از تشخیص‌های ممکن است. شاید مخاطب نامرتبط است، ارزش محصول روشن نیست یا مسیر خرید دشوار است. هر توضیح، اقدام متفاوتی می‌خواهد.",
  "Before increasing activity, compare the available journey evidence with customer conversations and a review of the buying experience. Treat the explanations as hypotheses, not conclusions.": "پیش از افزایش فعالیت، شواهد موجودِ مسیر مشتری را کنار گفت‌وگو با مشتری و مرور تجربهٔ خرید بگذاریم. این توضیح‌ها فرضیه‌اند، نه نتیجهٔ قطعی.",
  "Decision question: which evidence would change our choice of action?": "پرسش تصمیم: چه شاهدی می‌تواند انتخاب اقدام ما را تغییر دهد؟",
  "Concept study": "مطالعهٔ مفهومی",
  "Brands That Can Be Felt": "برندهایی که می‌توان حس کرد",
  "For a service brand, reassurance can be designed into a greeting, a waiting moment or a handover. A sensory idea becomes strategically useful when it answers a specific human need and can be supported by operations.": "برای یک برند خدماتی، اطمینان می‌تواند در خوشامدگویی، لحظهٔ انتظار یا تحویل خدمت طراحی شود. یک ایدهٔ حسی وقتی کاربرد استراتژیک پیدا می‌کند که به نیازی مشخص پاسخ دهد و عملیات بتواند از آن پشتیبانی کند.",
  "Start with one moment of uncertainty. Define the intended feeling, the cue that could support it and the operational conditions it needs. Then observe how people experience it before extending the idea.": "از یک لحظهٔ ابهام شروع کنیم: احساس مطلوب، نشانه‌ای که می‌تواند از آن پشتیبانی کند و شرایط عملیاتی لازم را مشخص کنیم. پیش از گسترش ایده، تجربهٔ آدم‌ها را مشاهده کنیم.",
  "Decision question: what must the organization do consistently for this brand promise to be felt?": "پرسش تصمیم: سازمان چه کاری را باید پیوسته انجام دهد تا این وعدهٔ برند احساس شود؟",
  "A thought worth testing.": "فکری که ارزش آزمودن دارد.",
  "About & narrative": "دربارهٔ من و روایت",
  "Understanding people, across disciplines.": "شناخت انسان، از مسیرهای متفاوت.",
  "I am Mohammadmahdi Azizmohammadi, a marketing and brand strategy advisor. My work connects human insight, brand meaning, customer experience and creative direction.": "من محمدمهدی عزیزمحمدی‌ام؛ مشاور استراتژی مارکتینگ و برند. کارم در پیوند بینش انسانی، معنای برند، تجربهٔ مشتری و جهت‌دهی خلاقه شکل می‌گیرد.",
  "Engineering studies gave me a systems perspective. Field sales brought me face to face with customers. Marketing, brand and CX expanded that view; screenwriting sharpened my attention to motivation, conflict and the gap between what people say and do.": "تحصیل مهندسی به من نگاه سیستمی داد؛ فروش میدانی مرا روبه‌روی مشتری واقعی گذاشت. مارکتینگ، برند و تجربهٔ مشتری این نگاه را گسترش دادند؛ فیلمنامه‌نویسی توجهم را به انگیزه، تعارض و فاصلهٔ حرف و عمل دقیق‌تر کرد.",
  "Narrative Architecture: a capability for understanding and connecting meaning across decisions and experiences.": "معماری روایت؛ توانایی فهم و پیوند معنا در تصمیم‌ها و تجربه‌ها.",
  "Start with a real decision": "از یک تصمیم واقعی شروع کنیم",
  "Bring one real challenge.": "یک مسئلهٔ واقعی بیاورید.",
  "Tell me what feels unclear, what is at stake and the decision you are approaching. We can discuss where an independent perspective could help and whether there is a useful scope for working together.": "بگویید چه چیزی روشن نیست، چه چیزی اهمیت دارد و در آستانهٔ کدام تصمیم هستید. دربارهٔ جایی که یک نگاه مستقل می‌تواند کمک کند و دامنهٔ مفید همکاری گفت‌وگو می‌کنیم.",
  "Mohammadmahdi Azizmohammadi · Marketing & Brand Strategy Advisor": "محمدمهدی عزیزمحمدی · مشاور استراتژی مارکتینگ و برند"
};
  const ATTR_FA={
    "Enter website":"ورود به سایت",
    "Creative workshop thinking illustration":"تصویر ایده‌پردازی در کارگاه خلاق",
    "Six selected work architectural vignettes":"تصویر اسکیسی شش تجربه منتخب",
    "Nikan Hospitals results illustration":"تصویر نتایج تجربه بیمارستان‌های نیکان",
    "Nikan365 care journey illustration":"تصویر مسیر مراقبت در نیکان ۳۶۵",
    "Hamrah Mechanic architectural sketch":"طرح اسکیسی همراه مکانیک",
    "Khanoumi participatory brand experience":"تصویر تجربه مشارکتی برند خانومی",
    "Baman product growth illustration":"تصویر رشد محصول بامن",
    "Azki Seller problem architecture":"تصویر ساختار مسئله ازکی‌سلر",
    "Trust architecture":"تصویر معماری اعتماد",
    "Seller growth system journey":"تصویر مسیر رشد فروشنده",
    "Five growth engines":"تصویر پنج موتور رشد",
    "Burn the feather":"پر را آتش بزن",
    "Toggle menu":"باز و بسته کردن منو",
    "White feather illustration":"تصویر یک پر سفید",
    "Mohammadmahdi Azizmohammadi portrait":"پرتره محمدمهدی عزیزمحمدی",
    "White feather":"پر سفید",
    "Simorgh and Zal architectural sketch":"طرح اسکیسی سیمرغ و زال"
  };
  // Approved signature copy: one semantic text node per viewport and language.
  const signatureCopy={
  "body1": {
    "en": {
      "desktop": "People choose more than products: independence, care, comfort, identity or a possible future. My approach starts with the human meaning behind a decision.",
      "mobile": "People choose more than products. They may be choosing independence, care or a possible future."
    },
    "fa": {
      "desktop": "آدم‌ها بیش از محصول انتخاب می‌کنند: استقلال، مراقبت، آسایش، هویت یا آینده‌ای ممکن. نگاه من از معنای انسانیِ پشت تصمیم شروع می‌شود.",
      "mobile": "آدم‌ها بیش از محصول انتخاب می‌کنند؛ گاهی استقلال، مراقبت یا آینده‌ای ممکن را."
    }
  },
  "body2": {
    "en": {
      "desktop": "A story-literate lens asks what matters in that person’s life, then connects the insight to brand positioning, value and experience.",
      "mobile": "A story-literate lens connects the human story to brand, value and experience decisions."
    },
    "fa": {
      "desktop": "لنز قصه‌فهم می‌پرسد چه چیزی در زندگی آن انسان معنا دارد و این شناخت را به جایگاه برند، ارزش پیشنهادی و تجربه پیوند می‌دهد.",
      "mobile": "لنز قصه‌فهم، قصهٔ انسان را به تصمیم برند، ارزش پیشنهادی و تجربه پیوند می‌دهد."
    }
  },
  "example": {
    "en": {
      "desktop": "A son prefers an advanced washing machine; his mother wants a simpler one. His wish to care may be meeting her need for independence. This is a hypothesis to explore before recommending a solution.",
      "mobile": "A son prefers an advanced washing machine; his mother wants a simpler one. Behind the choice may be different ideas of care and independence."
    },
    "fa": {
      "desktop": "پسر لباس‌شویی پیشرفته‌تر می‌خواهد؛ مادر مدل ساده‌تر را. شاید میل پسر به مراقبت با نیاز مادر به استقلال روبه‌رو شده است. این فرضیه‌ای برای بررسی است، پیش از توصیهٔ راه‌حل.",
      "mobile": "پسر لباس‌شویی پیشرفته‌تر می‌خواهد؛ مادر مدل ساده‌تر را. شاید پشت انتخاب، دو برداشت از مراقبت و استقلال باشد."
    }
  },
  "connection": {
    "en": {
      "desktop": "This lens informs my work in brand strategy, human insight, customer experience, narrative architecture and creative strategy.",
      "mobile": "This lens connects human insight with brand strategy and experience."
    },
    "fa": {
      "desktop": "این لنز در استراتژی برند، بینش انسانی، تجربهٔ مشتری، معماری روایت و استراتژی خلاق جریان دارد.",
      "mobile": "این لنز، بینش انسانی را به استراتژی برند و تجربه پیوند می‌دهد."
    }
  },
  "heroIntro": {
    "en": {
      "desktop": "I help leaders turn a deeper understanding of people into clearer marketing and brand decisions, distinctive customer experiences and meaningful business value.",
      "mobile": "I help leaders turn human insight into better marketing and brand decisions and more meaningful customer experiences."
    },
    "fa": {
      "desktop": "به مدیران کمک می‌کنم با شناخت عمیق‌تر انسان‌ها، مسئله‌های مارکتینگ و برند را روشن‌تر ببینند و این شناخت را به تصمیم استراتژیک، تجربهٔ متمایز و ارزش تجاری تبدیل کنند.",
      "mobile": "به مدیران کمک می‌کنم شناخت انسان‌ها را به تصمیم بهتر در مارکتینگ و برند و تجربهٔ معنادار مشتری تبدیل کنند."
    }
  },
  "numbers": {
    "en": {
      "desktop": "Data helps us see what happened. Human insight helps us investigate why and decide what to test or change.",
      "mobile": "Data offers signals. Human insight helps us test why and choose what to change."
    },
    "fa": {
      "desktop": "داده‌ها به دیدن آنچه اتفاق افتاده کمک می‌کنند. بینش انسانی کمک می‌کند چرایی آن را بررسی کنیم و دربارهٔ آنچه باید آزمود یا تغییر داد، تصمیم بگیریم.",
      "mobile": "داده نشانه می‌دهد؛ بینش انسانی به آزمودن چرایی و انتخاب اقدام کمک می‌کند."
    }
  },
  "areasIntro": {
    "en": {
      "desktop": "These are areas in which we can define a focused collaboration. The starting point is your decision, not a preselected list of outputs.",
      "mobile": "Start with your question. Define the expertise and outputs around it."
    },
    "fa": {
      "desktop": "این‌ها قلمروهایی برای تعریف همکاری متمرکزند. نقطهٔ شروع، تصمیم و مسئلهٔ شماست؛ خروجی‌ها بر همان اساس انتخاب می‌شوند.",
      "mobile": "از مسئلهٔ شما شروع می‌کنیم؛ دامنهٔ تخصص و خروجی را بر همان اساس انتخاب می‌کنیم."
    }
  },
  "engagementIntro": {
    "en": {
      "desktop": "We agree the question, scope, deliverables and working arrangement before starting. My role is independent advisory and direction; day-to-day marketing management stays with your organization.",
      "mobile": "We agree scope and outputs before starting. My role is advisory and direction; your team owns execution."
    },
    "fa": {
      "desktop": "پیش از شروع، دربارهٔ پرسش، دامنه، خروجی و شیوهٔ همکاری توافق می‌کنیم. نقش من مشاورهٔ مستقل و جهت‌دهی است؛ مدیریت روزمرهٔ مارکتینگ با سازمان شما می‌ماند.",
      "mobile": "دامنه و خروجی پیش از شروع توافق می‌شود. نقش من مشاوره و جهت‌دهی است؛ مسئولیت اجرا با تیم شماست."
    }
  },
  "labIntro": {
    "en": {
      "desktop": "Independent explorations of a decision, not client commissions or reported research findings. Each note ends with a practical question for leadership.",
      "mobile": "Independent conceptual notes, without claims of client commissions or research findings."
    },
    "fa": {
      "desktop": "کاوش مستقل دربارهٔ یک تصمیم؛ نه سفارش مشتری یا گزارش یافتهٔ پژوهش. هر یادداشت به پرسشی کاربردی برای راهبری می‌رسد.",
      "mobile": "یادداشت‌های مستقل و مفهومی؛ بدون ادعای سفارش مشتری یا یافتهٔ پژوهشی."
    }
  },
  "aboutJourney": {
    "en": {
      "desktop": "Engineering studies gave me a systems perspective. Field sales brought me face to face with customers. Marketing, brand and CX expanded that view; screenwriting sharpened my attention to motivation, conflict and the gap between what people say and do.",
      "mobile": "Engineering studies, field sales, marketing, brand and CX shaped my systems perspective. Screenwriting sharpened my attention to motivation and conflict."
    },
    "fa": {
      "desktop": "تحصیل مهندسی به من نگاه سیستمی داد؛ فروش میدانی مرا روبه‌روی مشتری واقعی گذاشت. مارکتینگ، برند و تجربهٔ مشتری این نگاه را گسترش دادند؛ فیلمنامه‌نویسی توجهم را به انگیزه، تعارض و فاصلهٔ حرف و عمل دقیق‌تر کرد.",
      "mobile": "تحصیل مهندسی، فروش میدانی، مارکتینگ، برند و تجربهٔ مشتری به من نگاه سیستمی دادند. فیلمنامه‌نویسی توجهم را به انگیزه و تعارض دقیق‌تر کرد."
    }
  },
  "contactIntro": {
    "en": {
      "desktop": "Tell me what feels unclear, what is at stake and the decision you are approaching. We can discuss where an independent perspective could help and whether there is a useful scope for working together.",
      "mobile": "What decision is ahead, and what feels unclear? Share it with a little business context so we can explore a useful scope."
    },
    "fa": {
      "desktop": "بگویید چه چیزی روشن نیست، چه چیزی اهمیت دارد و در آستانهٔ کدام تصمیم هستید. دربارهٔ جایی که یک نگاه مستقل می‌تواند کمک کند و دامنهٔ مفید همکاری گفت‌وگو می‌کنیم.",
      "mobile": "کدام تصمیم پیش روی شماست و چه چیزی روشن نیست؟ آن را همراه زمینهٔ کوتاه کسب‌وکارتان بفرستید تا دربارهٔ دامنهٔ همکاری گفت‌وگو کنیم."
    }
  }
};
  ATTR_FA["Conceptual sketch of a mother and son beside a washing machine, reflecting two views of a better choice"]="اسکیس مفهومی مادر و پسر کنار ماشین لباس‌شویی؛ دو برداشت از انتخاب بهتر";
  FA["Illustrative scenario"]="مثال فرضی";
  ATTR_FA["Main navigation"]="ناوبری اصلی";
  Object.assign(FA,{"Explore the distinction and a human example": "تفاوت دو نگاه و یک مثال انسانی"});
  // Public Azki case: owner-supplied scope; proposals remain distinct from outcomes.
  Object.assign(FA,{
  "Azki Seller · Strategic Case Study": "ازکی‌سلر · مطالعهٔ موردی استراتژیک",
  "When Trust Becomes a Business Problem": "وقتی اعتماد به مسئلهٔ کسب‌وکار تبدیل می‌شود",
  "A human-centered strategic exploration of trust, distribution and seller enablement in InsurTech.": "کاوشی انسان‌محور در اعتماد، شبکهٔ توزیع و توانمندسازی فروشندگان در صنعت فناوری بیمه.",
  "Professional context": "بستر حرفه‌ای",
  "Organizational role at Azki Seller · 2026": "فعالیت سازمانی در ازکی‌سلر · ۲۰۲۶",
  "Role title": "عنوان نقش",
  "This case draws on my work within the organization. It is not an independent consulting engagement. The public account focuses on my diagnostic and design contribution, without reproducing confidential material or claiming ownership of other teams’ studies.": "این کیس برگرفته از فعالیت من درون سازمان است، نه یک قرارداد مشاورهٔ مستقل. روایت عمومی بر سهم من در تشخیص مسئله و طراحی پیشنهادها تمرکز دارد؛ بدون بازنشر مستندات محرمانه یا نسبت‌دادن مطالعات سایر تیم‌ها به من.",
  "Azki Seller is a digital insurance-sales ecosystem working with independent sellers, insurance agents and sales-network managers.": "ازکی‌سلر یک اکوسیستم دیجیتال فروش بیمه است که با فروشندگان مستقل، نمایندگان بیمه و مدیران شبکهٔ فروش همکاری می‌کند.",
  "In this setting, the seller brings more than transactions: an established customer relationship, a professional identity and a portfolio whose future matters. Technology and financial incentives are only part of the cooperation decision.": "در این بستر، فروشنده فقط تراکنش به همراه نمی‌آورد؛ رابطه با مشتری، هویت حرفه‌ای و پرتفویی دارد که آینده‌اش برای او مهم است. فناوری و مشوق مالی فقط بخشی از تصمیم او برای همکاری‌اند.",
  "Case Context": "زمینهٔ کسب‌وکار",
  "How can a digital platform empower a traditional sales network without being perceived as a threat to the seller’s independence, professional assets and relationship with customers?": "چگونه یک پلتفرم دیجیتال می‌تواند شبکهٔ فروش سنتی را توانمند کند، بدون آنکه تهدیدی برای استقلال، دارایی حرفه‌ای و رابطهٔ فروشنده با مشتری تلقی شود؟",
  "My starting point was to examine hesitation as a question of interests and perceived risk, rather than assuming a lack of awareness or an insufficient incentive.": "نقطهٔ شروع من، بررسی تردید فروشنده از منظر منافع و ریسک‌های ادراک‌شده بود؛ به‌جای این پیش‌فرض که آگاهی کم است یا مشوق بیشتری لازم داریم.",
  "Business Question": "سؤال استراتژیک",
  "The diagnostic approach connected the seller’s perspective with the business model and the credibility of the brand promise. Open each step for its purpose and scope.": "رویکرد تشخیصی، نگاه فروشنده را به مدل کسب‌وکار و اعتبار وعدهٔ برند متصل می‌کرد. هدف و دامنهٔ هر گام را باز کنید.",
  "Reframing the Problem": "بازتعریف مسئله",
  "Look beyond advertising, awareness and incentives. Ask what the seller believes they may gain, lose or become dependent on.": "عبور از تقلیل مسئله به تبلیغات، آگاهی یا مشوق؛ بررسی اینکه فروشنده فکر می‌کند چه چیزی به دست می‌آورد، چه چیزی را از دست می‌دهد و به چه چیزی وابسته می‌شود.",
  "Human & Behavioral Insight": "بینش انسانی و رفتاری",
  "Examine motivations, fears and perceived risks around customer ownership, renewals, professional independence and the future of the seller’s business. These are diagnostic questions, not a claim of representative research findings.": "بررسی انگیزه‌ها، نگرانی‌ها و ریسک‌های ادراک‌شده دربارهٔ مالکیت مشتری، تمدید، استقلال حرفه‌ای و آیندهٔ کسب‌وکار فروشنده. این‌ها محورهای تشخیص‌اند؛ نه ادعای یافته‌های یک پژوهش نمایندهٔ کل جامعه.",
  "Business Model & Channel Analysis": "تحلیل مدل کسب‌وکار و کانال",
  "Explore the potential tension between direct sales and the agent network: where interests could diverge, and which cooperation rules would need to make alignment credible.": "بررسی تعارض بالقوه میان فروش مستقیم و شبکهٔ نمایندگان: منافع کجا ممکن است از هم فاصله بگیرند و کدام قواعد همکاری باید هم‌راستایی را باورپذیر کنند؟",
  "Strategic Red Teaming": "ارزیابی انتقادی از نگاه فروشنده",
  "I developed a 61-question critical framework to challenge brand claims from the perspective of a skeptical seller. It examines possible gaps between the promise, cooperation rules, operational quality and the seller’s experience.": "چارچوبی شامل ۶۱ پرسش انتقادی توسعه دادم تا ادعاهای برند از نگاه یک فروشندهٔ بدبین به چالش کشیده شوند؛ با تمرکز بر فاصلهٔ احتمالی وعده، قواعد همکاری، کیفیت عملیات و تجربهٔ فروشنده.",
  "Brand Repositioning": "بازتعریف جایگاه برند",
  "Develop a conceptual positioning as infrastructure for the seller’s business growth, extending the value proposition beyond an insurance-issuance tool.": "توسعهٔ جایگاه مفهومی ازکی‌سلر به‌عنوان زیرساخت رشد کسب‌وکار فروشنده؛ گسترش ارزش پیشنهادی فراتر از ابزار صدور بیمه.",
  "Growth Innovation": "نوآوری برای رشد",
  "Develop the Growth Kit / Content Kit concept to support sellers’ marketing, content creation and professional presence. This was a strategic proposal, not a launched product.": "توسعهٔ مفهوم Growth Kit / Content Kit برای پشتیبانی از بازاریابی، تولید محتوا و حضور حرفه‌ای فروشندگان. این مفهوم پیشنهاد استراتژیک بود، نه محصولی عرضه‌شده.",
  "Experience & Communication Design": "طراحی تجربه و ارتباطات",
  "Translate the analysis into proposed communication directions, an organizational narrative, an interview framework, experience-evaluation tools and a proposed marketing plan.": "ترجمهٔ تحلیل‌ها به جهت‌گیری‌های پیشنهادی ارتباطات، روایت سازمانی، چارچوب مصاحبه، ابزار ارزیابی تجربه و برنامهٔ پیشنهادی مارکتینگ.",
  "Diagnostic Approach": "رویکرد تشخیصی",
  "These are the strategic principles developed through the work, rather than measured claims about all sellers or an audit verdict on the organization.": "این گزاره‌ها اصول استراتژیک حاصل از مسیر تحلیل‌اند؛ نه ادعای اندازه‌گیری رفتار همهٔ فروشندگان یا حکم ممیزی دربارهٔ سازمان.",
  "Trust is not merely a communication challenge; it is a business design challenge.": "اعتماد فقط با ارتباطات ساخته نمی‌شود؛ طراحی کسب‌وکار باید پشتوانهٔ آن باشد.",
  "A customer’s resistance may be rational, not emotional.": "مقاومت مشتری ممکن است پاسخی منطقی به ریسک باشد؛ نه صرفاً واکنشی احساسی.",
  "Technology should strengthen the human relationship, not threaten it.": "فناوری باید رابطهٔ انسانی را تقویت کند و امنیت آن را به خطر نیندازد.",
  "Sustainable growth requires empowering partners, not merely incentivizing transactions.": "رشد پایدار به توانمندشدن شرکا نیاز دارد؛ مشوق تراکنش به‌تنهایی کافی نیست.",
  "Brand promises must be supported by operational evidence.": "وعدهٔ برند باید در عملکرد و تجربهٔ واقعی، شاهد قابل‌دیدن داشته باشد.",
  "Making a promise credible": "باورپذیرکردن یک وعده",
  "Brand promise": "وعدهٔ برند",
  "Cooperation rules": "قواعد همکاری",
  "Operational evidence": "شواهد عملیاتی",
  "Seller experience": "تجربهٔ فروشنده",
  "A conceptual lens: examine continuity across these layers before asking communication to create confidence.": "یک نگاه مفهومی: پیش از انتظار اعتمادسازی از ارتباطات، پیوستگی این لایه‌ها را بررسی کنیم.",
  "Strategic Insights": "بینش‌های استراتژیک",
  "The following interventions describe proposed directions. Their inclusion does not imply product launch, organizational adoption or verified commercial impact.": "مداخلات زیر، جهت‌گیری‌های پیشنهادی‌اند. حضور آن‌ها در این کیس به معنی عرضهٔ محصول، پذیرش سازمانی یا اثر تجاری اثبات‌شده نیست.",
  "A value proposition for the seller’s business": "ارزش پیشنهادی برای کسب‌وکار فروشنده",
  "I structured the conceptual value proposition in four layers, so the platform could be considered in relation to a seller’s whole business rather than a single transaction.": "معماری مفهومی ارزش پیشنهادی را در چهار لایه تنظیم کردم تا پلتفرم در نسبت با کل کسب‌وکار فروشنده دیده شود، نه فقط یک تراکنش.",
  "Access": "دسترسی",
  "Reach the platform’s opportunities and resources.": "دسترسی به فرصت‌ها و منابع پلتفرم.",
  "Sell": "فروش",
  "Support the seller’s customer conversation and sales process.": "پشتیبانی از گفت‌وگو با مشتری و فرایند فروش.",
  "Operate": "ادارهٔ کسب‌وکار",
  "Support the ongoing work around service and portfolio management.": "پشتیبانی از کارهای مستمر خدمت‌رسانی و مدیریت پرتفوی.",
  "Grow": "رشد",
  "Build marketing capability and a stronger professional presence.": "تقویت توان بازاریابی و حضور حرفه‌ای.",
  "Growth Kit / Content Kit": "Growth Kit / Content Kit",
  "Strategic proposal · not a launched product": "پیشنهاد استراتژیک · محصول عرضه‌شده نیست",
  "The concept shifted the question from “How do we encourage another transaction?” to “How can we help a seller build demand and a professional presence?” The proposed kit would support marketing and content creation, rather than replace the seller’s relationship with customers.": "این مفهوم، سؤال را از «چطور تراکنش بعدی را تشویق کنیم؟» به «چطور به فروشنده در ایجاد تقاضا و ساخت حضور حرفه‌ای کمک کنیم؟» تغییر می‌داد. کیت پیشنهادی از بازاریابی و تولید محتوا پشتیبانی می‌کرد؛ قرار نبود جای رابطهٔ فروشنده با مشتری را بگیرد.",
  "Connect the promise with the experience": "اتصال وعده به تجربه",
  "Use the interview framework and experience-evaluation tools to question assumptions, then connect communication and the proposed marketing plan with rules and operational evidence. More persuasive language should not substitute for resolving an underlying conflict of interests.": "از چارچوب مصاحبه و ابزار ارزیابی تجربه برای پرسش از فرض‌ها استفاده شود؛ سپس ارتباطات و برنامهٔ پیشنهادی مارکتینگ به قواعد و شواهد عملیاتی متصل شوند. بیان متقاعدکننده‌تر، جای حل تعارض زیربنایی منافع را نمی‌گیرد.",
  "Proposed Interventions": "مداخلات پیشنهادی",
  "Public summaries of my analytical and design outputs. Internal files, question wording, organizational data and other teams’ source studies are not reproduced here.": "خلاصهٔ عمومی خروجی‌های تحلیلی و طراحی من. فایل‌های داخلی، متن پرسش‌ها، داده‌های سازمان و مطالعات مبنای سایر تیم‌ها در اینجا بازنشر نمی‌شوند.",
  "Explore selected deliverables": "خروجی‌های منتخب را ببینید",
  "Problem-framing brief": "صورت‌بندی مسئله",
  "A reframing of seller hesitation around professional interests and perceived risks.": "بازتعریف تردید فروشنده بر پایهٔ منافع حرفه‌ای و ریسک‌های ادراک‌شده.",
  "61-question critical framework": "چارچوب ۶۱ پرسش انتقادی",
  "A structured challenge to the consistency of brand claims, cooperation and experience. The full internal question set is not published.": "چارچوبی برای به‌چالش‌کشیدن سازگاری ادعاهای برند، همکاری و تجربه؛ مجموعهٔ کامل پرسش‌های داخلی منتشر نشده است.",
  "Positioning & value architecture": "جایگاه و معماری ارزش",
  "A conceptual growth-infrastructure positioning and the Access → Sell → Operate → Grow layers.": "جایگاه مفهومی زیرساخت رشد و لایه‌های دسترسی، فروش، ادارهٔ کسب‌وکار و رشد.",
  "Growth Kit / Content Kit concept": "طرح مفهومی کیت رشد و محتوا",
  "A strategic enablement proposal; not evidence of delivery or market adoption.": "پیشنهاد استراتژیک توانمندسازی؛ نه مدرک تحویل محصول یا پذیرش بازار.",
  "Experience & communication frameworks": "چارچوب‌های تجربه و ارتباطات",
  "Proposed communication directions, organizational narrative, interview framework, experience-evaluation tools and marketing plan.": "جهت‌گیری‌های پیشنهادی ارتباطات، روایت سازمانی، چارچوب مصاحبه، ابزار ارزیابی تجربه و برنامهٔ مارکتینگ.",
  "Selected Deliverables": "خروجی‌های منتخب",
  "For a CEO, the decision is broader than whether the message is persuasive: does the business make partnership worth trusting? The strategic task is to connect brand, product, operations and partner interests before choosing the communication response.": "برای مدیرعامل، سؤال فراتر از متقاعدکننده‌بودن پیام است: آیا طراحی کسب‌وکار، همکاری را شایستهٔ اعتماد می‌کند؟ کار استراتژیک، اتصال برند، محصول، عملیات و منافع شرکاست؛ پیش از انتخاب پاسخ ارتباطی.",
  "This is the perspective I bring to advisory work: reframe the problem, understand whose interests are at stake, expose tensions across the system and turn that understanding into proposals that teams can evaluate and develop.": "این همان نگاهی است که به کار مشاوره می‌آورم: بازتعریف مسئله، شناخت منافع افراد، آشکارکردن تنش‌های سیستم و تبدیل این شناخت به پیشنهادهایی که تیم‌ها بتوانند ارزیابی و توسعه دهند.",
  "What would your partners need to see in the way your business works to believe its promise?": "شرکای شما در شیوهٔ کار کسب‌وکارتان چه چیزی باید ببینند تا وعدهٔ آن را باور کنند؟",
  "Discuss a similar strategic question": "دربارهٔ مسئله‌ای مشابه گفت‌وگو کنیم",
  "Advisory Perspective": "نگاه مشاوره‌ای",
  "Scope of this public case: organizational experience and strategic proposals. No increase in sales, activation or other business outcomes is claimed. Implementation and impact would require separate evidence.": "دامنهٔ این کیس عمومی: تجربهٔ سازمانی و پیشنهادهای استراتژیک. افزایش فروش، فعال‌سازی یا نتیجهٔ تجاری دیگری ادعا نشده است. اجرا و اثرگذاری به شواهد جداگانه نیاز دارند.",
  "Back to selected work": "بازگشت به تجربه‌ها",
  "Trust, distribution and seller enablement in InsurTech.": "اعتماد، شبکهٔ توزیع و توانمندسازی فروشندگان در فناوری بیمه."
});
  Object.assign(FA,{
  "AZIZ / THE OBSERVER": "عزیز / مشاهده‌گر",
  "The lens": "شیوهٔ نگاه",
  "Case files": "پرونده‌ها",
  "Field notes": "یادداشت‌ها",
  "Work together": "همکاری",
  "Conversation": "گفت‌وگو",
  "Portfolio ↗": "پورتفولیو ↗",
  "Menu": "منو",
  "Mohammadmahdi Azizmohammadi": "محمدمهدی عزیزمحمدی",
  "The Observer · Human Insight & Creative Strategy": "مشاهده‌گر؛ بینش انسانی و استراتژی خلاق",
  "I look where others don’t.": "از جایی شروع می‌کنم که کمتر دیده‌ایم.",
  "I investigate human behavior and business realities—looking for overlooked friction, questioning familiar explanations and turning insight into strategic and creative possibilities.": "در رفتار آدم‌ها و جریان کسب‌وکار دنبال نشانه می‌گردم؛ از یک تردید کوچک تا تناقضی که عادی شده. این نشانه‌ها را کنار هم می‌گذارم تا سؤال روشن‌تر و امکان تازه‌ای پیدا شود.",
  "Let’s look closer.": "بیایید دقیق‌تر نگاه کنیم",
  "Follow a clue": "از یک نشانه شروع کنیم",
  "Before an answer, notice what has not yet been questioned.": "پیش از پاسخ، به چیزی نگاه کنیم که هنوز سؤال نشده.",
  "Observer": "مشاهده‌گر",
  "Behavior & reality": "رفتار و واقعیت",
  "Fault Finder": "کاشف نقاط شکست",
  "Friction & contradictions": "اصطکاک و تناقض",
  "Insight Hunter": "جویندهٔ بینش",
  "Motivation & meaning": "انگیزه و معنا",
  "Opportunity Creator": "خالق فرصت",
  "Ideas & possibilities": "ایده و امکان",
  "I have always been drawn to what sits behind a choice. What people leave unsaid, yet reveal through what they do. Sometimes the work becomes a question. Sometimes an insight, a strategy, an experience or an idea. I begin by observing. I work toward a new possibility.": "همیشه پشت ماجرا برایم جالب‌تر بوده است؛ پشت خرید، انتخاب، شکست یا موفقیت. چیزهایی که آدم‌ها نمی‌گویند، اما در تصمیم‌هایشان دیده می‌شود. حاصل این جست‌وجو گاهی یک سؤال است، گاهی بینش، استراتژی، تجربه یا ایده. از دیدن شروع می‌کنم؛ برای رسیدن به امکانی تازه.",
  "Choose a territory. Each question opens a different way of looking at the same business.": "یک قلمرو را انتخاب کنید؛ هر پرسش، دریچه‌ای دیگر به همان کسب‌وکار است.",
  "Conceptual investigation map — not live data, a score or a monitoring system.": "نقشهٔ مفهومیِ جست‌وجوست؛ نه دادهٔ زنده، امتیاز یا سامانهٔ پایش.",
  "01": "01",
  "Awareness": "دیده‌شدن",
  "02": "02",
  "Consideration": "وارد انتخاب شدن",
  "03": "03",
  "Decision": "تصمیم",
  "04": "04",
  "Purchase": "خرید",
  "05": "05",
  "Product": "محصول",
  "06": "06",
  "Customer Experience": "تجربهٔ مشتری",
  "07": "07",
  "Service": "خدمت",
  "08": "08",
  "Retention": "بازگشت",
  "09": "09",
  "Advocacy": "توصیه",
  "10": "10",
  "Brand": "برند",
  "11": "11",
  "Sales": "فروش",
  "12": "12",
  "Organizational Behavior": "رفتار سازمانی",
  "Why are we visible, but not worth noticing?": "چرا دیده می‌شویم، اما توجهی شکل نمی‌گیرد؟",
  "What keeps us outside the customer’s shortlist?": "چه چیزی ما را از دایرهٔ انتخاب مشتری بیرون می‌گذارد؟",
  "Which uncertainty makes a decision difficult?": "کدام ابهام، تصمیم را سخت می‌کند؟",
  "Where does the buying process undo the desire to buy?": "کجای مسیر خرید، اشتیاق مشتری را از بین می‌بریم؟",
  "Which real-life need is the product failing to notice?": "محصول کدام نیاز زندگی واقعی را ندیده است؟",
  "Where does the promise meet an unexpected reality?": "وعدهٔ ما کجا به واقعیتی متفاوت می‌رسد؟",
  "Which small moment leaves someone feeling unheard?": "کدام لحظهٔ کوچک باعث می‌شود کسی احساس کند شنیده نشده؟",
  "Why might a satisfied customer still not return?": "چرا مشتری راضی است، اما بازنمی‌گردد؟",
  "What would make this experience worth sharing?": "چه چیزی این تجربه را ارزشمندِ تعریف‌کردن می‌کند؟",
  "What does this choice mean in someone’s life?": "این انتخاب در زندگی یک آدم چه معنایی دارد؟",
  "What risk does the seller or buyer believe they are taking?": "فروشنده یا خریدار فکر می‌کند چه چیزی را به خطر می‌اندازد؟",
  "Which conflicting incentives become the customer’s problem?": "تعارض کدام منافع در سازمان، به مسئلهٔ مشتری تبدیل می‌شود؟",
  "With JavaScript off, the territory buttons are inactive. The complete question index follows.": "بدون جاوااسکریپت دکمه‌های نقشه فعال نیستند؛ فهرست کامل پرسش‌ها در ادامه آمده است.",
  "What sits behind the behavior?": "پشت این رفتار، چه می‌گذرد؟",
  "The Clue-to-Possibility Loop": "چرخهٔ «از سرنخ تا امکان»",
  "A working method, not a scientific certification. A new observation can change the question; a test can take us back to the beginning.": "این نامِ روش کار من است، نه ادعای یک مدل علمی تأییدشده. مشاهدهٔ تازه می‌تواند سؤال را عوض کند؛ آزمون هم ممکن است ما را به نقطهٔ شروع برگرداند.",
  "OBSERVE": "مشاهده",
  "Look at behavior, evidence, environment and experience.": "رفتار، شواهد، محیط و تجربه را ببینیم.",
  "INVESTIGATE": "جست‌وجو",
  "Question the gaps, tensions and familiar explanations.": "شکاف‌ها و تناقض‌ها را دنبال کنیم؛ توضیح‌های آشنا را هم به پرسش بگیریم.",
  "DISCOVER": "کشف",
  "Find a human insight, pattern or overlooked opportunity.": "از میان نشانه‌ها به بینش، الگو یا فرصتی نادیده برسیم.",
  "CREATE": "خلق",
  "Develop a strategic, creative or experiential response.": "برای آن شناخت، پاسخی در استراتژی، ایده یا تجربه بسازیم.",
  "VALIDATE": "آزمون",
  "Test the assumptions, review evidence and revise.": "فرض‌ها را بیازماییم، شواهد را مرور کنیم و مسیر را اصلاح کنیم.",
  "↶ Observe again. Change the question when the evidence asks you to.": "↶ دوباره نگاه کنیم؛ اگر شواهد گفتند، سؤال را هم عوض کنیم.",
  "From clues to possibilities.": "از نشانه، تا امکانی تازه.",
  "Six case files. Real contributions, conceptual lenses and proposals are identified within each account.": "شش پرونده؛ سهم واقعی، زاویهٔ نگاه و پیشنهادها در هر روایت از هم مشخص‌اند.",
  "CASE FILE 01": "پروندهٔ 01",
  "Nikan Hospitals": "بیمارستان‌های نیکان",
  "What if a hospital felt more like home?": "اگر بیمارستان کمی شبیه خانه باشد چه؟",
  "CASE FILE 02": "پروندهٔ 02",
  "Azki Seller": "ازکی‌سلر",
  "What if resistance is rational?": "اگر این مقاومت منطقی باشد چه؟",
  "CASE FILE 03": "پروندهٔ 03",
  "Hamrah Mechanic": "همراه مکانیک",
  "What if familiarity comes before trust?": "شاید اعتماد از آشنایی شروع شود.",
  "CASE FILE 04": "پروندهٔ 04",
  "Khanoumi": "خانومی",
  "Curiosity is a doorway.": "کنجکاوی، راهی برای واردشدن.",
  "CASE FILE 05": "پروندهٔ 05",
  "Nikan365": "نیکان ۳۶۵",
  "A relationship beyond the visit.": "رابطه‌ای که با مراجعه تمام نمی‌شود.",
  "CASE FILE 06": "پروندهٔ 06",
  "Baman": "بامن",
  "The emotional side of everyday value.": "ارزش روزمره، معنای شخصی.",
  "Inside the case file": "درون پرونده",
  "Back to case files": "بازگشت به پرونده‌ها",
  "The Situation": "موقعیت",
  "Rebranding across identity, hospital spaces, nine websites and patient experience.": "بازآفرینی برند در هویت، محیط بیمارستان، ۹ وب‌سایت و تجربهٔ بیمار.",
  "The Clue": "سرنخ یا فرضیه",
  "The lens: reassurance may be shaped by everyday service and sensory details, not only communication.": "زاویهٔ نگاه: آرامش می‌تواند در جزئیات حسی و خدمت شکل بگیرد؛ نه فقط در پیام برند.",
  "The Hidden Question": "سؤال پنهان",
  "Beyond treatment, what else does a person arriving at a hospital need?": "آدمی که وارد بیمارستان می‌شود، جز درمان به چه چیز دیگری نیاز دارد؟",
  "The Insight": "بینش",
  "A familiar cue can connect the promise of a human hospital with the experience of arriving.": "یک نشانهٔ آشنا می‌تواند وعدهٔ بیمارستان انسانی را به تجربهٔ ورود پیوند بزند.",
  "The Response": "پاسخ",
  "Connected brand direction with bread aroma, spiritual support, children’s experiences, older-patient guidance and digital touchpoints.": "جهت برند به بوی نان، حمایت معنوی، تجربهٔ کودکان، همراهی سالمندان و نقاط تماس دیجیتال متصل شد.",
  "The Value": "ارزش",
  "The work aimed for a more reassuring, accessible experience. No measured clinical or commercial uplift is claimed.": "هدف، تجربه‌ای آرام‌تر و دسترس‌پذیرتر بود؛ نتیجهٔ بالینی یا رشد تجاری اندازه‌گیری‌شده‌ای ادعا نمی‌شود.",
  "Contributions, detail & supporting material": "سهم من، جزئیات و شواهد",
  "Organizational experience in 2026 as Supervisor Communication Manager.": "تجربهٔ سازمانی سال ۲۰۲۶ در نقش Supervisor Communication Manager.",
  "Diagnostic hypothesis: hesitation may reflect perceived risks to customer relationships, renewals and independence.": "فرضیهٔ تشخیصی: تردید ممکن است به ریسک ادراک‌شده دربارهٔ مشتری، تمدید و استقلال مربوط باشد.",
  "Could seller hesitation be about the future of their own business?": "اگر تردید فروشنده دربارهٔ آیندهٔ کسب‌وکار خودش باشد چه؟",
  "Trust is also a question of cooperation rules, interests and operational evidence.": "اعتماد به قواعد همکاری، منافع و شواهد عملیاتی هم وابسته است.",
  "Developed a 61-question challenge framework, conceptual value architecture and Growth Kit / Content Kit proposal.": "چارچوب ۶۱ پرسش انتقادی، معماری مفهومی ارزش و پیشنهاد Growth Kit / Content Kit توسعه یافت.",
  "These proposals aim to enable sellers. Growth Kit is not presented as a launched product; implementation and business impact require separate evidence.": "هدف پیشنهادها توانمندسازی فروشنده است. Growth Kit محصول عرضه‌شده معرفی نمی‌شود؛ اجرا و اثر تجاری به مدرک جداگانه نیاز دارند.",
  "Creative and content work around the culture of buying a car.": "کار خلاق و محتوایی در بستر فرهنگ خرید خودرو.",
  "Creative lens, not a measured research finding: explaining inspection alone may not answer every anxiety.": "زاویهٔ خلاقه، نه یافتهٔ پژوهشی اندازه‌گیری‌شده: توضیح کارشناسی به‌تنهایی شاید پاسخ همهٔ نگرانی‌ها نباشد.",
  "Can cultural familiarity help someone approach an unfamiliar service?": "آیا آشنایی فرهنگی می‌تواند نزدیک‌شدن به یک خدمت تازه را آسان‌تر کند؟",
  "Familiarity can give a person a way into understanding a service.": "آشنایی می‌تواند راهی برای نزدیک‌شدن به فهم خدمت باز کند.",
  "Developed cultural storytelling and campaign concepts, including the Paykan birthday narrative.": "روایت فرهنگی و ایده‌های کمپین، از جمله قصهٔ تولد پیکان، توسعه یافت.",
  "The intended value was a more familiar relationship; quantified audience or sales uplift is not established here.": "ارزش مورد انتظار، رابطه‌ای آشناتر بود؛ رشد عددی مخاطب یا فروش در این کیس اثبات نشده است.",
  "A creative concept for a store-opening encounter.": "ایدهٔ خلاق برای مواجهه با افتتاح فروشگاه.",
  "Concept hypothesis: personal discovery can give an audience a role beyond watching.": "فرضیهٔ ایده: کشف شخصی می‌تواند به مخاطب نقشی فراتر از تماشا بدهد.",
  "What could invite a passerby into an experience they had not planned to enter?": "چه چیزی رهگذری را که قصد ورود ندارد، به تجربه دعوت می‌کند؟",
  "Participation can begin with a small invitation, rather than a louder message.": "مشارکت گاهی از یک دعوت کوچک شروع می‌شود، نه پیامی بلندتر.",
  "Designed a beauty-fortune character, a QR-led discovery path and activation direction.": "شخصیت فال زیبایی، مسیر کشف با QR و جهت فعال‌سازی طراحی شد.",
  "Creative concept and participation direction; measured footfall, conversion and sales are not claimed.": "ایده و جهت مشارکت؛ افزایش اندازه‌گیری‌شدهٔ مراجعه، تبدیل یا فروش ادعا نمی‌شود.",
  "A related initiative within Nikan’s experience ecosystem.": "ابتکاری مرتبط در اکوسیستم تجربهٔ نیکان.",
  "Framing lens: digitizing a visit is different from designing continuity of relationship.": "زاویهٔ صورت‌بندی: دیجیتال‌کردن مراجعه با طراحی تداوم رابطه یکی نیست.",
  "What becomes possible if the relationship continues before and after a visit?": "اگر رابطه پیش و پس از مراجعه هم ادامه داشته باشد، چه امکانی شکل می‌گیرد؟",
  "Digital touchpoints can be considered as part of the wider patient relationship.": "نقاط تماس دیجیتال را می‌توان بخشی از رابطهٔ گسترده‌تر با بیمار دید.",
  "Helped frame the brand and experience implications of an ongoing relationship.": "در صورت‌بندی پیامدهای برند و تجربه برای رابطهٔ مستمر مشارکت داشتم.",
  "Continuity was the intended value. User-volume, growth and broader implementation ownership are not asserted.": "تداوم رابطه ارزش مورد انتظار بود؛ تعداد کاربر، رشد یا مالکیت گسترده‌تر اجرا ادعا نشده است.",
  "Creative campaign work for a shopping and discount platform.": "کار خلاق کمپین برای پلتفرم خرید و تخفیف.",
  "Creative hypothesis: memory and absence can give an everyday occasion personal meaning.": "فرضیهٔ خلاقه: خاطره و جای خالی یک نفر می‌تواند به اتفاق روزمره معنای شخصی بدهد.",
  "How might an everyday shopping product connect with human memory?": "یک محصول روزمرهٔ خرید چطور می‌تواند به خاطرهٔ آدم‌ها وصل شود؟",
  "An emotional invitation can make the product relevant to a person’s own story.": "دعوتی عاطفی می‌تواند محصول را به قصهٔ خود آدم مرتبط کند.",
  "Developed “Wish you were here with Baman”: emotional concept, verbal identity and participation direction.": "«کاش اینجا با بامن بودی» در قالب مفهوم عاطفی، هویت کلامی و جهت مشارکت توسعه یافت.",
  "A focused creative account; user acquisition and commercial uplift have not been established here.": "روایتی از کار خلاق؛ جذب کاربر و رشد تجاری در اینجا اثبات نشده‌اند.",
  "What the clues led to.": "نشانه‌ها ما را به کجا رساندند؟",
  "Illustrative scenario, not a client research finding.": "مثالی فرضی است؛ نه یافتهٔ پژوهش یک مشتری.",
  "He wants to buy her a more advanced washing machine. She prefers the simpler one.": "پسر می‌خواهد ماشین لباس‌شویی پیشرفته‌تری برای مادرش بخرد. مادر همان مدل ساده‌تر را ترجیح می‌دهد.",
  "He may be trying to care for her. She may be protecting her independence. Before choosing a product, it is worth understanding what each person is choosing for.": "شاید پسر دارد مراقبتش را نشان می‌دهد؛ شاید مادر می‌خواهد کارهایش را همچنان خودش انجام دهد. پیش از انتخاب محصول، ارزش دارد بفهمیم هرکدام در پی چه هستند.",
  "The product is the same. The meaning may not be.": "محصول یکی است؛ معنایش شاید نه.",
  "Storytelling Brand": "برند قصه‌گو",
  "Creates a story to sell a product.": "قصه‌ای می‌سازد تا محصول را بفروشد.",
  "Story-Literate Brand": "برند قصه‌فهم",
  "Understands the human story behind a choice.": "قصهٔ انسانیِ پشت انتخاب را می‌فهمد.",
  "That distinction changes the question for positioning, product and customer experience: which human need should the response support? Story-literate thinking is a lens within the work, not an additional service.": "آن‌وقت سؤالِ جایگاه برند، محصول و تجربهٔ مشتری هم عوض می‌شود: پاسخ ما باید از کدام نیاز انسانی پشتیبانی کند؟ قصه‌فهمی لنزی در همین شیوهٔ کار است؛ نه خدمتی جداگانه.",
  "One choice. Two human stories.": "یک انتخاب؛ دو قصهٔ انسانی.",
  "Field Notes": "دفتر مشاهده‌ها",
  "Independent notes and conceptual studies. A question worth testing, not a client commission or a claimed research result.": "یادداشت و مطالعهٔ مستقل؛ پرسشی که ارزش آزمودن دارد، نه ادعای سفارش مشتری یا نتیجهٔ پژوهش.",
  "More activity, or a different question?": "کار بیشتر، یا سؤال بهتر؟",
  "Imagine traffic rising while purchases do not. Before buying more attention, examine the competing explanations: audience fit, unclear value or friction in the buying journey. Each hypothesis asks for different evidence.": "فرض کنیم بازدید بیشتر شده، اما خرید نه. پیش از بیشترکردن تبلیغات، توضیح‌های رقیب را ببینیم: مخاطب نامرتبط، ارزش نامشخص یا اصطکاک خرید. هر فرضیه، شاهد متفاوتی می‌خواهد.",
  "Which piece of evidence would change the next action?": "کدام شاهد می‌تواند اقدام بعدی را عوض کند؟",
  "A promise that can be felt.": "وعده‌ای که می‌شود حسش کرد.",
  "In a service business, reassurance might begin with a greeting, a wait or a handover. Choose one uncertain moment, name the intended feeling and identify the operational conditions that would support it. Then observe before extending the idea.": "در یک کسب‌وکار خدماتی، اطمینان شاید از خوشامدگویی، انتظار یا تحویل خدمت شروع شود. یک لحظهٔ مبهم را انتخاب کنیم؛ احساس مطلوب و شرایط عملیاتی لازم را مشخص کنیم. بعد، پیش از گسترش ایده، تجربهٔ آدم‌ها را ببینیم.",
  "What must happen consistently for this promise to be experienced?": "چه کاری باید پیوسته انجام شود تا این وعده احساس شود؟",
  "Notes from looking closer.": "یادداشت‌هایی از دقیق‌تر دیدن.",
  "Solving problems. Creating possibilities.": "حل مسئله. خلق امکان.",
  "You do not need a crisis or a finished brief. We can start with an unresolved question, an unexplored territory or a possibility worth examining.": "لازم نیست بحران یا بریف آماده‌ای داشته باشید. یک سؤال حل‌نشده، قلمرویی که هنوز درست ندیده‌ایم یا امکانی که ارزش بررسی دارد هم نقطهٔ شروع است.",
  "Business Investigation": "جست‌وجو در کسب‌وکار",
  "Enter a defined question or territory; observe, review evidence and explore behavior and friction.": "وارد یک سؤال یا قلمرو مشخص می‌شویم؛ مشاهده، مرور شواهد و بررسی رفتار و اصطکاک.",
  "Scope, outputs & responsibilities": "دامنه، خروجی و مسئولیت‌ها",
  "A map of friction, hypotheses, insights and suggested priorities.": "نقشهٔ نقاط شکست، فرضیه‌ها، بینش‌ها و اولویت‌های پیشنهادی.",
  "My role is observation, synthesis, direction and responsibility for agreed outputs. Your team provides relevant evidence, access and decision ownership, and owns operational delivery. Scope, access, working rhythm and deliverables are agreed before starting.": "مسئولیت من مشاهده، جمع‌بندی، جهت‌دهی و پاسخ‌گویی دربارهٔ خروجی توافق‌شده است. تیم شما شواهد و دسترسی لازم را فراهم می‌کند، مالک تصمیم می‌ماند و اجرا را پیش می‌برد. دامنه، دسترسی، ریتم کار و خروجی‌ها پیش از شروع توافق می‌شوند.",
  "Insight to Opportunity": "از بینش تا فرصت",
  "Develop an insight into strategic direction, a concept, a value proposition or experience principles.": "یک بینش را به جهت استراتژیک، ایده، ارزش پیشنهادی یا اصول تجربه تبدیل می‌کنیم.",
  "Concepts, direction and a proposed path for action and testing.": "مفاهیم، جهت حرکت و مسیر پیشنهادی اقدام و آزمون.",
  "A Mind Beside Yours": "یک ذهن، کنار ذهن شما",
  "An independent perspective alongside the CEO or leadership team, through a defined advisory or specialist organizational role.": "نگاهی مستقل کنار مدیرعامل یا تیم راهبری؛ در قالب همکاری مستقل یا نقشی تخصصی درون سازمان.",
  "Decision briefs, developed ideas and an evolving opportunity agenda.": "یادداشت‌های تصمیم، ایده‌های توسعه‌یافته و دستور کارِ در حال تکاملِ فرصت‌ها.",
  "Independent thought. Direct access to decision-makers. Cross-functional collaboration. Clear outputs, without a requirement to manage personnel day to day.": "استقلال فکری، ارتباط مستقیم با تصمیم‌گیرندگان، همکاری بین‌واحدی و خروجی روشن؛ بدون الزام به مدیریت روزمرهٔ پرسنل.",
  "Where we can begin.": "از کجا می‌توانیم شروع کنیم؟",
  "Engineering taught me to see connections. Field sales put me face to face with decisions that do not fit neatly into a model. Marketing and brand gave that understanding a business context; customer experience brought the relationship into view. Screenwriting keeps me curious about motivation, conflict and what people leave unsaid.": "مهندسی به من یاد داد رابطهٔ اجزا را ببینم. فروش میدانی مرا روبه‌روی تصمیم‌هایی گذاشت که همیشه در مدل‌ها جا نمی‌شوند. مارکتینگ و برند، شناخت آدم‌ها را به انتخاب تجاری وصل کردند؛ تجربهٔ مشتری، رابطه را پیش چشمم گذاشت. فیلمنامه‌نویسی هم کنجکاوی‌ام را نسبت به انگیزه، تعارض و ناگفته‌ها زنده نگه می‌دارد.",
  "These are different paths into one way of looking: investigate before concluding, then use creativity to make something else possible. Marketing, brand, product, sales and communication are places where that way of looking can work.": "این‌ها مسیرهای متفاوتِ رسیدن به یک شیوهٔ نگاه‌اند: پیش از نتیجه‌گیری، جست‌وجو کردن؛ بعد، به کمک خلاقیت، امکان دیگری ساختن. مارکتینگ، برند، محصول، فروش و ارتباطات قلمروهای کاربرد این نگاه‌اند.",
  "Marketing & Brand Strategy Advisor · Creative Direction · Customer Experience · Narrative Architecture": "مشاورهٔ استراتژی مارکتینگ و برند · جهت‌دهی خلاقه · تجربهٔ مشتری · معماری روایت",
  "Why the Simorgh feather?": "پر سیمرغ اینجا چه می‌کند؟",
  "In the Shahnameh, the Simorgh gives Zal a feather to burn when he needs her. Here, it is an invitation to another perspective when the familiar routes are no longer enough—not a promise of a magical answer. Direct entry is always available.": "در شاهنامه، سیمرغ پری به زال می‌دهد تا وقت نیاز آتشش بزند. اینجا پر، دعوت به حضور نگاهی دیگر است؛ وقتی راه‌های آشنا کافی نیستند. وعدهٔ پاسخ جادویی نیست؛ فرصتی برای دوباره دیدن است. ورود مستقیم هم همیشه در دسترس می‌ماند.",
  "About the observer.": "این نگاه از کجا آمده است؟",
  "Let’s look at your business together. Send a little context and the question or possibility on your mind. The first conversation is to understand the situation and decide whether there is a useful scope for working together.": "بیایید به کسب‌وکارتان دوباره نگاه کنیم. کمی از زمینه و سؤال یا امکانی که در ذهن دارید بنویسید. گفت‌وگوی اول برای شناخت موقعیت و روشن‌کردن تناسب و دامنهٔ احتمالی همکاری است.",
  "Explore the Portfolio ↗": "پورتفولیو را ببینید ↗",
  "See Clearly. Decide Better.": "واضح‌تر ببینید. بهتر تصمیم بگیرید.",
  "What haven’t we seen yet?": "چه چیزی را هنوز ندیده‌ایم؟",
  "Mohammadmahdi Azizmohammadi · The Observer": "محمدمهدی عزیزمحمدی · مشاهده‌گر"
});
  ATTR_FA["Illustration based on Mohammadmahdi Azizmohammadi’s portrait, observing and taking notes"]="تصویرسازی بر اساس پرترهٔ محمدمهدی عزیزمحمدی؛ در حال مشاهده و یادداشت‌برداری";
  ATTR_FA["Business observation territories"]="قلمروهای مشاهدهٔ کسب‌وکار";
  Object.assign(FA,{"Let’s look closer. ↗":"بیایید دقیق‌تر نگاه کنیم ↗","Follow a clue ↓":"از یک نشانه شروع کنیم ↓","Back to case files ↑":"بازگشت به پرونده‌ها ↑"});
  const textNodes=[];
  const originalText=new WeakMap();
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode(node){
    if(!node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
    const p=node.parentElement;
    if(!p || ["SCRIPT","STYLE"].includes(p.tagName)) return NodeFilter.FILTER_REJECT;
    return NodeFilter.FILTER_ACCEPT;
  }});
  let n;
  while(n=walker.nextNode()){textNodes.push(n);originalText.set(n,n.nodeValue);}
  const attrEls=[...document.querySelectorAll("[aria-label],[alt]")];
  attrEls.forEach(el=>{
    if(el.hasAttribute("aria-label")) el.dataset.origAria=el.getAttribute("aria-label");
    if(el.hasAttribute("alt")) el.dataset.origAlt=el.getAttribute("alt");
  });
  const meta=document.querySelector('meta[name="description"]');
  const originalMeta=meta?.getAttribute("content")||"";
  const originalTitle=document.title;
  function preserveSpace(orig,repl){
    const m1=orig.match(/^\s*/)?.[0]||"";
    const m2=orig.match(/\s*$/)?.[0]||"";
    return m1+repl+m2;
  }
  function setLanguage(lang,store=true){
    const faMode=lang==="fa";
    document.documentElement.lang=faMode?"fa":"en";
    document.documentElement.dir=faMode?"rtl":"ltr";
    textNodes.forEach(node=>{
      const orig=originalText.get(node);
      const key=orig.trim();
      const signatureVariant=signatureCopy[node.parentElement?.dataset.signatureCopy];
      const repl=signatureVariant?signatureVariant[faMode?"fa":"en"][mobileLayout.matches?"mobile":"desktop"]:(faMode?(FA[key]??key):key);
      node.nodeValue=preserveSpace(orig,repl);
    });
    attrEls.forEach(el=>{
      if(el.dataset.origAria!==undefined) el.setAttribute("aria-label",faMode?(ATTR_FA[el.dataset.origAria]||el.dataset.origAria):el.dataset.origAria);
      if(el.dataset.origAlt!==undefined) el.setAttribute("alt",faMode?(ATTR_FA[el.dataset.origAlt]||el.dataset.origAlt):el.dataset.origAlt);
    });
    document.querySelectorAll("[data-lang-toggle]").forEach(btn=>{
      btn.textContent=faMode?"EN":"فارسی";
      btn.setAttribute("aria-label",faMode?"Switch to English":"تغییر زبان به فارسی");
    });
    document.title=faMode?"محمدمهدی عزیزمحمدی — مشاهده‌گر":originalTitle;
    if(meta) meta.setAttribute("content",faMode?"مشاهده‌گری، بینش انسانی و استراتژی خلاق؛ جست‌وجو در کسب‌وکار و خلق امکان‌های تازه.":originalMeta);
    document.querySelectorAll('meta[property="og:title"],meta[name="twitter:title"]').forEach(el=>el.content=document.title);
    document.querySelectorAll('meta[property="og:description"],meta[name="twitter:description"]').forEach(el=>el.content=meta?.content||originalMeta);
    if(store) try{localStorage.setItem("mm-lang",lang)}catch(e){}
  }
  document.querySelectorAll("[data-lang-toggle]").forEach(btn=>btn.addEventListener("click",()=>setLanguage(document.documentElement.lang==="fa"?"en":"fa")));
  mobileLayout.addEventListener("change",()=>setLanguage(document.documentElement.lang,false));
  let saved="fa";
  try{saved=localStorage.getItem("mm-lang")||"fa"}catch(e){}
  setLanguage(saved,false);
})();

// A conceptual question explorer; never a source of scores or live business data.
(()=>{const buttons=[...document.querySelectorAll('[data-radar]')];function choose(button){buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));document.querySelectorAll('[id^="radar-panel-"]').forEach(p=>p.hidden=p.id!=='radar-panel-'+button.dataset.radar)}buttons.forEach((b,i)=>{b.addEventListener('click',()=>choose(b));b.addEventListener('keydown',e=>{let next;if(e.key==='ArrowDown'||e.key==='ArrowRight')next=(i+1)%buttons.length;if(e.key==='ArrowUp'||e.key==='ArrowLeft')next=(i+buttons.length-1)%buttons.length;if(e.key==='Home')next=0;if(e.key==='End')next=buttons.length-1;if(next!==undefined){e.preventDefault();buttons[next].focus();choose(buttons[next])}})})})();
