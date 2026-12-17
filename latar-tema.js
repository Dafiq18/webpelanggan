/* Tema latar bergambar (ilustrasi SVG, diam). Dipakai oleh index.html dan latar.html */
(function(){
  function R(seed){ var s=seed%2147483647; if(s<=0) s+=2147483646; return function(){ s=s*16807%2147483647; return (s-1)/2147483646; }; }
  function F(n){ return Math.round(n*10)/10; }
  function wrap(defs,inner){ return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 720" preserveAspectRatio="xMidYMid slice"><defs>'+defs+'</defs>'+inner+'</svg>'; }
  function grad(id,stops,x2,y2){ return '<linearGradient id="'+id+'" x1="0" y1="0" x2="'+(x2||0)+'" y2="'+(y2==null?1:y2)+'">'+stops.map(function(s){ return '<stop offset="'+s[0]+'" stop-color="'+s[1]+'"/>'; }).join("")+'</linearGradient>'; }
  function blur(id,n){ return '<filter id="'+id+'" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="'+n+'"/></filter>'; }
  function bg(id){ return '<rect width="360" height="720" fill="url(#'+id+')"/>'; }
  function stars(seed,n,y1,y2,op){ var r=R(seed),o=""; for(var i=0;i<n;i++){ o+='<circle cx="'+F(r()*360)+'" cy="'+F(y1+r()*(y2-y1))+'" r="'+F(.4+r()*1.1)+'" fill="#fff" opacity="'+F((op||1)*(.35+r()*.65))+'"/>'; } return o; }
  function flower(x,y,s,c,c2,rot){
    var o='<g transform="translate('+x+' '+y+') rotate('+rot+') scale('+s+')">';
    for(var i=0;i<6;i++) o+='<ellipse cx="0" cy="-13" rx="7" ry="13" fill="'+c+'" transform="rotate('+(i*60)+')"/>';
    return o+'<circle r="5" fill="'+c2+'"/></g>';
  }
  function wave(y,amp,fill,op){
    var d='M0 '+y+' Q45 '+(y-amp)+' 90 '+y+' T180 '+y+' T270 '+y+' T360 '+y+' V720 H0Z';
    return '<path d="'+d+'" fill="'+fill+'" opacity="'+op+'"/>';
  }

  var T={};
  T.bunga={nama:"Taman bunga",svg:function(){
    var r=R(11),o="",cols=[["#f472b6","#fde68a"],["#fb7185","#fef08a"],["#c084fc","#fde68a"],["#fda4af","#fcd34d"],["#f9a8d4","#fde047"]];
    for(var i=0;i<7;i++){ o+='<ellipse cx="'+F(r()*360)+'" cy="'+F(r()*720)+'" rx="'+F(14+r()*18)+'" ry="'+F(6+r()*8)+'" fill="#166534" opacity=".35" transform="rotate('+F(r()*180)+' 180 360)"/>'; }
    var f=""; for(var j=0;j<16;j++){ var c=cols[j%5]; f+=flower(F(20+r()*320),F(30+r()*660),F(.6+r()*1.3),c[0],c[1],F(r()*60)); }
    return wrap(grad("g",[[0,"#07140e"],[.55,"#0f1f18"],[1,"#1d0f22"]])+blur("b",1.6)+blur("b2",10),
      bg("g")+'<g filter="url(#b2)" opacity=".5"><circle cx="70" cy="140" r="60" fill="#f472b6"/><circle cx="300" cy="520" r="70" fill="#c084fc"/></g>'+o+'<g filter="url(#b)" opacity=".62">'+f+'</g>');
  }};
  T.laut={nama:"Lautan",svg:function(){
    var o=""; var cols=["#0e7490","#0891b2","#0b6a86","#075e78","#054e66","#043d52","#032f40"];
    for(var i=0;i<7;i++) o+=wave(250+i*66,16+i*2,cols[i],.5+i*.07);
    return wrap(grad("g",[[0,"#03111c"],[.4,"#06303f"],[1,"#04202c"]])+blur("b",14)+blur("b2",2),
      bg("g")+'<g filter="url(#b)"><circle cx="268" cy="118" r="56" fill="#bff3ff" opacity=".35"/></g><circle cx="268" cy="118" r="26" fill="#e6fbff" opacity=".9"/>'+
      '<g filter="url(#b2)" opacity=".5"><rect x="235" y="190" width="66" height="3" rx="1.5" fill="#bff3ff"/><rect x="248" y="204" width="40" height="3" rx="1.5" fill="#bff3ff"/><rect x="256" y="218" width="24" height="3" rx="1.5" fill="#bff3ff"/></g>'+o);
  }};
  T.sakura={nama:"Sakura",svg:function(){
    var r=R(5),p="",i;
    for(i=0;i<70;i++){ p+='<ellipse cx="'+F(r()*360)+'" cy="'+F(r()*720)+'" rx="'+F(2.5+r()*3)+'" ry="'+F(1.6+r()*2)+'" fill="'+(r()>.5?"#fbcfe8":"#f9a8d4")+'" opacity="'+F(.35+r()*.55)+'" transform="rotate('+F(r()*180)+' '+F(r()*360)+' '+F(r()*720)+')"/>'; }
    var b='<path d="M-10 120 C70 100 120 170 210 140 S330 90 380 130" fill="none" stroke="#2a1b2c" stroke-width="9" stroke-linecap="round"/><path d="M60 118 C80 70 110 60 140 40" fill="none" stroke="#2a1b2c" stroke-width="5" stroke-linecap="round"/><path d="M210 140 C230 190 250 210 290 230" fill="none" stroke="#2a1b2c" stroke-width="5" stroke-linecap="round"/>';
    var bl=""; var pts=[[60,118],[100,62],[140,40],[130,150],[210,140],[250,210],[290,230],[330,100],[20,112],[170,135]];
    pts.forEach(function(q,k){ bl+=flower(q[0],q[1],.8+(k%3)*.22,"#fbcfe8","#f472b6",k*20); });
    return wrap(grad("g",[[0,"#0a0d24"],[.6,"#1a1030"],[1,"#2a1235"]])+blur("b",.8)+blur("b3",12),
      bg("g")+'<g filter="url(#b3)"><circle cx="290" cy="70" r="40" fill="#fbcfe8" opacity=".3"/></g><circle cx="290" cy="70" r="16" fill="#fff1f2" opacity=".85"/>'+b+'<g filter="url(#b)">'+bl+'</g>'+p);
  }};
  T.malam={nama:"Langit berbintang",svg:function(){
    return wrap(grad("g",[[0,"#03051a"],[.6,"#0f1440"],[1,"#232a6b"]])+blur("b",12)+'<mask id="m"><rect width="360" height="720" fill="#fff"/><circle cx="296" cy="112" r="24" fill="#000"/></mask>',
      bg("g")+stars(3,130,0,720,1)+'<g filter="url(#b)"><circle cx="280" cy="120" r="50" fill="#fde68a" opacity=".25"/></g><circle cx="280" cy="120" r="26" fill="#fef3c7" mask="url(#m)"/>'+
      '<path d="M0 640 Q90 590 180 630 T360 610 V720 H0Z" fill="#0a0d2a"/><path d="M0 690 Q120 650 220 680 T360 670 V720 H0Z" fill="#05071c"/>');
  }};
  T.aurora={nama:"Aurora",svg:function(){
    return wrap(grad("g",[[0,"#02060f"],[1,"#07161c"]])+blur("b",16)+blur("b2",8),
      bg("g")+stars(9,70,0,420,.8)+
      '<g filter="url(#b)"><path d="M-20 300 C80 120 140 330 230 160 S340 140 390 200" fill="none" stroke="#34d399" stroke-width="46" opacity=".5" stroke-linecap="round"/><path d="M-20 380 C90 230 160 400 250 250 S350 240 390 290" fill="none" stroke="#a78bfa" stroke-width="38" opacity=".42" stroke-linecap="round"/></g>'+
      '<g filter="url(#b2)"><path d="M-20 250 C80 90 140 290 230 120 S340 100 390 160" fill="none" stroke="#6ee7b7" stroke-width="10" opacity=".45" stroke-linecap="round"/></g>'+
      '<path d="M0 650 L40 600 L70 640 L120 570 L170 640 L220 590 L270 645 L320 600 L360 640 V720 H0Z" fill="#04090c"/>');
  }};
  T.senja={nama:"Senja",svg:function(){
    return wrap(grad("g",[[0,"#1b1033"],[.45,"#7a2d62"],[.72,"#e8684a"],[1,"#f59e0b"]])+blur("b",14),
      bg("g")+'<g filter="url(#b)"><circle cx="180" cy="470" r="110" fill="#fde68a" opacity=".35"/></g><circle cx="180" cy="470" r="62" fill="#fde68a" opacity=".92"/>'+
      '<path d="M0 520 Q90 470 180 510 T360 490 V720 H0Z" fill="#4a1d4d" opacity=".9"/><path d="M0 590 Q110 540 210 580 T360 565 V720 H0Z" fill="#2a1235"/><path d="M0 660 Q100 620 200 650 T360 640 V720 H0Z" fill="#12091f"/>');
  }};
  T.hutan={nama:"Hutan pinus",svg:function(){
    var r=R(21),o="",layers=[["#0f3a28",.5,.55],["#0b2c1e",.7,.8],["#071d14",1,1.1]];
    layers.forEach(function(L,li){
      for(var i=0;i<9;i++){ var x=F(r()*380-10),y=F(430+li*80+r()*60),s=F((.7+r()*.6)*L[2]*34);
        o+='<g transform="translate('+x+' '+y+')" fill="'+L[0]+'" opacity="'+L[1]+'"><path d="M0 -'+F(s*3.1)+' L'+F(s*.9)+' -'+F(s*1.4)+' L'+F(s*.4)+' -'+F(s*1.4)+' L'+F(s*1.2)+' -'+F(s*.1)+' L'+F(s*.5)+' -'+F(s*.1)+' L'+F(s*1.5)+' '+F(s*1.2)+' L-'+F(s*1.5)+' '+F(s*1.2)+' L-'+F(s*.5)+' -'+F(s*.1)+' L-'+F(s*1.2)+' -'+F(s*.1)+' L-'+F(s*.4)+' -'+F(s*1.4)+' L-'+F(s*.9)+' -'+F(s*1.4)+'Z"/><rect x="-3" y="'+F(s*1.2)+'" width="6" height="'+F(s*.7)+'"/></g>'; }
    });
    return wrap(grad("g",[[0,"#04100a"],[.5,"#0d2a1c"],[1,"#061a10"]])+blur("b",18),
      bg("g")+stars(4,40,0,260,.6)+'<g filter="url(#b)"><ellipse cx="120" cy="470" rx="170" ry="28" fill="#d1fae5" opacity=".16"/><ellipse cx="260" cy="560" rx="170" ry="26" fill="#d1fae5" opacity=".13"/></g>'+o+
      '<rect y="690" width="360" height="30" fill="#04120b"/>');
  }};
  T.gurun={nama:"Gurun emas",svg:function(){
    return wrap(grad("g",[[0,"#140b05"],[.5,"#5a2d0c"],[1,"#9a5412"]])+blur("b",12),
      bg("g")+'<g filter="url(#b)"><circle cx="90" cy="200" r="60" fill="#fcd34d" opacity=".4"/></g><circle cx="90" cy="200" r="22" fill="#fde68a" opacity=".9"/>'+stars(8,30,0,150,.7)+
      '<path d="M0 470 Q120 400 240 460 T360 440 V720 H0Z" fill="#b8651a" opacity=".85"/><path d="M0 540 Q140 470 260 540 T360 520 V720 H0Z" fill="#8a4a12"/><path d="M0 620 Q120 570 240 615 T360 600 V720 H0Z" fill="#5a2f0b"/><path d="M0 680 Q150 650 260 675 T360 668 V720 H0Z" fill="#2c1505"/>');
  }};
  T.gunung={nama:"Pegunungan berkabut",svg:function(){
    return wrap(grad("g",[[0,"#0a1020"],[.6,"#1e2b46"],[1,"#33466a"]])+blur("b",14),
      bg("g")+stars(6,50,0,300,.7)+
      '<path d="M0 470 L60 380 L110 430 L190 310 L250 400 L300 350 L360 420 V720 H0Z" fill="#26375a"/><g filter="url(#b)"><rect x="-20" y="450" width="400" height="40" fill="#cbd5e1" opacity=".22"/></g>'+
      '<path d="M0 560 L50 480 L120 540 L200 440 L280 540 L330 500 L360 530 V720 H0Z" fill="#192541"/><g filter="url(#b)"><rect x="-20" y="560" width="400" height="40" fill="#cbd5e1" opacity=".18"/></g>'+
      '<path d="M0 640 L70 580 L150 630 L240 570 L320 625 L360 600 V720 H0Z" fill="#0f1830"/><path d="M0 700 L90 660 L200 695 L300 655 L360 690 V720 H0Z" fill="#080d1c"/>');
  }};
  T.marmer={nama:"Marmer mewah",svg:function(){
    var r=R(33),o="",i;
    for(i=0;i<22;i++){ var x=F(r()*360),y=F(r()*720),c=r()>.5?"#d4af37":"#e5e7eb",w=F(.8+r()*2.2);
      o+='<path d="M'+x+' '+y+' C'+F(x+r()*120-60)+' '+F(y+80+r()*80)+' '+F(x+r()*160-80)+' '+F(y+160+r()*120)+' '+F(x+r()*120-60)+' '+F(y+320+r()*120)+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+F(.3+r()*.4)+'" stroke-linecap="round"/>'; }
    return wrap(grad("g",[[0,"#0b0b0d"],[1,"#16161a"]])+blur("b",30),
      bg("g")+'<g filter="url(#b)"><ellipse cx="90" cy="200" rx="120" ry="90" fill="#9ca3af" opacity=".16"/><ellipse cx="290" cy="560" rx="130" ry="100" fill="#d4af37" opacity=".11"/></g>'+o);
  }};
  T.galaksi={nama:"Galaksi",svg:function(){
    return wrap(grad("g",[[0,"#05030f"],[1,"#0a0620"]])+blur("b",26),
      bg("g")+'<g filter="url(#b)"><ellipse cx="110" cy="220" rx="150" ry="90" fill="#7c3aed" opacity=".42" transform="rotate(-25 110 220)"/><ellipse cx="260" cy="440" rx="160" ry="80" fill="#ec4899" opacity=".28" transform="rotate(30 260 440)"/><ellipse cx="120" cy="600" rx="140" ry="70" fill="#38bdf8" opacity=".24" transform="rotate(-15 120 600)"/></g>'+stars(2,170,0,720,1));
  }};
  T.lavender={nama:"Ladang lavender",svg:function(){
    var o="",i; for(i=0;i<14;i++){ var y=430+i*20; o+='<path d="M-10 '+(y+14)+' Q90 '+(y-10)+' 180 '+y+' T380 '+(y-6)+'" fill="none" stroke="'+(i%2?"#a78bfa":"#c4b5fd")+'" stroke-width="'+F(6+i*.7)+'" stroke-dasharray="1.5 '+F(6+i*.5)+'" stroke-linecap="round" opacity="'+F(.28+i*.04)+'"/>'; }
    return wrap(grad("g",[[0,"#140a24"],[.55,"#3b1f63"],[1,"#7a4a9e"]])+blur("b",12),
      bg("g")+'<g filter="url(#b)"><circle cx="270" cy="150" r="60" fill="#f5d0fe" opacity=".3"/></g><circle cx="270" cy="150" r="24" fill="#fdf4ff" opacity=".85"/>'+stars(12,40,0,300,.6)+
      '<path d="M0 450 Q120 420 240 445 T360 430 V720 H0Z" fill="#2b1646" opacity=".7"/>'+o);
  }};
  T.hujan={nama:"Hujan malam kota",svg:function(){
    var r=R(40),o="",i; for(i=0;i<60;i++){ var x=F(r()*360),y=F(r()*720),l=F(14+r()*26); o+='<line x1="'+x+'" y1="'+y+'" x2="'+F(x-l*.18)+'" y2="'+F(y+l)+'" stroke="#bfdbfe" stroke-width=".7" opacity="'+F(.12+r()*.25)+'"/>'; }
    var b="",k; for(k=0;k<9;k++){ var w=F(26+r()*34),h=F(120+r()*260),x2=F(k*42-10); b+='<rect x="'+x2+'" y="'+(720-h)+'" width="'+w+'" height="'+h+'" fill="#0a1020"/>'; for(var q=0;q<10;q++){ if(r()>.55) b+='<rect x="'+F(x2+4+r()*(w-10))+'" y="'+F(720-h+8+q*22)+'" width="3" height="4" fill="#fcd34d" opacity=".6"/>'; } }
    return wrap(grad("g",[[0,"#050914"],[.7,"#101a33"],[1,"#1b2547"]])+blur("b",10),
      bg("g")+'<g filter="url(#b)"><ellipse cx="90" cy="600" rx="90" ry="50" fill="#f472b6" opacity=".22"/><ellipse cx="270" cy="560" rx="100" ry="60" fill="#38bdf8" opacity=".2"/></g>'+b+o);
  }};

  var URUT=["bunga","laut","sakura","malam","aurora","senja","hutan","gurun","gunung","marmer","galaksi","lavender","hujan"];
  window.LATAR_TEMA={urut:URUT,tema:T,
    uri:function(id){ var t=T[id]; if(!t) return ""; return "data:image/svg+xml,"+encodeURIComponent(t.svg()); }};
})();
