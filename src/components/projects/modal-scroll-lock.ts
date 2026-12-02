"use client";
let locks=0;
let restore:(()=>void)|null=null;
/** Keep native modal scrolling separate from the document; nested users share one lock. */
export function lockModalDocumentScroll(){
 if(locks++===0){const nodes=[document.documentElement,document.body];const values=nodes.map(node=>({node,value:node.style.getPropertyValue("overflow"),priority:node.style.getPropertyPriority("overflow")}));nodes.forEach(node=>node.style.setProperty("overflow","hidden","important"));restore=()=>values.forEach(({node,value,priority})=>{if(value)node.style.setProperty("overflow",value,priority);else node.style.removeProperty("overflow")})}
 let released=false;return()=>{if(released)return;released=true;if(--locks===0){restore?.();restore=null}};
}
