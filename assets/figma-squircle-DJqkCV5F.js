(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const t of document.querySelectorAll('link[rel="modulepreload"]'))o(t);new MutationObserver(t=>{for(const r of t)if(r.type==="childList")for(const s of r.addedNodes)s.tagName==="LINK"&&s.rel==="modulepreload"&&o(s)}).observe(document,{childList:!0,subtree:!0});function n(t){const r={};return t.integrity&&(r.integrity=t.integrity),t.referrerPolicy&&(r.referrerPolicy=t.referrerPolicy),t.crossOrigin==="use-credentials"?r.credentials="include":t.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function o(t){if(t.ep)return;t.ep=!0;const r=n(t);fetch(t.href,r)}})();function B({topLeftCornerRadius:i,topRightCornerRadius:e,bottomRightCornerRadius:n,bottomLeftCornerRadius:o,width:t,height:r}){const s={topLeft:-1,topRight:-1,bottomLeft:-1,bottomRight:-1},$={topLeft:i,topRight:e,bottomLeft:o,bottomRight:n};return Object.entries($).sort(([,f],[,u])=>u-f).forEach(([f,u])=>{const c=f,g=A[c],a=Math.min(...g.map(m=>{const l=$[m.corner];if(u===0&&l===0)return 0;const d=s[m.corner],P=m.side==="top"||m.side==="bottom"?t:r;return d>=0?P-s[m.corner]:u/(u+l)*P}));s[c]=a,$[c]=Math.min(u,a)}),{topLeft:{radius:$.topLeft,roundingAndSmoothingBudget:s.topLeft},topRight:{radius:$.topRight,roundingAndSmoothingBudget:s.topRight},bottomLeft:{radius:$.bottomLeft,roundingAndSmoothingBudget:s.bottomLeft},bottomRight:{radius:$.bottomRight,roundingAndSmoothingBudget:s.bottomRight}}}var A={topLeft:[{corner:"topRight",side:"top"},{corner:"bottomLeft",side:"left"}],topRight:[{corner:"topLeft",side:"top"},{corner:"bottomRight",side:"right"}],bottomLeft:[{corner:"bottomRight",side:"bottom"},{corner:"topLeft",side:"left"}],bottomRight:[{corner:"bottomLeft",side:"bottom"},{corner:"topRight",side:"right"}]};function h({cornerRadius:i,cornerSmoothing:e,preserveSmoothing:n,roundingAndSmoothingBudget:o}){let t=(1+e)*i;if(!n){const l=o/i-1;e=Math.min(e,l),t=Math.min(t,o)}const r=90*(1-e),s=Math.sin(M(r/2))*i*Math.sqrt(2),$=(90-r)/2,f=i*Math.tan(M($/2)),u=45*e,c=f*Math.cos(M(u)),g=c*Math.tan(M(u));let a=(t-s-c-g)/3,m=2*a;if(n&&t>o){const l=o-g-s-c,d=l/6,P=l-d;a=Math.min(a,P),m=l-a,t=Math.min(t,o)}return{a:m,b:a,c,d:g,p:t,arcSectionLength:s,cornerRadius:i}}function L({width:i,height:e,topLeftPathParams:n,topRightPathParams:o,bottomLeftPathParams:t,bottomRightPathParams:r}){return`
    M ${i-o.p} 0
    ${y(o)}
    L ${i} ${e-r.p}
    ${b(r)}
    L ${t.p} ${e}
    ${O(t)}
    L 0 ${n.p}
    ${x(n)}
    Z
  `.replace(/[\t\s\n]+/g," ").trim()}function y({cornerRadius:i,a:e,b:n,c:o,d:t,p:r,arcSectionLength:s}){return i?p`
    c ${e} 0 ${e+n} 0 ${e+n+o} ${t}
    a ${i} ${i} 0 0 1 ${s} ${s}
    c ${t} ${o}
        ${t} ${n+o}
        ${t} ${e+n+o}`:p`l ${r} 0`}function b({cornerRadius:i,a:e,b:n,c:o,d:t,p:r,arcSectionLength:s}){return i?p`
    c 0 ${e}
      0 ${e+n}
      ${-t} ${e+n+o}
    a ${i} ${i} 0 0 1 -${s} ${s}
    c ${-o} ${t}
      ${-(n+o)} ${t}
      ${-(e+n+o)} ${t}`:p`l 0 ${r}`}function O({cornerRadius:i,a:e,b:n,c:o,d:t,p:r,arcSectionLength:s}){return i?p`
    c ${-e} 0
      ${-(e+n)} 0
      ${-(e+n+o)} ${-t}
    a ${i} ${i} 0 0 1 -${s} -${s}
    c ${-t} ${-o}
      ${-t} ${-(n+o)}
      ${-t} ${-(e+n+o)}`:p`l ${-r} 0`}function x({cornerRadius:i,a:e,b:n,c:o,d:t,p:r,arcSectionLength:s}){return i?p`
    c 0 ${-e}
      0 ${-(e+n)}
      ${t} ${-(e+n+o)}
    a ${i} ${i} 0 0 1 ${s} -${s}
    c ${o} ${-t}
      ${n+o} ${-t}
      ${e+n+o} ${-t}`:p`l 0 ${-r}`}function M(i){return i*Math.PI/180}function p(i,...e){return i.reduce((n,o,t)=>{const r=e[t];return typeof r=="number"?n+o+r.toFixed(4):n+o+(r??"")},"")}function F({cornerRadius:i=0,topLeftCornerRadius:e,topRightCornerRadius:n,bottomRightCornerRadius:o,bottomLeftCornerRadius:t,cornerSmoothing:r,width:s,height:$,preserveSmoothing:f=!1}){if(e=e??i,n=n??i,t=t??i,o=o??i,e===n&&n===o&&o===t&&t===e){const m=Math.min(s,$)/2,l=Math.min(e,m),d=h({cornerRadius:l,cornerSmoothing:r,preserveSmoothing:f,roundingAndSmoothingBudget:m});return L({width:s,height:$,topLeftPathParams:d,topRightPathParams:d,bottomLeftPathParams:d,bottomRightPathParams:d})}const{topLeft:u,topRight:c,bottomLeft:g,bottomRight:a}=B({topLeftCornerRadius:e,topRightCornerRadius:n,bottomRightCornerRadius:o,bottomLeftCornerRadius:t,width:s,height:$});return L({width:s,height:$,topLeftPathParams:h({cornerSmoothing:r,preserveSmoothing:f,cornerRadius:u.radius,roundingAndSmoothingBudget:u.roundingAndSmoothingBudget}),topRightPathParams:h({cornerSmoothing:r,preserveSmoothing:f,cornerRadius:c.radius,roundingAndSmoothingBudget:c.roundingAndSmoothingBudget}),bottomRightPathParams:h({cornerSmoothing:r,preserveSmoothing:f,cornerRadius:a.radius,roundingAndSmoothingBudget:a.roundingAndSmoothingBudget}),bottomLeftPathParams:h({cornerSmoothing:r,preserveSmoothing:f,cornerRadius:g.radius,roundingAndSmoothingBudget:g.roundingAndSmoothingBudget})})}export{F as g};
