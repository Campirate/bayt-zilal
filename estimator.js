/* Provisional customer-facing allowance ranges in AED. Rates must be periodically reviewed against supplier costs. */
(function () {
  'use strict';
  const ar = document.documentElement.lang === 'ar';
  const t = (en, arabic) => ar ? arabic : en;
  const $ = id => document.getElementById(id);
  const form = $('estimate-form');
  if (!form) return;
  const RATES = { aluminium:[592.307693,1300], wood:[846.153847,1900], wpc:[473.846154,1000] };
  const MESH_RATES = [67.692308,180], FIT_RATES = [169.230770,400], FIT_MIN = [507.692308,1100];
  const selling = allowances => allowances.map(amount=>Math.ceil(amount/50)*50);
  const format = n => new Intl.NumberFormat('en-AE').format(n);
  const roundLow = n => Math.ceil(n/50)*50;
  const roundHigh = n => Math.ceil(n/50)*50;
  const money = (a,b) => 'AED ' + format(roundLow(a)) + '–' + format(roundHigh(b));
  const selected = id => $(id).selectedOptions[0].textContent;
  function row(label,value) {
    const d = document.createElement('div'), a=document.createElement('span'), b=document.createElement('strong');
    a.textContent=label;b.textContent=value; b.dir='ltr'; d.append(a,b); return d;
  }
  function update() {
    const w=Number($('est-width').value),h=Number($('est-height').value),q=Number($('est-qty').value);
    const material=$('est-material').value,pattern=Math.max(Number($('est-pattern').value),$('est-motif').value==='custom'?1.45:1),type=Number($('est-type').value);
    const box=$('est-breakdown'),flags=$('est-flags'),link=$('est-send');
    box.replaceChildren(); flags.replaceChildren();
    if (!form.checkValidity() || !Number.isFinite(w*h*q) || !RATES[material] || !Number.isInteger(q)) {
      $('est-total').textContent='—';$('est-area').textContent=t('Enter valid dimensions and quantity.','أدخل الأبعاد والعدد بشكل صحيح.');
      link.removeAttribute('href');link.setAttribute('aria-disabled','true');clearConcept();return;
    }
    const area=w*h*q, chargeArea=Math.max(w*h,0.75)*q;
    const panel=RATES[material].map(x=>x*chargeArea*pattern*type);
    const mesh=$('est-mesh').checked?MESH_RATES.map(rate=>rate*area):[0,0];
    const install=$('est-install').checked?FIT_RATES.map((rate,i)=>Math.max(FIT_MIN[i],rate*area)):[0,0];
    const panelSelling=selling(panel), meshSelling=selling(mesh), installSelling=selling(install);
    const subtotal=panelSelling.map((x,i)=>x+meshSelling[i]+installSelling[i]);
    $('est-total').textContent=money(...subtotal);
    $('est-area').textContent=t('Total screen area: ','إجمالي مساحة السواتر: ')+area.toFixed(2)+' m² · '+q+' × '+w+' × '+h+' m';
    box.append(row(t('Removable panel, frame & finish','الألواح القابلة للفك والإطار والتشطيب'),money(...panelSelling)));
    if(mesh[1]) box.append(row(t('Bird mesh allowance','الشبك'),money(...meshSelling)));
    if(install[1]) box.append(row(t('Basic fitting allowance','التركيب الأساسي'),money(...installSelling)));
    const notes=[t('Removable modules require verified positive retention, safe access, an approved disassembly sequence and compatible supports.','تحتاج الوحدات القابلة للفك مثبتات آمنة وإمكانية وصول وتسلسل فك معتمد ودعامات مناسبة.'),t('A site-specific structural and manufacturing review is required for every exterior installation.','تستلزم جميع التركيبات الخارجية مراجعة هندسية وتصنيعية للموقع.')];
    if($('est-exposure').value!=='covered')notes.push(t('Wind exposure is not verified; assess site-specific pressure and suction before selection of frames or fixings.','لم يتم التحقق من الرياح؛ راجع ضغط وشفط الرياح في الموقع قبل اختيار الإطارات والمثبتات.'));
    if($('est-support').value==='rail')notes.push(t('Existing railing flagged: do not assume it can support an added screen.','تنبيه للدرابزين: لا تفترض قدرته على حمل ساتر إضافي.'));
    else if($('est-support').value!=='wall')notes.push(t('Support type is unverified: confirm the load path and substrate.','الدعامة غير مؤكدة: تحقق من مسار الحمل والسطح الداعم.'));
    if(w>2.4||h>2.4)notes.push(t('Large opening: discuss panel subdivision, machine sizes, transport, deflection and installation access.','فتحة كبيرة: راجع تقسيم الألواح وقدرات الآلات والنقل والانحراف والوصول.'));
    if(material==='wood')notes.push(t('Hardwood: confirm moisture movement, species, finish and maintenance.','الخشب الصلب: راجع الرطوبة والنوع والتشطيب والصيانة.'));
    if(material==='wpc')notes.push(t('WPC: verify manufacturer span, expansion, fasteners and fire information.','WPC: تحقق من بيانات المصنع للامتداد والتمدد والمثبتات والحريق.'));
    if(material==='aluminium')notes.push(t('Aluminium: check alloy, finish, connection compatibility and corrosion exposure.','الألمنيوم: راجع السبيكة والتشطيب وتوافق الوصلات والتآكل.'));
    if(pattern>1)notes.push(t('Detailed pattern: check minimum webs, tool access, strength and cutting tolerances.','نقش مفصل: راجع الجسور بين الفتحات وقدرات الآلات والمقاومة والتفاوتات.'));
    if(type>1.15)notes.push(t('Moving screens need hardware, locks, clearances and operating-wind review.','السواتر المتحركة تحتاج مراجعة المفصلات والأقفال والخلوص والرياح أثناء التشغيل.'));
    if(mesh[1])notes.push(t('Bird mesh can change wind behavior; include it in the review.','يمكن للشبك تغيير تأثير الرياح؛ أدرجه في المراجعة.'));
    for(const note of notes){const li=document.createElement('li');li.textContent=note;flags.append(li)}
    const msg=[t('Hello, please review my preliminary Bayt Zilal estimate.','مرحباً، أرجو مراجعة تقدير بيت ظلال الأولي.'), t('Dimensions','الأبعاد')+': '+w+' × '+h+' m; Qty: '+q+'; '+area.toFixed(2)+' m²',t('Material','المادة')+': '+selected('est-material'),t('Pattern','النقش')+': '+selected('est-pattern')+' / '+selected('est-motif'),t('Finish','التشطيب')+': '+selected('est-finish'),t('Screen type','النوع')+': '+selected('est-type'),t('Exposure','التعرض')+': '+selected('est-exposure'),t('Support','الدعم')+': '+selected('est-support'),t('Mesh','الشبك')+': '+(mesh[1]?t('Yes','نعم'):t('No','لا')),t('Basic fitting','تركيب أساسي')+': '+(install[1]?t('Yes','نعم'):t('No','لا')),t('Budget only, not a quote','ميزانية فقط، ليست عرض سعر')+': '+money(...subtotal),...notes,t('Please advise final pricing and feasibility after review. I can attach a reference photo here.','يرجى تقديم السعر النهائي وقابلية التنفيذ بعد المراجعة. يمكنني إرفاق الصورة هنا.')].join('\n');
    link.href='https://wa.me/971562217692?text='+encodeURIComponent(msg);
    link.removeAttribute('aria-disabled');
    renderConcept(w,h,material,type);
  }
  form.addEventListener('input',update);form.addEventListener('change',e=>{if(e.target.id==='est-motif'&&e.target.value==='custom')$('est-pattern').value='1.45';update()});form.addEventListener('submit',e=>e.preventDefault());
  let objectUrl;
  $('est-photo').addEventListener('change',() => {
    if(objectUrl)URL.revokeObjectURL(objectUrl);
    const image=$('est-preview'),file=$('est-photo').files[0]; image.hidden=true; image.removeAttribute('src');
    if(!file)return;
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10*1024*1024){$('est-photo').value='';$('est-photo-note').textContent=t('Choose a JPG, PNG or WebP image up to 10 MB.','اختر صورة JPG أو PNG أو WebP حتى 10 ميغابايت.');return;}
    objectUrl=URL.createObjectURL(file);image.src=objectUrl;image.hidden=false;
    $('est-photo-note').textContent=t('Preview only. Attach the original manually in WhatsApp; it is not analysed or uploaded.','معاينة فقط. أرفق الأصل يدوياً في واتساب؛ لا يتم تحليل الصورة أو رفعها.');
  });
  const canvas=$('est-render'), ctx=canvas.getContext('2d'), download=$('est-download');
  function clearConcept(){
    ctx.fillStyle='#ece2d1';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle='#5c3a28';ctx.textAlign='center';ctx.font='24px system-ui';
    ctx.fillText(t('Enter valid dimensions to preview','أدخل الأبعاد الصحيحة للمعاينة'),500,370);
    download.disabled=true;$('est-concept-caption').textContent='';
  }
  function renderConcept(w,h,material,type){
    const W=canvas.width,H=canvas.height;
    const natural={aluminium:'#8d755b',wood:'#88502e',wpc:'#9a7956'};
    const finish={natural:natural[material],sand:'#bc9e75',charcoal:'#42423b',ivory:'#dfd5bf'}[$('est-finish').value];
    const motif=$('est-motif').value;
    const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#f5ecdd');bg.addColorStop(1,'#d3c3ac');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#b0a08c';ctx.fillRect(0,H-100,W,100);
    const sc=Math.min(760/w,496/h),fw=w*sc,fh=h*sc,x=(W-fw)/2,y=90+(496-fh)/2;
    ctx.save();ctx.shadowColor='#55432d55';ctx.shadowBlur=23;ctx.shadowOffsetY=14;ctx.shadowOffsetX=12;ctx.fillStyle='#665b4b';ctx.fillRect(x,y,fw,fh);ctx.restore();
    // Scene visible through the openings. A drawing of the proportions, never a build detail.
    const glass=ctx.createLinearGradient(x,y,x,y+fh);glass.addColorStop(0,'#b6c4c2');glass.addColorStop(.55,'#e7ded1');glass.addColorStop(1,'#c3b19a');
    ctx.fillStyle=glass;ctx.fillRect(x,y,fw,fh);
    ctx.save();ctx.beginPath();ctx.rect(x,y,fw,fh);ctx.clip();
    for(let i=0;i<12;i++){ctx.fillStyle=i%2?'#a5a6a05b':'#c6bca75b';let bw=fw/16;ctx.fillRect(x+i*fw/12,y+fh*(.4+(i%4)*.07),bw,fh);}
    ctx.restore();
    // Indicative subdivisions, kept visually manageable; not a structural sizing rule.
    const cols=Math.max(1,Math.min(10,Math.ceil(w/1.25),Math.floor(fw/12)||1)),rows=Math.max(1,Math.min(5,Math.ceil(h/2.4),Math.floor(fh/12)||1));
    const pw=fw/cols,ph=fh/rows,edge=Math.max(.7,Math.min(13,Math.min(pw,ph)*.12));
    function strokeLine(ax,ay,bx,by){ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke()}
    function polygon(cx,cy,r,n,angle){ctx.beginPath();for(let j=0;j<n;j++){let a=angle+j*2*Math.PI/n,px=cx+r*Math.cos(a),py=cy+r*Math.sin(a);j?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.closePath();ctx.stroke()}
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      const px=x+c*pw,py=y+r*ph,ix=px+edge,iy=py+edge,iw=pw-2*edge,ih=ph-2*edge;
      if(iw<=0||ih<=0)continue;
      ctx.save();ctx.beginPath();ctx.rect(ix,iy,iw,ih);ctx.clip();
      const tile=Math.max(16,Math.min(68,sc*.22,Math.max(iw,ih)/3));const lw=Math.max(1.3,Math.min(7,tile*.11));
      ctx.strokeStyle=finish;ctx.fillStyle=finish;ctx.lineWidth=lw;ctx.lineJoin='round';ctx.lineCap='round';
      for(let yy=iy-tile; yy<iy+ih+tile; yy+=tile)for(let xx=ix-tile;xx<ix+iw+tile;xx+=tile){
        const cx=xx+tile/2,cy=yy+tile/2;
        if(motif==='star'||motif==='custom'){polygon(cx,cy,tile*.39,4,0);polygon(cx,cy,tile*.39,4,Math.PI/4);strokeLine(cx-tile/2,cy,cx-tile*.39,cy);strokeLine(cx+tile*.39,cy,cx+tile/2,cy);strokeLine(cx,cy-tile/2,cx,cy-tile*.39);strokeLine(cx,cy+tile*.39,cx,cy+tile/2)}
        else if(motif==='diamond'){polygon(cx,cy,tile*.5,4,0);ctx.beginPath();ctx.arc(cx,cy,tile*.16,0,Math.PI*2);ctx.stroke()}
        else if(motif==='hex'){polygon(cx+(Math.round((yy-iy)/tile)%2)*tile/2,cy,tile*.56,6,Math.PI/6)}
        else{strokeLine(cx-tile/2,cy,cx+tile/2,cy);strokeLine(cx,cy-tile/2,cx,cy+tile/2);ctx.beginPath();ctx.ellipse(cx,cy,tile*.16,tile*.24,0,0,Math.PI*2);ctx.fill()}
      }
      if($('est-mesh').checked){ctx.strokeStyle='#292b2b38';ctx.lineWidth=.7;for(let j=ix;j<ix+iw;j+=5)strokeLine(j,iy,j,iy+ih);for(let j=iy;j<iy+ih;j+=5)strokeLine(ix,j,ix+iw,j)}
      ctx.restore();
      ctx.strokeStyle=finish;ctx.lineWidth=edge;ctx.strokeRect(px+edge/2,py+edge/2,pw-edge,ph-edge);
      ctx.strokeStyle='#473b2f60';ctx.lineWidth=1.1;ctx.strokeRect(px+1,py+1,pw-2,ph-2);
      if(type>1.15 && iw>35 && ih>35){ctx.fillStyle='#51473d';ctx.fillRect(px+pw-edge*1.9,py+ph*.5-edge*.8,Math.max(3,edge*.4),Math.max(4,edge*1.6))}
    }
    ctx.strokeStyle='#5c5145';ctx.fillStyle='#5c3a28';ctx.lineWidth=1.6;
    strokeLine(x,y-28,x+fw,y-28);strokeLine(x,y-38,x,y-18);strokeLine(x+fw,y-38,x+fw,y-18);
    ctx.font='600 21px system-ui';ctx.textAlign='center';ctx.fillText(w.toFixed(2)+' m',W/2,y-40);
    strokeLine(x+fw+28,y,x+fw+28,y+fh);strokeLine(x+fw+19,y,x+fw+37,y);strokeLine(x+fw+19,y+fh,x+fw+37,y+fh);
    ctx.save();ctx.translate(x+fw+52,y+fh/2);ctx.rotate(-Math.PI/2);ctx.fillText(h.toFixed(2)+' m',0,0);ctx.restore();
    ctx.textAlign='center';ctx.font='600 19px system-ui';ctx.fillText(t('BAYT ZILAL  •  CONCEPT ONLY','بيت ظلال  •  تصور فقط'),W/2,H-49);
    $('est-concept-caption').textContent=w.toFixed(2)+' × '+h.toFixed(2)+' m · '+selected('est-motif')+' · '+selected('est-finish')+' · '+t('Illustrative modular layout','تقسيم معياري توضيحي');
    canvas.setAttribute('aria-label',t('Front elevation concept: ','تصور واجهة: ')+$('est-concept-caption').textContent);
    download.disabled=false;
  }
  download.addEventListener('click',()=>{if(download.disabled)return;const a=document.createElement('a');a.download='Bayt-Zilal-concept.png';a.href=canvas.toDataURL('image/png');a.click()});
  update();
})();
