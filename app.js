(() => {
  const rupiah = n => new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n);
  const rates = {'Fotokopi hitam putih':300,'Print hitam putih':500,'Print berwarna':1500};
  const $ = id => document.getElementById(id);
  const menuBtn=$('menuBtn'), nav=$('nav');
  if(menuBtn && nav) menuBtn.addEventListener('click',()=>nav.classList.toggle('open'));

  const calcForm=$('calcForm');
  if(calcForm){
    calcForm.addEventListener('submit',e=>{
      e.preventDefault();
      const rate=Number($('calcService').value), pages=Number($('calcPages').value), copies=Number($('calcCopies').value);
      if(!rate || !Number.isInteger(pages)||pages<1||!Number.isInteger(copies)||copies<1){$('calcResult').textContent='Data tidak valid';$('calcDetail').textContent='Pilih layanan dan masukkan jumlah minimal 1.';return;}
      const total=rate*pages*copies;
      $('calcResult').textContent=rupiah(total);
      $('calcDetail').textContent=`${rupiah(rate)} × ${pages} halaman × ${copies} rangkap = ${rupiah(total)}.`;
    });
  }

  const orderForm=$('orderForm');
  if(orderForm){
    const getRate=()=>rates[$('orderService').value]||0;
    const updatePreview=()=>{
      const service=$('orderService').value, pages=Math.max(1,Number($('orderPages').value)||1), copies=Math.max(1,Number($('orderCopies').value)||1);
      $('previewService').textContent=service||'-';$('previewPages').textContent=pages;$('previewCopies').textContent=copies;
      $('previewTotal').textContent=rupiah(getRate()*pages*copies);
    };
    ['orderService','orderPages','orderCopies'].forEach(id=>$(id).addEventListener('input',updatePreview));
    const readOrders=()=>{try{return JSON.parse(localStorage.getItem('copykuy_orders')||'[]')}catch{return []}};
    const renderOrders=()=>{
      const orders=readOrders(), list=$('orderList');list.innerHTML='';
      if(!orders.length){list.innerHTML='<p class="empty">Belum ada pesanan tersimpan.</p>';return;}
      orders.slice().reverse().forEach(o=>{
        const item=document.createElement('article');item.className='order-item';
        const info=document.createElement('div'), price=document.createElement('strong');
        const h=document.createElement('h3');h.textContent=o.name+' · '+o.service;
        const p=document.createElement('p');p.textContent=`${o.pages} halaman × ${o.copies} rangkap · ${o.date}`;
        const id=document.createElement('div');id.className='order-id';id.textContent=o.id;
        info.append(h,p,id);price.textContent=rupiah(o.total);item.append(info,price);list.append(item);
      });
    };
    orderForm.addEventListener('submit',e=>{
      e.preventDefault();
      const name=$('customerName').value.trim(), service=$('orderService').value, pages=Number($('orderPages').value), copies=Number($('orderCopies').value);
      const feedback=$('orderFeedback');
      if(!name||!service||!Number.isInteger(pages)||pages<1||!Number.isInteger(copies)||copies<1){feedback.className='feedback error';feedback.textContent='Periksa kembali data pesanan. Semua kolom wajib harus valid.';return;}
      const order={id:'CK-'+Date.now().toString().slice(-8),name,contact:$('customerContact').value.trim(),service,pages,copies,notes:$('orderNotes').value.trim(),total:getRate()*pages*copies,date:new Date().toLocaleString('id-ID')};
      const orders=readOrders();orders.push(order);
      try{localStorage.setItem('copykuy_orders',JSON.stringify(orders));}
      catch{feedback.className='feedback error';feedback.textContent='Browser tidak mengizinkan penyimpanan lokal. Coba gunakan browser biasa.';return;}
      feedback.className='feedback';feedback.textContent=`Pesanan ${order.id} berhasil disimpan! Total ${rupiah(order.total)}.`;
      renderOrders();orderForm.reset();$('orderPages').value=10;$('orderCopies').value=1;updatePreview();
    });
    $('clearOrders').addEventListener('click',()=>{
      if(!readOrders().length)return;
      if(confirm('Yakin ingin menghapus seluruh riwayat pesanan?')){localStorage.removeItem('copykuy_orders');renderOrders();$('orderFeedback').textContent='Riwayat pesanan berhasil dihapus.';}
    });
    const params=new URLSearchParams(location.search), pick=params.get('layanan');
    if(pick==='fotokopi')$('orderService').value='Fotokopi hitam putih';
    if(pick==='print')$('orderService').value='Print hitam putih';
    if(pick==='warna')$('orderService').value='Print berwarna';
    updatePreview();renderOrders();
  }
})();