/* Checks relationships that JSON Schema cannot express. */
module.exports = function validateClinicalContent(content) {
  const fail = (context, reason) => {throw new Error(context+': '+reason)};
  function unique(items, context) {
    if(new Set(items.map(item=>item.id)).size!==items.length)fail(context,'duplicate ID');
  }
  if(content.schemaVersion!=='1.0.0'||!Array.isArray(content.modules))fail('Clinical package','unknown schema version or missing modules');
  unique(content.modules,'Clinical package');
  for(const module of content.modules) {
    if(!['draft','reviewed'].includes(module.reviewStatus))fail(module.id,'missing review status');
    for(const stage of ['learn','model','practice','apply','transfer'])if(!module.lessons?.[stage])fail(module.id,'missing '+stage+' lesson');
    if(!Array.isArray(module.language)||!module.language.length)fail(module.id,'missing language prompts');
    if(module.organiser==='semantic-hierarchy') {
      unique(module.examples,module.id);
      for(const example of module.examples) {
        const context=module.id+'/'+example.id;
        unique(example.nodes,context);
        const nodes=new Map(example.nodes.map(item=>[item.id,item]));
        if(!example.nodes.some(item=>item.parent===null))fail(context,'no root categories');
        for(const item of example.nodes) {
          if(item.parent===null&&item.kind!=='category')fail(context,'top-level nodes must be categories');
          if(item.parent!==null&&item.kind==='category')fail(context,'use subcategory or example below a category');
          const seen=new Set([item.id]);
          let parent=item.parent;
          while(parent!==null) {
            if(seen.has(parent))fail(context,'cyclic branch');
            const next=nodes.get(parent);
            if(!next||next.kind==='example')fail(context,'invalid parent '+parent);
            seen.add(parent);parent=next.parent;
          }
        }
        for(const id of example.practiceOmit) {
          if(!nodes.has(id)||example.nodes.some(item=>item.parent===id)) fail(context,'practice omissions must be leaf nodes');
        }
      }
    } else if(module.organiser==='classification-board') {
      unique(module.items,module.id);
      for(const set of ['model','practice','apply'])if(!module.items.some(item=>item.set===set))fail(module.id,'missing '+set+' cards');
    } else if(module.organiser==='attribute-web') {
      unique(module.variations,module.id);
      for(const variation of module.variations)if(variation.attributes.length!==8)fail(module.id,'attribute webs need eight spokes');
    } else fail(module.id,'organiser not supported');
  }
};
