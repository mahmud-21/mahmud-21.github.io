'use strict';
const $ = id => document.getElementById(id);
const create = (tag, content) => {
  const item = document.createElement(tag);
  if (content !== undefined) item.textContent = content;
  return item;
};
const fill = (select, entries) => select.replaceChildren(...entries.map(([value, title]) => new Option(title, value)));
const kinds = Object.entries(lessons).map(([key, lesson]) => [key, lesson.title]);
const options = values => values.map(value => [value, value]);
const makeExample = kind => {
  const lesson = lessons[kind];
  return {
    kind, title: kind==='use'?'Library app':'',
    nodes: lesson.rows.map(([type, name, details = ''], index) => ({id: index + 1, type, name, details})),
    edges: lesson.edges.map(([from,to,type,label]) => ({from: from + 1,to: to + 1,type,label}))
  };
};
const blank = kind => ({kind,title:'',nodes:[],edges:[]});
const namespace = 'http://www.w3.org/2000/svg';
function draw(host, model) {
  const {kind,nodes,edges} = model;
  const add = (tag, attrs, value, parent = svg) => {
    const node = document.createElementNS(namespace, tag);
    Object.entries(attrs).forEach(([name, data]) => node.setAttribute(name, data));
    if (value !== undefined) node.textContent = value;
    parent.append(node);
    return node;
  };
  const svg = document.createElementNS(namespace, 'svg');
  const columnCount = kind === 'sequence' ? Math.max(nodes.length, 1) : 2;
  const width = Math.max(570, columnCount * 153 + 40);
  const height = kind === 'sequence' ? Math.max(160, 105 + edges.length * 43) : Math.max(240, Math.ceil(nodes.length / 2) * 157 + 20);
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label',`${lessons[kind].title} diagram`);
  if (width > 570) svg.style.minWidth = width + 'px';
  add('title',{},lessons[kind].title + ' diagram');
  const defs = add('defs',{});
  const markers = {arrow:'M0 0L10 5L0 10L2 5Z',triangle:'M0 0L10 5L0 10Z',diamond:'M0 5L5 0L10 5L5 10Z'};
  for (const [key,path] of Object.entries(markers)) {
    const marker = add('marker',{id:host.id+'-'+key,viewBox:'0 0 10 10',refX:key==='diamond'?0:10,refY:5,markerWidth:9,markerHeight:9,orient:'auto'},undefined,defs);
    add('path',{d:path,fill:key==='triangle'?'#142229':'#a9e7ce',stroke:'#a9e7ce'},undefined,marker);
  }
  const rect = (x,y,w,h,extra={}) => add('rect',{x,y,width:w,height:h,rx:8,fill:'#1d3537',stroke:'#8ccab6',...extra});
  const txt = (x,y,value,extra={}) => add('text',{x,y,'text-anchor':'middle','font-family':'system-ui,sans-serif','font-size':14,fill:'#f4efe5',...extra},value);
  const fit = (value, max = 23) => value.length > max ? value.slice(0,max-1)+'…' : value;
  const line = (x1,y1,x2,y2,extra={}) => add('line',{x1,y1,x2,y2,stroke:'#a9e7ce','stroke-width':1.5,...extra});
  host.replaceChildren(svg);
  if (!nodes.length) {
    txt(width/2,120,'Add your first element to start drawing.');
    return svg;
  }
  const actors = nodes.filter(node => node.type === 'Actor');
  const goals = nodes.filter(node => node.type === 'Use case');
  const rows = Math.max(actors.length,goals.length,1);
  if (kind === 'use') svg.setAttribute('viewBox',`0 0 ${width} ${Math.max(235,rows*88+52)}`);
  const positions = new Map(nodes.map((node,index) => {
    let point = {x:index%2 ? 410 : 160,y:78+Math.floor(index/2)*157,w:166,h:48};
    if (kind==='state' && nodes.length===3 && nodes[0].type==='Start') point={x:[48,208,440][index],y:120,w:166,h:48};
    if (kind === 'sequence') point = {x:width/(nodes.length+1)*(index+1),y:40,w:133,h:38};
    if (kind === 'use') point = {x:node.type==='Actor'?105:389,y:82+(node.type==='Actor'?actors.indexOf(node):goals.indexOf(node))*88,w:node.type==='Actor'?26:184,h:48,shape:node.type};
    if (kind === 'activity' && nodes.length===6 && nodes.every((entry,i)=>entry.type===lessons.activity.rows[i][0])) point = {x:[285,285,285,142,428,285][index],y:[46,140,234,342,342,452][index],w:166,h:48};
    if (node.type==='Decision') {point.w=148;point.shape='Decision';}
    if (node.type==='Start'||node.type==='End') {point.w=24;point.h=24;}
    if (node.type==='Class') point.h=116;
    return [node.id,point];
  }));
  if (kind === 'use') {
    rect(247,18,283,Math.max(197,rows*88+16),{fill:'#16292d',stroke:'#597972'});
    txt(389,42,fit(model.title||'System',35),{'font-size':12,fill:'#b3c0c8'});
  }
  const edgeMarker = key => `url(#${host.id}-${key})`;
  const markerAttrs = type => {
    if (type==='Association') return {};
    if (type==='Composition') return {'marker-start':edgeMarker('diamond')};
    return {'marker-end':edgeMarker(type==='Generalization'?'triangle':'arrow')};
  };
  const dashed = new Set(['Return','Include','Extend','Dependency']);
  const boxEdge = (point,dx,dy) => {
    const across = Math.abs(dx)/(point.w/2), down = Math.abs(dy)/(point.h/2);
    if(point.shape==='Use case')return 1/Math.hypot(across,down);
    if(point.shape==='Decision')return 1/(across+down);
    return 1/Math.max(across,down);
  };
  if (kind==='sequence') for (const {x} of positions.values()) line(x,59,x,height-16,{'stroke-dasharray':'5 5',stroke:'#6d9090'});
  edges.forEach((edge,index) => {
    const a=positions.get(edge.from), b=positions.get(edge.to);
    const attrs = {...markerAttrs(edge.type),'stroke-dasharray':dashed.has(edge.type)?'6 4':'none'};
    if (kind==='sequence') {
      const y=88+index*43;
      line(a.x,y,b.x,y,attrs);
      txt((a.x+b.x)/2,y-7,fit(edge.label||edge.type),{'font-size':11,fill:'#f2c882'});
      return;
    }
    const dx=b.x-a.x,dy=b.y-a.y;
    const start=boxEdge(a,dx,dy), end=boxEdge(b,dx,dy);
    const opposite=edges.some(other=>other.from===edge.to&&other.to===edge.from);
    const offset=opposite?(dx!==0?Math.sign(dx):Math.sign(dy))*9:0;
    const shiftX=dx===0?offset:0, shiftY=dx===0?0:offset;
    line(a.x+dx*start+shiftX,a.y+dy*start+shiftY,b.x-dx*end+shiftX,b.y-dy*end+shiftY,attrs);
    const label = edge.type==='Include'||edge.type==='Extend' ? `«${edge.type.toLowerCase()}»${edge.label?' '+edge.label:''}` : edge.label;
    if(label) txt((a.x+b.x)/2+shiftX,(a.y+b.y)/2+shiftY-5,fit(kind==='activity'?'['+label+']':label),{'font-size':11,fill:'#f2c882','paint-order':'stroke',stroke:'#142229','stroke-width':4});
  });
  nodes.forEach(node => {
    const {x,y,w,h}=positions.get(node.id);
    const circle=(cy,r,extra={})=>add('circle',{cx:x,cy,r,fill:'#a9e7ce',...extra});
    switch(node.type){
      case 'Start': circle(y,8); return;
      case 'End': circle(y,12,{fill:'#142229',stroke:'#a9e7ce','stroke-width':2});circle(y,7);return;
      case 'Actor':
        circle(y-20,7,{fill:'none',stroke:'#a9e7ce'});line(x,y-13,x,y+6);line(x-13,y-6,x+13,y-6);line(x,y+6,x-10,y+18);line(x,y+6,x+10,y+18);txt(x,y+39,fit(node.name));return;
      case 'Use case':
        add('ellipse',{cx:x,cy:y,rx:w/2,ry:h/2,fill:'#1d3537',stroke:'#8ccab6'});break;
      case 'Decision':
        add('polygon',{points:`${x-w/2},${y} ${x},${y-h/2} ${x+w/2},${y} ${x},${y+h/2}`,fill:'#1d3537',stroke:'#8ccab6'});break;
      case 'Class': {
        rect(x-w/2,y-h/2,w,h,{rx:0});
        line(x-w/2,y-29,x+w/2,y-29,{stroke:'#597972'});line(x-w/2,y+12,x+w/2,y+12,{stroke:'#597972'});
        txt(x,y-38,fit(node.name,19),{'font-weight':700});
        const entries=node.details.split('\n').filter(Boolean);
        [entries.filter(entry=>!entry.includes('(')),entries.filter(entry=>entry.includes('('))].forEach((group,i)=>{
          group.slice(0,2).forEach((entry,j)=>txt(x-w/2+7,y-13+i*41+j*15,fit(entry,23),{'text-anchor':'start','font-size':11}));
        });
        return;
      }
      default: rect(x-w/2,y-h/2,w,h);
    }
    txt(x,y+5,fit(node.name,node.type==='Decision'?15:20),{'font-weight':650});
  });
  return svg;
}
const summarize = model => [
  ...model.nodes.map(node=>`${node.type} “${node.name}”${node.details?' ('+node.details.replaceAll('\n',', ')+')':''}`),
  ...model.edges.map((edge,index)=>`${model.kind==='sequence'?index+1+'. ':''}${model.nodes.find(n=>n.id===edge.from).name} → ${model.nodes.find(n=>n.id===edge.to).name} · ${edge.type}${edge.label?' (“'+edge.label+'”)':''}`)
];
function readModel(value) {
  if (!value || !Object.hasOwn(lessons,value.kind) || !Array.isArray(value.nodes) || !Array.isArray(value.edges) || value.nodes.length>20 || value.edges.length>30) throw Error('Choose a UML Studio JSON file with up to 20 elements and 30 connections.');
  const lesson=lessons[value.kind], ids=new Set();
  const nodes=value.nodes.map(node=>{
    if (!node || !Number.isSafeInteger(node.id) || node.id<1 || node.id>1000000000 || ids.has(node.id) || !lesson.types.includes(node.type) || typeof node.name!=='string' || !node.name.trim() || node.name.length>55 || typeof node.details!=='string' || node.details.length>240) throw Error('An element in this file has an invalid name, type or ID.');
    ids.add(node.id);
    return {id:node.id,type:node.type,name:node.name,details:node.details};
  });
  const edges=value.edges.map(edge=>{
    if (!edge || !ids.has(edge.from) || !ids.has(edge.to) || edge.from===edge.to || !lesson.links.includes(edge.type) || typeof edge.label!=='string' || edge.label.length>55) throw Error('A connection in this file has an invalid endpoint, type or label.');
    return {from:edge.from,to:edge.to,type:edge.type,label:edge.label};
  });
  return {kind:value.kind,title:typeof value.title==='string'?value.title.slice(0,55):'',nodes,edges};
}
const notify = text => { $('status').textContent=text; };
const panels=['learn','build','read','spring'];
function openPanel(panel, scroll=true) {
  panels.forEach(id=>{ $(id).hidden=id!==panel; });
  document.querySelectorAll('.tabs button').forEach(button=>button.setAttribute('aria-pressed',button.dataset.go===panel));
  if(scroll) $(panel).scrollIntoView({block:'start'});
}
document.querySelectorAll('[data-go]').forEach(button=>button.onclick=()=>openPanel(button.dataset.go));
function disclosure(title,body) {
  const details=create('details');
  details.append(create('summary',title),create('p',body));
  return details;
}
let selected='use';
function teach(kind) {
  selected=kind;
  const lesson=lessons[kind];
  for(const button of $('topics').children) button.setAttribute('aria-pressed',button.dataset.kind===kind);
  const bangla=create('p',lesson.bangla);
  bangla.lang='bn';
  $('lesson').replaceChildren(create('h3',lesson.question),create('p',lesson.simple),bangla,
    disclosure('Read the symbols',lesson.symbols),disclosure('Exam-ready definition',lesson.formal),disclosure(...lesson.quiz));
  $('example-title').textContent=lesson.title+' diagram';
  $('example-caption').textContent=lesson.story;
  draw($('example'),makeExample(kind));
}
for(const [key,title] of kinds){
  const button=create('button',title);
  button.dataset.kind=key;
  button.onclick=()=>teach(key);
  $('topics').append(button);
}
teach(selected);
draw($('hero-diagram'),makeExample('use'));
$('spring-lessons').replaceChildren(...springLessons.map(([title,body])=>disclosure(title,body)));
fill($('kind'),kinds);
fill($('read-kind'),kinds);

