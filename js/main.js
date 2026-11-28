(function () {
  const get = id => document.getElementById(id);
  const directions = ['front','left','back','right'];
  const rigs = Object.fromEntries(directions.map(name => [name,new CharacterRig(name)]));
  let view = 'front';
  let selected = 'root';
  const current = () => rigs[view];
  const title = id => id.replaceAll('_',' ').replace(/\b\w/g,letter => letter.toUpperCase());

  function draw() {
    current().render(get('character'),{
      joints:get('joints').checked,bones:get('bones').checked,selected
    });
  }

  function inspect() {
    const part = current().byId.get(selected);
    get('part').textContent = title(part.id);
    get('rotation').value = part.rotation;
    get('angle').textContent = part.rotation+'°';
    get('pivot').textContent = 'Bind pivot ('+part.pivot.x+', '+part.pivot.y+')';
    for (const button of get('tree').querySelectorAll('button')) {
      button.setAttribute('aria-current',String(button.dataset.id===selected));
    }
    draw();
  }

  function makeTree() {
    const rig = current();
    const list = get('tree');
    list.replaceChildren();
    function append(part, depth) {
      const name = title(part.id);
      const row = document.createElement('li');
      row.style.paddingLeft = depth*9+'px';
      const button = document.createElement('button');
      button.textContent = name;
      button.dataset.id = part.id;
      button.onclick = () => {selected = part.id; inspect();};
      const visible = document.createElement('input');
      visible.type = 'checkbox';
      visible.checked = part.visible;
      visible.setAttribute('aria-label','Show '+name);
      visible.onchange = () => {part.visible = visible.checked; draw();};
      row.append(button,visible);
      list.append(row);
      rig.parts.filter(child => child.parent===part.id).forEach(child => append(child,depth+1));
    }
    append(rig.parts[0],0);
    inspect();
  }

  const buttons = [...document.querySelectorAll('[data-view]')];
  function selectView(name) {
    if (view === name) return;
    view = name;
    buttons.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.view===name)));
    get('view-label').textContent = title(name)+' view';
    makeTree();
  }
  buttons.forEach(button => {
    button.onclick = () => selectView(button.dataset.view);
  });

  const canvas = get('character');
  let drag;
  canvas.onpointerdown = event => {
    if (drag || !event.isPrimary || event.button !== 0) return;
    drag = {id:event.pointerId,x:event.clientX};
    canvas.setPointerCapture(event.pointerId);
  };
  canvas.onpointermove = event => {
    if (drag?.id !== event.pointerId) return;
    const step = Math.max(38,canvas.getBoundingClientRect().width / 5);
    const turns = Math.trunc((event.clientX-drag.x)/step);
    if (!turns) return;
    drag.x += turns*step;
    const count = directions.length;
    const index = directions.indexOf(view);
    selectView(directions[((index-turns)%count+count)%count]);
  };
  canvas.onlostpointercapture = event => {
    if (drag?.id === event.pointerId) drag = null;
  };
    get('rotation').oninput = event => {
    current().byId.get(selected).rotation = Number(event.target.value);
    inspect();
  };
  get('reset').onclick = () => {current().reset(); makeTree();};
  get('joints').onchange = draw;
  get('bones').onchange = draw;

  function download(name, blob) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = name;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url),1000);
  }

  get('png').onclick = () => {
    const filename = 'goku-'+view+'.png';
    current().png().toBlob(blob => {
      if (blob) download(filename,blob);
    });
  };
  get('json').onclick = () => download(view+'.rig.json',new Blob(
    [JSON.stringify(current().serialize(),null,2)],{type:'application/json'}
  ));
  makeTree();
})();


