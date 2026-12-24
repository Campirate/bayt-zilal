/* Editable provisional budgeting allowances in AED, not supplier quotations. */
(function () {
  'use strict';
  const ar = document.documentElement.lang === 'ar';
  const t = (en, arabic) => ar ? arabic : en;
  const $ = id => document.getElementById(id);
  const form = $('estimate-form');
  if (!form) return;
  const RATES = { aluminium:[350,650], wood:[500,950], wpc:[280,500] };
  const format = n => new Intl.NumberFormat('en-AE').format(n);
  const roundLow = n => Math.floor(n/50)*50;
  const roundHigh = n => Math.ceil(n/50)*50;
  const money = (a,b) => 'AED ' + format(roundLow(a)) + '–' + format(roundHigh(b));
  const selected = id => $(id).selectedOptions[0].textContent;
  function row(label,value) {
    const d = document.createElement('div'), a=document.createElement('span'), b=document.createElement('strong');
    a.textContent=label;b.textContent=value; b.dir='ltr'; d.append(a,b); return d;
  }
  function update() {
    const w=Number($('est-width').value),h=Number($('est-height').value),q=Number($('est-qty').value);
    const material=$('est-material').value,pattern=Number($('est-pattern').value),type=Number($('est-type').value);
    const box=$('est-breakdown'),flags=$('est-flags'),link=$('est-send');
    box.replaceChildren(); flags.replaceChildren();
    if (!form.checkValidity() || !Number.isFinite(w*h*q) || !RATES[material] || !Number.isInteger(q)) {
      $('est-total').textContent='—';$('est-area').textContent=t('Enter valid dimensions and quantity.','أدخل الأبعاد والعدد بشكل صحيح.');
      link.removeAttribute('href');link.setAttribute('aria-disabled','true');return;
    }
    const area=w*h*q, chargeArea=Math.max(w*h,0.75)*q;
    const panel=RATES[material].map(x=>x*chargeArea*pattern*type);
    const mesh=$('est-mesh').checked?[40*area,90*area]:[0,0];
    const install=$('est-install').checked?[Math.max(300,100*area),Math.max(550,200*area)]:[0,0];
    const subtotal=panel.map((x,i)=>x+mesh[i]+install[i]);
    $('est-total').textContent=money(...subtotal);
    $('est-area').textContent=t('Total screen area: ','إجمالي مساحة السواتر: ')+area.toFixed(2)+' m² · '+q+' × '+w+' × '+h+' m';
    box.append(row(t('Panel, frame & finish allowance','الألواح والإطار والتشطيب'),money(...panel)));
    if(mesh[1]) box.append(row(t('Bird mesh allowance','الشبك'),money(...mesh)));
    if(install[1]) box.append(row(t('Basic fitting allowance','التركيب الأساسي'),money(...install)));
    const notes=[t('A site-specific structural and manufacturing review is required for every exterior installation.','تستلزم جميع التركيبات الخارجية مراجعة هندسية وتصنيعية للموقع.')];
    if($('est-exposure').value!=='covered')notes.push(t('Wind exposure is not verified; assess site-specific pressure and suction before selection of frames or fixings.','لم يتم التحقق من الرياح؛ راجع ضغط وشفط الرياح في الموقع قبل اختيار الإطارات والمثبتات.'));
    if($('est-support').value==='rail')notes.push(t('Existing railing flagged: do not assume it can support an added screen.','تنبيه للدرابزين: لا تفترض قدرته على حمل ساتر إضافي.'));
    else if($('est-support').value!=='wall')notes.push(t('Support type is unverified: confirm the load path and substrate.','الدعامة غير مؤكدة: تحقق من مسار الحمل والسطح الداعم.'));
    if(w>2.4||h>2.4)notes.push(t('Large opening: discuss panel subdivision, machine sizes, transport, deflection and installation access.','فتحة كبيرة: راجع تقسيم الألواح وقدرات الآلات والنقل والانحراف والوصول.'));
    if(material==='wood')notes.push(t('Hardwood: confirm moisture movement, species, finish and maintenance.','الخشب الصلب: راجع الرطوبة والنوع والتشطيب والصيانة.'));
    if(material==='wpc')notes.push(t('WPC: verify manufacturer span, expansion, fasteners and fire information.','WPC: تحقق من بيانات المصنع للامتداد والتمدد والمثبتات والحريق.'));
    if(material==='aluminium')notes.push(t('Aluminium: check alloy, finish, connection compatibility and corrosion exposure.','الألمنيوم: راجع السبيكة والتشطيب وتوافق الوصلات والتآكل.'));
    if(pattern>1)notes.push(t('Detailed pattern: check minimum webs, tool access, strength and cutting tolerances.','نقش مفصل: راجع الجسور بين الفتحات وقدرات الآلات والمقاومة والتفاوتات.'));
    if(type>1)notes.push(t('Moving screens need hardware, locks, clearances and operating-wind review.','السواتر المتحركة تحتاج مراجعة المفصلات والأقفال والخلوص والرياح أثناء التشغيل.'));
    if(mesh[1])notes.push(t('Bird mesh can change wind behavior; include it in the review.','يمكن للشبك تغيير تأثير الرياح؛ أدرجه في المراجعة.'));
    for(const note of notes){const li=document.createElement('li');li.textContent=note;flags.append(li)}
    const msg=[t('Hello, please review my preliminary Bayt Zilal estimate.','مرحباً، أرجو مراجعة تقدير بيت ظلال الأولي.'), t('Dimensions','الأبعاد')+': '+w+' × '+h+' m; Qty: '+q+'; '+area.toFixed(2)+' m²',t('Material','المادة')+': '+selected('est-material'),t('Pattern','النقش')+': '+selected('est-pattern'),t('Screen type','النوع')+': '+selected('est-type'),t('Exposure','التعرض')+': '+selected('est-exposure'),t('Support','الدعم')+': '+selected('est-support'),t('Mesh','الشبك')+': '+(mesh[1]?t('Yes','نعم'):t('No','لا')),t('Basic fitting','تركيب أساسي')+': '+(install[1]?t('Yes','نعم'):t('No','لا')),t('Budget only, not a quote','ميزانية فقط، ليست عرض سعر')+': '+money(...subtotal),...notes,t('Please advise final pricing and feasibility after review. I can attach a reference photo here.','يرجى تقديم السعر النهائي وقابلية التنفيذ بعد المراجعة. يمكنني إرفاق الصورة هنا.')].join('\n');
    link.href='https://wa.me/971562217692?text='+encodeURIComponent(msg);
    link.removeAttribute('aria-disabled');
  }
  form.addEventListener('input',update);form.addEventListener('change',update);form.addEventListener('submit',e=>e.preventDefault());
  let objectUrl;
  $('est-photo').addEventListener('change',() => {
    if(objectUrl)URL.revokeObjectURL(objectUrl);
    const image=$('est-preview'),file=$('est-photo').files[0]; image.hidden=true; image.removeAttribute('src');
    if(!file)return;
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10*1024*1024){$('est-photo').value='';$('est-photo-note').textContent=t('Choose a JPG, PNG or WebP image up to 10 MB.','اختر صورة JPG أو PNG أو WebP حتى 10 ميغابايت.');return;}
    objectUrl=URL.createObjectURL(file);image.src=objectUrl;image.hidden=false;
    $('est-photo-note').textContent=t('Preview only. Attach the original manually in WhatsApp; it is not analysed or uploaded.','معاينة فقط. أرفق الأصل يدوياً في واتساب؛ لا يتم تحليل الصورة أو رفعها.');
  });
  update();
})();