let model=blank('use'), history=[], staged=null, step=0, nodeEdit=null, edgeEdit=null;
try { const saved=localStorage.getItem('uml-studio-v1'); if(saved) model=readModel(JSON.parse(saved)); } catch {}
function commit(next) {
  history.push(model);
  if(history.length>60) history.shift();
  model=next;
  refresh();
}
function resetForms() {
  nodeEdit=null;
  edgeEdit=null;
  $('node-form').reset();
  $('edge-form').reset();
}
function listItem(text, edit, remove) {
  const li=create('li'), editButton=create('button','Edit'), removeButton=create('button','Remove');
  editButton.onclick=edit;
  removeButton.onclick=remove;
  editButton.setAttribute('aria-label','Edit '+text);
  removeButton.setAttribute('aria-label','Remove '+text);
  li.append(create('span',text),editButton,removeButton);
  return li;
}
const nameOf=id=>model.nodes.find(node=>node.id===id).name;
function refresh() {
  const lesson=lessons[model.kind];
  $('kind').value=model.kind;
  $('system-name-label').hidden=model.kind!=='use';
  $('system-name').value=model.title;
  fill($('shape'),options(lesson.types));
  fill($('relation'),options(lesson.links));
  const endpoints=model.nodes.map(({id,name})=>[id,name]);
  fill($('from'),endpoints);
  fill($('to'),endpoints);
  if(endpoints.length>1) $('to').selectedIndex=1;
  $('edge-save').disabled=endpoints.length<2;
  $('undo').disabled=!history.length;
  $('nodes').replaceChildren(...model.nodes.map(node=>listItem(node.name,()=>{
    nodeEdit=node.id;
    $('name').value=node.name;$('shape').value=node.type;$('details').value=node.details;
    updateForms();$('name').focus();
  },()=>{
    staged=null;resetForms();
    commit({...model,nodes:model.nodes.filter(other=>other.id!==node.id),edges:model.edges.filter(edge=>edge.from!==node.id&&edge.to!==node.id)});
  })));
  $('edges').replaceChildren(...model.edges.map((edge,index)=>listItem(`${nameOf(edge.from)} → ${nameOf(edge.to)} · ${edge.label||edge.type}`,()=>{
    edgeEdit=index;
    $('from').value=edge.from;$('to').value=edge.to;$('relation').value=edge.type;$('edge-label').value=edge.label;
    updateForms();$('edge-label').focus();
  },()=>{
    staged=null;resetForms();
    commit({...model,edges:model.edges.filter((_,i)=>i!==index)});
  })));
  draw($('workspace'),model);
  $('diagram-text').textContent=summarize(model).join('\n');
  $('svg').disabled=!model.nodes.length;
  $('json').disabled=!model.nodes.length;
  try {localStorage.setItem('uml-studio-v1',JSON.stringify(model));} catch {}
  updateForms();
  showGuide();
}
function updateForms(){
  $('members').hidden=$('shape').value!=='Class';
  $('node-save').textContent=nodeEdit===null?'Add element':'Save element';
  $('edge-save').textContent=edgeEdit===null?'Add connection':'Save connection';
  $('cancel-node').hidden=nodeEdit===null;
  $('cancel-edge').hidden=edgeEdit===null;
}
$('shape').onchange=updateForms;
$('cancel-node').onclick=()=>{nodeEdit=null;$('node-form').reset();updateForms();};
$('cancel-edge').onclick=()=>{edgeEdit=null;$('edge-form').reset();if(model.nodes.length>1)$('to').selectedIndex=1;updateForms();};
$('node-form').onsubmit=event=>{
  event.preventDefault();
  const name=$('name').value.trim(),type=$('shape').value;
  if(!name){notify('Enter an element name.');return;}
  if(nodeEdit===null&&model.nodes.length>=20){notify('This editor supports up to 20 elements.');return;}
  const nextId=Array.from({length:21},(_,i)=>i+1).find(id=>!model.nodes.some(item=>item.id===id));
  const node={id:nodeEdit??nextId,type,name,details:type==='Class'?$('details').value.trim():''};
  const nodes=nodeEdit===null?[...model.nodes,node]:model.nodes.map(item=>item.id===node.id?node:item);
  staged=null;resetForms();commit({...model,nodes});notify('Element saved.');
};
$('edge-form').onsubmit=event=>{
  event.preventDefault();
  const from=Number($('from').value),to=Number($('to').value);
  if(!from||!to||from===to){notify('Choose two different elements.');return;}
  if(edgeEdit===null&&model.edges.length>=30){notify('This editor supports up to 30 connections.');return;}
  const edge={from,to,type:$('relation').value,label:$('edge-label').value.trim()};
  const edges=edgeEdit===null?[...model.edges,edge]:model.edges.map((item,i)=>i===edgeEdit?edge:item);
  staged=null;resetForms();commit({...model,edges});notify('Connection saved.');
};
function showGuide(){
  const host=$('guide');
  host.hidden=!staged;
  if(!staged)return;
  const total=staged.nodes.length+staged.edges.length;
  const title=create('h3',step===total?'Example complete':`Step ${step+1} of ${total}`);
  const text=step<staged.nodes.length
    ? `Add ${staged.nodes[step].name} as ${staged.nodes[step].type.toLowerCase()}. ${lessons[staged.kind].prompts[0]}`
    : step<total
      ? `Draw ${summarize(staged)[step]}. Follow the connection on the drawing as it appears.`
      : 'Try editing a name or connection, then save your diagram.';
  const next=create('button',step===total?'Finish':'Draw this step →');
  next.className='primary';
  next.onclick=()=>{
    if(step===total){staged=null;showGuide();return;}
    step++;
    commit({...staged,nodes:staged.nodes.slice(0,step),edges:staged.edges.slice(0,Math.max(0,step-staged.nodes.length))});
    $('guide').querySelector('button').focus({preventScroll:true});
  };
  host.replaceChildren(title,create('p',text),next);
}
function start(kind){
  resetForms();staged=makeExample(kind);step=0;commit(blank(kind));openPanel('build');
}
$('use-example').onclick=()=>start(selected);
$('spring-build').onclick=()=>start('sequence');
$('start').onclick=()=>start(model.kind);
function clear(kind){staged=null;resetForms();commit(blank(kind));}
$('system-name').onchange=()=>{staged=null;resetForms();commit({...model,title:$('system-name').value.trim()});};
$('kind').onchange=()=>clear($('kind').value);
$('blank').onclick=()=>clear(model.kind);
$('undo').onclick=()=>{if(history.length){staged=null;resetForms();model=history.pop();refresh();notify('Previous drawing restored.');}};
function download(name,value,type){
  const url=URL.createObjectURL(new Blob([value],{type}));
  const link=create('a');link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$('json').onclick=()=>download('uml-'+model.kind+'.json',JSON.stringify(model,null,2),'application/json');
$('svg').onclick=()=>download('uml-'+model.kind+'.svg',new XMLSerializer().serializeToString($('workspace').firstChild),'image/svg+xml');

let imported=null, imageUrl=null, uploadVersion=0;
function explain(){
  const lesson=lessons[imported?.kind??$('read-kind').value];
  const questions=create('ol');
  questions.append(...lesson.prompts.map(prompt=>create('li',prompt)));
  $('walkthrough').replaceChildren(create('h3',lesson.title+' walkthrough'),create('p',lesson.symbols),questions);
  $('import-preview').hidden=!imported;
  if(!imported)return;
  draw($('import-preview'),imported);
  const description=create('ol');
  description.append(...summarize(imported).map(item=>create('li',item)));
  const edit=create('button','Open in editor →');
  edit.onclick=()=>{staged=null;resetForms();commit(imported);openPanel('build');};
  $('walkthrough').append(create('h3','What your file contains'),description,edit);
}
$('read-kind').onchange=explain;
$('upload').onchange=async event=>{
  const version=++uploadVersion;
  const file=event.target.files[0];
  if(imageUrl)URL.revokeObjectURL(imageUrl);
  imageUrl=null;imported=null;$('reference').hidden=true;$('reference').removeAttribute('src');explain();
  if(!file)return;
  try{
    if(file.size>10*1024*1024)throw Error('Choose a file under 10 MB.');
    if(/\.json$/i.test(file.name)){
      const contents=await file.text();
      if(version!==uploadVersion)return;
      imported=readModel(JSON.parse(contents));
      $('read-kind').value=imported.kind;
      explain();notify('Diagram loaded.');
    }else{
      if(!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Choose JSON, PNG, JPEG or WebP.');
      imageUrl=URL.createObjectURL(file);
      $('reference').onerror=()=>{ $('reference').hidden=true;notify('This image could not be opened.'); };
      $('reference').src=imageUrl;$('reference').hidden=false;notify('Image loaded. Choose its diagram type to follow the questions.');
    }
  }catch(error){if(version!==uploadVersion)return;notify(error instanceof SyntaxError?'This file does not contain valid JSON.':error.message);}
};
function parseSequence(source){
  const rows=source.split(/\r?\n/).map(line=>line.trim()).filter(line=>line&&!line.startsWith('%%'));
  if(rows.shift()!=='sequenceDiagram')throw Error('Start the text with sequenceDiagram.');
  const result=blank('sequence'), participants=new Map();
  const getId=(key,name=key)=>{
    if(!participants.has(key)){
      const node={id:result.nodes.length+1,type:'Participant',name,details:''};
      participants.set(key,node);
      result.nodes.push(node);
    }
    return participants.get(key).id;
  };
  rows.forEach((row,index)=>{
    const declaration=row.match(/^(?:participant|actor)\s+(\w+)(?:\s+as\s+(.+))?$/);
    if(declaration){
      const [,key,alias]=declaration;
      getId(key);
      if(alias)participants.get(key).name=alias;
      return;
    }
    const message=row.match(/^(\w+)\s*(-->>|->>|-->|->)\s*(\w+)\s*:\s*(.+)$/);
    if(!message)throw Error('Unsupported Mermaid statement '+(index+1)+' after the header. Use participants and message arrows.');
    const [,from,arrow,to,label]=message;
    result.edges.push({from:getId(from),to:getId(to),type:arrow.startsWith('--')?'Return':'Call',label});
  });
  if(!result.nodes.length)throw Error('Add a participant or a message.');
  return readModel(result);
}
$('text-import').onsubmit=event=>{
  event.preventDefault();
  try{
    const parsed=parseSequence($('mermaid').value);
    uploadVersion++;
    if(imageUrl)URL.revokeObjectURL(imageUrl);
    imageUrl=null;
    $('reference').hidden=true;
    $('reference').removeAttribute('src');
    $('upload').value='';
    imported=parsed;
    $('read-kind').value=parsed.kind;
    explain();
    notify('Sequence diagram loaded.');
  }catch(error){notify(error.message);}
};
refresh();
explain();
'use strict';
/* quality.js – design-review layer for UML Studio.
   Reads the shared `model` from studio.js; never mutates it.
   1. checkModel(): rule-based model validation (like a design review)
   2. toPlantUML(): export the drawing as text, so it can be version-controlled
   3. Ctrl/Cmd+Z undo */
const checkModel = m => {
  const issues = [], names = m.nodes.map(n => n.name.trim().toLowerCase());
  const out = n => m.edges.filter(e => e.from === n.id), into = n => m.edges.filter(e => e.to === n.id);
  const count = t => m.nodes.filter(n => n.type === t).length;
  if (!m.nodes.length) return issues;
  new Set(names.filter((n, i) => names.indexOf(n) !== i)).forEach(n => issues.push(`Duplicate element name “${n}”. Names should identify one element.`));
  m.nodes.filter(n => !out(n).length && !into(n).length && m.nodes.length > 1)
    .forEach(n => issues.push(`“${n.name}” has no connections.`));
  if (m.kind === 'use') {
    m.nodes.filter(n => n.type === 'Use case' && !into(n).some(e => e.type === 'Association' && m.nodes.find(x => x.id === e.from).type === 'Actor') && !into(n).some(e => ['Include', 'Extend'].includes(e.type)))
      .forEach(n => issues.push(`Use case “${n.name}” is not linked to any actor.`));
    if (!count('Actor')) issues.push('A use case diagram needs at least one actor.');
  }
  if (m.kind === 'class') {
    m.nodes.filter(n => !/^[A-Z]/.test(n.name)).forEach(n => issues.push(`Class “${n.name}” should start with a capital letter (UML naming convention).`));
    m.nodes.filter(n => !n.details.trim()).forEach(n => issues.push(`Class “${n.name}” has no attributes or operations.`));
  }
  if (m.kind === 'activity' || m.kind === 'state') {
    if (count('Start') !== 1) issues.push('Exactly one Start node is expected.');
    if (!count('End') && m.kind === 'activity') issues.push('Add an End node so the flow terminates.');
  }
  if (m.kind === 'activity') m.nodes.filter(n => n.type === 'Decision').forEach(n => {
    if (out(n).length < 2) issues.push(`Decision “${n.name}” needs at least two outgoing branches.`);
    if (out(n).some(e => !e.label)) issues.push(`Label every branch of decision “${n.name}” with a guard condition.`);
  });
  if (m.kind === 'state') m.edges.filter(e => m.nodes.find(n => n.id === e.from).type !== 'Start' && !e.label)
    .forEach(e => issues.push('A transition is missing its triggering event.'));
  if (m.kind === 'sequence' && m.edges.length && m.edges[0].type === 'Return') issues.push('The first message should be a call, not a return.');
  return issues;
};

const toPlantUML = m => {
  const id = n => 'N' + n.id, find = i => m.nodes.find(n => n.id === i), q = s => s.replaceAll('"', "'");
  const L = ['@startuml'];
  const end = n => (n.type === 'Start' || n.type === 'End') ? '[*]' : id(n);
  m.nodes.forEach(n => {
    if (n.type === 'Actor') L.push(`actor "${q(n.name)}" as ${id(n)}`);
    else if (n.type === 'Use case') L.push(`usecase "${q(n.name)}" as ${id(n)}`);
    else if (n.type === 'Participant') L.push(`participant "${q(n.name)}" as ${id(n)}`);
    else if (n.type === 'Class') L.push(`class "${q(n.name)}" as ${id(n)} {`, ...n.details.split('\n').filter(Boolean).map(d => '  ' + d), '}');
    else if (n.type === 'Action' || n.type === 'State') L.push(`state "${q(n.name)}" as ${id(n)}`);
    else if (n.type === 'Decision') L.push(`state "${q(n.name)}" as ${id(n)} <<choice>>`);
  });
  const arrows = {Association: '--', Call: '->', Return: '-->', Flow: '-->', Transition: '-->', Include: '..>', Extend: '..>', Dependency: '..>', Generalization: '--|>', Composition: '*--'};
  m.edges.forEach(e => {
    const a = find(e.from), b = find(e.to);
    const tag = ['Include', 'Extend'].includes(e.type) ? `<<${e.type.toLowerCase()}>>` : e.label;
    L.push(`${end(a)} ${arrows[e.type]} ${end(b)}${tag ? ' : ' + q(tag) : ''}`);
  });
  return L.concat('@enduml').join('\n');
};

const host = document.getElementById('diagram-text');
const panel = document.createElement('div');
panel.id = 'checks'; panel.className = 'checks';
host.after(panel);
const puml = document.createElement('button');
puml.textContent = 'Export PlantUML';
document.getElementById('json').after(puml);
puml.onclick = () => {
  const url = URL.createObjectURL(new Blob([toPlantUML(model)], {type: 'text/plain'}));
  const a = Object.assign(document.createElement('a'), {href: url, download: `uml-${model.kind}.puml`});
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
};
const render = () => {
  const issues = checkModel(model), ok = model.nodes.length && !issues.length;
  puml.disabled = !model.nodes.length;
  panel.replaceChildren();
  if (!model.nodes.length) return;
  const h = document.createElement('h3');
  h.textContent = ok ? 'Design review: no issues found' : `Design review: ${issues.length} suggestion${issues.length > 1 ? 's' : ''}`;
  panel.append(h);
  if (!ok) { const ul = document.createElement('ul'); issues.forEach(t => ul.append(Object.assign(document.createElement('li'), {textContent: t}))); panel.append(ul); }
  panel.dataset.state = ok ? 'ok' : 'warn';
};
new MutationObserver(render).observe(host, {childList: true, characterData: true, subtree: true});
render();
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
    e.preventDefault(); const u = document.getElementById('undo'); if (!u.disabled) u.click();
  }
});
