// ==UserScript==
// @name         Lumao小助手ᗜ×ᗜ
// @namespace    local.choyi.lumao.helper
// @version      1.0.0
// @author       Choyi
// @description  Lumeow 助手：数据总览、账号管理与账单速览、角色总览、人设面具按角色分组管理、世界书管理与记忆区双模式。作者 Choyi，禁止二传二改，仅限交流学习使用。
// @match        https://www.lumao.chat/*
// @match        https://lumao.chat/*
// @match        https://www.lumeow-ai.com/*
// @match        https://lumeow-ai.com/*
// @match        https://www.lumiao.ai/*
// @match        https://lumiao.ai/*
// @match        https://www.lumao.plus/*
// @match        https://lumao.plus/*
// @match        https://www.lumao.world/*
// @match        https://lumao.world/*
// @grant        unsafeWindow
// @grant        GM_info
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM.getValue
// @grant        GM.setValue
// @grant        GM.deleteValue
// @run-at       document-start
// @noframes
// ==/UserScript==
// 作者：Choyi | 禁止二传二改，仅限交流学习使用
(function(){'use strict';const W=typeof unsafeWindow!=='undefined'?unsafeWindow:window;const SCRIPT_NAME='Lumao小助手ᗜ×ᗜ';const SCRIPT_VERSION=(typeof GM_info!=='undefined'&&GM_info?.script?.version)
?String(GM_info.script.version)
:'1.0.0';const DISPLAY_VERSION=`v${SCRIPT_VERSION}`;const HOOK_FLAG='__lmhNetworkHookedV100R5';const BRIDGE_EVENT_TYPE='__LMH_PAGE_BRIDGE_V100R5__';const sleep=(ms)=>new Promise((r)=>setTimeout(r,ms));function computeDefaultApiOrigin(){try{const h=String(location.hostname||'www.lumao.chat').replace(/^www\./i,'');return`https://api.${h}`;}catch(_){return'https://api.lumao.chat';}
}
let apiOrigin=computeDefaultApiOrigin();let authToken='';let currentAccountUid='';let pageBridgeStatus='pending';let uiReady=false;const SCRIPT_CHANGELOG=[{version:'1.0.0',date:'2026-12-16',added:['数据总览（关注作者、角色卡数量、隐藏数量）与侧边吸附入口','账号管理（大小号快捷切换、三档会员共存展示、账单速览与即时扣费提醒）','角色总览（收藏/聊过/隐藏筛选与按作者查看）','人设面具管理（共享面具、面具暂存处、按角色分组与免刷新切换）','世界书管理（我的世界书母本库、全部世界书展开编辑条目与一键体检）','记忆区与归档工具双模式（绑定世界书直连读写与官方记忆快捷配置）',],},];
const SVG_ICONS={back:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',fileText:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>',book:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',exportTray:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',resize:'<svg class="lmh-svg" viewBox="0 0 24 24"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',expandTa:'<svg class="lmh-svg" viewBox="0 0 24 24"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',close:'<svg class="lmh-svg" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',scan:'<svg class="lmh-svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',refresh:'<svg class="lmh-svg" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',user:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',mask:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M3 7c0-1.1.9-2 2-2h14a2 2 0 0 1 2 2v4c0 4.4-3.8 8-9 8s-9-3.6-9-8V7z"/><path d="M7.5 10.5c.8-.8 2.2-.8 3 0"/><path d="M13.5 10.5c.8-.8 2.2-.8 3 0"/><path d="M9.5 14.5c1.5 1.1 3.5 1.1 5 0"/></svg>',link:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',plus:'<svg class="lmh-svg" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',edit:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',trash:'<svg class="lmh-svg" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>',lock:'<svg class="lmh-svg" viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',switchAcc:'<svg class="lmh-svg" viewBox="0 0 24 24"><polyline points="16 3 21 8 16 13"/><line x1="21" y1="8" x2="9" y2="8"/><polyline points="8 21 3 16 8 11"/><line x1="3" y1="16" x2="15" y2="16"/></svg>',chevRight:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg>',chevDown:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',folder:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',starBadge:'<svg class="lmh-svg lmh-star-emblem" viewBox="0 0 28 28"><g class="lmh-sc-outer"><circle cx="14" cy="14" r="11.2" stroke-width="0.9" stroke-dasharray="3.2 2.4" opacity="0.72"/><circle cx="14" cy="2.8" r="1.1" fill="#ffffff" stroke="currentColor" stroke-width="0.65"/><circle cx="25.2" cy="14" r="0.85" fill="currentColor" stroke="none" opacity="0.72"/><circle cx="14" cy="25.2" r="1.1" fill="#ffffff" stroke="currentColor" stroke-width="0.65"/><circle cx="2.8" cy="14" r="0.85" fill="currentColor" stroke="none" opacity="0.72"/></g><g class="lmh-sc-inner"><rect x="8.4" y="8.4" width="11.2" height="11.2" rx="0.6" stroke-width="0.8" opacity="0.48"/><circle cx="14" cy="14" r="7.6" stroke-width="0.7" stroke-dasharray="1.8 2.2" opacity="0.54"/></g><g class="lmh-sc-core"><polygon points="14,4.8 16.1,11.9 23.2,14 16.1,16.1 14,23.2 11.9,16.1 4.8,14 11.9,11.9" stroke-width="1.15" fill="#ffffff" fill-opacity="0.78"/><circle cx="14" cy="14" r="1.7" fill="#ffffff" stroke="currentColor" stroke-width="0.7"/></g><path class="lmh-sc-spark1" d="M22.8,3.4 L23.55,5.25 L25.4,6 L23.55,6.75 L22.8,8.6 L22.05,6.75 L20.2,6 L22.05,5.25 Z" fill="#ffffff" stroke="currentColor" stroke-width="0.55"/><path class="lmh-sc-spark2" d="M5.2,19.6 L5.85,21.15 L7.4,21.8 L5.85,22.45 L5.2,24 L4.55,22.45 L3,21.8 L4.55,21.15 Z" fill="#ffffff" stroke="currentColor" stroke-width="0.55"/></svg>',moonBadge:'<svg class="lmh-svg lmh-star-emblem" viewBox="0 0 28 28"><g class="lmh-sc-outer"><circle cx="14" cy="14" r="11.2" stroke-width="0.9" stroke-dasharray="3.2 2.4" opacity="0.72"/><circle cx="14" cy="2.8" r="1.1" fill="#ffffff" stroke="currentColor" stroke-width="0.65"/><circle cx="25.2" cy="14" r="0.85" fill="currentColor" stroke="none" opacity="0.72"/><circle cx="14" cy="25.2" r="1.1" fill="#ffffff" stroke="currentColor" stroke-width="0.65"/><circle cx="2.8" cy="14" r="0.85" fill="currentColor" stroke="none" opacity="0.72"/></g><g class="lmh-sc-inner"><rect x="8.4" y="8.4" width="11.2" height="11.2" rx="0.6" stroke-width="0.8" opacity="0.46"/><circle cx="14" cy="14" r="7.6" stroke-width="0.7" stroke-dasharray="1.8 2.2" opacity="0.54"/></g><g class="lmh-sc-core"><path d="M16.4 8.3 A6.0 6.0 0 1 0 19.6 17.7 A4.6 4.6 0 1 1 16.4 8.3 Z" fill="#ffffff" fill-opacity="0.84" stroke="currentColor" stroke-width="1.18" stroke-linejoin="round"/></g><path class="lmh-sc-spark1" d="M22.8,3.4 L23.55,5.25 L25.4,6 L23.55,6.75 L22.8,8.6 L22.05,6.75 L20.2,6 L22.05,5.25 Z" fill="#ffffff" stroke="currentColor" stroke-width="0.55"/><path class="lmh-sc-spark2" d="M5.2,19.6 L5.85,21.15 L7.4,21.8 L5.85,22.45 L5.2,24 L4.55,22.45 L3,21.8 L4.55,21.15 Z" fill="#ffffff" stroke="currentColor" stroke-width="0.55"/></svg>',miniStar:'<svg class="lmh-svg" viewBox="0 0 20 20"><path d="M10 1.4 L11.85 8.15 L18.6 10 L11.85 11.85 L10 18.6 L8.15 11.85 L1.4 10 L8.15 8.15 Z" fill="#ffffff" stroke="currentColor" stroke-width="1.15" stroke-linejoin="round"/><circle cx="10" cy="10" r="1.35" fill="#ffffff" stroke="none"/></svg>',miniMoon:'<svg class="lmh-svg" viewBox="0 0 20 20"><path d="M13.6 3.2 A7.1 7.1 0 1 0 16.8 13.6 A5.5 5.5 0 1 1 13.6 3.2 Z" fill="#ffffff" fill-opacity="0.92" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/></svg>',eye:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>',eyeOff:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>',starOn:'<svg class="lmh-svg" viewBox="0 0 24 24" style="fill:#F2B041;stroke:#E59A24;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',starOff:'<svg class="lmh-svg" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',pin:'<svg class="lmh-svg" viewBox="0 0 24 24"><line x1="12" y1="17" x2="12" y2="22"/><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"/></svg>',checkSq:'<svg class="lmh-svg" viewBox="0 0 24 24"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',spark:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z"/></svg>',};const ico=(name)=>SVG_ICONS[name]||'';const DIAG_LOG_KEY='lmh_diag_logs_v3';const DIAG_LOG_MAX=80;let diagLogs=[];function sanitizeDiagText(text){return String(text??'')
.replace(/Authorization["']?\s*[:=]\s*["']?[A-Za-z0-9\-_.+/=]{16,}/gi,'Authorization:[MASKED]')
.replace(/password["']?\s*[:=]\s*["']?[^"',}\s]{2,}/gi,'password:[MASKED]')
.replace(/A[A-Za-z0-9\-_]{24,}/g,'[JWT_MASKED]');}
function loadDiagLogs(){try{const raw=W.localStorage.getItem(DIAG_LOG_KEY);const parsed=raw?JSON.parse(raw):[];if(Array.isArray(parsed))diagLogs=parsed.slice(-DIAG_LOG_MAX);}catch(_){diagLogs=[];}
}
function saveDiagLogs(){try{W.localStorage.setItem(DIAG_LOG_KEY,JSON.stringify(diagLogs.slice(-DIAG_LOG_MAX)));}catch(_){}
}
function addDiagLog(level,message,detail=''){diagLogs.push({t:Date.now(),level:String(level||'info').toLowerCase(),msg:sanitizeDiagText(message).slice(0,260),detail:detail?sanitizeDiagText(typeof detail==='string'?detail:JSON.stringify(detail)).slice(0,480):'',});if(diagLogs.length>DIAG_LOG_MAX)diagLogs=diagLogs.slice(-DIAG_LOG_MAX);saveDiagLogs();}
loadDiagLogs();addDiagLog('info',`脚本启动 ${DISPLAY_VERSION}`,`host=${location.hostname}`);
const rawFetch=W.fetch.bind(W);function normalizeLmToken(val){let s=String(val??'').trim();if(!s)return'';if((s.startsWith('"')&&s.endsWith('"'))||(s.startsWith("'")&&s.endsWith("'"))){try{s=JSON.parse(s);}catch(_){s=s.slice(1,-1);}
}
s=String(s||'').trim();return(!s||s==='null'||s==='undefined')?'':s;}
function scanStoredAuth(){try{const tok=normalizeLmToken(W.localStorage&&W.localStorage.getItem('jwt'));if(tok){authToken=tok;return authToken;}
}catch(_){}
return authToken;}
function adoptApiOriginFromUrl(urlStr){try{const u=new URL(String(urlStr||''),location.href);if(/\/lm\/api\//i.test(u.pathname)&&u.origin&&u.origin!==apiOrigin){apiOrigin=u.origin;}
}catch(_){}
}
function pushBridgeMemGateState(enabledFlag){try{W.postMessage({type:BRIDGE_EVENT_TYPE,kind:'set_gate_cfg',enabled:Boolean(enabledFlag)},'*');}catch(_){}
}
function installPageContextBridge(){try{W.addEventListener('message',(ev)=>{if(!ev||ev.source!==W||!ev.data||ev.data.type!==BRIDGE_EVENT_TYPE)return;const d=ev.data;if(d.kind==='ready'){pageBridgeStatus='active';pushBridgeMemGateState(Boolean(memZoneCfg&&memZoneCfg.enabled&&getActiveStoryContext()&&getEffectiveMemMode()==='memory'));return;}
if(d.kind==='api-meta'){if(d.url)adoptApiOriginFromUrl(d.url);if(d.token){const t=normalizeLmToken(d.token);if(t)authToken=t;}
return;}
if(d.kind==='chat_before_send_req'){if(typeof memZoneHandleBeforeSendGate==='function')void memZoneHandleBeforeSendGate(d);else W.postMessage({type:BRIDGE_EVENT_TYPE,kind:'chat_before_send_ok',reqId:d.reqId},'*');return;}
if(d.kind==='chat-started'){if(typeof memZoneOnChatStarted==='function')memZoneOnChatStarted(d);return;}
if(d.kind==='chat-settled'){if(typeof onChatCompletionSettled==='function')onChatCompletionSettled(d.storyId||'',d.characterMessageId||'');if(typeof memZoneOnChatSettled==='function')void memZoneOnChatSettled(d);return;}
if(d.kind==='story-reset'){if(typeof memZoneOnStoryReset==='function')void memZoneOnStoryReset(d);return;}
if(d.kind==='chat-mutated'){if(typeof memZoneOnChatMutated==='function')memZoneOnChatMutated(d);return;}
});const bridgeCode=`(function(){
        var MARK='${HOOK_FLAG}_MAIN';
        var EV='${BRIDGE_EVENT_TYPE}';
        if(window[MARK]) return;
        window[MARK]=true;

        var gateEnabled = false;
        var gateSeq = 0;
        var gateWaiters = {};

        window.addEventListener('message', function(ev){
          if(!ev || ev.source !== window || !ev.data || ev.data.type !== EV) return;
          var d = ev.data;
          if(d.kind === 'set_gate_cfg'){ gateEnabled = Boolean(d.enabled); }
          else if(d.kind === 'chat_before_send_ok' && d.reqId && gateWaiters[d.reqId]){
            var fn = gateWaiters[d.reqId]; delete gateWaiters[d.reqId]; fn();
          }
        });

        function waitBeforeSendGate(storyId, typeVal, done){
          if(!gateEnabled){ done(); return; }
          var rid = 'g_' + (++gateSeq) + '_' + Date.now();
          var settled = false;
          var finish = function(){
            if(settled) return; settled = true; clearTimeout(tm); delete gateWaiters[rid]; done();
          };
          gateWaiters[rid] = finish;
          var tm = setTimeout(finish, 3600);
          window.postMessage({ type: EV, kind: 'chat_before_send_req', reqId: rid, storyId: String(storyId||''), sendType: Number(typeVal||0) }, '*');
        }

        function isLmApi(raw){ try{ return /\\/lm\\/api\\//i.test(new URL(String(raw||''),location.href).pathname); }catch(_){ return false; } }
        function isPreUrl(raw){ try{ return /\\/lm\\/api\\/story\\/chat\\/pre$/i.test(new URL(String(raw||''),location.href).pathname); }catch(_){ return false; } }
        function isStreamUrl(raw){
          try{
            var p = new URL(String(raw||''),location.href).pathname;
            return /\\/lm\\/api\\/story\\/chat\\/(?:tag\\/)?stream(?:\\/v\\d+)?$/i.test(p) && !/\\/resume$/i.test(p);
          }catch(_){ return false; }
        }
        function emitMeta(rawUrl, headersLike){
          if(!isLmApi(rawUrl)) return;
          var tok='';
          try{ if(headersLike){ var h = new Headers(headersLike); tok = h.get('authorization') || h.get('Authorization') || ''; } }catch(_){}
          window.postMessage({type:EV,kind:'api-meta',url:String(rawUrl||''),token:tok},'*');
        }
        function parseBodyObj(body){ if(typeof body!=='string') return null; try{ return JSON.parse(body); }catch(_){ return null; } }
        function drainStream(res, meta){
          var emitted = false;
          var gotBytes = false;
          var doneEmit = function(failed){
            if(emitted) return; emitted = true;
            window.postMessage({type:EV,kind:'chat-settled',storyId:meta.storyId||'',characterMessageId:meta.characterMessageId||'',isRetalk:Boolean(meta.isRetalk),failed:Boolean(failed),ts:Date.now()},'*');
          };
          try{
            var cl = res.clone();
            if(cl.body && typeof cl.body.getReader==='function'){
              var reader = cl.body.getReader();
              var pump = function(){
                return reader.read().then(function(st){
                  if(st && st.value && st.value.length) gotBytes = true;
                  if(st && st.done){ doneEmit(false); return; }
                  return pump();
                }).catch(function(err){
                  var isAbort = Boolean(err && (err.name === 'AbortError' || /abort/i.test(String(err.message||''))));
                  doneEmit(!(gotBytes || isAbort));
                });
              };
              pump();
            }else{
              cl.text().then(function(){ doneEmit(false); }).catch(function(){ doneEmit(false); });
            }
          }catch(_){ doneEmit(false); }
        }

        if(typeof window.fetch==='function'){
          var of = window.fetch;
          window.fetch = function(input, init){
            var reqUrl='', reqMethod='GET', reqBody=null;
            try{ reqUrl=typeof input==='string'?input:(input&&input.url)||''; }catch(_){}
            try{ reqMethod=String((init&&init.method)||(input&&input.method)||'GET').toUpperCase(); }catch(_){}
            try{ if(init&&typeof init.body==='string'&&init.body.length<=40000) reqBody=init.body; }catch(_){}
            try{ emitMeta(reqUrl,(init&&init.headers)||(input&&input.headers)); }catch(_){}

            if(reqMethod==='POST' && isPreUrl(reqUrl) && gateEnabled){
              var self=this, args=arguments, bo=parseBodyObj(reqBody)||{};
              return new Promise(function(resolve, reject){
                waitBeforeSendGate(bo.storyId, bo.type, function(){
                  Promise.resolve(of.apply(self, args)).then(resolve, reject);
                });
              });
            }

            var isStream = reqMethod==='POST' && isStreamUrl(reqUrl);
            var bObj = isStream ? parseBodyObj(reqBody) : null;
            var meta = {
              storyId: bObj && bObj.storyId ? String(bObj.storyId) : '',
              characterMessageId: bObj && bObj.characterMessageId ? String(bObj.characterMessageId) : '',
              isRetalk: Boolean(bObj && Number(bObj.type) !== 0)
            };
            if(isStream){
              window.postMessage({type:EV,kind:'chat-started',storyId:meta.storyId,characterMessageId:meta.characterMessageId,isRetalk:meta.isRetalk,ts:Date.now()},'*');
            }
            var p = of.apply(this, arguments);
            if(isStream && p && typeof p.then==='function'){
              p.then(function(res){
                if(!res||!res.ok||typeof res.clone!=='function'){
                  window.postMessage({type:EV,kind:'chat-settled',storyId:meta.storyId,characterMessageId:meta.characterMessageId,isRetalk:meta.isRetalk,failed:true,ts:Date.now()},'*');
                  return;
                }
                drainStream(res, meta);
              }).catch(function(){
                window.postMessage({type:EV,kind:'chat-settled',storyId:meta.storyId,characterMessageId:meta.characterMessageId,isRetalk:meta.isRetalk,failed:true,ts:Date.now()},'*');
              });
            }
            if(isLmApi(reqUrl) && /\\/lm\\/api\\/(?:archive\\/archive|story\\/restart)/i.test(reqUrl)){
              Promise.resolve(p).then(function(res){
                if(res&&res.ok){
                  var bmR=parseBodyObj(reqBody);
                  window.postMessage({type:EV,kind:'story-reset',action:reqUrl,storyId:bmR&&bmR.storyId?String(bmR.storyId):''},'*');
                }
              }).catch(function(){});
            }
            if(isLmApi(reqUrl) && /\\/lm\\/api\\/(?:mask\\/switch|story\\/chat\\/setting|story\\/message\\/slide|story\\/message\\/save|worldbook\\/save)/i.test(reqUrl)){
              Promise.resolve(p).then(function(res){
                if(res&&res.ok){
                  var bm=parseBodyObj(reqBody);
                  window.postMessage({type:EV,kind:'chat-mutated',action:reqUrl,storyId:bm&&bm.storyId?String(bm.storyId):''},'*');
                }
              }).catch(function(){});
            }
            return p;
          };
        }

        if(window.XMLHttpRequest){
          var oo=XMLHttpRequest.prototype.open, os=XMLHttpRequest.prototype.setRequestHeader, oSend=XMLHttpRequest.prototype.send;
          XMLHttpRequest.prototype.open = function(m, url){
            this.__lmhU=String(url||''); this.__lmhM=String(m||'GET').toUpperCase(); this.__lmhBody=null;
            if(isLmApi(this.__lmhU)) emitMeta(this.__lmhU, null);
            if(!this.__lmhB){
              this.__lmhB = true;
              this.addEventListener('loadend', function(){
                try{
                  if(this.__lmhM==='POST' && isStreamUrl(this.__lmhU)){
                    var sm = this.__lmhStreamMeta || {};
                    window.postMessage({type:EV,kind:'chat-settled',storyId:sm.storyId||'',characterMessageId:sm.characterMessageId||'',isRetalk:Boolean(sm.isRetalk),failed:!(this.status>=200&&this.status<300),ts:Date.now()},'*');
                  }
                  if(this.status<200 || this.status>=300) return;
                  if(isLmApi(this.__lmhU) && /\\/lm\\/api\\/(?:archive\\/archive|story\\/restart)/i.test(this.__lmhU)){
                    var bmR=parseBodyObj(this.__lmhBody);
                    window.postMessage({type:EV,kind:'story-reset',action:this.__lmhU,storyId:bmR&&bmR.storyId?String(bmR.storyId):''},'*');
                  }
                  if(isLmApi(this.__lmhU) && /\\/lm\\/api\\/(?:mask\\/switch|story\\/chat\\/setting|story\\/message\\/slide|story\\/message\\/save|worldbook\\/save)/i.test(this.__lmhU)){
                    var bm=parseBodyObj(this.__lmhBody);
                    window.postMessage({type:EV,kind:'chat-mutated',action:this.__lmhU,storyId:bm&&bm.storyId?String(bm.storyId):''},'*');
                  }
                }catch(_){}
              });
            }
            return oo.apply(this, arguments);
          };
          XMLHttpRequest.prototype.setRequestHeader = function(k, v){
            if(/^authorization$/i.test(String(k)) && isLmApi(this.__lmhU)){
              window.postMessage({type:EV,kind:'api-meta',url:this.__lmhU,token:String(v||'')},'*');
            }
            return os.apply(this, arguments);
          };
          XMLHttpRequest.prototype.send = function(body){
            if(typeof body==='string' && body.length<=40000) this.__lmhBody=body;
            if(this.__lmhM==='POST' && isStreamUrl(this.__lmhU)){
              var boS = parseBodyObj(this.__lmhBody) || {};
              this.__lmhStreamMeta = { storyId: boS.storyId?String(boS.storyId):'', characterMessageId: boS.characterMessageId?String(boS.characterMessageId):'', isRetalk: Boolean(boS && Number(boS.type)!==0) };
              window.postMessage({type:EV,kind:'chat-started',storyId:this.__lmhStreamMeta.storyId,characterMessageId:this.__lmhStreamMeta.characterMessageId,isRetalk:this.__lmhStreamMeta.isRetalk,ts:Date.now()},'*');
            }
            if(this.__lmhM==='POST' && isPreUrl(this.__lmhU) && gateEnabled){
              var xhr=this, args=arguments, bo=parseBodyObj(this.__lmhBody)||{};
              waitBeforeSendGate(bo.storyId, bo.type, function(){ try{ oSend.apply(xhr, args); }catch(_){} });
              return;
            }
            return oSend.apply(this, arguments);
          };
        }
        window.postMessage({type:EV,kind:'ready'},'*');
      })();`;const inject=()=>{try{const s=document.createElement('script');s.textContent=bridgeCode;(document.head||document.documentElement).appendChild(s);s.remove();}catch(err){pageBridgeStatus='blocked';addDiagLog('warn','桥接注入受限',err?.message||String(err));}
};if(document.documentElement)inject();else document.addEventListener('DOMContentLoaded',inject,{once:true});}catch(_){pageBridgeStatus='blocked';}
}
try{installPageContextBridge();}catch(_){}
try{scanStoredAuth();}catch(_){}
const LMH_IDB_NAME='lmh_persist_vault_v3';const LMH_IDB_STORE='kv';let lmhIdbPromise=null;const storageHealth={gmOk:(typeof GM!=='undefined'&&typeof GM.setValue==='function'&&typeof GM.getValue==='function')
||(typeof GM_setValue==='function'&&typeof GM_getValue==='function'),idbOk:null,};function openPersistIdb(){if(lmhIdbPromise)return lmhIdbPromise;lmhIdbPromise=new Promise((resolve)=>{try{const idb=W.indexedDB||window.indexedDB;if(!idb){storageHealth.idbOk=false;resolve(null);return;}
let settled=false;const done=(db)=>{if(!settled){settled=true;resolve(db);}};const timer=setTimeout(()=>done(null),1800);const req=idb.open(LMH_IDB_NAME,1);req.onupgradeneeded=()=>{try{if(!req.result.objectStoreNames.contains(LMH_IDB_STORE))req.result.createObjectStore(LMH_IDB_STORE);}catch(_){}
};req.onsuccess=()=>{clearTimeout(timer);storageHealth.idbOk=true;done(req.result);};req.onerror=()=>{clearTimeout(timer);storageHealth.idbOk=false;lmhIdbPromise=null;done(null);};req.onblocked=()=>{clearTimeout(timer);storageHealth.idbOk=false;done(null);};}catch(_){lmhIdbPromise=null;resolve(null);}
});return lmhIdbPromise;}
async function lmhIdbGet(key){const db=await openPersistIdb();if(!db)return undefined;return new Promise((resolve)=>{try{let settled=false;const done=(v)=>{if(!settled){settled=true;resolve(v);}};const timer=setTimeout(()=>done(undefined),1500);const req=db.transaction(LMH_IDB_STORE,'readonly').objectStore(LMH_IDB_STORE).get(String(key));req.onsuccess=()=>{clearTimeout(timer);done(req.result);};req.onerror=()=>{clearTimeout(timer);done(undefined);};}catch(_){resolve(undefined);}
});}
async function lmhIdbSet(key,valStr){const db=await openPersistIdb();if(!db)return false;return new Promise((resolve)=>{try{let settled=false;const done=(ok)=>{if(!settled){settled=true;resolve(ok);}};const timer=setTimeout(()=>done(false),1600);const tx=db.transaction(LMH_IDB_STORE,'readwrite');tx.objectStore(LMH_IDB_STORE).put(String(valStr),String(key));tx.oncomplete=()=>{clearTimeout(timer);done(true);};tx.onerror=()=>{clearTimeout(timer);done(false);};tx.onabort=()=>{clearTimeout(timer);done(false);};}catch(_){resolve(false);}
});}
async function gmRawRead(key){try{if(typeof GM!=='undefined'&&typeof GM.getValue==='function'){const v=await GM.getValue(key,undefined);if(v!==undefined&&v!==null)return v;}}catch(_){}
try{if(typeof GM_getValue==='function'){const v=GM_getValue(key,undefined);if(v!==undefined&&v!==null)return v;}}catch(_){}
return undefined;}
async function gmRawWrite(key,str){try{if(typeof GM!=='undefined'&&typeof GM.setValue==='function'){await GM.setValue(key,str);return true;}}catch(_){}
try{if(typeof GM_setValue==='function'){GM_setValue(key,str);return true;}}catch(_){}
return false;}
function isNonEmptyPayload(val){if(val===undefined||val===null)return false;if(typeof val==='string'){const s=val.trim();return Boolean(s&&s!=='null'&&s!=='undefined'&&s!=='[]'&&s!=='{}');}
if(Array.isArray(val))return val.length>0;if(typeof val==='object')return Object.keys(val).length>0;return Boolean(val);}
async function storeGet(key,fallback=null){const[gmVal,idbVal]=await Promise.all([gmRawRead(key),lmhIdbGet(key)]);let lsVal=null;try{lsVal=W.localStorage.getItem(key);}catch(_){}
if(isNonEmptyPayload(gmVal)){if(!isNonEmptyPayload(idbVal))void lmhIdbSet(key,typeof gmVal==='string'?gmVal:JSON.stringify(gmVal));return gmVal;}
if(isNonEmptyPayload(idbVal)){void gmRawWrite(key,typeof idbVal==='string'?idbVal:JSON.stringify(idbVal));return idbVal;}
if(isNonEmptyPayload(lsVal)){void gmRawWrite(key,lsVal);void lmhIdbSet(key,lsVal);return lsVal;}
return gmVal??idbVal??lsVal??fallback;}
async function storeSet(key,val){const str=typeof val==='string'?val:JSON.stringify(val);const[gmOk,idbOk]=await Promise.all([gmRawWrite(key,str),lmhIdbSet(key,str)]);storageHealth.gmOk=Boolean(gmOk);storageHealth.idbOk=Boolean(idbOk);if(!gmOk&&!idbOk){try{W.localStorage.setItem(key,str);return true;}catch(_){}}
return gmOk||idbOk;}
function acctKey(suffix){const uid=String(currentAccountUid||'default').trim()||'default';return`lmh_u_${uid}_${suffix}`;}
function escHtml(v){return String(v??'').replace(/[&<>"']/g,(ch)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function makeUid(prefix='lm'){return`${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;}
function estimateTokens(text){const s=String(text??'');if(!s)return 0;const cjk=(s.match(/[\u3000-\u303f\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]/g)||[]).length;const nonCjk=s.replace(/[\u3000-\u303f\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]/g,' ');const words=(nonCjk.match(/[A-Za-z]+/g)||[]).length;const nums=(nonCjk.match(/\d+/g)||[]).length;const puncts=(nonCjk.match(/[^\sA-Za-z0-9]/g)||[]).length;return Math.max(1,Math.round(cjk*0.85+words*1.0+nums*0.7+puncts*0.45));}
async function copyToClipboard(text){try{if(W.navigator?.clipboard?.writeText){await W.navigator.clipboard.writeText(String(text));return true;}}catch(_){}
try{const ta=document.createElement('textarea');ta.value=String(text);ta.style.cssText='position:fixed;left:-9999px;opacity:0;';document.body.appendChild(ta);ta.select();const ok=document.execCommand('copy');ta.remove();return ok;}catch(_){return false;}
}
function downloadBlobFile(filename,blob){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);}
function getTodayDateKey(offsetDays=0){const d=new Date();if(offsetDays)d.setDate(d.getDate()+offsetDays);const pad=(n)=>String(n).padStart(2,'0');return`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;}
function parseDateTimestamp(raw){if(raw==null||raw==='')return 0;if(typeof raw==='number')return raw>1e12?raw:raw*1000;const s=String(raw).trim();if(!s)return 0;const t=Date.parse(s.includes('T')?s:s.replace(/-/g,'/'));return Number.isFinite(t)?t:0;}
function formatDateOnly(ts){const d=new Date(ts);const pad=(n)=>String(n).padStart(2,'0');return`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;}
function formatCompactNum(val){const n=Number(val);if(!Number.isFinite(n))return'-';if(n>=10000)return`${(n / 10000).toFixed(2)}w`;return Number(n.toFixed(2)).toLocaleString('zh-CN',{maximumFractionDigits:2});}
function calcRemainingDays(expireStr){const ts=parseDateTimestamp(expireStr);if(!ts)return 0;const diff=ts-Date.now();return diff<=0?0:Math.max(1,Math.ceil(diff/(24*3600*1000)));}
function getActiveStoryContext(){const m=String(W.location.pathname||'').match(/^\/story\/(\d+)\/(\d+)/i);return m?{characterId:m[1],storyId:m[2]}:null;}
function renderCoexistVipBadgesHtml(w){if(!w)return'<span class="lmh-vip-pill none">未同步</span>';const badges=['<span class="lmh-vip-pill bas">普通会员</span>'];if(w.luminiDays>0)badges.push(`<span class="lmh-vip-pill mid" title="到期：${escHtml(w.monthCardExpire || '')}">Lumini 月卡 · 剩${w.luminiDays}天</span>`);if(w.lumaxDays>0)badges.push(`<span class="lmh-vip-pill adv" title="到期：${escHtml(w.bigMonthCardExpire || '')}">Lumax 大月卡 · 剩${w.lumaxDays}天</span>`);return badges.join('');}
async function lmApiRequest(path,method='GET',body=null,tokenOverride=null){if(tokenOverride===null)scanStoredAuth();const useTok=tokenOverride!==null?normalizeLmToken(tokenOverride):authToken;const url=/^https?:\/\//i.test(path)?path:`${apiOrigin}${path.startsWith('/') ? '' : '/'}${path}`;const headers={Accept:'application/json, text/plain, */*'};if(useTok)headers.Authorization=useTok;if(body!=null)headers['Content-Type']='application/json';const res=await rawFetch(url,{method,headers,credentials:'omit',cache:'no-store',body:body!=null?JSON.stringify(body):undefined,});const text=await res.text();let json=null;try{json=text?JSON.parse(text):null;}catch(_){}
if(!res.ok){const msg=json?.message||json?.msg||text.slice(0,160)||`HTTP ${res.status}`;const err=new Error(`HTTP ${res.status}：${msg}`);err.status=res.status;addDiagLog('error',`接口异常 ${method} ${path}`,err.message);throw err;}
if(json&&Object.prototype.hasOwnProperty.call(json,'code')&&Number(json.code)!==200){const err=new Error(json.message||json.msg||`code=${json.code}`);err.status=Number(json.code);addDiagLog('warn',`业务错误 ${method} ${path}`,err.message);throw err;}
return json&&Object.prototype.hasOwnProperty.call(json,'data')?json.data:json;}
const apiGetMyUserInfo=(tok=null)=>lmApiRequest('/lm/api/user/info/V1','GET',null,tok);const apiGetWalletInfo=(tok=null)=>lmApiRequest('/lm/api/user/account/info/V1','GET',null,tok);const apiGetBalanceList=(pageSize=20,cursor='',tok=null)=>
lmApiRequest(`/lm/api/user/balance/change/list/v2?pageSize=${pageSize}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`,'GET',null,tok);const apiLoginByEmail=(email,password)=>
lmApiRequest('/lm/api/user/login','POST',{nickName:String(email).trim(),password:String(password)},'');const apiGetFollowList=(uid,pageNum=1,pageSize=30)=>
lmApiRequest(`/lm/api/follow/list?uid=${encodeURIComponent(uid)}&pageNum=${pageNum}&pageSize=${pageSize}`,'GET');const apiGetRecordsPage=(tab='RECENT',pageNum=1,pageSize=15)=>
lmApiRequest(`/lm/api/story/chat/history/records-page/V2?pageNum=${pageNum}&pageSize=${pageSize}&tab=${encodeURIComponent(tab)}&sort=RECENT`,'GET');const apiGetUserInfoByUid=(uid)=>
lmApiRequest(`/lm/api/user/info/V1?uid=${encodeURIComponent(uid)}`,'GET');const apiGetCharacterDetail=(characterId,storyId='')=>
lmApiRequest(`/lm/api/character/v2/details/V1?characterId=${encodeURIComponent(characterId)}${storyId ? `&storyId=${encodeURIComponent(storyId)}` : ''}`,'GET');const apiGetCharacterCardDetail=(characterId)=>
lmApiRequest(`/lm/api/character/v2/details/card/V1?characterId=${encodeURIComponent(characterId)}`,'GET');const apiGetScenarioList=(characterId)=>
lmApiRequest(`/lm/api/character/scenario/list/V2?characterId=${encodeURIComponent(characterId)}`,'GET');const apiCreateStory=(characterId,scenarioId)=>
lmApiRequest('/lm/api/story/create','POST',{characterId:Number(characterId),scenarioId:Number(scenarioId)});const apiToggleCollect=(characterId,isCollect)=>
lmApiRequest('/lm/api/collect/operate/collect','POST',{isCollect:Boolean(isCollect),characterId:Number(characterId)});const apiGetCreatorWorks=(uid,pageNum=1,pageSize=18)=>
lmApiRequest(`/lm/api/collect/work/list?uid=${encodeURIComponent(uid)}&pageNum=${pageNum}&pageSize=${pageSize}`,'GET');const apiGetChatSetting=(storyId)=>lmApiRequest(`/lm/api/story/chat/get/setting/v1?storyId=${encodeURIComponent(storyId)}`,'GET');const apiSetChatSetting=(payload)=>lmApiRequest('/lm/api/story/chat/setting','POST',payload);const apiGetRuntimeWbSummary=(storyId)=>lmApiRequest(`/lm/api/worldbook/runtime/details?storyId=${encodeURIComponent(storyId)}`,'GET');const apiGetWorldbookList=(pageSize=20,cursorTime='',cursorId='')=>{let qs=`pageSize=${pageSize}&sort=update_time`;if(cursorTime)qs+=`&cursorTime=${encodeURIComponent(cursorTime)}`;if(cursorId)qs+=`&cursorId=${encodeURIComponent(cursorId)}`;return lmApiRequest(`/lm/api/worldbook/mine/list/V2?${qs}`,'GET');};const apiGetWorldbookDetail=(wbNo)=>lmApiRequest(`/lm/api/worldbook/detail?wbNo=${encodeURIComponent(wbNo)}`,'GET');const apiSaveWorldbook=(payload)=>lmApiRequest('/lm/api/worldbook/save','POST',payload);const apiDeleteWorldbook=(wbNo)=>lmApiRequest(`/lm/api/worldbook/delete?wbNo=${encodeURIComponent(wbNo)}`,'POST');const apiGetOfficialMemInfo=(storyId)=>lmApiRequest(`/lm/api/story/memory/additional/info?storyId=${encodeURIComponent(storyId)}`,'GET');const apiSetOfficialMemConfig=(payload)=>lmApiRequest('/lm/api/story/memory/set/config','POST',payload);const apiGetMessageList=(storyId,pageSize=35,messageId='')=>
lmApiRequest(`/lm/api/story/message-list?storyId=${encodeURIComponent(storyId)}&includeMessageId=1&pageSize=${pageSize}${messageId ? `&messageId=${encodeURIComponent(messageId)}` : ''}`,'GET');const apiSaveMessage=(messageId,message)=>
lmApiRequest('/lm/api/story/message/save','POST',{messageId:String(messageId),message:String(message)});const apiGetMaskList=(storyId,pageNo=1,pageSize=50)=>
lmApiRequest(`/lm/api/mask/list/v2?storyId=${encodeURIComponent(storyId || 0)}&pageNo=${pageNo}&pageSize=${pageSize}&sort=createdAsc`,'GET');const apiGetCurrentMask=(storyId)=>lmApiRequest(`/lm/api/mask/details?storyId=${encodeURIComponent(storyId)}`,'GET');const apiSaveMask=(payload)=>lmApiRequest('/lm/api/mask/save','POST',payload);const apiSwitchMask=(storyId,maskId)=>
lmApiRequest('/lm/api/mask/switch','POST',{storyId:Number(storyId),maskId:String(maskId),applied:true});const apiDeleteMask=(maskId)=>lmApiRequest(`/lm/api/mask/del?maskId=${encodeURIComponent(maskId)}`,'GET');const apiGetArchiveList=(characterId,pageNo=1,pageSize=20)=>
lmApiRequest(`/lm/api/archive/list?characterId=${encodeURIComponent(characterId)}&pageNo=${pageNo}&pageSize=${pageSize}`,'GET');const apiCreateArchiveAndNewStory=(storyId,archiveName='')=>
lmApiRequest('/lm/api/archive/archive','POST',archiveName?{storyId:Number(storyId),archiveName:String(archiveName)}:{storyId:Number(storyId)});const apiRenameArchive=(storyId,archiveName)=>
lmApiRequest('/lm/api/archive/rename','POST',{storyId:Number(storyId),archiveName:String(archiveName)});const apiDeleteArchive=(storyId)=>
lmApiRequest('/lm/api/archive/del','POST',{storyId:Number(storyId)});const apiRestartStory=(storyId)=>
lmApiRequest('/lm/api/story/restart','POST',{storyId:Number(storyId)});
const GLOBAL_KEYS={accountsVault:'lmh_accounts_vault_v3',sharedMasks:'lmh_shared_masks_global_v3',wbMasterEntries:'lmh_wb_master_entries_v3',wbMasterBooks:'lmh_wb_master_books_v3',wbSnapshots:'lmh_wb_snapshots_v3',wbGuard:'lmh_wb_guard_v3',costAlert:'lmh_cost_alert_v3',};const state={view:'home',
currentUser:null,accountsVault:[],costAlertEnabled:true,
followAuthors:[],followTotal:0,roles:[],rolesTab:'all',rolesSearch:'',rolesScanning:false,rolesBatchBusy:false,starAnimIds:new Set(),scenariosByChar:new Map(),rolesExpandedScenarios:new Set(),rolesLoadingScenarios:new Set(),authorWorksCache:new Map(),authorProfileCache:new Map(),authorExpandedUids:new Set(),authorLoadingUids:new Set(),authorSelectedWorks:new Set(),authorPinnedUids:[],authorCustomUids:[],
maskLibrary:[],maskSharedLibrary:[],maskCloudList:[],maskCurrentCloudId:'',maskStoryCurrentMaskMap:{},maskStoryWbMap:{},maskRoleCatalog:[],maskScenarioCache:{},maskRoleBindings:{},maskScenarioBindings:{},maskAutoRefreshAfterSwitch:false,maskAutoSwitchBound:false,maskExpandedGroups:new Set(),maskExpandedScenarios:new Set(),maskLoadingChars:new Set(),maskSharedOpen:false,maskStagingOpen:false,maskSearch:'',maskBusy:false,
wbTab:'all',wbList:[],wbDetailCache:new Map(),wbDirtyNos:new Set(),wbExpandedNos:new Set(),wbSelectedByNo:new Map(),wbLoadingNos:new Set(),wbMasterEntries:[],wbMasterBooks:[],wbExpandedMasterBookIds:new Set(),wbSnapshots:[],wbAutoGuard:true,wbCurrentStoryWbNo:'',wbCurrentStoryWbName:'',wbSearch:'',wbBusy:false,
statusText:'准备就绪',statusTone:'info',progressPct:0,lastStoryId:'',};let saveTimer=0;function scheduleSaveAll(){clearTimeout(saveTimer);saveTimer=setTimeout(()=>{void saveAllStateNow();},650);}
async function saveAllStateNow(){clearTimeout(saveTimer);saveTimer=0;await Promise.all([storeSet(GLOBAL_KEYS.accountsVault,state.accountsVault),storeSet(GLOBAL_KEYS.sharedMasks,state.maskSharedLibrary),storeSet(GLOBAL_KEYS.wbMasterEntries,state.wbMasterEntries),storeSet(GLOBAL_KEYS.wbMasterBooks,state.wbMasterBooks),storeSet(GLOBAL_KEYS.wbSnapshots,state.wbSnapshots.slice(0,30)),storeSet(GLOBAL_KEYS.wbGuard,state.wbAutoGuard?'1':'0'),storeSet(GLOBAL_KEYS.costAlert,state.costAlertEnabled?'1':'0'),storeSet(acctKey('roles_v3'),state.roles),storeSet(acctKey('follows_v3'),{total:state.followTotal,list:state.followAuthors,pinned:state.authorPinnedUids}),storeSet(acctKey('masks_v3'),state.maskLibrary),storeSet(acctKey('mask_roles_v3'),state.maskRoleCatalog),storeSet(acctKey('mask_scenarios_v3'),state.maskScenarioCache),storeSet(acctKey('mask_cfg_v3'),{bindings:state.maskRoleBindings,scenarioBindings:state.maskScenarioBindings,storyWbMap:state.maskStoryWbMap,storyMaskMap:state.maskStoryCurrentMaskMap,autoRefresh:state.maskAutoRefreshAfterSwitch,autoSwitch:state.maskAutoSwitchBound,}),storeSet(acctKey('last_sid_v3'),String(state.lastStoryId||'')),]);}
function parseWalletFromApi(info){if(!info||typeof info!=='object')return null;const copper=Number(info.dailyTimes||0);const copperLimit=Number(info.dailyInitTimes||90)||90;const silver=Number(info.welfareTimes||0);const gold=Number(info.rechargeTimes||0);const luminiDays=Number(info.buyMonthCard)===1?calcRemainingDays(info.monthCardExpire):0;const lumaxDays=Number(info.buyBigMonthCard)===1?calcRemainingDays(info.bigMonthCardExpire):0;return{copper,copperLimit,silver,gold,total:copper+silver+gold,luminiDays,lumaxDays,monthCardExpire:info.monthCardExpire||'',bigMonthCardExpire:info.bigMonthCardExpire||'',updatedAt:Date.now(),};}
function getCurrentAccountDisplayLabel(){const uid=state.currentUser?.uid||currentAccountUid;const hit=uid?state.accountsVault.find((a)=>String(a.uid)===String(uid)):null;return hit?.label||state.currentUser?.nickName||(uid?`账号 ${String(uid).slice(-4)}`:'未登录');}
async function syncCurrentUserSnapshot(silent=true){scanStoredAuth();if(!authToken)return null;try{const[uInfo,wInfo,txData]=await Promise.all([apiGetMyUserInfo(),apiGetWalletInfo(),apiGetBalanceList(10).catch(()=>null),]);const wallet=parseWalletFromApi(wInfo);if(uInfo&&uInfo.uid){const prevUid=currentAccountUid;currentAccountUid=String(uInfo.uid);state.currentUser={uid:currentAccountUid,nickName:String(uInfo.nickName||'Lumeow 用户'),avatarUrl:String(uInfo.avatarUrl||''),email:String(uInfo.email||''),followerCount:Number(uInfo.followerCount||0)||0,wallet,updatedAt:Date.now(),};if(state.followTotal===0&&state.currentUser.followerCount>0){state.followTotal=state.currentUser.followerCount;}
const existing=state.accountsVault.find((a)=>String(a.uid)===currentAccountUid);if(existing){existing.token=authToken;existing.nickName=state.currentUser.nickName;existing.avatarUrl=state.currentUser.avatarUrl;if(state.currentUser.email&&!existing.email)existing.email=state.currentUser.email;existing.wallet=wallet;existing.updatedAt=Date.now();scheduleSaveAll();}
if(prevUid&&prevUid!==currentAccountUid)await loadAccountScopedCache();}
if(txData&&Array.isArray(txData.list))seedCostBaseline(txData.list);if(uiReady&&(state.view==='home'||state.view==='accounts'))renderAll();return state.currentUser;}catch(err){if(!silent)showToast(`刷新失败：${err?.message || err}`,'warn');return null;}
}
async function saveCurrentAccountToVault(customLabel=''){const u=state.currentUser||await syncCurrentUserSnapshot(false);if(!u||!u.uid||!authToken){showToast('未检测到当前登录账号','err');return false;}
const label=String(customLabel||'').trim()||(state.accountsVault.length===0?'主号':u.nickName);const idx=state.accountsVault.findIndex((a)=>String(a.uid)===String(u.uid));const rec={uid:String(u.uid),label,email:u.email||(idx>=0?state.accountsVault[idx].email:''),password:idx>=0?(state.accountsVault[idx].password||''):'',token:authToken,nickName:u.nickName,avatarUrl:u.avatarUrl,wallet:u.wallet,updatedAt:Date.now(),};if(idx>=0)state.accountsVault[idx]=rec;else state.accountsVault.push(rec);await saveAllStateNow();showToast(`已保存账号「${label}」`,'ok');renderAll();return true;}
async function addAccountByEmailPassword(email,password,label=''){const em=String(email||'').trim();const pw=String(password||'');if(!em||!pw)throw new Error('请填写邮箱和密码');const tok=normalizeLmToken(await apiLoginByEmail(em,pw));if(!tok)throw new Error('登录未返回有效凭证');const[uInfo,wInfo]=await Promise.all([apiGetMyUserInfo(tok),apiGetWalletInfo(tok)]);const uid=String(uInfo?.uid||'');if(!uid)throw new Error('读取账号信息失败');const wallet=parseWalletFromApi(wInfo);const finalLabel=String(label||'').trim()||String(uInfo.nickName||em.split('@')[0]);const idx=state.accountsVault.findIndex((a)=>String(a.uid)===uid);const rec={uid,label:finalLabel,email:em,password:pw,token:tok,nickName:String(uInfo.nickName||finalLabel),avatarUrl:String(uInfo.avatarUrl||''),wallet,updatedAt:Date.now(),};if(idx>=0)state.accountsVault[idx]=rec;else state.accountsVault.push(rec);await saveAllStateNow();return rec;}
async function switchToVaultAccount(acc){if(!acc)return;setStatus(`正在切换至「${acc.label}」...`,'info');try{let useTok=normalizeLmToken(acc.token);let valid=false;if(useTok){try{const ck=await apiGetMyUserInfo(useTok);if(ck&&String(ck.uid)===String(acc.uid))valid=true;}catch(_){}
}
if(!valid&&acc.email&&acc.password){useTok=normalizeLmToken(await apiLoginByEmail(acc.email,acc.password));if(!useTok)throw new Error('重新登录失败');acc.token=useTok;acc.updatedAt=Date.now();await saveAllStateNow();}else if(!valid){throw new Error('登录凭证已过期，请重新输入邮箱密码保存');}
W.localStorage.setItem('jwt',useTok);showPortalToast(`已切换至「${acc.label}」，正在刷新页面...`,'ok');setTimeout(()=>W.location.reload(),450);}catch(err){setStatus(`切号失败：${err?.message || err}`,'err');showToast(`切号失败：${err?.message || err}`,'err');}
}
const costAlertRuntime={baselineReady:false,lastSeenKey:'',lastSeenTs:0,probeSeq:0,timers:[],recentFliedKeys:new Set()};function clearCostProbeTimers(){while(costAlertRuntime.timers.length)clearTimeout(costAlertRuntime.timers.pop());}
function isConsumptionRow(r){if(!r||typeof r!=='object')return false;const amt=Number(r.amount);return(r.type==='消费'||(Number.isFinite(amt)&&amt<0))
&&(Number(r.copperDelta||0)<0||Number(r.silverDelta||0)<0||Number(r.goldDelta||0)<0||amt<0);}
function makeBalanceKey(r){return String(r?.recordKey||r?.entryId||`${r?.createTime}|${r?.amount}|${r?.messageId}|${r?.details}`);}
function seedCostBaseline(rows){if(!Array.isArray(rows)||costAlertRuntime.baselineReady)return;const top=rows.find(isConsumptionRow);costAlertRuntime.lastSeenKey=top?makeBalanceKey(top):'';costAlertRuntime.lastSeenTs=top?(parseDateTimestamp(top.createTime)||Date.now()):(Date.now()-60000);costAlertRuntime.baselineReady=true;}
function showCostFlyNumber(spentAbs,coinTone='copper'){const num=Math.abs(Number(spentAbs));if(!Number.isFinite(num)||num<=0)return;const valStr=Number(num.toFixed(2)).toString();const portal=ensurePortal();const toneClass=coinTone==='gold'?'is-gold':(coinTone==='silver'?'is-silver':'is-copper');const rand=(a,b)=>a+Math.random()*(b-a);const sparkSvg='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0.6 L9.5 6.5 L15.4 8 L9.5 9.5 L8 15.4 L6.5 9.5 L0.6 8 L6.5 6.5 Z"/></svg>';const vw=W.innerWidth||390,vh=W.innerHeight||720;let x=vw-52,rightOffset=34,y=Math.round(vh*0.45),side='right';if(fab){const rc=fab.getBoundingClientRect();if(rc.width>0&&rc.height>0){y=Math.round(rc.top+rc.height*rand(0.12,0.48));if(rc.left+rc.width/2<vw/2){side='left';x=Math.round(rc.right+rand(6,12));}else{side='right';rightOffset=Math.round((vw-rc.left)+rand(10,16));}
}
}
const openDir=side==='left'?1:-1;const starCount=Math.random()<0.55?5:4;const zones=[{lx:[2,24],ty:[0,22]},{lx:[46,72],ty:[-2,18]},{lx:[76,98],ty:[10,34]},{lx:[72,96],ty:[64,92]},{lx:[26,54],ty:[74,96]},{lx:[0,20],ty:[52,82]},].sort(()=>Math.random()-0.5).slice(0,starCount);const accent=coinTone==='gold'?'pink':(coinTone==='silver'?'purple':'blue');const starsHtml=zones.map((z,idx)=>{const st=idx===0?'gold':(Math.random()<0.35?'soft':accent);const sz=st==='gold'?rand(8.4,11.4):rand(6.2,9.4);return`<span class="lmh-rf-star ${st}" style="left:${rand(z.lx[0], z.lx[1]).toFixed(1)}%;top:${rand(z.ty[0], z.ty[1]).toFixed(1)}%;width:${sz.toFixed(1)}px;height:${sz.toFixed(1)}px;--sdur:${rand(0.9, 1.45).toFixed(2)}s;--sdel:${rand(0.05, 0.85).toFixed(2)}s;--sdx:${rand(-3, 3).toFixed(1)}px;--sdy:${rand(-5, -1.2).toFixed(1)}px;--smax:${rand(0.68, 0.98).toFixed(2)};">${sparkSvg}</span>`;}).join('');const curve=['sway','arc','feather','mist'][Math.floor(Math.random()*4)];const durMs=Math.round(rand(4200,4800));const el=document.createElement('div');el.className=`lmh-ruby-fly ${toneClass}`;el.dataset.curve=curve;el.innerHTML=`<div class="lmh-rf-sway"><div class="lmh-rf-core"><span class="lmh-rf-num">-${escHtml(valStr)}</span>${starsHtml}</div></div>`;el.style.setProperty('--dur',`${(durMs / 1000).toFixed(2)}s`);el.style.setProperty('--rise',`${-Math.round(rand(78, 106))}px`);el.style.setProperty('--arc-x',`${(openDir * rand(14, 22)).toFixed(1)}px`);el.style.top=`${Math.max(44, Math.min(vh - 76, y))}px`;if(side==='left'){el.style.left=`${Math.max(20, Math.min(vw - 110, x))}px`;el.style.right='auto';}else{el.style.right=`${Math.max(28, Math.min(vw - 110, rightOffset))}px`;el.style.left='auto';}
portal.appendChild(el);setTimeout(()=>el.remove(),durMs+320);}
function flyThreeCoinDeltas(row){const seq=[];const c=Math.abs(Number(row.copperDelta||0));const s=Math.abs(Number(row.silverDelta||0));const g=Math.abs(Number(row.goldDelta||0));if(c>0)seq.push({val:c,tone:'copper'});if(s>0)seq.push({val:s,tone:'silver'});if(g>0)seq.push({val:g,tone:'gold'});if(!seq.length&&Math.abs(Number(row.amount||0))>0){const t=Number(row.timesType);seq.push({val:Math.abs(Number(row.amount)),tone:t===20?'silver':(t===30?'gold':'copper')});}
seq.forEach((it,idx)=>{if(idx===0)showCostFlyNumber(it.val,it.tone);else setTimeout(()=>showCostFlyNumber(it.val,it.tone),idx*420);});}
function onChatCompletionSettled(_storyId='',charMsgId=''){if(!uiReady||!state.costAlertEnabled)return;clearCostProbeTimers();const mySeq=++costAlertRuntime.probeSeq;const probe=async()=>{if(mySeq!==costAlertRuntime.probeSeq||!state.costAlertEnabled)return;try{const[txData]=await Promise.all([apiGetBalanceList(10),syncCurrentUserSnapshot(true)]);if(mySeq!==costAlertRuntime.probeSeq)return;const rows=Array.isArray(txData?.list)?txData.list:[];const spends=rows.filter(isConsumptionRow);if(!spends.length)return;if(!costAlertRuntime.baselineReady){seedCostBaseline(rows);const top=spends[0],k=makeBalanceKey(top),ts=parseDateTimestamp(top.createTime);if((charMsgId&&String(top.messageId)===String(charMsgId))||(ts&&Math.abs(Date.now()-ts)<90000)){if(!costAlertRuntime.recentFliedKeys.has(k)){clearCostProbeTimers();costAlertRuntime.recentFliedKeys.add(k);flyThreeCoinDeltas(top);}
}
return;}
const fresh=[];for(const r of spends){const k=makeBalanceKey(r);if(k===costAlertRuntime.lastSeenKey)break;if(costAlertRuntime.recentFliedKeys.has(k))continue;const ts=parseDateTimestamp(r.createTime);if(ts&&costAlertRuntime.lastSeenTs&&ts<costAlertRuntime.lastSeenTs-5000)break;fresh.push({row:r,key:k,ts:ts||Date.now()});if(fresh.length>=2)break;}
if(fresh.length){clearCostProbeTimers();costAlertRuntime.lastSeenKey=fresh[0].key;costAlertRuntime.lastSeenTs=fresh[0].ts;fresh.forEach((it,idx)=>{costAlertRuntime.recentFliedKeys.add(it.key);if(idx===0)flyThreeCoinDeltas(it.row);else setTimeout(()=>flyThreeCoinDeltas(it.row),idx*520);});}
}catch(_){}
};[1200,3200,6500,11000].forEach((ms)=>costAlertRuntime.timers.push(setTimeout(()=>void probe(),ms)));}
async function fetchLmBillSummary(maxPages=8,tokOverride=null){const todayKey=getTodayDateKey(0);const yesterdayKey=getTodayDateKey(-1);const mk=(d)=>({date:d,count:0,copper:0,silver:0,gold:0,modelsMap:new Map()});const todayB=mk(todayKey),yesterdayB=mk(yesterdayKey);let cursor='';for(let page=1;page<=maxPages;page++){const data=await apiGetBalanceList(20,cursor,tokOverride);const rows=Array.isArray(data?.list)?data.list:[];if(!rows.length)break;let older=false;for(const r of rows){const dKey=String(r.createTime||'').slice(0,10)||(parseDateTimestamp(r.createTime)?formatDateOnly(parseDateTimestamp(r.createTime)):'');if(dKey&&dKey<yesterdayKey){older=true;continue;}
if(!isConsumptionRow(r))continue;const t=dKey===todayKey?todayB:(dKey===yesterdayKey?yesterdayB:null);if(!t)continue;const c=Math.abs(Number(r.copperDelta||0)),s=Math.abs(Number(r.silverDelta||0)),g=Math.abs(Number(r.goldDelta||0));const mName=String(r.modelName||r.details||'对话消耗').trim();t.count++;t.copper+=c;t.silver+=s;t.gold+=g;let m=t.modelsMap.get(mName);if(!m){m={name:mName,count:0,copper:0,silver:0,gold:0};t.modelsMap.set(mName,m);}
m.count++;m.copper+=c;m.silver+=s;m.gold+=g;}
if(older||!data?.hasMore||!data?.nextCursor)break;cursor=String(data.nextCursor);await sleep(50);}
const fin=(b)=>({date:b.date,count:b.count,copper:Math.round(b.copper*100)/100,silver:Math.round(b.silver*100)/100,gold:Math.round(b.gold*100)/100,models:[...b.modelsMap.values()].sort((a,b2)=>(b2.copper+b2.silver+b2.gold)-(a.copper+a.silver+a.gold)),});return{today:fin(todayB),yesterday:fin(yesterdayB),updatedTime:new Date().toLocaleTimeString('zh-CN',{hour12:false})};}
async function scanFollowAuthors(uid){if(!uid)return;const all=[];let total=0;for(let p=1;p<=40;p++){const data=await apiGetFollowList(uid,p,30);total=Number(data?.total||total||0);const rows=Array.isArray(data?.list)?data.list:[];if(!rows.length)break;for(const a of rows){const aUid=String(a.uid||'').trim();if(!aUid)continue;const prevProf=state.authorProfileCache.get(aUid);const item={uid:aUid,nickName:String(a.nickName||prevProf?.nickName||'未知作者'),avatarUrl:String(a.avatarUrl||prevProf?.avatarUrl||''),creatorLevel:Number(a.creatorLevel||prevProf?.creatorLevel||0)||0,};all.push(item);state.authorProfileCache.set(aUid,item);}
const tp=Number(data?.totalPages||0);if((tp>0&&p>=tp)||rows.length<30)break;await sleep(55);}
state.followAuthors=all;state.followTotal=total||all.length;}
function normalizeRoleTagList(rawTags,catDesc=''){const out=[];const seen=new Set();const push=(t)=>{const s=String(t||'').trim().replace(/^#/,'');if(s&&!seen.has(s)){seen.add(s);out.push(s);}
};if(catDesc)push(catDesc);if(Array.isArray(rawTags))rawTags.forEach(push);return out;}
function normalizeScenarioItem(s){return{id:String(s?.id||s?.scenarioId||'').trim(),title:String(s?.title||s?.scenarioDesc||s?.name||'默认开场白').trim(),description:String(s?.description||'').trim(),background:String(s?.background||'').trim(),tagSet:Array.isArray(s?.tagSet)?s.tagSet.map((t)=>String(t||'').trim()).filter(Boolean):[],storyId:s?.storyId?String(s.storyId).trim():'',time:String(s?.time||''),custom:Boolean(s?.custom),};}
async function ensureCharacterScenariosLoaded(characterId,force=false){const cid=String(characterId||'').trim();if(!cid)return[];if(!force&&state.scenariosByChar.has(cid))return state.scenariosByChar.get(cid);state.rolesLoadingScenarios.add(cid);if(uiReady&&state.view==='roles')renderRolesListOnly();try{const data=await apiGetScenarioList(cid);const arr=(Array.isArray(data)?data:(Array.isArray(data?.list)?data.list:[])).map(normalizeScenarioItem).filter((x)=>x.id);const roleRec=state.roles.find((r)=>r.characterId===cid);if(roleRec&&Array.isArray(roleRec.historyStories)){for(const h of roleRec.historyStories){const hit=arr.find((x)=>x.id===String(h.scenarioId||''));if(hit&&!hit.storyId&&h.storyId)hit.storyId=String(h.storyId);}
}
state.scenariosByChar.set(cid,arr);state.maskScenarioCache[cid]=arr.map((x)=>({id:x.id,title:x.title,description:x.description,storyId:x.storyId}));return arr;}catch(err){showToast(`读取开场白失败：${err?.message || err}`,'warn');return[];}finally{state.rolesLoadingScenarios.delete(cid);if(uiReady&&state.view==='roles')renderRolesListOnly();}
}
async function openScenarioConversation(characterId,scenarioObj){const cid=String(characterId||'').trim();if(!cid)return;if(scenarioObj?.storyId){W.location.href=`${location.origin}/story/${cid}/${scenarioObj.storyId}`;return;}
if(!scenarioObj?.id){W.location.href=`${location.origin}/home?detail=${cid}`;return;}
try{showToast(`正在进入「${scenarioObj.title}」对话...`,'info');const newStoryId=String(await apiCreateStory(cid,scenarioObj.id)||'').trim();if(!newStoryId)throw new Error('未返回有效会话 ID');scenarioObj.storyId=newStoryId;const roleHit=state.roles.find((r)=>r.characterId===cid);if(roleHit&&!roleHit.storyId)roleHit.storyId=newStoryId;if(Array.isArray(state.maskScenarioCache[cid])){const scHit=state.maskScenarioCache[cid].find((x)=>x.id===scenarioObj.id);if(scHit)scHit.storyId=newStoryId;}
await saveAllStateNow();W.location.href=`${location.origin}/story/${cid}/${newStoryId}`;}catch(err){showToast(`开启对话失败：${err?.message || err}`,'err');}
}
async function ensureAuthorWorksLoaded(uid,force=false){const cuid=String(uid||'').trim();if(!cuid)return[];if(!force&&state.authorWorksCache.has(cuid))return state.authorWorksCache.get(cuid);state.authorLoadingUids.add(cuid);if(uiReady&&state.view==='roles')renderRolesListOnly();try{const prevProf=state.authorProfileCache.get(cuid);if(!prevProf||!prevProf.creatorLevel||force){const info=await apiGetUserInfoByUid(cuid).catch(()=>null);if(info?.uid){state.authorProfileCache.set(cuid,{uid:cuid,nickName:String(info.nickName||prevProf?.nickName||'未知作者'),avatarUrl:String(info.avatarUrl||prevProf?.avatarUrl||''),creatorLevel:Number(info.creatorLevel||prevProf?.creatorLevel||0)||0,});}
}
const works=[];for(let p=1;p<=30;p++){const wk=await apiGetCreatorWorks(cuid,p,18);const wlist=Array.isArray(wk?.list)?wk.list:[];if(!wlist.length)break;for(const w of wlist){if(w?.id==null)continue;const cid=String(w.id);const curProf=state.authorProfileCache.get(cuid);const nick=String(w.creatorNickName||curProf?.nickName||'');if(nick&&(!curProf||!curProf.nickName||curProf.nickName==='未知作者')){state.authorProfileCache.set(cuid,{uid:cuid,nickName:nick,avatarUrl:String(w.creatorAvatarUrl||curProf?.avatarUrl||''),creatorLevel:Number(curProf?.creatorLevel||0)||0,});}
const alreadyInRoles=state.roles.some((r)=>r.characterId===cid);works.push({characterId:cid,name:String(w.name||'未命名角色').trim(),avatar:String(w.avatarUrl||w.avatar||w.cardImageUrl||'').trim(),introduction:String(w.introduction||'').trim(),categoryDesc:String(w.categoryDesc||'').trim(),tagSet:normalizeRoleTagList(w.tagSet,w.categoryDesc),collected:Boolean(Number(w.collected)===1||w.collected===true||alreadyInRoles),creatorUid:String(w.creatorUid||cuid),creatorNickName:nick,visibility:Number(w.visibility??1),});}
const tp=Number(wk?.totalPages||0);if((tp>0&&p>=tp)||wlist.length<18)break;await sleep(50);}
state.authorWorksCache.set(cuid,works);return works;}catch(err){showToast(`读取作者主页失败：${err?.message || err}`,'warn');return[];}finally{state.authorLoadingUids.delete(cuid);if(uiReady&&state.view==='roles'){renderRolesControlsBatchOnly();renderRolesListOnly();}
}
}
async function toggleRoleCollectState(cardObj,nextCollect){const cid=String(cardObj?.characterId||'').trim();if(!cid)return false;try{await apiToggleCollect(cid,Boolean(nextCollect));for(const works of state.authorWorksCache.values()){const hit=works.find((x)=>x.characterId===cid);if(hit)hit.collected=Boolean(nextCollect);}
if(nextCollect){state.authorSelectedWorks.delete(cid);const exist=state.roles.find((r)=>r.characterId===cid);if(!exist){state.roles.unshift({characterId:cid,name:String(cardObj.name||'未命名角色'),avatar:String(cardObj.avatar||''),introduction:String(cardObj.introduction||''),categoryDesc:String(cardObj.categoryDesc||''),tagSet:Array.isArray(cardObj.tagSet)?cardObj.tagSet.slice():[],collected:true,lastTime:new Date().toISOString(),storyId:String(cardObj.storyId||''),historyStories:[],creatorUid:String(cardObj.creatorUid||''),creatorNickName:String(cardObj.creatorNickName||''),isHidden:false,});}else{exist.collected=true;}
}else{state.roles=state.roles.filter((r)=>r.characterId!==cid);}
scheduleSaveAll();return true;}catch(err){showToast(`${nextCollect ? '收藏' : '取消收藏'}失败：${err?.message || err}`,'err');return false;}
}
function getExpandedUncollectedAuthorWorks(){const out=[];const seen=new Set();for(const uid of state.authorExpandedUids){const works=state.authorWorksCache.get(uid)||[];for(const w of works){if(!w.collected&&!seen.has(w.characterId)){seen.add(w.characterId);out.push(w);}
}
}
return out;}
async function batchCollectSelectedWorks(){const expandedUncol=getExpandedUncollectedAuthorWorks();const list=expandedUncol.filter((w)=>state.authorSelectedWorks.has(w.characterId));if(!list.length){showToast('请先勾选需要收藏的角色','warn');return;}
if(state.rolesBatchBusy)return;state.rolesBatchBusy=true;syncBackgroundUI();renderAll();let okCnt=0,lastUiTick=0,endMsg='',endTone='ok';try{setStatus(`准备批量收藏 ${list.length} 张角色...`);setProgress('批量收藏',6);for(let i=0;i<list.length;i++){const w=list[i];const ok=await toggleRoleCollectState(w,true);if(ok){okCnt++;triggerCardStarAnim(w.characterId);}
const now=Date.now();if(now-lastUiTick>350||i+1===list.length){lastUiTick=now;setStatus(`正在批量收藏 (${i + 1}/${list.length})：${w.name}...`);setProgress('批量收藏',Math.max(8,Math.round(((i+1)/list.length)*100)));}
if(i+1<list.length)await sleep(180);}
await saveAllStateNow();endMsg=`批量收藏完成：成功 ${okCnt}/${list.length} 张`;showToast(endMsg,'ok');}catch(err){endMsg=`批量收藏中断：${err?.message || err}`;endTone='err';showToast(endMsg,'err');}finally{state.rolesBatchBusy=false;syncBackgroundUI();if(endMsg)setStatus(endMsg,endTone);renderAll();}
}
async function scanCollectedRoles(incremental=false){if(state.rolesScanning)return;scanStoredAuth();if(!authToken){showToast('未检测到登录凭证，请确认已登录','err');return;}
state.rolesScanning=true;syncBackgroundUI();renderAll();let endMsg='',endTone='ok';let lastUiTick=0;const throttleStatus=(msg,pct,force=false)=>{const now=Date.now();if(force||now-lastUiTick>350){lastUiTick=now;setStatus(msg);setProgress('扫描',pct);}
};try{const u=state.currentUser||await syncCurrentUserSnapshot(true);if(u?.uid){throttleStatus('正在同步关注作者...',10,true);await scanFollowAuthors(u.uid).catch(()=>{});}
const prevByCid=new Map(state.roles.map((r)=>[r.characterId,r]));const collectedMap=new Map();for(let page=1;page<=100;page++){throttleStatus(`正在扫描收藏列表第 ${page} 页...`,Math.min(45,14+page*5));const data=await apiGetRecordsPage('COLLECTED',page,15);const rows=Array.isArray(data?.list)?data.list:[];if(!rows.length)break;for(const r of rows){const cid=String(r?.characterId||'').trim();if(!cid)continue;const prev=prevByCid.get(cid);const hist=Array.isArray(r.history)
?r.history.map((h)=>({scenarioId:String(h.scenarioId||''),storyId:String(h.storyId||''),scenarioDesc:String(h.scenarioDesc||'')})).filter((h)=>h.storyId)
:(Array.isArray(prev?.historyStories)?prev.historyStories:[]);const firstStory=hist[0]?.storyId||String(prev?.storyId||'');collectedMap.set(cid,{characterId:cid,name:String(r.name||prev?.name||'未命名角色').trim(),avatar:String(r.avatar||prev?.avatar||'').trim(),introduction:String(prev?.introduction||''),categoryDesc:String(prev?.categoryDesc||''),tagSet:Array.isArray(prev?.tagSet)?prev.tagSet.slice():[],collected:true,lastTime:String(r.lastSuccessMessageTime||r.history?.[0]?.time||prev?.lastTime||''),storyId:firstStory,historyStories:hist,creatorUid:String(prev?.creatorUid||''),creatorNickName:String(prev?.creatorNickName||''),isHidden:Boolean(prev?.isHidden),});}
const tp=Number(data?.totalPages||0);if((tp>0&&page>=tp)||rows.length<15)break;await sleep(60);}
const list=[...collectedMap.values()];const needDetail=incremental?list.filter((r)=>!r.creatorUid||!r.tagSet.length):list;for(let i=0;i<needDetail.length;i++){const item=needDetail[i];throttleStatus(`正在抓取角色标签与作者信息 (${i + 1}/${needDetail.length})...`,46+Math.round(((i+1)/Math.max(1,needDetail.length))*26));try{const det=await apiGetCharacterCardDetail(item.characterId);if(det&&typeof det==='object'){if(det.creatorUid)item.creatorUid=String(det.creatorUid);if(det.introduction)item.introduction=String(det.introduction).trim();if(Array.isArray(det.tagSet))item.tagSet=normalizeRoleTagList(det.tagSet,item.categoryDesc);if(!item.avatar&&det.cardImageUrl)item.avatar=String(det.cardImageUrl);}
}catch(_){try{const det2=await apiGetCharacterDetail(item.characterId,item.storyId||'');if(det2&&typeof det2==='object'){if(det2.creatorUid)item.creatorUid=String(det2.creatorUid);if(Array.isArray(det2.tagSet))item.tagSet=normalizeRoleTagList(det2.tagSet,item.categoryDesc);}
}catch(_2){}
}
if(i%4===3)await sleep(65);}
const creatorUids=[...new Set(list.map((r)=>r.creatorUid).filter((x)=>x&&x!==String(u?.uid||'')))];const publicIdMap=new Map();const creatorNameMap=new Map();for(const a of state.followAuthors){if(a.uid&&a.nickName)creatorNameMap.set(a.uid,a.nickName);}
for(let i=0;i<creatorUids.length;i++){const cuid=creatorUids[i];if(incremental&&state.authorWorksCache.has(cuid)){const cached=state.authorWorksCache.get(cuid);publicIdMap.set(cuid,new Set(cached.map((w)=>w.characterId)));if(cached[0]?.creatorNickName)creatorNameMap.set(cuid,cached[0].creatorNickName);continue;}
throttleStatus(`正在核验作者主页与隐藏状态 (${i + 1}/${creatorUids.length})...`,72+Math.round(((i+1)/Math.max(1,creatorUids.length))*26));const works=await ensureAuthorWorksLoaded(cuid,true);publicIdMap.set(cuid,new Set(works.map((w)=>w.characterId)));for(const w of works){if(w.creatorNickName&&!creatorNameMap.has(cuid))creatorNameMap.set(cuid,w.creatorNickName);const hit=collectedMap.get(w.characterId);if(hit){if(w.categoryDesc)hit.categoryDesc=w.categoryDesc;hit.tagSet=normalizeRoleTagList([...(w.tagSet||[]),...(hit.tagSet||[])],hit.categoryDesc);if(w.introduction&&!hit.introduction)hit.introduction=w.introduction;}
}
if(!creatorNameMap.has(cuid)){const uInf=await apiGetUserInfoByUid(cuid).catch(()=>null);if(uInf?.nickName){creatorNameMap.set(cuid,String(uInf.nickName));state.authorProfileCache.set(cuid,{uid:cuid,nickName:String(uInf.nickName),avatarUrl:String(uInf.avatarUrl||''),creatorLevel:Number(uInf.creatorLevel||0)||0,});}
}
await sleep(50);}
for(const r of list){if(r.creatorUid&&creatorNameMap.has(r.creatorUid))r.creatorNickName=creatorNameMap.get(r.creatorUid);if(r.creatorUid&&r.creatorUid===String(u?.uid||'')){r.creatorNickName=u?.nickName||'我自己';r.isHidden=false;}else if(r.creatorUid&&publicIdMap.has(r.creatorUid)){r.isHidden=!publicIdMap.get(r.creatorUid).has(String(r.characterId));}
}
state.roles=list.sort((a,b)=>parseDateTimestamp(b.lastTime)-parseDateTimestamp(a.lastTime));if(!state.lastStoryId&&state.roles[0]?.storyId)state.lastStoryId=state.roles[0].storyId;await saveAllStateNow();const hidCnt=state.roles.filter((x)=>x.isHidden).length;endMsg=`${incremental ? '同步新卡' : '扫描'}完成：收藏 ${state.roles.length} 张 · 关注 ${state.followTotal} 位作者 · 已隐藏 ${hidCnt} 张`;showToast(endMsg,'ok');}catch(err){endMsg=`扫描角色失败：${err?.message || err}`;endTone='err';showToast(`扫描失败：${err?.message || err}`,'err');}finally{state.rolesScanning=false;syncBackgroundUI();if(endMsg)setStatus(endMsg,endTone);renderAll();}
}
function getMergedAuthorsForRolesView(){const map=new Map();const put=(uid,nick,avatar,level=0)=>{const k=String(uid||'').trim();if(!k)return;const prev=map.get(k);const prof=state.authorProfileCache.get(k);map.set(k,{uid:k,nickName:String(nick||prev?.nickName||prof?.nickName||'未知作者'),avatarUrl:String(avatar||prev?.avatarUrl||prof?.avatarUrl||''),creatorLevel:Number(level||prev?.creatorLevel||prof?.creatorLevel||0)||0,followed:Boolean(prev?.followed),pinned:state.authorPinnedUids.includes(k),});};for(const a of state.followAuthors){put(a.uid,a.nickName,a.avatarUrl,a.creatorLevel||0);if(map.has(a.uid))map.get(a.uid).followed=true;}
for(const r of state.roles){if(!r.creatorUid)continue;put(r.creatorUid,r.creatorNickName,'');}
for(const cuid of state.authorCustomUids)put(cuid,'','');return[...map.values()].sort((a,b)=>{const pa=state.authorPinnedUids.indexOf(a.uid),pb=state.authorPinnedUids.indexOf(b.uid);if(pa!==-1||pb!==-1){if(pa===-1)return 1;if(pb===-1)return-1;return pa-pb;}
return(Number(b.followed)-Number(a.followed))||a.nickName.localeCompare(b.nickName,'zh-CN');});}
const GENDER_LABELS={0:'女',1:'男',2:'其他'};function normalizeMaskRecord(raw={}){const g=Number(raw.gender);return{id:String(raw.id||makeUid('msk')),characterId:String(raw.characterId||'').trim(),characterName:String(raw.characterName||'').trim(),scenarioId:String(raw.scenarioId||'').trim(),scenarioTitle:String(raw.scenarioTitle||'').trim(),cloudMaskId:String(raw.cloudMaskId||raw.maskId||'').trim(),appellation:String(raw.appellation||raw.maskName||'').trim().slice(0,60),gender:(g===1||g===2)?g:0,identityDesc:String(raw.identityDesc||raw.userDesc||raw.description||'').slice(0,2000),remark:String(raw.remark||'').trim().slice(0,30),updatedAt:Number(raw.updatedAt||Date.now()),};}
function getMaskTitle(m){const rem=String(m?.remark||'').trim();const app=String(m?.appellation||'').trim();if(rem&&app&&rem!==app)return`${app} · ${rem}`;return rem||app||'未命名面具';}
function getAllKnownRolesForMasks(){const map=new Map();const add=(cid,name,avatar,storyId)=>{const k=String(cid||'').trim();if(!k)return;const prev=map.get(k);map.set(k,{characterId:k,name:String(name||prev?.name||`角色 ${k}`),avatar:String(avatar||prev?.avatar||''),storyId:String(storyId||prev?.storyId||''),});};for(const r of(state.maskRoleCatalog||[]))add(r?.characterId,r?.name,r?.avatar,r?.storyId);for(const r of(state.roles||[]))add(r?.characterId,r?.name,r?.avatar,r?.storyId);for(const m of(state.maskLibrary||[]))if(m?.characterId)add(m.characterId,m.characterName,'','');return[...map.values()].sort((a,b)=>a.name.localeCompare(b.name,'zh-CN'));}
function resolveStoryIdForMaskApi(){const ctx=getActiveStoryContext();if(ctx?.storyId)return ctx.storyId;if(state.lastStoryId)return state.lastStoryId;const known=getAllKnownRolesForMasks().find((r)=>r.storyId);return known?.storyId||'0';}
async function ensureMaskRoleScenariosLoaded(characterId,force=false){const cid=String(characterId||'').trim();if(!cid||cid.startsWith('grp_'))return[];if(!force&&Array.isArray(state.maskScenarioCache[cid])&&state.maskScenarioCache[cid].length){return state.maskScenarioCache[cid];}
state.maskLoadingChars.add(cid);if(uiReady&&state.view==='masks')renderMasksListOnly();try{const data=await apiGetScenarioList(cid);const arr=(Array.isArray(data)?data:(Array.isArray(data?.list)?data.list:[])).map(normalizeScenarioItem).filter((x)=>x.id);state.scenariosByChar.set(cid,arr);const slim=arr.map((x)=>({id:x.id,title:x.title,description:x.description,storyId:x.storyId}));state.maskScenarioCache[cid]=slim;const withStory=slim.filter((x)=>x.storyId).slice(0,8);for(const sc of withStory){try{const[st,mk]=await Promise.all([apiGetChatSetting(sc.storyId).catch(()=>null),apiGetCurrentMask(sc.storyId).catch(()=>null),]);if(st&&typeof st==='object')state.maskStoryWbMap[sc.storyId]=String(st.runtimeWorldbookNo||'').trim();if(mk?.maskId)state.maskStoryCurrentMaskMap[sc.storyId]=String(mk.maskId).trim();}catch(_){}
}
scheduleSaveAll();return slim;}catch(_){return state.maskScenarioCache[cid]||[];}finally{state.maskLoadingChars.delete(cid);if(uiReady&&state.view==='masks')renderMasksListOnly();}
}
async function fetchMaskRoleCatalogIndependent(){const map=new Map(state.maskRoleCatalog.map((r)=>[String(r.characterId),{...r}]));for(const tab of['RECENT','COLLECTED']){for(let page=1;page<=20;page++){try{const data=await apiGetRecordsPage(tab,page,15);const rows=Array.isArray(data?.list)?data.list:[];if(!rows.length)break;for(const r of rows){const cid=String(r?.characterId||'').trim();if(!cid)continue;const prev=map.get(cid);const sid=String(r.history?.[0]?.storyId||prev?.storyId||'');map.set(cid,{characterId:cid,name:String(r.name||prev?.name||`角色 ${cid}`).trim(),avatar:String(r.avatar||prev?.avatar||'').trim(),storyId:sid,});}
const tp=Number(data?.totalPages||0);if((tp>0&&page>=tp)||rows.length<15)break;await sleep(45);}catch(_){break;}
}
}
state.maskRoleCatalog=[...map.values()];return state.maskRoleCatalog;}
function guessRoleByMaskRemark(maskObj,catalog){const rem=String(maskObj?.remark||'').trim().toLowerCase();if(!rem||rem.length<1)return null;if(/^(测试|默认|通用|自用|副本|模板|未命名)$/.test(rem))return null;let best=null;for(const r of catalog){const rn=String(r.name||'').trim().toLowerCase();if(!rn)continue;if(rn===rem)return r;if(rem.length>=2&&(rn.includes(rem)||rem.includes(rn))){if(!best||rn.length<best.name.length)best=r;}
}
if(best)return best;if(rem.length===1&&/[\u4e00-\u9fff]/.test(rem)){const starts=catalog.filter((r)=>String(r.name||'').trim().startsWith(rem));if(starts.length===1)return starts[0];}
return null;}
async function syncMasksFromCloud(silent=false){if(state.maskBusy)return;scanStoredAuth();if(!authToken){if(!silent)showToast('未检测到登录凭证','err');return;}
const showBar=!silent;state.maskBusy=true;if(showBar)syncBackgroundUI();renderControls();let endMsg='',endTone='ok';try{if(showBar){setStatus('正在同步角色、开场白与面具数据...');setProgress('同步面具',12);}
const catalog=await fetchMaskRoleCatalogIndependent();if(showBar)setProgress('同步面具',28);const sid=resolveStoryIdForMaskApi();const allCloud=[];for(let page=1;page<=20;page++){const list=await apiGetMaskList(sid,page,50);const arr=Array.isArray(list)?list:(Array.isArray(list?.list)?list.list:[]);if(!arr.length)break;allCloud.push(...arr);if(arr.length<50)break;await sleep(45);}
state.maskCloudList=allCloud;const cloudMaskToTarget=new Map();const probeRoles=[];const ctx=getActiveStoryContext();if(ctx?.storyId){const curRole=catalog.find((r)=>r.characterId===ctx.characterId);probeRoles.push({characterId:ctx.characterId,name:curRole?.name||`角色 ${ctx.characterId}`,storyId:ctx.storyId,isCurrent:true});}
for(const r of catalog){if(r.storyId&&!probeRoles.some((x)=>x.characterId===r.characterId)){probeRoles.push({...r,isCurrent:false});if(probeRoles.length>=20)break;}
}
for(let i=0;i<probeRoles.length;i++){const pr=probeRoles[i];if(showBar)setProgress('同步面具',32+Math.round(((i+1)/Math.max(1,probeRoles.length))*58));try{const scList=await apiGetScenarioList(pr.characterId)
.then((d)=>(Array.isArray(d)?d:[]).map(normalizeScenarioItem).filter((x)=>x.id))
.catch(()=>[]);if(scList.length){state.scenariosByChar.set(pr.characterId,scList);state.maskScenarioCache[pr.characterId]=scList.map((x)=>({id:x.id,title:x.title,description:x.description,storyId:x.storyId}));}
const storyTargets=[];for(const sc of scList){if(sc.storyId)storyTargets.push({storyId:sc.storyId,scenarioId:sc.id,scenarioTitle:sc.title});}
if(pr.storyId&&!storyTargets.some((t)=>t.storyId===pr.storyId)){storyTargets.push({storyId:pr.storyId,scenarioId:scList[0]?.id||'',scenarioTitle:scList[0]?.title||''});}
for(const stg of storyTargets.slice(0,6)){try{const[det,chatSt]=await Promise.all([apiGetCurrentMask(stg.storyId).catch(()=>null),apiGetChatSetting(stg.storyId).catch(()=>null),]);if(chatSt&&typeof chatSt==='object'){state.maskStoryWbMap[stg.storyId]=String(chatSt.runtimeWorldbookNo||'').trim();if(!stg.scenarioTitle&&chatSt.scenarioDesc)stg.scenarioTitle=String(chatSt.scenarioDesc).trim();}
const mid=det?.maskId?String(det.maskId).trim():'';if(mid){state.maskStoryCurrentMaskMap[stg.storyId]=mid;if(pr.isCurrent&&stg.storyId===ctx?.storyId)state.maskCurrentCloudId=mid;if(!cloudMaskToTarget.has(mid)){cloudMaskToTarget.set(mid,{characterId:pr.characterId,name:pr.name,scenarioId:stg.scenarioId,scenarioTitle:stg.scenarioTitle,storyId:stg.storyId,});}
}
}catch(_){}
}
}catch(_){}
if(i%3===2)await sleep(50);}
let added=0,autoGrouped=0;for(const cm of allCloud){const mid=String(cm.maskId||'').trim();if(!mid)continue;let local=state.maskLibrary.find((x)=>x.cloudMaskId===mid)
||state.maskLibrary.find((x)=>!x.cloudMaskId&&x.appellation===String(cm.appellation||'').trim()&&x.remark===String(cm.remark||'').trim());const boundT=cloudMaskToTarget.get(mid)||null;if(local){local.cloudMaskId=mid;local.appellation=String(cm.appellation||'').trim();local.gender=[0,1,2].includes(Number(cm.gender))?Number(cm.gender):0;local.identityDesc=String(cm.identityDesc||'').slice(0,2000);local.remark=String(cm.remark||'').trim().slice(0,30);if(!local.characterId){const targetRole=boundT||guessRoleByMaskRemark(local,catalog);if(targetRole){local.characterId=targetRole.characterId;local.characterName=targetRole.name;if(targetRole.scenarioId){local.scenarioId=targetRole.scenarioId;local.scenarioTitle=targetRole.scenarioTitle||'';}
autoGrouped++;}
}else if(boundT&&boundT.characterId===local.characterId&&!local.scenarioId&&boundT.scenarioId){local.scenarioId=boundT.scenarioId;local.scenarioTitle=boundT.scenarioTitle||'';}
if(boundT){state.maskRoleBindings[boundT.characterId]=local.id;if(boundT.scenarioId)state.maskScenarioBindings[`${boundT.characterId}::${boundT.scenarioId}`]=local.id;}
}else{const rec=normalizeMaskRecord({cloudMaskId:mid,appellation:cm.appellation,gender:cm.gender,identityDesc:cm.identityDesc,remark:cm.remark,});const targetRole=boundT||guessRoleByMaskRemark(rec,catalog);if(targetRole){rec.characterId=targetRole.characterId;rec.characterName=targetRole.name;if(targetRole.scenarioId){rec.scenarioId=targetRole.scenarioId;rec.scenarioTitle=targetRole.scenarioTitle||'';}
autoGrouped++;}
state.maskLibrary.unshift(rec);if(boundT){state.maskRoleBindings[boundT.characterId]=rec.id;if(boundT.scenarioId)state.maskScenarioBindings[`${boundT.characterId}::${boundT.scenarioId}`]=rec.id;}
added++;}
}
for(const m of state.maskLibrary){if(!m.characterId){const hit=guessRoleByMaskRemark(m,catalog);if(hit){m.characterId=hit.characterId;m.characterName=hit.name;autoGrouped++;}
}
}
if(!state.wbList.length)void syncAllWorldbooks(true);await saveAllStateNow();if(showBar){endMsg=`已同步 ${allCloud.length} 个面具（新增 ${added}，自动归类 ${autoGrouped}）`;showToast(endMsg,'ok');}
}catch(err){if(showBar){endMsg=`同步面具失败：${err?.message || err}`;endTone='err';showToast(`同步失败：${err?.message || err}`,'err');}
}finally{state.maskBusy=false;syncBackgroundUI();if(showBar&&endMsg)setStatus(endMsg,endTone);renderAll();}
}
async function pushAndApplyLocalMask(localMask,opts={}){if(!localMask||state.maskBusy)return false;scanStoredAuth();if(!authToken){if(!opts.silent)showToast('未检测到登录凭证','err');return false;}
const ctx=getActiveStoryContext();const targetStoryId=String(opts.storyId||ctx?.storyId||'').trim();const sidForSave=targetStoryId||resolveStoryIdForMaskApi();state.maskBusy=true;renderAll();try{let cloudId=localMask.cloudMaskId;if(cloudId){await apiSaveMask({maskId:cloudId,appellation:localMask.appellation,identityDesc:localMask.identityDesc,gender:localMask.gender,remark:localMask.remark});}else{cloudId=String(await apiSaveMask({appellation:localMask.appellation,identityDesc:localMask.identityDesc,gender:localMask.gender,remark:localMask.remark,storyId:Number(sidForSave)||0})||'').trim();if(cloudId)localMask.cloudMaskId=cloudId;}
if(targetStoryId&&cloudId){await apiSwitchMask(targetStoryId,cloudId);state.maskStoryCurrentMaskMap[targetStoryId]=cloudId;if(ctx?.storyId===targetStoryId)state.maskCurrentCloudId=cloudId;const bindCid=localMask.characterId||ctx?.characterId||'';if(bindCid){state.maskRoleBindings[bindCid]=localMask.id;if(!localMask.characterId){const cname=getAllKnownRolesForMasks().find((r)=>r.characterId===bindCid)?.name||`角色 ${bindCid}`;localMask.characterId=bindCid;localMask.characterName=cname;state.maskExpandedGroups.add(bindCid);}
if(localMask.scenarioId){state.maskScenarioBindings[`${bindCid}::${localMask.scenarioId}`]=localMask.id;}
}
await saveAllStateNow();if(!opts.silent){const isCurPage=Boolean(ctx?.storyId===targetStoryId);const tip=`已应用面具「${getMaskTitle(localMask)}」${(isCurPage && state.maskAutoRefreshAfterSwitch) ? '，正在刷新...' : '（免刷新生效）'}`;showToast(tip,'ok');}
if(ctx?.storyId===targetStoryId&&state.maskAutoRefreshAfterSwitch&&!opts.skipRefresh)setTimeout(()=>W.location.reload(),450);}else{await saveAllStateNow();if(!opts.silent)showToast(`已保存面具「${getMaskTitle(localMask)}」`,'ok');}
return true;}catch(err){if(!opts.silent)showToast(`操作面具失败：${err?.message || err}`,'err');return false;}finally{state.maskBusy=false;syncBackgroundUI();renderAll();}
}
async function bindWorldbookForScenarioStory(storyId,wbNo,wbName=''){const sid=String(storyId||'').trim();if(!sid){showToast('该开场白尚未开启对话，请先点「去对话」后再绑定世界书','warn');return;}
try{await apiSetChatSetting({storyId:Number(sid),runtimeWorldbookNo:String(wbNo||'')});state.maskStoryWbMap[sid]=String(wbNo||'');const ctx=getActiveStoryContext();if(ctx?.storyId===sid){state.wbCurrentStoryWbNo=String(wbNo||'');state.wbCurrentStoryWbName=wbNo?(wbName||state.wbList.find((x)=>String(x.wbNo)===String(wbNo))?.name||''):'';if(typeof memZoneOnWorldbookChanged==='function')void memZoneOnWorldbookChanged();}
scheduleSaveAll();showToast(wbNo?`已为该故事线切换世界书「${wbName || wbNo}」`:'已解绑该故事线世界书','ok');if(uiReady&&state.view==='masks')renderMasksListOnly();}catch(err){showToast(`切换世界书失败：${err?.message || err}`,'err');}
}
async function spawnFromSharedMask(master,applyNow=false){if(!master)return;const ctx=getActiveStoryContext();const targetCid=applyNow&&ctx?.characterId?ctx.characterId:'';const targetCname=targetCid?(getAllKnownRolesForMasks().find((r)=>r.characterId===targetCid)?.name||`角色 ${targetCid}`):'';const copy=normalizeMaskRecord({...master,id:makeUid('msk'),cloudMaskId:'',characterId:targetCid,characterName:targetCname,scenarioId:'',scenarioTitle:''});state.maskLibrary.unshift(copy);if(!targetCid)state.maskStagingOpen=true;else state.maskExpandedGroups.add(targetCid);await saveAllStateNow();if(applyNow)await pushAndApplyLocalMask(copy);else{showToast(`已派生副本「${getMaskTitle(copy)}」至面具暂存处（母本保留）`,'ok');renderAll();}
}
async function maybeAutoSwitchBoundMaskOnChatEnter(ctx){if(!state.maskAutoSwitchBound||!ctx?.characterId||!ctx?.storyId)return;let boundId='';try{const scList=await ensureMaskRoleScenariosLoaded(ctx.characterId,false);const hitSc=scList.find((x)=>x.storyId===ctx.storyId);if(hitSc?.id)boundId=state.maskScenarioBindings[`${ctx.characterId}::${hitSc.id}`]||'';}catch(_){}
if(!boundId)boundId=state.maskRoleBindings[ctx.characterId]||'';const local=boundId?state.maskLibrary.find((x)=>x.id===boundId):null;if(!local)return;try{const cur=await apiGetCurrentMask(ctx.storyId).catch(()=>null);if(local.cloudMaskId&&cur?.maskId&&String(cur.maskId)===local.cloudMaskId)return;const ok=await pushAndApplyLocalMask(local,{silent:true,skipRefresh:true,storyId:ctx.storyId});if(ok)showPortalToast(`已自动切换至绑定面具「${getMaskTitle(local)}」`,'ok');}catch(_){}
}
async function deleteLocalOrCloudMask(localMask){if(!localMask)return;const title=getMaskTitle(localMask);if(localMask.cloudMaskId){if(W.confirm(`删除面具「${title}」：\n点击「确定」= 同时删除平台与本地记录\n点击「取消」= 稍后选择是否仅删本地`)){try{await apiDeleteMask(localMask.cloudMaskId);state.maskCloudList=state.maskCloudList.filter((x)=>String(x.maskId)!==localMask.cloudMaskId);state.maskLibrary=state.maskLibrary.filter((x)=>x.id!==localMask.id);await saveAllStateNow();showToast(`已删除面具「${title}」`,'ok');renderAll();return;}catch(err){showToast(`删除失败：${err?.message || err}`,'err');return;}
}
}
if(!W.confirm(`仅从本地库移除面具「${title}」吗？`))return;state.maskLibrary=state.maskLibrary.filter((x)=>x.id!==localMask.id);await saveAllStateNow();showToast(`已移除「${title}」`,'ok');renderAll();}
function exportMasksJsonBackup(){const data={schema:'lmh-masks-backup-v3',version:SCRIPT_VERSION,exportedAt:new Date().toISOString(),masks:state.maskLibrary,sharedMasks:state.maskSharedLibrary};downloadBlobFile(`Lumao人设面具备份_${getTodayDateKey()}.json`,new Blob([JSON.stringify(data,null,2)],{type:'application/json;charset=utf-8'}));showToast(`已导出 ${state.maskLibrary.length} 个面具 + ${state.maskSharedLibrary.length} 个共享母本`,'ok');}
async function importMasksJsonFile(file){try{const parsed=JSON.parse(await file.text());const rawMasks=Array.isArray(parsed)?parsed:(Array.isArray(parsed?.masks)?parsed.masks:[]);const rawShared=Array.isArray(parsed?.sharedMasks)?parsed.sharedMasks:[];let addM=0,addS=0;for(const item of rawMasks){const norm=normalizeMaskRecord({...item,id:makeUid('msk'),cloudMaskId:''});if(!state.maskLibrary.some((x)=>x.appellation===norm.appellation&&x.remark===norm.remark&&x.identityDesc===norm.identityDesc)){state.maskLibrary.push(norm);addM++;}
}
for(const item of rawShared){const norm=normalizeMaskRecord({...item,id:makeUid('shmsk'),characterId:'',characterName:'',scenarioId:'',scenarioTitle:'',cloudMaskId:''});if(!state.maskSharedLibrary.some((x)=>x.appellation===norm.appellation&&x.remark===norm.remark&&x.identityDesc===norm.identityDesc)){state.maskSharedLibrary.push(norm);addS++;}
}
await saveAllStateNow();showToast(`导入完成：新增 ${addM} 个面具、${addS} 个共享母本`,'ok');renderAll();}catch(err){showToast(`导入失败：${err?.message || err}`,'err');}
}
const WB_POSITION_LABELS={0:'角色定义之前',1:'角色定义之后',2:'插入深度',3:'作者注释'};const WB_SCENE_PRESETS={core_cmd:{label:'常驻核心指令',desc:'文风/禁词/行为约束 · 深度1 · 顺序30 · 置顶',apply:(e)=>({...e,type:0,position:2,depth:1,role:0,priority:30,probability:100,preventRecursion:true,excludeRecursion:true,enabled:true,_pinTop:true}),},world_base:{label:'基础世界观',desc:'舞台背景/力量法则 · 角色定义之前 · 顺序100',apply:(e)=>({...e,type:0,position:0,depth:4,role:0,priority:100,probability:100,preventRecursion:true,excludeRecursion:true,enabled:true}),},history_mem:{label:'历史回忆',desc:'前情提要/已发生剧情 · 深度4 · 顺序10',apply:(e)=>({...e,type:0,position:2,depth:4,role:0,priority:10,probability:100,preventRecursion:true,excludeRecursion:true,enabled:true}),},keyword_lore:{label:'按需彩蛋',desc:'配角/门派/物品 · 关键词触发 · 深度4 · 顺序50',apply:(e)=>({...e,type:1,position:2,depth:4,role:0,priority:50,probability:100,preventRecursion:true,excludeRecursion:true,enabled:true,_pinBottom:true}),},};function normalizeWbEntry(raw={},idx=0){const content=String(raw.content??'');const splitKeys=(v)=>Array.isArray(v)
?v.map((k)=>String(k||'').trim()).filter(Boolean)
:(typeof v==='string'?v.split(/[，,]/).map((s)=>s.trim()).filter(Boolean):[]);return{localEntryId:String(raw.localEntryId||makeUid('wbe')),uid:Number(raw.uid)>0?Number(raw.uid):(idx+1),name:String(raw.name||`条目 ${idx + 1}`).trim(),content,type:Number(raw.type)===1?1:0,primaryKeys:splitKeys(raw.primaryKeys),secondaryKeys:splitKeys(raw.secondaryKeys),selectiveLogic:Number(raw.selectiveLogic||0)||0,position:Number.isFinite(Number(raw.position))?Number(raw.position):2,depth:Number.isFinite(Number(raw.depth))?Number(raw.depth):4,role:Number.isFinite(Number(raw.role))?Number(raw.role):0,priority:Number.isFinite(Number(raw.priority))?Number(raw.priority):10,probability:Number.isFinite(Number(raw.probability))?Number(raw.probability):100,preventRecursion:raw.preventRecursion!==false,excludeRecursion:raw.excludeRecursion!==false,enabled:raw.enabled!==false,sortOrder:idx,tokenCount:Number(raw.tokenCount)>0?Number(raw.tokenCount):estimateTokens(content),extraFields:(raw.extraFields&&typeof raw.extraFields==='object')?raw.extraFields:{},};}
function normalizeWbTagsStr(tags){if(typeof tags==='string'){try{const arr=JSON.parse(tags);if(Array.isArray(arr)&&arr.length)return JSON.stringify(arr.map(String));}catch(_){}
const parts=tags.split(/[，,]/).map((s)=>s.trim()).filter(Boolean);return JSON.stringify(parts.length?parts:['对话指令']);}
if(Array.isArray(tags)&&tags.length)return JSON.stringify(tags.map(String));return JSON.stringify(['对话指令']);}
function normalizeWbBook(raw={}){const entries=Array.isArray(raw.entries)?raw.entries.map((e,i)=>normalizeWbEntry(e,i)):[];return{localId:String(raw.localId||makeUid('wb')),wbNo:String(raw.wbNo||'').trim(),name:String(raw.name||'未命名世界书').trim().slice(0,20),description:String(raw.description||'自用').trim().slice(0,100)||'自用',image:String(raw.image||''),tags:normalizeWbTagsStr(raw.tags),visibility:Number(raw.visibility||0)||0,scanDepth:Math.max(1,Math.min(10,Number(raw.scanDepth||2)||2)),recursionMaxSteps:Math.max(1,Number(raw.recursionMaxSteps||1)||1),tokenBudget:Math.max(100,Number(raw.tokenBudget||10000)||10000),activeEntries:Math.max(1,Number(raw.activeEntries||20)||20),caseSensitive:Number(raw.caseSensitive||0)||0,matchWholeWords:Number(raw.matchWholeWords||0)||0,publishToPlaza:false,entries,updatedAt:Number(raw.updatedAt||Date.now()),};}
function buildWbSavePayload(book){const norm=normalizeWbBook(book);let uidSeq=norm.entries.reduce((m,e)=>Math.max(m,Number(e.uid)||0),0);const entries=norm.entries.map((e,idx)=>({uid:Number(e.uid)>0?Number(e.uid):(++uidSeq),name:String(e.name||`条目 ${idx + 1}`).trim(),content:String(e.content||''),type:Number(e.type)===1?1:0,primaryKeys:Array.isArray(e.primaryKeys)?e.primaryKeys:[],secondaryKeys:Array.isArray(e.secondaryKeys)?e.secondaryKeys:[],selectiveLogic:Number(e.selectiveLogic||0)||0,position:Number.isFinite(Number(e.position))?Number(e.position):2,depth:Number.isFinite(Number(e.depth))?Number(e.depth):4,role:Number.isFinite(Number(e.role))?Number(e.role):0,priority:Number.isFinite(Number(e.priority))?Number(e.priority):10,probability:Number.isFinite(Number(e.probability))?Number(e.probability):100,preventRecursion:e.preventRecursion!==false,excludeRecursion:e.excludeRecursion!==false,enabled:e.enabled!==false,sortOrder:idx,tokenCount:estimateTokens(e.content),extraFields:(e.extraFields&&typeof e.extraFields==='object')?e.extraFields:{},}));const payload={name:norm.name,description:norm.description,image:norm.image||'',tags:norm.tags,visibility:norm.visibility,scanDepth:norm.scanDepth,recursionMaxSteps:norm.recursionMaxSteps,tokenBudget:norm.tokenBudget,activeEntries:norm.activeEntries,caseSensitive:norm.caseSensitive,matchWholeWords:norm.matchWholeWords,publishToPlaza:false,entries,};if(norm.wbNo)payload.wbNo=norm.wbNo;return payload;}
function pushWbLocalSnapshot(wbDetail,reason='自动备份'){if(!wbDetail||!wbDetail.wbNo)return;state.wbSnapshots.unshift({id:makeUid('snap'),wbNo:String(wbDetail.wbNo),name:String(wbDetail.name||''),reason,savedAt:Date.now(),book:normalizeWbBook(wbDetail)});if(state.wbSnapshots.length>30)state.wbSnapshots=state.wbSnapshots.slice(0,30);scheduleSaveAll();}
function applyCapacityGuardToBook(book,autoExpand=state.wbAutoGuard){const enabled=(book.entries||[]).filter((e)=>e.enabled);const constTok=enabled.filter((e)=>Number(e.type)===0).reduce((s,e)=>s+estimateTokens(e.content),0);const allTok=enabled.reduce((s,e)=>s+estimateTokens(e.content),0);const notices=[];if(enabled.length>Number(book.activeEntries||20)){const nextAct=enabled.length+5;if(autoExpand){book.activeEntries=nextAct;notices.push(`条目上限扩至 ${nextAct}`);}
else notices.push(`已启用 ${enabled.length} 条超过上限 ${book.activeEntries}`);}
if(constTok>Number(book.tokenBudget||1000)){const nextB=Math.ceil((Math.max(constTok+1000,allTok)+1500)/1000)*1000;if(autoExpand){book.tokenBudget=nextB;notices.push(`Token 上限扩至 ${nextB}`);}
else notices.push(`常驻 Token (${constTok}) 超过上限 ${book.tokenBudget}`);}
return{enabledCount:enabled.length,constTok,notices};}
function diagnoseWorldbook(book){const issues=[];const entries=book.entries||[];const enabled=entries.filter((e)=>e.enabled);const constTok=enabled.filter((e)=>Number(e.type)===0).reduce((s,e)=>s+estimateTokens(e.content),0);if(enabled.length>book.activeEntries)issues.push(`已启用 ${enabled.length} 条超过条目上限 (${book.activeEntries})`);if(constTok>book.tokenBudget)issues.push(`常驻条目约 ${constTok} Token 超过激活上限 (${book.tokenBudget})`);const longNoRec=enabled.filter((e)=>estimateTokens(e.content)>=200&&!e.preventRecursion);if(longNoRec.length)issues.push(`${longNoRec.length} 条长条目未勾选「防止进一步递归」`);let seenKw=false,kwBeforeConst=false;for(const e of enabled){if(Number(e.type)===1)seenKw=true;else if(seenKw){kwBeforeConst=true;break;}}
if(kwBeforeConst)issues.push('常驻条目排在了关键词条目之后');return{issues,enabledCount:enabled.length,constTok};}
function autoOptimizeWorldbook(book){const entries=book.entries||[];entries.forEach((e)=>{if(estimateTokens(e.content)>=200){e.preventRecursion=true;e.excludeRecursion=true;}});const isHelper=(e)=>/^(?:【助手】|【小助手】)/.test(String(e.name||''));entries.sort((a,b)=>(isHelper(a)?0:(Number(a.type)===0?1:2))-(isHelper(b)?0:(Number(b.type)===0?1:2)));entries.forEach((e,i)=>{e.sortOrder=i;});return applyCapacityGuardToBook(book,true);}
async function syncAllWorldbooks(silent=false){if(state.wbBusy)return;scanStoredAuth();if(!authToken){if(!silent)showToast('未检测到登录凭证','err');return;}
state.wbBusy=true;renderControls();try{const all=[];let cTime='',cId='';for(let page=1;page<=20;page++){const data=await apiGetWorldbookList(20,cTime,cId);const list=Array.isArray(data?.list)?data.list:[];if(!list.length)break;all.push(...list);if(!data?.hasMore||!data?.nextCursorId)break;cTime=String(data.nextCursorTime||'');cId=String(data.nextCursorId||'');await sleep(45);}
state.wbList=all;const ctx=getActiveStoryContext();if(ctx?.storyId){try{const st=await apiGetChatSetting(ctx.storyId);state.wbCurrentStoryWbNo=String(st?.runtimeWorldbookNo||'').trim();state.wbCurrentStoryWbName=all.find((x)=>String(x.wbNo)===state.wbCurrentStoryWbNo)?.name||'';if(!state.wbCurrentStoryWbName&&state.wbCurrentStoryWbNo){const rt=await apiGetRuntimeWbSummary(ctx.storyId).catch(()=>null);state.wbCurrentStoryWbName=String(rt?.name||'');}
}catch(_){}
}
if(!silent)showToast(`已刷新 ${all.length} 本世界书`,'ok');}catch(err){if(!silent)showToast(`刷新失败：${err?.message || err}`,'err');}finally{state.wbBusy=false;syncBackgroundUI();renderAll();}
}
async function ensureWorldbookDetailLoaded(wbNo,forceReload=false){if(!wbNo)return null;if(!forceReload&&state.wbDetailCache.has(wbNo))return state.wbDetailCache.get(wbNo);state.wbLoadingNos.add(wbNo);renderMainList();try{const det=await apiGetWorldbookDetail(wbNo);const book=normalizeWbBook(det);state.wbDetailCache.set(wbNo,book);state.wbDirtyNos.delete(wbNo);return book;}catch(err){showToast(`读取条目失败：${err?.message || err}`,'err');return null;}finally{state.wbLoadingNos.delete(wbNo);renderMainList();}
}
async function saveWorldbookDirect(book,forceNew=false){if(!book||state.wbBusy)return null;const norm=normalizeWbBook(book);if(!norm.name.trim()){showToast('世界书名称不能为空','warn');return null;}
if(!norm.entries.length){showToast('请至少添加 1 条条目','warn');return null;}
if(forceNew)norm.wbNo='';const guard=applyCapacityGuardToBook(norm,state.wbAutoGuard);state.wbBusy=true;renderAll();try{const res=await apiSaveWorldbook(buildWbSavePayload(norm));const newNo=String(res?.wbNo||norm.wbNo||'');if(newNo){norm.wbNo=newNo;state.wbDetailCache.set(newNo,norm);state.wbDirtyNos.delete(newNo);state.wbExpandedNos.add(newNo);}
await syncAllWorldbooks(true);const extra=guard.notices.length?`（${guard.notices.join('；')}）`:'';showToast(`${forceNew ? '已新建世界书' : '已保存'}「${norm.name}」${extra}`,'ok');return norm;}catch(err){showToast(`保存失败：${err?.message || err}`,'err');return null;}finally{state.wbBusy=false;syncBackgroundUI();renderAll();}
}
async function bindWorldbookToCurrentStory(wbNo,wbName=''){const ctx=getActiveStoryContext();if(!ctx?.storyId){showToast('请先进入角色对话页再切换绑定','warn');return;}
try{await apiSetChatSetting({storyId:Number(ctx.storyId),runtimeWorldbookNo:String(wbNo||'')});state.wbCurrentStoryWbNo=String(wbNo||'');state.wbCurrentStoryWbName=wbNo?(wbName||state.wbList.find((x)=>String(x.wbNo)===String(wbNo))?.name||''):'';showToast(wbNo?`已为当前对话应用「${state.wbCurrentStoryWbName || wbNo}」`:'已取消当前对话世界书绑定','ok');if(typeof memZoneOnWorldbookChanged==='function')void memZoneOnWorldbookChanged();renderAll();}catch(err){showToast(`绑定失败：${err?.message || err}`,'err');}
}
async function deleteWorldbookFromPlatform(wbNo,wbName=''){const no=String(wbNo||'').trim();if(!no||state.wbBusy)return;const displayName=wbName||state.wbDetailCache.get(no)?.name||state.wbList.find((x)=>String(x.wbNo)===no)?.name||no;const isBound=no===state.wbCurrentStoryWbNo;const tip=isBound
?`世界书「${displayName}」正绑定在当前对话中！
确认永久删除吗？将同步删除平台上的该世界书（不可撤销）。`
:`确认永久删除世界书「${displayName}」吗？
将同步删除平台上的该世界书（不可撤销）。`;if(!W.confirm(tip))return;state.wbBusy=true;renderControls();try{await apiDeleteWorldbook(no);state.wbList=state.wbList.filter((x)=>String(x.wbNo)!==no);state.wbDetailCache.delete(no);state.wbDirtyNos.delete(no);state.wbExpandedNos.delete(no);state.wbSelectedByNo.delete(no);if(isBound){state.wbCurrentStoryWbNo='';state.wbCurrentStoryWbName='';if(typeof memRuntime==='object'&&memRuntime.boundWbNo===no){memRuntime.boundWbNo='';memRuntime.boundWbName='';memRuntime.wbCacheTs=0;}
}
showToast(`已同步删除世界书「${displayName}」`,'ok');}catch(err){showToast(`删除失败：${err?.message || err}`,'err');}finally{state.wbBusy=false;syncBackgroundUI();renderAll();}
}
function exportBookJson(book){if(!book)return;const payload=buildWbSavePayload(book);downloadBlobFile(`世界书_${payload.name}_${getTodayDateKey()}.json`,new Blob([JSON.stringify(payload,null,2)],{type:'application/json;charset=utf-8'}));showToast(`已导出「${payload.name}」JSON`,'ok');}
async function importEntriesJsonIntoBook(file,targetBook){try{const parsed=JSON.parse(await file.text());let rawEntries=[];if(Array.isArray(parsed))rawEntries=parsed;else if(Array.isArray(parsed?.entries))rawEntries=parsed.entries;else if(parsed?.entries&&typeof parsed.entries==='object'){rawEntries=Object.values(parsed.entries).map((e)=>({name:e.comment||e.name||'导入条目',content:e.content||'',type:e.constant?0:1,primaryKeys:Array.isArray(e.key)?e.key:(Array.isArray(e.primaryKeys)?e.primaryKeys:[]),secondaryKeys:Array.isArray(e.keysecondary)?e.keysecondary:(Array.isArray(e.secondaryKeys)?e.secondaryKeys:[]),position:Number(e.position)===4?2:(Number(e.position)||2),depth:Number.isFinite(Number(e.depth))?Number(e.depth):4,priority:Number.isFinite(Number(e.order))?Number(e.order):(Number(e.priority)||10),probability:Number.isFinite(Number(e.probability))?Number(e.probability):100,enabled:e.disable===true?false:(e.enabled!==false),preventRecursion:true,excludeRecursion:true,}));}
if(!rawEntries.length){showToast('未识别到可导入的条目','warn');return;}
const base=targetBook.entries.length;targetBook.entries.push(...rawEntries.map((e,i)=>normalizeWbEntry(e,base+i)));if(targetBook.wbNo)state.wbDirtyNos.add(targetBook.wbNo);showToast(`已导入 ${rawEntries.length} 条条目，请点「保存修改」生效`,'ok');renderMainList();}catch(err){showToast(`JSON 解析失败：${err?.message || err}`,'err');}
}
const WB_ENTRY_MEM_CMD='【助手】记忆区输出与屏蔽指令';const WB_ENTRY_MEM_ARCHIVE='【助手】临时记忆归档指令';const WB_ENTRY_MEM_HISTORY='【助手】历史回忆总结';const DEFAULT_SHORT_ARCHIVE_BODY='按场景合并主干归纳为 150~200 字：将同场景多轮互动整合为“起因→关键行动→结果”，剔除细碎动作与过渡对话，只留关键转折、信息差、重要道具/状态变化与未兑现约定，禁按时间线逐条拼接，不添加未确认事实';const DEFAULT_LONG_ARCHIVE_BODY='精炼归纳为约 300 字，写出完整的具体事件、人物关系与关键约定内容，不添加未确认事实';const LOCKED_SHORT_ARCHIVE_TAIL='在“【长期记忆】”下方仅输出这 1 条新归纳内容（格式为“[{{nextIndex}}] 具体归纳内容”，严禁只写编号而留空内容），无需重复输出此前的已有条目。';const LOCKED_LONG_ARCHIVE_TAIL='在“【永久记忆】”下方仅输出这 1 条新归纳内容（格式为“[{{nextIndex}}] 具体归纳内容”，严禁只写编号而留空内容），无需重复输出此前的已有条目。';const MEM_PRESETS=[{id:'new_mem',name:'预设 · 新建记忆区',cardType:'none',builtin:true,prefix:'- 在每次回复全部正文与状态栏的最末尾（严禁插在正文与状态栏中间；若存在</state>标签则写在</state>之后，严禁写入<state>内部）严格按以下格式输出【记忆区】：\n【记忆区】\n【当前记忆】：',body:'（限50字左右，YYYY/MM/DD HH:mm 地点：概括本轮核心动作与结果，仅遇关键决策原话、称呼/关系突破或重要道具约定时顺带记入，琐事寒暄不记，每次无需输出编号，无需复述之前的记忆内容。）',suffix:'【/记忆区】',shortArchiveBody:DEFAULT_SHORT_ARCHIVE_BODY,longArchiveBody:DEFAULT_LONG_ARCHIVE_BODY,},{id:'replace_mem',name:'预设 · 替换原卡记忆区',cardType:'builtin',builtin:true,prefix:'- 保留角色卡原有的状态栏/属性栏等正文排版，仅禁止输出角色卡自带的旧记忆/回忆总结模块；并在整条回复全部正文与状态栏的最末尾（严禁插在状态栏前面，若存在</state>则放在</state>之后）严格按以下格式输出【记忆区】：\n【记忆区】\n【当前记忆】：',body:'（限50字左右，YYYY/MM/DD HH:mm 地点：概括本轮核心动作与结果，仅遇关键决策原话、称呼/关系突破或重要道具约定时顺带记入，琐事寒暄不记，每次无需输出编号，无需复述之前的记忆内容。）',suffix:'【/记忆区】',shortArchiveBody:DEFAULT_SHORT_ARCHIVE_BODY,longArchiveBody:DEFAULT_LONG_ARCHIVE_BODY,},];function createDefaultMemZoneCfg(){return{enabled:false,defaultMode:'archive',autoTakeoverOfficial:true,storyModes:{},displayMode:'collapse',popupSeconds:10,autoWrite:true,shortThreshold:10,enablePermanent:false,longThreshold:10,presetId:'new_mem',customPresets:[],banOriginalByStory:{},numberingStyle:'star_zh',customNumberingTpl:'* [回忆{{n}}]：{{text}}',fabPos:null,};}
let memZoneCfg=createDefaultMemZoneCfg();const memRuntime={portalHost:null,portalShadow:null,panelOpen:false,panelManualPos:null,activeTab:'cm',busy:false,isStreaming:false,settleInFlight:false,beforeSendInFlight:false,activeStoryId:'',boundWbNo:'',boundWbName:'',autoArchiveOn:false,currentState:{hasMemory:false,cm:'',stm:[],ltm:[],pm:[],latestRecord:null,needsWriteBack:false,signature:'empty',recordCount:0},draft:{cm:'',stm:[],ltm:[],pm:[]},dirtyDraft:false,clearedMaskKey:'',writtenRecordMap:new Map(),freshUnwrittenMap:new Map(),preTurnLastAiId:'',preTurnLastAiBlockNorm:'',lastShownPopSig:'',streamEpoch:0,streamSafetyTimer:0,settleTimers:[],presetPickerOpen:false,blockEditorOpen:false,blockSyncBusy:false,statusText:'等待 AI 输出【记忆区】。',archivePasteDraft:'',archiveReplaceBubble:true,countdownRaf:0,countdownRemainMs:0,countdownTotalMs:10000,countdownVisible:false,countdownHoverPaused:false,domObserver:null,observedNode:null,purifyingNow:false,purifyTimer:0,writePromise:null,lastStreamSettledAt:0,wbCacheSid:'',wbCacheTs:0,wbResolvePromise:null,modeSyncSeq:0,domDetectTimer:0,lastDomSeenMemSig:'',panelAutoWriteTimer:0,lastWrittenBlockBody:'',};function getAllMemPresets(){return[...MEM_PRESETS,...(memZoneCfg.customPresets||[])];}
function getCurrentMemPreset(){return getAllMemPresets().find((x)=>x.id===memZoneCfg.presetId)||MEM_PRESETS[0];}
function getEffectiveMemMode(storyId=''){const sid=String(storyId||getActiveStoryContext()?.storyId||'').trim();if(sid&&(memZoneCfg.storyModes?.[sid]==='memory'||memZoneCfg.storyModes?.[sid]==='archive'))return memZoneCfg.storyModes[sid];return memZoneCfg.defaultMode==='memory'?'memory':'archive';}
function getActiveMemModeLabel(){return getEffectiveMemMode()==='memory'?'记忆区':'归档工具';}
let memSaveTimer=0;function scheduleSaveMemZoneCfg(){clearTimeout(memSaveTimer);memSaveTimer=setTimeout(()=>{void saveMemZoneCfgNow();},450);}
async function saveMemZoneCfgNow(){clearTimeout(memSaveTimer);memSaveTimer=0;await storeSet(acctKey('mem_zone_v3'),memZoneCfg);pushBridgeMemGateState(Boolean(memZoneCfg.enabled&&getActiveStoryContext()&&getEffectiveMemMode()==='memory'));}
function parseBanKeywordsList(rawStr){const clean=String(rawStr||'').trim().slice(0,120);if(!clean)return[];const seen=new Set(),out=[];for(const p of clean.split(/[,，、\n;；/]+/)){const w=p.trim().replace(/^[「『"'【\[]+|[」』"'】\]]+$/g,'').trim();if(w&&!seen.has(w)){seen.add(w);out.push(w);}
}
return out;}
function buildMemOutputDirectiveText(presetOverride=null){const preset=presetOverride||getCurrentMemPreset();const rawPre=String(preset.prefix||'').replace(/^\s*\$/,'');const pref=/^\s*-\s/.test(rawPre)?rawPre:`- ${rawPre.trimStart()}`;return`${pref}${String(preset.body || '').trim()}\n${preset.suffix}`;}
function buildFullMemRuleForWb(storyId='',presetOverride=null){const base=buildMemOutputDirectiveText(presetOverride);const sid=String(storyId||getActiveStoryContext()?.storyId||'').trim();const rec=sid?memZoneCfg.banOriginalByStory?.[sid]:null;if(rec&&rec.enabled){const words=parseBanKeywordsList(rec.keywords);if(words.length)return`${base}\n\n- 严禁输出${words.map((w) => `「${w}」`).join('、')}及其相关内容。`;}
return base;}
const MEM_ARCHIVED_MARK_RE=/\[(?:已归档|当前记忆已填入(?:世界书|人设|面具))\]/;function memNormKey(str){return String(str||'').replace(/[\s，。、,.:：;；\-—_*•·\[\]【】()（）"'“”‘’]/g,'').trim().toLowerCase();}
function isEmptyMemPlaceholder(str){const s=String(str||'').replace(/[\s，。、,.:：;；\-—_*•·\[\]【】()（）]/g,'').trim();return!s||/^(?:无|暂无|无记忆|暂无记忆|空|略|none|null|na|已归档|当前记忆已填入世界书|记忆已归档)$/i.test(s);}
function cleanMemItemLine(raw){let s=String(raw||'').trim();if(!s)return'';s=s.replace(/^(?:[-*•·]\s*)?(?:\[\s*(?:回忆)?\d+\s*\]|\d+[.、)）])\s*[:：]?\s*/,'').trim();return(!s||isEmptyMemPlaceholder(s))?'':s;}
function memUniqueLines(arr){const out=[],seen=new Set();for(const raw of(arr||[])){const s=String(raw||'').trim();if(!s||isEmptyMemPlaceholder(s))continue;const k=memNormKey(s);if(!k||seen.has(k))continue;seen.add(k);out.push(s);}
return out;}
function formatCmPlain(val){if(Array.isArray(val))return val.map(cleanMemItemLine).filter(Boolean).join('\n').trim();const raw=String(val||'').replace(/\r\n/g,'\n').trim();return(!raw||isEmptyMemPlaceholder(raw))?'':raw.split('\n').map(cleanMemItemLine).filter(Boolean).join('\n').trim();}
function cmToLines(cmStr){const p=formatCmPlain(cmStr);return p?p.split('\n').map(cleanMemItemLine).filter(Boolean):[];}
function numberMemLines(arr){const list=memUniqueLines(arr);return list.length?list.map((t,i)=>`[${i + 1}] ${t}`).join('\n'):'';}
function parseEditorTierLines(raw){const s=String(raw||'').replace(/\r\n/g,'\n').trim();return(!s||isEmptyMemPlaceholder(s))?[]:memUniqueLines(s.split('\n').map(cleanMemItemLine).filter(Boolean));}
function parseMemSectionItems(rawSec,single=false){const raw=String(rawSec||'').replace(/\r\n/g,'\n').trim();if(!raw||isEmptyMemPlaceholder(raw))return[];const lines=raw.replace(/\s+(?=\[\d+\]\s*)/g,'\n').split('\n').map((l)=>l.trim()).filter(Boolean);if(single){const j=lines.map(cleanMemItemLine).filter(Boolean).join(' ');return j?[j]:[];}
const items=[];for(const ln of lines){const cleaned=cleanMemItemLine(ln);if(!cleaned)continue;if(/^(?:[-*•·]\s*)?(?:\[\d+\]|\d+[.、)）])/.test(ln)||!items.length)items.push(cleaned);else items[items.length-1]+=' '+cleaned;}
return memUniqueLines(items);}
function locateMemoryBlockRangeInAiText(rawText){const text=String(rawText||'').replace(/\r\n/g,'\n');if(!text)return null;const closedRe=/(?:【\s*(?:记忆区|记忆池)\s*】|<\s*(?:记忆区|记忆池)\s*>)([\s\S]*?)(?:【\s*\/\s*(?:记忆区|记忆池)\s*】|<\s*\/\s*(?:记忆区|记忆池)\s*>)/g;let lastMatch=null,m;while((m=closedRe.exec(text))!==null)lastMatch=m;if(lastMatch)return{start:lastMatch.index,end:lastMatch.index+lastMatch[0].length,inner:lastMatch[1],rawBlock:lastMatch[0],closed:true};const openMatch=text.match(/(?:【\s*(?:记忆区|记忆池)\s*】|<\s*(?:记忆区|记忆池)\s*>)([\s\S]*)$/);if(openMatch){let inner=openMatch[1],endPos=text.length;const stIdx=inner.indexOf('<state>');if(stIdx>=0){endPos=openMatch.index+(openMatch[0].length-inner.length)+stIdx;inner=inner.slice(0,stIdx);}
return{start:openMatch.index,end:endPos,inner,rawBlock:text.slice(openMatch.index,endPos),closed:false};}
return null;}
function parseMemoryBlockFromText(rawText){const loc=locateMemoryBlockRangeInAiText(rawText);if(!loc)return{found:false,closed:false,hasFullWrittenSections:false,archivedPm:false,archivedLtm:false,pm:[],ltm:[],stm:[],cm:[],loc:null};const body=String(loc.inner||'').replace(/\r\n/g,'\n');const secRe=/【\s*(永久记忆|长期记忆|短期记忆|当前记忆)\s*】\s*[:：]?/g;const markers=[];let sm;while((sm=secRe.exec(body))!==null)markers.push({key:sm[1],start:sm.index,contentStart:sm.index+sm[0].length});const seenKeys=new Set(markers.map((x)=>x.key));const hasFullWrittenSections=Boolean((seenKeys.has('长期记忆')&&seenKeys.has('短期记忆')&&seenKeys.has('当前记忆'))||MEM_ARCHIVED_MARK_RE.test(body));const out={found:true,closed:loc.closed,hasFullWrittenSections,archivedPm:false,archivedLtm:false,pm:[],ltm:[],stm:[],cm:[],loc};if(!markers.length){out.cm=parseMemSectionItems(body,true);return out;}
for(let i=0;i<markers.length;i++){const cur=markers[i];const seg=body.slice(cur.contentStart,i+1<markers.length?markers[i+1].start:body.length).trim();if(cur.key==='永久记忆'){out.pm=parseMemSectionItems(seg,false);if(!out.pm.length&&MEM_ARCHIVED_MARK_RE.test(seg))out.archivedPm=true;}
else if(cur.key==='长期记忆'){out.ltm=parseMemSectionItems(seg,false);if(!out.ltm.length&&MEM_ARCHIVED_MARK_RE.test(seg))out.archivedLtm=true;}
else if(cur.key==='短期记忆')out.stm=parseMemSectionItems(seg,false);else if(cur.key==='当前记忆')out.cm=parseMemSectionItems(seg,true);}
return out;}
function formatFullMemoryInner(memory,clearedKey='',enablePm=memZoneCfg.enablePermanent){const pm=memUniqueLines(memory.pm||[]),ltm=memUniqueLines(memory.ltm||[]),stm=memUniqueLines(memory.stm||[]),cm=formatCmPlain(memory.cm||'');const pmC=pm.length===0&&(String(clearedKey).includes('pm')||memory.archivedPm);const ltmC=ltm.length===0&&(String(clearedKey).includes('ltm')||memory.archivedLtm);const parts=[];if(enablePm||pm.length>0||pmC)parts.push('【永久记忆】\n'+(numberMemLines(pm)||(pmC?'[已归档]':'无')));parts.push('【长期记忆】\n'+(numberMemLines(ltm)||(ltmC?'[已归档]':'无')));parts.push('【短期记忆】\n'+(numberMemLines(stm)||'无'));parts.push('【当前记忆】\n'+(cm||'无'));return parts.join('\n');}
function buildFullMemoryAiContentSafe(beforeRaw,memory,clearedKey='',enablePm=memZoneCfg.enablePermanent){const text=String(beforeRaw||'').replace(/\r\n/g,'\n');const block=`【记忆区】\n${formatFullMemoryInner(memory, clearedKey, enablePm)}\n【/记忆区】`;
const stStart=text.lastIndexOf('<state>');const stEndTag=stStart>=0?text.indexOf('</state>',stStart):-1;const stEnd=stEndTag>=0?stEndTag+'</state>'.length:-1;let cleaned=text;const loc=locateMemoryBlockRangeInAiText(text);if(loc){const insideState=stStart>=0&&stEnd>stStart&&loc.start>=stStart&&loc.end<=stEnd;if(!insideState){const head=text.slice(0,loc.start).replace(/[ \t]+$/,'').replace(/\n+$/,'');const tail=text.slice(loc.end).replace(/^\n+/,'');cleaned=head&&tail?`${head}\n\n${tail}`:(head||tail);}
}
const base=cleaned.trimEnd();return base?`${base}\n\n${block}`:block;}
function replaceSnippetOutsideState(rawMsg,pastedText){const raw=String(rawMsg??'').replace(/\r\n/g,'\n');const clean=String(pastedText??'').replace(/\r\n/g,'\n').trim();if(!clean)return{ok:false,text:raw,reason:'粘贴内容为空'};const stStart=raw.lastIndexOf('<state>'),stEnd=stStart>=0?raw.indexOf('</state>',stStart):-1;const safe=(next)=>!(stStart>=0&&stEnd>stStart&&(!next.includes('<state>')||!next.includes('</state>')));const idx=raw.lastIndexOf(clean);if(idx>=0){const next=raw.slice(0,idx)+'[记忆已归档]'+raw.slice(idx+clean.length);return safe(next)?{ok:true,text:next}:{ok:false,text:raw,reason:'选区跨越状态栏标签，已跳过替换'};}
const lines=clean.split('\n').map((l)=>l.trim()).filter((l)=>l.length>=2);if(lines.length){try{const re=new RegExp(lines.map((l)=>l.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'\\s+')).join('[\\s\\S]{0,160}?'),'g');let last=null,hit;while((hit=re.exec(raw)))last=hit;if(last){const next=raw.slice(0,last.index)+'[记忆已归档]'+raw.slice(last.index+last[0].length);return safe(next)?{ok:true,text:next}:{ok:false,text:raw,reason:'选区跨越状态栏标签，已跳过替换'};}
}catch(_){}
}
return{ok:false,text:raw,reason:'未在最新 AI 回复原文中定位到该片段'};}
function computeStateFromRecords(records,STM_LIMIT,LTM_LIMIT,enablePm){if(!Array.isArray(records)||!records.length)return{hasMemory:false,cm:'',stm:[],ltm:[],pm:[],latestRecord:null,needsWriteBack:false};const latestRecord=records[records.length-1];if(latestRecord.isConfirmed){return{hasMemory:true,cm:formatCmPlain(latestRecord.parsed.cm),stm:memUniqueLines(latestRecord.parsed.stm),ltm:memUniqueLines(latestRecord.parsed.ltm),pm:memUniqueLines(latestRecord.parsed.pm),latestRecord,needsWriteBack:false};}
let baseIdx=-1;for(let i=records.length-2;i>=0;i--){if(records[i].isConfirmed){baseIdx=i;break;}}
let baseStm=[],baseLtm=[],basePm=[];if(baseIdx>=0){const b=records[baseIdx].parsed;baseStm=memUniqueLines(b.stm);baseLtm=memUniqueLines(b.ltm);basePm=memUniqueLines(b.pm);for(let i=baseIdx;i<records.length-1;i++){const step=cmToLines(records[i].parsed.cm);if(step.length)baseStm=memUniqueLines([...baseStm,...step]);}
}else{const prior=[];for(let i=0;i<records.length-1;i++)prior.push(...cmToLines(records[i].parsed.cm));baseStm=memUniqueLines([...prior,...memUniqueLines(latestRecord.parsed.stm)]);baseLtm=memUniqueLines(latestRecord.parsed.ltm);basePm=memUniqueLines(latestRecord.parsed.pm);}
const aiLtm=memUniqueLines(latestRecord.parsed.ltm),exLtm=new Set(baseLtm.map(memNormKey));const newLtm=aiLtm.filter((t)=>memNormKey(t).length>=2&&!exLtm.has(memNormKey(t)));if(baseStm.length>=STM_LIMIT&&newLtm.length){baseLtm=memUniqueLines([...baseLtm,newLtm[0]]);baseStm=baseStm.slice(STM_LIMIT);}
const aiPm=memUniqueLines(latestRecord.parsed.pm),exPm=new Set(basePm.map(memNormKey));const newPm=aiPm.filter((t)=>memNormKey(t).length>=2&&!exPm.has(memNormKey(t)));if(enablePm&&baseLtm.length>=LTM_LIMIT&&newPm.length){basePm=memUniqueLines([...basePm,newPm[0]]);baseLtm=baseLtm.slice(LTM_LIMIT);}
return{hasMemory:true,cm:formatCmPlain(latestRecord.parsed.cm),stm:baseStm,ltm:baseLtm,pm:basePm,latestRecord,needsWriteBack:true};}
function snapshotMemDraft(){return{cm:formatCmPlain(memRuntime.draft.cm),stm:memUniqueLines(memRuntime.draft.stm),ltm:memUniqueLines(memRuntime.draft.ltm),pm:memUniqueLines(memRuntime.draft.pm)};}
function formatCountSummaryLine(snap){const N=Math.max(3,Number(memZoneCfg.shortThreshold)||10),M=Math.max(3,Number(memZoneCfg.longThreshold)||10);const parts=[`短期 ${snap.stm.length}/${N}${snap.stm.length >= N ? '(满)' : ''}`,memZoneCfg.enablePermanent?`长期 ${snap.ltm.length}/${M}${snap.ltm.length >= M ? '(满)' : ''}`:`长期 ${snap.ltm.length}条`];if(memZoneCfg.enablePermanent||snap.pm.length>0)parts.push(`永久 ${snap.pm.length}条`);return parts.join(' · ');}
function buildArchiveInstructionIfNeeded(snap){const N=Math.max(3,Number(memZoneCfg.shortThreshold)||10),M=Math.max(3,Number(memZoneCfg.longThreshold)||10),preset=getCurrentMemPreset();if(snap.stm.length>=N){const nextIdx=snap.ltm.length+1,body=String(preset.shortArchiveBody||DEFAULT_SHORT_ARCHIVE_BODY).trim();const rule=`${body}。${LOCKED_SHORT_ARCHIVE_TAIL}`.replace(/\{\{\s*nextIndex\s*\}\}/gi,String(nextIdx)).replace(/\{\{\s*N\s*\}\}/g,String(N));const src=snap.stm.slice(0,N).map((item,i)=>`[${i + 1}] ${item}`).join('\n');return`【重要指令：短期记忆归档】\n检测到“短期记忆”已满 ${N} 条，请在本轮回复的【记忆区】中严格执行：\n1. 【当前记忆】：正常输出本轮最新的 1 条当前记忆（无编号）。\n2. 【长期记忆】：将【短期记忆】中的前 ${N} 条合并归纳为 1 条长期记忆：${rule}\n3. 【短期记忆】：无需输出。\n待归纳原文：\n${src}`;}
if(memZoneCfg.enablePermanent&&snap.ltm.length>=M){const nextIdx=snap.pm.length+1,body=String(preset.longArchiveBody||DEFAULT_LONG_ARCHIVE_BODY).trim();const rule=`${body}。${LOCKED_LONG_ARCHIVE_TAIL}`.replace(/\{\{\s*nextIndex\s*\}\}/gi,String(nextIdx)).replace(/\{\{\s*M\s*\}\}/g,String(M));const src=snap.ltm.slice(0,M).map((item,i)=>`[${i + 1}] ${item}`).join('\n');return`【重要指令：长期记忆归档】\n检测到“长期记忆”已满 ${M} 条，请在本轮回复的【记忆区】中严格执行：\n1. 【当前记忆】：正常输出本轮最新的 1 条当前记忆（无编号）。\n2. 【永久记忆】：将【长期记忆】中的前 ${M} 条合并归纳为 1 条永久记忆：${rule}\n3. 【长期记忆】【短期记忆】：无需输出。\n待归纳原文：\n${src}`;}
return'';}
async function applyOfficialMemoryOffAnd3Rounds(storyId='',silent=false){const sid=String(storyId||getActiveStoryContext()?.storyId||'').trim();if(!sid){if(!silent)showToast('请先进入角色对话页','warn');return false;}
try{const info=await apiGetOfficialMemInfo(sid);if(!info||typeof info!=='object')throw new Error('未获取到官方记忆配置');if(info.open===false&&Number(info.losslessMemory)===3){if(!silent)showToast('当前已是「官方记忆关闭 + 无损 3 轮」','ok');return true;}
await apiSetOfficialMemConfig({...info,open:false,losslessMemory:3,storyId:Number(sid)});if(!silent)showToast('已关闭官方记忆并设为无损 3 轮','ok');return true;}catch(err){if(!silent)showToast(`设置失败：${err?.message || err}`,'err');return false;}
}
async function resolveLiveBoundWb(storyId,force=false){const sid=String(storyId||getActiveStoryContext()?.storyId||'').trim();if(!sid)return{wbNo:'',wbName:''};if(!force&&memRuntime.wbCacheSid===sid&&(Date.now()-memRuntime.wbCacheTs)<5000&&memRuntime.boundWbNo){return{wbNo:memRuntime.boundWbNo,wbName:memRuntime.boundWbName};}
if(!force&&memRuntime.wbResolvePromise&&memRuntime.wbCacheSid===sid){return memRuntime.wbResolvePromise;}
memRuntime.wbCacheSid=sid;const p=(async()=>{try{const st=await apiGetChatSetting(sid);const wbNo=String(st?.runtimeWorldbookNo||'').trim();let wbName='';if(wbNo){const cachedName=state.wbList.find((x)=>String(x.wbNo)===wbNo)?.name||'';if(cachedName)wbName=cachedName;else{const rt=await apiGetRuntimeWbSummary(sid).catch(()=>null);wbName=String(rt?.name||`世界书 ${wbNo.slice(-6)}`);}
}
memRuntime.boundWbNo=wbNo;memRuntime.boundWbName=wbName;memRuntime.wbCacheSid=sid;memRuntime.wbCacheTs=Date.now();state.wbCurrentStoryWbNo=wbNo;state.wbCurrentStoryWbName=wbName;return{wbNo,wbName};}catch(_){return{wbNo:memRuntime.boundWbNo,wbName:memRuntime.boundWbName};}finally{if(memRuntime.wbResolvePromise===p)memRuntime.wbResolvePromise=null;}
})();memRuntime.wbResolvePromise=p;return p;}
async function mutateBoundWorldbookDirect(wbNo,mutatorFn,snapshotReason='记忆区自动更新'){if(!wbNo)throw new Error('当前对话未绑定世界书，请先绑定任意一本世界书');const detail=await apiGetWorldbookDetail(wbNo);const book=normalizeWbBook(detail);pushWbLocalSnapshot(detail,snapshotReason);if(mutatorFn(book)===false)return{changed:false,book};applyCapacityGuardToBook(book,state.wbAutoGuard);await apiSaveWorldbook(buildWbSavePayload(book));state.wbDetailCache.set(wbNo,book);return{changed:true,book};}
async function syncMemOutputEntryToBoundWb(storyId,shouldEnable,silent=false){const sid=String(storyId||getActiveStoryContext()?.storyId||'').trim();if(!sid)return{ok:false};try{const{wbNo}=await resolveLiveBoundWb(sid);if(!wbNo){if(!silent)showPortalToast('当前对话未绑定世界书，请先在网页中绑定任意一本世界书','warn');return{ok:false};}
const desired=buildFullMemRuleForWb(sid);const res=await mutateBoundWorldbookDirect(wbNo,(book)=>{const idx=book.entries.findIndex((e)=>e.name===WB_ENTRY_MEM_CMD||e.name==='【小助手】记忆区输出与屏蔽指令');if(!shouldEnable){if(idx===-1||!book.entries[idx].enabled)return false;book.entries[idx].enabled=false;return true;}
if(idx>=0){const cur=book.entries[idx];if(cur.name===WB_ENTRY_MEM_CMD&&cur.enabled&&cur.content.trim()===desired.trim()&&cur.position===2&&cur.depth===1&&cur.priority===30)return false;Object.assign(cur,{name:WB_ENTRY_MEM_CMD,content:desired,type:0,position:2,depth:1,role:0,priority:30,probability:100,preventRecursion:true,excludeRecursion:true,enabled:true});if(idx>0){book.entries.splice(idx,1);book.entries.unshift(cur);}
return true;}
book.entries.unshift(normalizeWbEntry({uid:book.entries.reduce((m,e)=>Math.max(m,e.uid||0),0)+1,name:WB_ENTRY_MEM_CMD,content:desired,type:0,position:2,depth:1,role:0,priority:30,probability:100,preventRecursion:true,excludeRecursion:true,enabled:true,},0));return true;},shouldEnable?'注入记忆区输出指令':'关闭记忆区输出指令');if(!silent&&res.changed){showPortalToast(shouldEnable?`已向世界书「${res.book.name}」写入记忆指令`:`已关闭世界书「${res.book.name}」中的记忆指令`,'ok');}
return{ok:true,changed:res.changed};}catch(err){if(!silent)showPortalToast(`同步记忆指令失败：${err?.message || err}`,'warn');return{ok:false};}
}
async function setDynamicArchiveEntryInBoundWb(storyId,enabledFlag,directiveText=''){const sid=String(storyId||getActiveStoryContext()?.storyId||'').trim();if(!sid)return false;try{const{wbNo}=await resolveLiveBoundWb(sid);if(!wbNo)return false;const res=await mutateBoundWorldbookDirect(wbNo,(book)=>{const idx=book.entries.findIndex((e)=>e.name===WB_ENTRY_MEM_ARCHIVE||e.name==='【小助手】临时记忆归档指令');if(!enabledFlag){if(idx===-1||!book.entries[idx].enabled)return false;book.entries[idx].enabled=false;return true;}
if(idx>=0){const cur=book.entries[idx];if(cur.name===WB_ENTRY_MEM_ARCHIVE&&cur.enabled&&cur.content.trim()===directiveText.trim())return false;Object.assign(cur,{name:WB_ENTRY_MEM_ARCHIVE,content:directiveText,type:0,position:2,depth:0,role:0,priority:100,probability:100,preventRecursion:true,excludeRecursion:true,enabled:true});if(idx>0){book.entries.splice(idx,1);book.entries.unshift(cur);}
return true;}
book.entries.unshift(normalizeWbEntry({uid:book.entries.reduce((m,e)=>Math.max(m,e.uid||0),0)+1,name:WB_ENTRY_MEM_ARCHIVE,content:directiveText,type:0,position:2,depth:0,role:0,priority:100,probability:100,preventRecursion:true,excludeRecursion:true,enabled:true,},0));return true;},enabledFlag?'开启临时归档指令':'关闭临时归档指令');memRuntime.autoArchiveOn=Boolean(enabledFlag);return res.changed;}catch(_){return false;}
}
function formatNumberedMemoryLine(num,text){const clean=String(text||'').trim();const st=memZoneCfg.numberingStyle||'star_zh';if(st==='star_en')return`* [回忆${num}]: ${clean}`;if(st==='bracket')return`[${num}] ${clean}`;if(st==='custom')return String(memZoneCfg.customNumberingTpl||'* [回忆{{n}}]：{{text}}').replace(/\{\{\s*n\s*\}\}/gi,String(num)).replace(/\{\{\s*text\s*\}\}/gi,clean);return`* [回忆${num}]：${clean}`;}
function detectMaxMemoryIndexInText(rawText){let maxIdx=0;const re=/\[\s*(?:回忆)?(\d+)\s*\]/g;let m;while((m=re.exec(String(rawText||'')))!==null){const n=Number(m[1]);if(Number.isFinite(n)&&n>maxIdx&&n<99999)maxIdx=n;}
return maxIdx;}
async function appendHistoryMemoryToWb(wbNo,appendText){const add=String(appendText||'').replace(/\r\n/g,'\n').trim();if(!add)throw new Error('待写入内容为空');const header='## 历史回忆总结\n按时间顺序记录已发生的前序剧情，与【短期记忆】衔接，承接其中的因果、信息差与关系进度：';return mutateBoundWorldbookDirect(wbNo,(book)=>{const idx=book.entries.findIndex((e)=>e.name===WB_ENTRY_MEM_HISTORY||/历史回忆总结/.test(String(e.name||'')));if(idx>=0){const cur=book.entries[idx];const prev=String(cur.content||'').replace(/\r\n/g,'\n').trim();if(cur.name==='【小助手】历史回忆总结')cur.name=WB_ENTRY_MEM_HISTORY;cur.content=prev?`${prev}\n${add}`:`${header}\n${add}`;cur.enabled=true;return true;}
book.entries.push(normalizeWbEntry({uid:book.entries.reduce((m,e)=>Math.max(m,e.uid||0),0)+1,name:WB_ENTRY_MEM_HISTORY,content:`${header}\n${add}`,type:0,position:2,depth:4,role:0,priority:10,probability:100,preventRecursion:true,excludeRecursion:true,enabled:true,},book.entries.length));return true;},'追加写入历史回忆总结');}
async function fetchActiveAiMessages(storyId){const groups=await apiGetMessageList(storyId,40);if(!Array.isArray(groups))return[];const chrono=groups.slice().reverse();const out=[];for(const g of chrono){if(Number(g?.role)!==2)continue;const list=Array.isArray(g.messages)?g.messages:[];const picked=list.find((x)=>Number(x.active)===1)||list[0];if(picked&&picked.messageId){out.push({id:String(picked.messageId),rawText:String(picked.message||''),complete:picked.complete!==false,});}
}
return out;}
async function apiSaveMessageWithRetry(messageId,message){const waits=[2400,3800];for(let attempt=0;attempt<=waits.length;attempt++){try{return await apiSaveMessage(messageId,message);}catch(err){const msg=String(err?.message||err);const isFreq=/频繁|too many|rate|429/i.test(msg);if(isFreq&&attempt<waits.length){memRuntime.statusText=`接口冷却中，${(waits[attempt] / 1000).toFixed(1)} 秒后自动重试写回...`;if(memRuntime.panelOpen)updateMemPanelStatusLineOnly();await sleep(waits[attempt]);continue;}
throw err;}
}
}
function updateMemPanelStatusLineOnly(){const stEl=memRuntime.portalShadow?.querySelector('[data-pstatus]');if(stEl)stEl.textContent=memRuntime.statusText;}
async function hydrateCurrentChatMemoryState(ctx,opts={}){const c=ctx||getActiveStoryContext();if(!c?.storyId)return null;const sid=c.storyId;memRuntime.activeStoryId=sid;if(!opts.skipWbCheck)await resolveLiveBoundWb(sid);if(getEffectiveMemMode(sid)!=='memory'){if(memRuntime.panelOpen)renderMemPortalFabAndPanel();return null;}
try{const aiMsgs=await fetchActiveAiMessages(sid);const records=[];for(let i=0;i<aiMsgs.length;i++){const m=aiMsgs[i],parsed=parseMemoryBlockFromText(m.rawText);if(!parsed.found)continue;const isLast=i===aiMsgs.length-1,blockRaw=parsed.loc?parsed.loc.rawBlock:m.rawText,blockNorm=memNormKey(blockRaw);const saved=memRuntime.writtenRecordMap.get(m.id);let isConfirmed=false;if(saved&&saved.normBlockText===blockNorm)isConfirmed=true;else if(isLast&&memRuntime.freshUnwrittenMap.get(m.id)===blockNorm)isConfirmed=false;else if(parsed.hasFullWrittenSections)isConfirmed=isLast||Boolean(parsed.pm.length||parsed.ltm.length||parsed.stm.length||MEM_ARCHIVED_MARK_RE.test(blockRaw));records.push({id:m.id,rawText:m.rawText,parsed,isConfirmed,isLastAiMessage:isLast,complete:m.complete});}
const N=Math.max(3,Number(memZoneCfg.shortThreshold)||10),M=Math.max(3,Number(memZoneCfg.longThreshold)||10);const computed=computeStateFromRecords(records,N,M,Boolean(memZoneCfg.enablePermanent));const sig=records.length?records.map((r)=>`${r.id}:${r.isConfirmed ? 'C' : 'U'}:${memNormKey(r.parsed.loc?.rawBlock || r.rawText)}`).join('||'):'empty';computed.signature=sig;computed.recordCount=records.length;const sigChanged=sig!==memRuntime.currentState.signature;memRuntime.currentState=computed;if(opts.forceResetDirty||sigChanged||!memRuntime.dirtyDraft){memRuntime.draft={cm:computed.cm||'',stm:(computed.stm||[]).slice(),ltm:(computed.ltm||[]).slice(),pm:(computed.pm||[]).slice()};memRuntime.dirtyDraft=false;memRuntime.clearedMaskKey='';}
const snap=snapshotMemDraft();memRuntime.statusText=!computed.hasMemory
?(memRuntime.boundWbNo?'等待 AI 输出【记忆区】。':'当前对话未绑定世界书，请先绑定任意一本世界书。')
:(computed.needsWriteBack?`已捕获最新记忆，待写回（${formatCountSummaryLine(snap)}）`:`已同步最新记忆（${formatCountSummaryLine(snap)}）`);updateMemPendingIndicators();if(memRuntime.panelOpen)renderMemPortalFabAndPanel();schedulePurifyChatBubbles(120);if(opts.allowDynamicArchive&&memRuntime.boundWbNo){const archTxt=buildArchiveInstructionIfNeeded(snap);if(archTxt)void setDynamicArchiveEntryInBoundWb(sid,true,archTxt).then((ch)=>{if(ch)showPortalToast('记忆条数已满，已自动开启世界书临时归档条目','ok');});else if(memRuntime.autoArchiveOn)void setDynamicArchiveEntryInBoundWb(sid,false,'');}
if(opts.allowCountdownPop&&computed.hasMemory&&computed.cm&&computed.needsWriteBack){const latestRec=computed.latestRecord;const latestId=latestRec?.id||'',lastAi=aiMsgs.length?aiMsgs[aiMsgs.length-1]:null;if(lastAi&&lastAi.complete!==false&&(!opts.requireLastAiHasMem||(latestId&&latestId===lastAi.id))){const popSig=`${latestId}::${memNormKey(computed.cm)}`;if(popSig!==memRuntime.lastShownPopSig){memRuntime.lastShownPopSig=popSig;if(!memRuntime.panelOpen){showMemCountdownBubble(computed.cm,latestId);}else if(memZoneCfg.autoWrite&&!memRuntime.isStreaming&&!memRuntime.beforeSendInFlight){clearTimeout(memRuntime.panelAutoWriteTimer);memRuntime.statusText='已捕获本轮记忆，2 秒后自动写回...';updateMemPanelStatusLineOnly();memRuntime.panelAutoWriteTimer=setTimeout(()=>{memRuntime.panelAutoWriteTimer=0;if(memZoneCfg.autoWrite&&!memRuntime.isStreaming&&!memRuntime.beforeSendInFlight&&memRuntime.currentState.needsWriteBack){void writeFullMemoryToLatestAiRow(memRuntime.currentState.latestRecord,snapshotMemDraft());}
},2200);}
}
}
}
return computed;}catch(err){addDiagLog('warn','读取对话记忆失败',err?.message||String(err));return null;}
}
async function writeFullMemoryToLatestAiRow(targetRecord,memorySnap,opts={}){if(memRuntime.writePromise)return memRuntime.writePromise;const ctx=getActiveStoryContext();if(!ctx?.storyId)return{ok:false,reason:'当前不在对话页'};if(memRuntime.isStreaming)return{ok:false,reason:'回复生成中暂停写回'};const snap={cm:formatCmPlain(memorySnap.cm),stm:memUniqueLines(memorySnap.stm),ltm:memUniqueLines(memorySnap.ltm),pm:memUniqueLines(memorySnap.pm)};const clearedKey=opts.clearedMaskKey??memRuntime.clearedMaskKey??'';if(!opts.allowEmpty&&!snap.cm&&!snap.stm.length&&!snap.ltm.length&&!snap.pm.length&&!clearedKey)return{ok:false,reason:'空记忆保护已拦截'};const task=(async()=>{setMemFabBusy(true);try{
const sinceSettle=Date.now()-(memRuntime.lastStreamSettledAt||0);if(!opts.skipCooldown&&memRuntime.lastStreamSettledAt&&sinceSettle>=0&&sinceSettle<1600){await sleep(1600-sinceSettle);}
const aiMsgs=await fetchActiveAiMessages(ctx.storyId);const lastAi=aiMsgs.length?aiMsgs[aiMsgs.length-1]:null;if(!lastAi)return{ok:false,reason:'未找到最新 AI 回复'};const targetMsg=aiMsgs.find((m)=>m.id===(targetRecord?.id||lastAi.id))||lastAi;const nextText=buildFullMemoryAiContentSafe(targetMsg.rawText,snap,clearedKey,Boolean(memZoneCfg.enablePermanent));if(nextText!==targetMsg.rawText)await apiSaveMessageWithRetry(targetMsg.id,nextText);const parsedAfter=parseMemoryBlockFromText(nextText);const writtenBody=formatFullMemoryInner(snap,clearedKey,Boolean(memZoneCfg.enablePermanent));memRuntime.lastWrittenBlockBody=writtenBody;memRuntime.freshUnwrittenMap.delete(targetMsg.id);memRuntime.writtenRecordMap.set(targetMsg.id,{normBlockText:memNormKey(parsedAfter.loc?.rawBlock||nextText)});memRuntime.currentState={...memRuntime.currentState,hasMemory:true,cm:snap.cm,stm:snap.stm,ltm:snap.ltm,pm:snap.pm,latestRecord:{id:targetMsg.id,rawText:nextText,parsed:parsedAfter,isConfirmed:true,isLastAiMessage:true},needsWriteBack:false,};memRuntime.draft={cm:snap.cm,stm:snap.stm.slice(),ltm:snap.ltm.slice(),pm:snap.pm.slice()};memRuntime.dirtyDraft=false;memRuntime.clearedMaskKey='';memRuntime.statusText=`已写回最新回复（${formatCountSummaryLine(snap)}）`;
try{const folds=document.querySelectorAll('.lmh-mem-fold[data-lmh-mem-fold="1"] .lmh-mem-fold-body');if(folds.length)folds[folds.length-1].textContent=writtenBody;}catch(_){}
updateMemPendingIndicators();if(memRuntime.panelOpen)renderMemPortalFabAndPanel();return{ok:true,msgId:targetMsg.id};}catch(err){const reason=String(err?.message||err);memRuntime.statusText=`写回失败：${reason}`;if(memRuntime.panelOpen)updateMemPanelStatusLineOnly();return{ok:false,reason};}finally{setMemFabBusy(false);memRuntime.writePromise=null;}
})();memRuntime.writePromise=task;return task;}
async function memZoneHandleBeforeSendGate(req){const release=()=>{try{W.postMessage({type:BRIDGE_EVENT_TYPE,kind:'chat_before_send_ok',reqId:req?.reqId},'*');}catch(_){}};try{const ctx=getActiveStoryContext();if(!ctx||!memZoneCfg.enabled||getEffectiveMemMode(ctx.storyId)!=='memory'){release();return;}
memRuntime.beforeSendInFlight=true;clearTimeout(memRuntime.panelAutoWriteTimer);hideMemCountdownBubble();const needsFlush=Boolean((memZoneCfg.autoWrite&&memRuntime.currentState.needsWriteBack)||memRuntime.dirtyDraft);if(needsFlush&&memRuntime.currentState.latestRecord){await writeFullMemoryToLatestAiRow(memRuntime.currentState.latestRecord,snapshotMemDraft(),{skipCooldown:true});}
if(memRuntime.boundWbNo){const archTxt=buildArchiveInstructionIfNeeded(snapshotMemDraft());if(archTxt)await setDynamicArchiveEntryInBoundWb(ctx.storyId,true,archTxt);}
}catch(_){}
finally{memRuntime.beforeSendInFlight=false;release();}
}
function memZoneOnChatStarted(){const prevRec=memRuntime.currentState?.latestRecord;memRuntime.preTurnLastAiId=prevRec?.id||'';memRuntime.preTurnLastAiBlockNorm=prevRec?memNormKey(prevRec.parsed?.loc?.rawBlock||prevRec.rawText):'';memRuntime.isStreaming=true;memRuntime.settleInFlight=false;memRuntime.streamEpoch++;while(memRuntime.settleTimers.length)clearTimeout(memRuntime.settleTimers.pop());clearTimeout(memRuntime.streamSafetyTimer);clearTimeout(memRuntime.panelAutoWriteTimer);hideMemCountdownBubble();setMemFabBusy(true);memRuntime.streamSafetyTimer=setTimeout(()=>{if(memRuntime.isStreaming){memRuntime.isStreaming=false;memRuntime.lastStreamSettledAt=Date.now();setMemFabBusy(false);void hydrateCurrentChatMemoryState(getActiveStoryContext(),{forceResetDirty:true,allowCountdownPop:true,requireLastAiHasMem:true,allowDynamicArchive:true,skipWbCheck:true});}
},90000);}
async function memZoneOnChatSettled(meta={}){clearTimeout(memRuntime.streamSafetyTimer);memRuntime.isStreaming=false;memRuntime.lastStreamSettledAt=Date.now();const ctx=getActiveStoryContext();if(!ctx||!memZoneCfg.enabled||getEffectiveMemMode(ctx.storyId)!=='memory'||meta?.failed){setMemFabBusy(false);return;}
const myEpoch=memRuntime.streamEpoch;const wait=(ms)=>new Promise((r)=>memRuntime.settleTimers.push(setTimeout(r,ms)));const delays=[650,1400,2400];memRuntime.settleInFlight=true;setMemFabBusy(true);try{for(let i=0;i<delays.length;i++){await wait(delays[i]);if(memRuntime.isStreaming||memRuntime.streamEpoch!==myEpoch)return;const aiMsgs=await fetchActiveAiMessages(ctx.storyId);const lastAi=aiMsgs.length?aiMsgs[aiMsgs.length-1]:null;if(!lastAi||lastAi.complete===false)continue;const lp=parseMemoryBlockFromText(lastAi.rawText),lNorm=memNormKey(lp.loc?.rawBlock||lastAi.rawText);const isNew=!memRuntime.preTurnLastAiId||lastAi.id!==memRuntime.preTurnLastAiId||(meta.isRetalk&&lNorm!==memRuntime.preTurnLastAiBlockNorm);if(!isNew&&i<delays.length-1)continue;if(isNew&&!lp.found&&i<delays.length-1)continue;if(isNew&&lp.found){const saved=memRuntime.writtenRecordMap.get(lastAi.id);if(!(saved&&saved.normBlockText===lNorm))memRuntime.freshUnwrittenMap.set(lastAi.id,lNorm);}
await hydrateCurrentChatMemoryState(ctx,{forceResetDirty:true,allowCountdownPop:true,requireLastAiHasMem:true,allowDynamicArchive:true,skipWbCheck:true});break;}
}finally{if(memRuntime.streamEpoch===myEpoch){memRuntime.settleInFlight=false;setMemFabBusy(false);}
}
}
function memZoneOnChatMutated(d){const ctx=getActiveStoryContext();if(!ctx||!memZoneCfg.enabled||memRuntime.isStreaming||memRuntime.busy||memRuntime.writePromise)return;const skipWb=Boolean(d?.action&&/message\/save|message\/slide/i.test(String(d.action)));setTimeout(()=>void hydrateCurrentChatMemoryState(ctx,{forceResetDirty:false,allowCountdownPop:false,skipWbCheck:skipWb}),500);}
function memZoneOnWorldbookChanged(){memRuntime.wbCacheTs=0;const ctx=getActiveStoryContext();if(ctx)void hydrateCurrentChatMemoryState(ctx,{forceResetDirty:false,allowCountdownPop:false,skipWbCheck:false});}
const PAGE_FOLD_STYLE_ID='lmh-mem-bubble-style-v3';const PAGE_FOLD_CSS=`[data-lmh-mem-hidden="1"]{display:none !important}.lmh-mem-fold{display:block;width:100%;margin:10px 0 4px;border-radius:10px;background:rgba(132,169,214,0.14);border:1px solid rgba(164,198,236,0.36);overflow:hidden;font-size:12px;line-height:1.55;clear:both}.lmh-mem-fold>summary{list-style:none;cursor:pointer;padding:5px 10px;font-size:11.5px;font-weight:700;color:#9EC0E6;user-select:none}.lmh-mem-fold>summary::-webkit-details-marker{display:none}.lmh-mem-fold-body{padding:6px 10px 8px;border-top:1px dashed rgba(164,198,236,0.30);white-space:pre-wrap;word-break:break-word;font-size:11.5px}`;function restorePurifiedChatBubbles(){document.querySelectorAll('.lmh-mem-fold[data-lmh-mem-fold="1"]').forEach((el)=>el.remove());document.querySelectorAll('[data-lmh-mem-hidden="1"]').forEach((el)=>el.removeAttribute('data-lmh-mem-hidden'));}
function findBlockElementForTextNode(node,stopRoot){let cur=node?.parentElement;while(cur&&cur!==stopRoot&&cur.parentElement&&cur.parentElement!==stopRoot){const tag=cur.tagName;if(tag==='P'||tag==='DIV'||tag==='PRE'||tag==='BLOCKQUOTE'||tag==='LI')return cur;cur=cur.parentElement;}
return node?.parentElement||null;}
function purifyChatBubblesLight(){const ctx=getActiveStoryContext();if(!ctx||!memZoneCfg.enabled||getEffectiveMemMode(ctx.storyId)!=='memory'||memRuntime.isStreaming){if(!memZoneCfg.enabled||(ctx&&getEffectiveMemMode(ctx.storyId)!=='memory'))restorePurifiedChatBubbles();return;}
if(!document.getElementById(PAGE_FOLD_STYLE_ID)){const st=document.createElement('style');st.id=PAGE_FOLD_STYLE_ID;st.textContent=PAGE_FOLD_CSS;(document.head||document.documentElement).appendChild(st);}
const container=document.querySelector('main')||document.querySelector('[class*="chat"], [class*="message"]');if(!container)return;if(memRuntime.domObserver&&memRuntime.observedNode!==container){try{memRuntime.domObserver.disconnect();memRuntime.domObserver.observe(container,{childList:true,subtree:true,characterData:true});memRuntime.observedNode=container;}catch(_){}
}
memRuntime.purifyingNow=true;try{const hideOnly=memZoneCfg.displayMode==='hide';const tw=document.createTreeWalker(container,NodeFilter.SHOW_TEXT);const startBlocks=new Set();let node;while((node=tw.nextNode())){const val=node.nodeValue;if(!val||(!val.includes('【记忆区】')&&!val.includes('<记忆区>')))continue;const p=findBlockElementForTextNode(node,container);if(!p||p.closest('.lmh-mem-fold, #lmh-host, #lmh-mem-portal-host, #lmh-pv-portal, textarea, input'))continue;startBlocks.add(p);}
let latestFoldBodyTxt='';for(const startEl of startBlocks){const parentBox=startEl.parentElement;if(!parentBox)continue;const firstTxt=(startEl.textContent||'').trim();const rangeEls=[];let combinedTxt='';if(/^(?:【记忆区】|<记忆区>)[\s\S]*(?:【\/记忆区】|<\/记忆区>)$/.test(firstTxt)){rangeEls.push(startEl);combinedTxt=firstTxt;}else if(/^(?:【记忆区】|<记忆区>)/.test(firstTxt)){
let cur=startEl,closed=false;const buf=[];for(let step=0;cur&&step<18;step++,cur=cur.nextElementSibling){if(cur.classList?.contains('lmh-mem-fold'))continue;const t=(cur.textContent||'').trim();rangeEls.push(cur);buf.push(t);if(/(?:【\/记忆区】|<\/记忆区>)/.test(t)){closed=true;break;}
}
if(!closed)continue;combinedTxt=buf.join('\n');}else{continue;}
rangeEls.forEach((el)=>el.setAttribute('data-lmh-mem-hidden','1'));const cleanBody=combinedTxt.replace(/^(?:【记忆区】|<记忆区>)/,'').replace(/(?:【\/记忆区】|<\/记忆区>)$/,'').trim();latestFoldBodyTxt=cleanBody;
let foldEl=parentBox.querySelector(':scope > .lmh-mem-fold[data-lmh-mem-fold="1"]');if(hideOnly){if(foldEl)foldEl.remove();}else{if(!foldEl){foldEl=document.createElement('details');foldEl.className='lmh-mem-fold';foldEl.setAttribute('data-lmh-mem-fold','1');foldEl.innerHTML='<summary>▸ 记忆区 · 点击展开</summary><div class="lmh-mem-fold-body"></div>';parentBox.appendChild(foldEl);}else if(foldEl!==parentBox.lastElementChild){parentBox.appendChild(foldEl);}
const b=foldEl.querySelector('.lmh-mem-fold-body');
const displayTxt=(startEl===[...startBlocks].pop()&&memRuntime.lastWrittenBlockBody&&!memRuntime.currentState.needsWriteBack)
?memRuntime.lastWrittenBlockBody
:cleanBody;if(b&&b.textContent!==displayTxt)b.textContent=displayTxt;}
}
if(latestFoldBodyTxt&&!memRuntime.isStreaming&&!memRuntime.settleInFlight){const domSig=`${ctx.storyId}::${memNormKey(latestFoldBodyTxt)}`;if(domSig!==memRuntime.lastDomSeenMemSig){memRuntime.lastDomSeenMemSig=domSig;clearTimeout(memRuntime.domDetectTimer);memRuntime.domDetectTimer=setTimeout(()=>{memRuntime.domDetectTimer=0;if(!memRuntime.isStreaming&&!memRuntime.settleInFlight&&memZoneCfg.enabled&&getEffectiveMemMode()==='memory'){void hydrateCurrentChatMemoryState(getActiveStoryContext(),{forceResetDirty:false,allowCountdownPop:true,requireLastAiHasMem:true,allowDynamicArchive:true,skipWbCheck:true});}
},900);}
}
}finally{memRuntime.purifyingNow=false;}
}
function schedulePurifyChatBubbles(ms=320){clearTimeout(memRuntime.purifyTimer);memRuntime.purifyTimer=setTimeout(()=>{memRuntime.purifyTimer=0;purifyChatBubblesLight();},ms);}
function startMemBubbleObserver(){if(memRuntime.domObserver)return;memRuntime.domObserver=new MutationObserver((muts)=>{if(memRuntime.purifyingNow||memRuntime.isStreaming||!memZoneCfg.enabled||!getActiveStoryContext())return;for(const m of muts){if((m.addedNodes&&m.addedNodes.length)||m.type==='characterData'){schedulePurifyChatBubbles(360);return;}
}
});const target=document.querySelector('main')||document.body;if(target){memRuntime.observedNode=target;memRuntime.domObserver.observe(target,{childList:true,subtree:true,characterData:true});}
}
function setMemZoneEnabled(flag){memZoneCfg.enabled=Boolean(flag);const ctx=getActiveStoryContext();if(!memZoneCfg.enabled){restorePurifiedChatBubbles();hideMemCountdownBubble();memRuntime.panelOpen=false;}
updateMemPortalVisibility();renderMemPortalFabAndPanel();if(uiReady&&(state.view==='home'||state.view==='memory'))renderAll();const seq=++memRuntime.modeSyncSeq;void(async()=>{await saveMemZoneCfgNow();if(!memZoneCfg.enabled||!ctx||seq!==memRuntime.modeSyncSeq)return;await resolveLiveBoundWb(ctx.storyId);if(seq!==memRuntime.modeSyncSeq)return;if(getEffectiveMemMode(ctx.storyId)==='memory'){await Promise.all([memZoneCfg.autoTakeoverOfficial?applyOfficialMemoryOffAnd3Rounds(ctx.storyId,true):Promise.resolve(),memRuntime.boundWbNo?syncMemOutputEntryToBoundWb(ctx.storyId,true,false):Promise.resolve(),hydrateCurrentChatMemoryState(ctx,{forceResetDirty:true,skipWbCheck:true}),]);}else{await hydrateCurrentChatMemoryState(ctx,{forceResetDirty:false,skipWbCheck:true});}
})();}
function setMemZoneMode(nextMode,asGlobal=false){const mode=nextMode==='memory'?'memory':'archive';const ctx=getActiveStoryContext();if(asGlobal||!ctx){memZoneCfg.defaultMode=mode;if(ctx)memZoneCfg.storyModes[ctx.storyId]=mode;}
else{memZoneCfg.storyModes[ctx.storyId]=mode;}
if(mode==='archive'){hideMemCountdownBubble();restorePurifiedChatBubbles();}else{memRuntime.statusText='正在同步世界书与当前对话记忆...';}
updateMemPortalVisibility();renderMemPortalFabAndPanel();if(uiReady&&(state.view==='home'||state.view==='memory'))renderAll();
const seq=++memRuntime.modeSyncSeq;void(async()=>{await saveMemZoneCfgNow();if(!ctx||!memZoneCfg.enabled||seq!==memRuntime.modeSyncSeq)return;await resolveLiveBoundWb(ctx.storyId);if(seq!==memRuntime.modeSyncSeq)return;if(mode==='memory'){await Promise.all([memZoneCfg.autoTakeoverOfficial?applyOfficialMemoryOffAnd3Rounds(ctx.storyId,true):Promise.resolve(),syncMemOutputEntryToBoundWb(ctx.storyId,true,false),hydrateCurrentChatMemoryState(ctx,{forceResetDirty:true,skipWbCheck:true}),]);}else if(memRuntime.boundWbNo){await syncMemOutputEntryToBoundWb(ctx.storyId,false,false);if(memRuntime.autoArchiveOn)await setDynamicArchiveEntryInBoundWb(ctx.storyId,false,'');}
})();}
const MEM_PORTAL_CSS=`:host{all:initial !important;color-scheme:light !important;scrollbar-color:auto !important;scrollbar-width:auto !important;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif !important}*{box-sizing:border-box}[hidden]{display:none !important}@keyframes lmh-mem-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-3.5px)}}@keyframes lmh-mem-breathe{0%,100%{opacity:0.78;filter:drop-shadow(0 0 5px rgba(206,226,255,0.42))}50%{opacity:1;filter:drop-shadow(0 0 11px rgba(220,236,255,0.84))}}@keyframes lmh-mem-orbit-spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}@keyframes lmh-mem-star-twinkle{0%,100%{opacity:0.68;transform:scale(0.92)}50%{opacity:1;transform:scale(1.12)}}@keyframes lmh-mem-ring-drain{from{stroke-dashoffset:0}to{stroke-dashoffset:43.98}}.lmh-svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;display:block}.lmh-star-emblem{width:20px;height:20px;overflow:visible}.lmh-sc-outer{transform-origin:14px 14px;animation:lmh-mem-orbit-spin 28s linear infinite}.lmh-sc-inner{transform-origin:14px 14px;animation:lmh-mem-orbit-spin 42s linear infinite reverse}.lmh-mem-fab{position:fixed;right:16px;bottom:132px;z-index:2147483644;pointer-events:auto;width:46px;height:46px;padding:0;border:0;background:transparent;cursor:grab;touch-action:none;display:flex;align-items:center;justify-content:center;border-radius:50%;outline:none;-webkit-tap-highlight-color:transparent}.lmh-mem-fab:active{cursor:grabbing}.lmh-mem-fab-aura{position:relative;width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,rgba(214,231,255,0.24) 0%,rgba(164,198,240,0.08) 52%,transparent 74%);animation:lmh-mem-float 4.2s ease-in-out infinite}.lmh-mem-fab-svg{width:38px;height:38px;overflow:visible;animation:lmh-mem-breathe 3.4s ease-in-out infinite}.lmh-mem-orbit{transform-origin:20px 20px;animation:lmh-mem-orbit-spin 30s linear infinite}.lmh-mem-spark{transform-origin:27.2px 13.4px;animation:lmh-mem-star-twinkle 2.6s ease-in-out infinite}.lmh-mem-fab-dot{position:absolute;top:5px;right:5px;width:7px;height:7px;border-radius:50%;background:#F4B96A;border:1.5px solid rgba(255,255,255,0.92);box-shadow:0 0 8px rgba(244,185,106,0.85);display:none}.lmh-mem-fab.has-pending .lmh-mem-fab-dot{display:block}.lmh-mem-fab.is-busy .lmh-mem-orbit{animation-duration:3.5s}.lmh-mem-pop{position:fixed;z-index:2147483645;pointer-events:auto;width:min(326px,calc(100vw - 24px));border-radius:17px;padding:9px 10px 8px;color:#3E3431;background:linear-gradient(165deg,rgba(235,243,252,0.96),rgba(252,250,247,0.97));border:1.5px solid rgba(255,255,255,0.94);box-shadow:0 14px 36px rgba(62,86,118,0.24),inset 0 1px 0 rgba(255,255,255,0.92);backdrop-filter:blur(22px) saturate(160%);-webkit-backdrop-filter:blur(22px) saturate(160%);display:flex;flex-direction:column;gap:6px}.lmh-mem-pop-head{display:flex;align-items:center;justify-content:space-between;gap:6px}.lmh-mem-pop-title{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:800;color:#3E3431;min-width:0}.lmh-mem-pop-tag{font-size:9.5px;font-weight:750;padding:1px 6px;border-radius:999px;background:#E4EFFB;color:#4A71A3;white-space:nowrap}.lmh-mem-astro-timer{display:inline-flex;align-items:center;gap:4px;padding:2px 7px 2px 4px;border-radius:999px;background:rgba(255,255,255,0.86);border:1px solid rgba(186,208,234,0.78);font-size:10px;font-weight:800;color:#4A71A3;font-variant-numeric:tabular-nums}.lmh-mem-astro-svg{width:17px;height:17px;flex:0 0 17px;display:block}.lmh-mem-astro-arc{stroke-dasharray:43.98;stroke-dashoffset:0;animation:lmh-mem-ring-drain var(--lmh-mem-dur,10s) linear forwards}.lmh-mem-pop.is-paused .lmh-mem-astro-arc{animation-play-state:paused}.lmh-mem-pop-ta{width:100%;min-height:68px;max-height:132px;resize:none;padding:6px 26px 6px 8px;border-radius:10px;border:1px solid rgba(196,214,236,0.88);background:rgba(255,255,255,0.94);color:#3E3431;font-size:12px;line-height:1.5;outline:none;font-family:inherit}.lmh-mem-pop-ta:focus{border-color:#7EA5D5;box-shadow:0 0 0 2px rgba(126,165,213,0.18)}.lmh-mem-pop-status{font-size:10px;color:#557CAB;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lmh-mem-pop-foot{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;padding-top:5px;border-top:1px dashed rgba(186,208,234,0.72);font-size:10px;color:#677A8F;font-weight:700}.lmh-mem-panel{position:fixed;z-index:2147483645;pointer-events:auto;width:min(392px,calc(100vw - 20px));max-height:82dvh;overflow-y:auto;border-radius:20px;padding:11px 12px;color:#3E3431;background:linear-gradient(175deg,rgba(232,240,249,0.97),rgba(250,248,245,0.98));border:1.5px solid rgba(255,255,255,0.95);box-shadow:0 18px 46px rgba(62,86,118,0.28);backdrop-filter:blur(24px) saturate(160%);-webkit-backdrop-filter:blur(24px) saturate(160%);display:flex;flex-direction:column;gap:8px;overscroll-behavior:contain}.lmh-mem-panel-head{display:flex;align-items:center;justify-content:space-between;gap:5px;cursor:grab;user-select:none;touch-action:none}.lmh-mem-panel-head:active{cursor:grabbing}.lmh-mem-head-left{display:inline-flex;align-items:center;gap:5px;min-width:0;flex:1}.lmh-mem-head-right{display:inline-flex;align-items:center;gap:4px;flex:0 0 auto}.lmh-mem-title-moon{width:20px;height:20px;display:inline-flex;align-items:center;justify-content:center;color:#6893C7;flex:0 0 20px}.lmh-mem-mode-seg{display:inline-flex;align-items:center;padding:2px;border-radius:999px;background:#E4EEF9;border:1px solid rgba(190,212,236,0.85);gap:2px}.lmh-mem-mode-btn{border:0;border-radius:999px;padding:3.5px 8px;font-size:10.5px;font-weight:800;line-height:1.15;background:transparent;color:#5C7EA8;cursor:pointer;white-space:nowrap;touch-action:manipulation}.lmh-mem-mode-btn.active{background:linear-gradient(135deg,#95B7DF,#7EA5D5);color:#ffffff;box-shadow:0 2px 6px rgba(126,165,213,0.34)}.lmh-mem-ch-tip{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 9px;border-radius:11px;background:rgba(255,255,255,0.82);border:1px solid rgba(203,218,236,0.82);font-size:10.5px;font-weight:700;color:#4A6E9B}.lmh-mem-ch-tip span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lmh-mem-tpl-picker{display:flex;flex-direction:column;gap:4px;padding:7px 8px;border-radius:11px;background:rgba(246,250,255,0.96);border:1px solid rgba(186,208,234,0.9)}.lmh-mem-tpl-opt{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 9px;border-radius:9px;border:1px solid rgba(196,214,236,0.8);background:#fff;color:#445C7A;font-size:11px;font-weight:750;cursor:pointer}.lmh-mem-tpl-opt.active{background:linear-gradient(135deg,#95B7DF,#7EA5D5);color:#fff;border-color:transparent}.lmh-mem-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}.lmh-mem-tabs.cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}.lmh-mem-tab{border:1px solid rgba(196,214,236,0.85);background:rgba(255,255,255,0.88);color:#5E7591;border-radius:11px;padding:5px 3px;cursor:pointer;touch-action:manipulation;display:flex;flex-direction:column;align-items:center;gap:1px;font-size:10.5px;font-weight:750}.lmh-mem-tab span:last-child{font-size:9.5px;font-weight:700;opacity:0.85}.lmh-mem-tab.active{background:linear-gradient(135deg,#95B7DF,#7EA5D5);color:#ffffff;border-color:transparent;box-shadow:0 3px 10px rgba(114,150,196,0.28)}.lmh-mem-tab.is-full:not(.active){border-color:rgba(230,180,108,0.92);background:rgba(253,245,230,0.95);color:#A66B22}.lmh-mem-ta-wrap{position:relative;width:100%}.lmh-mem-panel-ta{width:100%;height:170px;min-height:110px;max-height:36dvh;resize:none;padding:8px 28px 8px 10px;border-radius:12px;border:1px solid rgba(196,214,236,0.90);background:rgba(255,255,255,0.95);color:#3E3431;font-size:12px;line-height:1.58;outline:none;font-family:inherit}.lmh-mem-panel-ta:focus{border-color:#7EA5D5;box-shadow:0 0 0 2px rgba(126,165,213,0.18)}.lmh-mem-exp-btn{position:absolute;top:6px;right:6px;width:22px;height:22px;border-radius:7px;border:1px solid rgba(196,214,236,0.85);background:rgba(244,248,253,0.92);color:#557CAB;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0}.lmh-mem-exp-btn .lmh-svg{width:12px;height:12px}.lmh-mem-panel-actions{display:flex;flex-wrap:wrap;gap:5px;align-items:center}.lmh-pvp-btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;height:27px;padding:0 10px;border-radius:999px;font-size:10.5px;font-weight:750;border:1px solid rgba(196,214,236,0.9);background:rgba(255,255,255,0.95);color:#4A71A3;cursor:pointer;white-space:nowrap;touch-action:manipulation}.lmh-pvp-btn.primary{background:linear-gradient(135deg,#95B7DF,#7EA5D5);color:#ffffff;border-color:transparent;box-shadow:0 3px 9px rgba(126,165,213,0.32)}.lmh-pvp-btn:disabled{opacity:0.5;cursor:not-allowed}.lmh-mf-act-btn{height:23px;padding:0 9px;border-radius:999px;font-size:10px;font-weight:750;border:1px solid rgba(190,210,234,0.9);background:rgba(255,255,255,0.95);color:#4A71A3;cursor:pointer;white-space:nowrap;touch-action:manipulation}.lmh-mf-act-btn.primary{background:linear-gradient(135deg,#95B7DF,#7EA5D5);color:#ffffff;border-color:transparent}.lmh-pvp-close{width:23px;height:23px;border-radius:50%;border:0;background:rgba(255,255,255,0.78);color:#6E7D90;font-size:14px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}.lmh-pvp-close:hover{background:#FDECEF;color:#C24A60}.lmh-mem-block-bar{display:flex;flex-direction:column;gap:6px;padding:6px 9px;border-radius:11px;background:rgba(255,255,255,0.82);border:1px solid rgba(203,218,236,0.78)}.lmh-mem-block-top{display:flex;align-items:center;justify-content:space-between;gap:6px}.lmh-mem-block-pill{display:inline-flex;align-items:center;max-width:168px;height:21px;padding:0 8px;border-radius:999px;border:1px solid rgba(154,186,224,0.72);background:#EFF6FE;color:#3F6EA3;font-size:10.5px;font-weight:700;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lmh-mini-switch{position:relative;width:32px;height:18px;border-radius:999px;flex:0 0 32px;background:rgba(196,208,222,0.78);border:1px solid rgba(255,255,255,0.9);cursor:pointer;padding:0}.lmh-mini-switch-knob{position:absolute;top:1.5px;left:1.5px;width:13px;height:13px;border-radius:50%;background:#ffffff;box-shadow:0 1px 3px rgba(62,52,49,0.22);transition:transform .18s ease;pointer-events:none}.lmh-mini-switch.is-on{background:linear-gradient(135deg,#95B7DF,#7EA5D5);border-color:transparent}.lmh-mini-switch.is-on .lmh-mini-switch-knob{transform:translateX(14px)}.lmh-mem-inp,.lmh-mp-select{width:100%;height:30px;border-radius:999px;border:1px solid #C5D8EE;background:#ffffff;color:#3E3431;font-size:11px;padding:0 10px;outline:none;font-family:inherit}.lmh-mem-panel-status{font-size:10.5px;color:#557CAB;font-weight:700;padding:5px 8px;border-radius:9px;background:rgba(255,255,255,0.78);border:1px solid rgba(203,216,232,0.72);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lmh-mp-mask{position:fixed;inset:0;z-index:2147483647;pointer-events:auto;background:rgba(40,56,78,0.36);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:12px}.lmh-mp-dialog{width:min(440px,95vw);max-height:84dvh;overflow-y:auto;border-radius:18px;padding:12px 13px;background:linear-gradient(160deg,rgba(236,243,251,0.99),rgba(252,250,247,0.99));border:1px solid rgba(182,206,236,0.95);box-shadow:0 18px 46px rgba(42,60,88,0.32);display:flex;flex-direction:column;gap:8px;color:#3E3431}@media (max-width:640px){.lmh-mem-pop{left:50% !important;right:auto !important;top:58px !important;bottom:auto !important;transform:translateX(-50%);width:min(350px,calc(100vw - 20px))}}`;function ensureMemPortal(){if(memRuntime.portalHost&&memRuntime.portalHost.isConnected&&memRuntime.portalShadow)return memRuntime.portalShadow;document.getElementById('lmh-mem-portal-host')?.remove();const h=document.createElement('div');h.id='lmh-mem-portal-host';h.setAttribute('style','all:initial !important;position:fixed !important;inset:0 !important;width:0 !important;height:0 !important;pointer-events:none !important;z-index:2147483644 !important;color-scheme:light !important;');(document.documentElement||document.body).appendChild(h);const sh=h.attachShadow({mode:'open'});const st=document.createElement('style');st.textContent=MEM_PORTAL_CSS;sh.appendChild(st);const wrap=document.createElement('div');wrap.id='lmh-mem-root';wrap.innerHTML=`
      <button type="button" id="lmh-mem-fab" class="lmh-mem-fab" aria-label="打开记忆区面板" hidden>
        <span class="lmh-mem-fab-aura">
          <svg class="lmh-mem-fab-svg" viewBox="0 0 40 40" aria-hidden="true">
            <defs>
              <radialGradient id="lmhMemGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#EAF3FF" stop-opacity="0.32"/><stop offset="100%" stop-color="#A8C8EE" stop-opacity="0"/></radialGradient>
              <linearGradient id="lmhMoonSilver" x1="15%" y1="10%" x2="85%" y2="90%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#CFE0F5"/></linearGradient>
            </defs>
            <circle cx="20" cy="20" r="18" fill="url(#lmhMemGlow)"/>
            <g class="lmh-mem-orbit"><circle cx="20" cy="20" r="14.2" fill="none" stroke="rgba(214,230,250,0.46)" stroke-width="0.8" stroke-dasharray="1.4 3.1" stroke-linecap="round"/><circle cx="20" cy="5.8" r="0.9" fill="#FFFFFF" opacity="0.88"/><circle cx="34.2" cy="20" r="0.7" fill="#D4E4F8" opacity="0.72"/></g>
            <path d="M22.8 11.4 A8.8 8.8 0 1 0 27.6 25.4 A6.9 6.9 0 1 1 22.8 11.4 Z" fill="url(#lmhMoonSilver)" stroke="rgba(255,255,255,0.68)" stroke-width="0.45"/>
            <path class="lmh-mem-spark" d="M27.2 9.6 L28.15 12.45 L31 13.4 L28.15 14.35 L27.2 17.2 L26.25 14.35 L23.4 13.4 L26.25 12.45 Z" fill="#FFFFFF"/>
          </svg>
          <span class="lmh-mem-fab-dot" aria-hidden="true"></span>
        </span>
      </button>
      <div id="lmh-mem-pop" class="lmh-mem-pop" hidden></div>
      <div id="lmh-mem-panel" class="lmh-mem-panel" hidden></div>
    `;['keydown','keyup','keypress'].forEach((ev)=>wrap.addEventListener(ev,(e)=>e.stopPropagation(),false));sh.appendChild(wrap);memRuntime.portalHost=h;memRuntime.portalShadow=sh;bindMemFabDrag(sh.querySelector('#lmh-mem-fab'));bindMemPanelDrag(sh.querySelector('#lmh-mem-panel'));return sh;}
function setMemFabBusy(flag){memRuntime.busy=Boolean(flag);const f=memRuntime.portalShadow?.querySelector('#lmh-mem-fab');if(f)f.classList.toggle('is-busy',memRuntime.busy);}
function applyMemFabPosition(fabEl){if(!fabEl)return;const vw=W.innerWidth||390,vh=W.innerHeight||720;if(memZoneCfg.fabPos&&Number.isFinite(memZoneCfg.fabPos.left)&&Number.isFinite(memZoneCfg.fabPos.top)){fabEl.style.left=`${Math.max(6, Math.min(Math.max(6, vw - 52), memZoneCfg.fabPos.left))}px`;fabEl.style.top=`${Math.max(40, Math.min(Math.max(40, vh - 54), memZoneCfg.fabPos.top))}px`;fabEl.style.right='auto';fabEl.style.bottom='auto';}else{fabEl.style.left='auto';fabEl.style.top='auto';fabEl.style.right='16px';fabEl.style.bottom='132px';}
}
function bindMemFabDrag(fabEl){if(!fabEl)return;applyMemFabPosition(fabEl);let drag=false,moved=false,sx=0,sy=0,il=0,it=0;fabEl.addEventListener('pointerdown',(e)=>{e.preventDefault();drag=true;moved=false;sx=e.clientX;sy=e.clientY;const rc=fabEl.getBoundingClientRect();il=rc.left;it=rc.top;try{fabEl.setPointerCapture(e.pointerId);}catch(_){}});fabEl.addEventListener('pointermove',(e)=>{if(!drag)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(!moved&&Math.hypot(dx,dy)<6)return;moved=true;const vw=W.innerWidth||390,vh=W.innerHeight||720;fabEl.style.left=`${Math.max(6, Math.min(Math.max(6, vw - 52), il + dx))}px`;fabEl.style.top=`${Math.max(40, Math.min(Math.max(40, vh - 54), it + dy))}px`;fabEl.style.right='auto';fabEl.style.bottom='auto';});const end=(e)=>{if(!drag)return;drag=false;try{fabEl.releasePointerCapture(e.pointerId);}catch(_){}
if(!moved){memRuntime.panelOpen=!memRuntime.panelOpen;if(memRuntime.panelOpen){hideMemCountdownBubble();void hydrateCurrentChatMemoryState(getActiveStoryContext(),{forceResetDirty:false});}
else memRuntime.panelManualPos=null;renderMemPortalFabAndPanel();return;}
const rc=fabEl.getBoundingClientRect(),vw=W.innerWidth||390,vh=W.innerHeight||720;memZoneCfg.fabPos={left:Math.round(Math.max(6,Math.min(Math.max(6,vw-52),rc.left))),top:Math.round(Math.max(40,Math.min(Math.max(40,vh-54),rc.top))),};applyMemFabPosition(fabEl);scheduleSaveMemZoneCfg();};fabEl.addEventListener('pointerup',end);fabEl.addEventListener('pointercancel',end);W.addEventListener('resize',()=>{if(!fabEl.hidden)applyMemFabPosition(fabEl);});}
function bindMemPanelDrag(panelEl){if(!panelEl||panelEl.__lmhDragBound)return;panelEl.__lmhDragBound=true;let drag=false,moved=false,pid=null,sx=0,sy=0,il=0,it=0;panelEl.addEventListener('pointerdown',(e)=>{if(e.button!==undefined&&e.button!==0)return;const t=e.target;if(!t?.closest?.('[data-mem-drag]')||t.closest('button, a, input, textarea, select, label'))return;e.preventDefault();drag=true;moved=false;pid=e.pointerId;sx=e.clientX;sy=e.clientY;const rc=panelEl.getBoundingClientRect();il=rc.left;it=rc.top;try{panelEl.setPointerCapture(e.pointerId);}catch(_){}
});panelEl.addEventListener('pointermove',(e)=>{if(!drag||(pid!==null&&e.pointerId!==pid))return;const dx=e.clientX-sx,dy=e.clientY-sy;if(!moved&&Math.hypot(dx,dy)<4)return;moved=true;const vw=W.innerWidth||390,vh=W.innerHeight||720;const nl=Math.max(4,Math.min(Math.max(4,vw-(panelEl.offsetWidth||360)-4),il+dx));const nt=Math.max(6,Math.min(Math.max(6,vh-54),it+dy));panelEl.style.left=`${Math.round(nl)}px`;panelEl.style.top=`${Math.round(nt)}px`;panelEl.style.right='auto';panelEl.style.bottom='auto';memRuntime.panelManualPos={left:Math.round(nl),top:Math.round(nt)};});const end=(e)=>{if(!drag||(pid!==null&&e.pointerId!==pid))return;drag=false;try{panelEl.releasePointerCapture(pid);}catch(_){}pid=null;};panelEl.addEventListener('pointerup',end);panelEl.addEventListener('pointercancel',end);}
function positionMemFloatingBox(boxEl,keepIfPositioned=false){if(!boxEl||!memRuntime.portalShadow)return;const vw=W.innerWidth||390,vh=W.innerHeight||720;if(boxEl.id==='lmh-mem-pop'&&vw<=640){boxEl.style.left='';boxEl.style.top='';boxEl.style.right='';boxEl.style.bottom='';return;}
const bw=boxEl.offsetWidth||Math.min(370,vw-20),bh=boxEl.offsetHeight||280;if(boxEl.id==='lmh-mem-panel'&&memRuntime.panelManualPos){boxEl.style.left=`${Math.max(4, Math.min(Math.max(4, vw - bw - 4), memRuntime.panelManualPos.left))}px`;boxEl.style.top=`${Math.max(6, Math.min(Math.max(6, vh - 54), memRuntime.panelManualPos.top))}px`;boxEl.style.right='auto';boxEl.style.bottom='auto';return;}
if(keepIfPositioned&&boxEl.style.left&&boxEl.style.left!=='auto'&&boxEl.style.top&&boxEl.style.top!=='auto'){const curL=parseFloat(boxEl.style.left)||8,curT=parseFloat(boxEl.style.top)||56;boxEl.style.left=`${Math.max(8, Math.min(Math.max(8, vw - bw - 8), curL))}px`;boxEl.style.top=`${Math.max(46, Math.min(Math.max(46, vh - bh - 16), curT))}px`;return;}
if(vw<=640){boxEl.style.left=`${Math.max(10, Math.round((vw - bw) / 2))}px`;boxEl.style.top=`${Math.max(52, Math.min(Math.max(52, vh - bh - 76), Math.round((vh - bh) / 2)))}px`;boxEl.style.right='auto';boxEl.style.bottom='auto';return;}
const f=memRuntime.portalShadow.querySelector('#lmh-mem-fab');const frc=f?f.getBoundingClientRect():null;const rc=(frc&&frc.width>0&&frc.height>0)?frc:{left:vw-62,right:vw-16,top:vh-178,bottom:vh-132};let rawL;if(rc.left>=bw+18)rawL=rc.left-bw-10;else if(vw-rc.right>=bw+18)rawL=rc.right+10;else rawL=Math.round((vw-bw)/2);const nl=Math.max(8,Math.min(Math.max(8,vw-bw-8),Math.round(rawL)));const nt=Math.round(Math.max(46,Math.min(Math.max(46,vh-bh-16),rc.bottom-bh)));boxEl.style.left=`${nl}px`;boxEl.style.top=`${nt}px`;boxEl.style.right='auto';boxEl.style.bottom='auto';}
function updateMemPendingIndicators(){const sh=memRuntime.portalShadow;if(!sh)return;const ctx=getActiveStoryContext(),isMem=Boolean(ctx&&getEffectiveMemMode(ctx.storyId)==='memory'),snap=snapshotMemDraft();const N=Math.max(3,Number(memZoneCfg.shortThreshold)||10),M=Math.max(3,Number(memZoneCfg.longThreshold)||10);const f=sh.querySelector('#lmh-mem-fab');if(f){f.classList.toggle('has-pending',isMem&&(snap.stm.length>=N||(memZoneCfg.enablePermanent&&snap.ltm.length>=M)));f.classList.toggle('is-busy',memRuntime.busy);f.title=isMem?`记忆区（${formatCountSummaryLine(snap)}）`:'归档工具（不注入记忆指令）';}
}
function updateMemPortalVisibility(){const sh=ensureMemPortal(),ctx=getActiveStoryContext(),show=Boolean(ctx&&memZoneCfg.enabled);const f=sh.querySelector('#lmh-mem-fab'),p=sh.querySelector('#lmh-mem-panel');if(f){f.hidden=!show;if(show)applyMemFabPosition(f);}
if(!show){memRuntime.panelOpen=false;memRuntime.panelManualPos=null;if(p)p.hidden=true;hideMemCountdownBubble();}
updateMemPendingIndicators();pushBridgeMemGateState(Boolean(show&&getEffectiveMemMode(ctx?.storyId)==='memory'));}
function openMemShadowExpandedEditor(title,initVal,onSave){const sh=ensureMemPortal();sh.querySelectorAll('.lmh-mp-mask.exp-mask').forEach((m)=>m.remove());const mask=document.createElement('div');mask.className='lmh-mp-mask exp-mask';mask.innerHTML=`<div class="lmh-mp-dialog" style="width:min(520px,96vw);height:min(74dvh,540px);"><div style="display:flex;align-items:center;justify-content:space-between;font-size:12.5px;font-weight:800;color:#446B9C;"><span>${escHtml(title || '放大编辑')}</span><button type="button" class="lmh-pvp-close" data-x>×</button></div><textarea class="lmh-mem-panel-ta" id="lmh-exp-ta" style="flex:1;height:auto;max-height:none;">${escHtml(initVal || '')}</textarea><div style="display:flex;justify-content:flex-end;gap:7px;"><button type="button" class="lmh-pvp-btn" data-x>取消</button><button type="button" class="lmh-pvp-btn primary" id="lmh-exp-ok">确认</button></div></div>`;sh.appendChild(mask);mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.querySelector('#lmh-exp-ok').onclick=()=>{const v=mask.querySelector('#lmh-exp-ta').value;mask.remove();onSave?.(v);};}
function hideMemCountdownBubble(){cancelAnimationFrame(memRuntime.countdownRaf);memRuntime.countdownRaf=0;memRuntime.countdownVisible=false;memRuntime.countdownHoverPaused=false;const pop=memRuntime.portalShadow?.querySelector('#lmh-mem-pop');if(pop){pop.hidden=true;pop.classList.remove('is-paused');}
}
function showMemCountdownBubble(currentMemText,_msgId){if(!memZoneCfg.enabled||!getActiveStoryContext()||memRuntime.panelOpen)return;const sh=ensureMemPortal(),pop=sh.querySelector('#lmh-mem-pop');if(!pop)return;cancelAnimationFrame(memRuntime.countdownRaf);const secTotal=Math.max(5,Math.min(30,Number(memZoneCfg.popupSeconds)||10));memRuntime.countdownTotalMs=secTotal*1000;memRuntime.countdownRemainMs=secTotal*1000;memRuntime.countdownVisible=true;memRuntime.countdownHoverPaused=false;const snap=snapshotMemDraft();pop.style.setProperty('--lmh-mem-dur',`${secTotal}s`);pop.classList.remove('is-paused');pop.innerHTML=`
      <div class="lmh-mem-pop-head">
        <span class="lmh-mem-pop-title"><span>当前记忆</span><span class="lmh-mem-pop-tag">${memZoneCfg.autoWrite ? '点击可改 · 到点自动写回' : '点击可改 · 手动写回'}</span></span>
        <div style="display:inline-flex;align-items:center;gap:5px;">
          <span class="lmh-mem-astro-timer" title="悬停或编辑时暂停倒计时">
            <svg class="lmh-mem-astro-svg" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8.2" fill="none" stroke="rgba(126,165,213,0.34)" stroke-width="0.8" stroke-dasharray="1.6 2.1"/><circle cx="10" cy="10" r="7" fill="none" stroke="rgba(126,165,213,0.22)" stroke-width="1.6"/><circle class="lmh-mem-astro-arc" cx="10" cy="10" r="7" fill="none" stroke="#6895CB" stroke-width="1.6" stroke-linecap="round" transform="rotate(-90 10 10)"/><path d="M10 6.2 L10.9 9.1 L13.8 10 L10.9 10.9 L10 13.8 L9.1 10.9 L6.2 10 L9.1 9.1 Z" fill="#6895CB"/></svg>
            <span data-pop-sec>${secTotal}s</span>
          </span>
          <button type="button" class="lmh-pvp-close" data-pop-close>×</button>
        </div>
      </div>
      <div class="lmh-mem-ta-wrap">
        <textarea class="lmh-mem-pop-ta" data-pop-ta>${escHtml(currentMemText || '')}</textarea>
        <button type="button" class="lmh-mem-exp-btn" data-pop-exp title="放大编辑">${ico('expandTa')}</button>
      </div>
      <div class="lmh-mem-pop-status" data-pop-st>已捕获本轮记忆，可微调后写回</div>
      <div class="lmh-mem-pop-foot">
        <span data-pop-cnt>${escHtml(formatCountSummaryLine(snap))}</span>
        <div style="display:inline-flex;gap:4px;">
          <button type="button" class="lmh-mf-act-btn primary" data-pop-write>写回</button>
          <button type="button" class="lmh-mf-act-btn" data-pop-open>面板</button>
        </div>
      </div>
    `;pop.hidden=false;positionMemFloatingBox(pop);const ta=pop.querySelector('[data-pop-ta]'),secEl=pop.querySelector('[data-pop-sec]'),stEl=pop.querySelector('[data-pop-st]');const isFocused=()=>Boolean(document.activeElement===ta||sh.activeElement===ta);ta.oninput=()=>{memRuntime.draft.cm=ta.value;memRuntime.dirtyDraft=true;if(stEl)stEl.textContent='已修改草稿，点「写回」或倒计时结束自动写入';};pop.onpointerenter=(e)=>{if(e.pointerType==='mouse')memRuntime.countdownHoverPaused=true;};pop.onpointerleave=(e)=>{if(e.pointerType==='mouse')memRuntime.countdownHoverPaused=false;};pop.querySelector('[data-pop-exp]').onclick=()=>{memRuntime.countdownHoverPaused=true;openMemShadowExpandedEditor('编辑本轮【当前记忆】',ta.value,(v)=>{ta.value=v;memRuntime.draft.cm=v;memRuntime.dirtyDraft=true;memRuntime.countdownHoverPaused=false;});};pop.querySelector('[data-pop-close]').onclick=()=>hideMemCountdownBubble();pop.querySelector('[data-pop-open]').onclick=()=>{hideMemCountdownBubble();memRuntime.panelOpen=true;memRuntime.activeTab='cm';renderMemPortalFabAndPanel();};pop.querySelector('[data-pop-write]').onclick=async()=>{memRuntime.draft.cm=formatCmPlain(ta.value);hideMemCountdownBubble();const res=await writeFullMemoryToLatestAiRow(memRuntime.currentState.latestRecord,snapshotMemDraft());showPortalToast(res.ok?'已写回最新回复':`写回失败：${res.reason}`,res.ok?'ok':'warn');};let lastTick=performance.now();const tick=(now)=>{if(!memRuntime.countdownVisible||pop.hidden)return;const dt=Math.min(120,Math.max(0,now-lastTick));lastTick=now;const paused=memRuntime.countdownHoverPaused||isFocused();pop.classList.toggle('is-paused',paused);if(!paused)memRuntime.countdownRemainMs=Math.max(0,memRuntime.countdownRemainMs-dt);if(secEl)secEl.textContent=paused?'暂停':`${Math.max(1, Math.ceil(memRuntime.countdownRemainMs / 1000))}s`;if(memRuntime.countdownRemainMs<=0){const rec=memRuntime.currentState.latestRecord,snapNow=snapshotMemDraft();hideMemCountdownBubble();if(memZoneCfg.autoWrite&&!memRuntime.isStreaming&&!memRuntime.beforeSendInFlight&&rec)void writeFullMemoryToLatestAiRow(rec,snapNow);return;}
memRuntime.countdownRaf=requestAnimationFrame(tick);};memRuntime.countdownRaf=requestAnimationFrame(tick);}
function openWriteMemoryToWbModal({mode='memory',linesFromArchive=[],replaceOriginalAi=false,rawPastedForReplace=''}={}){const sh=ensureMemPortal();sh.querySelectorAll('.lmh-mp-mask.wm-mask').forEach((m)=>m.remove());const ctx=getActiveStoryContext(),snap=snapshotMemDraft();const tierChecks={pm:snap.pm.length>0,ltm:snap.pm.length===0&&snap.ltm.length>0,stm:snap.pm.length===0&&snap.ltm.length===0&&snap.stm.length>0,cm:snap.pm.length===0&&snap.ltm.length===0&&snap.stm.length===0&&Boolean(snap.cm),};const gatherLines=()=>{if(mode==='archive')return linesFromArchive.slice();const out=[];if(tierChecks.pm)out.push(...snap.pm);if(tierChecks.ltm)out.push(...snap.ltm);if(tierChecks.stm)out.push(...snap.stm);if(tierChecks.cm&&snap.cm)out.push(snap.cm);return out;};const mask=document.createElement('div');mask.className='lmh-mp-mask wm-mask';sh.appendChild(mask);let books=[],selectedWbNo='',loading=true;const detailCache=new Map();const renderDlg=()=>{const det=selectedWbNo?detailCache.get(selectedWbNo):null;const histEntry=det?.entries?.find((e)=>e.name===WB_ENTRY_MEM_HISTORY||/历史回忆总结/.test(String(e.name||'')));const startNum=detectMaxMemoryIndexInText(histEntry?.content||'')+1;const rawLines=gatherLines();const previewLines=rawLines.map((ln,idx)=>formatNumberedMemoryLine(startNum+idx,ln));mask.innerHTML=`
        <div class="lmh-mp-dialog">
          <div style="display:flex;align-items:center;justify-content:space-between;font-size:12.5px;font-weight:800;color:#446B9C;"><span>写入世界书 · 确认预览</span><button type="button" class="lmh-pvp-close" data-x>×</button></div>
          <select class="lmh-mp-select" id="lmh-wm-sel">
            ${loading ? '<option value="">正在读取当前绑定与全部世界书...</option>' : (books.length ? books.map((b) => `<option value="${escHtml(b.wbNo)}" ${b.wbNo === selectedWbNo ? 'selected' : ''}>${escHtml(b.label)}</option>`).join('') : '<option value="">暂无可用世界书</option>')}
          </select>
          ${mode === 'memory' ? `
            <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:11px;background:#fff;padding:6px 9px;border-radius:10px;border:1px solid #D8E6F5;">
              ${snap.pm.length ? `<label style="display:inline-flex;align-items:center;gap:4px;"><input type="checkbox" data-tier="pm" ${tierChecks.pm?'checked':''}>永久(${snap.pm.length})</label>` : ''}
              ${snap.ltm.length ? `<label style="display:inline-flex;align-items:center;gap:4px;"><input type="checkbox" data-tier="ltm" ${tierChecks.ltm?'checked':''}>长期(${snap.ltm.length})</label>` : ''}
              ${snap.stm.length ? `<label style="display:inline-flex;align-items:center;gap:4px;"><input type="checkbox" data-tier="stm" ${tierChecks.stm?'checked':''}>短期(${snap.stm.length})</label>` : ''}
              ${snap.cm ? `<label style="display:inline-flex;align-items:center;gap:4px;"><input type="checkbox" data-tier="cm" ${tierChecks.cm?'checked':''}>当前(1)</label>` : ''}
            </div>
          ` : ''}
          <div style="font-size:10.5px;color:#526174;">将自动顺延编号（从 <b>#${startNum}</b> 起，共 <b>${previewLines.length}</b> 条）：</div>
          <textarea class="lmh-mem-panel-ta" id="lmh-wm-ta" style="height:132px;">${escHtml(previewLines.join('\n'))}</textarea>
          <div style="display:flex;justify-content:flex-end;gap:7px;">
            <button type="button" class="lmh-pvp-btn" data-x>取消</button>
            <button type="button" class="lmh-pvp-btn primary" id="lmh-wm-ok" ${(!selectedWbNo || !previewLines.length || loading) ? 'disabled' : ''}>确认写入</button>
          </div>
        </div>
      `;mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.querySelectorAll('[data-tier]').forEach((c)=>{c.onchange=()=>{tierChecks[c.dataset.tier]=c.checked;renderDlg();};});mask.querySelector('#lmh-wm-sel')?.addEventListener('change',async(e)=>{selectedWbNo=e.target.value;if(selectedWbNo&&!detailCache.has(selectedWbNo)){try{detailCache.set(selectedWbNo,await apiGetWorldbookDetail(selectedWbNo));}catch(_){}}
if(mask.isConnected)renderDlg();});mask.querySelector('#lmh-wm-ok')?.addEventListener('click',async(ev)=>{const btn=ev.currentTarget,txt=String(mask.querySelector('#lmh-wm-ta')?.value||'').trim();if(!selectedWbNo||!txt)return;btn.disabled=true;btn.textContent='写入中...';try{const res=await appendHistoryMemoryToWb(selectedWbNo,txt);if(mode==='memory'){const remain={pm:tierChecks.pm?[]:snap.pm.slice(),ltm:tierChecks.ltm?[]:snap.ltm.slice(),stm:tierChecks.stm?[]:snap.stm.slice(),cm:tierChecks.cm?'':snap.cm};const ck=[tierChecks.pm?'pm':'',tierChecks.ltm?'ltm':''].filter(Boolean).join(',');memRuntime.clearedMaskKey=ck;await writeFullMemoryToLatestAiRow(memRuntime.currentState.latestRecord,remain,{allowEmpty:true,clearedMaskKey:ck});}else if(mode==='archive'){memRuntime.archivePasteDraft='';if(replaceOriginalAi&&rawPastedForReplace&&ctx?.storyId){const aiMsgs=await fetchActiveAiMessages(ctx.storyId);const lastAi=aiMsgs.length?aiMsgs[aiMsgs.length-1]:null;if(lastAi){const rep=replaceSnippetOutsideState(lastAi.rawText,rawPastedForReplace);if(rep.ok)await apiSaveMessage(lastAi.id,rep.text);}
}
}
mask.remove();renderMemPortalFabAndPanel();showPortalToast(`已写入世界书「${res.book.name}」的「历史回忆总结」`,'ok');}catch(err){btn.disabled=false;btn.textContent='确认写入';showPortalToast(`写入失败：${err?.message || err}`,'err');}
});};mask.addEventListener('click',(e)=>{if(e.target===mask)mask.remove();});renderDlg();void(async()=>{try{const[bound,listData]=await Promise.all([ctx?.storyId?resolveLiveBoundWb(ctx.storyId):Promise.resolve({wbNo:'',wbName:''}),apiGetWorldbookList(50).catch(()=>({list:state.wbList}))]);const list=Array.isArray(listData?.list)?listData.list:state.wbList;const opts=[],seen=new Set();if(bound.wbNo){opts.push({wbNo:bound.wbNo,label:`★ [当前绑定] ${bound.wbName || bound.wbNo}`});seen.add(bound.wbNo);}
for(const w of list){const no=String(w.wbNo||'');if(!no||seen.has(no))continue;seen.add(no);opts.push({wbNo:no,label:`${w.name}（${w.entryCount ?? '?'}条）`});}
books=opts;selectedWbNo=opts[0]?.wbNo||'';if(selectedWbNo){try{detailCache.set(selectedWbNo,await apiGetWorldbookDetail(selectedWbNo));}catch(_){}}
}finally{loading=false;if(mask.isConnected)renderDlg();}
})();}
function getActiveTabTextValue(tab){if(tab==='cm')return String(memRuntime.draft.cm||'');if(tab==='stm')return numberMemLines(memRuntime.draft.stm||[]);if(tab==='ltm')return numberMemLines(memRuntime.draft.ltm||[]);if(tab==='pm')return numberMemLines(memRuntime.draft.pm||[]);return'';}
function applyEditorTextToActiveTab(tab,rawVal){if(tab==='cm')memRuntime.draft.cm=String(rawVal||'');else if(tab==='stm')memRuntime.draft.stm=parseEditorTierLines(rawVal);else if(tab==='ltm')memRuntime.draft.ltm=parseEditorTierLines(rawVal);else if(tab==='pm')memRuntime.draft.pm=parseEditorTierLines(rawVal);memRuntime.dirtyDraft=true;memRuntime.statusText='已修改草稿（点「立即写回」生效，或发下条前自动写回）';updateMemPendingIndicators();}
function renderMemPortalFabAndPanel(){const sh=ensureMemPortal(),panelEl=sh.querySelector('#lmh-mem-panel');updateMemPendingIndicators();if(!panelEl)return;const ctx=getActiveStoryContext();if(!memRuntime.panelOpen||!memZoneCfg.enabled||!ctx){memRuntime.panelManualPos=null;panelEl.hidden=true;return;}
const sid=ctx.storyId,mode=getEffectiveMemMode(sid),snap=snapshotMemDraft();const N=Math.max(3,Number(memZoneCfg.shortThreshold)||10),M=Math.max(3,Number(memZoneCfg.longThreshold)||10);const showPm=Boolean(memZoneCfg.enablePermanent||snap.pm.length>0);if(!showPm&&memRuntime.activeTab==='pm')memRuntime.activeTab='ltm';const banRec=memZoneCfg.banOriginalByStory?.[sid]||{enabled:false,keywords:''};const curPreset=getCurrentMemPreset(),allPresets=getAllMemPresets();const wbTip=memRuntime.boundWbNo?`绑定世界书：${memRuntime.boundWbName || memRuntime.boundWbNo}`:'当前未绑定世界书（请先绑定）';panelEl.innerHTML=`
      <div class="lmh-mem-panel-head" data-mem-drag>
        <div class="lmh-mem-head-left">
          <span class="lmh-mem-title-moon">${ico('moonBadge')}</span>
          <div class="lmh-mem-mode-seg" role="group">
            <button type="button" class="lmh-mem-mode-btn ${mode==='archive'?'active':''}" data-pmode="archive">归档工具</button>
            <button type="button" class="lmh-mem-mode-btn ${mode==='memory'?'active':''}" data-pmode="memory">记忆区</button>
          </div>
        </div>
        <div class="lmh-mem-head-right">
          <button type="button" class="lmh-mf-act-btn" data-poff3 title="关闭官方长短期记忆并设无损3轮">官记关·3轮</button>
          <button type="button" class="lmh-mf-act-btn" data-pset>设置</button>
          <button type="button" class="lmh-pvp-close" data-pclose>×</button>
        </div>
      </div>

      ${mode === 'archive' ? `
        <div class="lmh-mem-ch-tip"><span>${escHtml(wbTip)}</span></div>
        <div class="lmh-mem-ta-wrap">
          <textarea class="lmh-mem-panel-ta" id="lmh-arc-ta" placeholder="复制聊天气泡里的原生回忆粘贴到此（每行一条，绝不注入任何指令）...">${escHtml(memRuntime.archivePasteDraft)}</textarea>
          <button type="button" class="lmh-mem-exp-btn" id="lmh-arc-exp" title="放大编辑">${ico('expandTa')}</button>
        </div>
        <label style="display:inline-flex;align-items:center;gap:6px;font-size:11px;color:#4C4340;cursor:pointer;">
          <input type="checkbox" id="lmh-arc-rep" ${memRuntime.archiveReplaceBubble?'checked':''} style="margin:0;accent-color:#6B93C4;">
          <span>同时将最新 AI 回复中的对应原文替换为 [记忆已归档]</span>
        </label>
        <div class="lmh-mem-panel-actions">
          <button type="button" class="lmh-pvp-btn" id="lmh-arc-clear">清空</button>
          <button type="button" class="lmh-pvp-btn primary" id="lmh-arc-write" style="flex:1;">一键写入世界书</button>
        </div>
        <div class="lmh-mem-panel-status">归档工具模式：不往世界书注入指令，适合自带记忆区的角色卡。</div>
      ` : `
        <div class="lmh-mem-ch-tip">
          <span title="${escHtml(wbTip)}">${escHtml(wbTip)}</span>
          <div style="display:inline-flex;gap:4px;flex:0 0 auto;">
            <button type="button" class="lmh-mf-act-btn ${memRuntime.presetPickerOpen?'primary':''}" data-ptpl>切换模板</button>
            <button type="button" class="lmh-mf-act-btn" data-prefresh>刷新</button>
          </div>
        </div>
        ${memRuntime.presetPickerOpen ? `
          <div class="lmh-mem-tpl-picker">
            ${allPresets.map((pr) => `<button type="button" class="lmh-mem-tpl-opt ${pr.id===curPreset.id?'active':''}" data-ppick="${escHtml(pr.id)}"><span>${escHtml(pr.name)}</span><span style="font-size:9.5px;opacity:.85;">${pr.id===curPreset.id?'当前选用':'点击切换'}</span></button>`).join('')}
          </div>
        ` : ''}
        <div class="lmh-mem-tabs ${showPm ? 'cols-4' : ''}">
          <button type="button" class="lmh-mem-tab ${memRuntime.activeTab==='cm'?'active':''}" data-ptab="cm"><span>当前记忆</span><span data-tcnt="cm">${snap.cm?'1条':'0条'}</span></button>
          <button type="button" class="lmh-mem-tab ${memRuntime.activeTab==='stm'?'active':''} ${snap.stm.length>=N?'is-full':''}" data-ptab="stm"><span>短期记忆</span><span data-tcnt="stm">${snap.stm.length}/${N}</span></button>
          <button type="button" class="lmh-mem-tab ${memRuntime.activeTab==='ltm'?'active':''} ${memZoneCfg.enablePermanent&&snap.ltm.length>=M?'is-full':''}" data-ptab="ltm"><span>长期记忆</span><span data-tcnt="ltm">${memZoneCfg.enablePermanent?`${snap.ltm.length}/${M}`:`${snap.ltm.length}条`}</span></button>
          <button type="button" class="lmh-mem-tab ${memRuntime.activeTab==='pm'?'active':''}" data-ptab="pm" ${showPm?'':'hidden'}><span>永久记忆</span><span data-tcnt="pm">${snap.pm.length}条</span></button>
        </div>
        <div class="lmh-mem-ta-wrap">
          <textarea class="lmh-mem-panel-ta" data-pedit placeholder="可直接编辑当前分区记忆内容...">${escHtml(getActiveTabTextValue(memRuntime.activeTab))}</textarea>
          <button type="button" class="lmh-mem-exp-btn" data-pexp title="放大编辑">${ico('expandTa')}</button>
        </div>
        <label style="display:inline-flex;align-items:center;gap:6px;font-size:11px;color:#4C4340;cursor:pointer;">
          <input type="checkbox" data-pauto ${memZoneCfg.autoWrite?'checked':''} style="margin:0;accent-color:#6B93C4;">
          <span>发下条消息前自动写回最新回复（重说/删除自动回退）</span>
        </label>
        <div class="lmh-mem-panel-actions">
          <button type="button" class="lmh-pvp-btn primary" data-pact="write">立即写回</button>
          <button type="button" class="lmh-pvp-btn" data-pact="read">重读页面</button>
          <button type="button" class="lmh-pvp-btn" data-pact="copy-tab">复制本区</button>
          <button type="button" class="lmh-pvp-btn" data-pact="copy-all">全部复制</button>
          <button type="button" class="lmh-pvp-btn ${(snap.ltm.length||snap.pm.length)?'primary':''}" data-pact="sync-wb" style="margin-left:auto;">写入世界书</button>
        </div>
        <div class="lmh-mem-block-bar">
          <div class="lmh-mem-block-top">
            <div style="display:inline-flex;align-items:center;gap:6px;min-width:0;flex:1;">
              <span style="font-size:11px;font-weight:750;color:#47658A;">禁用原卡记忆区</span>
              ${banRec.enabled ? `<button type="button" class="lmh-mem-block-pill" data-pbpill>${banRec.keywords ? `已禁用：${escHtml(banRec.keywords)} ✎` : '待填写标签 ✎'}</button>` : ''}
            </div>
            <button type="button" class="lmh-mini-switch ${banRec.enabled?'is-on':''}" data-pbsw><span class="lmh-mini-switch-knob"></span></button>
          </div>
          ${(banRec.enabled && memRuntime.blockEditorOpen) ? `
            <div style="display:flex;gap:5px;padding-top:4px;border-top:1px dashed rgba(186,208,234,0.75);">
              <input type="text" class="lmh-mem-inp" data-pbkw placeholder="如：原卡记忆区折叠栏标题-Diary（逗号分隔）" value="${escHtml(banRec.keywords||'')}" style="flex:1;">
              <button type="button" class="lmh-pvp-btn primary" data-pbsave>保存并同步</button>
            </div>
          ` : ''}
        </div>
        <div class="lmh-mem-panel-status" data-pstatus>${escHtml(memRuntime.statusText)}</div>
      `}
    `;const wasVisible=!panelEl.hidden;panelEl.hidden=false;positionMemFloatingBox(panelEl,wasVisible);panelEl.querySelector('[data-pclose]').onclick=()=>{memRuntime.panelOpen=false;memRuntime.panelManualPos=null;panelEl.hidden=true;};panelEl.querySelector('[data-poff3]').onclick=()=>void applyOfficialMemoryOffAnd3Rounds(sid,false);panelEl.querySelector('[data-pset]').onclick=()=>{memRuntime.panelOpen=false;panelEl.hidden=true;openPanelAnimated();navigateTo('memory');};panelEl.querySelectorAll('[data-pmode]').forEach((b)=>{b.onclick=()=>void setMemZoneMode(b.dataset.pmode,false);});if(mode==='archive'){const ta=panelEl.querySelector('#lmh-arc-ta'),chk=panelEl.querySelector('#lmh-arc-rep');ta.oninput=()=>{memRuntime.archivePasteDraft=ta.value;};chk.onchange=()=>{memRuntime.archiveReplaceBubble=chk.checked;};panelEl.querySelector('#lmh-arc-exp').onclick=()=>openMemShadowExpandedEditor('手动归档回忆粘贴',ta.value,(v)=>{ta.value=v;memRuntime.archivePasteDraft=v;});panelEl.querySelector('#lmh-arc-clear').onclick=()=>{memRuntime.archivePasteDraft='';ta.value='';};panelEl.querySelector('#lmh-arc-write').onclick=()=>{const raw=String(ta.value||'').trim(),lines=raw.replace(/\r\n/g,'\n').split('\n').map(cleanMemItemLine).filter(Boolean);if(!lines.length){showPortalToast('请先粘贴需要归档的回忆内容','warn');return;}
openWriteMemoryToWbModal({mode:'archive',linesFromArchive:lines,replaceOriginalAi:Boolean(chk.checked),rawPastedForReplace:raw});};return;}
const edTa=panelEl.querySelector('[data-pedit]');edTa.oninput=()=>{applyEditorTextToActiveTab(memRuntime.activeTab,edTa.value);const curS=snapshotMemDraft(),setT=(k,t)=>{const e=panelEl.querySelector(`[data-tcnt="${k}"]`);if(e)e.textContent=t;};setT('cm',curS.cm?'1条':'0条');setT('stm',`${curS.stm.length}/${N}`);setT('ltm',memZoneCfg.enablePermanent?`${curS.ltm.length}/${M}`:`${curS.ltm.length}条`);setT('pm',`${curS.pm.length}条`);};panelEl.querySelector('[data-pexp]').onclick=()=>openMemShadowExpandedEditor('编辑当前分区',edTa.value,(v)=>{edTa.value=v;applyEditorTextToActiveTab(memRuntime.activeTab,v);});panelEl.querySelectorAll('[data-ptab]').forEach((b)=>{b.onclick=()=>{memRuntime.activeTab=b.dataset.ptab;renderMemPortalFabAndPanel();};});panelEl.querySelector('[data-pauto]').onchange=async(e)=>{memZoneCfg.autoWrite=e.target.checked;await saveMemZoneCfgNow();if(uiReady&&state.view==='memory')renderMemorySettingsView();};panelEl.querySelector('[data-ptpl]').onclick=()=>{memRuntime.presetPickerOpen=!memRuntime.presetPickerOpen;renderMemPortalFabAndPanel();};panelEl.querySelectorAll('[data-ppick]').forEach((b)=>{b.onclick=async()=>{memZoneCfg.presetId=b.dataset.ppick;memRuntime.presetPickerOpen=false;await saveMemZoneCfgNow();renderMemPortalFabAndPanel();await syncMemOutputEntryToBoundWb(sid,true,false);};});panelEl.querySelector('[data-prefresh]').onclick=async()=>{await hydrateCurrentChatMemoryState(ctx,{forceResetDirty:true});await syncMemOutputEntryToBoundWb(sid,true,false);};panelEl.querySelectorAll('[data-pact]').forEach((b)=>{b.onclick=async()=>{const act=b.dataset.pact;if(act==='write'){const res=await writeFullMemoryToLatestAiRow(memRuntime.currentState.latestRecord,snapshotMemDraft());showPortalToast(res.ok?'已写回最新回复':`写回失败：${res.reason}`,res.ok?'ok':'warn');}
else if(act==='read'){await hydrateCurrentChatMemoryState(ctx,{forceResetDirty:true});showPortalToast('已重读对话并更新记忆池','ok');}
else if(act==='copy-tab'){const ok=await copyToClipboard(getActiveTabTextValue(memRuntime.activeTab));showPortalToast(ok?'已复制当前分区':'复制失败',ok?'ok':'warn');}
else if(act==='copy-all'){const ok=await copyToClipboard('【记忆区】\n'+formatFullMemoryInner(snapshotMemDraft(),'',showPm)+'\n【/记忆区】');showPortalToast(ok?'已复制完整记忆区':'复制失败',ok?'ok':'warn');}
else if(act==='sync-wb'){openWriteMemoryToWbModal({mode:'memory'});}
};});panelEl.querySelector('[data-pbpill]')?.addEventListener('click',()=>{memRuntime.blockEditorOpen=!memRuntime.blockEditorOpen;renderMemPortalFabAndPanel();});panelEl.querySelector('[data-pbsw]').onclick=async()=>{const prev=memZoneCfg.banOriginalByStory?.[sid]||{enabled:false,keywords:''};const turningOn=!prev.enabled;memZoneCfg.banOriginalByStory[sid]={enabled:turningOn,keywords:prev.keywords||''};await saveMemZoneCfgNow();memRuntime.blockEditorOpen=turningOn&&!prev.keywords;renderMemPortalFabAndPanel();if(!turningOn||prev.keywords)await syncMemOutputEntryToBoundWb(sid,true,false);};panelEl.querySelector('[data-pbsave]')?.addEventListener('click',async()=>{const kw=parseBanKeywordsList(panelEl.querySelector('[data-pbkw]')?.value||'').join('、');if(!kw){showPortalToast('请输入要禁用的折叠栏标题','warn');return;}
memZoneCfg.banOriginalByStory[sid]={enabled:true,keywords:kw};memRuntime.blockEditorOpen=false;await saveMemZoneCfgNow();renderMemPortalFabAndPanel();await syncMemOutputEntryToBoundWb(sid,true,false);});}
function renderMemorySettingsView(){listEl.classList.remove('is-home');controlsEl.innerHTML='';const ctx=getActiveStoryContext();const sid=ctx?ctx.storyId:'';const mode=getEffectiveMemMode(sid);const isMemoryMode=mode==='memory';const isDiffFromGlobal=Boolean(sid&&mode!==memZoneCfg.defaultMode);const preset=getCurrentMemPreset();const allPresets=getAllMemPresets();const isBuiltinPreset=Boolean(preset.builtin);const fullDirective=buildMemOutputDirectiveText();const dirTokens=estimateTokens(fullDirective);const N=Math.max(3,Number(memZoneCfg.shortThreshold)||10);const M=Math.max(3,Number(memZoneCfg.longThreshold)||10);const shortArchPrefix='将【短期记忆】中的前 {{N}} 条（[1] 至 [{{N}}]）合并归纳为 1 条长期记忆：';const shortArchSuffix=LOCKED_SHORT_ARCHIVE_TAIL;const longArchPrefix='将【长期记忆】中的前 {{M}} 条（[1] 至 [{{M}}]）合并归纳为 1 条永久记忆：';const longArchSuffix=LOCKED_LONG_ARCHIVE_TAIL;listEl.innerHTML=`
      <div class="lmh-mz-wrap">
        <!-- 卡片 1：顶部模式切换 + 打开聊天页工具按钮 + 状态说明 -->
        <div class="lmh-mz-card">
          <div class="lmh-mz-head">
            <div style="display:inline-flex;align-items:center;gap:7px;">
              <span class="lmh-mz-moon-ico" aria-hidden="true">${ico('moonBadge')}</span>
              <div class="lmh-mz-mode-seg" role="group">
                <button type="button" class="lmh-mz-mode-btn ${!isMemoryMode ? 'active' : ''}" data-mz-mode="archive">归档工具</button>
                <button type="button" class="lmh-mz-mode-btn ${isMemoryMode ? 'active' : ''}" data-mz-mode="memory">记忆区</button>
              </div>
            </div>
            <button type="button" class="lmh-mini-switch ${memZoneCfg.enabled ? 'is-on' : ''}" id="mz-master-sw" aria-label="记忆区悬浮挂件开关"></button>
          </div>

          <button type="button" class="lmh-mz-open-btn" id="mz-open-chat-tool">
            ${ico('miniMoon')}<span>${isMemoryMode ? '打开聊天页记忆面板' : '打开聊天页归档工具'}</span>
          </button>

          <div class="lmh-mz-note-box">
            ${!isMemoryMode
              ? `<span>${ctx ? '当前对话「归档工具」：不往世界书注入记忆指令' : '全局默认「归档工具」：不往世界书注入记忆指令（各对话可在聊天页独立切换）'}</span>`
              : `<span>当前输出规则占用：<b>${dirTokens} token</b></span>`}
            <div style="display:inline-flex;gap:5px;flex:0 0 auto;">
              ${isDiffFromGlobal ? '<button type="button" class="lmh-jump-link secondary" id="mz-set-global" style="font-size:9.5px;padding:2px 8px;">设为全局默认</button>' : ''}
              <button type="button" class="lmh-jump-link secondary" id="mz-off3" style="font-size:9.5px;padding:2px 8px;">官记关·3轮</button>
            </div>
          </div>
        </div>

        <!-- 卡片 2：记忆区设置（归档工具模式下灰显锁死） -->
        <div class="lmh-mz-card ${!isMemoryMode ? 'is-locked' : ''}">
          <div class="lmh-mz-head">
            <span class="lmh-mz-title">记忆区设置</span>
            ${!isMemoryMode
              ? `<span class="lmh-mz-lock-pill">${ico('lock')}<span>切至记忆区后可调</span></span>`
              : '<span class="lmh-mz-subhint">悬浮秒数 · 归档阈值</span>'}
          </div>
          <div class="lmh-mz-lock-body" style="display:flex;flex-direction:column;gap:7px;">
            <div class="lmh-mz-subbox">
              <div class="lmh-mz-cell-lbl">
                <span class="lmh-mz-cell-t">记忆区显示</span>
                <span class="lmh-mz-cell-s">聊天气泡内的展示方式</span>
              </div>
              <div class="lmh-mz-disp-seg">
                <button type="button" class="lmh-mz-disp-btn ${memZoneCfg.displayMode === 'hide' ? 'active' : ''}" data-mz-disp="hide">隐藏</button>
                <button type="button" class="lmh-mz-disp-btn ${memZoneCfg.displayMode === 'collapse' ? 'active' : ''}" data-mz-disp="collapse">折叠栏</button>
              </div>
            </div>

            <div class="lmh-mz-grid-2">
              <div class="lmh-mz-subbox">
                <div class="lmh-mz-cell-lbl"><span class="lmh-mz-cell-t">即时面板倒计时</span><span class="lmh-mz-cell-s">本轮悬浮时长</span></div>
                <div class="lmh-mz-num-wrap"><input type="number" class="lmh-mz-num" id="mz-pop-sec" min="5" max="30" value="${memZoneCfg.popupSeconds}"><span style="font-size:10.5px;color:#766E6B;">秒</span></div>
              </div>
              <div class="lmh-mz-subbox">
                <div class="lmh-mz-cell-lbl"><span class="lmh-mz-cell-t">短期归档进长期</span><span class="lmh-mz-cell-s">满条数自动归纳</span></div>
                <div class="lmh-mz-num-wrap"><input type="number" class="lmh-mz-num" id="mz-short-n" min="3" max="30" value="${N}"><span style="font-size:10.5px;color:#766E6B;">条</span></div>
              </div>
            </div>

            <div class="lmh-mz-grid-2">
              <div class="lmh-mz-subbox">
                <div class="lmh-mz-cell-lbl"><span class="lmh-mz-cell-t">倒计时自动写回</span><span class="lmh-mz-cell-s">结束后静默写回</span></div>
                <button type="button" class="lmh-mini-switch ${memZoneCfg.autoWrite ? 'is-on' : ''}" id="mz-auto-sw"></button>
              </div>
              <div class="lmh-mz-subbox">
                <div class="lmh-mz-cell-lbl"><span class="lmh-mz-cell-t">永久记忆归档</span><span class="lmh-mz-cell-s">开启四级归档</span></div>
                <button type="button" class="lmh-mini-switch ${memZoneCfg.enablePermanent ? 'is-on' : ''}" id="mz-perm-sw"></button>
              </div>
            </div>

            ${memZoneCfg.enablePermanent ? `
              <div class="lmh-mz-subbox">
                <div class="lmh-mz-cell-lbl"><span class="lmh-mz-cell-t">长期归档进永久</span><span class="lmh-mz-cell-s">满条数自动归纳为永久记忆</span></div>
                <div class="lmh-mz-num-wrap"><input type="number" class="lmh-mz-num" id="mz-long-m" min="3" max="30" value="${M}"><span style="font-size:10.5px;color:#766E6B;">条</span></div>
              </div>
            ` : ''}

            <div class="lmh-mz-subbox">
              <div class="lmh-mz-cell-lbl"><span class="lmh-mz-cell-t">自动关闭官方记忆并设 3 轮</span><span class="lmh-mz-cell-s">开启记忆区时自动接管官方无损上下文</span></div>
              <button type="button" class="lmh-mini-switch ${memZoneCfg.autoTakeoverOfficial ? 'is-on' : ''}" id="mz-takeover-sw"></button>
            </div>
          </div>
        </div>

        <!-- 卡片 3：写入世界书 · 历史回忆格式（归档工具模式下也始终可调！） -->
        <div class="lmh-mz-card">
          <span class="lmh-mz-title">写入世界书 · 历史回忆的格式</span>
          <select class="lmh-mz-sel" id="mz-num-style">
            <option value="star_zh" ${memZoneCfg.numberingStyle === 'star_zh' ? 'selected' : ''}>* [回忆1]：内容（全角冒号 · 自动顺延）</option>
            <option value="star_en" ${memZoneCfg.numberingStyle === 'star_en' ? 'selected' : ''}>* [回忆1]: 内容（半角冒号 · 自动顺延）</option>
            <option value="bracket" ${memZoneCfg.numberingStyle === 'bracket' ? 'selected' : ''}>[1] 内容（方括号 · 自动顺延）</option>
            <option value="custom" ${memZoneCfg.numberingStyle === 'custom' ? 'selected' : ''}>自定义模板（{{n}} 编号 · {{text}} 内容）</option>
          </select>
          ${memZoneCfg.numberingStyle === 'custom' ? `<input type="text" class="lmh-input" id="mz-num-tpl" placeholder="使用 {{n}} 表示编号，{{text}} 表示内容" value="${escHtml(memZoneCfg.customNumberingTpl)}">` : ''}
          <div style="font-size:10.5px;color:#767E8A;line-height:1.48;">按当前对话绑定世界书「历史回忆总结」已有最大编号顺延写入（归档工具与记忆区均适用）。</div>
        </div>

        <!-- 卡片 4：记忆与归档规则（归档工具模式下灰显锁死；含带锁头尾预览、+ 新建、折叠归档规则、同步刷新/保存） -->
        <div class="lmh-mz-card ${!isMemoryMode ? 'is-locked' : ''}">
          <div class="lmh-mz-head" style="flex-wrap:wrap;">
            <span class="lmh-mz-title">记忆与归档规则</span>
            ${!isMemoryMode
              ? `<span class="lmh-mz-lock-pill">${ico('lock')}<span>切至记忆区后可调</span></span>`
              : `<div style="display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;">
                   <select class="lmh-mz-sel sm" id="mz-preset-sel">
                     ${allPresets.map((pr) => `<option value="${escHtml(pr.id)}" ${pr.id === preset.id ? 'selected' : ''}>${escHtml(pr.name)}</option>`).join('')}
                   </select>
                   <button type="button" class="lmh-jump-link is-solid" id="mz-new-preset" style="height:26px;padding:0 10px;">+ 新建</button>
                   ${!isBuiltinPreset ? '<button type="button" class="lmh-jump-link danger-soft" id="mz-del-preset" style="height:26px;padding:0 8px;">删除</button>' : ''}
                 </div>`}
          </div>

          <div class="lmh-mz-lock-body" style="display:flex;flex-direction:column;gap:7px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
              <div style="font-size:11.5px;font-weight:800;color:#3E3431;">
                记忆区输出指令 <span style="font-size:10px;font-weight:600;color:#8A94A3;margin-left:3px;">自动填入当前绑定世界书</span>
              </div>
              <div style="display:inline-flex;align-items:center;gap:6px;">
                <span style="font-size:11px;font-weight:800;color:#4E76A8;" id="mz-tok-lbl">${dirTokens} tok</span>
                <button type="button" class="lmh-jump-link secondary" id="mz-copy-dir" style="padding:2px 8px;font-size:10px;">复制</button>
              </div>
            </div>

            <div class="lmh-mz-lock-box">${ico('lock')}<span>${escHtml(preset.prefix)}</span></div>
            <textarea class="lmh-mz-ta" id="mz-prompt-body" ${isBuiltinPreset ? 'readonly' : ''} placeholder="输入总结要求（建议保留中文括号）...">${escHtml(preset.body)}</textarea>
            <div class="lmh-mz-lock-box">${ico('lock')}<span>${escHtml(preset.suffix)}</span></div>

            <div style="font-size:10px;color:#7A8492;line-height:1.45;">
              ${isBuiltinPreset ? '预设模板不可直接修改，点「+ 新建」可自定义；带锁区块为脚本运行必需字段，无法改动。' : '自定义模板已解锁：可直接编辑中间要求并点击下方「保存」；带锁区块为脚本运行必需字段。'}
            </div>

            <details class="lmh-mz-fold">
              <summary>长期记忆归档规则</summary>
              <div class="lmh-mz-fold-body">
                <div class="lmh-mz-lock-box">${ico('lock')}<span>${escHtml(shortArchPrefix)}</span></div>
                <textarea class="lmh-mz-ta" id="mz-short-arch-body" style="min-height:66px;" ${isBuiltinPreset ? 'readonly' : ''}>${escHtml(preset.shortArchiveBody || DEFAULT_SHORT_ARCHIVE_BODY)}</textarea>
                <div class="lmh-mz-lock-box">${ico('lock')}<span>${escHtml(shortArchSuffix)}</span></div>
              </div>
            </details>

            ${memZoneCfg.enablePermanent ? `
              <details class="lmh-mz-fold">
                <summary>永久记忆归档规则</summary>
                <div class="lmh-mz-fold-body">
                  <div class="lmh-mz-lock-box">${ico('lock')}<span>${escHtml(longArchPrefix)}</span></div>
                  <textarea class="lmh-mz-ta" id="mz-long-arch-body" style="min-height:66px;" ${isBuiltinPreset ? 'readonly' : ''}>${escHtml(preset.longArchiveBody || DEFAULT_LONG_ARCHIVE_BODY)}</textarea>
                  <div class="lmh-mz-lock-box">${ico('lock')}<span>${escHtml(longArchSuffix)}</span></div>
                </div>
              </details>
            ` : ''}

            <div class="lmh-mz-foot-btns">
              <button type="button" class="lmh-mz-btn" id="mz-btn-sync">同步刷新</button>
              <button type="button" class="lmh-mz-btn primary" id="mz-btn-save">保存</button>
            </div>
          </div>
        </div>
      </div>
    `;listEl.querySelector('#mz-master-sw')?.addEventListener('click',()=>void setMemZoneEnabled(!memZoneCfg.enabled));listEl.querySelectorAll('[data-mz-mode]').forEach((b)=>{b.onclick=()=>void setMemZoneMode(b.dataset.mzMode,false);});listEl.querySelector('#mz-open-chat-tool')?.addEventListener('click',async()=>{const c=getActiveStoryContext();if(!c){showToast('请先进入任意角色对话页后再打开浮窗','warn');return;}
if(!memZoneCfg.enabled)await setMemZoneEnabled(true);closePanelAnimated();hideMemCountdownBubble();memRuntime.panelOpen=true;renderMemPortalFabAndPanel();});listEl.querySelector('#mz-set-global')?.addEventListener('click',async()=>{memZoneCfg.defaultMode=mode;await saveMemZoneCfgNow();showToast(`已将「${mode === 'memory' ? '记忆区' : '归档工具'}」设为全局默认`,'ok');renderMemorySettingsView();});listEl.querySelector('#mz-off3')?.addEventListener('click',()=>void applyOfficialMemoryOffAnd3Rounds('',false));listEl.querySelectorAll('[data-mz-disp]').forEach((b)=>{b.onclick=async()=>{memZoneCfg.displayMode=b.dataset.mzDisp==='hide'?'hide':'collapse';await saveMemZoneCfgNow();schedulePurifyChatBubbles(40);renderMemorySettingsView();};});listEl.querySelector('#mz-pop-sec')?.addEventListener('change',async(e)=>{memZoneCfg.popupSeconds=Math.max(5,Math.min(30,Number(e.target.value)||10));e.target.value=String(memZoneCfg.popupSeconds);await saveMemZoneCfgNow();});listEl.querySelector('#mz-short-n')?.addEventListener('change',async(e)=>{memZoneCfg.shortThreshold=Math.max(3,Math.min(30,Number(e.target.value)||10));e.target.value=String(memZoneCfg.shortThreshold);await saveMemZoneCfgNow();updateMemPendingIndicators();renderMemorySettingsView();});listEl.querySelector('#mz-auto-sw')?.addEventListener('click',async()=>{memZoneCfg.autoWrite=!memZoneCfg.autoWrite;await saveMemZoneCfgNow();renderMemorySettingsView();});listEl.querySelector('#mz-perm-sw')?.addEventListener('click',async()=>{memZoneCfg.enablePermanent=!memZoneCfg.enablePermanent;await saveMemZoneCfgNow();renderMemorySettingsView();});listEl.querySelector('#mz-takeover-sw')?.addEventListener('click',async()=>{memZoneCfg.autoTakeoverOfficial=!memZoneCfg.autoTakeoverOfficial;await saveMemZoneCfgNow();renderMemorySettingsView();});listEl.querySelector('#mz-long-m')?.addEventListener('change',async(e)=>{memZoneCfg.longThreshold=Math.max(3,Math.min(30,Number(e.target.value)||10));e.target.value=String(memZoneCfg.longThreshold);await saveMemZoneCfgNow();renderMemorySettingsView();});listEl.querySelector('#mz-num-style')?.addEventListener('change',async(e)=>{memZoneCfg.numberingStyle=e.target.value;await saveMemZoneCfgNow();renderMemorySettingsView();});listEl.querySelector('#mz-num-tpl')?.addEventListener('change',async(e)=>{memZoneCfg.customNumberingTpl=String(e.target.value||'').trim()||'* [回忆{{n}}]：{{text}}';await saveMemZoneCfgNow();});listEl.querySelector('#mz-preset-sel')?.addEventListener('change',async(e)=>{memZoneCfg.presetId=e.target.value;await saveMemZoneCfgNow();renderMemorySettingsView();if(ctx&&memZoneCfg.enabled&&isMemoryMode)await syncMemOutputEntryToBoundWb(ctx.storyId,true,false);});listEl.querySelector('#mz-new-preset')?.addEventListener('click',()=>{const portal=ensurePortal();portal.querySelectorAll('.lmh-mask.mz-new-mask').forEach((m)=>m.remove());const mask=document.createElement('div');mask.className='lmh-mask mz-new-mask';const defName=`自定义规则 ${memZoneCfg.customPresets.length + 1}`;let baseTplId=preset.cardType==='builtin'?'replace_mem':'new_mem';const renderNewDlg=()=>{const chosenBase=MEM_PRESETS.find((x)=>x.id===baseTplId)||MEM_PRESETS[0];mask.innerHTML=`
          <div class="lmh-dialog" style="width:min(420px,94vw);">
            <div class="lmh-d-head"><span>新建记忆区规则模板</span><button type="button" class="lmh-d-close" data-mz-close>${ico('close')}</button></div>
            <div style="font-size:11px;color:#446B9C;background:#EFF6FD;border:1px solid #C8DDF3;border-radius:10px;padding:7px 10px;line-height:1.5;">新建将保留所选模板的<b>锁定区域</b>（头尾结构不可改），仅自定义中间总结规则。</div>
            <div style="display:flex;flex-direction:column;gap:4px;"><span style="font-size:11px;font-weight:750;color:#4C4340;">模板名称</span><input type="text" class="lmh-d-input" id="mz-new-name" value="${escHtml(defName)}"></div>
            <div style="display:flex;flex-direction:column;gap:4px;">
              <span style="font-size:11px;font-weight:750;color:#4C4340;">继承锁定区域</span>
              <div style="display:flex;gap:6px;">
                <button type="button" class="lmh-d-btn ${baseTplId==='new_mem'?'primary':''}" data-mz-base="new_mem" style="flex:1;justify-content:center;">新建记忆区</button>
                <button type="button" class="lmh-d-btn ${baseTplId==='replace_mem'?'primary':''}" data-mz-base="replace_mem" style="flex:1;justify-content:center;">替换原卡</button>
              </div>
              <div style="font-size:10px;color:#6B7D94;background:#F5F8FC;border:1px dashed #C7D9EE;border-radius:9px;padding:6px 8px;white-space:pre-wrap;line-height:1.45;">${escHtml(chosenBase.prefix)}</div>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:6px;"><button type="button" class="lmh-d-btn" data-mz-close>取消</button><button type="button" class="lmh-d-btn primary" id="mz-new-go">确认新建</button></div>
          </div>
        `;mask.querySelectorAll('[data-mz-close]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.querySelectorAll('[data-mz-base]').forEach((b)=>{b.onclick=()=>{const curN=mask.querySelector('#mz-new-name')?.value||defName;baseTplId=b.dataset.mzBase;renderNewDlg();const inp=mask.querySelector('#mz-new-name');if(inp)inp.value=curN;};});mask.querySelector('#mz-new-go').onclick=async()=>{const name=String(mask.querySelector('#mz-new-name')?.value||'').trim();if(!name){showPortalToast('请输入模板名称','warn');return;}
const chosen=MEM_PRESETS.find((x)=>x.id===baseTplId)||MEM_PRESETS[0];const item={id:`mp_${Date.now().toString(36)}`,name,cardType:chosen.cardType,builtin:false,prefix:chosen.prefix,body:preset.body||chosen.body,suffix:chosen.suffix,shortArchiveBody:preset.shortArchiveBody||DEFAULT_SHORT_ARCHIVE_BODY,longArchiveBody:preset.longArchiveBody||DEFAULT_LONG_ARCHIVE_BODY};memZoneCfg.customPresets.push(item);memZoneCfg.presetId=item.id;await saveMemZoneCfgNow();mask.remove();showToast(`已新建「${name}」，现在可编辑中间规则`,'ok');renderMemorySettingsView();};};mask.addEventListener('click',(e)=>{if(e.target===mask)mask.remove();});portal.appendChild(mask);renderNewDlg();});listEl.querySelector('#mz-del-preset')?.addEventListener('click',async()=>{if(isBuiltinPreset||!W.confirm(`确认删除自定义规则「${preset.name}」吗？`))return;memZoneCfg.customPresets=memZoneCfg.customPresets.filter((x)=>x.id!==preset.id);memZoneCfg.presetId=MEM_PRESETS[0].id;await saveMemZoneCfgNow();renderMemorySettingsView();});listEl.querySelector('#mz-copy-dir')?.addEventListener('click',async()=>{showToast(await copyToClipboard(buildMemOutputDirectiveText())?'已复制记忆区输出指令':'复制失败','ok');});listEl.querySelector('#mz-prompt-body')?.addEventListener('input',(e)=>{if(isBuiltinPreset)return;const tokLbl=listEl.querySelector('#mz-tok-lbl');if(tokLbl)tokLbl.textContent=`${estimateTokens(`${preset.prefix}${e.target.value}\n${preset.suffix}`)} tok`;});listEl.querySelector('#mz-btn-sync')?.addEventListener('click',async()=>{if(ctx){await hydrateCurrentChatMemoryState(ctx,{forceResetDirty:true});showToast('已刷新当前对话与世界书状态','ok');}
else{await saveMemZoneCfgNow();showToast('已刷新配置','ok');}
renderMemorySettingsView();});listEl.querySelector('#mz-btn-save')?.addEventListener('click',async()=>{const pI=listEl.querySelector('#mz-pop-sec'),sI=listEl.querySelector('#mz-short-n'),lI=listEl.querySelector('#mz-long-m');if(pI)memZoneCfg.popupSeconds=Math.max(5,Math.min(30,Number(pI.value)||10));if(sI)memZoneCfg.shortThreshold=Math.max(3,Math.min(30,Number(sI.value)||10));if(lI)memZoneCfg.longThreshold=Math.max(3,Math.min(30,Number(lI.value)||10));if(!isBuiltinPreset){const target=memZoneCfg.customPresets.find((x)=>x.id===preset.id);if(target){const bE=listEl.querySelector('#mz-prompt-body'),saE=listEl.querySelector('#mz-short-arch-body'),laE=listEl.querySelector('#mz-long-arch-body');if(bE&&bE.value.trim())target.body=bE.value.trim();if(saE&&saE.value.trim())target.shortArchiveBody=saE.value.trim();if(laE&&laE.value.trim())target.longArchiveBody=laE.value.trim();}
}
await saveMemZoneCfgNow();if(ctx&&memZoneCfg.enabled&&isMemoryMode)await syncMemOutputEntryToBoundWb(ctx.storyId,true,false);showToast('记忆区设置已保存','ok');renderMemorySettingsView();});}
const STYLE_CSS=`:host{--bg-glass:linear-gradient(180deg,rgba(217,229,241,0.86) 0%,rgba(235,241,248,0.84) 36%,rgba(249,246,242,0.90) 100%);--bg-card:rgba(255,255,255,0.88);--bg-card-hover:rgba(255,255,255,0.98);--border:rgba(203,216,232,0.55);--border-strong:rgba(146,178,214,0.78);--salt-blue:#84A9D6;--salt-blue-deep:#6E94C4;--salt-grad:linear-gradient(135deg,#95B7DF 0%,#7EA5D5 100%);--salt-soft-grad:linear-gradient(135deg,#A4C2E5 0%,#8BB0DC 100%);--caramel-grad:linear-gradient(135deg,#E7BA82 0%,#D9A366 100%);--rose-grad:linear-gradient(135deg,#E5929F 0%,#D47888 100%);--oreo-title:#3E3431;--oreo-main:#4C4340;--oreo-sub:#766E6B;--oreo-muted:#9C9694;--shadow-panel:0 22px 54px rgba(88,110,138,0.20),0 4px 16px rgba(62,52,49,0.06);--shadow-card:0 4px 14px rgba(112,134,160,0.07),0 1px 2px rgba(62,52,49,0.03);--shadow-pill:0 3px 10px rgba(126,165,213,0.30);font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;color:var(--oreo-main);color-scheme:light;scrollbar-color:auto !important;scrollbar-width:auto !important}*{box-sizing:border-box;scrollbar-color:auto !important;scrollbar-width:auto !important}button,input,select,textarea{font-family:inherit}button{touch-action:manipulation}[hidden]{display:none !important}.lmh-svg{width:13px;height:13px;flex:0 0 13px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;display:inline-block;vertical-align:middle}@keyframes lmh-sc-spin-cw{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}@keyframes lmh-sc-spin-ccw{from{transform:rotate(360deg)}to{transform:rotate(0deg)}}@keyframes lmh-sc-core-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.09)}}@keyframes lmh-sc-twinkle{0%,100%{opacity:0.42;transform:scale(0.84)}50%{opacity:1;transform:scale(1.16)}}@keyframes lmh-star-breathe{0%,100%{filter:drop-shadow(0 0 2.5px rgba(255,255,255,0.92)) drop-shadow(0 0 4.5px rgba(126,174,234,0.44))}50%{filter:drop-shadow(0 0 4.5px rgba(255,255,255,1)) drop-shadow(0 0 8px rgba(126,174,234,0.74))}}@keyframes lmh-diamond-side{0%,100%{transform:rotate(45deg) scale(1);background:rgba(255,255,255,0.94);border-color:#6E97C9}38%{transform:rotate(225deg) scale(1.22);background:#8CB6E3;border-color:#ffffff}72%{transform:rotate(225deg) scale(1);background:rgba(255,255,255,0.94);border-color:#6E97C9}}@keyframes lmh-diamond-mid{0%,100%{transform:rotate(45deg) scale(1);background:#7CA5D6;border-color:#ffffff}38%{transform:rotate(225deg) scale(1.24);background:#5389CB;border-color:#ffffff}72%{transform:rotate(225deg) scale(1);background:#7CA5D6;border-color:#ffffff}}@keyframes lmh-astro-spin-cw{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}.lmh-star-emblem{width:24px;height:24px;flex:0 0 24px;color:#6B97CC;overflow:visible;animation:lmh-star-breathe 3.6s ease-in-out infinite}.lmh-star-emblem .lmh-sc-outer{transform-origin:14px 14px;animation:lmh-sc-spin-cw 20s linear infinite}.lmh-star-emblem .lmh-sc-inner{transform-origin:14px 14px;animation:lmh-sc-spin-ccw 15s linear infinite}.lmh-star-emblem .lmh-sc-core{transform-origin:14px 14px;animation:lmh-sc-core-pulse 3.4s ease-in-out infinite}.lmh-star-emblem .lmh-sc-spark1{transform-origin:22.8px 6px;animation:lmh-sc-twinkle 3.0s ease-in-out infinite}.lmh-star-emblem .lmh-sc-spark2{transform-origin:5.2px 21.8px;animation:lmh-sc-twinkle 3.0s ease-in-out 1.5s infinite}#lmh-fab{position:fixed;z-index:2147483645;overflow:visible;pointer-events:auto;display:flex;align-items:center;justify-content:center;background:linear-gradient(155deg,rgba(224,234,245,0.56),rgba(249,246,242,0.54));backdrop-filter:blur(18px) saturate(160%);-webkit-backdrop-filter:blur(18px) saturate(160%);border:1.25px solid rgba(255,255,255,0.78);color:var(--oreo-title);box-shadow:0 6px 18px rgba(96,122,152,0.16),inset 0 1px 0 rgba(255,255,255,0.85);cursor:pointer;user-select:none;touch-action:none;opacity:0.68;transition:width .2s ease,height .2s ease,border-radius .2s ease,opacity .22s ease,background .22s ease,box-shadow .22s ease}#lmh-fab:hover{opacity:1;background:rgba(252,251,249,0.92);border-color:rgba(255,255,255,0.96);box-shadow:0 9px 24px rgba(96,122,152,0.26)}#lmh-fab.is-ball{width:38px;height:38px;border-radius:50%;background:linear-gradient(155deg,rgba(224,234,245,0.68),rgba(249,246,242,0.66));opacity:0.78}#lmh-fab.is-ball .lmh-star-emblem{width:20px;height:20px;flex:0 0 20px}#lmh-fab.is-bar{width:26px;height:74px}#lmh-fab .lmh-fab-icon{display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none}#lmh-fab.is-left-bar .lmh-fab-icon{transform:translateX(5px)}#lmh-fab.is-right-bar .lmh-fab-icon{transform:translateX(-5px)}.lmh-fab-thread{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:4px 0}.lmh-fab-thread::before{content:'';position:absolute;top:0;bottom:0;left:50%;width:1px;transform:translateX(-50%);background:linear-gradient(180deg,transparent 0%,rgba(126,165,213,0.56) 50%,transparent 100%)}.lmh-fab-diamond{position:relative;z-index:1;width:3.5px;height:3.5px;transform:rotate(45deg);border:1px solid #6E97C9;background:rgba(255,255,255,0.94)}.lmh-fab-diamond.is-mid{width:4.8px;height:4.8px;background:#7CA5D6;border-color:#ffffff}#lmh-fab.is-bg-running .lmh-fab-diamond.is-top{animation:lmh-diamond-side 1.95s ease-in-out 0s infinite}#lmh-fab.is-bg-running .lmh-fab-diamond.is-mid{animation:lmh-diamond-mid 1.95s ease-in-out 0.34s infinite}#lmh-fab.is-bg-running .lmh-fab-diamond.is-bot{animation:lmh-diamond-side 1.95s ease-in-out 0.68s infinite}@keyframes lmh-prog-star-bloom{0%{transform:translateY(-50%) scale(1) rotate(0deg)}45%{transform:translateY(-50%) scale(1.38) rotate(45deg)}100%{transform:translateY(-50%) scale(1) rotate(90deg)}}@keyframes lmh-pop-right{0%{opacity:0;transform:translate(0,4px) scale(0.35) rotate(0deg)}22%{opacity:1;transform:translate(12px,-8px) scale(1.16) rotate(45deg)}72%{opacity:0.92;transform:translate(20px,-22px) scale(0.95) rotate(110deg)}100%{opacity:0;transform:translate(25px,-32px) scale(0.45) rotate(150deg)}}@keyframes lmh-pop-left{0%{opacity:0;transform:translate(0,4px) scale(0.35) rotate(0deg)}22%{opacity:1;transform:translate(-12px,-8px) scale(1.16) rotate(-45deg)}72%{opacity:0.92;transform:translate(-20px,-22px) scale(0.95) rotate(-110deg)}100%{opacity:0;transform:translate(-25px,-32px) scale(0.45) rotate(-150deg)}}@keyframes lmh-pop-up{0%{opacity:0;transform:translate(0,4px) scale(0.35) rotate(0deg)}25%{opacity:1;transform:translate(0,-12px) scale(1.16) rotate(45deg)}100%{opacity:0;transform:translate(0,-32px) scale(0.45) rotate(140deg)}}.lmh-fab-burst{position:absolute;inset:0;pointer-events:none;overflow:visible;z-index:3}.lmh-fab-pop-star{position:absolute;top:50%;left:50%;width:15px;height:15px;margin:-7.5px 0 0 -7.5px;display:inline-flex;align-items:center;justify-content:center;color:#6B9AD2;opacity:0;filter:drop-shadow(0 0 3px rgba(255,255,255,1)) drop-shadow(0 0 6px rgba(132,184,246,0.72))}.lmh-fab-pop-star .lmh-svg{width:100%;height:100%;flex:0 0 100%}.lmh-fab-pop-star.is-sub1{width:9px;height:9px;margin:-13px 0 0 -3px;animation-delay:0.14s !important;animation-duration:1.45s !important}.lmh-fab-pop-star.is-sub2{width:8px;height:8px;margin:3px 0 0 -5px;animation-delay:0.28s !important;animation-duration:1.38s !important}#lmh-fab.is-left-bar .lmh-fab-pop-star{left:78%;animation:lmh-pop-right 1.55s cubic-bezier(0.22,0.68,0.36,1) forwards}#lmh-fab.is-right-bar .lmh-fab-pop-star{left:22%;animation:lmh-pop-left 1.55s cubic-bezier(0.22,0.68,0.36,1) forwards}#lmh-fab.is-ball .lmh-fab-pop-star{top:26%;animation:lmh-pop-up 1.55s cubic-bezier(0.22,0.68,0.36,1) forwards}#lmh-panel{position:fixed;right:18px;top:7vh;z-index:2147483646;pointer-events:auto;width:min(464px,calc(100vw - 20px));height:min(650px,84vh);height:min(650px,84dvh);min-width:280px;min-height:280px;container-type:inline-size;container-name:lmhpanel;display:flex;flex-direction:column;overflow:hidden;border-radius:24px;background:var(--bg-glass);backdrop-filter:blur(28px) saturate(165%);-webkit-backdrop-filter:blur(28px) saturate(165%);border:1.5px solid rgba(255,255,255,0.88);box-shadow:var(--shadow-panel),inset 0 1px 0 rgba(255,255,255,0.95);color:var(--oreo-main);opacity:1;transform:translateY(0) scale(1);transition:opacity 0.42s cubic-bezier(0.16,1,0.3,1),transform 0.42s cubic-bezier(0.16,1,0.3,1)}#lmh-panel.is-closing{opacity:0;transform:translateY(10px) scale(0.97);pointer-events:none;transition:opacity 0.3s ease,transform 0.3s ease}.lmh-header{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:12px 13px 9px;background:linear-gradient(180deg,rgba(255,255,255,0.46) 0%,rgba(255,255,255,0.10) 100%);border-bottom:1px solid rgba(255,255,255,0.60);cursor:move;user-select:none;touch-action:none;flex-shrink:0}.lmh-title-box{display:flex;align-items:center;gap:7px;min-width:0;flex:1}.lmh-title-star,.lmh-title-star .lmh-star-emblem{display:inline-flex;width:18px;height:18px;flex:0 0 18px}.lmh-back-btn{flex:0 0 auto;white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;gap:2px;border:1px solid rgba(255,255,255,0.92);background:rgba(255,255,255,0.86);color:var(--oreo-title);border-radius:999px;padding:4px 10px 4px 7px;font-size:11.5px;font-weight:700;line-height:1.2;cursor:pointer;box-shadow:0 2px 6px rgba(96,118,145,0.08)}.lmh-back-btn:hover{background:#ffffff;color:#5C83B3}.lmh-title{font-size:14px;font-weight:800;color:var(--oreo-title);letter-spacing:0.2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.lmh-ver-btn{font-size:9.5px;font-weight:700;color:#5C83B3;background:rgba(255,255,255,0.88);border:1px solid rgba(204,220,238,0.8);padding:2px 7px;border-radius:999px;white-space:nowrap;flex:0 0 auto;line-height:1.2}.lmh-head-actions{display:flex;align-items:center;gap:5px;flex:0 0 auto}.lmh-icon-btn{position:relative;white-space:nowrap;flex:0 0 auto;height:23px;display:inline-flex;align-items:center;justify-content:center;gap:3px;border:1px solid rgba(255,255,255,0.90);background:rgba(255,255,255,0.82);color:var(--oreo-main);border-radius:999px;padding:0 8.5px;font-size:10.5px;font-weight:700;line-height:1;cursor:pointer;box-shadow:0 2px 6px rgba(96,118,145,0.07);transition:all .15s ease}.lmh-icon-btn .lmh-svg{width:11.5px;height:11.5px;flex:0 0 11.5px}.lmh-icon-btn:hover{background:#ffffff;color:#5B82B2}.lmh-icon-btn.sq{width:23px;padding:0;border-radius:50%}.lmh-close{width:23px;height:23px;padding:0;flex:0 0 23px;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;border:1px solid rgba(255,255,255,0.90);background:rgba(255,255,255,0.84);color:#D24D61;cursor:pointer;box-shadow:0 2px 6px rgba(96,118,145,0.07)}.lmh-close:hover{background:#FDECEF;color:#B83549}.lmh-status-wrap{padding:6px 14px;max-height:130px;opacity:1;filter:blur(0);overflow:hidden;background:rgba(255,255,255,0.34);border-bottom:1px solid rgba(255,255,255,0.55);flex-shrink:0;transition:opacity 0.68s cubic-bezier(0.4,0,0.2,1),max-height 0.56s cubic-bezier(0.4,0,0.2,1),padding 0.5s ease,filter 0.6s ease,border-color 0.48s ease}.lmh-status-wrap.is-hidden{opacity:0;max-height:0;padding-top:0;padding-bottom:0;border-bottom-color:transparent;filter:blur(2.5px);pointer-events:none}.lmh-status-line{display:flex;align-items:center;gap:6px;font-size:10.5px;font-weight:650;line-height:1.42;color:var(--oreo-sub)}.lmh-status-line.ok{color:#3B679B}.lmh-status-line.warn{color:#A6732C}.lmh-status-line.err{color:#B85265}.lmh-status-text{flex:1 1 auto;min-width:0;word-break:break-word}.lmh-status-astro{position:relative;width:20px;height:20px;flex:0 0 20px;display:inline-flex;align-items:center;justify-content:center;color:#5E8EC7;filter:drop-shadow(0 0 2.5px rgba(132,174,226,0.34))}.lmh-status-astro[hidden]{display:none !important}.lmh-status-astro svg{width:20px;height:20px;display:block;overflow:visible}.lmh-status-astro-outer{transform-origin:14px 14px;animation:lmh-sc-spin-cw 14s linear infinite}.lmh-status-wrap.is-paused .lmh-status-astro-outer{animation-play-state:paused}.lmh-status-astro-num{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:8px;font-weight:800;line-height:1;font-variant-numeric:tabular-nums;color:currentColor}.lmh-status-line.warn .lmh-status-astro{color:#C98836}.lmh-status-line.err .lmh-status-astro{color:#C95B6E}.lmh-progress-track{position:relative;margin:7px 6px 4px 2px;height:3px;border-radius:999px;background:rgba(154,182,214,0.26);overflow:visible}.lmh-progress-track[hidden]{display:none !important}.lmh-progress-fill{position:relative;height:100%;width:0%;border-radius:999px;background:linear-gradient(90deg,rgba(168,200,236,0.72) 0%,#8CB5E2 58%,#6B9BD2 100%);box-shadow:0 0 5px rgba(132,176,230,0.36);transition:width .22s ease}.lmh-progress-star{position:absolute;right:-6px;top:50%;width:13px;height:13px;transform:translateY(-50%) scale(0.85);display:inline-flex;align-items:center;justify-content:center;color:#6796CE;opacity:0;pointer-events:none;filter:drop-shadow(0 0 2.5px rgba(255,255,255,0.96)) drop-shadow(0 0 4.5px rgba(126,174,236,0.55));transition:opacity .22s ease,transform .22s ease}.lmh-progress-star .lmh-svg{width:13px;height:13px;flex:0 0 13px}.lmh-progress-track.has-pct .lmh-progress-star{opacity:1;transform:translateY(-50%) scale(1)}.lmh-progress-track.is-running .lmh-progress-star .lmh-svg{animation:lmh-sc-spin-cw 3.8s linear infinite}.lmh-progress-track.is-done .lmh-progress-star{animation:lmh-prog-star-bloom 0.9s ease-out 1}.lmh-bg-hint{display:block;margin-top:5px;max-height:44px;opacity:1;filter:blur(0);transform:translateY(0);overflow:hidden;font-size:9.5px;font-weight:600;color:#6B85A3;line-height:1.38;transition:opacity 0.64s ease,max-height 0.52s ease,margin-top 0.48s ease,filter 0.54s ease,transform 0.54s ease}.lmh-bg-hint.is-hidden{opacity:0;max-height:0;margin-top:0;filter:blur(2.5px);transform:translateY(-3px);pointer-events:none}.lmh-au-batch-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px}.lmh-au-batch-btn{height:30px;border-radius:999px;border:1px solid rgba(196,214,236,0.88);background:rgba(255,255,255,0.92);color:#4A71A3;font-size:11px;font-weight:750;display:inline-flex;align-items:center;justify-content:center;gap:5px;cursor:pointer;white-space:nowrap;transition:all .15s}.lmh-au-batch-btn.primary{background:var(--salt-grad);border-color:transparent;color:#ffffff;box-shadow:var(--shadow-pill)}.lmh-au-batch-btn:disabled{opacity:0.52;cursor:not-allowed}.lmh-pin-pill{display:inline-flex;align-items:center;padding:1px 6px;border-radius:999px;background:#FFF2DC;color:#C27B1A;font-size:9.5px;font-weight:800;white-space:nowrap}.lmh-jump-link.is-pinned{background:#FFF2DC;color:#B97214;border-color:rgba(235,194,126,0.85)}.lmh-jump-link.is-pinned:hover{background:#F5DEB5;color:#9A5C0C;border-color:transparent}.lmh-controls{padding:8px 11px;display:flex;flex-direction:column;gap:6px;background:rgba(255,255,255,0.24);border-bottom:1px solid rgba(255,255,255,0.52);flex-shrink:0}.lmh-controls:empty{display:none}.lmh-list{flex:1 1 0;min-height:0;overflow-y:auto;overflow-x:hidden;padding:9px 11px 18px;display:flex;flex-direction:column;gap:8px;overflow-anchor:none;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}.lmh-list>*{flex-shrink:0}.lmh-list.is-home{padding:0}.lmh-list::-webkit-scrollbar{width:5px}.lmh-list::-webkit-scrollbar-thumb{background:rgba(132,169,214,0.42);border-radius:99px}.lmh-btn-row,.lmh-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.lmh-row.between{justify-content:space-between}.lmh-btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;height:31px;padding:0 12px;border-radius:999px;border:1px solid rgba(203,216,232,0.72);background:rgba(255,255,255,0.90);color:var(--oreo-title);font-size:11.5px;font-weight:750;line-height:1;cursor:pointer;white-space:nowrap;box-shadow:0 2px 6px rgba(96,118,145,0.08);transition:all .16s ease}.lmh-btn.flex1{flex:1 1 auto}.lmh-btn:hover:not(:disabled){background:#ffffff;color:#557CAB;border-color:rgba(164,192,224,0.9)}.lmh-btn:disabled{opacity:0.55;cursor:not-allowed}.lmh-btn.primary{background:var(--salt-grad);border-color:transparent;color:#ffffff;box-shadow:var(--shadow-pill)}.lmh-btn.primary:hover:not(:disabled){filter:brightness(1.04);color:#ffffff}.lmh-btn.sky{background:var(--salt-soft-grad);border-color:transparent;color:#ffffff;box-shadow:0 3px 10px rgba(138,174,218,0.28)}.lmh-btn.sky:hover:not(:disabled){filter:brightness(1.04);color:#ffffff}.lmh-btn.danger{background:var(--rose-grad);border-color:transparent;color:#ffffff}.lmh-btn.sm{height:27px;padding:0 10px;font-size:10.5px}.lmh-input,.lmh-select{flex:1 1 auto;min-width:0;width:100%;height:30px;padding:0 12px;border-radius:999px;border:1px solid rgba(196,214,236,0.85);background:rgba(255,255,255,0.92);color:var(--oreo-title);font-size:11.5px;outline:none}.lmh-input:focus,.lmh-select:focus{border-color:var(--salt-blue);background-color:#ffffff;box-shadow:0 0 0 2px rgba(132,169,214,0.16)}.lmh-mini-switch{position:relative;width:34px;height:19px;border-radius:999px;flex:0 0 34px;background:rgba(196,208,222,0.74);border:1px solid rgba(255,255,255,0.90);cursor:pointer;transition:background .2s ease;padding:0}.lmh-mini-switch::after{content:'';position:absolute;top:2px;left:2px;width:13px;height:13px;border-radius:50%;background:#ffffff;box-shadow:0 1px 3px rgba(62,52,49,0.22);transition:transform .22s cubic-bezier(0.34,1.4,0.64,1)}.lmh-mini-switch.is-on{background:var(--salt-grad);border-color:transparent}.lmh-mini-switch.is-on::after{transform:translateX(15px)}.lmh-pill{display:inline-flex;align-items:center;gap:3px;padding:1px 6.5px;border-radius:999px;font-size:9.5px;font-weight:700;line-height:1.4;white-space:nowrap}.lmh-pill.public{background:#EAF5EE;color:#488261}.lmh-pill.hidden{background:#EFEFF9;color:#6B72A8}.lmh-pill.ice{background:#EDF3FA;color:#557CAB}.lmh-pill.unknown{background:#F2F3F5;color:#7C7876}.lmh-pill.warn{background:#FDF3E1;color:#A6732C}.lmh-jump-link{display:inline-flex;align-items:center;justify-content:center;gap:3px;padding:3px 9px;border-radius:999px;line-height:1.25;background:#EDF3FA;border:1px solid rgba(196,214,236,0.75);color:#557CAB;font-size:10px;font-weight:700;text-decoration:none;cursor:pointer;white-space:nowrap;transition:all .14s}.lmh-jump-link .lmh-svg{width:11px;height:11px;flex:0 0 11px}.lmh-jump-link:hover:not(:disabled){background:var(--salt-blue);color:#ffffff;border-color:transparent}.lmh-jump-link:disabled{opacity:0.5;cursor:not-allowed}.lmh-jump-link.is-solid{background:var(--salt-grad);border-color:transparent;color:#ffffff;box-shadow:0 2px 8px rgba(126,165,213,0.3)}.lmh-jump-link.secondary{background:#FAF8F6;color:var(--oreo-sub);border-color:rgba(220,216,212,0.85)}.lmh-jump-link.secondary:hover:not(:disabled){background:#EDF3FA;color:#557CAB;border-color:rgba(182,204,230,0.8)}.lmh-jump-link.danger-soft{background:#FDF2F4;color:#B85265;border-color:rgba(235,190,198,0.85)}.lmh-jump-link.danger-soft:hover:not(:disabled){background:#D47888;color:#ffffff;border-color:transparent}.lmh-card{background:var(--bg-card);border:1px solid rgba(255,255,255,0.95);border-radius:16px;padding:10px 11px;box-shadow:var(--shadow-card);display:flex;flex-direction:column;gap:6px}.lmh-card:hover{background:var(--bg-card-hover);border-color:rgba(176,202,232,0.78)}.lmh-card-head{display:flex;align-items:flex-start;gap:9px;min-width:0}.lmh-card-body{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.lmh-card-title{font-size:12.5px;font-weight:800;color:var(--oreo-title);line-height:1.3;word-break:break-word}.lmh-card-meta{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:10px;color:var(--oreo-muted)}.lmh-card-footer{margin-top:2px;padding-top:6px;border-top:1px dashed rgba(208,220,234,0.72);display:flex;align-items:center;gap:5px;flex-wrap:wrap}.lmh-line1{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lmh-home-wrap{flex:1 0 auto;min-height:100%;padding:10px 11px 14px;display:flex;flex-direction:column;gap:8px}.lmh-home-main{display:flex;flex-direction:column;gap:8px}.lmh-home-top-row{display:grid;grid-template-columns:minmax(0,1.85fr) minmax(106px,1fr);gap:7px;align-items:stretch}.lmh-home-summary{padding:7px 9px 9px;border-radius:16px;background:rgba(255,255,255,0.86);border:1px solid rgba(255,255,255,0.95);box-shadow:var(--shadow-card);display:flex;flex-direction:column;justify-content:center;gap:5px}.lmh-sum-badge{display:inline-flex;width:fit-content;align-items:center;padding:1.5px 7px;border-radius:999px;background:#EAF2FA;border:1px solid rgba(190,212,236,0.78);color:#547CAB;font-size:9px;font-weight:800}.lmh-sum-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px;text-align:center}.lmh-sum-num{font-size:15px;font-weight:800;color:var(--oreo-title);line-height:1.15}.lmh-sum-lbl{font-size:9px;color:var(--oreo-muted);margin-top:2px;white-space:nowrap}.lmh-home-acc-card{border-radius:16px;padding:8px 10px;background:linear-gradient(145deg,rgba(232,241,251,0.95),rgba(255,255,255,0.92));border:1px solid rgba(176,202,232,0.85);box-shadow:var(--shadow-card);display:flex;flex-direction:column;justify-content:center;gap:3px;text-align:left;cursor:pointer;transition:all .18s ease;min-width:0}.lmh-home-acc-card:hover{background:linear-gradient(145deg,rgba(222,235,250,0.98),#ffffff);transform:translateY(-1px)}.lmh-home-acc-top{display:flex;align-items:center;justify-content:space-between;gap:5px;font-size:12.5px;font-weight:800;color:#4A71A3}.lmh-home-acc-sub{font-size:10px;color:var(--oreo-sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lmh-roles-hero-card{width:100%;text-align:left;display:flex;flex-direction:column;justify-content:center;gap:5px;padding:10px 12px;border-radius:16px;background:var(--bg-card);border:1px solid rgba(255,255,255,0.95);box-shadow:var(--shadow-card);cursor:pointer;transition:all .18s ease;min-width:0}.lmh-roles-hero-card:hover{background:var(--bg-card-hover);transform:translateY(-1px)}.lmh-roles-hero-top{display:flex;align-items:center;gap:7px;min-width:0;width:100%}.lmh-roles-hero-ico{width:28px;height:28px;border-radius:10px;flex:0 0 28px;background:linear-gradient(145deg,#E8F0F9,#F5F8FC);border:1px solid rgba(214,227,242,0.75);color:#6B93C4;display:flex;align-items:center;justify-content:center}.lmh-roles-hero-title{flex:1;min-width:0;font-size:13px;font-weight:800;color:var(--oreo-title);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lmh-roles-hero-desc{font-size:10px;color:var(--oreo-muted);line-height:1.38}.lmh-menu-right{display:flex;align-items:center;gap:5px;flex:0 0 auto}.lmh-menu-badge{font-size:10px;font-weight:700;color:#5F84B2;background:#EDF3FA;border-radius:999px;padding:2px 8px}.lmh-home-mem-row{display:grid;grid-template-columns:minmax(0,1fr) 94px;gap:7px;align-items:stretch}.lmh-home-sync-tile{border-radius:16px;padding:8px 6px;background:linear-gradient(155deg,rgba(149,183,223,0.96),rgba(126,165,213,0.96));border:1px solid rgba(255,255,255,0.55);box-shadow:0 6px 18px rgba(105,130,160,0.24);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;text-align:center;cursor:pointer;transition:all .18s ease;min-width:0}.lmh-home-sync-tile:not(.is-tool-on){background:linear-gradient(155deg,rgba(168,194,226,0.88),rgba(146,178,216,0.88))}.lmh-home-sync-tile:hover{transform:translateY(-1px);filter:brightness(1.03)}.lmh-home-sync-ico{width:26px;height:26px;flex:0 0 26px;border-radius:50%;background:rgba(255,255,255,0.94);color:#557CAB;display:flex;align-items:center;justify-content:center}.lmh-home-sync-lbl{font-size:11px;font-weight:800;color:#ffffff;line-height:1.2;white-space:nowrap}.lmh-mem-sphere-sw{position:relative;width:38px;height:21px;padding:0;border-radius:999px;border:1.2px solid rgba(255,255,255,0.82);background:rgba(255,255,255,0.24);cursor:pointer}.lmh-mem-sphere-sw.is-on{background:rgba(255,255,255,0.42)}.lmh-mem-sphere-knob{position:absolute;top:2px;left:2px;width:15px;height:15px;border-radius:50%;background:#ffffff;box-shadow:0 1px 3px rgba(62,52,49,0.22);transition:transform .18s ease;pointer-events:none}.lmh-mem-sphere-sw.is-on .lmh-mem-sphere-knob{transform:translateX(17px)}.lmh-home-footer{margin-top:auto;padding-top:4px;display:flex;flex-direction:column;gap:6px;flex-shrink:0}.lmh-lume-divider{display:flex;align-items:center;justify-content:center;gap:6px;padding:1px 6px;pointer-events:none}.lmh-lume-divider::before{content:'';flex:1;height:1px;background:linear-gradient(90deg,transparent,rgba(132,169,214,0.46))}.lmh-lume-divider::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,rgba(132,169,214,0.46),transparent)}.lmh-lume-dot{width:3px;height:3px;border-radius:50%;background:rgba(132,169,214,0.65)}.lmh-lume-moon{width:11px;height:11px;color:#7EA5D5;display:inline-flex;align-items:center;justify-content:center}.lmh-home-update-float-row{display:flex;justify-content:space-between;align-items:center;gap:6px}.lmh-home-update-pill{display:inline-flex;align-items:center;gap:4px;padding:4px 11px;border-radius:999px;background:rgba(255,255,255,0.90);border:1px solid rgba(190,210,234,0.85);box-shadow:0 3px 10px rgba(96,120,148,0.12);color:#4A71A3;font-size:10.5px;font-weight:700;cursor:pointer}.lmh-home-update-pill:hover{background:#ffffff}.lmh-author-credit{text-align:center;font-size:9px;line-height:1.5;color:var(--oreo-muted);padding:6px 10px;border-radius:11px;background:rgba(255,255,255,0.66);border:1px solid rgba(255,255,255,0.88)}.lmh-author-credit b{color:var(--oreo-title)}.lmh-acc-watch-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 12px;border-radius:999px;background:rgba(255,255,255,0.88);border:1px solid rgba(255,255,255,0.96);box-shadow:var(--shadow-card);font-size:11.5px;font-weight:750;color:#4A71A3}.lmh-acc-card{padding:11px 12px;border-radius:16px;background:var(--bg-card);border:1px solid rgba(255,255,255,0.96);box-shadow:var(--shadow-card);display:flex;flex-direction:column;gap:7px}.lmh-acc-card.is-current{background:linear-gradient(160deg,rgba(235,243,252,0.96),rgba(255,255,255,0.95));border-color:#96B7DF;box-shadow:0 4px 16px rgba(126,165,213,0.16)}.lmh-acc-head-row{display:flex;align-items:flex-start;gap:9px;min-width:0}.lmh-acc-avatar{width:38px;height:38px;border-radius:11px;flex:0 0 38px;object-fit:cover;background:#EDF3FA;border:1px solid rgba(196,214,236,0.78)}.lmh-acc-avatar-ph{width:38px;height:38px;border-radius:11px;flex:0 0 38px;background:linear-gradient(145deg,#E6EFF8,#F6F8FB);border:1px solid rgba(196,214,236,0.72);color:#6E94C4;font-weight:800;font-size:14px;display:flex;align-items:center;justify-content:center}.lmh-acc-gem-box{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:13px;background:rgba(244,247,252,0.92);border:1px solid rgba(214,226,240,0.78);color:var(--oreo-sub)}.lmh-acc-bal-col{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}.lmh-acc-bal-main{font-size:14px;font-weight:850;color:#3E3431;line-height:1.25;letter-spacing:0.1px}.lmh-acc-bal-sub{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:11px;color:#7A8594;line-height:1.35}.lmh-acc-vip-col{display:flex;flex-direction:column;align-items:flex-end;justify-content:center;gap:4px;flex:0 0 auto;min-width:86px}.lmh-vip-pill{display:inline-flex;align-items:center;padding:2px 8.5px;border-radius:999px;font-size:10px;font-weight:750;white-space:nowrap;line-height:1.35}.lmh-vip-pill.bas{background:#E9F2FB;color:#4A74A8}.lmh-vip-pill.mid{background:#EFEFF9;color:#6B72A8}.lmh-vip-pill.adv{background:#FDECEF;color:#B84962}.lmh-vip-pill.none{background:#F0F1F4;color:#8F8B89;font-weight:600}.lmh-coin-copper{color:#4A7EC4;font-weight:800}.lmh-coin-silver{color:#7C6CD9;font-weight:800}.lmh-coin-gold{color:#C94D68;font-weight:800}.lm-guide-float{position:absolute;left:10px;right:10px;top:48px;z-index:28;max-height:calc(100% - 62px);overflow-y:auto;padding:13px 14px 11px;border-radius:19px;background:linear-gradient(168deg,rgba(246,250,255,0.96),rgba(253,252,250,0.97));backdrop-filter:blur(22px) saturate(160%);-webkit-backdrop-filter:blur(22px) saturate(160%);border:1.5px solid rgba(186,210,238,0.92);box-shadow:0 18px 42px rgba(72,94,122,0.24);display:flex;flex-direction:column;gap:9px}.lm-guide-float>*{flex-shrink:0}.lm-gf-head{display:flex;align-items:center;justify-content:space-between;gap:8px}.lm-gf-title{display:inline-flex;align-items:center;gap:6px;font-size:13.5px;font-weight:850;color:#4A71A3}.lm-gf-title .lmh-svg{width:14px;height:14px;flex:0 0 14px;color:#5482B8}.lm-gf-close{width:26px;height:26px;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,0.92);background:rgba(255,255,255,0.92);color:#D24D61;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(96,118,145,0.12)}.lm-gf-close:hover{background:#FDECEF;color:#B83549}.lm-gf-status{padding:8px 12px;border-radius:12px;font-size:11.5px;font-weight:800;background:#EAF2FB;border:1px solid rgba(190,212,238,0.88);color:#3D6594;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;line-height:1.4}.lm-gf-desc{font-size:11px;color:#6B7888;line-height:1.5;padding:0 2px}.lm-gf-desc b.hi{color:#C24A60;font-weight:800}.lm-gf-loading{background:rgba(255,255,255,0.78);border:1px solid rgba(206,220,238,0.85);border-radius:14px;padding:24px 12px;text-align:center;font-size:12px;font-weight:600;color:#7A8696;line-height:1.5}.lm-gf-subcard{background:rgba(255,255,255,0.86);border:1px solid rgba(208,222,238,0.88);border-radius:14px;padding:10px 12px;display:flex;flex-direction:column;gap:0}.lm-gf-subhead{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;font-weight:850;color:#3E3431;padding-bottom:7px;border-bottom:1px dashed rgba(204,218,236,0.85)}.lm-gf-rows{display:flex;flex-direction:column;gap:6px;padding-top:8px;font-size:11.5px;color:#546273}.lm-gf-row{display:flex;align-items:center;justify-content:space-between;gap:8px}.lm-gf-mname{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#3E3431;font-weight:600}.lm-gf-mcnt{color:#96A1B0;font-size:10.5px;font-weight:650;margin-left:4px}.lm-gf-cols{display:inline-flex;align-items:center;gap:10px;flex:0 0 auto;font-size:11.5px;font-variant-numeric:tabular-nums}.lm-gf-col-zero{color:#B4BDC9;font-weight:700}.lm-gf-foot{display:flex;align-items:center;justify-content:flex-end;gap:7px;padding-top:2px;user-select:none}.lm-wb-batch-bar{display:flex;align-items:center;justify-content:space-between;gap:5px;flex-wrap:wrap;padding:6px 8px;border-radius:11px;background:#EEF5FD;border:1px solid rgba(186,208,234,0.85)}.lm-wb-chk-lbl{display:inline-flex;align-items:center;gap:5px;font-size:10.5px;font-weight:750;color:#456A96;cursor:pointer;user-select:none}.lm-wb-chk-lbl input,.lmh-entry-chk{width:14px;height:14px;margin:0;accent-color:#6E94C4;cursor:pointer;flex:0 0 14px}.lmh-entry-row.is-selected{border-color:#84A9D6;background:#F2F7FE}.lm-gf-paused-tip{font-size:10px;font-weight:700;color:#6B89AE}.lm-gf-astrolabe{position:relative;width:32px;height:32px;flex:0 0 32px;display:inline-flex;align-items:center;justify-content:center;color:#5483BA}.lm-gf-astrolabe svg{width:32px;height:32px;display:block;overflow:visible}.lm-gf-astro-outer{transform-origin:18px 18px;animation:lmh-astro-spin-cw 18s linear infinite}.lm-guide-float.is-paused .lm-gf-astro-outer{animation-play-state:paused}.lm-gf-astro-num{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:9.5px;font-weight:800;color:#4A71A3;font-variant-numeric:tabular-nums}.lmh-cat-grid-4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}.lmh-cat-grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.lmh-cat-grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.lmh-tag-row{display:flex;flex-wrap:wrap;gap:4px;margin-top:2px}.lmh-tag-chip{display:inline-flex;align-items:center;padding:1.5px 6.5px;border-radius:7px;background:#EEF4FC;border:1px solid rgba(196,214,236,0.72);color:#5479A8;font-size:9.5px;font-weight:700;line-height:1.35}.lmh-uid-pill{display:inline-flex;align-items:center;padding:1px 6.5px;border-radius:999px;background:#F2F6FC;border:1px solid rgba(190,210,234,0.85);color:#557CAB;font-size:9.5px;font-weight:750;cursor:pointer}.lmh-uid-pill:hover{background:#84A9D6;color:#ffffff;border-color:transparent}@keyframes lmh-star-pop{0%{transform:scale(0.62) rotate(-18deg)}42%{transform:scale(1.38) rotate(12deg)}72%{transform:scale(0.92) rotate(-5deg)}100%{transform:scale(1) rotate(0deg)}}@keyframes lmh-star-spark-fly{0%{opacity:0;transform:translate(0,0) scale(0.3) rotate(0deg)}28%{opacity:1;transform:translate(var(--sx,0px),var(--sy,-10px)) scale(1.05) rotate(35deg)}100%{opacity:0;transform:translate(calc(var(--sx,0px) * 1.45),calc(var(--sy,-10px) * 1.45)) scale(0.35) rotate(85deg)}}.lmh-star-btn{position:relative;width:22px;height:22px;padding:0;border:none;border-radius:0;background:transparent;box-shadow:none;color:#9BB0C6;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex:0 0 22px;overflow:visible;transition:transform .18s cubic-bezier(0.34,1.56,0.64,1),color .16s ease,filter .18s ease}.lmh-star-btn .lmh-svg{width:16px;height:16px;flex:0 0 16px;transition:transform .18s ease}.lmh-star-btn:hover{background:transparent;color:#E5A028;transform:scale(1.16);filter:drop-shadow(0 0 4px rgba(242,176,65,0.45))}.lmh-star-btn:active{transform:scale(0.86)}.lmh-star-btn.is-on{background:transparent;color:#E59A24;filter:drop-shadow(0 1px 4px rgba(242,176,65,0.42))}.lmh-star-btn.is-on:hover{color:#C98212;transform:scale(1.16)}.lmh-star-btn.is-pop .lmh-svg{animation:lmh-star-pop 0.56s cubic-bezier(0.22,1.4,0.36,1) forwards}.lmh-star-sparks{position:absolute;inset:0;pointer-events:none;overflow:visible}.lmh-star-sparks i{position:absolute;top:50%;left:50%;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;font-style:normal;display:inline-flex;align-items:center;justify-content:center;color:#F2B041;opacity:0;filter:drop-shadow(0 0 3px rgba(255,220,130,0.9));animation:lmh-star-spark-fly 0.62s cubic-bezier(0.2,0.72,0.3,1) forwards}.lmh-star-sparks i svg{width:100%;height:100%;fill:currentColor;stroke:none}.lmh-sc-box{margin-top:4px;padding:7px 8px;border-radius:13px;background:rgba(244,248,253,0.85);border:1px dashed rgba(176,202,232,0.88);display:flex;flex-direction:column;gap:6px}.lmh-sc-item{padding:8px 9px;border-radius:11px;background:#ffffff;border:1px solid rgba(214,226,240,0.9);display:flex;flex-direction:column;gap:4px}.lmh-mk-char-wrap{border-radius:16px;background:var(--bg-card);border:1px solid rgba(255,255,255,0.96);box-shadow:var(--shadow-card);padding:9px 10px;display:flex;flex-direction:column;gap:7px}.lmh-mk-char-head{display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:pointer;user-select:none}.lmh-mk-sc-wrap{border-radius:13px;background:rgba(255,255,255,0.94);border:1px solid rgba(196,214,236,0.9);padding:8px 9px;display:flex;flex-direction:column;gap:6px}.lmh-mk-sc-head{display:flex;align-items:center;justify-content:space-between;gap:6px;cursor:pointer;user-select:none}.lmh-mk-wb-bar{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;padding:5px 8px;border-radius:10px;background:#F1F6FC;border:1px solid rgba(196,214,236,0.8);font-size:10.5px;color:#4A6E9B}.lmh-mk-wb-sel{flex:1 1 130px;min-width:110px;height:25px;border-radius:999px;border:1px solid #C5D8EE;background:#ffffff;color:#3E3431;font-size:10.5px;padding:0 8px;outline:none}.lmh-cat-chip{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:6px 4px;border-radius:13px;background:rgba(255,255,255,0.84);border:1px solid rgba(255,255,255,0.95);box-shadow:0 2px 8px rgba(102,124,152,0.06);cursor:pointer}.lmh-cat-chip.active{background:var(--salt-grad);border-color:transparent;box-shadow:var(--shadow-pill)}.lmh-cat-num{font-size:13px;font-weight:850;color:var(--oreo-title);line-height:1.15}.lmh-cat-lbl{font-size:9.5px;font-weight:650;color:var(--oreo-sub);white-space:nowrap}.lmh-cat-chip.active .lmh-cat-num,.lmh-cat-chip.active .lmh-cat-lbl{color:#ffffff}.lmh-toggle-pair{display:grid;grid-template-columns:1fr 1fr;gap:6px}.lmh-toggle-box{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 10px;border-radius:13px;background:rgba(255,255,255,0.88);border:1px solid rgba(255,255,255,0.96);font-size:11px;font-weight:750;color:var(--oreo-title)}.lmh-group-bar{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:10px 12px;border-radius:15px;background:var(--bg-card);border:1px solid rgba(255,255,255,0.96);box-shadow:var(--shadow-card);cursor:pointer;user-select:none}.lmh-group-bar:hover{background:var(--bg-card-hover);border-color:rgba(176,202,232,0.78)}.lmh-help-q{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%;border:1px solid rgba(154,184,220,0.88);background:rgba(238,245,253,0.94);color:#4A73A6;font-size:10px;font-weight:800;cursor:pointer}.lmh-mini-add{padding:3px 9px;border-radius:999px;border:1px solid #D4E2F2;background:#F7FAFD;color:#547CAB;font-size:10.5px;font-weight:750;cursor:pointer;white-space:nowrap}.lmh-mini-add:hover{background:#E8F2FC}.lmh-subbox{margin-top:2px;padding:7px 8px;border-radius:13px;background:rgba(244,248,253,0.76);border:1px dashed rgba(176,202,232,0.85);display:flex;flex-direction:column;gap:6px}.lmh-entry-row{padding:8px 9px;border-radius:12px;background:#ffffff;border:1px solid rgba(214,226,240,0.88);display:flex;flex-direction:column;gap:4px}.lmh-mz-wrap{display:flex;flex-direction:column;gap:10px;padding:2px 1px 16px}.lmh-mz-card{background:rgba(255,255,255,0.92);border:1px solid rgba(255,255,255,0.96);border-radius:18px;padding:11px 12px;box-shadow:0 6px 20px rgba(105,130,160,0.11);display:flex;flex-direction:column;gap:9px;transition:opacity .18s ease,filter .18s ease}.lmh-mz-card.is-locked{opacity:0.56;filter:saturate(0.75)}.lmh-mz-card.is-locked .lmh-mz-lock-body{pointer-events:none;user-select:none}.lmh-mz-head{display:flex;align-items:center;justify-content:space-between;gap:8px}.lmh-mz-title{font-size:13px;font-weight:850;color:var(--oreo-title);letter-spacing:0.1px}.lmh-mz-subhint{font-size:10.5px;color:#8A96A6;font-weight:600}.lmh-mz-lock-pill{display:inline-flex;align-items:center;gap:3px;padding:3px 9px;border-radius:999px;background:#EDF1F6;color:#738296;font-size:10px;font-weight:750;white-space:nowrap}.lmh-mz-lock-pill .lmh-svg{width:10px;height:10px}.lmh-mz-mode-seg{display:inline-flex;align-items:center;padding:2.5px;border-radius:999px;background:#E8F0FA;border:1px solid rgba(190,212,236,0.85);gap:2px}.lmh-mz-mode-btn{border:0;border-radius:999px;padding:4px 12px;font-size:11.5px;font-weight:800;background:transparent;color:#5D7EA6;cursor:pointer;transition:all .15s;white-space:nowrap}.lmh-mz-mode-btn.active{background:#ffffff;color:#3E6799;box-shadow:0 2px 6px rgba(105,130,160,0.18)}.lmh-mz-open-btn{width:100%;height:36px;border:0;border-radius:999px;background:linear-gradient(135deg,#95B7DF,#7EA5D5);color:#ffffff;font-size:12px;font-weight:800;letter-spacing:0.2px;display:inline-flex;align-items:center;justify-content:center;gap:6px;box-shadow:0 5px 14px rgba(126,165,213,0.36);cursor:pointer}.lmh-mz-open-btn:hover{filter:brightness(1.04)}.lmh-mz-note-box{padding:8px 11px;border-radius:12px;background:#F5F8FC;border:1px solid rgba(206,220,238,0.85);font-size:11px;color:#4A5B70;line-height:1.5;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.lmh-mz-subbox{background:#F9FBFD;border:1px solid rgba(212,225,240,0.85);border-radius:13px;padding:8px 10px;display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0}.lmh-mz-grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.lmh-mz-cell-lbl{display:flex;flex-direction:column;gap:1.5px;min-width:0}.lmh-mz-cell-t{font-size:11.5px;font-weight:800;color:#3E3431;line-height:1.25}.lmh-mz-cell-s{font-size:9.5px;color:#8A94A3;line-height:1.25}.lmh-mz-num-wrap{display:inline-flex;align-items:center;gap:4px;flex:0 0 auto}.lmh-mz-num{width:44px;height:26px;border-radius:999px;border:1px solid #C8D9EE;background:#ffffff;color:#3E3431;font-size:11.5px;font-weight:800;text-align:center;outline:none;padding:0 4px}.lmh-mz-disp-seg{display:inline-flex;align-items:center;padding:2px;border-radius:999px;background:#EAF1FA;border:1px solid #D1E0F2;gap:2px;flex:0 0 auto}.lmh-mz-disp-btn{border:0;border-radius:999px;padding:3.5px 10px;font-size:11px;font-weight:800;background:transparent;color:#6B829E;cursor:pointer;white-space:nowrap}.lmh-mz-disp-btn.active{background:#ffffff;color:#3E6799;box-shadow:0 1px 4px rgba(90,115,148,0.18)}.lmh-mz-sel{width:100%;height:34px;border-radius:12px;border:1px solid #C9DAEE;background:#ffffff;color:#3E3431;font-size:11.5px;font-weight:700;padding:0 10px;outline:none}.lmh-mz-sel.sm{width:auto;height:28px;border-radius:999px;font-size:11px;padding:0 9px;max-width:146px}.lmh-mz-lock-box{font-size:10.5px;color:#6B7D94;background:#F5F8FC;border:1px dashed #C7D9EE;border-radius:11px;padding:7px 10px;line-height:1.55;white-space:pre-wrap;word-break:break-word;display:flex;align-items:flex-start;gap:6px}.lmh-mz-lock-box .lmh-svg{width:11px;height:11px;flex:0 0 11px;margin-top:3px;color:#8AA2BE}.lmh-mz-ta{width:100%;min-height:82px;border-radius:11px;border:1px solid #C9DAEE;background:#ffffff;color:#3E3431;font-size:11px;line-height:1.58;padding:8px 10px;outline:none;resize:vertical}.lmh-mz-ta[readonly]{background:#FAFBFD;color:#525B66;cursor:default}.lmh-mz-fold{border:1px solid rgba(206,220,238,0.88);border-radius:12px;background:#F9FBFD;overflow:hidden}.lmh-mz-fold>summary{list-style:none;cursor:pointer;padding:8px 11px;font-size:11.5px;font-weight:800;color:#466894;display:flex;align-items:center;gap:6px;user-select:none}.lmh-mz-fold>summary::-webkit-details-marker{display:none}.lmh-mz-fold>summary::before{content:'▸';font-size:10px;transition:transform .15s;display:inline-block}.lmh-mz-fold[open]>summary::before{transform:rotate(90deg)}.lmh-mz-fold-body{padding:8px 10px 10px;display:flex;flex-direction:column;gap:6px;border-top:1px dashed rgba(203,216,232,0.75)}.lmh-mz-foot-btns{display:flex;align-items:center;gap:8px;padding-top:2px}.lmh-mz-btn{height:32px;padding:0 14px;border-radius:999px;font-size:11.5px;font-weight:800;border:1px solid #C5D8EE;background:#EDF4FC;color:#4A71A3;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:4px;white-space:nowrap}.lmh-mz-btn.primary{flex:1;background:linear-gradient(135deg,#95B7DF,#7EA5D5);color:#ffffff;border-color:transparent;box-shadow:0 4px 12px rgba(126,165,213,0.34)}.lmh-mz-moon-ico{width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;color:#6E94C4;flex:0 0 22px}.lmh-mz-moon-ico .lmh-svg{width:22px;height:22px}.lmh-empty{text-align:center;padding:24px 14px;font-size:11px;color:var(--oreo-muted);background:rgba(255,255,255,0.56);border-radius:16px;border:1px dashed rgba(186,206,228,0.75);line-height:1.65}.lmh-resize{position:absolute;right:2px;bottom:2px;width:24px;height:24px;cursor:nwse-resize;z-index:15;opacity:0.55;touch-action:none;background:linear-gradient(135deg,transparent 58%,rgba(126,165,213,0.78) 58%,transparent 66%,rgba(126,165,213,0.78) 76%,transparent 82%)}@media (max-width:640px){#lmh-fab.is-ball{width:36px;height:36px}#lmh-panel{width:calc(100vw - 14px);height:82dvh;right:7px;top:5vh}.lmh-header{padding:9px 10px 7px}.lmh-title{font-size:12px}}`;function ensurePortal(){let portal=document.getElementById('lmh-pv-portal');if(portal)return portal;portal=document.createElement('div');portal.id='lmh-pv-portal';portal.style.cssText='all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",sans-serif;';const st=document.createElement('style');st.textContent=`
      #lmh-pv-portal * { box-sizing: border-box; font-family: inherit; scrollbar-color: auto !important; scrollbar-width: auto !important; }
      #lmh-pv-portal .lmh-svg { width: 13px; height: 13px; flex: 0 0 13px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; display: inline-block; vertical-align: middle; }
      #lmh-pv-portal .lmh-mask { position: fixed; inset: 0; background: rgba(44, 58, 76, 0.34); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); display: flex; align-items: center; justify-content: center; padding: 14px; pointer-events: auto; }
      #lmh-pv-portal .lmh-dialog { width: min(470px, 94vw); max-height: 88dvh; display: flex; flex-direction: column; gap: 9px; background: linear-gradient(175deg, rgba(232,240,249,0.97), rgba(250,248,245,0.99)); border: 1.5px solid rgba(255,255,255,0.96); border-radius: 20px; padding: 14px 15px; box-shadow: 0 18px 44px rgba(72,92,118,0.24); color: #4C4340; overflow-y: auto; }
      #lmh-pv-portal .lmh-d-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 13.5px; font-weight: 800; color: #3E3431; flex-shrink: 0; }
      #lmh-pv-portal .lmh-d-close { width: 24px; height: 24px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.92); background: rgba(255,255,255,0.86); color: #D24D61; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; padding: 0; }
      #lmh-pv-portal .lmh-d-input, #lmh-pv-portal .lmh-d-select { width: 100%; height: 34px; padding: 0 11px; border-radius: 11px; border: 1px solid #C5D5E8; background: #fff; color: #3E3431; font-size: 12px; outline: none; }
      #lmh-pv-portal .lmh-pw-wrap { position: relative; width: 100%; }
      #lmh-pv-portal .lmh-pw-wrap .lmh-d-input { padding-right: 36px; }
      #lmh-pv-portal .lmh-pw-eye { position: absolute; right: 4px; top: 50%; transform: translateY(-50%); width: 28px; height: 28px; border: 0; border-radius: 8px; background: transparent; color: #7A8A9D; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; padding: 0; }
      #lmh-pv-portal .lmh-pw-eye:hover { background: #EDF3FA; color: #4A71A3; }
      #lmh-pv-portal .lmh-d-textarea { width: 100%; padding: 8px 10px; border-radius: 11px; border: 1px solid #C5D5E8; background: #fff; color: #3E3431; font-size: 12px; line-height: 1.55; outline: none; resize: vertical; }
      #lmh-pv-portal .lmh-d-lbl { font-size: 11px; font-weight: 750; color: #4C4340; display: block; margin-bottom: 3px; }
      #lmh-pv-portal .lmh-d-sub { font-size: 9.5px; font-weight: 600; color: #7C8798; margin-left: 4px; }
      #lmh-pv-portal .lmh-d-btn { padding: 5.5px 12px; border-radius: 999px; border: 1px solid rgba(200,215,232,0.9); background: rgba(255,255,255,0.94); color: #4C4340; font-size: 11px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; }
      #lmh-pv-portal .lmh-d-btn.primary { background: linear-gradient(135deg, #95B7DF, #7EA5D5); border-color: transparent; color: #fff; }
      #lmh-pv-portal .lmh-d-btn:disabled { opacity: 0.5; cursor: not-allowed; }
      #lmh-pv-portal .lmh-uid-act-btn { width: 100%; height: 38px; border-radius: 999px; border: 1px solid rgba(204,218,236,0.92); background: rgba(255,255,255,0.94); color: #3E3431; font-size: 12.5px; font-weight: 750; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px; transition: all .15s; }
      #lmh-pv-portal .lmh-uid-act-btn:hover { background: #ffffff; border-color: #84A9D6; color: #4A71A3; }
      #lmh-pv-portal .lmh-uid-act-btn.primary { background: linear-gradient(135deg, #95B7DF, #7EA5D5); border-color: transparent; color: #ffffff; box-shadow: 0 4px 12px rgba(126,165,213,0.34); }
      #lmh-pv-portal .lmh-uid-act-btn.primary:hover { filter: brightness(1.04); color: #ffffff; }
      #lmh-pv-portal .lmh-storage-card { padding: 10px 12px; border-radius: 14px; background: linear-gradient(145deg, rgba(232,242,253,0.95), rgba(247,250,255,0.96)); border: 1px solid rgba(182,208,238,0.88); display: flex; flex-direction: column; gap: 6px; }
      #lmh-pv-portal .lmh-storage-card.is-warn { background: #FDF0F2; border-color: #EBB5BF; }
      #lmh-pv-portal .lmh-guide-card { padding: 9px 11px; border-radius: 12px; background: rgba(255,255,255,0.94); border: 1px solid rgba(204,220,238,0.85); display: flex; flex-direction: column; gap: 3px; }
      #lmh-pv-portal .lmh-guide-card-title { font-size: 12px; font-weight: 800; color: #4F78AB; }
      #lmh-pv-portal .lmh-guide-card-desc { font-size: 11px; color: #524946; line-height: 1.55; }
      #lmh-pv-portal .lmh-guide-card-warn { font-size: 10.5px; color: #C25567; font-weight: 700; line-height: 1.45; margin-top: 2px; }
      #lmh-pv-portal .lmh-p-toast {
        position: fixed; left: 50%; top: calc(14px + env(safe-area-inset-top, 0px)); z-index: 2147483647;
        max-width: min(92vw, 480px); padding: 8px 16px; border-radius: 999px;
        background: linear-gradient(135deg, rgba(232,241,251,0.96), rgba(252,250,247,0.98));
        border: 1px solid rgba(255,255,255,0.94); box-shadow: 0 8px 26px rgba(58,80,110,0.22);
        color: #344E6E; font-size: 12px; font-weight: 750; pointer-events: none;
        opacity: 0; transform: translateX(-50%) translateY(-10px); transition: opacity .35s ease, transform .35s ease;
      }
      #lmh-pv-portal .lmh-p-toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
      #lmh-pv-portal .lmh-p-toast.warn { background: #FEF4E2; color: #8F5C1C; }
      #lmh-pv-portal .lmh-p-toast.err { background: #FDE8EC; color: #A63F53; }

      @keyframes lmh-rf-rise { 0% { transform: translate3d(0, 10px, 0); } 100% { transform: translate3d(0, var(--rise, -92px), 0); } }
      @keyframes lmh-rf-fade { 0% { opacity: 0; filter: blur(2.4px); } 14% { opacity: 1; filter: blur(0); } 74% { opacity: 0.94; filter: blur(0); } 100% { opacity: 0; filter: blur(3.2px); } }
      @keyframes lmh-rf-sway { 0%, 100% { transform: translate3d(0,0,0) rotate(0deg); } 25% { transform: translate3d(10px,0,0) rotate(2deg); } 75% { transform: translate3d(-10px,0,0) rotate(-2deg); } }
      @keyframes lmh-rf-arc { 0% { transform: translate3d(0,0,0); } 100% { transform: translate3d(var(--arc-x, 18px),0,0) rotate(2.5deg); } }
      @keyframes lmh-rf-breathe { 0% { opacity: 0; transform: scale(0.45) rotate(-10deg); } 100% { opacity: var(--smax, 0.92); transform: translate3d(var(--sdx,0), var(--sdy,-4px), 0) scale(1.12) rotate(12deg); } }
      #lmh-pv-portal .lmh-ruby-fly { position: fixed; z-index: 2147483647; pointer-events: none; white-space: nowrap; animation: lmh-rf-rise var(--dur, 4.5s) cubic-bezier(0.20, 0.56, 0.34, 1) forwards, lmh-rf-fade var(--dur, 4.5s) linear forwards; }
      #lmh-pv-portal .lmh-ruby-fly[data-curve="sway"] .lmh-rf-sway { animation: lmh-rf-sway 3.4s infinite; }
      #lmh-pv-portal .lmh-ruby-fly[data-curve="arc"] .lmh-rf-sway, #lmh-pv-portal .lmh-ruby-fly[data-curve="feather"] .lmh-rf-sway, #lmh-pv-portal .lmh-ruby-fly[data-curve="mist"] .lmh-rf-sway { animation: lmh-rf-arc var(--dur, 4.5s) forwards; }
      #lmh-pv-portal .lmh-rf-core { position: relative; display: inline-flex; align-items: center; justify-content: center; padding: 14px 20px; }
      #lmh-pv-portal .lmh-rf-num { font-size: 13.5px; font-weight: 800; color: #FFFFFF !important; -webkit-text-fill-color: #FFFFFF !important; }
      #lmh-pv-portal .lmh-ruby-fly.is-copper .lmh-rf-num { text-shadow: 0 0 2px rgba(90,152,228,0.96), 0 0 5px rgba(114,174,244,0.90), 0 0 10px rgba(138,192,252,0.78); }
      #lmh-pv-portal .lmh-ruby-fly.is-silver .lmh-rf-num { text-shadow: 0 0 2px rgba(136,118,232,0.96), 0 0 5px rgba(162,146,246,0.92), 0 0 10px rgba(188,174,252,0.80); }
      #lmh-pv-portal .lmh-ruby-fly.is-gold .lmh-rf-num { text-shadow: 0 0 2px rgba(242,108,148,0.96), 0 0 5px rgba(252,130,168,0.90), 0 0 10px rgba(255,156,188,0.78); }
      #lmh-pv-portal .lmh-rf-star { position: absolute; display: inline-flex; pointer-events: none; animation: lmh-rf-breathe var(--sdur, 1.15s) var(--sdel, 0.15s) infinite alternate both; }
      #lmh-pv-portal .lmh-rf-star.gold path { fill: #FFF9DF; stroke: #F5C766; stroke-width: 0.42; }
      #lmh-pv-portal .lmh-rf-star.blue path { fill: #F6FBFF; stroke: #84B8F0; stroke-width: 0.40; }
      #lmh-pv-portal .lmh-rf-star.purple path { fill: #F9F6FF; stroke: #A998F2; stroke-width: 0.40; }
      #lmh-pv-portal .lmh-rf-star.pink path { fill: #FFF6FA; stroke: #F794B2; stroke-width: 0.40; }
      #lmh-pv-portal .lmh-rf-star.soft path { fill: #FFFFFF; stroke: #E6EEF8; stroke-width: 0.36; }
    `;portal.appendChild(st);['keydown','keyup','keypress'].forEach((ev)=>portal.addEventListener(ev,(e)=>e.stopPropagation(),false));document.documentElement.appendChild(portal);return portal;}
let host,shadow,fab,panel,headerTitleEl,controlsEl,listEl,statusWrapEl,statusEl,statusTextEl,statusAstroEl,statusAstroRingEl,statusAstroNumEl,progressTrackEl,progressFillEl,bgHintEl;let portalToastTimer=0,portalToastRemoveTimer=0,progressFinishTimer=0,bgHintTimer=0,statusAstroRaf=0,pendingListAnchor=null;let wasBgRunning=false,hadProgressDuringRun=false,bgHintShownForRun=false,statusAstroPaused=false,statusAstroRemain=0,statusAstroDuration=3000,statusAstroLastTick=0,pendingStatusDurationMs=3000,lastFabBurstTs=0;const ASTRO_RING_CIRC=51.52;function hasActiveBackgroundTask(){return Boolean(state.rolesScanning||state.rolesBatchBusy||state.maskBusy||state.wbBusy);}
function triggerFabStarBurst(){if(!fab)return;const now=Date.now();if(now-lastFabBurstTs<1200)return;lastFabBurstTs=now;const burst=document.createElement('span');burst.className='lmh-fab-burst';burst.innerHTML=`<span class="lmh-fab-pop-star">${ico('miniStar')}</span><span class="lmh-fab-pop-star is-sub1">${ico('miniStar')}</span><span class="lmh-fab-pop-star is-sub2">${ico('miniStar')}</span>`;fab.appendChild(burst);setTimeout(()=>{try{burst.remove();}catch(_){}},1850);}
function triggerCardStarAnim(cid){const k=String(cid||'').trim();if(!k)return;state.starAnimIds.add(k);setTimeout(()=>{state.starAnimIds.delete(k);},720);}
function renderStarSparksHtml(){const sp='<svg viewBox="0 0 16 16"><path d="M8 0.6 L9.6 6.4 L15.4 8 L9.6 9.6 L8 15.4 L6.4 9.6 L0.6 8 L6.4 6.4 Z"/></svg>';return`<span class="lmh-star-sparks" aria-hidden="true"><i style="--sx:-11px;--sy:-10px;">${sp}</i><i style="--sx:11px;--sy:-9px;animation-delay:0.06s;">${sp}</i><i style="--sx:0px;--sy:12px;animation-delay:0.1s;">${sp}</i></span>`;}
function escAttrSel(v){return String(v??'').replace(/["\\]/g,'\\$&');}
function pinListAnchor(attrName,attrVal){if(!listEl)return;const el=listEl.querySelector(`[${attrName}="${escAttrSel(attrVal)}"]`);if(!el)return;const offsetTop=el.getBoundingClientRect().top-listEl.getBoundingClientRect().top;pendingListAnchor={attrName,attrVal:String(attrVal),offsetTop,ts:Date.now()};}
function restoreListAnchor(){if(!pendingListAnchor||!listEl||Date.now()-pendingListAnchor.ts>2500){pendingListAnchor=null;return;}
const{attrName,attrVal,offsetTop}=pendingListAnchor;pendingListAnchor=null;const nextEl=listEl.querySelector(`[${attrName}="${escAttrSel(attrVal)}"]`);if(!nextEl)return;const curOffset=nextEl.getBoundingClientRect().top-listEl.getBoundingClientRect().top;listEl.scrollTop+=(curOffset-offsetTop);}
function bindSearchInputWithIme(inpEl,onFilter){if(!inpEl)return;let composing=false;inpEl.addEventListener('compositionstart',()=>{composing=true;});inpEl.addEventListener('compositionend',()=>{composing=false;onFilter(inpEl.value);});inpEl.addEventListener('input',()=>{if(!composing)onFilter(inpEl.value);});}
function showPortalToast(msg,tone='info',duration=2800){const portal=ensurePortal();clearTimeout(portalToastTimer);clearTimeout(portalToastRemoveTimer);portal.querySelectorAll('.lmh-p-toast').forEach((n)=>n.remove());const t=document.createElement('div');t.className=`lmh-p-toast ${tone === 'warn' ? 'warn' : (tone === 'err' ? 'err' : '')}`;t.textContent=String(msg||'');portal.appendChild(t);requestAnimationFrame(()=>requestAnimationFrame(()=>t.classList.add('show')));portalToastTimer=setTimeout(()=>{t.classList.remove('show');portalToastRemoveTimer=setTimeout(()=>{try{t.remove();}catch(_){}},380);},duration);}
const showToast=(msg,tone='info')=>showPortalToast(msg,tone);function stopBgHintCountdown(){if(bgHintTimer){clearTimeout(bgHintTimer);bgHintTimer=0;}
if(bgHintEl)bgHintEl.classList.add('is-hidden');}
function startBgHintOnce(){if(!bgHintEl||bgHintShownForRun)return;bgHintShownForRun=true;clearTimeout(bgHintTimer);bgHintEl.classList.remove('is-hidden');bgHintTimer=setTimeout(()=>{bgHintTimer=0;bgHintEl?.classList.add('is-hidden');},3000);}
function stopStatusCountdown(){if(statusAstroRaf){cancelAnimationFrame(statusAstroRaf);statusAstroRaf=0;}
statusAstroRemain=0;statusAstroPaused=false;statusWrapEl?.classList.remove('is-paused');if(statusAstroEl)statusAstroEl.hidden=true;}
function cancelProgressFinishTimer(){if(progressFinishTimer){clearTimeout(progressFinishTimer);progressFinishTimer=0;}
}
function hideProgressTrackNow(){if(progressTrackEl){progressTrackEl.hidden=true;progressTrackEl.classList.remove('has-pct','is-running','is-done');}
if(progressFillEl)progressFillEl.style.width='0%';state.progressPct=0;hadProgressDuringRun=false;}
function startStatusCountdown(durationMs=3000){cancelProgressFinishTimer();stopStatusCountdown();if(hasActiveBackgroundTask()||!statusWrapEl||!statusAstroEl)return;hideProgressTrackNow();const dur=Number(durationMs)>0?Number(durationMs):3000;statusAstroDuration=dur;statusAstroRemain=dur;statusAstroLastTick=performance.now();statusAstroEl.hidden=false;statusAstroEl.title=`${Math.round(dur / 1000)} 秒后自动收起（悬停可暂停）`;if(statusAstroRingEl)statusAstroRingEl.setAttribute('stroke-dashoffset','0');if(statusAstroNumEl)statusAstroNumEl.textContent=String(Math.max(1,Math.ceil(dur/1000)));const step=(now)=>{if(hasActiveBackgroundTask()){stopStatusCountdown();return;}
if(!statusAstroPaused){const dt=Math.min(250,Math.max(0,now-statusAstroLastTick));statusAstroRemain=Math.max(0,statusAstroRemain-dt);}
statusAstroLastTick=now;const frac=statusAstroRemain/Math.max(1,statusAstroDuration);if(statusAstroRingEl)statusAstroRingEl.setAttribute('stroke-dashoffset',String((ASTRO_RING_CIRC*(1-frac)).toFixed(2)));if(statusAstroNumEl)statusAstroNumEl.textContent=String(Math.max(1,Math.ceil(statusAstroRemain/1000)));if(statusAstroRemain<=0){stopStatusCountdown();if(statusWrapEl&&!hasActiveBackgroundTask())statusWrapEl.classList.add('is-hidden');return;}
statusAstroRaf=requestAnimationFrame(step);};statusAstroRaf=requestAnimationFrame(step);}
function syncBackgroundUI(){const running=hasActiveBackgroundTask();if(fab){fab.classList.toggle('is-bg-running',running);fab.title=running?`${SCRIPT_NAME}（后台任务运行中，点击展开）`:`${SCRIPT_NAME}（可拖动，靠边自动吸附）`;}
if(running&&!wasBgRunning){cancelProgressFinishTimer();bgHintShownForRun=false;stopStatusCountdown();hideProgressTrackNow();}else if(running){cancelProgressFinishTimer();stopStatusCountdown();if(progressTrackEl){const showTrack=state.progressPct>0;progressTrackEl.hidden=!showTrack;if(showTrack)progressTrackEl.classList.add('is-running');}
}
if(!running){const progressStillVisible=Boolean(progressTrackEl&&!progressTrackEl.hidden);const statusStuckVisible=Boolean(statusWrapEl&&!statusWrapEl.classList.contains('is-hidden')&&!statusAstroRaf&&!progressFinishTimer);if(wasBgRunning){stopBgHintCountdown();bgHintShownForRun=false;triggerFabStarBurst();const dur=pendingStatusDurationMs||3000;pendingStatusDurationMs=3000;if(hadProgressDuringRun&&progressTrackEl&&progressFillEl){progressTrackEl.hidden=false;progressTrackEl.classList.remove('is-running');progressTrackEl.classList.add('has-pct','is-done');progressFillEl.style.width='100%';state.progressPct=100;cancelProgressFinishTimer();progressFinishTimer=setTimeout(()=>{progressFinishTimer=0;if(!hasActiveBackgroundTask())startStatusCountdown(dur);},280);}else{hideProgressTrackNow();if(statusWrapEl&&!statusWrapEl.classList.contains('is-hidden'))startStatusCountdown(dur);}
}else if((progressStillVisible||statusStuckVisible)&&!progressFinishTimer){const dur=pendingStatusDurationMs||3000;pendingStatusDurationMs=3000;stopBgHintCountdown();bgHintShownForRun=false;hideProgressTrackNow();if(statusWrapEl&&!statusWrapEl.classList.contains('is-hidden'))startStatusCountdown(dur);}
}
wasBgRunning=running;}
function setStatus(text,tone='info',durationMs=3000){state.statusText=String(text||'');state.statusTone=tone;const dur=Number(durationMs)>0?Number(durationMs):3000;pendingStatusDurationMs=dur;if(!statusWrapEl||!statusEl||!statusTextEl)return;statusWrapEl.classList.remove('is-hidden');statusEl.className=`lmh-status-line ${tone}`;statusTextEl.textContent=state.statusText;if(hasActiveBackgroundTask()){syncBackgroundUI();stopStatusCountdown();startBgHintOnce();}else if(progressFinishTimer){pendingStatusDurationMs=dur;}else{pendingStatusDurationMs=3000;startStatusCountdown(dur);}
}
function setProgress(_label,pct){const p=Math.max(0,Math.min(100,Number(pct||0)));state.progressPct=p;if(!progressFillEl||!progressTrackEl||!hasActiveBackgroundTask())return;if(p>0){hadProgressDuringRun=true;progressTrackEl.hidden=false;progressTrackEl.classList.add('has-pct','is-running');progressTrackEl.classList.remove('is-done');progressFillEl.style.width=`${p}%`;}else{progressTrackEl.hidden=true;progressTrackEl.classList.remove('has-pct','is-running','is-done');progressFillEl.style.width='0%';}
if(statusWrapEl)statusWrapEl.classList.remove('is-hidden');syncBackgroundUI();}
function navigateTo(viewName){panel?.querySelector('.lm-guide-float')?.remove();state.view=viewName||'home';if(state.view==='masks'&&!state.maskCloudList.length&&authToken)void syncMasksFromCloud(true);if(state.view==='worldbook'&&!state.wbList.length&&authToken)void syncAllWorldbooks(true);renderAll();}
function openBillFloatCard(accOverride=null){if(!panel)return;panel.querySelector('.lm-guide-float')?.remove();const accLabel=accOverride?.label||getCurrentAccountDisplayLabel();const useTok=accOverride?normalizeLmToken(accOverride.token):null;const wInit=accOverride?.wallet||state.currentUser?.wallet;const card=document.createElement('div');card.className='lm-guide-float';card.innerHTML=`
      <div class="lm-gf-head">
        <span class="lm-gf-title">${ico('fileText')}<span>喵币消耗账单 · ${escHtml(accLabel)}</span></span>
        <button type="button" class="lm-gf-close" data-close>${ico('close')}</button>
      </div>
      <div class="lm-gf-status" id="lm-gf-bal"><span>账单计算中...</span></div>
      <div class="lm-gf-desc">自动统计消耗（按 00:00 刷新），<b class="hi">点击卡片文字或鼠标悬停可暂停倒计时</b>。</div>
      <div id="lm-gf-body" style="display:flex;flex-direction:column;gap:8px;">
        <div class="lm-gf-loading">正在读取今日与昨日流水，请稍候...</div>
      </div>
      <div class="lm-gf-foot">
        <span class="lm-gf-paused-tip" id="lm-gf-tip"></span>
        <div class="lm-gf-astrolabe" title="悬停或点击卡片暂停倒计时">
          <svg viewBox="0 0 36 36">
            <g class="lm-gf-astro-outer">
              <circle cx="18" cy="18" r="15.2" fill="none" stroke="currentColor" stroke-width="0.9" stroke-dasharray="2.4 2.4" opacity="0.65"/>
              <path d="M18,1 L19.1,2.7 L18,4.4 L16.9,2.7 Z" fill="#ffffff" stroke="currentColor" stroke-width="0.6"/>
              <path d="M18,31.6 L19.1,33.3 L18,35 L16.9,33.3 Z" fill="#ffffff" stroke="currentColor" stroke-width="0.6"/>
            </g>
            <circle cx="18" cy="18" r="11" fill="rgba(255,255,255,0.85)" stroke="currentColor" stroke-opacity="0.22" stroke-width="1.5"/>
            <circle id="lm-gf-ring" cx="18" cy="18" r="11" fill="none" stroke="#5483BA" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="69.12" stroke-dashoffset="0" transform="rotate(-90 18 18)"/>
          </svg>
          <span class="lm-gf-astro-num" id="lm-gf-sec">10</span>
        </div>
      </div>
    `;panel.appendChild(card);const totalMs=10000,CIRC=69.12;let remain=totalMs,hovered=false,clickedPause=false,lastT=performance.now(),rafId=0;const ringEl=card.querySelector('#lm-gf-ring'),secEl=card.querySelector('#lm-gf-sec'),tipEl=card.querySelector('#lm-gf-tip');const tick=(now)=>{if(!card.isConnected)return;const dt=Math.min(120,Math.max(0,now-lastT));lastT=now;const paused=hovered||clickedPause;card.classList.toggle('is-paused',paused);if(tipEl)tipEl.textContent=paused?'已暂停':'';if(!paused)remain=Math.max(0,remain-dt);if(secEl)secEl.textContent=String(Math.max(1,Math.ceil(remain/1000)));if(ringEl)ringEl.setAttribute('stroke-dashoffset',String((CIRC*(1-remain/totalMs)).toFixed(2)));if(remain<=0){card.remove();return;}
rafId=requestAnimationFrame(tick);};rafId=requestAnimationFrame(tick);card.addEventListener('pointerenter',(e)=>{if(e.pointerType==='mouse')hovered=true;});card.addEventListener('pointerleave',(e)=>{if(e.pointerType==='mouse')hovered=false;});card.addEventListener('click',(e)=>{if(!e.target.closest('button'))clickedPause=!clickedPause;});card.querySelector('[data-close]').onclick=()=>{cancelAnimationFrame(rafId);card.remove();};const fmtCoinsAligned=(c,s,g,activeCols)=>{if(!activeCols.c&&!activeCols.s&&!activeCols.g)return'<span class="lm-gf-col-zero">0</span>';const cols=[];if(activeCols.c)cols.push(c>0?`<span class="lmh-coin-copper">-${c} 铜</span>`:'<span class="lm-gf-col-zero">—</span>');if(activeCols.s)cols.push(s>0?`<span class="lmh-coin-silver">-${s} 银</span>`:'<span class="lm-gf-col-zero">—</span>');if(activeCols.g)cols.push(g>0?`<span class="lmh-coin-gold">-${g} 金</span>`:'<span class="lm-gf-col-zero">—</span>');return`<span class="lm-gf-cols">${cols.join('')}</span>`;};const renderSec=(b,title)=>{const activeCols={c:b.copper>0,s:b.silver>0,g:b.gold>0};return`
        <div class="lm-gf-subcard">
          <div class="lm-gf-subhead">
            <span>${escHtml(title)}（${escHtml(b.date)} · ${b.count} 笔）</span>
            ${fmtCoinsAligned(b.copper, b.silver, b.gold, activeCols)}
          </div>
          <div class="lm-gf-rows">
            ${b.models.length ? b.models.map((m) => `
              <div class="lm-gf-row">
                <span class="lm-gf-mname">${escHtml(m.name)}<span class="lm-gf-mcnt">×${m.count}</span></span>
                ${fmtCoinsAligned(m.copper, m.silver, m.gold, activeCols)}
              </div>
            `).join('') : '<div style="color:#9BA4B0;">暂无消耗记录</div>'}
          </div>
        </div>
      `;};void Promise.all([apiGetWalletInfo(useTok).then(parseWalletFromApi).catch(()=>wInit),fetchLmBillSummary(8,useTok)]).then(([freshW,summary])=>{if(!card.isConnected)return;const bar=card.querySelector('#lm-gf-bal');if(bar){bar.innerHTML=freshW
?`<span>当前剩余：<span class="lmh-coin-copper">铜 ${freshW.copper}/${freshW.copperLimit}</span> · <span class="lmh-coin-silver">银 ${formatCompactNum(freshW.silver)}</span> · <span class="lmh-coin-gold">金 ${formatCompactNum(freshW.gold)}</span></span><span style="font-size:10px;color:#788EA8;font-weight:650;">${escHtml(summary.updatedTime)}</span>`
:`<span>账单已更新</span><span style="font-size:10px;color:#788EA8;">${escHtml(summary.updatedTime)}</span>`;}
const body=card.querySelector('#lm-gf-body');if(body)body.innerHTML=renderSec(summary.today,'今日消耗')+renderSec(summary.yesterday,'昨日消耗总计');remain=totalMs;}).catch((err)=>{if(!card.isConnected)return;const bar=card.querySelector('#lm-gf-bal');if(bar)bar.innerHTML='<span style="color:#B85265;">账单读取失败</span>';const body=card.querySelector('#lm-gf-body');if(body)body.innerHTML=`<div class="lm-gf-loading" style="color:#B85265;">读取失败：${escHtml(err?.message || err)}</div>`;});}
function openAccountEditorModal(existing=null){const portal=ensurePortal();portal.querySelector('.lmh-mask.acc-ed')?.remove();const mask=document.createElement('div');mask.className='lmh-mask acc-ed';mask.innerHTML=`
      <div class="lmh-dialog" style="width:min(410px,94vw);">
        <div class="lmh-d-head"><span>${existing ? '编辑账号备注' : '添加账号'}</span><button type="button" class="lmh-d-close" data-x>${ico('close')}</button></div>
        <div><label class="lmh-d-lbl">账号备注</label><input type="text" class="lmh-d-input" id="aa-lbl" value="${escHtml(existing?.label || '')}" placeholder="例如：主号 / 小号1"></div>
        ${existing ? '' : `
          <div><label class="lmh-d-lbl">登录邮箱</label><input type="email" class="lmh-d-input" id="aa-em" placeholder="输入邮箱账号"></div>
          <div>
            <label class="lmh-d-lbl">登录密码</label>
            <div class="lmh-pw-wrap">
              <input type="password" class="lmh-d-input" id="aa-pw" placeholder="输入密码（仅保存在本地用于一键切号）">
              <button type="button" class="lmh-pw-eye" id="aa-pw-eye" title="显示/隐藏密码" aria-label="显示/隐藏密码">${ico('eye')}</button>
            </div>
          </div>
        `}
        <div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-top:4px;">
          ${existing ? '<span></span>' : '<button type="button" class="lmh-d-btn" id="aa-cur">保存当前登录号</button>'}
          <div style="display:inline-flex;gap:6px;">
            <button type="button" class="lmh-d-btn" data-x>取消</button>
            <button type="button" class="lmh-d-btn primary" id="aa-ok">${existing ? '保存' : '验证并保存'}</button>
          </div>
        </div>
      </div>
    `;portal.appendChild(mask);mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.addEventListener('click',(e)=>{if(e.target===mask)mask.remove();});mask.querySelector('#aa-pw-eye')?.addEventListener('click',(ev)=>{const inp=mask.querySelector('#aa-pw'),btn=ev.currentTarget;if(!inp)return;const show=inp.type==='password';inp.type=show?'text':'password';btn.innerHTML=ico(show?'eyeOff':'eye');});mask.querySelector('#aa-cur')?.addEventListener('click',async()=>{const lbl=mask.querySelector('#aa-lbl').value;mask.remove();await saveCurrentAccountToVault(lbl);});mask.querySelector('#aa-ok').onclick=async(ev)=>{const btn=ev.currentTarget;const lbl=String(mask.querySelector('#aa-lbl').value||'').trim();if(existing){if(lbl)existing.label=lbl;await saveAllStateNow();mask.remove();renderAll();return;}
const em=mask.querySelector('#aa-em').value,pw=mask.querySelector('#aa-pw').value;btn.disabled=true;btn.textContent='验证中...';try{const rec=await addAccountByEmailPassword(em,pw,lbl);mask.remove();showPortalToast(`已保存账号「${rec.label}」`,'ok');renderAll();}catch(err){btn.disabled=false;btn.textContent='验证并保存';showPortalToast(`验证失败：${err?.message || err}`,'err');}
};}
function openMaskEditorModal(existing=null,isShared=false,defaultCid='',defaultScId='',defaultScTitle=''){const portal=ensurePortal();portal.querySelector('.lmh-mask.mk-ed')?.remove();const isEdit=Boolean(existing);const knownRoles=getAllKnownRolesForMasks();const initCid=existing?(existing.characterId||''):(isShared?'':defaultCid);const initScId=existing?(existing.scenarioId||''):(isShared?'':defaultScId);const mask=document.createElement('div');mask.className='lmh-mask mk-ed';mask.innerHTML=`
      <div class="lmh-dialog">
        <div class="lmh-d-head"><span>${isShared ? (isEdit ? '编辑共享母本' : '新建共享母本') : (isEdit ? '编辑人设面具' : '新建人设面具')}</span><button type="button" class="lmh-d-close" data-x>${ico('close')}</button></div>
        ${isShared ? '' : `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <div>
              <label class="lmh-d-lbl">归属角色</label>
              <select class="lmh-d-select" id="me-role">
                <option value="">面具暂存处（未分类）</option>
                ${knownRoles.map((r) => `<option value="${escHtml(r.characterId)}" ${r.characterId === initCid ? 'selected' : ''}>${escHtml(r.name)}</option>`).join('')}
                <option value="__custom__">+ 手动输入角色名...</option>
              </select>
            </div>
            <div id="me-sc-box" ${initCid && initCid !== '__custom__' ? '' : 'hidden'}>
              <label class="lmh-d-lbl">归属开场白（时刻）</label>
              <select class="lmh-d-select" id="me-sc">
                <option value="">角色通用（不限开场白）</option>
              </select>
            </div>
          </div>
          <input type="text" class="lmh-d-input" id="me-custom-role" placeholder="输入角色名作为分组名称" hidden>
        `}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div><label class="lmh-d-lbl">称呼 *</label><input type="text" class="lmh-d-input" id="me-app" maxlength="60" value="${escHtml(existing?.appellation || '')}" placeholder="例如：乔壹"></div>
          <div><label class="lmh-d-lbl">性别</label><select class="lmh-d-select" id="me-g"><option value="0" ${(existing?.gender??0)===0?'selected':''}>女</option><option value="1" ${existing?.gender===1?'selected':''}>男</option><option value="2" ${existing?.gender===2?'selected':''}>其他</option></select></div>
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;"><label class="lmh-d-lbl">身份认知（限 2000 字）</label><span id="me-dc" style="font-size:10.5px;color:#557CAB;font-weight:750;">${(existing?.identityDesc || '').length} / 2000</span></div>
          <textarea class="lmh-d-textarea" id="me-desc" rows="7" maxlength="2000">${escHtml(existing?.identityDesc || '')}</textarea>
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;"><label class="lmh-d-lbl">备注（限 30 字）</label><span id="me-rc" style="font-size:10.5px;color:#557CAB;font-weight:750;">${(existing?.remark || '').length} / 30</span></div>
          <input type="text" class="lmh-d-input" id="me-rem" maxlength="30" value="${escHtml(existing?.remark || '')}">
        </div>
        <div style="display:flex;justify-content:flex-end;gap:7px;">
          <button type="button" class="lmh-d-btn" data-x>取消</button>
          <button type="button" class="lmh-d-btn primary" id="me-save">保存</button>
        </div>
      </div>
    `;portal.appendChild(mask);const dEl=mask.querySelector('#me-desc'),rEl=mask.querySelector('#me-rem'),roleSel=mask.querySelector('#me-role'),custInp=mask.querySelector('#me-custom-role'),scBox=mask.querySelector('#me-sc-box'),scSel=mask.querySelector('#me-sc');dEl.oninput=()=>{mask.querySelector('#me-dc').textContent=`${dEl.value.length} / 2000`;};rEl.oninput=()=>{mask.querySelector('#me-rc').textContent=`${rEl.value.length} / 30`;};let loadedScList=[];const refreshScSelect=async(cid,selectId='')=>{if(!scBox||!scSel)return;if(!cid||cid==='__custom__'||cid.startsWith('grp_')){scBox.hidden=true;loadedScList=[];return;}
scBox.hidden=false;scSel.innerHTML='<option value="">正在读取开场白...</option>';const arr=await ensureMaskRoleScenariosLoaded(cid,false);loadedScList=arr;if(!mask.isConnected)return;const opts=['<option value="">角色通用（不限开场白）</option>'];arr.forEach((sc)=>opts.push(`<option value="${escHtml(sc.id)}" ${sc.id === selectId ? 'selected' : ''}>${escHtml(sc.title)}</option>`));if(selectId&&!arr.some((x)=>x.id===selectId)){opts.push(`<option value="${escHtml(selectId)}" selected>${escHtml(existing?.scenarioTitle || defaultScTitle || `开场白 ${selectId}`)}</option>`);}
scSel.innerHTML=opts.join('');};if(!isShared&&initCid)void refreshScSelect(initCid,initScId);roleSel?.addEventListener('change',()=>{if(custInp)custInp.hidden=roleSel.value!=='__custom__';void refreshScSelect(roleSel.value,'');});mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.addEventListener('click',(e)=>{if(e.target===mask)mask.remove();});mask.querySelector('#me-save').onclick=async()=>{const app=String(mask.querySelector('#me-app').value||'').trim();if(!app){showPortalToast('请填写称呼','warn');return;}
const gender=Number(mask.querySelector('#me-g').value||0),desc=String(dEl.value||'').slice(0,2000),rem=String(rEl.value||'').trim().slice(0,30);let cid='',cname='',scId='',scTitle='';if(!isShared&&roleSel){if(roleSel.value==='__custom__'){const customName=String(custInp?.value||'').trim();if(customName){cid=`grp_${customName}`;cname=customName;}
}else if(roleSel.value){cid=roleSel.value;cname=knownRoles.find((r)=>r.characterId===cid)?.name||`角色 ${cid}`;if(scSel&&scSel.value){scId=scSel.value;scTitle=loadedScList.find((x)=>x.id===scId)?.title||(scId===initScId?(existing?.scenarioTitle||defaultScTitle):'')||`开场白 ${scId}`;}
}
}
const arr=isShared?state.maskSharedLibrary:state.maskLibrary;if(isEdit){Object.assign(existing,{appellation:app,gender,identityDesc:desc,remark:rem,updatedAt:Date.now()});if(!isShared){existing.characterId=cid;existing.characterName=cname;existing.scenarioId=scId;existing.scenarioTitle=scTitle;}
}else{arr.unshift(normalizeMaskRecord({id:makeUid(isShared?'shmsk':'msk'),characterId:cid,characterName:cname,scenarioId:scId,scenarioTitle:scTitle,appellation:app,gender,identityDesc:desc,remark:rem}));}
if(cid){state.maskExpandedGroups.add(cid);state.maskExpandedScenarios.add(`${cid}::${scId || '__common__'}`);}
await saveAllStateNow();mask.remove();showToast('已保存面具','ok');renderAll();};}
function openQuickAssignMaskRoleModal(maskItem){const portal=ensurePortal();portal.querySelector('.lmh-mask.mk-asg')?.remove();const knownRoles=getAllKnownRolesForMasks();const mask=document.createElement('div');mask.className='lmh-mask mk-asg';mask.innerHTML=`
      <div class="lmh-dialog" style="width:min(410px,94vw);">
        <div class="lmh-d-head"><span>归类面具：${escHtml(getMaskTitle(maskItem))}</span><button type="button" class="lmh-d-close" data-x>${ico('close')}</button></div>
        <div>
          <label class="lmh-d-lbl">选择目标角色</label>
          <select class="lmh-d-select" id="ma-sel">
            <option value="">移回面具暂存处（未分类）</option>
            ${knownRoles.map((r) => `<option value="${escHtml(r.characterId)}" ${r.characterId === maskItem.characterId ? 'selected' : ''}>${escHtml(r.name)}</option>`).join('')}
            <option value="__custom__">+ 输入自定义角色名新建分组...</option>
          </select>
          <input type="text" class="lmh-d-input" id="ma-cust" placeholder="输入角色名称" style="margin-top:6px;" hidden>
        </div>
        <div id="ma-sc-box" ${maskItem.characterId && !maskItem.characterId.startsWith('grp_') ? '' : 'hidden'}>
          <label class="lmh-d-lbl">选择归属开场白（可选）</label>
          <select class="lmh-d-select" id="ma-sc"><option value="">角色通用（不限开场白）</option></select>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:7px;">
          <button type="button" class="lmh-d-btn" data-x>取消</button>
          <button type="button" class="lmh-d-btn primary" id="ma-ok">确认归类</button>
        </div>
      </div>
    `;portal.appendChild(mask);const sel=mask.querySelector('#ma-sel'),cust=mask.querySelector('#ma-cust'),scBox=mask.querySelector('#ma-sc-box'),scSel=mask.querySelector('#ma-sc');let scList=[];const loadSc=async(cid,pickId='')=>{if(!cid||cid==='__custom__'||cid.startsWith('grp_')){scBox.hidden=true;scList=[];return;}
scBox.hidden=false;scSel.innerHTML='<option value="">正在读取开场白...</option>';scList=await ensureMaskRoleScenariosLoaded(cid,false);if(!mask.isConnected)return;scSel.innerHTML=`<option value="">角色通用（不限开场白）</option>${scList.map((s) => `<option value="${escHtml(s.id)}" ${s.id === pickId ? 'selected' : ''}>${escHtml(s.title)}</option>`).join('')}`;};if(maskItem.characterId)void loadSc(maskItem.characterId,maskItem.scenarioId);sel.onchange=()=>{cust.hidden=sel.value!=='__custom__';void loadSc(sel.value,'');};mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.addEventListener('click',(e)=>{if(e.target===mask)mask.remove();});mask.querySelector('#ma-ok').onclick=async()=>{if(sel.value==='__custom__'){const cn=String(cust.value||'').trim();if(!cn){showPortalToast('请输入角色名','warn');return;}
maskItem.characterId=`grp_${cn}`;maskItem.characterName=cn;maskItem.scenarioId='';maskItem.scenarioTitle='';}else if(sel.value){maskItem.characterId=sel.value;maskItem.characterName=knownRoles.find((r)=>r.characterId===sel.value)?.name||`角色 ${sel.value}`;maskItem.scenarioId=scSel.value||'';maskItem.scenarioTitle=scList.find((x)=>x.id===maskItem.scenarioId)?.title||'';}else{maskItem.characterId='';maskItem.characterName='';maskItem.scenarioId='';maskItem.scenarioTitle='';}
if(maskItem.characterId){state.maskExpandedGroups.add(maskItem.characterId);state.maskExpandedScenarios.add(`${maskItem.characterId}::${maskItem.scenarioId || '__common__'}`);}
await saveAllStateNow();mask.remove();showToast(maskItem.characterName?`已归类到「${maskItem.characterName}${maskItem.scenarioTitle ? ` / ${maskItem.scenarioTitle}` : ''}」`:'已移回面具暂存处','ok');renderMainList();};}
function openWbEntryEditorModal({entry=null,title='新增世界书条目',onSave}){const portal=ensurePortal();portal.querySelector('.lmh-mask.wbe-ed')?.remove();const cur=entry?normalizeWbEntry(entry,0):normalizeWbEntry({name:'',content:'',position:2,depth:4,priority:10},0);const mask=document.createElement('div');mask.className='lmh-mask wbe-ed';mask.innerHTML=`
      <div class="lmh-dialog">
        <div class="lmh-d-head"><span>${escHtml(title)}</span><button type="button" class="lmh-d-close" data-x>${ico('close')}</button></div>
        <div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center;">
          <span style="font-size:10.5px;font-weight:750;color:#4A71A3;">一键预设：</span>
          ${Object.entries(WB_SCENE_PRESETS).map(([k, p]) => `<button type="button" class="lmh-d-btn" style="padding:3px 9px;font-size:10.5px;" data-pr="${k}" title="${escHtml(p.desc)}">${escHtml(p.label)}</button>`).join('')}
        </div>
        <div><label class="lmh-d-lbl">条目名称 *</label><input type="text" class="lmh-d-input" id="we-name" value="${escHtml(cur.name)}" placeholder="例如：文风与禁词 / 人物关系 / 历史回忆"></div>
        <div>
          <div style="display:flex;justify-content:space-between;"><label class="lmh-d-lbl">条目正文 *</label><span id="we-tok" style="font-size:10.5px;color:#557CAB;font-weight:750;">约 ${estimateTokens(cur.content)} tok</span></div>
          <textarea class="lmh-d-textarea" id="we-content" rows="7" placeholder="输入世界书条目正文内容...">${escHtml(cur.content)}</textarea>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div>
            <label class="lmh-d-lbl">触发方式</label>
            <select class="lmh-d-select" id="we-type"><option value="0" ${cur.type===0?'selected':''}>常驻（每轮生效）</option><option value="1" ${cur.type===1?'selected':''}>关键词触发</option></select>
          </div>
          <div>
            <label class="lmh-d-lbl">插入位置</label>
            <select class="lmh-d-select" id="we-pos"><option value="0" ${cur.position===0?'selected':''}>角色定义之前</option><option value="1" ${cur.position===1?'selected':''}>角色定义之后</option><option value="2" ${cur.position===2?'selected':''}>插入深度</option><option value="3" ${cur.position===3?'selected':''}>作者注释</option></select>
          </div>
          <div>
            <label class="lmh-d-lbl">插入深度<span class="lmh-d-sub">距最新消息轮数</span></label>
            <input type="number" class="lmh-d-input" id="we-depth" min="0" max="99" value="${cur.depth}">
          </div>
          <div>
            <label class="lmh-d-lbl">插入顺序<span class="lmh-d-sub">同位置排序权重</span></label>
            <input type="number" class="lmh-d-input" id="we-prio" min="0" max="999" value="${cur.priority}">
          </div>
        </div>
        <div id="we-kw-box" ${cur.type===1?'':'hidden'}>
          <label class="lmh-d-lbl">主关键词<span class="lmh-d-sub">多个用逗号分隔</span></label>
          <input type="text" class="lmh-d-input" id="we-pkeys" value="${escHtml((cur.primaryKeys||[]).join(', '))}" placeholder="例如：学院, 门派, 道具名">
        </div>
        <div style="display:flex;gap:14px;flex-wrap:wrap;font-size:11px;padding-top:2px;">
          <label style="display:inline-flex;align-items:center;gap:4px;"><input type="checkbox" id="we-en" ${cur.enabled?'checked':''}>启用该条目</label>
          <label style="display:inline-flex;align-items:center;gap:4px;"><input type="checkbox" id="we-ex" ${cur.excludeRecursion?'checked':''}>不可递归</label>
          <label style="display:inline-flex;align-items:center;gap:4px;"><input type="checkbox" id="we-pr" ${cur.preventRecursion?'checked':''}>防止进一步递归</label>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:7px;">
          <button type="button" class="lmh-d-btn" data-x>取消</button>
          <button type="button" class="lmh-d-btn primary" id="we-save">确认保存</button>
        </div>
      </div>
    `;portal.appendChild(mask);const tEl=mask.querySelector('#we-type'),kwBox=mask.querySelector('#we-kw-box'),cEl=mask.querySelector('#we-content');let pinHint='';tEl.onchange=()=>{kwBox.hidden=Number(tEl.value)!==1;};cEl.oninput=()=>{mask.querySelector('#we-tok').textContent=`约 ${estimateTokens(cEl.value)} tok`;};mask.querySelectorAll('[data-pr]').forEach((b)=>{b.onclick=()=>{const p=WB_SCENE_PRESETS[b.dataset.pr],a=p.apply(cur);tEl.value=String(a.type);mask.querySelector('#we-pos').value=String(a.position);mask.querySelector('#we-depth').value=String(a.depth);mask.querySelector('#we-prio').value=String(a.priority);mask.querySelector('#we-en').checked=true;mask.querySelector('#we-ex').checked=true;mask.querySelector('#we-pr').checked=true;kwBox.hidden=a.type!==1;pinHint=a._pinTop?'top':(a._pinBottom?'bottom':'');showPortalToast(`已套用「${p.label}」参数`,'ok',1400);};});mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.querySelector('#we-save').onclick=()=>{const name=String(mask.querySelector('#we-name').value||'').trim();const content=String(cEl.value||'').trim();if(!name||!content){showPortalToast('条目名称和正文不能为空','warn');return;}
const next=normalizeWbEntry({...cur,name,content,type:Number(tEl.value),position:Number(mask.querySelector('#we-pos').value),depth:Number(mask.querySelector('#we-depth').value)||0,priority:Number(mask.querySelector('#we-prio').value)||0,primaryKeys:String(mask.querySelector('#we-pkeys').value||'').split(/[，,]/).map((s)=>s.trim()).filter(Boolean),enabled:mask.querySelector('#we-en').checked,excludeRecursion:mask.querySelector('#we-ex').checked,preventRecursion:mask.querySelector('#we-pr').checked,},0);mask.remove();onSave?.(next,pinHint);};}
function openCreateNewWorldbookModal(seedBook=null){const portal=ensurePortal();portal.querySelector('.lmh-mask.wb-new-m')?.remove();const mask=document.createElement('div');mask.className='lmh-mask wb-new-m';const pickedMasterIds=new Set();mask.innerHTML=`
      <div class="lmh-dialog">
        <div class="lmh-d-head"><span>${seedBook ? `从母本新建世界书` : '新建世界书'}</span><button type="button" class="lmh-d-close" data-x>${ico('close')}</button></div>
        <div><label class="lmh-d-lbl">世界书名称 *<span class="lmh-d-sub">限 20 字</span></label><input type="text" class="lmh-d-input" id="wn-name" maxlength="20" value="${escHtml(seedBook ? `${seedBook.name.slice(0, 16)}_新` : '')}" placeholder="输入世界书名称"></div>
        <div><label class="lmh-d-lbl">简介<span class="lmh-d-sub">限 100 字</span></label><input type="text" class="lmh-d-input" id="wn-desc" maxlength="100" value="${escHtml(seedBook?.description || '自用')}"></div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;">
          <div><label class="lmh-d-lbl">扫描深度</label><input type="number" class="lmh-d-input" id="wn-sd" min="1" max="10" value="${seedBook?.scanDepth || 2}"></div>
          <div><label class="lmh-d-lbl">Token 上限</label><input type="number" class="lmh-d-input" id="wn-tb" min="100" step="500" value="${seedBook?.tokenBudget || 10000}"></div>
          <div><label class="lmh-d-lbl">条目上限</label><input type="number" class="lmh-d-input" id="wn-ae" min="1" value="${seedBook?.activeEntries || 20}"></div>
        </div>
        ${(!seedBook && state.wbMasterEntries.length) ? `
          <div>
            <label class="lmh-d-lbl">勾选复用「我的世界书」常用条目（可选）</label>
            <div style="max-height:140px;overflow-y:auto;display:flex;flex-direction:column;gap:4px;padding:6px;background:#F4F8FD;border:1px solid #D4E2F2;border-radius:11px;">
              ${state.wbMasterEntries.map((e) => `<label style="display:flex;align-items:center;gap:6px;font-size:11px;background:#fff;padding:5px 8px;border-radius:8px;cursor:pointer;"><input type="checkbox" data-me="${escHtml(e.localEntryId)}" checked><span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><b>${escHtml(e.name)}</b></span><span style="color:#6E829C;font-size:10px;">${estimateTokens(e.content)} tok</span></label>`).join('')}
            </div>
          </div>
        ` : ''}
        <div style="display:flex;justify-content:flex-end;gap:7px;">
          <button type="button" class="lmh-d-btn" data-x>取消</button>
          <button type="button" class="lmh-d-btn primary" id="wn-go">立即创建</button>
        </div>
      </div>
    `;portal.appendChild(mask);state.wbMasterEntries.forEach((e)=>pickedMasterIds.add(e.localEntryId));mask.querySelectorAll('[data-me]').forEach((c)=>{c.onchange=()=>{if(c.checked)pickedMasterIds.add(c.dataset.me);else pickedMasterIds.delete(c.dataset.me);};});mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.querySelector('#wn-go').onclick=async()=>{const name=String(mask.querySelector('#wn-name').value||'').trim();if(!name){showPortalToast('请填写世界书名称','warn');return;}
let entries=[];if(seedBook&&Array.isArray(seedBook.entries))entries=JSON.parse(JSON.stringify(seedBook.entries));else entries=state.wbMasterEntries.filter((e)=>pickedMasterIds.has(e.localEntryId)).map((e)=>JSON.parse(JSON.stringify(e)));if(!entries.length)entries=[normalizeWbEntry({name:'初始条目',content:'在此填写世界观或对话规则。',type:0,position:2,depth:1,priority:30},0)];const newBook=normalizeWbBook({name,description:String(mask.querySelector('#wn-desc').value||'自用').trim(),scanDepth:Number(mask.querySelector('#wn-sd').value)||2,tokenBudget:Number(mask.querySelector('#wn-tb').value)||10000,activeEntries:Number(mask.querySelector('#wn-ae').value)||20,entries,});mask.remove();state.wbTab='all';await saveWorldbookDirect(newBook,true);};}
function openInsertEntriesToWbModal(entriesList,sourceWbNo=''){const items=Array.isArray(entriesList)?entriesList.filter(Boolean):[entriesList].filter(Boolean);if(!items.length){showToast('请先勾选需要加入的条目','warn');return;}
const portal=ensurePortal();portal.querySelector('.lmh-mask.wb-ins-m')?.remove();const candidates=state.wbList.slice().sort((a,b)=>((String(a.wbNo)===sourceWbNo)?1:0)-((String(b.wbNo)===sourceWbNo)?1:0));const desc=items.length===1
?`将条目「<b>${escHtml(items[0].name)}</b>」追加到：`
:`将已勾选的 <b>${items.length} 条条目</b> 批量追加到：`;const mask=document.createElement('div');mask.className='lmh-mask wb-ins-m';mask.innerHTML=`
      <div class="lmh-dialog" style="width:min(420px,94vw);">
        <div class="lmh-d-head"><span>加入指定世界书</span><button type="button" class="lmh-d-close" data-x>${ico('close')}</button></div>
        <div style="font-size:11.5px;color:#4E76A8;">${desc}</div>
        <select class="lmh-d-select" id="wi-sel">
          ${candidates.length ? candidates.map((w) => `<option value="${escHtml(w.wbNo)}">${escHtml(w.name)}${String(w.wbNo) === sourceWbNo ? '（当前这本）' : ''} · ${w.entryCount ?? 0}条</option>`).join('') : '<option value="">请先刷新全部世界书</option>'}
        </select>
        <div style="display:flex;justify-content:flex-end;gap:7px;">
          <button type="button" class="lmh-d-btn" data-x>取消</button>
          <button type="button" class="lmh-d-btn primary" id="wi-ok" ${candidates.length ? '' : 'disabled'}>确认写入并保存</button>
        </div>
      </div>
    `;portal.appendChild(mask);mask.addEventListener('click',(e)=>{if(e.target===mask)mask.remove();});mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.querySelector('#wi-ok')?.addEventListener('click',async(ev)=>{const wbNo=mask.querySelector('#wi-sel').value;if(!wbNo)return;ev.currentTarget.disabled=true;ev.currentTarget.textContent='写入中...';try{const book=await ensureWorldbookDetailLoaded(wbNo,true);if(!book)throw new Error('读取目标世界书失败');const baseLen=book.entries.length;items.forEach((ent,idx)=>{book.entries.push(normalizeWbEntry({...JSON.parse(JSON.stringify(ent)),uid:0,localEntryId:makeUid('wbe')},baseLen+idx));});await saveWorldbookDirect(book,false);mask.remove();}catch(err){ev.currentTarget.disabled=false;ev.currentTarget.textContent='确认写入并保存';showPortalToast(`写入失败：${err?.message || err}`,'err');}
});}
function openInsertMasterEntryModal(masterEntry){openInsertEntriesToWbModal([masterEntry],'');}
function openSaveSelectedAsMasterBookModal(srcBook,selectedEntries){if(!selectedEntries.length){showToast('请先勾选至少 1 条条目','warn');return;}
const portal=ensurePortal();portal.querySelector('.lmh-mask.wb-smb-m')?.remove();const defName=`${String(srcBook?.name || '世界书').slice(0, 16)}_精选`;const mask=document.createElement('div');mask.className='lmh-mask wb-smb-m';mask.innerHTML=`
      <div class="lmh-dialog" style="width:min(410px,94vw);">
        <div class="lmh-d-head"><span>存为新的世界书母本</span><button type="button" class="lmh-d-close" data-x>${ico('close')}</button></div>
        <div style="font-size:11px;color:#4E76A8;">将已勾选的 <b>${selectedEntries.length} 条条目</b> 打包存入「我的世界书（母本）」，随时可一键复用新建。</div>
        <div><label class="lmh-d-lbl">母本名称 *<span class="lmh-d-sub">限 20 字</span></label><input type="text" class="lmh-d-input" id="smb-name" maxlength="20" value="${escHtml(defName)}"></div>
        <div><label class="lmh-d-lbl">简介<span class="lmh-d-sub">限 100 字</span></label><input type="text" class="lmh-d-input" id="smb-desc" maxlength="100" value="${escHtml(srcBook?.description || '精选母本')}"></div>
        <div style="display:flex;justify-content:flex-end;gap:7px;">
          <button type="button" class="lmh-d-btn" data-x>取消</button>
          <button type="button" class="lmh-d-btn primary" id="smb-ok">确认存入母本</button>
        </div>
      </div>
    `;portal.appendChild(mask);mask.addEventListener('click',(e)=>{if(e.target===mask)mask.remove();});mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.querySelector('#smb-ok').onclick=async()=>{const name=String(mask.querySelector('#smb-name').value||'').trim();if(!name){showPortalToast('请输入母本名称','warn');return;}
const desc=String(mask.querySelector('#smb-desc').value||'精选母本').trim();const copied=selectedEntries.map((e,idx)=>normalizeWbEntry({...JSON.parse(JSON.stringify(e)),localEntryId:makeUid('wbe')},idx));state.wbMasterBooks.unshift(normalizeWbBook({...srcBook,wbNo:'',localId:makeUid('wbm'),name,description:desc,entries:copied,}));await saveAllStateNow();mask.remove();showToast(`已存为新母本世界书「${name}」（${copied.length} 条）`,'ok');renderWorldbookView();};}
function openWbSnapshotsModal(){const portal=ensurePortal();portal.querySelector('.lmh-mask.wb-snap-m')?.remove();const mask=document.createElement('div');mask.className='lmh-mask wb-snap-m';mask.innerHTML=`
      <div class="lmh-dialog">
        <div class="lmh-d-head"><span>世界书自动快照（最近 ${state.wbSnapshots.length} 条）</span><button type="button" class="lmh-d-close" data-x>${ico('close')}</button></div>
        <div style="max-height:55vh;overflow-y:auto;display:flex;flex-direction:column;gap:6px;">
          ${state.wbSnapshots.length ? state.wbSnapshots.map((s) => `
            <div style="padding:8px 10px;border-radius:11px;background:#fff;border:1px solid #D4E2F2;display:flex;flex-direction:column;gap:4px;font-size:11px;">
              <div style="display:flex;justify-content:space-between;"><b>${escHtml(s.name)}</b><span style="color:#7A8CA2;font-size:10px;">${new Date(s.savedAt).toLocaleString('zh-CN')}</span></div>
              <div style="color:#5B6B7F;font-size:10.5px;">${escHtml(s.reason)} · ${s.book.entries.length} 条</div>
              <div><button type="button" class="lmh-d-btn primary" style="padding:3px 10px;font-size:10.5px;" data-re="${escHtml(s.id)}">还原该快照</button></div>
            </div>
          `).join('') : '<div style="text-align:center;color:#9C9694;padding:18px;">暂无快照</div>'}
        </div>
        <div style="display:flex;justify-content:flex-end;"><button type="button" class="lmh-d-btn" data-x>关闭</button></div>
      </div>
    `;portal.appendChild(mask);mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.querySelectorAll('[data-re]').forEach((b)=>{b.onclick=async()=>{const hit=state.wbSnapshots.find((x)=>x.id===b.dataset.re);if(!hit||!W.confirm(`确认将世界书「${hit.name}」还原到 ${new Date(hit.savedAt).toLocaleString('zh-CN')} 的快照吗？`))return;mask.remove();await saveWorldbookDirect(JSON.parse(JSON.stringify(hit.book)),false);};});}
function openAuthorUidActionModal({uid,nickName=''}){const cleanUid=String(uid||'').trim();if(!cleanUid)return;const prof=state.authorProfileCache.get(cleanUid);const displayAuthor=String(nickName||prof?.nickName||'未知作者').trim();const profileUrl=`${location.origin}/profile/${encodeURIComponent(cleanUid)}`;const portal=ensurePortal();portal.querySelector('.lmh-mask.uid-act-m')?.remove();const mask=document.createElement('div');mask.className='lmh-mask uid-act-m';mask.innerHTML=`
      <div class="lmh-dialog" style="width:min(410px,94vw);">
        <div class="lmh-d-head">
          <span>作者 UID 操作</span>
          <button type="button" class="lmh-d-close" data-x>${ico('close')}</button>
        </div>
        <div style="padding:10px 12px;border-radius:13px;background:rgba(255,255,255,0.92);border:1px solid rgba(204,220,238,0.88);display:flex;flex-direction:column;gap:4px;font-size:12px;color:#4C4340;">
          <div>作者：<b style="color:#3E3431;">${escHtml(displayAuthor)}</b></div>
          <div style="color:#6E7D90;word-break:break-all;">UID：${escHtml(cleanUid)}</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:7px;">
          <button type="button" class="lmh-uid-act-btn" id="ua-copy">复制完整 UID</button>
          <button type="button" class="lmh-uid-act-btn" id="ua-home">打开作者主页</button>
          <button type="button" class="lmh-uid-act-btn primary" id="ua-works">查该作者全部作品</button>
        </div>
      </div>
    `;portal.appendChild(mask);mask.addEventListener('click',(e)=>{if(e.target===mask)mask.remove();});mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.querySelector('#ua-copy').onclick=async()=>{const ok=await copyToClipboard(cleanUid);showPortalToast(ok?`已复制 UID：${cleanUid}`:'复制失败',ok?'ok':'warn');mask.remove();};mask.querySelector('#ua-home').onclick=()=>{W.open(profileUrl,'_blank','noopener');mask.remove();};mask.querySelector('#ua-works').onclick=async()=>{mask.remove();if(!state.authorCustomUids.includes(cleanUid))state.authorCustomUids.unshift(cleanUid);state.rolesTab='authors';state.rolesSearch='';state.authorExpandedUids.add(cleanUid);renderRolesView();await ensureAuthorWorksLoaded(cleanUid,false);const cardEl=listEl?.querySelector(`[data-au-card="${escAttrSel(cleanUid)}"]`);cardEl?.scrollIntoView({behavior:'smooth',block:'nearest'});};}
const USAGE_GUIDES={home:{title:'主页使用说明',items:[['数据总览与账号管理','顶部左侧显示当前账号的关注作者、收藏角色卡与已隐藏数量；右侧进入「账号管理」可查看余额、账单速览或一键切换大小号。'],['角色总览与人设面具','「角色总览」集中查看收藏角色、展开多开场白直进对话，以及按作者批量收藏新卡；「人设面具」支持按角色与开场白分层管理人设并切换世界书。'],['记忆区与窗口操作','右侧蓝色开关一键开启聊天页「记忆区 / 归档工具」悬浮挂件。顶栏缩放按钮可在三档窗口间切换，点 × 收起不会中断后台任务。'],],},accounts:{title:'账号管理 · 使用说明',items:[['多账号保存与切换','点击「添加账号」验证邮箱密码或保存当前登录号，随时一键切换；账号信息仅存放在你的浏览器本地。'],['账单速览与扣费提醒','点「账单速览」查看今日与昨日消耗明细；开启「即时扣费提醒」后，每轮对话结束会在侧边浮现本次消耗飘字。'],],},roles:{title:'角色总览 · 使用说明',items:[['全部收藏与多开场白','点击「扫描全部收藏」同步所有已收藏角色与标签；展开单张角色卡下的开场白列表，点「去对话」可直接继续或开启对应故事线。'],['按作者查看与批量收藏','切至「按作者」后点开作者卡片即可拉取其主页全部作品；展开后顶部「全选」与「批量收藏」会亮起，未收藏作品也可单点直接收藏。'],['UID 按钮与已隐藏','点任意卡片上的「UID」按钮可复制完整 UID、直达作者主页或查全量作品；「已隐藏」集中展示已下架或不在作者主页公开列表中的收藏卡。','※ 在此页面点击收藏或取消收藏会同步修改你的账号收藏状态。'],],},masks:{title:'人设面具 · 使用说明',items:[['三级归类与世界书切换','点击「存入面具库」自动同步账号面具并按「角色 → 开场白 → 人设」归类；展开已聊过的开场白后可直接切换该故事线绑定的世界书。'],['共享母本与暂存处','「共享面具」跨账号永久保留，应用时自动派生独立副本；「面具暂存处」用于暂存未归类或复制出来的草稿。','※ 应用、保存或删除账号面具会同步修改线上数据，请谨慎操作。'],],},worldbook:{title:'世界书管理 · 使用说明',items:[['我的世界书（母本库）','存放常用条目母本与模板世界书，新建世界书或编辑任意世界书时可随时勾选复用。'],['全部世界书展开直编','展开任意世界书可直接增删改条目、调整顺序、多选批量转存以及一键体检优化。','※ 点击「保存修改」或「删除世界书」会同步修改线上世界书，操作前会自动留存本地快照。'],],},memory:{title:'记忆区 · 使用说明',items:[['归档工具与记忆区双模式','「归档工具」不注入任何指令，适合手动粘贴原卡回忆一键归档进世界书；「记忆区」自动接管并每轮捕捉、写回和滚动归档记忆。'],['倒计时写回与格式设置','新回复结束会弹出可微调的倒计时浮窗，悬停或输入时自动暂停；归档格式与阈值均可随时自定义。','※ 开启「记忆区」模式会自动向当前对话绑定的世界书写入记忆指令条目。'],],},};function formatBytesSize(bytes){const n=Number(bytes)||0;if(n>=1024*1024)return`${(n / (1024 * 1024)).toFixed(2)} MB`;return`${(n / 1024).toFixed(1)} KB`;}
function computeLocalStorageUsage(){const byteOf=(obj)=>{try{return new Blob([JSON.stringify(obj??'')]).size;}catch(_){return 0;}};const coreBytes=byteOf(state.accountsVault)+byteOf(state.maskLibrary)+byteOf(state.maskSharedLibrary)+byteOf(state.wbMasterEntries)+byteOf(state.wbMasterBooks)+byteOf(memZoneCfg);const cacheBytes=byteOf(state.roles)+byteOf(state.followAuthors)+byteOf(state.maskRoleCatalog)+byteOf(state.maskScenarioCache);const tempBytes=byteOf(state.wbSnapshots)+byteOf(diagLogs);const totalBytes=coreBytes+cacheBytes+tempBytes;return{totalBytes,coreBytes,cacheBytes,tempBytes,gmOk:Boolean(storageHealth.gmOk),idbOk:Boolean(storageHealth.idbOk),isWarn:totalBytes>8*1024*1024||(!storageHealth.gmOk&&!storageHealth.idbOk),};}
function exportAllCoreBackupJson(){const payload={schema:'lumao-helper-backup-v1',version:SCRIPT_VERSION,exportedAt:new Date().toISOString(),masks:state.maskLibrary,sharedMasks:state.maskSharedLibrary,wbMasterEntries:state.wbMasterEntries,wbMasterBooks:state.wbMasterBooks,memZoneCfg,};downloadBlobFile(`Lumao小助手备份_${getTodayDateKey()}.json`,new Blob([JSON.stringify(payload,null,2)],{type:'application/json;charset=utf-8'}));showPortalToast('已导出核心配置与母本备份','ok');}
function openGuideModal(){const portal=ensurePortal();portal.querySelector('.lmh-mask.gd-m')?.remove();const g=USAGE_GUIDES[state.view]||USAGE_GUIDES.home;const st=computeLocalStorageUsage();const mask=document.createElement('div');mask.className='lmh-mask gd-m';mask.innerHTML=`
      <div class="lmh-dialog" style="width:min(450px,94vw);max-height:86dvh;">
        <div class="lmh-d-head">
          <span style="display:inline-flex;align-items:center;gap:6px;">${ico('book')}<span>${escHtml(g.title)}</span></span>
          <button type="button" class="lmh-d-close" data-x>${ico('close')}</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;overflow-y:auto;max-height:62dvh;padding-right:2px;">
          <div class="lmh-storage-card ${st.isWarn ? 'is-warn' : ''}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
              <span style="font-size:11.5px;font-weight:800;color:#3E5F8A;">本地存储占用：约 ${formatBytesSize(st.totalBytes)}</span>
              <span style="font-size:10.5px;font-weight:750;color:#488261;">脚本库 ${st.gmOk ? '✓' : '×'} · 本地库 ${st.idbOk ? '✓' : '×'}</span>
            </div>
            <div style="font-size:10.5px;color:#5D6D80;line-height:1.5;">
              核心数据 ${formatBytesSize(st.coreBytes)}（面具 ${state.maskLibrary.length} · 共享 ${state.maskSharedLibrary.length} · 母本 ${state.wbMasterEntries.length + state.wbMasterBooks.length} · 账号 ${state.accountsVault.length}）<br>
              角色缓存 ${formatBytesSize(st.cacheBytes)} · 临时快照 ${formatBytesSize(st.tempBytes)}
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:5px;padding-top:2px;">
              <button type="button" class="lmh-d-btn" id="gd-clr-roles" style="padding:3.5px 9px;font-size:10.5px;">清理角色缓存</button>
              <button type="button" class="lmh-d-btn" id="gd-clr-tmp" style="padding:3.5px 9px;font-size:10.5px;">清理临时缓存</button>
              <button type="button" class="lmh-d-btn" id="gd-imp" style="padding:3.5px 9px;font-size:10.5px;">导入 JSON</button>
              <button type="button" class="lmh-d-btn primary" id="gd-exp" style="padding:3.5px 10px;font-size:10.5px;margin-left:auto;">↓ 备份 JSON</button>
              <input type="file" id="gd-imp-f" accept=".json" hidden>
            </div>
          </div>
          ${g.items.map(([title, desc, warn]) => `
            <div class="lmh-guide-card">
              <div class="lmh-guide-card-title">${escHtml(title)}</div>
              <div class="lmh-guide-card-desc">${escHtml(desc)}</div>
              ${warn ? `<div class="lmh-guide-card-warn">${escHtml(warn)}</div>` : ''}
            </div>
          `).join('')}
        </div>
        <div style="display:flex;justify-content:flex-end;">
          <button type="button" class="lmh-d-btn primary" data-x>我知道了</button>
        </div>
      </div>
    `;portal.appendChild(mask);mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.addEventListener('click',(e)=>{if(e.target===mask)mask.remove();});mask.querySelector('#gd-clr-roles').onclick=async()=>{if(!W.confirm('确认清理角色与作者列表缓存吗？\n\n仅清理扫描得到的角色缓存，绝不动账号、人设面具、共享母本和世界书母本。'))return;state.roles=[];state.authorWorksCache.clear();state.scenariosByChar.clear();await saveAllStateNow();showPortalToast('已清理角色缓存','ok');renderAll();openGuideModal();};mask.querySelector('#gd-clr-tmp').onclick=async()=>{if(!W.confirm('确认清理世界书自动快照与运行日志吗？\n\n仅清理临时快照与日志，绝不动账号、人设面具和母本库。'))return;state.wbSnapshots=[];diagLogs=[];saveDiagLogs();await saveAllStateNow();showPortalToast('已清理临时缓存','ok');openGuideModal();};mask.querySelector('#gd-exp').onclick=()=>exportAllCoreBackupJson();mask.querySelector('#gd-imp').onclick=()=>mask.querySelector('#gd-imp-f').click();mask.querySelector('#gd-imp-f').onchange=async(e)=>{const f=e.target.files?.[0];if(!f)return;try{const parsed=JSON.parse(await f.text());let added=0;if(Array.isArray(parsed?.masks)){for(const item of parsed.masks){const norm=normalizeMaskRecord({...item,id:makeUid('msk'),cloudMaskId:''});if(!state.maskLibrary.some((x)=>x.appellation===norm.appellation&&x.remark===norm.remark&&x.identityDesc===norm.identityDesc)){state.maskLibrary.push(norm);added++;}
}
}
if(Array.isArray(parsed?.sharedMasks)){for(const item of parsed.sharedMasks){const norm=normalizeMaskRecord({...item,id:makeUid('shmsk'),characterId:'',characterName:'',scenarioId:'',scenarioTitle:'',cloudMaskId:''});if(!state.maskSharedLibrary.some((x)=>x.appellation===norm.appellation&&x.remark===norm.remark&&x.identityDesc===norm.identityDesc)){state.maskSharedLibrary.push(norm);added++;}
}
}
if(Array.isArray(parsed?.wbMasterEntries)){for(const ent of parsed.wbMasterEntries){const ne=normalizeWbEntry({...ent,localEntryId:makeUid('wbe')},0);if(!state.wbMasterEntries.some((x)=>x.name===ne.name&&x.content===ne.content)){state.wbMasterEntries.push(ne);added++;}
}
}
if(Array.isArray(parsed?.wbMasterBooks)){for(const bk of parsed.wbMasterBooks){const nb=normalizeWbBook({...bk,localId:makeUid('wbm'),wbNo:''});if(!state.wbMasterBooks.some((x)=>x.name===nb.name)){state.wbMasterBooks.push(nb);added++;}
}
}
await saveAllStateNow();showPortalToast(`导入完成，共合并新增 ${added} 项数据`,'ok');renderAll();openGuideModal();}catch(err){showPortalToast(`导入失败：${err?.message || err}`,'err');}
};}
function openLogModal(){const portal=ensurePortal();portal.querySelector('.lmh-mask.lg-m')?.remove();let tab='logs';const mask=document.createElement('div');mask.className='lmh-mask lg-m';portal.appendChild(mask);const draw=()=>{const body=tab==='changelog'
?SCRIPT_CHANGELOG.slice(0,5).map((it)=>`<div style="padding:8px 10px;border-radius:10px;background:#fff;border:1px solid #D4E2F2;font-size:11.5px;"><div style="display:flex;justify-content:space-between;margin-bottom:4px;"><b>v${escHtml(it.version)}</b><span style="color:#8A96A6;">${escHtml(it.date)}</span></div>${(it.added || []).map((t) => `<div>· ${escHtml(t)}</div>`).join('')}</div>`).join('')
:(diagLogs.length?diagLogs.slice().reverse().map((x)=>`<div style="padding:5px 7px;border-radius:8px;background:#F2F6FB;font-family:monospace;font-size:10.5px;word-break:break-all;"><b>[${new Date(x.t).toLocaleTimeString('zh-CN', { hour12: false })}]</b> ${escHtml(x.msg)}${x.detail ? `<div style="opacity:.75;">↳ ${escHtml(x.detail)}</div>` : ''}</div>`).join(''):'<div style="text-align:center;color:#9C9694;padding:18px;">暂无运行记录</div>');mask.innerHTML=`
        <div class="lmh-dialog">
          <div class="lmh-d-head"><span>运行日志与更新记录</span><button type="button" class="lmh-d-close" data-x>${ico('close')}</button></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <button type="button" class="lmh-d-btn ${tab==='logs'?'primary':''}" data-t="logs" style="justify-content:center;">运行记录 (${diagLogs.length})</button>
            <button type="button" class="lmh-d-btn ${tab==='changelog'?'primary':''}" data-t="changelog" style="justify-content:center;">更新内容</button>
          </div>
          <div style="max-height:52vh;overflow-y:auto;display:flex;flex-direction:column;gap:5px;">${body}</div>
          <div style="display:flex;justify-content:flex-end;gap:6px;"><button type="button" class="lmh-d-btn" id="lg-cp">复制日志</button><button type="button" class="lmh-d-btn" data-x>关闭</button></div>
        </div>
      `;mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.querySelectorAll('[data-t]').forEach((b)=>{b.onclick=()=>{tab=b.dataset.t;draw();};});mask.querySelector('#lg-cp').onclick=()=>void copyToClipboard(diagLogs.map((x)=>`[${new Date(x.t).toLocaleTimeString()}] [${x.level}] ${x.msg} ${x.detail}`).join('\n')).then((ok)=>showPortalToast(ok?'已复制诊断日志':'复制失败',ok?'ok':'warn'));};mask.addEventListener('click',(e)=>{if(e.target===mask)mask.remove();});draw();}
function exportRolesCsv(){if(!state.roles.length){showToast('请先在角色总览扫描收藏角色后再导出','warn');return;}
const rows=state.roles.map((r)=>[r.name,r.characterId,r.creatorNickName||'',r.creatorUid||'',normalizeRoleTagList(r.tagSet,r.categoryDesc).join(' '),r.isHidden?'隐藏':'公开',r.storyId?`${location.origin}/story/${r.characterId}/${r.storyId}`:`${location.origin}/home?detail=${r.characterId}`,].map((v)=>`"${String(v ?? '').replace(/"/g, '""')}"`).join(','));
    downloadBlobFile(`Lumao收藏角色目录_${getTodayDateKey()}.csv`, new Blob(['\ufeff角色名,角色ID,作者,作者UID,标签,主页可见性,直达链接\n' + rows.join('\n')], { type: 'text/csv;charset=utf-8' }));
    showToast(`已导出 ${state.roles.length} 张收藏角色目录`, 'ok');
  }

  // ── 顶栏与各视图渲染 ──
  function renderHeader() {
    if (!headerTitleEl) return;
    const isHome = state.view === 'home', isMasks = state.view === 'masks';
    const titles = { home: SCRIPT_NAME, accounts: '账号管理', roles: '角色总览', masks: '人设面具', worldbook: '世界书管理', memory: '记忆区' };
    const expBtn = panel.querySelector('#lmh-btn-export'), ioBtn = panel.querySelector('#lmh-btn-io');
    if (expBtn) expBtn.hidden = !isHome;
    if (ioBtn) ioBtn.hidden = !isMasks;
    if (isHome) {
      headerTitleEl.innerHTML = `<span class="lmh-title-star"aria-hidden="true">${ico('starBadge')}</span><span class="lmh-title">${escHtml(SCRIPT_NAME)}</span><span class="lmh-ver-btn">${DISPLAY_VERSION}</span>`;
    } else {
      headerTitleEl.innerHTML = `<button type="button" class="lmh-back-btn" id="lmh-go-home">${ico('back')}<span>主页</span></button><span class="lmh-title">${escHtml(titles[state.view] || SCRIPT_NAME)}</span>`;
      headerTitleEl.querySelector('#lmh-go-home').onclick = () => navigateTo('home');
    }
  }

  function renderHomeView() {
    listEl.classList.add('is-home');
    controlsEl.innerHTML = '';
    const w = state.currentUser?.wallet;
    const followCnt = state.followTotal || state.currentUser?.followerCount || 0;
    const roleCnt = state.roles.length;
    const hiddenCnt = state.roles.filter((r) => r.isHidden).length;
    const accLabel = getCurrentAccountDisplayLabel();
    const accSub = `${accLabel}${w?` · ${formatCompactNum(w.total)}`:''}`;

    listEl.innerHTML = `
<div class="lmh-home-wrap">
<div class="lmh-home-main">
<div class="lmh-home-top-row">
<div class="lmh-home-summary">
<span class="lmh-sum-badge">数据总览</span>
              <div class="lmh-sum-grid">
                <div><div class="lmh-sum-num">${followCnt}</div><div class="lmh-sum-lbl">关注作者</div></div>
<div><div class="lmh-sum-num"style="color:#6B72A8;">${roleCnt}</div><div class="lmh-sum-lbl">角色卡数量</div></div>
                <div><div class="lmh-sum-num" style="color:#C25567;">${hiddenCnt}</div><div class="lmh-sum-lbl">隐藏数量</div></div>
</div>
            </div>
<button type="button"class="lmh-home-acc-card"data-go="accounts">
<div class="lmh-home-acc-top">
<span style="display:inline-flex;align-items:center;gap:4px;">${ico('user')}<span>账号管理</span></span>
<span style="color:#8FB0D6;display:inline-flex;">${ico('chevRight')}</span>
              </div>
<div class="lmh-home-acc-sub">${escHtml(accSub)}</div>
            </button>
</div>

          <button type="button" class="lmh-roles-hero-card" data-go="roles">
            <div class="lmh-roles-hero-top">
              <div class="lmh-roles-hero-ico">${ico('scan')}</div>
<div class="lmh-roles-hero-title">角色总览</div>
              <div class="lmh-menu-right"><span class="lmh-menu-badge">${roleCnt}</span><span style="color:#B4C7DC;display:inline-flex;">${ico('chevRight')}</span></div>
</div>
            <div class="lmh-roles-hero-desc">全部收藏角色、按作者主页批量收藏、多开场白与隐藏卡核验</div>
</button>

          <div class="lmh-home-mem-row">
            <button type="button" class="lmh-roles-hero-card" data-go="masks">
              <div class="lmh-roles-hero-top">
                <div class="lmh-roles-hero-ico">${ico('mask')}</div>
<div class="lmh-roles-hero-title">人设面具</div>
                <div class="lmh-menu-right"><span class="lmh-menu-badge">${state.maskLibrary.length} 个</span><span style="color:#B4C7DC;display:inline-flex;">${ico('chevRight')}</span></div>
</div>
              <div class="lmh-roles-hero-desc">角色 /开场白/人设三级管理、世界书切换与免刷新应用</div>
            </button>
<div class="lmh-home-sync-tile ${memZoneCfg.enabled ? 'is-tool-on' : ''}"data-go="memory"role="button"tabindex="0">
<div class="lmh-home-sync-ico">${ico('miniMoon')}</div>
              <div class="lmh-home-sync-lbl">${escHtml(getActiveMemModeLabel())}</div>
<button type="button"class="lmh-mem-sphere-sw ${memZoneCfg.enabled ? 'is-on' : ''}"id="lmh-home-mem-sw"aria-label="记忆区开关"><span class="lmh-mem-sphere-knob"></span></button>
</div>
          </div>
<button type="button"class="lmh-roles-hero-card"data-go="worldbook">
<div class="lmh-roles-hero-top">
<div class="lmh-roles-hero-ico">${ico('book')}</div>
              <div class="lmh-roles-hero-title">世界书管理</div>
<div class="lmh-menu-right"><span class="lmh-menu-badge">${state.wbList.length}本</span><span style="color:#B4C7DC;display:inline-flex;">${ico('chevRight')}</span></div>
            </div>
<div class="lmh-roles-hero-desc">我的世界书母本库、全部世界书条目管理与一键体检</div>
          </button>
</div>

        <div class="lmh-home-footer">
          <div class="lmh-lume-divider" aria-hidden="true"><span class="lmh-lume-dot"></span><span class="lmh-lume-moon">${ico('miniMoon')}</span><span class="lmh-lume-dot"></span></div>
          <div class="lmh-home-update-float-row">
            <button type="button" class="lmh-home-update-pill" id="lmh-home-log">${ico('fileText')}<span>日志</span></button>
          </div>
<div class="lmh-author-credit">
<div>${escHtml(SCRIPT_NAME)}·作者<b>Choyi</b> · ${DISPLAY_VERSION} 测试版</div>
<div><b>禁止二传二改，仅限交流学习使用</b></div>
</div>
        </div>
</div>
    `;
    listEl.querySelectorAll('[data-go]').forEach((b) => { b.onclick = (e) => { if (!e.target.closest('#lmh-home-mem-sw')) navigateTo(b.dataset.go); }; });
    listEl.querySelector('#lmh-home-mem-sw').onclick = (e) => { e.stopPropagation(); void setMemZoneEnabled(!memZoneCfg.enabled); };
    listEl.querySelector('#lmh-home-log').onclick = () => openLogModal();
  }

  //──账号管理（原版.lmh-acc-*卡片与按钮，无多余后缀）──
function renderAccountsView(){listEl.classList.remove('is-home');const cur=state.currentUser;const matchedCur=cur?state.accountsVault.find((a)=>String(a.uid)===String(cur.uid)):null;controlsEl.innerHTML=`
      <div class="lmh-btn-row">
        <button type="button" class="lmh-btn primary flex1" id="acc-add">${ico('plus')}<span>添加账号</span></button>
        <button type="button" class="lmh-btn" id="acc-ref">${ico('refresh')}<span>刷新</span></button>
      </div>
      <div class="lmh-acc-watch-bar">
        <span>即时扣费提醒</span>
        <button type="button" class="lmh-mini-switch ${state.costAlertEnabled ? 'is-on' : ''}" id="acc-watch-sw" aria-label="即时扣费提醒开关"></button>
      </div>
    `;controlsEl.querySelector('#acc-add').onclick=()=>openAccountEditorModal(null);controlsEl.querySelector('#acc-ref').onclick=()=>void syncCurrentUserSnapshot(false);controlsEl.querySelector('#acc-watch-sw').onclick=()=>{state.costAlertEnabled=!state.costAlertEnabled;scheduleSaveAll();showToast(state.costAlertEnabled?'即时扣费提醒：已开启':'即时扣费提醒：已关闭','ok');renderAccountsView();};const renderWalletBox=(w)=>`
      <div class="lmh-acc-gem-box">
        <div class="lmh-acc-bal-col">
          <div class="lmh-acc-bal-main">剩余喵币 ${w ? formatCompactNum(w.total) : '--'}</div>
          <div class="lmh-acc-bal-sub">
            <span class="lmh-coin-copper">铜 ${w ? `${w.copper}/${w.copperLimit}` : '-'}</span>
            <span>·</span>
            <span class="lmh-coin-silver">银 ${w ? formatCompactNum(w.silver) : '-'}</span>
            <span>·</span>
            <span class="lmh-coin-gold">金 ${w ? formatCompactNum(w.gold) : '-'}</span>
          </div>
        </div>
        <div class="lmh-acc-vip-col">${renderCoexistVipBadgesHtml(w)}</div>
      </div>
    `;const curUnsavedHtml=cur&&!matchedCur?`
      <div class="lmh-acc-card is-current">
        <div class="lmh-acc-head-row">
          ${cur.avatarUrl ? `<img class="lmh-acc-avatar" src="${escHtml(cur.avatarUrl)}">` : `<div class="lmh-acc-avatar-ph">${escHtml((cur.nickName || 'U').slice(0, 1))}</div>`}
          <div style="min-width:0;flex:1;">
            <div style="font-size:13px;font-weight:800;color:#3E3431;display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
              <span>${escHtml(cur.nickName)}</span><span class="lmh-pill ice">当前登录 · 未保存</span>
            </div>
            <div style="font-size:10px;color:#766E6B;margin-top:3px;">UID ${escHtml(cur.uid)}${cur.email ? ` · ${escHtml(cur.email)}` : ''}</div>
          </div>
        </div>
        ${renderWalletBox(cur.wallet)}
        <div class="lmh-card-footer">
          <button type="button" class="lmh-jump-link" id="acc-cur-save">${ico('plus')}<span>保存此账号</span></button>
          <button type="button" class="lmh-jump-link secondary" id="acc-cur-bill">${ico('fileText')}<span>账单速览</span></button>
        </div>
      </div>
    `:'';const sorted=state.accountsVault.slice().sort((a,b)=>((matchedCur&&String(matchedCur.uid)===String(b.uid))?1:0)-((matchedCur&&String(matchedCur.uid)===String(a.uid))?1:0));const cardsHtml=sorted.map((acc)=>{const isCur=Boolean(cur&&String(acc.uid)===String(cur.uid));return`
        <div class="lmh-acc-card ${isCur ? 'is-current' : ''}">
          <div class="lmh-acc-head-row">
            ${acc.avatarUrl ? `<img class="lmh-acc-avatar" src="${escHtml(acc.avatarUrl)}">` : `<div class="lmh-acc-avatar-ph">${escHtml((acc.label || 'U').slice(0, 1))}</div>`}
            <div style="min-width:0;flex:1;">
              <div style="font-size:13px;font-weight:800;color:#3E3431;display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                <span>${escHtml(acc.label)}</span>
                ${isCur ? '<span class="lmh-pill ice">当前登录</span>' : ''}
                <span style="margin-left:auto;display:inline-flex;align-items:center;gap:5px;">
                  ${acc.password ? '<span class="lmh-pill ice">已存密码</span>' : ''}
                  <button type="button" class="lmh-jump-link secondary" data-ac-ed="${escHtml(acc.uid)}">${ico('edit')}<span>编辑</span></button>
                </span>
              </div>
              <div style="font-size:10px;color:#766E6B;margin-top:3px;">${escHtml(acc.nickName)} · UID ${escHtml(acc.uid)}${acc.email ? ` · ${escHtml(acc.email)}` : ''}</div>
            </div>
          </div>
          ${renderWalletBox(acc.wallet)}
          <div class="lmh-card-footer">
            ${!isCur ? `<button type="button" class="lmh-jump-link" data-ac-sw="${escHtml(acc.uid)}">${ico('switchAcc')}<span>一键切换</span></button>` : ''}
            <button type="button" class="lmh-jump-link secondary" data-ac-bill="${escHtml(acc.uid)}">${ico('fileText')}<span>账单速览</span></button>
            <button type="button" class="lmh-jump-link danger-soft" data-ac-del="${escHtml(acc.uid)}" style="margin-left:auto;">${ico('trash')}<span>删除</span></button>
          </div>
        </div>
      `;}).join('');listEl.innerHTML=`${curUnsavedHtml}${cardsHtml || (!curUnsavedHtml ? '<div class="lmh-empty">还没有保存账号，点上方「+ 添加账号」保存主号或登录小号。</div>' : '')}`;listEl.querySelector('#acc-cur-save')?.addEventListener('click',()=>void saveCurrentAccountToVault());listEl.querySelector('#acc-cur-bill')?.addEventListener('click',()=>openBillFloatCard(null));listEl.querySelectorAll('[data-ac-sw]').forEach((b)=>{b.onclick=()=>{const h=state.accountsVault.find((x)=>String(x.uid)===b.dataset.acSw);if(h)void switchToVaultAccount(h);};});listEl.querySelectorAll('[data-ac-bill]').forEach((b)=>{b.onclick=()=>{const h=state.accountsVault.find((x)=>String(x.uid)===b.dataset.acBill);if(h)openBillFloatCard(h);};});listEl.querySelectorAll('[data-ac-ed]').forEach((b)=>{b.onclick=()=>{const h=state.accountsVault.find((x)=>String(x.uid)===b.dataset.acEd);if(h)openAccountEditorModal(h);};});listEl.querySelectorAll('[data-ac-del]').forEach((b)=>{b.onclick=async()=>{if(!W.confirm('确认移除该已保存账号吗？'))return;state.accountsVault=state.accountsVault.filter((x)=>String(x.uid)!==b.dataset.acDel);await saveAllStateNow();renderAccountsView();};});}
function renderRolesControlsBatchOnly(){if(state.view!=='roles'||state.rolesTab!=='authors')return;const bar=controlsEl?.querySelector('#rl-au-batch-bar');if(!bar)return;const hasExpanded=state.authorExpandedUids.size>0;const uncol=getExpandedUncollectedAuthorWorks();const selList=uncol.filter((w)=>state.authorSelectedWorks.has(w.characterId));const allChecked=uncol.length>0&&selList.length===uncol.length;bar.innerHTML=`
      <button type="button" class="lmh-au-batch-btn" id="rl-au-selall-top" ${(hasExpanded && uncol.length) ? '' : 'disabled'}>
        ${ico('checkSq')}<span>${!hasExpanded ? '展开后可全选' : (allChecked ? `取消全选(${uncol.length})` : `全选(${uncol.length})`)}</span>
      </button>
      <button type="button" class="lmh-au-batch-btn primary" id="rl-au-batch-col" ${(selList.length && !state.rolesBatchBusy) ? '' : 'disabled'}>
        ${ico('starOff')}<span>批量收藏(${selList.length})</span>
      </button>
    `;bar.querySelector('#rl-au-selall-top').onclick=()=>{if(!uncol.length)return;if(allChecked)uncol.forEach((w)=>state.authorSelectedWorks.delete(w.characterId));else uncol.forEach((w)=>state.authorSelectedWorks.add(w.characterId));renderRolesControlsBatchOnly();renderRolesListOnly();};bar.querySelector('#rl-au-batch-col').onclick=()=>void batchCollectSelectedWorks();}
function renderRolesView(){listEl.classList.remove('is-home');const hidCnt=state.roles.filter((r)=>r.isHidden).length;const authorCnt=getMergedAuthorsForRolesView().length;const busy=state.rolesScanning||state.rolesBatchBusy;controlsEl.innerHTML=`
      <div class="lmh-btn-row">
        <button type="button" class="lmh-btn primary flex1" id="rl-scan" ${busy ? 'disabled' : ''}>${ico('scan')}<span>${state.rolesScanning ? '扫描中...' : '扫描全部收藏'}</span></button>
        <button type="button" class="lmh-btn sky" id="rl-sync-new" ${busy ? 'disabled' : ''}>${ico('refresh')}<span>同步新卡</span></button>
      </div>
      <div class="lmh-cat-grid-3">
        <button type="button" class="lmh-cat-chip ${state.rolesTab === 'all' ? 'active' : ''}" data-rt="all">
          <span class="lmh-cat-num">${state.roles.length}</span>
          <span class="lmh-cat-lbl">全部收藏</span>
        </button>
        <button type="button" class="lmh-cat-chip ${state.rolesTab === 'authors' ? 'active' : ''}" data-rt="authors">
          <span class="lmh-cat-num">${authorCnt}</span>
          <span class="lmh-cat-lbl">按作者</span>
        </button>
        <button type="button" class="lmh-cat-chip ${state.rolesTab === 'hidden' ? 'active' : ''}" data-rt="hidden">
          <span class="lmh-cat-num">${hidCnt}</span>
          <span class="lmh-cat-lbl">已隐藏</span>
        </button>
      </div>
      <input type="search" class="lmh-input" id="rl-q" placeholder="搜索角色名 / 作者 / UID / 标签，多标签空格隔开..." value="${escHtml(state.rolesSearch)}">
      ${state.rolesTab === 'authors' ? '<div class="lmh-au-batch-grid" id="rl-au-batch-bar"></div>' : ''}
    `;controlsEl.querySelector('#rl-scan').onclick=()=>void scanCollectedRoles(false);controlsEl.querySelector('#rl-sync-new').onclick=()=>void scanCollectedRoles(true);controlsEl.querySelectorAll('[data-rt]').forEach((b)=>{b.onclick=()=>{state.rolesTab=b.dataset.rt;renderRolesView();};});bindSearchInputWithIme(controlsEl.querySelector('#rl-q'),(val)=>{state.rolesSearch=val;renderRolesListOnly();});if(state.rolesTab==='authors')renderRolesControlsBatchOnly();renderRolesListOnly();}
function renderScenarioExpandBlockHtml(cid){const isLoading=state.rolesLoadingScenarios.has(cid);const list=state.scenariosByChar.get(cid);if(isLoading||!list){return'<div class="lmh-sc-box"><div style="text-align:center;font-size:11px;color:#557CAB;padding:8px;">正在读取开场白列表...</div></div>';}
if(!list.length){return'<div class="lmh-sc-box"><div style="text-align:center;font-size:11px;color:#9C9694;padding:8px;">暂无开场白信息，可点右侧「详情页」查看</div></div>';}
return`
      <div class="lmh-sc-box">
        ${list.map((sc, idx) => `
          <div class="lmh-sc-item">
            <div class="lmh-row between" style="flex-wrap:nowrap;gap:6px;">
              <span class="lmh-line1" style="font-size:11.5px;font-weight:800;color:#3E3431;">${idx + 1}. ${escHtml(sc.title)}</span>
              <span class="lmh-pill ${sc.storyId ? 'public' : 'unknown'}" style="flex:0 0 auto;">${sc.storyId ? '已聊' : '未聊'}</span>
            </div>
            ${sc.description ? `<div class="lmh-line1" style="font-size:10.5px;color:#766E6B;">${escHtml(sc.description)}</div>` : ''}
            ${sc.tagSet.length ? `<div class="lmh-tag-row">${sc.tagSet.map((t) => `<span class="lmh-tag-chip">#${escHtml(t)}</span>`).join('')}</div>` : ''}
            <div style="display:flex;justify-content:flex-end;gap:5px;margin-top:2px;">
              <button type="button" class="lmh-jump-link is-solid" data-sc-go="1" data-cid="${escHtml(cid)}" data-scid="${escHtml(sc.id)}">${ico('link')}<span>去对话</span></button>
            </div>
          </div>
        `).join('')}
      </div>
    `;}
function renderRolesListOnly(){const rawQ=state.rolesSearch.trim();const terms=rawQ.toLowerCase().split(/\s+/).filter(Boolean);const matchTerms=(haystack)=>!terms.length||terms.every((t)=>haystack.includes(t.replace(/^#/,'')));
if(state.rolesTab==='authors'){const allAuthors=getMergedAuthorsForRolesView();const authors=allAuthors.filter((a)=>{if(!terms.length)return true;const works=state.authorWorksCache.get(a.uid)||[];const workHay=works.map((w)=>`${w.name} ${w.characterId} ${(w.tagSet || []).join(' ')}`).join(' ');return matchTerms(`${a.nickName} ${a.uid} ${workHay}`.toLowerCase());});const directUidBanner=(/^\d{8,}$/.test(rawQ)&&!allAuthors.some((a)=>a.uid===rawQ))?`
        <div class="lmh-card" style="padding:8px 11px;flex-direction:row;align-items:center;justify-content:space-between;">
          <span style="font-size:11.5px;font-weight:700;color:#4A71A3;">查询作者主页（${escHtml(rawQ)}）</span>
          <button type="button" class="lmh-jump-link is-solid" id="rl-au-direct-uid">查看全部作品</button>
        </div>
      `:'';const authorsHtml=authors.length?authors.map((a)=>{const uid=a.uid;const open=state.authorExpandedUids.has(uid);const loading=state.authorLoadingUids.has(uid);const works=state.authorWorksCache.get(uid);const filteredWorks=works?works.filter((w)=>{if(!terms.length)return true;if(matchTerms(`${a.nickName} ${uid}`.toLowerCase()))return true;return matchTerms(`${w.name} ${w.characterId} ${w.categoryDesc} ${(w.tagSet || []).join(' ')} ${w.introduction}`.toLowerCase());}):[];const profileUrl=`${location.origin}/profile/${encodeURIComponent(uid)}`;return`
          <div class="lmh-card" data-au-card="${escHtml(uid)}">
            <div class="lmh-card-head" style="align-items:center;cursor:pointer;" data-au-tgl="${escHtml(uid)}">
              ${a.avatarUrl ? `<img class="lmh-acc-avatar" style="width:36px;height:36px;flex-basis:36px;" src="${escHtml(a.avatarUrl)}" loading="lazy">` : `<div class="lmh-acc-avatar-ph" style="width:36px;height:36px;flex-basis:36px;font-size:13px;">${escHtml(a.nickName.slice(0, 1))}</div>`}
              <div class="lmh-card-body">
                <div class="lmh-row" style="gap:5px;flex-wrap:wrap;">
                  <span class="lmh-card-title lmh-line1">${escHtml(a.nickName)}</span>
                  ${a.pinned ? '<span class="lmh-pin-pill">置顶</span>' : ''}
                  ${a.creatorLevel ? `<span class="lmh-pill ice">Lv.${a.creatorLevel}</span>` : ''}
                  ${a.followed ? '<span class="lmh-pill public">已关注</span>' : ''}
                </div>
                <div class="lmh-card-meta">
                  <button type="button" class="lmh-uid-pill" data-uid-act="${escHtml(uid)}" data-uname="${escHtml(a.nickName)}" title="点击打开作者 UID 操作">UID</button>
                  ${works ? `<span>· 作品 ${works.length}</span>` : ''}
                </div>
              </div>
            </div>

            <div class="lmh-card-footer">
              <button type="button" class="lmh-jump-link ${open ? 'is-solid' : ''}" data-au-tgl="${escHtml(uid)}">${ico('spark')}<span>${open ? '收起作品' : '展开作品'}</span></button>
              <button type="button" class="lmh-jump-link ${a.pinned ? 'is-pinned' : 'secondary'}" data-au-pin="${escHtml(uid)}">${ico('pin')}<span>${a.pinned ? '已置顶' : '置顶'}</span></button>
              <button type="button" class="lmh-jump-link secondary" data-au-ref="${escHtml(uid)}" ${loading ? 'disabled' : ''}>${ico('refresh')}<span>刷新</span></button>
              <a class="lmh-jump-link secondary" href="${escHtml(profileUrl)}" target="_blank" rel="noopener" style="margin-left:auto;">${ico('link')}<span>主页</span></a>
            </div>

            ${open ? `
              <div class="lmh-subbox">
                ${loading || !works ? '<div style="text-align:center;font-size:11px;color:#557CAB;padding:12px;">正在拉取作者主页全部作品...</div>' : (
                  !filteredWorks.length ? '<div style="text-align:center;font-size:11px;color:#9C9694;padding:10px;">该作者主页暂无公开作品</div>' : filteredWorks.map((w) => {
                    const isSel = !w.collected && state.authorSelectedWorks.has(w.characterId);
                    const scOpen = state.rolesExpandedScenarios.has(w.characterId);
                    const scCached = state.scenariosByChar.get(w.characterId);
                    return `
                      <div class="lmh-entry-row ${isSel ? 'is-selected' : ''}" data-rl-card="${escHtml(w.characterId)}">
                        <div class="lmh-card-head" style="align-items:center;">
                          ${!w.collected ? `<input type="checkbox" class="lmh-entry-chk" data-au-wchk="${escHtml(w.characterId)}" ${isSel ? 'checked' : ''} title="勾选以批量收藏">` : ''}
                          ${w.avatar ? `<img class="lmh-acc-avatar" style="width:34px;height:34px;flex-basis:34px;" src="${escHtml(w.avatar)}" loading="lazy">` : `<div class="lmh-acc-avatar-ph" style="width:34px;height:34px;flex-basis:34px;font-size:12px;">${escHtml(w.name.slice(0, 1))}</div>`}
                          <div class="lmh-card-body">
                            <div class="lmh-row between" style="flex-wrap:nowrap;gap:4px;">
                              <span class="lmh-card-title lmh-line1" style="font-size:12px;">${escHtml(w.name)}</span>
                              <span style="display:inline-flex;align-items:center;gap:4px;flex:0 0 auto;">
                                <span class="lmh-pill ${w.collected ? 'public' : 'unknown'}">${w.collected ? '已收藏' : '未收藏'}</span>
                                <button type="button" class="lmh-star-btn ${w.collected ? 'is-on' : ''} ${state.starAnimIds.has(w.characterId) ? 'is-pop' : ''}" data-au-star="1" data-uid="${escHtml(uid)}" data-cid="${escHtml(w.characterId)}" title="${w.collected ? '点击取消收藏' : '点击收藏'}">${ico(w.collected ? 'starOn' : 'starOff')}${state.starAnimIds.has(w.characterId) ? renderStarSparksHtml() : ''}</button>
                              </span>
                            </div>
                            ${w.tagSet.length ? `<div class="lmh-tag-row">${w.tagSet.map((t) => `<span class="lmh-tag-chip">#${escHtml(t)}</span>`).join('')}</div>` : ''}
                          </div>
                        </div>
                        <div class="lmh-card-footer" style="padding-top:5px;">
                          <button type="button" class="lmh-jump-link ${scOpen ? 'is-solid' : ''}" data-rl-sc="${escHtml(w.characterId)}">${scOpen ? '▾ 收起开场白' : '▸ 展开开场白'}${scCached ? ` (${scCached.length})` : ''}</button>
                          <a class="lmh-jump-link secondary" href="${escHtml(`${location.origin}/home?detail=${w.characterId}`)}" style="margin-left:auto;">${ico('link')}<span>详情页</span></a>
                        </div>
                        ${scOpen ? renderScenarioExpandBlockHtml(w.characterId) : ''}
                      </div>
                    `;
                  }).join('')
                )}
              </div>
            ` : ''}
          </div>
        `;}).join(''):(!directUidBanner?'<div class="lmh-empty">暂无作者记录，可点上方「扫描全部收藏」，或在搜索框直接输入作者 UID 查询。</div>':'');listEl.innerHTML=directUidBanner+authorsHtml;restoreListAnchor();listEl.querySelector('#rl-au-direct-uid')?.addEventListener('click',async()=>{const uid=rawQ;if(!state.authorCustomUids.includes(uid))state.authorCustomUids.unshift(uid);state.rolesSearch='';state.authorExpandedUids.add(uid);renderRolesView();await ensureAuthorWorksLoaded(uid,true);});listEl.querySelectorAll('[data-uid-act]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();openAuthorUidActionModal({uid:b.dataset.uidAct,nickName:b.dataset.uname||''});};});listEl.querySelectorAll('[data-au-tgl]').forEach((el)=>{el.onclick=(e)=>{if(e.target.closest('[data-uid-act]'))return;e.stopPropagation();const uid=el.dataset.auTgl;pinListAnchor('data-au-card',uid);if(state.authorExpandedUids.has(uid)){state.authorExpandedUids.delete(uid);const works=state.authorWorksCache.get(uid)||[];works.forEach((w)=>state.authorSelectedWorks.delete(w.characterId));renderRolesControlsBatchOnly();renderRolesListOnly();}else{state.authorExpandedUids.add(uid);renderRolesControlsBatchOnly();renderRolesListOnly();void ensureAuthorWorksLoaded(uid,false);}
};});listEl.querySelectorAll('[data-au-pin]').forEach((b)=>{b.onclick=async()=>{const uid=b.dataset.auPin;const idx=state.authorPinnedUids.indexOf(uid);if(idx>=0)state.authorPinnedUids.splice(idx,1);else state.authorPinnedUids.unshift(uid);await saveAllStateNow();renderRolesListOnly();};});listEl.querySelectorAll('[data-au-ref]').forEach((b)=>{b.onclick=async()=>{const uid=b.dataset.auRef;const prevCnt=(state.authorWorksCache.get(uid)||[]).length;pinListAnchor('data-au-card',uid);state.authorExpandedUids.add(uid);const works=await ensureAuthorWorksLoaded(uid,true);const diff=prevCnt>0?works.length-prevCnt:0;showToast(diff>0?`已刷新：共 ${works.length} 个作品（新增 ${diff} 个）`:`已刷新作者主页：共 ${works.length} 个作品`,'ok');};});listEl.querySelectorAll('[data-au-wchk]').forEach((c)=>{c.onchange=()=>{const cid=c.dataset.auWchk;if(c.checked)state.authorSelectedWorks.add(cid);else state.authorSelectedWorks.delete(cid);c.closest('.lmh-entry-row')?.classList.toggle('is-selected',c.checked);renderRolesControlsBatchOnly();};});listEl.querySelectorAll('[data-au-star]').forEach((b)=>{b.onclick=async()=>{const uid=b.dataset.uid,cid=b.dataset.cid;const w=(state.authorWorksCache.get(uid)||[]).find((x)=>x.characterId===cid);if(!w)return;const next=!w.collected;pinListAnchor('data-rl-card',cid);b.disabled=true;const ok=await toggleRoleCollectState(w,next);if(ok){if(next)triggerCardStarAnim(cid);showToast(next?`已收藏「${w.name}」`:`已取消收藏「${w.name}」`,'ok');}
renderRolesView();};});bindRolesScenarioButtons();return;}
const list=state.roles.filter((r)=>{if(state.rolesTab==='hidden'&&!r.isHidden)return false;const hay=`${r.name} ${r.characterId} ${r.creatorNickName || ''} ${r.creatorUid || ''} ${r.categoryDesc || ''} ${(r.tagSet || []).join(' ')} ${r.introduction || ''}`.toLowerCase();return matchTerms(hay);});if(!list.length){listEl.innerHTML=`<div class="lmh-empty">${state.rolesTab === 'hidden' ? '当前没有检测到已隐藏角色卡。' : '暂无收藏角色，请点击上方「扫描全部收藏」。'}</div>`;return;}
listEl.innerHTML=list.map((r)=>{const cid=r.characterId;const scOpen=state.rolesExpandedScenarios.has(cid);const scCached=state.scenariosByChar.get(cid);const tags=normalizeRoleTagList(r.tagSet,r.categoryDesc);const detailUrl=`${location.origin}/home?detail=${cid}`;return`
        <div class="lmh-card" data-rl-card="${escHtml(cid)}">
          <div class="lmh-card-head">
            ${r.avatar ? `<img class="lmh-acc-avatar" src="${escHtml(r.avatar)}" loading="lazy">` : `<div class="lmh-acc-avatar-ph">${escHtml(r.name.slice(0, 1))}</div>`}
            <div class="lmh-card-body">
              <div class="lmh-row between" style="flex-wrap:nowrap;gap:4px;">
                <span class="lmh-card-title lmh-line1">${escHtml(r.name)}</span>
                <span style="display:inline-flex;align-items:center;gap:4px;flex:0 0 auto;">
                  <span class="lmh-pill ${r.isHidden ? 'hidden' : 'public'}">${r.isHidden ? '隐藏' : '公开'}</span>
                  <button type="button" class="lmh-star-btn is-on ${state.starAnimIds.has(cid) ? 'is-pop' : ''}" data-rl-star="${escHtml(cid)}" title="点击取消收藏">${ico('starOn')}${state.starAnimIds.has(cid) ? renderStarSparksHtml() : ''}</button>
                </span>
              </div>
              <div class="lmh-card-meta">
                <span>${escHtml(r.creatorNickName || '未知作者')}</span>
                ${r.creatorUid ? `<button type="button" class="lmh-uid-pill" data-uid-act="${escHtml(r.creatorUid)}" data-uname="${escHtml(r.creatorNickName || '')}" title="点击打开作者 UID 操作">UID</button>` : ''}
              </div>
              ${tags.length ? `<div class="lmh-tag-row">${tags.map((t) => `<span class="lmh-tag-chip">#${escHtml(t)}</span>`).join('')}</div>` : ''}
            </div>
          </div>
          <div class="lmh-card-footer">
            <button type="button" class="lmh-jump-link ${scOpen ? 'is-solid' : ''}" data-rl-sc="${escHtml(cid)}">${scOpen ? '▾ 收起开场白' : '▸ 展开开场白'}${scCached ? ` (${scCached.length})` : ''}</button>
            <a class="lmh-jump-link secondary" href="${escHtml(detailUrl)}" style="margin-left:auto;">${ico('link')}<span>详情页</span></a>
          </div>
          ${scOpen ? renderScenarioExpandBlockHtml(cid) : ''}
        </div>
      `;}).join('');restoreListAnchor();listEl.querySelectorAll('[data-uid-act]').forEach((b)=>{b.onclick=()=>openAuthorUidActionModal({uid:b.dataset.uidAct,nickName:b.dataset.uname||''});});listEl.querySelectorAll('[data-rl-star]').forEach((b)=>{b.onclick=async()=>{const cid=b.dataset.rlStar,r=state.roles.find((x)=>x.characterId===cid);if(!r||!W.confirm(`确认取消收藏角色「${r.name}」吗？`))return;const ok=await toggleRoleCollectState(r,false);if(ok){showToast(`已取消收藏「${r.name}」`,'ok');renderRolesView();}
};});bindRolesScenarioButtons();}
function bindRolesScenarioButtons(){listEl.querySelectorAll('[data-rl-sc]').forEach((b)=>{b.onclick=()=>{const cid=b.dataset.rlSc;pinListAnchor('data-rl-card',cid);if(state.rolesExpandedScenarios.has(cid)){state.rolesExpandedScenarios.delete(cid);renderRolesListOnly();}
else{state.rolesExpandedScenarios.add(cid);renderRolesListOnly();void ensureCharacterScenariosLoaded(cid,false);}
};});listEl.querySelectorAll('[data-sc-go]').forEach((b)=>{b.onclick=()=>{const cid=b.dataset.cid||'',scId=b.dataset.scid||'';const sc=(state.scenariosByChar.get(cid)||[]).find((x)=>x.id===scId);void openScenarioConversation(cid,sc||{id:scId,title:'新对话'});};});}
function renderMasksView(){listEl.classList.remove('is-home');controlsEl.innerHTML=`
      <div class="lmh-cat-grid-2">
        <button type="button" class="lmh-btn primary" id="mk-sync" ${state.maskBusy ? 'disabled' : ''}>${ico('refresh')}<span>${state.maskBusy ? '同步归类中...' : '存入面具库'}</span></button>
        <button type="button" class="lmh-btn sky" id="mk-new">${ico('plus')}<span>新建面具</span></button>
      </div>
      <div class="lmh-toggle-pair">
        <div class="lmh-toggle-box"><span>更换后自动刷新</span><button type="button" class="lmh-mini-switch ${state.maskAutoRefreshAfterSwitch ? 'is-on' : ''}" id="mk-ar"></button></div>
        <div class="lmh-toggle-box"><span>自动切换到绑定面具</span><button type="button" class="lmh-mini-switch ${state.maskAutoSwitchBound ? 'is-on' : ''}" id="mk-as"></button></div>
      </div>
      <input type="search" class="lmh-input" id="mk-q" placeholder="搜角色、开场白、备注、称呼或设定关键词..." value="${escHtml(state.maskSearch)}">
      <input type="file" id="mk-imp-f" accept=".json" hidden>
    `;controlsEl.querySelector('#mk-sync').onclick=()=>void syncMasksFromCloud(false);controlsEl.querySelector('#mk-new').onclick=()=>openMaskEditorModal(null,false,getActiveStoryContext()?.characterId||'');controlsEl.querySelector('#mk-ar').onclick=()=>{state.maskAutoRefreshAfterSwitch=!state.maskAutoRefreshAfterSwitch;scheduleSaveAll();renderMasksView();};controlsEl.querySelector('#mk-as').onclick=()=>{state.maskAutoSwitchBound=!state.maskAutoSwitchBound;scheduleSaveAll();renderMasksView();};bindSearchInputWithIme(controlsEl.querySelector('#mk-q'),(val)=>{state.maskSearch=val;renderMasksListOnly();});controlsEl.querySelector('#mk-imp-f').onchange=(e)=>{if(e.target.files?.[0])void importMasksJsonFile(e.target.files[0]);e.target.value='';};renderMasksListOnly();}
function renderMasksListOnly(){const q=state.maskSearch.trim().toLowerCase();const matchQ=(m)=>!q||`${m.appellation} ${m.remark} ${m.identityDesc} ${m.characterName} ${m.scenarioTitle}`.toLowerCase().includes(q);const ctx=getActiveStoryContext();const knownRoles=getAllKnownRolesForMasks();const sharedList=state.maskSharedLibrary.filter(matchQ);const stagingList=state.maskLibrary.filter((m)=>!m.characterId&&matchQ(m));const roleGroups=new Map();const ensureRoleGroup=(cid,fallbackName='')=>{if(!roleGroups.has(cid)){const rh=knownRoles.find((r)=>r.characterId===cid);roleGroups.set(cid,{cid,title:rh?.name||fallbackName||`角色 ${cid}`,avatar:rh?.avatar||'',items:[],});}
return roleGroups.get(cid);};if(ctx?.characterId&&!q)ensureRoleGroup(ctx.characterId);for(const m of state.maskLibrary.filter((x)=>x.characterId&&matchQ(x))){ensureRoleGroup(m.characterId,m.characterName).items.push(m);}
const sortedRoles=[...roleGroups.values()].sort((a,b)=>{if(ctx?.characterId===a.cid)return-1;if(ctx?.characterId===b.cid)return 1;return a.title.localeCompare(b.title,'zh-CN');});const renderMaskCard=(m,isShared=false,scenarioStoryId='')=>{const targetSid=scenarioStoryId||(ctx?.characterId===m.characterId?ctx.storyId:'');const activeCloudId=targetSid?(state.maskStoryCurrentMaskMap[targetSid]||(ctx?.storyId===targetSid?state.maskCurrentCloudId:'')):state.maskCurrentCloudId;const isCur=Boolean(!isShared&&m.cloudMaskId&&activeCloudId&&m.cloudMaskId===activeCloudId);const isBound=Boolean(!isShared&&m.characterId&&((m.scenarioId&&state.maskScenarioBindings[`${m.characterId}::${m.scenarioId}`]===m.id)||state.maskRoleBindings[m.characterId]===m.id
));return`
        <div class="lmh-entry-row" style="${isCur ? 'border-color:#84A9D6;background:#EDF5FD;' : ''}">
          <div class="lmh-row between" style="flex-wrap:nowrap;gap:6px;">
            <span class="lmh-line1" style="font-size:12.5px;font-weight:800;color:#3E3431;">${escHtml(getMaskTitle(m))} <span style="font-size:10px;color:#7A8CA2;font-weight:600;">(${GENDER_LABELS[m.gender] || '女'})</span></span>
            <span style="display:inline-flex;gap:4px;flex:0 0 auto;">
              ${isCur ? '<span class="lmh-pill public">使用中</span>' : ''}
              ${isBound && !isCur ? '<span class="lmh-pill ice">已绑</span>' : ''}
              <span class="lmh-pill ice">${m.identityDesc.length}/2000字</span>
            </span>
          </div>
          <div class="lmh-line1" style="font-size:10.5px;color:#766E6B;">${escHtml(m.identityDesc || '（无身份认知正文）')}</div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin-top:2px;">
            ${isShared
              ? `<button type="button" class="lmh-jump-link is-solid" data-sh-app="${escHtml(m.id)}">派生并应用</button>
                 <button type="button" class="lmh-jump-link secondary" data-sh-dup="${escHtml(m.id)}">复制副本</button>`
              : `<button type="button" class="lmh-jump-link ${isCur ? 'secondary' : 'is-solid'}" data-m-app="${escHtml(m.id)}" data-m-sid="${escHtml(targetSid)}" ${isCur ? 'disabled' : ''}>${isCur ? '✓ 使用中' : (targetSid ? '切换并应用' : '同步')}</button>
                 <button type="button" class="lmh-jump-link secondary" data-m-ed="${escHtml(m.id)}" data-sh="0">${ico('edit')}<span>编辑</span></button>
                 <button type="button" class="lmh-jump-link secondary" data-m-tosh="${escHtml(m.id)}">存为母本</button>
                 <button type="button" class="lmh-jump-link secondary" data-m-dup="${escHtml(m.id)}">复制</button>
                 <button type="button" class="lmh-jump-link secondary" data-m-asg="${escHtml(m.id)}">归类</button>`}
            ${isShared ? `<button type="button" class="lmh-jump-link secondary" data-m-ed="${escHtml(m.id)}" data-sh="1">${ico('edit')}<span>编辑</span></button>` : ''}
            <button type="button" class="lmh-jump-link danger-soft" data-m-del="${escHtml(m.id)}" data-sh="${isShared ? '1' : '0'}" style="margin-left:auto;" title="删除">${ico('trash')}</button>
          </div>
        </div>
      `;};const blocks=[];blocks.push(`
      <div style="display:flex;flex-direction:column;gap:6px;">
        <div class="lmh-group-bar" id="mg-sh-bar">
          <div style="display:inline-flex;align-items:center;gap:6px;">
            <span style="font-size:12.5px;font-weight:800;color:#3E3431;">${state.maskSharedOpen ? '▾' : '▸'} 共享面具</span>
            <button type="button" class="lmh-help-q" id="q-sh" title="切换账号后依旧保留的面具母本。跨号应用、复制时会派生独立副本给当前账号，母本留在原位永不消失。">?</button>
            <span style="font-size:10.5px;color:#8A96A6;">跨账号母本 · ${sharedList.length} 个</span>
          </div>
          <button type="button" class="lmh-mini-add" id="mg-sh-new">+ 新建母本</button>
        </div>
        ${state.maskSharedOpen ? `<div class="lmh-subbox">${sharedList.length ? sharedList.map((m) => renderMaskCard(m, true)).join('') : '<div style="font-size:11px;color:#9C9694;text-align:center;padding:8px;">暂无共享母本</div>'}</div>` : ''}
      </div>
    `);blocks.push(`
      <div style="display:flex;flex-direction:column;gap:6px;">
        <div class="lmh-group-bar" id="mg-st-bar">
          <div style="display:inline-flex;align-items:center;gap:6px;">
            <span style="font-size:12.5px;font-weight:800;color:#3E3431;">${state.maskStagingOpen ? '▾' : '▸'} 面具暂存处</span>
            <button type="button" class="lmh-help-q" id="q-st" title="面具的缓冲区。未归类的新面具或点「复制」生成的副本会先放在这里，编辑好可点「归类」移入角色/开场白。">?</button>
            <span style="font-size:10.5px;color:#8A96A6;">预设 · 未分类</span>
          </div>
          <div style="display:inline-flex;align-items:center;gap:6px;">
            <span class="lmh-menu-badge">${stagingList.length} 个</span>
            <button type="button" class="lmh-mini-add" id="mg-st-new">+ 新建</button>
          </div>
        </div>
        ${state.maskStagingOpen ? `<div class="lmh-subbox">${stagingList.length ? stagingList.map((m) => renderMaskCard(m, false)).join('') : '<div style="font-size:11px;color:#9C9694;text-align:center;padding:8px;">暂存处为空</div>'}</div>` : ''}
      </div>
    `);
for(const g of sortedRoles){const charOpen=state.maskExpandedGroups.has(g.cid);const charLoading=state.maskLoadingChars.has(g.cid);const cachedSc=Array.isArray(state.maskScenarioCache[g.cid])?state.maskScenarioCache[g.cid]:[];const scMap=new Map();for(const sc of cachedSc){scMap.set(sc.id,{id:sc.id,title:sc.title,storyId:sc.storyId||'',items:[]});}
const unassignedItems=[];for(const m of g.items){if(m.scenarioId){if(!scMap.has(m.scenarioId))scMap.set(m.scenarioId,{id:m.scenarioId,title:m.scenarioTitle||`开场白 ${m.scenarioId}`,storyId:'',items:[]});scMap.get(m.scenarioId).items.push(m);}else{unassignedItems.push(m);}
}
const scGroups=[...scMap.values()];if(unassignedItems.length||!scGroups.length){scGroups.push({id:'__common__',title:scGroups.length?'角色通用（未指定开场白）':'默认开场白 / 角色通用',storyId:(ctx?.characterId===g.cid?ctx.storyId:(knownRoles.find((r)=>r.characterId===g.cid)?.storyId||'')),items:unassignedItems,});}
const scDisplayCount=cachedSc.length||scGroups.filter((x)=>x.id!=='__common__').length||1;blocks.push(`
        <div class="lmh-mk-char-wrap" data-mk-char-card="${escHtml(g.cid)}">
          <div class="lmh-mk-char-head" data-rg="${escHtml(g.cid)}">
            <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
              <span style="color:#6E94C4;font-size:11px;flex:0 0 auto;">${charOpen ? '▾' : '▸'}</span>
              ${g.avatar ? `<img class="lmh-acc-avatar" style="width:32px;height:32px;flex-basis:32px;" src="${escHtml(g.avatar)}" loading="lazy">` : `<div class="lmh-acc-avatar-ph" style="width:32px;height:32px;flex-basis:32px;font-size:12px;">${escHtml(g.title.slice(0, 1))}</div>`}
              <div style="min-width:0;flex:1;">
                <div class="lmh-line1" style="font-size:13px;font-weight:850;color:#3E3431;">${escHtml(g.title)}</div>
                <div style="font-size:10px;color:#8A96A6;">${scDisplayCount} 个开场白 · ${g.items.length} 个人设</div>
              </div>
            </div>
            <div style="display:inline-flex;align-items:center;gap:5px;flex:0 0 auto;">
              ${!g.cid.startsWith('grp_') ? `<button type="button" class="lmh-mini-add" data-rg-ref="${escHtml(g.cid)}" title="刷新该角色的开场白与绑定状态">${ico('refresh')}</button>` : ''}
              <span class="lmh-menu-badge">${g.items.length} 个</span>
              <button type="button" class="lmh-mini-add" data-rg-new="${escHtml(g.cid)}">+ 新建</button>
            </div>
          </div>

          ${charOpen ? `
            <div class="lmh-subbox" style="margin-top:0;">
              ${charLoading ? '<div style="text-align:center;font-size:11px;color:#557CAB;padding:8px;">正在读取该角色的开场白...</div>' : ''}
              ${scGroups.map((sc) => {
                const scKey = `${g.cid}::${sc.id}`;
                const scOpen = state.maskExpandedScenarios.has(scKey);
                const curWbNo = sc.storyId ? (state.maskStoryWbMap[sc.storyId] || (ctx?.storyId === sc.storyId ? state.wbCurrentStoryWbNo : '')) : '';
                return `
                  <div class="lmh-mk-sc-wrap">
                    <div class="lmh-mk-sc-head" data-mk-sc="${escHtml(scKey)}">
                      <span class="lmh-line1" style="font-size:12px;font-weight:800;color:#3E5F8A;">${scOpen ? '▾' : '▸'} ${escHtml(sc.title)}</span>
                      <div style="display:inline-flex;align-items:center;gap:5px;flex:0 0 auto;">
                        <span class="lmh-menu-badge">${sc.items.length}</span>
                        <button type="button" class="lmh-mini-add" data-sc-new="1" data-cid="${escHtml(g.cid)}" data-scid="${escHtml(sc.id === '__common__' ? '' : sc.id)}" data-sctitle="${escHtml(sc.id === '__common__' ? '' : sc.title)}">+ 新建</button>
                      </div>
                    </div>
                    ${scOpen ? `
                      <div class="lmh-mk-wb-bar">
                        <span style="font-weight:750;white-space:nowrap;">${ico('book')} 世界书</span>
                        ${sc.storyId ? `
                          <select class="lmh-mk-wb-sel" data-mk-wbsel="${escHtml(sc.storyId)}">
                            <option value="">不绑定世界书</option>
                            ${state.wbList.map((w) => `<option value="${escHtml(w.wbNo)}" ${String(w.wbNo) === curWbNo ? 'selected' : ''}>${escHtml(w.name)}</option>`).join('')}
                            ${curWbNo && !state.wbList.some((w) => String(w.wbNo) === curWbNo) ? `<option value="${escHtml(curWbNo)}" selected>已绑 (${escHtml(curWbNo.slice(-6))})</option>` : ''}
                          </select>
                          <a class="lmh-jump-link secondary" href="${escHtml(`${location.origin}/story/${g.cid}/${sc.storyId}`)}">${ico('link')}<span>去对话</span></a>
                        ` : `
                          <span style="font-size:10px;color:#8A96A6;flex:1;">未开启对话，开启后可切换世界书</span>
                          ${sc.id !== '__common__' ? `<button type="button" class="lmh-jump-link is-solid" data-mk-start="1" data-cid="${escHtml(g.cid)}" data-scid="${escHtml(sc.id)}" data-sctitle="${escHtml(sc.title)}">${ico('link')}<span>开启对话</span></button>` : ''}
                        `}
                      </div>
                      ${sc.items.length ? sc.items.map((m) => renderMaskCard(m, false, sc.storyId)).join('') : '<div style="font-size:11px;color:#9C9694;text-align:center;padding:8px;">该开场白下暂无人设，点右上角「+ 新建」或从暂存处归类</div>'}
                    ` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          ` : ''}
        </div>
      `);}
listEl.innerHTML=blocks.join('');restoreListAnchor();listEl.querySelector('#q-sh').onclick=(e)=>{e.stopPropagation();showToast('共享面具：切换账号后依旧保留的跨号母本，应用或复制时派生独立副本，母本永不消失。','ok');};listEl.querySelector('#q-st').onclick=(e)=>{e.stopPropagation();showToast('面具暂存处：未归类的面具或复制的副本先放在这里，编辑好后点「归类」即可放进对应角色/开场白。','ok');};listEl.querySelector('#mg-sh-bar').onclick=(e)=>{if(!e.target.closest('button')){state.maskSharedOpen=!state.maskSharedOpen;renderMasksListOnly();}};listEl.querySelector('#mg-sh-new').onclick=(e)=>{e.stopPropagation();openMaskEditorModal(null,true);};listEl.querySelector('#mg-st-bar').onclick=(e)=>{if(!e.target.closest('button')){state.maskStagingOpen=!state.maskStagingOpen;renderMasksListOnly();}};listEl.querySelector('#mg-st-new').onclick=(e)=>{e.stopPropagation();openMaskEditorModal(null,false,'');};listEl.querySelectorAll('[data-rg]').forEach((el)=>{el.onclick=(e)=>{if(e.target.closest('button'))return;const cid=el.dataset.rg;pinListAnchor('data-mk-char-card',cid);if(state.maskExpandedGroups.has(cid)){state.maskExpandedGroups.delete(cid);renderMasksListOnly();}
else{state.maskExpandedGroups.add(cid);renderMasksListOnly();if(!state.wbList.length&&authToken)void syncAllWorldbooks(true);if(!cid.startsWith('grp_')&&!Array.isArray(state.maskScenarioCache[cid]))void ensureMaskRoleScenariosLoaded(cid,false);}
};});listEl.querySelectorAll('[data-rg-ref]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();const cid=b.dataset.rgRef;state.maskExpandedGroups.add(cid);void ensureMaskRoleScenariosLoaded(cid,true).then(()=>showToast('已刷新该角色的开场白与绑定状态','ok'));};});listEl.querySelectorAll('[data-mk-sc]').forEach((el)=>{el.onclick=(e)=>{if(e.target.closest('button'))return;const key=el.dataset.mkSc;if(state.maskExpandedScenarios.has(key))state.maskExpandedScenarios.delete(key);else state.maskExpandedScenarios.add(key);renderMasksListOnly();};});listEl.querySelectorAll('[data-rg-new]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();openMaskEditorModal(null,false,b.dataset.rgNew);};});listEl.querySelectorAll('[data-sc-new]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();openMaskEditorModal(null,false,b.dataset.cid||'',b.dataset.scid||'',b.dataset.sctitle||'');};});listEl.querySelectorAll('[data-mk-wbsel]').forEach((sel)=>{sel.onchange=()=>{const sid=sel.dataset.mkWbsel,wbNo=sel.value;const wbName=sel.options[sel.selectedIndex]?.textContent||'';void bindWorldbookForScenarioStory(sid,wbNo,wbNo?wbName:'');};});listEl.querySelectorAll('[data-mk-start]').forEach((b)=>{b.onclick=()=>{void openScenarioConversation(b.dataset.cid||'',{id:b.dataset.scid||'',title:b.dataset.sctitle||'新对话',storyId:''});};});listEl.querySelectorAll('[data-sh-app]').forEach((b)=>{b.onclick=()=>{const m=state.maskSharedLibrary.find((x)=>x.id===b.dataset.shApp);if(m)void spawnFromSharedMask(m,true);};});listEl.querySelectorAll('[data-sh-dup]').forEach((b)=>{b.onclick=()=>{const m=state.maskSharedLibrary.find((x)=>x.id===b.dataset.shDup);if(m)void spawnFromSharedMask(m,false);};});listEl.querySelectorAll('[data-m-app]').forEach((b)=>{b.onclick=()=>{const m=state.maskLibrary.find((x)=>x.id===b.dataset.mApp);if(m)void pushAndApplyLocalMask(m,{storyId:b.dataset.mSid||''});};});listEl.querySelectorAll('[data-m-asg]').forEach((b)=>{b.onclick=()=>{const m=state.maskLibrary.find((x)=>x.id===b.dataset.mAsg);if(m)openQuickAssignMaskRoleModal(m);};});listEl.querySelectorAll('[data-m-dup]').forEach((b)=>{b.onclick=async()=>{const m=state.maskLibrary.find((x)=>x.id===b.dataset.mDup);if(!m)return;state.maskLibrary.unshift(normalizeMaskRecord({...m,id:makeUid('msk'),cloudMaskId:'',characterId:'',characterName:'',scenarioId:'',scenarioTitle:'',remark:`${m.remark || m.appellation}_副本`.slice(0,30)}));state.maskStagingOpen=true;await saveAllStateNow();showToast('已复制副本到面具暂存处','ok');renderMasksListOnly();};});listEl.querySelectorAll('[data-m-tosh]').forEach((b)=>{b.onclick=async()=>{const m=state.maskLibrary.find((x)=>x.id===b.dataset.mTosh);if(!m)return;state.maskSharedLibrary.unshift(normalizeMaskRecord({...m,id:makeUid('shmsk'),cloudMaskId:'',characterId:'',characterName:'',scenarioId:'',scenarioTitle:''}));state.maskSharedOpen=true;await saveAllStateNow();showToast(`已存为共享母本「${getMaskTitle(m)}」`,'ok');renderMasksListOnly();};});listEl.querySelectorAll('[data-m-ed]').forEach((b)=>{b.onclick=()=>{const isSh=b.dataset.sh==='1',m=(isSh?state.maskSharedLibrary:state.maskLibrary).find((x)=>x.id===b.dataset.mEd);if(m)openMaskEditorModal(m,isSh);};});listEl.querySelectorAll('[data-m-del]').forEach((b)=>{b.onclick=async()=>{if(b.dataset.sh==='1'){state.maskSharedLibrary=state.maskSharedLibrary.filter((x)=>x.id!==b.dataset.mDel);await saveAllStateNow();showToast('已删除共享母本','ok');renderMasksListOnly();}
else{const m=state.maskLibrary.find((x)=>x.id===b.dataset.mDel);if(m)await deleteLocalOrCloudMask(m);}
};});}
function renderWorldbookView(){listEl.classList.remove('is-home');controlsEl.innerHTML=`
      <div class="lmh-cat-grid-2">
        <button type="button" class="lmh-cat-chip ${state.wbTab==='mine'?'active':''}" data-wbt="mine">
          <span class="lmh-cat-num">${state.wbMasterEntries.length + state.wbMasterBooks.length}</span>
          <span class="lmh-cat-lbl">我的世界书（母本）</span>
        </button>
        <button type="button" class="lmh-cat-chip ${state.wbTab==='all'?'active':''}" data-wbt="all">
          <span class="lmh-cat-num">${state.wbList.length}</span>
          <span class="lmh-cat-lbl">全部世界书</span>
        </button>
      </div>
      <div class="lmh-btn-row">
        ${state.wbTab === 'mine'
          ? `<button type="button" class="lmh-btn primary flex1 sm" id="wb-new-me">${ico('plus')}<span>新建常用母本条目</span></button>
             <button type="button" class="lmh-btn sky sm" id="wb-new-book">${ico('plus')}<span>新建世界书</span></button>`
          : `<button type="button" class="lmh-btn primary flex1 sm" id="wb-sync" ${state.wbBusy?'disabled':''}>${ico('refresh')}<span>${state.wbBusy?'刷新中...':'刷新列表'}</span></button>
             <button type="button" class="lmh-btn sky sm" id="wb-new-book">${ico('plus')}<span>新建世界书</span></button>
             <button type="button" class="lmh-btn sm" id="wb-snaps">快照 (${state.wbSnapshots.length})</button>`}
      </div>
      <div style="display:flex;align-items:center;gap:6px;">
        <input type="search" class="lmh-input" id="wb-q" placeholder="搜索世界书或条目名称..." value="${escHtml(state.wbSearch)}">
        <span style="display:inline-flex;align-items:center;gap:4px;font-size:10.5px;font-weight:750;color:#4E76A8;white-space:nowrap;"><span>容量护航</span><button type="button" class="lmh-mini-switch ${state.wbAutoGuard?'is-on':''}" id="wb-guard"></button></span>
      </div>
    `;controlsEl.querySelectorAll('[data-wbt]').forEach((b)=>{b.onclick=()=>{state.wbTab=b.dataset.wbt;renderWorldbookView();};});controlsEl.querySelector('#wb-sync')?.addEventListener('click',()=>void syncAllWorldbooks(false));controlsEl.querySelector('#wb-new-book')?.addEventListener('click',()=>openCreateNewWorldbookModal(null));controlsEl.querySelector('#wb-snaps')?.addEventListener('click',()=>openWbSnapshotsModal());controlsEl.querySelector('#wb-new-me')?.addEventListener('click',()=>{openWbEntryEditorModal({title:'新建常用母本条目',onSave:async(entry)=>{state.wbMasterEntries.unshift(entry);await saveAllStateNow();showToast(`已保存到「我的世界书」`,'ok');renderWorldbookView();},});});bindSearchInputWithIme(controlsEl.querySelector('#wb-q'),(val)=>{state.wbSearch=val;renderWorldbookListOnly();});controlsEl.querySelector('#wb-guard').onclick=()=>{state.wbAutoGuard=!state.wbAutoGuard;scheduleSaveAll();renderWorldbookView();};renderWorldbookListOnly();}
function renderWorldbookListOnly(){const q=state.wbSearch.trim().toLowerCase();const ctx=getActiveStoryContext();if(state.wbTab==='mine'){const mEntries=state.wbMasterEntries.filter((e)=>!q||`${e.name} ${e.content}`.toLowerCase().includes(q));const mBooks=state.wbMasterBooks.filter((b)=>!q||`${b.name} ${b.description}`.toLowerCase().includes(q));listEl.innerHTML=`
        <div class="lmh-card">
          <div class="lmh-row between"><span style="font-size:12.5px;font-weight:850;color:#3E3431;">常用母本条目（${mEntries.length}）</span><span style="font-size:10px;color:#8A96A6;">可一键复用到任意新/旧世界书</span></div>
          ${mEntries.length ? mEntries.map((e) => `
            <div class="lmh-entry-row">
              <div class="lmh-row between" style="flex-wrap:nowrap;gap:6px;">
                <span class="lmh-line1" style="font-size:12px;font-weight:800;color:#3E3431;">${escHtml(e.name)}</span>
                <span class="lmh-pill ice">${e.type===0?'常驻':'关键词'} · ${WB_POSITION_LABELS[e.position]||''} · 深度${e.depth} · 顺序${e.priority}</span>
              </div>
              <div class="lmh-line1" style="font-size:10.5px;color:#766E6B;">${escHtml(e.content)}</div>
              <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:2px;">
                <button type="button" class="lmh-jump-link" data-me-ins="${escHtml(e.localEntryId)}">复制到指定世界书</button>
                <button type="button" class="lmh-jump-link secondary" data-me-ed="${escHtml(e.localEntryId)}">编辑</button>
                <button type="button" class="lmh-jump-link danger-soft" data-me-del="${escHtml(e.localEntryId)}">删除</button>
              </div>
            </div>
          `).join('') : '<div style="font-size:11px;color:#9C9694;text-align:center;padding:10px;">暂无常用母本条目，可点上方「+ 新建常用母本条目」，或在全部世界书的条目上点「存为母本」。</div>'}
        </div>

        <div class="lmh-card">
          <div class="lmh-row between"><span style="font-size:12.5px;font-weight:850;color:#3E3431;">母本世界书（${mBooks.length}）</span><span style="font-size:10px;color:#8A96A6;">整本模板 · 点开看条目</span></div>
          ${mBooks.length ? mBooks.map((b) => {
            const open = state.wbExpandedMasterBookIds.has(b.localId);
            return `
              <div style="display:flex;flex-direction:column;gap:5px;">
                <div class="lmh-entry-row" style="cursor:pointer;" data-mb-tgl="${escHtml(b.localId)}">
                  <div class="lmh-row between">
                    <span style="font-size:12.5px;font-weight:800;color:#3E3431;">${open?'▾':'▸'} ${escHtml(b.name)}</span>
                    <span class="lmh-pill ice">${b.entries.length} 条</span>
                  </div>
                  <div style="display:flex;gap:5px;flex-wrap:wrap;">
                    <button type="button" class="lmh-jump-link" data-mb-new="${escHtml(b.localId)}">以此新建世界书</button>
                    <button type="button" class="lmh-jump-link danger-soft" data-mb-del="${escHtml(b.localId)}">删除母本</button>
                  </div>
                </div>
                ${open ? `<div class="lmh-subbox">${b.entries.map((e, i) => `<div class="lmh-entry-row"><div style="font-size:11.5px;font-weight:750;">${i+1}. ${escHtml(e.name)}</div><div class="lmh-line1" style="font-size:10.5px;color:#766E6B;">${escHtml(e.content)}</div></div>`).join('')}</div>` : ''}
              </div>
            `;
          }).join('') : '<div style="font-size:11px;color:#9C9694;text-align:center;padding:10px;">暂无整本母本世界书。</div>'}
        </div>
      `;listEl.querySelectorAll('[data-me-ins]').forEach((b)=>{b.onclick=()=>{const h=state.wbMasterEntries.find((x)=>x.localEntryId===b.dataset.meIns);if(h)openInsertMasterEntryModal(h);};});listEl.querySelectorAll('[data-me-ed]').forEach((b)=>{b.onclick=()=>{const idx=state.wbMasterEntries.findIndex((x)=>x.localEntryId===b.dataset.meEd);if(idx<0)return;openWbEntryEditorModal({entry:state.wbMasterEntries[idx],title:'编辑常用母本条目',onSave:async(next)=>{state.wbMasterEntries[idx]=next;await saveAllStateNow();renderWorldbookListOnly();},});};});listEl.querySelectorAll('[data-me-del]').forEach((b)=>{b.onclick=async()=>{state.wbMasterEntries=state.wbMasterEntries.filter((x)=>x.localEntryId!==b.dataset.meDel);await saveAllStateNow();renderWorldbookView();};});listEl.querySelectorAll('[data-mb-tgl]').forEach((el)=>{el.onclick=(e)=>{if(e.target.closest('button'))return;const id=el.dataset.mbTgl;if(state.wbExpandedMasterBookIds.has(id))state.wbExpandedMasterBookIds.delete(id);else state.wbExpandedMasterBookIds.add(id);renderWorldbookListOnly();};});listEl.querySelectorAll('[data-mb-new]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();const h=state.wbMasterBooks.find((x)=>x.localId===b.dataset.mbNew);if(h)openCreateNewWorldbookModal(h);};});listEl.querySelectorAll('[data-mb-del]').forEach((b)=>{b.onclick=async(e)=>{e.stopPropagation();state.wbMasterBooks=state.wbMasterBooks.filter((x)=>x.localId!==b.dataset.mbDel);await saveAllStateNow();renderWorldbookView();};});return;}
const filtered=state.wbList.filter((w)=>{if(!q)return true;const det=state.wbDetailCache.get(String(w.wbNo));const entTxt=det?det.entries.map((e)=>e.name).join(' '):'';return`${w.name} ${w.description || ''} ${entTxt}`.toLowerCase().includes(q);});if(!filtered.length){listEl.innerHTML='<div class="lmh-empty">暂无世界书，请点击上方「刷新列表」或「+ 新建世界书」。</div>';return;}
listEl.innerHTML=filtered.map((w)=>{const wbNo=String(w.wbNo);const isBound=wbNo===state.wbCurrentStoryWbNo;const isOpen=state.wbExpandedNos.has(wbNo);const isLoading=state.wbLoadingNos.has(wbNo);const isDirty=state.wbDirtyNos.has(wbNo);const det=state.wbDetailCache.get(wbNo);const diag=det?diagnoseWorldbook(det):null;const selSet=state.wbSelectedByNo.get(wbNo)||new Set();const validIds=det?new Set(det.entries.map((e)=>e.localEntryId)):new Set();const selCount=det?[...selSet].filter((id)=>validIds.has(id)).length:0;const allSelected=Boolean(det&&det.entries.length>0&&selCount===det.entries.length);return`
        <div class="lmh-card" style="${isBound ? 'border-color:#84A9D6;background:#F1F7FE;' : ''}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;cursor:pointer;" data-wb-tgl="${escHtml(wbNo)}">
            <span class="lmh-line1" style="font-size:13px;font-weight:850;color:#3E3431;">${isOpen ? '▾' : '▸'} ${escHtml(det ? det.name : w.name)}</span>
            <span style="display:inline-flex;gap:4px;flex:0 0 auto;">
              ${isDirty ? '<span class="lmh-pill warn">未保存</span>' : ''}
              ${isBound ? '<span class="lmh-pill public">当前已绑</span>' : ''}
              <span class="lmh-pill ice">${det ? det.entries.length : (w.entryCount ?? 0)} 条</span>
            </span>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;font-size:10px;color:#766E6B;">
            <span>上限：Token ${det ? det.tokenBudget : (w.tokenBudget ?? 10000)} · 条目 ${det ? det.activeEntries : (w.activeEntries ?? 20)} · 扫描深度 ${det ? det.scanDepth : (w.scanDepth ?? 2)}</span>
          </div>
          <div class="lmh-card-footer">
            <button type="button" class="lmh-jump-link ${isOpen ? 'is-solid' : ''}" data-wb-tgl="${escHtml(wbNo)}">${isOpen ? '收起条目' : '展开条目'}</button>
            ${ctx ? `<button type="button" class="lmh-jump-link secondary" data-wb-bind="${escHtml(wbNo)}" data-wb-nm="${escHtml(w.name)}">${isBound ? '取消绑定' : '应用到当前对话'}</button>` : ''}
            <button type="button" class="lmh-jump-link secondary" data-wb-tomb="${escHtml(wbNo)}">存为母本</button>
            <button type="button" class="lmh-jump-link danger-soft" data-wb-del="${escHtml(wbNo)}" data-wb-nm="${escHtml(det ? det.name : w.name)}" style="margin-left:auto;">${ico('trash')}<span>删除</span></button>
          </div>

          ${isOpen ? `
            <div class="lmh-subbox">
              ${isLoading || !det ? '<div style="text-align:center;font-size:11px;color:#557CAB;padding:12px;">正在读取条目明细...</div>' : `
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
                  <div><label style="font-size:10px;font-weight:750;color:#526174;">世界书名称</label><input type="text" class="lmh-input" style="height:27px;margin-top:2px;" data-wbf-n="${escHtml(wbNo)}" maxlength="20" value="${escHtml(det.name)}"></div>
                  <div><label style="font-size:10px;font-weight:750;color:#526174;">简介</label><input type="text" class="lmh-input" style="height:27px;margin-top:2px;" data-wbf-d="${escHtml(wbNo)}" maxlength="100" value="${escHtml(det.description)}"></div>
                </div>
                <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;">
                  <div><label style="font-size:10px;font-weight:750;color:#526174;">扫描深度</label><input type="number" class="lmh-input" style="height:26px;margin-top:2px;" data-wbf-sd="${escHtml(wbNo)}" min="1" max="10" value="${det.scanDepth}"></div>
                  <div><label style="font-size:10px;font-weight:750;color:#526174;">Token上限</label><input type="number" class="lmh-input" style="height:26px;margin-top:2px;" data-wbf-tb="${escHtml(wbNo)}" min="100" step="500" value="${det.tokenBudget}"></div>
                  <div><label style="font-size:10px;font-weight:750;color:#526174;">条目上限</label><input type="number" class="lmh-input" style="height:26px;margin-top:2px;" data-wbf-ae="${escHtml(wbNo)}" min="1" value="${det.activeEntries}"></div>
                </div>
                ${diag && diag.issues.length ? `
                  <div style="font-size:10px;color:#A84355;background:#FDF2F4;padding:6px 8px;border-radius:9px;display:flex;justify-content:space-between;align-items:center;gap:6px;">
                    <span>⚠ ${escHtml(diag.issues[0])}${diag.issues.length > 1 ? ` 等 ${diag.issues.length} 项` : ''}</span>
                    <button type="button" class="lmh-jump-link" data-wb-fix="${escHtml(wbNo)}">一键优化</button>
                  </div>
                ` : ''}
                <div class="lmh-btn-row">
                  <button type="button" class="lmh-btn primary sm flex1" data-wb-save="${escHtml(wbNo)}" ${state.wbBusy?'disabled':''}>${isDirty ? '保存修改 *' : '保存修改'}</button>
                  <button type="button" class="lmh-btn sky sm" data-wb-adde="${escHtml(wbNo)}">${ico('plus')}<span>新增条目</span></button>
                  <button type="button" class="lmh-btn sm" data-wb-imp="${escHtml(wbNo)}">导入</button>
                  <button type="button" class="lmh-btn sm" data-wb-exp="${escHtml(wbNo)}">导出</button>
                  <input type="file" data-wb-file="${escHtml(wbNo)}" accept=".json" hidden>
                </div>
                ${det.entries.length ? `
                  <div class="lm-wb-batch-bar">
                    <label class="lm-wb-chk-lbl">
                      <input type="checkbox" data-wb-selall="${escHtml(wbNo)}" ${allSelected ? 'checked' : ''}>
                      <span>全选${selCount ? `（已选 ${selCount}）` : ''}</span>
                    </label>
                    <div style="display:inline-flex;gap:4px;flex-wrap:wrap;">
                      <button type="button" class="lmh-jump-link secondary" data-wb-bme="${escHtml(wbNo)}" ${selCount ? '' : 'disabled'}>存入母本条目</button>
                      <button type="button" class="lmh-jump-link secondary" data-wb-bmb="${escHtml(wbNo)}" ${selCount ? '' : 'disabled'}>存为母本世界书</button>
                      <button type="button" class="lmh-jump-link" data-wb-bins="${escHtml(wbNo)}" ${selCount ? '' : 'disabled'}>加入指定世界书</button>
                    </div>
                  </div>
                ` : ''}
                ${det.entries.length ? det.entries.map((e, i) => {
                  const checked = selSet.has(e.localEntryId);
                  return `
                  <div class="lmh-entry-row ${checked ? 'is-selected' : ''}">
                    <div class="lmh-row between" style="flex-wrap:nowrap;gap:6px;">
                      <label style="display:inline-flex;align-items:center;gap:6px;min-width:0;flex:1;cursor:pointer;">
                        <input type="checkbox" class="lmh-entry-chk" data-wbe-chk="${escHtml(wbNo)}|${escHtml(e.localEntryId)}" ${checked ? 'checked' : ''}>
                        <span class="lmh-line1" style="font-size:12px;font-weight:800;color:#3E3431;">${i + 1}. ${escHtml(e.name)}</span>
                      </label>
                      <span style="display:inline-flex;align-items:center;gap:4px;flex:0 0 auto;">
                        <span class="lmh-pill ice">${e.type===0?'常驻':'关键词'} · 深度${e.depth} · 顺序${e.priority}</span>
                        <button type="button" class="lmh-mini-switch ${e.enabled?'is-on':''}" data-wbe-en="${escHtml(wbNo)}|${i}"></button>
                      </span>
                    </div>
                    <div class="lmh-line1" style="font-size:10.5px;color:#766E6B;padding-left:20px;">${escHtml(e.content)}</div>
                    <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:2px;padding-left:20px;">
                      <button type="button" class="lmh-jump-link" data-wbe-ed="${escHtml(wbNo)}|${i}">编辑</button>
                      <button type="button" class="lmh-jump-link secondary" data-wbe-tome="${escHtml(wbNo)}|${i}">存为母本</button>
                      <button type="button" class="lmh-jump-link secondary" data-wbe-up="${escHtml(wbNo)}|${i}" ${i===0?'disabled':''}>上移</button>
                      <button type="button" class="lmh-jump-link secondary" data-wbe-dn="${escHtml(wbNo)}|${i}" ${i===det.entries.length-1?'disabled':''}>下移</button>
                      <button type="button" class="lmh-jump-link danger-soft" data-wbe-dl="${escHtml(wbNo)}|${i}">删除</button>
                    </div>
                  </div>
                `;
                }).join('') : '<div style="font-size:11px;color:#9C9694;text-align:center;padding:10px;">该世界书暂无条目，点「+ 新增条目」添加</div>'}
              `}
            </div>
          ` : ''}
        </div>
      `;}).join('');const getSelectedEntries=(no)=>{const d=state.wbDetailCache.get(no),s=state.wbSelectedByNo.get(no);if(!d||!s||!s.size)return[];return d.entries.filter((e)=>s.has(e.localEntryId));};listEl.querySelectorAll('[data-wb-tgl]').forEach((el)=>{el.onclick=(e)=>{e.stopPropagation();const no=el.dataset.wbTgl;if(state.wbExpandedNos.has(no)){state.wbExpandedNos.delete(no);renderWorldbookListOnly();}
else{state.wbExpandedNos.add(no);renderWorldbookListOnly();if(!state.wbDetailCache.has(no))void ensureWorldbookDetailLoaded(no,false);}
};});listEl.querySelectorAll('[data-wb-bind]').forEach((b)=>{b.onclick=()=>{const no=b.dataset.wbBind;void bindWorldbookToCurrentStory(no===state.wbCurrentStoryWbNo?'':no,b.dataset.wbNm);};});listEl.querySelectorAll('[data-wb-tomb]').forEach((b)=>{b.onclick=async()=>{const det=await ensureWorldbookDetailLoaded(b.dataset.wbTomb,false);if(!det)return;state.wbMasterBooks.unshift(normalizeWbBook({...JSON.parse(JSON.stringify(det)),wbNo:'',localId:makeUid('wbm')}));await saveAllStateNow();showToast(`已存为「我的世界书」母本：${det.name}`,'ok');renderWorldbookView();};});listEl.querySelectorAll('[data-wb-del]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();void deleteWorldbookFromPlatform(b.dataset.wbDel,b.dataset.wbNm);};});listEl.querySelectorAll('[data-wb-selall]').forEach((c)=>{c.onchange=()=>{const no=c.dataset.wbSelall,d=state.wbDetailCache.get(no);if(!d)return;if(c.checked)state.wbSelectedByNo.set(no,new Set(d.entries.map((e)=>e.localEntryId)));else state.wbSelectedByNo.delete(no);renderWorldbookListOnly();};});listEl.querySelectorAll('[data-wbe-chk]').forEach((c)=>{c.onchange=()=>{const[no,eid]=String(c.dataset.wbeChk||'').split('|');if(!no||!eid)return;let s=state.wbSelectedByNo.get(no);if(!s){s=new Set();state.wbSelectedByNo.set(no,s);}
if(c.checked)s.add(eid);else s.delete(eid);renderWorldbookListOnly();};});listEl.querySelectorAll('[data-wb-bme]').forEach((b)=>{b.onclick=async()=>{const no=b.dataset.wbBme,picked=getSelectedEntries(no);if(!picked.length)return;picked.slice().reverse().forEach((e)=>{state.wbMasterEntries.unshift(normalizeWbEntry({...JSON.parse(JSON.stringify(e)),localEntryId:makeUid('wbe')},0));});state.wbSelectedByNo.delete(no);await saveAllStateNow();showToast(`已将 ${picked.length} 条条目存入「我的世界书」常用母本`,'ok');renderWorldbookView();};});listEl.querySelectorAll('[data-wb-bmb]').forEach((b)=>{b.onclick=()=>{const no=b.dataset.wbBmb,d=state.wbDetailCache.get(no),picked=getSelectedEntries(no);if(d&&picked.length)openSaveSelectedAsMasterBookModal(d,picked);};});listEl.querySelectorAll('[data-wb-bins]').forEach((b)=>{b.onclick=()=>{const no=b.dataset.wbBins,picked=getSelectedEntries(no);if(picked.length)openInsertEntriesToWbModal(picked,no);};});const markDirty=(no)=>{state.wbDirtyNos.add(no);};listEl.querySelectorAll('[data-wbf-n]').forEach((i)=>{i.oninput=()=>{const d=state.wbDetailCache.get(i.dataset.wbfN);if(d){d.name=i.value;markDirty(i.dataset.wbfN);}};});listEl.querySelectorAll('[data-wbf-d]').forEach((i)=>{i.oninput=()=>{const d=state.wbDetailCache.get(i.dataset.wbfD);if(d){d.description=i.value;markDirty(i.dataset.wbfD);}};});listEl.querySelectorAll('[data-wbf-sd]').forEach((i)=>{i.onchange=()=>{const d=state.wbDetailCache.get(i.dataset.wbfSd);if(d){d.scanDepth=Math.max(1,Math.min(10,Number(i.value)||2));markDirty(i.dataset.wbfSd);}};});listEl.querySelectorAll('[data-wbf-tb]').forEach((i)=>{i.onchange=()=>{const d=state.wbDetailCache.get(i.dataset.wbfTb);if(d){d.tokenBudget=Math.max(100,Number(i.value)||10000);markDirty(i.dataset.wbfTb);renderWorldbookListOnly();}};});listEl.querySelectorAll('[data-wbf-ae]').forEach((i)=>{i.onchange=()=>{const d=state.wbDetailCache.get(i.dataset.wbfAe);if(d){d.activeEntries=Math.max(1,Number(i.value)||20);markDirty(i.dataset.wbfAe);renderWorldbookListOnly();}};});listEl.querySelectorAll('[data-wb-fix]').forEach((b)=>{b.onclick=()=>{const d=state.wbDetailCache.get(b.dataset.wbFix);if(d){autoOptimizeWorldbook(d);markDirty(b.dataset.wbFix);showToast('已一键优化，请点「保存修改」生效','ok');renderWorldbookListOnly();}};});listEl.querySelectorAll('[data-wb-save]').forEach((b)=>{b.onclick=()=>{const d=state.wbDetailCache.get(b.dataset.wbSave);if(d)void saveWorldbookDirect(d,false);};});listEl.querySelectorAll('[data-wb-adde]').forEach((b)=>{b.onclick=()=>{const no=b.dataset.wbAdde,d=state.wbDetailCache.get(no);if(!d)return;openWbEntryEditorModal({title:`新增条目 · ${d.name}`,onSave:(entry,pin)=>{if(pin==='top')d.entries.unshift(entry);else d.entries.push(entry);markDirty(no);renderWorldbookListOnly();},});};});listEl.querySelectorAll('[data-wb-exp]').forEach((b)=>{b.onclick=()=>{const d=state.wbDetailCache.get(b.dataset.wbExp);if(d)exportBookJson(d);};});listEl.querySelectorAll('[data-wb-imp]').forEach((b)=>{b.onclick=()=>listEl.querySelector(`[data-wb-file="${CSS.escape(b.dataset.wbImp)}"]`)?.click();});listEl.querySelectorAll('[data-wb-file]').forEach((f)=>{f.onchange=()=>{const d=state.wbDetailCache.get(f.dataset.wbFile);if(d&&f.files?.[0])void importEntriesJsonIntoBook(f.files[0],d);f.value='';};});const parsePair=(raw)=>{const[no,idx]=String(raw||'').split('|');return{no,idx:Number(idx),d:state.wbDetailCache.get(no)};};listEl.querySelectorAll('[data-wbe-en]').forEach((b)=>{b.onclick=()=>{const{no,idx,d}=parsePair(b.dataset.wbeEn);if(d?.entries[idx]){d.entries[idx].enabled=!d.entries[idx].enabled;markDirty(no);renderWorldbookListOnly();}};});listEl.querySelectorAll('[data-wbe-ed]').forEach((b)=>{b.onclick=()=>{const{no,idx,d}=parsePair(b.dataset.wbeEd);if(!d?.entries[idx])return;openWbEntryEditorModal({entry:d.entries[idx],title:`编辑条目 · ${d.name}`,onSave:(next)=>{d.entries[idx]=next;markDirty(no);renderWorldbookListOnly();},});};});listEl.querySelectorAll('[data-wbe-tome]').forEach((b)=>{b.onclick=async()=>{const{idx,d}=parsePair(b.dataset.wbeTome);if(!d?.entries[idx])return;state.wbMasterEntries.unshift(normalizeWbEntry({...JSON.parse(JSON.stringify(d.entries[idx])),localEntryId:makeUid('wbe')},0));await saveAllStateNow();showToast(`已存为「我的世界书」常用条目：${d.entries[idx].name}`,'ok');renderWorldbookView();};});listEl.querySelectorAll('[data-wbe-up]').forEach((b)=>{b.onclick=()=>{const{no,idx,d}=parsePair(b.dataset.wbeUp);if(d&&idx>0){[d.entries[idx-1],d.entries[idx]]=[d.entries[idx],d.entries[idx-1]];markDirty(no);renderWorldbookListOnly();}};});listEl.querySelectorAll('[data-wbe-dn]').forEach((b)=>{b.onclick=()=>{const{no,idx,d}=parsePair(b.dataset.wbeDn);if(d&&idx<d.entries.length-1){[d.entries[idx+1],d.entries[idx]]=[d.entries[idx],d.entries[idx+1]];markDirty(no);renderWorldbookListOnly();}};});listEl.querySelectorAll('[data-wbe-dl]').forEach((b)=>{b.onclick=()=>{const{no,idx,d}=parsePair(b.dataset.wbeDl);if(d?.entries[idx]){const removedId=d.entries[idx].localEntryId;d.entries.splice(idx,1);state.wbSelectedByNo.get(no)?.delete(removedId);markDirty(no);renderWorldbookListOnly();}
};});}
function renderControls(){if(!uiReady)return;if(state.view==='roles')renderRolesView();else if(state.view==='masks')renderMasksView();else if(state.view==='worldbook')renderWorldbookView();}
function renderMainList(){if(!uiReady)return;if(state.view==='home')renderHomeView();else if(state.view==='accounts')renderAccountsView();else if(state.view==='roles')renderRolesListOnly();else if(state.view==='masks')renderMasksListOnly();else if(state.view==='worldbook')renderWorldbookListOnly();else if(state.view==='memory')renderMemorySettingsView();}
function renderAll(){if(!uiReady)return;renderHeader();if(state.view==='home')renderHomeView();else if(state.view==='accounts')renderAccountsView();else if(state.view==='roles')renderRolesView();else if(state.view==='masks')renderMasksView();else if(state.view==='worldbook')renderWorldbookView();else if(state.view==='memory')renderMemorySettingsView();}
function openPanelAnimated(){if(!panel)return;panel.hidden=false;panel.classList.add('is-closing');void panel.offsetWidth;panel.classList.remove('is-closing');}
function closePanelAnimated(){if(!panel||panel.hidden)return;panel.classList.add('is-closing');setTimeout(()=>{if(panel&&panel.classList.contains('is-closing')){panel.hidden=true;panel.classList.remove('is-closing');}},310);}
function mountUI(){if(document.getElementById('lmh-host'))return;host=document.createElement('div');host.id='lmh-host';host.style.cssText='all:initial !important;position:fixed !important;inset:0 !important;width:0 !important;height:0 !important;pointer-events:none !important;z-index:2147483640 !important;color-scheme:light !important;scrollbar-color:auto !important;scrollbar-width:auto !important;';(document.documentElement||document.body).appendChild(host);shadow=host.attachShadow({mode:'open'});const st=document.createElement('style');st.textContent=STYLE_CSS;shadow.appendChild(st);fab=document.createElement('div');fab.id='lmh-fab';fab.title=`${SCRIPT_NAME}（可拖动，靠边自动吸附）`;shadow.appendChild(fab);panel=document.createElement('div');panel.id='lmh-panel';panel.hidden=true;panel.innerHTML=`
      <div class="lmh-header" id="lmh-drag-bar">
        <div class="lmh-title-box" id="lmh-header-title"></div>
        <div class="lmh-head-actions">
          <button type="button" class="lmh-icon-btn" id="lmh-btn-io" hidden>${ico('exportTray')}<span>导入/导出</span></button>
          <button type="button" class="lmh-icon-btn" id="lmh-btn-guide">${ico('book')}<span>说明</span></button>
          <button type="button" class="lmh-icon-btn" id="lmh-btn-export">${ico('exportTray')}<span>导出</span></button>
          <button type="button" class="lmh-icon-btn sq" id="lmh-btn-size" title="循环切换窗口大小">${ico('resize')}</button>
          <button type="button" class="lmh-close" id="lmh-btn-close" title="收起面板">${ico('close')}</button>
        </div>
      </div>
      <div class="lmh-status-wrap is-hidden" id="lmh-status-wrap">
        <div class="lmh-status-line" id="lmh-status-line">
          <span class="lmh-status-text" id="lmh-status-text">准备就绪</span>
          <span class="lmh-status-astro" id="lmh-status-astro" hidden title="3 秒后自动收起（悬停可暂停）">
            <svg viewBox="0 0 28 28">
              <g class="lmh-status-astro-outer">
                <circle cx="14" cy="14" r="11.6" fill="none" stroke="currentColor" stroke-width="0.9" stroke-dasharray="2.4 2.4" opacity="0.65"/>
                <path d="M14,1.1 L14.9,2.4 L14,3.7 L13.1,2.4 Z" fill="#ffffff" stroke="currentColor" stroke-width="0.6"/>
                <path d="M14,24.3 L14.9,25.6 L14,26.9 L13.1,25.6 Z" fill="#ffffff" stroke="currentColor" stroke-width="0.6"/>
              </g>
              <circle cx="14" cy="14" r="8.2" fill="none" stroke="currentColor" stroke-opacity="0.20" stroke-width="1.8"/>
              <circle id="lmh-status-ring" cx="14" cy="14" r="8.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="51.52" stroke-dashoffset="0" transform="rotate(-90 14 14)"/>
            </svg>
            <span class="lmh-status-astro-num" id="lmh-status-num">3</span>
          </span>
        </div>
        <div class="lmh-progress-track" id="lmh-prog-track" hidden><div class="lmh-progress-fill" id="lmh-prog-fill"><span class="lmh-progress-star" aria-hidden="true">${ico('miniStar')}</span></div></div>
        <div class="lmh-bg-hint is-hidden" id="lmh-bg-hint">任务后台运行中，点 × 收起面板不会中断（请勿刷新网页）</div>
      </div>
      <div class="lmh-controls" id="lmh-controls"></div>
      <div class="lmh-list" id="lmh-list"></div>
      <div class="lmh-resize" id="lmh-resize"></div>
    `;shadow.appendChild(panel);headerTitleEl=panel.querySelector('#lmh-header-title');controlsEl=panel.querySelector('#lmh-controls');listEl=panel.querySelector('#lmh-list');statusWrapEl=panel.querySelector('#lmh-status-wrap');statusEl=panel.querySelector('#lmh-status-line');statusTextEl=panel.querySelector('#lmh-status-text');statusAstroEl=panel.querySelector('#lmh-status-astro');statusAstroRingEl=panel.querySelector('#lmh-status-ring');statusAstroNumEl=panel.querySelector('#lmh-status-num');progressTrackEl=panel.querySelector('#lmh-prog-track');progressFillEl=panel.querySelector('#lmh-prog-fill');bgHintEl=panel.querySelector('#lmh-bg-hint');statusWrapEl.addEventListener('pointerenter',(e)=>{if(e.pointerType==='mouse'&&statusAstroRaf){statusAstroPaused=true;statusWrapEl.classList.add('is-paused');}});statusWrapEl.addEventListener('pointerleave',(e)=>{if(e.pointerType==='mouse'){statusAstroPaused=false;statusWrapEl.classList.remove('is-paused');statusAstroLastTick=performance.now();}});['keydown','keyup','keypress'].forEach((ev)=>panel.addEventListener(ev,(e)=>e.stopPropagation(),false));panel.querySelector('#lmh-btn-guide').onclick=()=>openGuideModal();panel.querySelector('#lmh-btn-export').onclick=()=>exportRolesCsv();panel.querySelector('#lmh-btn-io').onclick=()=>{if(W.confirm('人设面具导入/导出：\n点击「确定」= 导出 JSON 备份\n点击「取消」= 导入本地 JSON 文件'))exportMasksJsonBackup();else controlsEl.querySelector('#mk-imp-f')?.click();};panel.querySelector('#lmh-btn-close').onclick=()=>closePanelAnimated();const PANEL_RECT_KEY='lmh_panel_rect_v3';let sizeIdx=0;const saveRect=()=>{try{const r=panel.getBoundingClientRect();if(r.width>120&&r.height>120)W.localStorage.setItem(PANEL_RECT_KEY,JSON.stringify({p:sizeIdx,w:Math.round(r.width),h:Math.round(r.height),l:Math.round(r.left),t:Math.round(r.top)}));}catch(_){}
};try{const sv=JSON.parse(W.localStorage.getItem(PANEL_RECT_KEY)||'null');if(sv){sizeIdx=Number(sv.p||0)%3;if(sv.w>=280)panel.style.width=`${Math.min(W.innerWidth - 12, sv.w)}px`;if(sv.h>=280)panel.style.height=`${Math.min(W.innerHeight - 16, sv.h)}px`;if(Number.isFinite(sv.l)){panel.style.left=`${Math.max(4, Math.min(W.innerWidth - 280, sv.l))}px`;panel.style.right='auto';}
if(Number.isFinite(sv.t)){panel.style.top=`${Math.max(8, Math.min(W.innerHeight - 120, sv.t))}px`;panel.style.bottom='auto';}
}
}catch(_){}
panel.querySelector('#lmh-btn-size').onclick=()=>{sizeIdx=(sizeIdx+1)%3;const vw=W.innerWidth,vh=W.innerHeight,mob=vw<=640;let w,h,l,t,lbl;if(sizeIdx===1){w=mob?Math.max(290,vw-24):376;h=Math.min(Math.max(580,Math.round(vh*0.65)),vh-24);l=Math.round((vw-w)/2);t=Math.max(12,Math.round(vh-h-16));lbl='已切换为紧凑小窗';}
else if(sizeIdx===2){w=mob?vw-12:Math.min(620,vw-28);h=Math.round(vh*0.88);l=Math.round((vw-w)/2);t=Math.max(8,Math.round(vh*0.05));lbl='已切换为展开视图';}
else{w=mob?vw-20:Math.min(460,vw-24);h=Math.min(720,Math.round(vh*0.78));l=mob?10:Math.max(16,vw-w-24);t=Math.max(12,Math.round(vh*0.08));lbl='已恢复标准尺寸';}
panel.style.width=`${w}px`;panel.style.height=`${h}px`;panel.style.left=`${l}px`;panel.style.top=`${t}px`;panel.style.right='auto';panel.style.bottom='auto';saveRect();showToast(lbl,'ok');};const FAB_POS_KEY='lmh_fab_dock_pos_v3';const getBallSz=()=>(W.innerWidth<=640?36:38);const setFabVisual=(mode,side)=>{fab.classList.remove('is-ball','is-bar','is-left-bar','is-right-bar');if(mode==='bar'){fab.classList.add('is-bar',side==='left'?'is-left-bar':'is-right-bar');fab.style.borderRadius=side==='left'?'0 14px 14px 0':'14px 0 0 14px';fab.innerHTML='<span class="lmh-fab-icon"><span class="lmh-fab-thread"><span class="lmh-fab-diamond is-top"></span><span class="lmh-fab-diamond is-mid"></span><span class="lmh-fab-diamond is-bot"></span></span></span>';}else{fab.classList.add('is-ball');fab.style.borderRadius='50%';fab.innerHTML=`<span class="lmh-fab-icon">${ico('starBadge')}</span>`;}
};const saveFabPos=()=>{try{const r=fab.getBoundingClientRect();W.localStorage.setItem(FAB_POS_KEY,JSON.stringify({mode:fab.classList.contains('is-bar')?'bar':'ball',side:r.left+r.width/2<W.innerWidth/2?'left':'right',top:Math.round(r.top),left:Math.round(r.left)}));}catch(_){}
};const snapFab=(side,topPx,persist=true)=>{setFabVisual('bar',side);fab.style.top=`${Math.max(12, Math.min(W.innerHeight - 88, Number(topPx) || Math.round(W.innerHeight * 0.42)))}px`;fab.style.bottom='auto';if(side==='left'){fab.style.left='-12px';fab.style.right='auto';}
else{fab.style.left='auto';fab.style.right='-12px';}
if(persist)saveFabPos();};(()=>{let sv=null;try{sv=JSON.parse(W.localStorage.getItem(FAB_POS_KEY)||'null');}catch(_){}
if(!sv||sv.mode!=='ball')snapFab(sv?.side==='left'?'left':'right',sv?sv.top:Math.round(W.innerHeight*0.42),false);else{setFabVisual('ball','right');fab.style.left=`${Math.max(6, Math.min(W.innerWidth - 44, Number(sv.left) || W.innerWidth - 52))}px`;fab.style.top=`${Math.max(12, Math.min(W.innerHeight - 52, Number(sv.top) || Math.round(W.innerHeight * 0.42)))}px`;}
let drag=false,moved=false,sx=0,sy=0,il=0,it=0;fab.addEventListener('pointerdown',(e)=>{e.preventDefault();drag=true;moved=false;sx=e.clientX;sy=e.clientY;const r=fab.getBoundingClientRect();il=r.left;it=r.top;try{fab.setPointerCapture(e.pointerId);}catch(_){}});fab.addEventListener('pointermove',(e)=>{if(!drag)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(!moved&&Math.abs(dx)<8&&Math.abs(dy)<8)return;if(!moved)setFabVisual('ball','right');moved=true;const sz=getBallSz();fab.style.left=`${Math.max(0, Math.min(W.innerWidth - sz, il + dx))}px`;fab.style.top=`${Math.max(8, Math.min(W.innerHeight - sz - 8, it + dy))}px`;fab.style.right='auto';fab.style.bottom='auto';});const fin=(e)=>{if(!drag)return;drag=false;try{fab.releasePointerCapture(e.pointerId);}catch(_){}
if(!moved){if(panel.hidden){scanStoredAuth();renderAll();openPanelAnimated();void syncCurrentUserSnapshot(true);}
else closePanelAnimated();return;}
const r=fab.getBoundingClientRect();if(r.left<46)snapFab('left',r.top,true);else if(W.innerWidth-r.right<46)snapFab('right',r.top,true);else{setFabVisual('ball','right');saveFabPos();}
};fab.addEventListener('pointerup',fin);fab.addEventListener('pointercancel',fin);W.addEventListener('resize',()=>{const r=fab.getBoundingClientRect();if(fab.classList.contains('is-bar'))snapFab(r.left+r.width/2<W.innerWidth/2?'left':'right',r.top,false);});})();(()=>{const bar=panel.querySelector('#lmh-drag-bar');let d=false,m=false,sx=0,sy=0,il=0,it=0;bar.addEventListener('pointerdown',(e)=>{if(e.target.closest('button'))return;d=true;m=false;sx=e.clientX;sy=e.clientY;const r=panel.getBoundingClientRect();il=r.left;it=r.top;try{bar.setPointerCapture(e.pointerId);}catch(_){}});bar.addEventListener('pointermove',(e)=>{if(!d)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(!m&&Math.abs(dx)<8&&Math.abs(dy)<8)return;m=true;panel.style.left=`${Math.max(4, Math.min(W.innerWidth - panel.offsetWidth - 4, il + dx))}px`;panel.style.top=`${Math.max(4, Math.min(W.innerHeight - 60, it + dy))}px`;panel.style.right='auto';panel.style.bottom='auto';});const stopD=()=>{if(d){d=false;if(m)saveRect();m=false;}};bar.addEventListener('pointerup',stopD);bar.addEventListener('pointercancel',stopD);const res=panel.querySelector('#lmh-resize');let rz=false,rsx=0,rsy=0,iw=0,ih=0;res.addEventListener('pointerdown',(e)=>{e.preventDefault();rz=true;rsx=e.clientX;rsy=e.clientY;const r=panel.getBoundingClientRect();iw=r.width;ih=r.height;try{res.setPointerCapture(e.pointerId);}catch(_){}});res.addEventListener('pointermove',(e)=>{if(!rz)return;panel.style.width=`${Math.max(280, Math.min(W.innerWidth - 8, iw + e.clientX - rsx))}px`;panel.style.height=`${Math.max(280, Math.min(W.innerHeight - 12, ih + e.clientY - rsy))}px`;});const stopR=()=>{if(rz){rz=false;saveRect();}};res.addEventListener('pointerup',stopR);res.addEventListener('pointercancel',stopR);})();uiReady=true;}
const parseJ=(v,fb)=>{if(typeof v==='string'){try{return JSON.parse(v);}catch(_){return fb;}}return v??fb;};async function loadAccountScopedCache(){const[roles,follows,masks,maskRoles,maskScs,maskCfg,lastSid,mCfg]=await Promise.all([storeGet(acctKey('roles_v3'),[]),storeGet(acctKey('follows_v3'),{total:0,list:[]}),storeGet(acctKey('masks_v3'),[]),storeGet(acctKey('mask_roles_v3'),[]),storeGet(acctKey('mask_scenarios_v3'),{}),storeGet(acctKey('mask_cfg_v3'),{}),storeGet(acctKey('last_sid_v3'),''),storeGet(acctKey('mem_zone_v3'),null),]);const rawRoles=Array.isArray(parseJ(roles,[]))?parseJ(roles,[]):[];state.roles=rawRoles.filter((r)=>r&&r.collected!==false);const fl=parseJ(follows,{total:0,list:[],pinned:[]});state.followAuthors=Array.isArray(fl?.list)?fl.list:[];state.followTotal=Number(fl?.total||state.followAuthors.length||0);state.authorPinnedUids=Array.isArray(fl?.pinned)?fl.pinned.map(String):[];state.maskLibrary=(Array.isArray(parseJ(masks,[]))?parseJ(masks,[]):[]).map(normalizeMaskRecord);state.maskRoleCatalog=Array.isArray(parseJ(maskRoles,[]))?parseJ(maskRoles,[]):[];const parsedScs=parseJ(maskScs,{});state.maskScenarioCache=(parsedScs&&typeof parsedScs==='object'&&!Array.isArray(parsedScs))?parsedScs:{};const mc=parseJ(maskCfg,{});state.maskRoleBindings=(mc?.bindings&&typeof mc.bindings==='object')?mc.bindings:{};state.maskScenarioBindings=(mc?.scenarioBindings&&typeof mc.scenarioBindings==='object')?mc.scenarioBindings:{};state.maskStoryWbMap=(mc?.storyWbMap&&typeof mc.storyWbMap==='object')?mc.storyWbMap:{};state.maskStoryCurrentMaskMap=(mc?.storyMaskMap&&typeof mc.storyMaskMap==='object')?mc.storyMaskMap:{};state.maskAutoRefreshAfterSwitch=Boolean(mc?.autoRefresh);state.maskAutoSwitchBound=Boolean(mc?.autoSwitch);state.lastStoryId=String(lastSid||'').replace(/^"|"$/g,'');const parsedMem=parseJ(mCfg,null);memZoneCfg=parsedMem&&typeof parsedMem==='object'?{...createDefaultMemZoneCfg(),...parsedMem}:createDefaultMemZoneCfg();}
let lastActiveStoryCtx=null;function resetMemRuntimeSessionState(reasonMsg=''){while(memRuntime.settleTimers.length)clearTimeout(memRuntime.settleTimers.pop());clearTimeout(memRuntime.streamSafetyTimer);clearTimeout(memRuntime.panelAutoWriteTimer);clearTimeout(memRuntime.domDetectTimer);memRuntime.isStreaming=false;memRuntime.settleInFlight=false;memRuntime.writePromise=null;memRuntime.streamEpoch++;memRuntime.writtenRecordMap.clear();memRuntime.freshUnwrittenMap.clear();memRuntime.preTurnLastAiId='';memRuntime.preTurnLastAiBlockNorm='';memRuntime.lastShownPopSig='';memRuntime.lastDomSeenMemSig='';memRuntime.lastWrittenBlockBody='';memRuntime.dirtyDraft=false;memRuntime.clearedMaskKey='';memRuntime.wbCacheTs=0;memRuntime.autoArchiveOn=false;memRuntime.currentState={hasMemory:false,cm:'',stm:[],ltm:[],pm:[],latestRecord:null,needsWriteBack:false,signature:'empty',recordCount:0};memRuntime.draft={cm:'',stm:[],ltm:[],pm:[]};memRuntime.statusText=reasonMsg||'等待 AI 输出【记忆区】。';hideMemCountdownBubble();restorePurifiedChatBubbles();updateMemPendingIndicators();if(memRuntime.panelOpen)renderMemPortalFabAndPanel();}
async function memZoneOnStoryReset(meta={}){const isRestart=/restart/i.test(String(meta?.action||''));const label=isRestart?'检测到对话重启':'检测到存档并开启新对话';resetMemRuntimeSessionState(`${label}：已重置记忆区，等待新对话数据...`);
for(let i=0;i<8;i++){await sleep(220);const cur=getActiveStoryContext();if(cur&&(!meta?.storyId||cur.storyId!==String(meta.storyId))){await onRouteChanged(label);return;}
}
const fallbackCtx=getActiveStoryContext();if(fallbackCtx&&memZoneCfg.enabled){await hydrateCurrentChatMemoryState(fallbackCtx,{forceResetDirty:true});if(getEffectiveMemMode(fallbackCtx.storyId)==='memory'&&memRuntime.boundWbNo){await setDynamicArchiveEntryInBoundWb(fallbackCtx.storyId,false,'');}
}
}
async function onRouteChanged(resetReason=''){const prevCtx=lastActiveStoryCtx;const ctx=getActiveStoryContext();const storyChanged=Boolean(prevCtx?.storyId&&ctx?.storyId&&prevCtx.storyId!==ctx.storyId);const sameCharNewStory=Boolean(storyChanged&&prevCtx.characterId===ctx.characterId);lastActiveStoryCtx=ctx?{...ctx}:null;if(ctx?.storyId){state.lastStoryId=ctx.storyId;scheduleSaveAll();}
if(!storyChanged){memRuntime.panelOpen=false;memRuntime.panelManualPos=null;}
if(sameCharNewStory&&prevCtx?.storyId&&ctx?.storyId){let cfgChanged=false;if(memZoneCfg.storyModes?.[prevCtx.storyId]&&!memZoneCfg.storyModes[ctx.storyId]){memZoneCfg.storyModes[ctx.storyId]=memZoneCfg.storyModes[prevCtx.storyId];cfgChanged=true;}
if(memZoneCfg.banOriginalByStory?.[prevCtx.storyId]&&!memZoneCfg.banOriginalByStory[ctx.storyId]){memZoneCfg.banOriginalByStory[ctx.storyId]={...memZoneCfg.banOriginalByStory[prevCtx.storyId]};cfgChanged=true;}
if(cfgChanged)void saveMemZoneCfgNow();}
const reasonText=resetReason||(sameCharNewStory?'检测到新对话/重启':'');resetMemRuntimeSessionState(reasonText?`${reasonText}：已刷新记忆区`:'等待 AI 输出【记忆区】。');updateMemPortalVisibility();if(ctx){void maybeAutoSwitchBoundMaskOnChatEnter(ctx);if(memZoneCfg.enabled){await hydrateCurrentChatMemoryState(ctx,{forceResetDirty:true});if(getEffectiveMemMode(ctx.storyId)==='memory'){if(memZoneCfg.autoTakeoverOfficial)void applyOfficialMemoryOffAnd3Rounds(ctx.storyId,true);if(memRuntime.boundWbNo){void syncMemOutputEntryToBoundWb(ctx.storyId,true,true);if(sameCharNewStory)void setDynamicArchiveEntryInBoundWb(ctx.storyId,false,'');}
}
}
}
if(panel&&!panel.hidden)renderAll();}
async function hydrateAndBoot(){mountUI();try{const[vault,shMasks,wbME,wbMB,wbSnaps,wbG,costA]=await Promise.all([storeGet(GLOBAL_KEYS.accountsVault,[]),storeGet(GLOBAL_KEYS.sharedMasks,[]),storeGet(GLOBAL_KEYS.wbMasterEntries,[]),storeGet(GLOBAL_KEYS.wbMasterBooks,[]),storeGet(GLOBAL_KEYS.wbSnapshots,[]),storeGet(GLOBAL_KEYS.wbGuard,'1'),storeGet(GLOBAL_KEYS.costAlert,'1'),]);state.accountsVault=Array.isArray(parseJ(vault,[]))?parseJ(vault,[]):[];state.maskSharedLibrary=(Array.isArray(parseJ(shMasks,[]))?parseJ(shMasks,[]):[]).map(normalizeMaskRecord);state.wbMasterEntries=(Array.isArray(parseJ(wbME,[]))?parseJ(wbME,[]):[]).map((e,i)=>normalizeWbEntry(e,i));state.wbMasterBooks=(Array.isArray(parseJ(wbMB,[]))?parseJ(wbMB,[]):[]).map(normalizeWbBook);state.wbSnapshots=Array.isArray(parseJ(wbSnaps,[]))?parseJ(wbSnaps,[]):[];state.wbAutoGuard=String(wbG)!=='0';state.costAlertEnabled=String(costA)!=='0';}catch(_){}
await syncCurrentUserSnapshot(true);await loadAccountScopedCache();renderAll();ensureMemPortal();startMemBubbleObserver();await onRouteChanged();let lastHref=W.location.href;const checkHrefChange=()=>{if(W.location.href!==lastHref){lastHref=W.location.href;void onRouteChanged();}
};try{const origPush=W.history.pushState.bind(W.history);const origRep=W.history.replaceState.bind(W.history);W.history.pushState=function(...args){const r=origPush(...args);setTimeout(checkHrefChange,30);return r;};W.history.replaceState=function(...args){const r=origRep(...args);setTimeout(checkHrefChange,30);return r;};W.addEventListener('popstate',()=>setTimeout(checkHrefChange,30));}catch(_){}
setInterval(checkHrefChange,450);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>void hydrateAndBoot(),{once:true});else void hydrateAndBoot();})();
