/* Client-side estimates; no automatic submission, storage or external API calls. */
(function (root) {
  'use strict';
  const plans = {
    START: {price:12900, pages:1, payment:'50% аванс · 50% после приёмки'},
    BUSINESS: {price:24900, pages:5, payment:'50% аванс · 50% после приёмки'},
    PRO: {price:49900, pages:10, payment:'30% аванс · 40% после этапа · 30% после приёмки'}
  };
  const extras = {
    logo:{label:'Логотип',price:3000},
    images:{label:'10 дополнительных изображений',price:2000},
    calc:{label:'Калькулятор стоимости',price:4000,plans:['START']},
    booking:{label:'Онлайн-запись',price:5000,plans:['START','BUSINESS']},
    bot:{label:'Telegram-бот',price:7000,plans:['START','BUSINESS']},
    ai:{label:'ИИ-консультант',price:15000,plans:['START','BUSINESS']}
  };
  const money = n => new Intl.NumberFormat('ru-RU').format(n)+' ₽';
  const clampPages = n => Math.min(20, Math.max(0, Math.floor(Number(n)||0)));
  const allowed = (key,plan) => Object.hasOwn(extras,key) && (!extras[key].plans || extras[key].plans.includes(plan));
  function estimate(plan, extraPages, selected, urgent) {
    if (!Object.hasOwn(plans,plan)) plan='START';
    const items=[{label:plan,price:plans[plan].price}];
    const pages=clampPages(extraPages);
    if (pages) items.push({label:'Доп. страницы × '+pages,price:2500*pages});
    for (const key of new Set(selected||[])) if (allowed(key,plan)) items.push({label:extras[key].label,price:extras[key].price});
    let total=items.reduce((sum,item)=>sum+item.price,0);
    if (urgent) {const surcharge=Math.round(total*.30);items.push({label:'Срочность +30%',price:surcharge});total+=surcharge;}
    return {plan, pages, items, total, payment:plans[plan].payment};
  }
  if (typeof module !== 'undefined' && module.exports) module.exports={estimate,allowed,plans};
  if (!root || !root.document) return;
  const document=root.document;
  const panel=document.querySelector('[data-calculator]');
  const form=document.querySelector('form[data-demo="portfolio"]');
  if (!panel || !form) return;
  const radios=[...panel.querySelectorAll('[name="calc-plan"]')];
  const checks=[...panel.querySelectorAll('[data-extra]')];
  const pages=panel.querySelector('#extra-pages');
  const urgent=panel.querySelector('#urgent');
  const total=panel.querySelector('#calc-total');
  const breakdown=panel.querySelector('#calc-breakdown');
  const payment=panel.querySelector('#calc-payment');
  const pageNote=panel.querySelector('#page-note');
  const briefPlan=form.querySelector('#brief-plan');
  const briefEstimate=form.querySelector('#brief-estimate');
  const estimateField=form.querySelector('.estimate-field');
  let transferred=false;
  function fieldChanged() {form.dispatchEvent(new Event('input',{bubbles:true}));}
  function clearEstimate(notify=true) {
    briefEstimate.value='';estimateField.hidden=true;transferred=false;
    if(notify) fieldChanged();
  }
  function render() {
    const plan=(radios.find(r=>r.checked)||radios[0]).value;
    checks.forEach(check=>{
      const visible=allowed(check.value, plan);
      check.disabled=!visible;
      check.closest('label').hidden=!visible;
      if(!visible) check.checked=false;
    });
    pageNote.textContent='Сверх '+plans[plan].pages+' стр., +2 500 ₽ за страницу';
    const result=estimate(plan,pages.value,checks.filter(c=>c.checked&&!c.disabled).map(c=>c.value),urgent.checked);
    total.textContent='от '+money(result.total);
    breakdown.replaceChildren(...result.items.map(item=>{
      const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
      dt.textContent=item.label;dd.textContent=money(item.price);row.append(dt,dd);return row;
    }));
    payment.textContent=result.payment;
    // Any subsequent calculator edit invalidates a previously transferred estimate.
    if(transferred) clearEstimate();
    return result;
  }
  panel.addEventListener('input',e=>{if(e.target===pages && pages.value!=='' && Number(pages.value)>20) pages.value=20;render();});
  pages.addEventListener('change',()=>{pages.value=String(clampPages(pages.value));render();});
  document.querySelectorAll('[data-plan]').forEach(link=>link.addEventListener('click',()=>{
    const r=radios.find(r=>r.value===link.dataset.plan);
    if(r) {r.checked=true;render();}
  }));
  panel.querySelector('[data-reset-calc]').addEventListener('click',()=>{
    radios[0].checked=true;pages.value='0';checks.forEach(c=>c.checked=false);urgent.checked=false;render();
  });
  panel.querySelector('[data-use-calc]').addEventListener('click',()=>{
    const r=render();
    briefPlan.value=r.plan;
    briefEstimate.value='от '+money(r.total)+'; '+r.items.map(i=>i.label+' — '+money(i.price)).join('; ')+'. Ориентир, не окончательная цена.';
    estimateField.hidden=false;transferred=true;
    fieldChanged();
    requestAnimationFrame(()=>form.querySelector('#industry').focus({preventScroll:true}));
  });
  briefPlan.addEventListener('change',()=>clearEstimate());
  form.querySelector('[data-clear-estimate]').addEventListener('click',()=>{clearEstimate();briefPlan.focus();});
  document.querySelector('[data-support-link]').addEventListener('click',()=>{
    clearEstimate(false);briefPlan.value='';form.querySelector('#kind').value='Доработка или сопровождение';fieldChanged();
  });
  render();
})(typeof window!=='undefined'?window:null);
