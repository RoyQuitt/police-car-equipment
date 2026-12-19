// Renders the filled form as a PNG, laid out like the paper form (RTL).
async function renderFormImage(f, GROUPS, carSvg, fmt){
  const S=2, W=1100, M=40, FONT='system-ui,-apple-system,"Segoe UI",Arial,sans-serif';
  const colG=170, colN=400, colS=70, colT=W-2*M-colG-colN-colS;
  const xR=W-M, xG=xR-colG, xN=xG-colN, xS=xN-colS, xT=M; // right edges of: group|name|status|notes
  const meas=document.createElement('canvas').getContext('2d');
  const wrap=(ctx,text,maxW,font)=>{
    ctx.font=font;ctx.direction='rtl';
    const out=[];
    for(const para of String(text||'').split('\n')){
      let line='';
      for(const w of para.split(/\s+/).filter(Boolean)){
        const t=line?line+' '+w:w;
        if(ctx.measureText(t).width>maxW&&line){out.push(line);line=w}else line=t;
      }
      out.push(line);
    }
    return out;
  };
  const F=(px,b)=>`${b?'bold ':''}${px}px ${FONT}`;
  const LH=26;
  // layout rows
  const rows=[];
  GROUPS.forEach((g,gi)=>g.items.forEach((name,ii)=>{
    const id=gi+'-'+ii;
    const nl=wrap(meas,name,colN-20,F(20,true)), tl=wrap(meas,f.notes[id]||'',colT-20,F(18));
    rows.push({gi,name:nl,note:tl,st:f.items[id]||'',h:Math.max(46,Math.max(nl.length,tl.length)*LH+16)});
  }));
  const cmt=wrap(meas,f.comments||'',W-2*M-20,F(20));
  const warn=wrap(meas,'על כל חוסר / אובדן / מכה חדשה ברכב יש לעדכן את ראש המשמרת טרם היציאה לשטח למען הסר ספק! באחריות קצין היחידה / ראש המשמרת לעדכן ע"י קש"ק על פערים בזמן אמת.',W-2*M,F(19,true));
  const carH=190;
  const headH=150, hdr1=48, hdr2=46;
  const tableH=hdr1+hdr2+rows.reduce((n,r)=>n+r.h,0);
  const H=headH+tableH+30+36+Math.max(1,cmt.length)*LH+20+warn.length*LH+20+carH+30;
  const c=document.createElement('canvas');c.width=W*S;c.height=H*S;
  const ctx=c.getContext('2d');ctx.scale(S,S);ctx.direction='rtl';
  ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#000';ctx.strokeStyle='#000';ctx.lineWidth=1.5;
  const text=(t,x,y,font,align='right',color='#000')=>{ctx.font=font;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.direction='rtl';ctx.fillText(t,x,y)};
  // title + top fields
  text('סיור גלילות',W/2,40,F(40,true),'center');
  text('מס\' ניידת: ',xR,100,F(26,true));
  ctx.font=F(26,true);const lw=ctx.measureText('מס\' ניידת: ').width;
  text(f.car||'',xR-lw-10,100,F(26));
  ctx.beginPath();ctx.moveTo(xR,112);ctx.lineTo(xR-lw-170,112);ctx.stroke();
  const dt=new Date(f.created),d='\u200E'+dt.toLocaleDateString('he-IL')+'  '+dt.toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'});
  text('תאריך: ',W/2-10,100,F(26,true));
  ctx.font=F(26,true);const dw=ctx.measureText('תאריך: ').width;
  text(d,W/2-10-dw-10,100,F(26));
  ctx.beginPath();ctx.moveTo(W/2-10,112);ctx.lineTo(M+30,112);ctx.stroke();
  // table header
  let y=headH;
  const gray='#a8a8a8',lightGray='#d9d9d9';
  const cell=(x1,x2,y1,h,fill)=>{ if(fill){ctx.fillStyle=fill;ctx.fillRect(x2,y1,x1-x2,h)} ctx.strokeStyle='#000';ctx.strokeRect(x2,y1,x1-x2,h)};
  cell(xR,xG,y,hdr1,gray);text('יח"ס: '+(f.unit||''),xR-10,y+hdr1/2,F(20,true));
  cell(xG,xS,y,hdr1,gray);text('ראש צוות + שותף: '+(f.crew||''),xG-10,y+hdr1/2,F(20,true));
  cell(xS,xT,y,hdr1,gray);text('קוד קריאה: '+(f.callcode||''),xS-10,y+hdr1/2,F(20,true));
  y+=hdr1;
  cell(xR,xG,y,hdr2,gray);text('קבוצת הפריט',(xR+xG)/2,y+hdr2/2,F(21,true),'center');
  cell(xG,xN,y,hdr2,gray);text('שם הפריט',(xG+xN)/2,y+hdr2/2,F(21,true),'center');
  cell(xN,xS,y,hdr2,gray);text('מצב',(xN+xS)/2,y+hdr2/2,F(21,true),'center');
  cell(xS,xT,y,hdr2,gray);text('הערות',(xS+xT)/2,y+hdr2/2,F(21,true),'center');
  y+=hdr2;
  // rows
  let gStart=0;
  rows.forEach((r,i)=>{
    const miss=r.st==='bad';
    cell(xG,xN,y,r.h,miss?'#fde2e2':null);
    cell(xN,xS,y,r.h,miss?'#fde2e2':null);
    cell(xS,xT,y,r.h,miss?'#fde2e2':null);
    r.name.forEach((l,k)=>text(l,xG-10,y+r.h/2-(r.name.length-1)*LH/2+k*LH,F(20,true)));
    const sym=r.st==='ok'?'✓':r.st==='bad'?'✗':'';
    text(sym,(xN+xS)/2,y+r.h/2,F(28,true),'center',r.st==='ok'?'#15803d':'#b91c1c');
    r.note.forEach((l,k)=>text(l,xS-10,y+r.h/2-(r.note.length-1)*LH/2+k*LH,F(18)));
    r.y=y;y+=r.h;
  });
  // merged group cells
  GROUPS.forEach((g,gi)=>{
    const rs=rows.filter(r=>r.gi===gi);if(!rs.length)return;
    const y1=rs[0].y,h=rs.reduce((n,r)=>n+r.h,0);
    cell(xR,xG,y1,h,gray);
    const lines=wrap(meas,g.t,colG-20,F(21,true));
    lines.forEach((l,k)=>text(l,(xR+xG)/2,y1+h/2-(lines.length-1)*LH/2+k*LH,F(21,true),'center'));
  });
  y+=30;
  // comments
  text('הערות:',xR,y+10,F(26,true));y+=36;
  ctx.strokeStyle='#999';ctx.strokeRect(M,y-6,W-2*M,Math.max(1,cmt.length)*LH+16);ctx.strokeStyle='#000';
  cmt.forEach((l,k)=>text(l,xR-10,y+8+k*LH+LH/2-6,F(20)));
  y+=Math.max(1,cmt.length)*LH+30;
  warn.forEach((l,k)=>text(l,xR,y+k*LH,F(19,true),'right','#b91c1c'));
  y+=warn.length*LH+20;
  // cars: right-side drawing on the left of the page, left-side drawing on the right (as on the paper form)
  const draw=async(side,x)=>{
    const marks=f.marks[side].map(m=>`<circle cx="${m.x}" cy="${m.y}" r="9" fill="#b91c1c" fill-opacity=".8" stroke="#fff" stroke-width="2"/>`).join('');
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 140" width="600" height="280">${carSvg(side)}${marks}</svg>`;
    const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
    await img.decode();
    ctx.drawImage(img,x,y,380,carH-20);
    text(side==='right'?'ימין':'שמאל',side==='right'?x+300:x+50,y+carH-8,F(22,true),'center');
  };
  await draw('right',M+20);
  await draw('left',W-M-400);
  return c;
}
