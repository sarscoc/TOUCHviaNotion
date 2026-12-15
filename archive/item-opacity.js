(()=>{'use strict';
 const render=window.archiveFront;if(typeof render!=='function')return;
 const apply=(el,value)=>{if(typeof value!=='number'||!Number.isFinite(value))return;el.style.opacity=String(Math.max(0,Math.min(100,value))/100)};
 window.archiveApplyItemOpacity=apply;
 window.archiveFront=function(character,data,layout){const page=render.call(this,character,data,layout);
   if(layout)for(const el of page.querySelectorAll('.af-stamp[data-layout-key],.af-decoration[data-layout-key]'))apply(el,layout[el.dataset.layoutKey]?.opacity);
   return page;
 };
})();