(function () {
  const width = 500;
  const height = 800;
  const paths = new Map();

  class CharacterRig {
    constructor(view) {
      this.view = view;
      this.parts = structuredClone(window.characterArt[view]);
      this.byId = new Map(this.parts.map(part => [part.id,part]));
      this.sortedParts = [...this.parts].sort((a,b) => a.layer-b.layer);
    }

    reset() {
      this.parts.forEach(({id}, index) => {
        const original = window.characterArt[this.view][index];
        const part = this.byId.get(id);
        part.position = {...original.position};
        part.rotation = 0;
        part.scale = {x:1,y:1};
        part.visible = true;
      });
    }

    matrices() {
      const transforms = new Map();
      const visit = part => {
        if (transforms.has(part.id)) return transforms.get(part.id);
        const {position,pivot,rotation,scale} = part;
        const parent = part.parent ? visit(this.byId.get(part.parent)) : new DOMMatrix();
        const matrix = parent.translate(position.x,position.y)
          .rotate(rotation).scale(scale.x,scale.y).translate(-pivot.x,-pivot.y);
        transforms.set(part.id,matrix);
        return matrix;
      };
      this.parts.forEach(visit);
      return transforms;
    }

    render(canvas, options = {}) {
      const context = canvas.getContext('2d');
      context.setTransform(1,0,0,1,0,0);
      context.clearRect(0,0,canvas.width,canvas.height);
      context.save();
      context.scale(canvas.width/width, canvas.height/height);
      this.paint(context,options);
      context.restore();
    }

    paint(context, options = {}) {
      const transforms = this.matrices();
      context.save();
      context.lineJoin = 'round';
      context.lineCap = 'round';
      for (const part of this.sortedParts) {
        if (!part.visible || (options.only && options.only !== part.id)) continue;
        context.save();
        const {a,b,c,d,e,f} = transforms.get(part.id);
        context.transform(a,b,c,d,e,f);
        context.translate(part.artOffset || 0,0);
        if (part.mirror) {
          context.translate(width,0);
          context.scale(-1,1);
        }
        if (part.dim) context.filter = 'brightness(0.73)';
        for (const {d,fill,stroke,width} of part.paths) {
          if (!paths.has(d)) paths.set(d,new Path2D(d));
          const path = paths.get(d);
          if (fill) {
            context.fillStyle = fill;
            context.fill(path);
          }
          if (stroke) {
            context.strokeStyle = stroke;
            context.lineWidth = width;
            context.stroke(path);
          }
        }
        context.restore();
      }

      if (options.joints || options.bones) {
        const points = new Map(this.parts.map(part => [
          part.id, transforms.get(part.id).transformPoint(new DOMPoint(part.pivot.x,part.pivot.y))
        ]));
        context.lineWidth = 1.7;
        for (const part of this.parts) {
          const point = points.get(part.id);
          if (options.bones && part.parent) {
            const parent = points.get(part.parent);
            context.beginPath();
            context.moveTo(parent.x,parent.y);
            context.lineTo(point.x,point.y);
            context.strokeStyle = '#152c46';
            context.stroke();
          }
          if (options.joints) {
            context.beginPath();
            context.arc(point.x,point.y,part.id===options.selected?6:3.3,0,Math.PI*2);
            context.fillStyle = part.id===options.selected?'#ff8845':'#f4f8ff';
            context.fill();
            context.strokeStyle = '#152c46';
            context.stroke();
          }
        }
      }
      context.restore();
    }

    serialize() {
      const matrices = this.matrices();
      return {schema:'canvas-character-rig',version:1,view:this.view,width,height,
        coordinates:'Shared artboard. Matrix maps authored bind coordinates to posed artboard coordinates.',
        parts:this.parts.map(({paths,mirror,dim,artOffset,...part}) => {
          const {x,y} = part.position;
          const local = new DOMMatrix().translate(x,y).rotate(part.rotation)
            .scale(part.scale.x,part.scale.y).translate(-part.pivot.x,-part.pivot.y);
          const array = ({a,b,c,d,e,f}) => [a,b,c,d,e,f];
          return {...part,localTransform:array(local),worldTransform:array(matrices.get(part.id)),
            artwork:paths.length ? 'layers/'+this.view+'/'+part.id+'.png' : null};
        })};
    }

    png(only) {
      const canvas = document.createElement('canvas');
      canvas.width = width*3;
      canvas.height = height*3;
      this.render(canvas,{only});
      return canvas;
    }
  }

  window.CharacterRig = CharacterRig;
})();

