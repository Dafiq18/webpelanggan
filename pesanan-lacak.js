/* Dipasang di pesanan.html lewat: <script src="pesanan-lacak.js"></script>
   1) Status yang dilihat pelanggan (halaman Pesanan Saya) SELALU disamakan dengan status di halaman pesanan ini.
   2) Kolom "Pengiriman & Ongkir" + "Posisi paket" di tiap pesanan: diisi admin manual.
   3) Saat pesanan ditandai "Selesai": mengurangi stok (dalam ML). Hanya sekali per pesanan. */
(function(){
  var SAH={baru:1,proses:1,kirim:1,selesai:1,batal:1};
  function idDoc(k){return String(k).replace(/\//g,"_");}
  function ml(u){var m=/(\d+(?:[.,]\d+)?)/.exec(String(u||""));return m?Number(m[1].replace(",",".")):0;}
  function info(t,gagal){
    try{
      var e=document.getElementById("lcInfo");
      if(!e){ e=document.createElement("div"); e.id="lcInfo"; e.style.cssText="position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;max-width:92vw;padding:12px 16px;border-radius:12px;font:700 13px system-ui,sans-serif;color:#fff;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.5)"; document.body.appendChild(e); }
      e.style.background=gagal?"#b91c1c":"#15803d"; e.textContent=t; e.style.display="block";
      clearTimeout(info.h); info.h=setTimeout(function(){ e.style.display="none"; },gagal?7000:2500);
    }catch(x){}
  }
  function tulisStatus(db,id,st){
    var f=window.firebase;
    return db.collection("status").doc(id).set({ nomor:id, status:st, diperbarui:f.firestore.FieldValue.serverTimestamp() },{merge:true});
  }
  function kurangiStok(db,id){
    var ref=db.collection("pesanan").doc(id);
    return ref.get().then(function(s){
      if(!s.exists) return;
      var p=s.data(); if(p.stokDipotong) return;
      var jml={}; (p.items||[]).forEach(function(i){
        var k=i.kode&&idDoc(i.kode), v=ml(i.ukuran)*(Number(i.qty)||1);
        if(k&&v>0) jml[k]=(jml[k]||0)+v;
      });
      return Promise.all(Object.keys(jml).map(function(k){
        var r=db.collection("stok").doc(k);
        return r.get().then(function(d){
          if(!d.exists||typeof d.data().jumlah!=="number") return;
          return r.set({jumlah:Math.max(0,d.data().jumlah-jml[k])});
        });
      })).then(function(){ return ref.update({stokDipotong:true}); });
    });
  }
  /* tombol status ditekan */
  document.addEventListener("click",function(e){
    var b=e.target.closest&&e.target.closest("[data-st]");
    if(!b||!b.dataset.id||!SAH[b.dataset.st]) return;
    try{
      var f=window.firebase, db=f.firestore(), id=b.dataset.id, st=b.dataset.st;
      tulisStatus(db,id,st).then(function(){ rekam(id,st); }).catch(function(er){
        info("⚠️ Status di halaman pelanggan GAGAL diperbarui ("+((er&&er.code)||"error")+"). Cek Rules database untuk 'status'.",true);
      });
      if(st==="selesai") kurangiStok(db,id).catch(function(){});
    }catch(x){}
  });
  var DATA={};
  var KURIR=["Antar sendiri","J&T Express","JNE","ID Express","SiCepat","Ambil sendiri","Lainnya"];
  function esk(t){ return String(t==null?"":t).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]; }); }
  function rpf(n){ return "Rp"+(Number(n)||0).toLocaleString("id-ID"); }
  function gayaOngkir(){
    if(document.getElementById("lcGaya")) return;
    var g=document.createElement("style"); g.id="lcGaya";
    g.textContent=".lcOng{margin:12px 0 4px;padding:12px;border-radius:14px;border:1px dashed rgba(34,211,238,.45);background:rgba(34,211,238,.06)}.lcOng b{display:block;margin-bottom:8px;font-size:13px}.lcOng .lr{display:flex;gap:8px;flex-wrap:wrap}.lcOng select,.lcOng input{flex:1 1 130px;min-width:0;padding:10px 11px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(0,0,0,.25);color:#fff;font:inherit;font-size:14px}.lcOng button{padding:10px 16px;border:0;border-radius:10px;font-weight:800;color:#fff;background:linear-gradient(135deg,#0891b2,#7c3aed);cursor:pointer}.lcOng .lt{margin-top:8px;font-size:12px;opacity:.85}";
    document.head.appendChild(g);
  }
  function pasangOngkir(){
    try{
      var d=document.getElementById("daftar"); if(!d) return; gayaOngkir();
      [].forEach.call(d.querySelectorAll(".ord"),function(o){
        if(o.querySelector(".lcOng")) return;
        var n=o.querySelector(".no"); if(!n) return; var id=n.textContent.trim(), x=DATA[id]; if(!x) return;
        var ada=typeof x.ongkir==="number", kur=x.kurir||"";
        var kotak=document.createElement("div"); kotak.className="lcOng"; kotak.setAttribute("data-lc",id);
        kotak.innerHTML='<b>🚚 Pengiriman & Ongkir <span style="font-weight:500;opacity:.7">(diisi admin)</span></b><div class="lr"><select class="lk">'+
          '<option value="">Pilih cara kirim…</option>'+KURIR.map(function(k){ return '<option'+(k===kur?' selected':'')+'>'+esk(k)+'</option>'; }).join("")+'</select>'+
          '<input class="lo" type="number" min="0" step="500" inputmode="numeric" placeholder="Ongkir (Rp) — 0 jika gratis" value="'+(ada?x.ongkir:"")+'">'+
          '<input class="lr2" type="text" maxlength="40" placeholder="Nomor resi (opsional)" value="'+esk(x.resi||"")+'">'+
          '<button type="button" class="ls">Simpan</button></div><div class="lt"></div>'+
          '<div class="lpos"><b style="margin-top:10px">📍 Posisi paket <span style="font-weight:500;opacity:.7">(terlihat pelanggan, jam otomatis)</span></b><div class="lr"><input class="lp" type="text" maxlength="100" placeholder="Contoh: Tiba di Bandung / Sedang dibawa kurir ke alamatmu"><button type="button" class="lpb">Tambah posisi</button></div><div class="lpl"></div></div>';
        var acts=o.querySelector(".acts"); if(acts) acts.parentNode.insertBefore(kotak,acts); else o.appendChild(kotak);
        hitungKotak(kotak,x);
        gambarRiwayat(kotak);
      });
    }catch(e){}
  }
  var RW={};
  function ambilRiwayat(id){ var r=RW[id]!==undefined?RW[id]:(DATA[id]&&DATA[id].riwayat); return Array.isArray(r)?r.slice():[]; }
  function jamTxt(t){ var d=new Date(t); return d.toLocaleDateString("id-ID",{day:"numeric",month:"short",timeZone:"Asia/Jakarta"})+" "+d.toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit",hour12:false,timeZone:"Asia/Jakarta"}).replace(".",":")+" WIB"; }
  function gambarRiwayat(k){
    var id=k.getAttribute("data-lc"), l=k.querySelector(".lpl"); if(!l) return;
    var r=ambilRiwayat(id).sort(function(a,b){return b.t-a.t;});
    l.innerHTML=r.length?r.map(function(e){ return '<div class="lt">• '+esk(e.teks)+' <span style="opacity:.6">('+jamTxt(e.t)+')</span></div>'; }).join("")+'<button type="button" class="lph" style="margin-top:8px;background:#6b7280">Hapus posisi terakhir</button>':'<div class="lt">Belum ada posisi. Tulis lalu tekan Tambah posisi.</div>';
  }
  function segarRiwayat(){ [].forEach.call(document.querySelectorAll(".lcOng"),gambarRiwayat); }
  function simpanRiwayat(id,arr,x,pesan){
    var f=window.firebase, db=f.firestore();
    return db.collection("pesanan").doc(id).update({riwayat:arr}).then(function(){
      return db.collection("status").doc(id).set({nomor:id,status:SAH[x.status]?x.status:"baru",riwayat:arr},{merge:true});
    }).then(function(){ RW[id]=arr; segarRiwayat(); info(pesan,false); })
      .catch(function(er){ info("⚠️ Gagal menyimpan ("+((er&&er.code)||"error")+"). Kalau 'permission-denied', Rules database perlu diperbarui — kirim pesan ini ke Claude.",true); });
  }
  document.addEventListener("click",function(e){
    var b=e.target.closest&&e.target.closest(".lcOng .lpb,.lcOng .lph"); if(!b) return;
    var k=b.closest(".lcOng"), id=k.getAttribute("data-lc"), x=DATA[id]||{}, arr=ambilRiwayat(id);
    b.disabled=true;
    var p;
    if(b.classList.contains("lph")){ arr.sort(function(a,c){return a.t-c.t;}); arr.pop(); p=simpanRiwayat(id,arr,x,"✔ Posisi terakhir dihapus"); }
    else {
      var inp=k.querySelector(".lp"), v=inp.value.trim().slice(0,100);
      if(!v){ info("Tulis dulu posisi paketnya.",true); b.disabled=false; return; }
      arr.push({t:Date.now(),teks:v}); if(arr.length>30) arr=arr.slice(-30);
      p=simpanRiwayat(id,arr,x,"✔ Posisi ditambahkan, pelanggan bisa melihatnya"); inp.value="";
    }
    p.then(function(){ b.disabled=false; });
  });
  function hitungKotak(k,x){
    var v=k.querySelector(".lo").value, t=k.querySelector(".lt");
    if(v===""){ t.textContent="Total produk "+rpf(x.total)+" • ongkir belum diisi (pelanggan melihat: menunggu konfirmasi)"; return; }
    t.textContent="Total produk "+rpf(x.total)+" + ongkir "+rpf(v)+" = "+rpf((Number(x.total)||0)+(Number(v)||0));
  }
  document.addEventListener("input",function(e){ var k=e.target.closest&&e.target.closest(".lcOng"); if(k){ var x=DATA[k.getAttribute("data-lc")]; if(x) hitungKotak(k,x); } });
  document.addEventListener("click",function(e){
    var b=e.target.closest&&e.target.closest(".lcOng .ls"); if(!b) return;
    var k=b.closest(".lcOng"), id=k.getAttribute("data-lc"), x=DATA[id]||{}, v=k.querySelector(".lo").value.trim();
    var kur=k.querySelector(".lk").value, resi=k.querySelector(".lr2").value.trim().slice(0,40);
    if(!kur){ info("Pilih dulu cara kirimnya.",true); return; }
    if(v===""||isNaN(Number(v))||Number(v)<0||Number(v)>5000000){ info("Isi ongkir dengan angka (0 jika gratis/antar sendiri).",true); return; }
    var ong=Math.round(Number(v)), f=window.firebase, db=f.firestore(); b.disabled=true;
    db.collection("pesanan").doc(id).update({ongkir:ong,kurir:kur,resi:resi}).then(function(){
      return db.collection("status").doc(id).set({nomor:id,status:SAH[x.status]?x.status:"baru",ongkir:ong,kurir:kur,resi:resi,diperbarui:f.firestore.FieldValue.serverTimestamp()},{merge:true});
    }).then(function(){ info("✔ Ongkir tersimpan dan sudah terlihat oleh pelanggan",false); })
      .catch(function(er){ info("⚠️ Gagal menyimpan ("+((er&&er.code)||"error")+"). Kalau 'permission-denied', Rules database perlu diperbarui — kirim pesan ini ke Claude.",true); })
      .then(function(){ b.disabled=false; });
  });
  (function(){ function mulai(){ var d=document.getElementById("daftar"); if(!d||!window.MutationObserver) return setTimeout(mulai,800); new MutationObserver(function(){ pasangOngkir(); }).observe(d,{childList:true,subtree:true}); } mulai(); })();
  /* cadangan ingatan: status terakhir yang sudah berhasil disalin per pesanan */
  var KUNCI="aromaSinkronStatus";
  function baca(){ try{ return JSON.parse(localStorage.getItem(KUNCI)||"{}")||{}; }catch(e){ return {}; } }
  function rekam(id,st){ try{ var a=baca(); a[id]=st; localStorage.setItem(KUNCI,JSON.stringify(a)); }catch(e){} }
  /* otomatis: samakan semua status pelanggan dengan data pesanan */
  function sinkron(){
    try{
      var f=window.firebase; if(!f||!f.auth||!f.apps||!f.apps.length) return setTimeout(sinkron,1000);
      var db=f.firestore(), mulai=false;
      f.auth().onAuthStateChanged(function(u){
        if(!u||mulai) return; mulai=true;
        db.collection("pesanan").orderBy("dibuat","desc").limit(300).onSnapshot(function(snap){
          snap.docs.forEach(function(d){ DATA[d.id]=d.data()||{}; if(DATA[d.id].riwayat!==undefined) delete RW[d.id]; }); pasangOngkir(); segarRiwayat();
          var ingat=baca(), antri=[];
          snap.docs.forEach(function(d){ var x=d.data()||{}, st=x.status; if(SAH[st] && ingat[d.id]!==st) antri.push([d.id,st]); });
          if(!antri.length) return;
          var gagal=0, ok=0;
          Promise.all(antri.map(function(p){ return tulisStatus(db,p[0],p[1]).then(function(){ rekam(p[0],p[1]); ok++; }).catch(function(){ gagal++; }); })).then(function(){
            if(gagal) info("⚠️ "+gagal+" status pesanan gagal disamakan ke halaman pelanggan. Cek Rules database untuk 'status'.",true);
            else if(ok) info("✔ "+ok+" status pelanggan disamakan",false);
          });
        },function(){});
      });
    }catch(x){}
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",function(){ setTimeout(sinkron,800); }); else setTimeout(sinkron,800);
})();/* Dipasang di pesanan.html lewat: <script src="pesanan-lacak.js"></script>
   1) Status yang dilihat pelanggan (halaman Pesanan Saya) SELALU disamakan dengan status di halaman pesanan ini.
      - Saat tombol status ditekan: catatan "status" ikut diperbarui, dan kalau gagal admin diberi tahu.
      - Saat halaman dibuka (admin sudah masuk): semua pesanan dicek, yang tidak sama otomatis diperbaiki.
   2) Saat pesanan ditandai "Selesai": mengurangi stok (dalam ML) parfum yang dihitung stoknya.
      Contoh: 2 botol ukuran 50 ML = stok berkurang 100 ML. Hanya sekali per pesanan. */
(function(){
  var SAH={baru:1,proses:1,kirim:1,selesai:1,batal:1};
  function idDoc(k){return String(k).replace(/\//g,"_");}
  function ml(u){var m=/(\d+(?:[.,]\d+)?)/.exec(String(u||""));return m?Number(m[1].replace(",",".")):0;}
  function info(t,gagal){
    try{
      var e=document.getElementById("lcInfo");
      if(!e){ e=document.createElement("div"); e.id="lcInfo"; e.style.cssText="position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;max-width:92vw;padding:12px 16px;border-radius:12px;font:700 13px system-ui,sans-serif;color:#fff;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.5)"; document.body.appendChild(e); }
      e.style.background=gagal?"#b91c1c":"#15803d"; e.textContent=t; e.style.display="block";
      clearTimeout(info.h); info.h=setTimeout(function(){ e.style.display="none"; },gagal?7000:2500);
    }catch(x){}
  }
  function tulisStatus(db,id,st){
    var f=window.firebase;
    return db.collection("status").doc(id).set({ nomor:id, status:st, diperbarui:f.firestore.FieldValue.serverTimestamp() });
  }
  function kurangiStok(db,id){
    var ref=db.collection("pesanan").doc(id);
    return ref.get().then(function(s){
      if(!s.exists) return;
      var p=s.data(); if(p.stokDipotong) return;
      var jml={}; (p.items||[]).forEach(function(i){
        var k=i.kode&&idDoc(i.kode), v=ml(i.ukuran)*(Number(i.qty)||1);
        if(k&&v>0) jml[k]=(jml[k]||0)+v;
      });
      return Promise.all(Object.keys(jml).map(function(k){
        var r=db.collection("stok").doc(k);
        return r.get().then(function(d){
          if(!d.exists||typeof d.data().jumlah!=="number") return;
          return r.set({jumlah:Math.max(0,d.data().jumlah-jml[k])});
        });
      })).then(function(){ return ref.update({stokDipotong:true}); });
    });
  }
  /* tombol status ditekan */
  document.addEventListener("click",function(e){
    var b=e.target.closest&&e.target.closest("[data-st]");
    if(!b||!b.dataset.id||!SAH[b.dataset.st]) return;
    try{
      var f=window.firebase, db=f.firestore(), id=b.dataset.id, st=b.dataset.st;
      tulisStatus(db,id,st).then(function(){ rekam(id,st); }).catch(function(er){
        info("⚠️ Status di halaman pelanggan GAGAL diperbarui ("+((er&&er.code)||"error")+"). Cek Rules database untuk 'status'.",true);
      });
      if(st==="selesai") kurangiStok(db,id).catch(function(){});
    }catch(x){}
  });
  /* cadangan ingatan: status terakhir yang sudah berhasil disalin per pesanan */
  var KUNCI="aromaSinkronStatus";
  function baca(){ try{ return JSON.parse(localStorage.getItem(KUNCI)||"{}")||{}; }catch(e){ return {}; } }
  function rekam(id,st){ try{ var a=baca(); a[id]=st; localStorage.setItem(KUNCI,JSON.stringify(a)); }catch(e){} }
  /* otomatis: samakan semua status pelanggan dengan data pesanan */
  function sinkron(){
    try{
      var f=window.firebase; if(!f||!f.auth||!f.apps||!f.apps.length) return setTimeout(sinkron,1000);
      var db=f.firestore(), mulai=false;
      f.auth().onAuthStateChanged(function(u){
        if(!u||mulai) return; mulai=true;
        db.collection("pesanan").orderBy("dibuat","desc").limit(300).onSnapshot(function(snap){
          var ingat=baca(), antri=[];
          snap.docs.forEach(function(d){ var x=d.data()||{}, st=x.status; if(SAH[st] && ingat[d.id]!==st) antri.push([d.id,st]); });
          if(!antri.length) return;
          var gagal=0, ok=0;
          Promise.all(antri.map(function(p){ return tulisStatus(db,p[0],p[1]).then(function(){ rekam(p[0],p[1]); ok++; }).catch(function(){ gagal++; }); })).then(function(){
            if(gagal) info("⚠️ "+gagal+" status pesanan gagal disamakan ke halaman pelanggan. Cek Rules database untuk 'status'.",true);
            else if(ok) info("✔ "+ok+" status pelanggan disamakan",false);
          });
        },function(){});
      });
    }catch(x){}
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",function(){ setTimeout(sinkron,800); }); else setTimeout(sinkron,800);
})();
