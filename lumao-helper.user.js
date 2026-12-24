// ==UserScript==
// @name         Lumao小助手ᗜ×ᗜ
// @namespace    local.choyi.lumao.helper
// @version      1.0.6
// @author       Choyi
// @description  Lumeow 助手：数据总览、账号管理与账单速览、角色总览、人设面具管理、世界书管理、指令×番外库、指令广场、记忆区双模式与私人云三端同步。作者 Choyi，禁止二传二改，仅限交流学习使用。
// @updateURL    https://raw.githubusercontent.com/QiaoRin/lumao-helper-Choyi/main/lumao-helper.user.js
// @downloadURL  https://raw.githubusercontent.com/QiaoRin/lumao-helper-Choyi/main/lumao-helper.user.js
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
// @grant        GM_xmlhttpRequest
// @grant        GM.xmlHttpRequest
// @connect      raw.githubusercontent.com
// @connect      mufy-plaza.852015364.workers.dev
// @connect      api.github.com
// @run-at       document-start
// @noframes
// ==/UserScript==
// 作者：Choyi | 禁止二传二改，仅限交流学习使用
(function(){'use strict';const W=typeof unsafeWindow!=='undefined'?unsafeWindow:window;const SCRIPT_NAME='Lumao小助手ᗜ×ᗜ';const SCRIPT_VERSION=(typeof GM_info!=='undefined'&&GM_info?.script?.version)?String(GM_info.script.version):'1.0.6';const DISPLAY_VERSION=`v${SCRIPT_VERSION}`;const HOOK_FLAG='__lmhNetworkHookedV106';const BRIDGE_EVENT_TYPE='__LMH_PAGE_BRIDGE_V106__';const CLOUD_UPDATE_URL='https://raw.githubusercontent.com/QiaoRin/lumao-helper-Choyi/main/lumao-helper.user.js';const UPDATE_CHECK_KEY='lmh_cloud_update_check_v1';const UPDATE_CHECK_INTERVAL_MS=30*60*1000;const FEEDBACK_EMAIL='choyi62ll@gmail.com';const sleep=(ms)=>new Promise((r)=>setTimeout(r,ms));function computeDefaultApiOrigin(){try{const h=String(location.hostname||'www.lumao.chat').replace(/^www\./i,'');return`https://api.${h}`;}catch(_){return'https://api.lumao.chat';}}
let apiOrigin=computeDefaultApiOrigin();let authToken='';let currentAccountUid='';let pageBridgeStatus='pending';let uiReady=false;const SCRIPT_CHANGELOG=[{version:'1.0.6',date:'2026-12-24',added:['角色总览新增 2×2「对话列表」分区，可查看已聊未收藏角色并一键或批量收藏',],},{version:'1.0.5',date:'2026-12-23',added:['升级角色导出与人设 Word 导出，新增本地全量备份提醒及记忆区与时辰体验优化',],},{version:'1.0.4',date:'2026-12-23',added:['补全古风时辰「未正、子正、丑初」等简写识别',],},{version:'1.0.3',date:'2026-12-23',added:['新增小月亮「古风时辰」标注与同步体验优化',],},{version:'1.0.2',date:'2026-12-22',added:['新增「私人云同步」与「三端共享」',],},];const SVG_ICONS={back:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',fileText:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>',book:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',exportTray:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',resize:'<svg class="lmh-svg" viewBox="0 0 24 24"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',expandTa:'<svg class="lmh-svg" viewBox="0 0 24 24"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',close:'<svg class="lmh-svg" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',scan:'<svg class="lmh-svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',refresh:'<svg class="lmh-svg" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',user:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',mask:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M3 7c0-1.1.9-2 2-2h14a2 2 0 0 1 2 2v4c0 4.4-3.8 8-9 8s-9-3.6-9-8V7z"/><path d="M7.5 10.5c.8-.8 2.2-.8 3 0"/><path d="M13.5 10.5c.8-.8 2.2-.8 3 0"/><path d="M9.5 14.5c1.5 1.1 3.5 1.1 5 0"/></svg>',link:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',plus:'<svg class="lmh-svg" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',edit:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',trash:'<svg class="lmh-svg" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>',lock:'<svg class="lmh-svg" viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',switchAcc:'<svg class="lmh-svg" viewBox="0 0 24 24"><polyline points="16 3 21 8 16 13"/><line x1="21" y1="8" x2="9" y2="8"/><polyline points="8 21 3 16 8 11"/><line x1="3" y1="16" x2="15" y2="16"/></svg>',chevRight:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg>',chevDown:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',folder:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',starBadge:'<svg class="lmh-svg lmh-star-emblem" viewBox="0 0 28 28"><g class="lmh-sc-outer"><circle cx="14" cy="14" r="11.2" stroke-width="0.9" stroke-dasharray="3.2 2.4" opacity="0.72"/><circle cx="14" cy="2.8" r="1.1" fill="#ffffff" stroke="currentColor" stroke-width="0.65"/><circle cx="25.2" cy="14" r="0.85" fill="currentColor" stroke="none" opacity="0.72"/><circle cx="14" cy="25.2" r="1.1" fill="#ffffff" stroke="currentColor" stroke-width="0.65"/><circle cx="2.8" cy="14" r="0.85" fill="currentColor" stroke="none" opacity="0.72"/></g><g class="lmh-sc-inner"><rect x="8.4" y="8.4" width="11.2" height="11.2" rx="0.6" stroke-width="0.8" opacity="0.48"/><circle cx="14" cy="14" r="7.6" stroke-width="0.7" stroke-dasharray="1.8 2.2" opacity="0.54"/></g><g class="lmh-sc-core"><polygon points="14,4.8 16.1,11.9 23.2,14 16.1,16.1 14,23.2 11.9,16.1 4.8,14 11.9,11.9" stroke-width="1.15" fill="#ffffff" fill-opacity="0.78"/><circle cx="14" cy="14" r="1.7" fill="#ffffff" stroke="currentColor" stroke-width="0.7"/></g><path class="lmh-sc-spark1" d="M22.8,3.4 L23.55,5.25 L25.4,6 L23.55,6.75 L22.8,8.6 L22.05,6.75 L20.2,6 L22.05,5.25 Z" fill="#ffffff" stroke="currentColor" stroke-width="0.55"/><path class="lmh-sc-spark2" d="M5.2,19.6 L5.85,21.15 L7.4,21.8 L5.85,22.45 L5.2,24 L4.55,22.45 L3,21.8 L4.55,21.15 Z" fill="#ffffff" stroke="currentColor" stroke-width="0.55"/></svg>',moonBadge:'<svg class="lmh-svg lmh-star-emblem" viewBox="0 0 28 28"><g class="lmh-sc-outer"><circle cx="14" cy="14" r="11.2" stroke-width="0.9" stroke-dasharray="3.2 2.4" opacity="0.72"/><circle cx="14" cy="2.8" r="1.1" fill="#ffffff" stroke="currentColor" stroke-width="0.65"/><circle cx="25.2" cy="14" r="0.85" fill="currentColor" stroke="none" opacity="0.72"/><circle cx="14" cy="25.2" r="1.1" fill="#ffffff" stroke="currentColor" stroke-width="0.65"/><circle cx="2.8" cy="14" r="0.85" fill="currentColor" stroke="none" opacity="0.72"/></g><g class="lmh-sc-inner"><rect x="8.4" y="8.4" width="11.2" height="11.2" rx="0.6" stroke-width="0.8" opacity="0.46"/><circle cx="14" cy="14" r="7.6" stroke-width="0.7" stroke-dasharray="1.8 2.2" opacity="0.54"/></g><g class="lmh-sc-core"><path d="M16.4 8.3 A6.0 6.0 0 1 0 19.6 17.7 A4.6 4.6 0 1 1 16.4 8.3 Z" fill="#ffffff" fill-opacity="0.84" stroke="currentColor" stroke-width="1.18" stroke-linejoin="round"/></g><path class="lmh-sc-spark1" d="M22.8,3.4 L23.55,5.25 L25.4,6 L23.55,6.75 L22.8,8.6 L22.05,6.75 L20.2,6 L22.05,5.25 Z" fill="#ffffff" stroke="currentColor" stroke-width="0.55"/><path class="lmh-sc-spark2" d="M5.2,19.6 L5.85,21.15 L7.4,21.8 L5.85,22.45 L5.2,24 L4.55,22.45 L3,21.8 L4.55,21.15 Z" fill="#ffffff" stroke="currentColor" stroke-width="0.55"/></svg>',miniStar:'<svg class="lmh-svg" viewBox="0 0 20 20"><path d="M10 1.4 L11.85 8.15 L18.6 10 L11.85 11.85 L10 18.6 L8.15 11.85 L1.4 10 L8.15 8.15 Z" fill="#ffffff" stroke="currentColor" stroke-width="1.15" stroke-linejoin="round"/><circle cx="10" cy="10" r="1.35" fill="#ffffff" stroke="none"/></svg>',miniMoon:'<svg class="lmh-svg" viewBox="0 0 20 20"><path d="M13.6 3.2 A7.1 7.1 0 1 0 16.8 13.6 A5.5 5.5 0 1 1 13.6 3.2 Z" fill="#ffffff" fill-opacity="0.92" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/></svg>',eye:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>',eyeOff:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>',starOn:'<svg class="lmh-svg" viewBox="0 0 24 24" style="fill:#F2B041;stroke:#E59A24;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',starOff:'<svg class="lmh-svg" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',pin:'<svg class="lmh-svg" viewBox="0 0 24 24"><line x1="12" y1="17" x2="12" y2="22"/><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"/></svg>',checkSq:'<svg class="lmh-svg" viewBox="0 0 24 24"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',spark:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z"/></svg>',cloud:'<svg class="lmh-svg" viewBox="0 0 24 24"><path d="M17.5 19H7a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18.1 8.5 4 4 0 0 1 17.5 19z"/></svg>',};const ico=(name)=>SVG_ICONS[name]||'';const DIAG_LOG_KEY='lmh_diag_logs_v3';const DIAG_LOG_MAX=80;let diagLogs=[];function sanitizeDiagText(text){return String(text??'').replace(/Authorization["']?\s*[:=]\s*["']?[A-Za-z0-9\-_.+/=]{16,}/gi,'Authorization:[MASKED]').replace(/password["']?\s*[:=]\s*["']?[^"',}\s]{2,}/gi,'password:[MASKED]').replace(/A[A-Za-z0-9\-_]{24,}/g,'[JWT_MASKED]');}
function loadDiagLogs(){try{const raw=W.localStorage.getItem(DIAG_LOG_KEY);const parsed=raw?JSON.parse(raw):[];if(Array.isArray(parsed))diagLogs=parsed.slice(-DIAG_LOG_MAX);}catch(_){diagLogs=[];}}
function saveDiagLogs(){try{W.localStorage.setItem(DIAG_LOG_KEY,JSON.stringify(diagLogs.slice(-DIAG_LOG_MAX)));}catch(_){}}
function addDiagLog(level,message,detail=''){diagLogs.push({t:Date.now(),level:String(level||'info').toLowerCase(),msg:sanitizeDiagText(message).slice(0,260),detail:detail?sanitizeDiagText(typeof detail==='string'?detail:JSON.stringify(detail)).slice(0,480):'',});if(diagLogs.length>DIAG_LOG_MAX)diagLogs=diagLogs.slice(-DIAG_LOG_MAX);saveDiagLogs();}
loadDiagLogs();addDiagLog('info',`脚本启动 ${DISPLAY_VERSION}`,`host=${location.hostname}`);const rawFetch=W.fetch.bind(W);function normalizeLmToken(val){let s=String(val??'').trim();if(!s)return'';if((s.startsWith('"')&&s.endsWith('"'))||(s.startsWith("'")&&s.endsWith("'"))){try{s=JSON.parse(s);}catch(_){s=s.slice(1,-1);}}
s=String(s||'').trim();return(!s||s==='null'||s==='undefined')?'':s;}
function scanStoredAuth(){try{const tok=normalizeLmToken(W.localStorage&&W.localStorage.getItem('jwt'));if(tok){authToken=tok;return authToken;}}catch(_){}
return authToken;}
function adoptApiOriginFromUrl(urlStr){try{const u=new URL(String(urlStr||''),location.href);if(/\/lm\/api\//i.test(u.pathname)&&u.origin&&u.origin!==apiOrigin){apiOrigin=u.origin;}}catch(_){}}
function pushBridgeMemGateState(enabledFlag){try{W.postMessage({type:BRIDGE_EVENT_TYPE,kind:'set_gate_cfg',enabled:Boolean(enabledFlag)},'*');}catch(_){}}
function syncBridgeGateNeeded(){const ctx=typeof getActiveStoryContext==='function'?getActiveStoryContext():null;const isMem=Boolean(ctx&&typeof memZoneCfg==='object'&&memZoneCfg.enabled&&typeof getEffectiveMemMode==='function'&&getEffectiveMemMode(ctx.storyId)==='memory');const hasQuick=Boolean(ctx&&typeof extrasRuntime==='object'&&(extrasRuntime.onceIds.size>0||extrasRuntime.longIds.size>0||extrasRuntime.pendingOnceCleanup||Boolean(extrasRuntime.syncPromise)));pushBridgeMemGateState(Boolean(isMem||hasQuick));}
function installPageContextBridge(){try{W.addEventListener('message',(ev)=>{if(!ev||ev.source!==W||!ev.data||ev.data.type!==BRIDGE_EVENT_TYPE)return;const d=ev.data;if(d.kind==='ready'){pageBridgeStatus='active';syncBridgeGateNeeded();return;}
if(d.kind==='api-meta'){if(d.url)adoptApiOriginFromUrl(d.url);if(d.token){const t=normalizeLmToken(d.token);if(t)authToken=t;}
return;}
if(d.kind==='chat_before_send_req'){if(typeof memZoneHandleBeforeSendGate==='function')void memZoneHandleBeforeSendGate(d);else W.postMessage({type:BRIDGE_EVENT_TYPE,kind:'chat_before_send_ok',reqId:d.reqId},'*');return;}
if(d.kind==='chat-started'){if(typeof memZoneOnChatStarted==='function')memZoneOnChatStarted(d);return;}
if(d.kind==='chat-settled'){if(typeof onChatCompletionSettled==='function')onChatCompletionSettled(d.storyId||'',d.characterMessageId||'');if(typeof memZoneOnChatSettled==='function')void memZoneOnChatSettled(d);return;}
if(d.kind==='story-reset'){if(typeof memZoneOnStoryReset==='function')void memZoneOnStoryReset(d);return;}
if(d.kind==='chat-mutated'){if(typeof memZoneOnChatMutated==='function')memZoneOnChatMutated(d);return;}});const bridgeCode=`(function(){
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
      })();`;const inject=()=>{try{const s=document.createElement('script');s.textContent=bridgeCode;(document.head||document.documentElement).appendChild(s);s.remove();}catch(err){pageBridgeStatus='blocked';addDiagLog('warn','桥接注入受限',err?.message||String(err));}};if(document.documentElement)inject();else document.addEventListener('DOMContentLoaded',inject,{once:true});}catch(_){pageBridgeStatus='blocked';}}
try{installPageContextBridge();}catch(_){}
try{scanStoredAuth();}catch(_){}
const LMH_IDB_NAME='lmh_persist_vault_v3';const LMH_IDB_STORE='kv';let lmhIdbPromise=null;const LOCAL_BACKUP_META_KEY='lmh_local_backup_meta_v1';const BACKUP_REMIND_DAYS=14;const BACKUP_SNOOZE_DAYS=3;const storageHealth={gmOk:(typeof GM!=='undefined'&&typeof GM.setValue==='function'&&typeof GM.getValue==='function')||(typeof GM_setValue==='function'&&typeof GM_getValue==='function'),idbOk:null,quotaUsage:0,quotaLimit:0,quotaRatio:0,quotaRemain:0,quotaWarn:false,quotaCheckedAt:0,writeError:'',writeErrorAt:0,writeWarnToastAt:0,persisted:null,};let localBackupMeta={lastBackupAt:0,firstSeenCoreAt:0,snoozeUntil:0};function loadLocalBackupMetaSync(){try{const raw=W.localStorage.getItem(LOCAL_BACKUP_META_KEY);if(raw){const p=JSON.parse(raw);if(p&&typeof p==='object'){localBackupMeta={lastBackupAt:Number(p.lastBackupAt)||0,firstSeenCoreAt:Number(p.firstSeenCoreAt)||0,snoozeUntil:Number(p.snoozeUntil)||0,};}}}catch(_){}}
loadLocalBackupMetaSync();async function hydrateLocalBackupMeta(){try{const raw=await storeGet(LOCAL_BACKUP_META_KEY,null);const p=typeof raw==='string'?JSON.parse(raw):raw;if(p&&typeof p==='object'){localBackupMeta.lastBackupAt=Math.max(localBackupMeta.lastBackupAt,Number(p.lastBackupAt)||0);localBackupMeta.firstSeenCoreAt=localBackupMeta.firstSeenCoreAt&&Number(p.firstSeenCoreAt)?Math.min(localBackupMeta.firstSeenCoreAt,Number(p.firstSeenCoreAt)):(localBackupMeta.firstSeenCoreAt||Number(p.firstSeenCoreAt)||0);localBackupMeta.snoozeUntil=Math.max(localBackupMeta.snoozeUntil,Number(p.snoozeUntil)||0);}}catch(_){}
if(!localBackupMeta.firstSeenCoreAt&&countCoreLocalAssets()>=2){localBackupMeta.firstSeenCoreAt=Date.now();void saveLocalBackupMetaNow();}}
async function saveLocalBackupMetaNow(){const str=JSON.stringify(localBackupMeta);try{W.localStorage.setItem(LOCAL_BACKUP_META_KEY,str);}catch(_){}
try{await Promise.all([gmRawWrite(LOCAL_BACKUP_META_KEY,str),lmhIdbSet(LOCAL_BACKUP_META_KEY,str)]);}catch(_){}}
function countCoreLocalAssets(){return(state.maskLibrary?.length||0)+(state.maskSharedLibrary?.length||0)+(state.wbMasterBooks?.length||0)+(state.wbMasterEntries?.length||0)+(state.quickCmds?.length||0)+(state.extraStories?.length||0);}
function isStorageEmergencyWarn(){return Boolean(storageHealth.quotaWarn||storageHealth.writeError||(!storageHealth.gmOk&&storageHealth.idbOk===false));}
function shouldShow14DayBackupReminder(){if(psRuntime?.conf?.repo&&psRuntime?.conf?.pat)return false;if(countCoreLocalAssets()<2)return false;const now=Date.now();if(localBackupMeta.snoozeUntil&&now<localBackupMeta.snoozeUntil)return false;const refTs=localBackupMeta.lastBackupAt||localBackupMeta.firstSeenCoreAt;if(!refTs)return false;return(now-refTs)>=BACKUP_REMIND_DAYS*24*3600*1000;}
function refreshStorageWarningUi(){if(!uiReady||!panel)return;const dot=panel.querySelector('#lmh-guide-dot');if(dot)dot.hidden=!isStorageEmergencyWarn();if(state.view==='home')renderHomeView();}
function recordStorageWriteFailure(errMsg='',isQuota=false){const clean=String(errMsg||(isQuota?'浏览器存储空间已满':'双库写入失败')).slice(0,120);storageHealth.writeError=clean;storageHealth.writeErrorAt=Date.now();if(isQuota)storageHealth.quotaWarn=true;addDiagLog('error',isQuota?'存储空间不足（QuotaExceededError）':'本地双库写入异常',clean);const now=Date.now();if(uiReady&&(now-storageHealth.writeWarnToastAt)>15000){storageHealth.writeWarnToastAt=now;if(typeof showPortalToast==='function'){showPortalToast('本地空间不足或写入失败：刚刚的改动可能未保存，请清理临时缓存或导出全量备份','err',5600);}}
refreshStorageWarningUi();}
async function checkBrowserStorageQuota(force=false){const now=Date.now();if(!force&&storageHealth.quotaCheckedAt&&(now-storageHealth.quotaCheckedAt)<30000)return storageHealth;storageHealth.quotaCheckedAt=now;try{const estFn=W.navigator?.storage?.estimate||navigator?.storage?.estimate;if(typeof estFn!=='function')return storageHealth;const est=await(W.navigator?.storage?.estimate?W.navigator.storage.estimate():navigator.storage.estimate());const usage=Number(est?.usage)||0;const quota=Number(est?.quota)||0;if(quota>0){const prevWarn=storageHealth.quotaWarn;storageHealth.quotaUsage=usage;storageHealth.quotaLimit=quota;storageHealth.quotaRatio=usage/quota;storageHealth.quotaRemain=Math.max(0,quota-usage);storageHealth.quotaWarn=Boolean(storageHealth.quotaRatio>=0.8||storageHealth.quotaRemain<50*1024*1024);if(storageHealth.quotaWarn&&!prevWarn){addDiagLog('warn','浏览器存储空间预警',`已用 ${Math.round(storageHealth.quotaRatio*100)}%，剩余 ${formatBytesSize(storageHealth.quotaRemain)}`);if(uiReady&&typeof showPortalToast==='function'){showPortalToast(`本地存储空间预警：已用 ${Math.round(storageHealth.quotaRatio*100)}%（剩 ${formatBytesSize(storageHealth.quotaRemain)}），建议清理临时缓存或导出全量备份`,'warn',5200);}
refreshStorageWarningUi();}}}catch(_){}
return storageHealth;}
async function requestStoragePersistenceSilent(){try{const st=W.navigator?.storage||navigator?.storage;if(!st)return;if(typeof st.persisted==='function'){const already=await st.persisted();if(already){storageHealth.persisted=true;return;}}
if(typeof st.persist==='function'){storageHealth.persisted=Boolean(await st.persist());}}catch(_){}}
function openPersistIdb(){if(lmhIdbPromise)return lmhIdbPromise;lmhIdbPromise=new Promise((resolve)=>{try{const idb=W.indexedDB||window.indexedDB;if(!idb){storageHealth.idbOk=false;resolve(null);return;}
let settled=false;const done=(db)=>{if(!settled){settled=true;resolve(db);}};const timer=setTimeout(()=>done(null),1800);const req=idb.open(LMH_IDB_NAME,1);req.onupgradeneeded=()=>{try{if(!req.result.objectStoreNames.contains(LMH_IDB_STORE))req.result.createObjectStore(LMH_IDB_STORE);}catch(_){}};req.onsuccess=()=>{clearTimeout(timer);storageHealth.idbOk=true;done(req.result);};req.onerror=()=>{clearTimeout(timer);storageHealth.idbOk=false;lmhIdbPromise=null;done(null);};req.onblocked=()=>{clearTimeout(timer);storageHealth.idbOk=false;done(null);};}catch(_){lmhIdbPromise=null;resolve(null);}});return lmhIdbPromise;}
async function lmhIdbGet(key){const db=await openPersistIdb();if(!db)return undefined;return new Promise((resolve)=>{try{let settled=false;const done=(v)=>{if(!settled){settled=true;resolve(v);}};const timer=setTimeout(()=>done(undefined),1500);const req=db.transaction(LMH_IDB_STORE,'readonly').objectStore(LMH_IDB_STORE).get(String(key));req.onsuccess=()=>{clearTimeout(timer);done(req.result);};req.onerror=()=>{clearTimeout(timer);done(undefined);};}catch(_){resolve(undefined);}});}
async function lmhIdbSet(key,valStr){const db=await openPersistIdb();if(!db)return false;return new Promise((resolve)=>{try{let settled=false;const done=(ok)=>{if(!settled){settled=true;resolve(ok);}};const timer=setTimeout(()=>done(false),1600);const tx=db.transaction(LMH_IDB_STORE,'readwrite');tx.objectStore(LMH_IDB_STORE).put(String(valStr),String(key));const isQuotaErr=(e)=>Boolean(e&&(e.name==='QuotaExceededError'||/quota|space|storage.*full/i.test(String(e.message||e))));tx.oncomplete=()=>{clearTimeout(timer);done(true);};tx.onerror=()=>{clearTimeout(timer);if(isQuotaErr(tx.error))recordStorageWriteFailure(tx.error?.message||'IndexedDB 空间已满',true);done(false);};tx.onabort=()=>{clearTimeout(timer);if(isQuotaErr(tx.error))recordStorageWriteFailure(tx.error?.message||'IndexedDB 写入中止（空间不足）',true);done(false);};}catch(err){if(err&&(err.name==='QuotaExceededError'||/quota|space/i.test(String(err.message||'')))){recordStorageWriteFailure(err.message||'IndexedDB 空间已满',true);}
resolve(false);}});}
async function gmRawRead(key){try{if(typeof GM!=='undefined'&&typeof GM.getValue==='function'){const v=await GM.getValue(key,undefined);if(v!==undefined&&v!==null)return v;}}catch(_){}
try{if(typeof GM_getValue==='function'){const v=GM_getValue(key,undefined);if(v!==undefined&&v!==null)return v;}}catch(_){}
return undefined;}
async function gmRawWrite(key,str){try{if(typeof GM!=='undefined'&&typeof GM.setValue==='function'){await GM.setValue(key,str);return true;}}catch(err){if(/quota|space|limit/i.test(String(err?.message||err)))recordStorageWriteFailure(String(err?.message||err),true);}
try{if(typeof GM_setValue==='function'){GM_setValue(key,str);return true;}}catch(err){if(/quota|space|limit/i.test(String(err?.message||err)))recordStorageWriteFailure(String(err?.message||err),true);}
return false;}
function isNonEmptyPayload(val){if(val===undefined||val===null)return false;if(typeof val==='string'){const s=val.trim();return Boolean(s&&s!=='null'&&s!=='undefined'&&s!=='[]'&&s!=='{}');}
if(Array.isArray(val))return val.length>0;if(typeof val==='object')return Object.keys(val).length>0;return Boolean(val);}
async function storeGet(key,fallback=null){const[gmVal,idbVal]=await Promise.all([gmRawRead(key),lmhIdbGet(key)]);let lsVal=null;try{lsVal=W.localStorage.getItem(key);}catch(_){}
if(isNonEmptyPayload(gmVal)){if(!isNonEmptyPayload(idbVal))void lmhIdbSet(key,typeof gmVal==='string'?gmVal:JSON.stringify(gmVal));return gmVal;}
if(isNonEmptyPayload(idbVal)){void gmRawWrite(key,typeof idbVal==='string'?idbVal:JSON.stringify(idbVal));return idbVal;}
if(isNonEmptyPayload(lsVal)){void gmRawWrite(key,lsVal);void lmhIdbSet(key,lsVal);return lsVal;}
return gmVal??idbVal??lsVal??fallback;}
async function storeSet(key,val){const str=typeof val==='string'?val:JSON.stringify(val);const[gmOk,idbOk]=await Promise.all([gmRawWrite(key,str),lmhIdbSet(key,str)]);storageHealth.gmOk=Boolean(gmOk);storageHealth.idbOk=Boolean(idbOk);if(!gmOk&&!idbOk){try{W.localStorage.setItem(key,str);recordStorageWriteFailure('脚本库与本地库均写入失败，已临时降级写入网页缓存',false);return true;}catch(err){const isQ=Boolean(err&&(err.name==='QuotaExceededError'||/quota|space/i.test(String(err.message||''))));recordStorageWriteFailure(err?.message||'三层存储全部写入失败',isQ);return false;}}
if(storageHealth.writeError&&(gmOk||idbOk)){storageHealth.writeError='';refreshStorageWarningUi();}
if(str.length>=65536)void checkBrowserStorageQuota(false);return true;}
function acctKey(suffix){const uid=String(currentAccountUid||'default').trim()||'default';return`lmh_u_${uid}_${suffix}`;}
function escHtml(v){return String(v??'').replace(/[&<>"']/g,(ch)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function makeUid(prefix='lm'){return`${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,7)}`;}
function estimateTokens(text){const s=String(text??'');if(!s)return 0;const cjk=(s.match(/[\u3000-\u303f\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]/g)||[]).length;const nonCjk=s.replace(/[\u3000-\u303f\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]/g,' ');const words=(nonCjk.match(/[A-Za-z]+/g)||[]).length;const nums=(nonCjk.match(/\d+/g)||[]).length;const puncts=(nonCjk.match(/[^\sA-Za-z0-9]/g)||[]).length;return Math.max(1,Math.round(cjk*0.85+words*1.0+nums*0.7+puncts*0.45));}
async function copyToClipboard(text){try{if(W.navigator?.clipboard?.writeText){await W.navigator.clipboard.writeText(String(text));return true;}}catch(_){}
try{const ta=document.createElement('textarea');ta.value=String(text);ta.style.cssText='position:fixed;left:-9999px;opacity:0;';document.body.appendChild(ta);ta.select();const ok=document.execCommand('copy');ta.remove();return ok;}catch(_){return false;}}
function downloadBlobFile(filename,blob){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);}
function getTodayDateKey(offsetDays=0){const d=new Date();if(offsetDays)d.setDate(d.getDate()+offsetDays);const pad=(n)=>String(n).padStart(2,'0');return`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;}
function parseDateTimestamp(raw){if(raw==null||raw==='')return 0;if(typeof raw==='number')return raw>1e12?raw:raw*1000;const s=String(raw).trim();if(!s)return 0;const t=Date.parse(s.includes('T')?s:s.replace(/-/g,'/'));return Number.isFinite(t)?t:0;}
function formatDateOnly(ts){const d=new Date(ts);const pad=(n)=>String(n).padStart(2,'0');return`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;}
function formatCompactNum(val){const n=Number(val);if(!Number.isFinite(n))return'-';if(n>=10000)return`${(n/10000).toFixed(2)}w`;return Number(n.toFixed(2)).toLocaleString('zh-CN',{maximumFractionDigits:2});}
function calcRemainingDays(expireStr){const ts=parseDateTimestamp(expireStr);if(!ts)return 0;const diff=ts-Date.now();return diff<=0?0:Math.max(1,Math.ceil(diff/(24*3600*1000)));}
function getActiveStoryContext(){const m=String(W.location.pathname||'').match(/^\/story\/(\d+)\/(\d+)/i);return m?{characterId:m[1],storyId:m[2]}:null;}
function renderCoexistVipBadgesHtml(w){if(!w)return'<span class="lmh-vip-pill none">未同步</span>';const badges=['<span class="lmh-vip-pill bas">普通会员</span>'];if(w.luminiDays>0)badges.push(`<span class="lmh-vip-pill mid" title="到期：${escHtml(w.monthCardExpire||'')}">Lumini 月卡 · 剩${w.luminiDays}天</span>`);if(w.lumaxDays>0)badges.push(`<span class="lmh-vip-pill adv" title="到期：${escHtml(w.bigMonthCardExpire||'')}">Lumax 大月卡 · 剩${w.lumaxDays}天</span>`);return badges.join('');}
const ANTI_BOT_ERR_RE=/频繁|限流|限制|风控|校验|验证|机器人|人机|操作太快|稍后再试|too\s*many|rate\s*limit|captcha|verify|robot|risk|forbidden/i;const antiBotGuard={cooldownUntil:0,batchAbortRequested:false,lastBatchReqTs:0,burstCount:0,nextBreathAt:10,queue:Promise.resolve(),};function randDelayMs(minMs,maxMs){return Math.round(minMs+Math.random()*Math.max(0,maxMs-minMs));}
function isAntiBotCooldownActive(){return Date.now()<antiBotGuard.cooldownUntil;}
function getAntiBotCooldownLeftSec(){return Math.max(0,Math.ceil((antiBotGuard.cooldownUntil-Date.now())/1000));}
function resetBatchAbortFlag(){antiBotGuard.batchAbortRequested=false;antiBotGuard.burstCount=0;antiBotGuard.nextBreathAt=randDelayMs(10,12);}
function requestStopBackgroundTasks(){antiBotGuard.batchAbortRequested=true;addDiagLog('info','用户手动请求中止批量任务');if(typeof bgStopBtnEl!=='undefined'&&bgStopBtnEl){bgStopBtnEl.disabled=true;bgStopBtnEl.textContent='停止中...';}
if(typeof showToast==='function')showToast('正在安全中止当前任务，已拉取数据将自动保留...','warn');}
function triggerAntiBotCircuitBreaker(reasonText=''){const alreadyCooling=isAntiBotCooldownActive();antiBotGuard.cooldownUntil=Date.now()+60000;antiBotGuard.batchAbortRequested=true;addDiagLog('error','触发安全限速自动熔断（冷却 60 秒）',reasonText);if(!alreadyCooling&&typeof showPortalToast==='function'){showPortalToast('检测到网站频控/人机校验风险，已立即停止批量任务并进入 60 秒安全冷却','err',5200);}}
function assertCanStartBatchTask(taskName='批量任务'){if(isAntiBotCooldownActive()){showToast(`当前处于安全冷却中（剩余 ${getAntiBotCooldownLeftSec()} 秒），请稍后再执行「${taskName}」`,'warn');return false;}
if(typeof hasActiveBackgroundTask==='function'&&hasActiveBackgroundTask()){showToast('已有其他批量任务正在安全限速执行，请等待完成或先点「停止」','warn');return false;}
resetBatchAbortFlag();return true;}
async function abortableSleep(ms,respectBatchAbort=true){let left=Math.max(0,Number(ms)||0);while(left>0){if(respectBatchAbort&&(antiBotGuard.batchAbortRequested||isAntiBotCooldownActive()))return false;const chunk=Math.min(120,left);await sleep(chunk);left-=chunk;}
return!(respectBatchAbort&&(antiBotGuard.batchAbortRequested||isAntiBotCooldownActive()));}
function enqueueBatchThrottle(isWrite){const run=async()=>{if(antiBotGuard.batchAbortRequested){const err=new Error('已手动停止任务');err.isUserAbort=true;throw err;}
if(isAntiBotCooldownActive()){const err=new Error(`触发安全冷却保护（剩余 ${getAntiBotCooldownLeftSec()} 秒），已暂停请求`);err.isRateLimited=true;throw err;}
const gap=isWrite?randDelayMs(900,1500):randDelayMs(350,650);const elapsed=Date.now()-antiBotGuard.lastBatchReqTs;if(elapsed<gap){const ok=await abortableSleep(gap-elapsed,true);if(!ok){const err=new Error(isAntiBotCooldownActive()?'已触发安全冷却，任务中止':'已手动停止任务');err.isUserAbort=!isAntiBotCooldownActive();throw err;}}
antiBotGuard.burstCount++;if(antiBotGuard.burstCount>=antiBotGuard.nextBreathAt){antiBotGuard.burstCount=0;antiBotGuard.nextBreathAt=randDelayMs(10,12);const breathMs=randDelayMs(1500,2500);if(typeof statusTextEl!=='undefined'&&statusTextEl&&typeof hasActiveBackgroundTask==='function'&&hasActiveBackgroundTask()){const prevTxt=statusTextEl.textContent||'';if(!prevTxt.includes('安全限速喘息'))statusTextEl.textContent=`${prevTxt}（安全限速喘息 ${(breathMs/1000).toFixed(1)}s...）`;}
const ok=await abortableSleep(breathMs,true);if(!ok){const err=new Error(isAntiBotCooldownActive()?'已触发安全冷却，任务中止':'已手动停止任务');err.isUserAbort=!isAntiBotCooldownActive();throw err;}}
antiBotGuard.lastBatchReqTs=Date.now();};const next=antiBotGuard.queue.then(run,run);antiBotGuard.queue=next.catch(()=>{});return next;}
async function lmApiRequest(path,method='GET',body=null,tokenOverride=null,opts={}){const cleanMethod=String(method||'GET').toUpperCase();const isBatchMode=Boolean(opts?.batchThrottle||(typeof hasActiveBackgroundTask==='function'&&hasActiveBackgroundTask()&&!opts?.bypassThrottle));const isLoginPath=/\/lm\/api\/user\/login$/i.test(String(path||''));if(isAntiBotCooldownActive()&&(isBatchMode||!opts?.allowDuringCooldown)){const err=new Error(`网站安全限速冷却中（剩余 ${getAntiBotCooldownLeftSec()} 秒），请稍候再试`);err.isRateLimited=true;throw err;}
if(isBatchMode){await enqueueBatchThrottle(cleanMethod!=='GET');}
if(tokenOverride===null)scanStoredAuth();const useTok=tokenOverride!==null?normalizeLmToken(tokenOverride):authToken;const url=/^https?:\/\//i.test(path)?path:`${apiOrigin}${path.startsWith('/')?'':'/'}${path}`;const headers={Accept:'application/json, text/plain, */*'};if(useTok)headers.Authorization=useTok;if(body!=null)headers['Content-Type']='application/json';const res=await rawFetch(url,{method:cleanMethod,headers,credentials:'omit',cache:'no-store',body:body!=null?JSON.stringify(body):undefined,});const text=await res.text();let json=null;try{json=text?JSON.parse(text):null;}catch(_){}
if(!res.ok){const msg=json?.message||json?.msg||text.slice(0,160)||`HTTP ${res.status}`;const err=new Error(`HTTP ${res.status}：${msg}`);err.status=res.status;addDiagLog('error',`接口异常 ${cleanMethod} ${path}`,err.message);if(!isLoginPath&&(res.status===429||res.status===403||ANTI_BOT_ERR_RE.test(msg))){triggerAntiBotCircuitBreaker(`HTTP ${res.status} ${path}：${msg}`);err.isRateLimited=true;}
throw err;}
if(json&&Object.prototype.hasOwnProperty.call(json,'code')&&Number(json.code)!==200){const bizMsg=String(json.message||json.msg||`code=${json.code}`);const err=new Error(bizMsg);err.status=Number(json.code);addDiagLog('warn',`业务错误 ${cleanMethod} ${path}`,err.message);if(!isLoginPath&&(Number(json.code)===429||Number(json.code)===403||ANTI_BOT_ERR_RE.test(bizMsg))){triggerAntiBotCircuitBreaker(`code=${json.code} ${path}：${bizMsg}`);err.isRateLimited=true;}
throw err;}
return json&&Object.prototype.hasOwnProperty.call(json,'data')?json.data:json;}
const apiGetMyUserInfo=(tok=null)=>lmApiRequest('/lm/api/user/info/V1','GET',null,tok);const apiGetWalletInfo=(tok=null)=>lmApiRequest('/lm/api/user/account/info/V1','GET',null,tok);const apiGetBalanceList=(pageSize=20,cursor='',tok=null)=>lmApiRequest(`/lm/api/user/balance/change/list/v2?pageSize=${pageSize}${cursor?`&cursor=${encodeURIComponent(cursor)}`:''}`,'GET',null,tok);const apiLoginByEmail=(email,password)=>lmApiRequest('/lm/api/user/login','POST',{nickName:String(email).trim(),password:String(password)},'');const apiGetFollowList=(uid,pageNum=1,pageSize=30)=>lmApiRequest(`/lm/api/follow/list?uid=${encodeURIComponent(uid)}&pageNum=${pageNum}&pageSize=${pageSize}`,'GET');const apiToggleFollowAuthor=(followeeUid,isFollow)=>lmApiRequest('/lm/api/follow/operate/follow','POST',{followeeUid:String(followeeUid),isFollow:Boolean(isFollow)});const apiGetRecordsPage=(tab='RECENT',pageNum=1,pageSize=15)=>lmApiRequest(`/lm/api/story/chat/history/records-page/V2?pageNum=${pageNum}&pageSize=${pageSize}&tab=${encodeURIComponent(tab)}&sort=RECENT`,'GET');const apiGetUserInfoByUid=(uid)=>lmApiRequest(`/lm/api/user/info/V1?uid=${encodeURIComponent(uid)}`,'GET');const apiGetCharacterDetail=(characterId,storyId='')=>lmApiRequest(`/lm/api/character/v2/details/V1?characterId=${encodeURIComponent(characterId)}${storyId?`&storyId=${encodeURIComponent(storyId)}`:''}`,'GET');const apiGetCharacterCardDetail=(characterId)=>lmApiRequest(`/lm/api/character/v2/details/card/V1?characterId=${encodeURIComponent(characterId)}`,'GET');const apiGetScenarioList=(characterId)=>lmApiRequest(`/lm/api/character/scenario/list/V2?characterId=${encodeURIComponent(characterId)}`,'GET');const apiCreateStory=(characterId,scenarioId)=>lmApiRequest('/lm/api/story/create','POST',{characterId:Number(characterId),scenarioId:Number(scenarioId)});const apiToggleCollect=(characterId,isCollect)=>lmApiRequest('/lm/api/collect/operate/collect','POST',{isCollect:Boolean(isCollect),characterId:Number(characterId)});const apiGetCreatorWorks=(uid,pageNum=1,pageSize=18)=>lmApiRequest(`/lm/api/collect/work/list?uid=${encodeURIComponent(uid)}&pageNum=${pageNum}&pageSize=${pageSize}`,'GET');const apiGetChatSetting=(storyId)=>lmApiRequest(`/lm/api/story/chat/get/setting/v1?storyId=${encodeURIComponent(storyId)}`,'GET');const apiSetChatSetting=(payload)=>lmApiRequest('/lm/api/story/chat/setting','POST',payload);const apiGetRuntimeWbSummary=(storyId)=>lmApiRequest(`/lm/api/worldbook/runtime/details?storyId=${encodeURIComponent(storyId)}`,'GET');const apiGetWorldbookList=(pageSize=20,cursorTime='',cursorId='')=>{let qs=`pageSize=${pageSize}&sort=update_time`;if(cursorTime)qs+=`&cursorTime=${encodeURIComponent(cursorTime)}`;if(cursorId)qs+=`&cursorId=${encodeURIComponent(cursorId)}`;return lmApiRequest(`/lm/api/worldbook/mine/list/V2?${qs}`,'GET');};const apiGetWorldbookDetail=(wbNo)=>lmApiRequest(`/lm/api/worldbook/detail?wbNo=${encodeURIComponent(wbNo)}`,'GET');const apiSaveWorldbook=(payload)=>lmApiRequest('/lm/api/worldbook/save','POST',payload);const apiDeleteWorldbook=(wbNo)=>lmApiRequest(`/lm/api/worldbook/delete?wbNo=${encodeURIComponent(wbNo)}`,'POST');const apiGetPlazaWorldbookList=({pageSize=20,sort='hot',tag='',lastId='',keyword=''}={})=>{let qs=`pageSize=${pageSize}&sort=${encodeURIComponent(sort||'hot')}`;if(tag)qs+=`&tag=${encodeURIComponent(tag)}`;if(lastId)qs+=`&lastId=${encodeURIComponent(lastId)}`;if(keyword)qs+=`&keyword=${encodeURIComponent(keyword)}`;return lmApiRequest(`/lm/api/worldbook/plaza/list/V2?${qs}`,'GET');};const apiGetPlazaWorldbookDetail=(plazaNo)=>lmApiRequest(`/lm/api/worldbook/plaza/detail/V2?plazaNo=${encodeURIComponent(plazaNo)}`,'GET');const apiGetOfficialMemInfo=(storyId)=>lmApiRequest(`/lm/api/story/memory/additional/info?storyId=${encodeURIComponent(storyId)}`,'GET');const apiSetOfficialMemConfig=(payload)=>lmApiRequest('/lm/api/story/memory/set/config','POST',payload);const apiGetMessageList=(storyId,pageSize=35,messageId='')=>lmApiRequest(`/lm/api/story/message-list?storyId=${encodeURIComponent(storyId)}&includeMessageId=1&pageSize=${pageSize}${messageId?`&messageId=${encodeURIComponent(messageId)}`:''}`,'GET');const apiSaveMessage=(messageId,message)=>lmApiRequest('/lm/api/story/message/save','POST',{messageId:String(messageId),message:String(message)});const apiGetMaskList=(storyId,pageNo=1,pageSize=50)=>lmApiRequest(`/lm/api/mask/list/v2?storyId=${encodeURIComponent(storyId||0)}&pageNo=${pageNo}&pageSize=${pageSize}&sort=createdAsc`,'GET');const apiGetCurrentMask=(storyId)=>lmApiRequest(`/lm/api/mask/details?storyId=${encodeURIComponent(storyId)}`,'GET');const apiSaveMask=(payload)=>lmApiRequest('/lm/api/mask/save','POST',payload);const apiSwitchMask=(storyId,maskId)=>lmApiRequest('/lm/api/mask/switch','POST',{storyId:Number(storyId),maskId:String(maskId),applied:true});const apiDeleteMask=(maskId)=>lmApiRequest(`/lm/api/mask/del?maskId=${encodeURIComponent(maskId)}`,'GET');const apiGetArchiveList=(characterId,pageNo=1,pageSize=20)=>lmApiRequest(`/lm/api/archive/list?characterId=${encodeURIComponent(characterId)}&pageNo=${pageNo}&pageSize=${pageSize}`,'GET');const apiCreateArchiveAndNewStory=(storyId,archiveName='')=>lmApiRequest('/lm/api/archive/archive','POST',archiveName?{storyId:Number(storyId),archiveName:String(archiveName)}:{storyId:Number(storyId)});const apiRenameArchive=(storyId,archiveName)=>lmApiRequest('/lm/api/archive/rename','POST',{storyId:Number(storyId),archiveName:String(archiveName)});const apiDeleteArchive=(storyId)=>lmApiRequest('/lm/api/archive/del','POST',{storyId:Number(storyId)});const apiRestartStory=(storyId)=>lmApiRequest('/lm/api/story/restart','POST',{storyId:Number(storyId)});const GLOBAL_KEYS={accountsVault:'lmh_accounts_vault_v3',sharedMasks:'lmh_shared_masks_global_v3',wbMasterEntries:'lmh_wb_master_entries_v3',wbMasterBooks:'lmh_wb_master_books_v3',wbSnapshots:'lmh_wb_snapshots_v3',wbGuard:'lmh_wb_guard_v3',costAlert:'lmh_cost_alert_v3',lastActiveUid:'lmh_last_active_uid_v3',quickCmds:'lmh_quick_cmds_v1',extraStories:'lmh_extra_stories_v1',extrasGroups:'lmh_extras_groups_v1',};const state={view:'home',currentUser:null,accountsVault:[],costAlertEnabled:true,followAuthors:[],followTotal:0,roles:[],recentUncollected:[],recentLoading:false,recentLoadedOnce:false,recentSelectedIds:new Set(),rolesTab:'all',rolesSearch:'',rolesScanning:false,rolesBatchBusy:false,starAnimIds:new Set(),scenariosByChar:new Map(),rolesExpandedScenarios:new Set(),rolesLoadingScenarios:new Set(),authorWorksCache:new Map(),authorProfileCache:new Map(),authorExpandedUids:new Set(),authorHiddenExpandedUids:new Set(),authorLoadingUids:new Set(),authorSelectedWorks:new Set(),authorPinnedUids:[],authorCustomUids:[],maskLibrary:[],maskSharedLibrary:[],maskCloudList:[],maskCurrentCloudId:'',maskStoryCurrentMaskMap:{},maskStoryWbMap:{},maskRoleCatalog:[],maskScenarioCache:{},maskRoleBindings:{},maskScenarioBindings:{},maskAutoRefreshAfterSwitch:false,maskAutoSwitchBound:false,maskExpandedGroups:new Set(),maskExpandedScenarios:new Set(),maskLoadingChars:new Set(),maskSharedOpen:false,maskStagingOpen:false,maskEmptyDefaultsOpen:false,maskSearch:'',maskBusy:false,maskForegroundBusy:false,wbTab:'mine',wbGroupOpen:{mbooks:false,mentries:false,books:true},wbActiveKey:'',wbList:[],wbDetailCache:new Map(),wbDirtyNos:new Set(),wbDirtyMasterIds:new Set(),wbSelectedByKey:new Map(),wbLoadingNos:new Set(),wbMasterEntries:[],wbMasterBooks:[],wbSnapshots:[],wbAutoGuard:true,wbCurrentStoryWbNo:'',wbCurrentStoryWbName:'',wbSearch:'',wbBusy:false,wbForegroundBusy:false,wbPlazaItems:[],wbPlazaSort:'hot',wbPlazaTag:'',wbPlazaViewMode:'list',wbPlazaAuthorFilter:'',wbPlazaExpandedAuthors:new Set(),wbPlazaSearch:'',wbPlazaHasMore:false,wbPlazaNextLastId:'',wbPlazaLoading:false,wbPlazaLoadedOnce:false,wbPlazaDetailCache:new Map(),wbPlazaLoadingNos:new Set(),wbPlazaActiveNo:'',quickCmds:[],extraStories:[],extrasGroups:{cmd:['未分类'],story:['未分类'],cmdInit:false,storyInit:false},extrasTab:'cmd',extrasSearch:'',extrasExpandedGroups:{cmd:new Set(),story:new Set()},updateChecking:false,updateAvailable:false,updateDismissed:false,latestVersion:'',updateNote:'',updateInstallUrl:'',updateCheckedAt:0,statusText:'准备就绪',statusTone:'info',progressPct:0,lastStoryId:'',};let saveTimer=0;let globalCacheHydrated=false;let cacheLoadingCount=0;let accountCacheLoaded=false;let loadedAccountUid='';let allowEmptyRolesWrite=false;let allowEmptyMasksWrite=false;const cacheKnownCounts=new Map();const userExplicitEmptyKeys=new Set();function isGlobalCacheSafeToWrite(){return Boolean(globalCacheHydrated&&cacheLoadingCount===0);}
function isAccountCacheSafeToWrite(){return Boolean(isGlobalCacheSafeToWrite()&&accountCacheLoaded&&currentAccountUid&&loadedAccountUid===currentAccountUid);}
function recordCacheKnownCount(key,count){if(!key)return;const n=Math.max(0,Number(count)||0);if(n>0){cacheKnownCounts.set(key,n);userExplicitEmptyKeys.delete(key);}else if(!cacheKnownCounts.has(key)){cacheKnownCounts.set(key,0);}}
function markUserExplicitEmptyKey(key){if(!key)return;userExplicitEmptyKeys.add(key);cacheKnownCounts.set(key,0);}
async function guardedStoreSet(key,val,itemCount,allowEmpty=false){const prevKnown=Number(cacheKnownCounts.get(key)||0);const curCnt=Math.max(0,Number(itemCount)||0);if(curCnt===0&&prevKnown>0&&!allowEmpty&&!userExplicitEmptyKeys.has(key)){addDiagLog('warn',`防清空护栏：已拦截 ${key} 的异常空写盘（保留原有 ${prevKnown} 条）`);return false;}
const ok=await storeSet(key,val);if(ok){if(curCnt>0)recordCacheKnownCount(key,curCnt);else if(allowEmpty||userExplicitEmptyKeys.has(key))cacheKnownCounts.set(key,0);}
return ok;}
function rememberLastActiveUid(uid){const clean=String(uid||'').trim();if(!clean||clean==='default')return;try{W.localStorage.setItem(GLOBAL_KEYS.lastActiveUid,clean);}catch(_){}
void storeSet(GLOBAL_KEYS.lastActiveUid,clean);}
function serializeAuthorWorksCache(){const out={};for(const[uid,works]of state.authorWorksCache.entries()){if(uid&&Array.isArray(works))out[uid]=works;}
return out;}
function serializeAuthorProfileCache(){const out={};for(const[uid,prof]of state.authorProfileCache.entries()){if(uid&&prof&&typeof prof==='object')out[uid]=prof;}
return out;}
function scheduleSaveAll(){if(!isGlobalCacheSafeToWrite())return;clearTimeout(saveTimer);saveTimer=setTimeout(()=>{void saveAllStateNow();},650);}
async function saveAllStateNow(){clearTimeout(saveTimer);saveTimer=0;if(!isGlobalCacheSafeToWrite()){addDiagLog('warn','读盘完成锁：跳过未就绪时的全量写盘');return;}
const ops=[guardedStoreSet(GLOBAL_KEYS.accountsVault,state.accountsVault,state.accountsVault.length),guardedStoreSet(GLOBAL_KEYS.sharedMasks,state.maskSharedLibrary,state.maskSharedLibrary.length),guardedStoreSet(GLOBAL_KEYS.wbMasterEntries,state.wbMasterEntries,state.wbMasterEntries.length),guardedStoreSet(GLOBAL_KEYS.wbMasterBooks,state.wbMasterBooks,state.wbMasterBooks.length),storeSet(GLOBAL_KEYS.wbSnapshots,state.wbSnapshots.slice(0,30)),storeSet(GLOBAL_KEYS.wbGuard,state.wbAutoGuard?'1':'0'),storeSet(GLOBAL_KEYS.costAlert,state.costAlertEnabled?'1':'0'),guardedStoreSet(GLOBAL_KEYS.quickCmds,state.quickCmds,state.quickCmds.length),guardedStoreSet(GLOBAL_KEYS.extraStories,state.extraStories,state.extraStories.length),storeSet(GLOBAL_KEYS.extrasGroups,state.extrasGroups),];if(isAccountCacheSafeToWrite()){ops.push(storeSet(GLOBAL_KEYS.lastActiveUid,currentAccountUid));if(state.roles.length>0||allowEmptyRolesWrite||userExplicitEmptyKeys.has(acctKey('roles_v3'))){ops.push(guardedStoreSet(acctKey('roles_v3'),state.roles,state.roles.length,allowEmptyRolesWrite));}
if(state.recentLoadedOnce||state.recentUncollected.length>0||allowEmptyRolesWrite){ops.push(storeSet(acctKey('recent_uncol_v1'),state.recentUncollected));}
if(state.followAuthors.length>0||state.followTotal>0||state.authorPinnedUids.length>0||allowEmptyRolesWrite){ops.push(storeSet(acctKey('follows_v3'),{total:state.followTotal,list:state.followAuthors,pinned:state.authorPinnedUids,customUids:state.authorCustomUids,}));}
if(state.authorWorksCache.size>0||allowEmptyRolesWrite){ops.push(storeSet(acctKey('author_works_v3'),serializeAuthorWorksCache()));}
if(state.authorProfileCache.size>0){ops.push(storeSet(acctKey('author_profiles_v3'),serializeAuthorProfileCache()));}
if(state.maskLibrary.length>0||allowEmptyMasksWrite||userExplicitEmptyKeys.has(acctKey('masks_v3'))){ops.push(guardedStoreSet(acctKey('masks_v3'),state.maskLibrary,state.maskLibrary.length,allowEmptyMasksWrite));}
if(state.maskRoleCatalog.length>0){ops.push(storeSet(acctKey('mask_roles_v3'),state.maskRoleCatalog));}
if(Object.keys(state.maskScenarioCache||{}).length>0){ops.push(storeSet(acctKey('mask_scenarios_v3'),state.maskScenarioCache));}
ops.push(storeSet(acctKey('mask_cfg_v3'),{bindings:state.maskRoleBindings,scenarioBindings:state.maskScenarioBindings,storyWbMap:state.maskStoryWbMap,storyMaskMap:state.maskStoryCurrentMaskMap,autoRefresh:state.maskAutoRefreshAfterSwitch,autoSwitch:state.maskAutoSwitchBound,}));if(state.wbList.length>0){ops.push(storeSet(acctKey('wb_list_v3'),state.wbList));}
if(state.lastStoryId){ops.push(storeSet(acctKey('last_sid_v3'),String(state.lastStoryId)));}
allowEmptyRolesWrite=false;allowEmptyMasksWrite=false;}
await Promise.all(ops);}
function parseWalletFromApi(info){if(!info||typeof info!=='object')return null;const copper=Number(info.dailyTimes||0);const copperLimit=Number(info.dailyInitTimes||90)||90;const silver=Number(info.welfareTimes||0);const gold=Number(info.rechargeTimes||0);const luminiDays=Number(info.buyMonthCard)===1?calcRemainingDays(info.monthCardExpire):0;const lumaxDays=Number(info.buyBigMonthCard)===1?calcRemainingDays(info.bigMonthCardExpire):0;return{copper,copperLimit,silver,gold,total:copper+silver+gold,luminiDays,lumaxDays,monthCardExpire:info.monthCardExpire||'',bigMonthCardExpire:info.bigMonthCardExpire||'',updatedAt:Date.now(),};}
function getCurrentAccountDisplayLabel(){const uid=state.currentUser?.uid||currentAccountUid;const hit=uid?state.accountsVault.find((a)=>String(a.uid)===String(uid)):null;return hit?.label||state.currentUser?.nickName||(uid?`账号 ${String(uid).slice(-4)}`:'未登录');}
async function syncCurrentUserSnapshot(silent=true){scanStoredAuth();if(!authToken)return null;try{const[uInfo,wInfo,txData]=await Promise.all([apiGetMyUserInfo(),apiGetWalletInfo(),apiGetBalanceList(10).catch(()=>null),]);const wallet=parseWalletFromApi(wInfo);if(uInfo&&uInfo.uid){const liveUid=String(uInfo.uid);currentAccountUid=liveUid;rememberLastActiveUid(liveUid);state.currentUser={uid:currentAccountUid,nickName:String(uInfo.nickName||'Lumeow 用户'),avatarUrl:String(uInfo.avatarUrl||''),email:String(uInfo.email||''),followerCount:Number(uInfo.followerCount||0)||0,wallet,updatedAt:Date.now(),};const existing=state.accountsVault.find((a)=>String(a.uid)===currentAccountUid);if(existing){existing.token=authToken;existing.nickName=state.currentUser.nickName;existing.avatarUrl=state.currentUser.avatarUrl;if(state.currentUser.email&&!existing.email)existing.email=state.currentUser.email;existing.wallet=wallet;existing.updatedAt=Date.now();if(isGlobalCacheSafeToWrite())void guardedStoreSet(GLOBAL_KEYS.accountsVault,state.accountsVault,state.accountsVault.length);}
if(!accountCacheLoaded||loadedAccountUid!==currentAccountUid){clearTimeout(saveTimer);saveTimer=0;accountCacheLoaded=false;await loadAccountScopedCache();}
if(state.followTotal===0&&state.currentUser.followerCount>0){state.followTotal=state.currentUser.followerCount;}}
if(txData&&Array.isArray(txData.list))seedCostBaseline(txData.list);if(uiReady&&(state.view==='home'||state.view==='accounts'))renderAll();return state.currentUser;}catch(err){if(!silent)showToast(`刷新失败：${err?.message||err}`,'warn');return null;}}
async function saveCurrentAccountToVault(customLabel=''){const u=state.currentUser||await syncCurrentUserSnapshot(false);if(!u||!u.uid||!authToken){showToast('未检测到当前登录账号','err');return false;}
const label=String(customLabel||'').trim()||(state.accountsVault.length===0?'主号':u.nickName);const idx=state.accountsVault.findIndex((a)=>String(a.uid)===String(u.uid));const rec={uid:String(u.uid),label,email:u.email||(idx>=0?state.accountsVault[idx].email:''),password:idx>=0?(state.accountsVault[idx].password||''):'',token:authToken,nickName:u.nickName,avatarUrl:u.avatarUrl,wallet:u.wallet,updatedAt:Date.now(),};if(idx>=0)state.accountsVault[idx]=rec;else state.accountsVault.push(rec);await saveAllStateNow();showToast(`已保存账号「${label}」`,'ok');renderAll();return true;}
async function addAccountByEmailPassword(email,password,label=''){const em=String(email||'').trim();const pw=String(password||'');if(!em||!pw)throw new Error('请填写邮箱和密码');const tok=normalizeLmToken(await apiLoginByEmail(em,pw));if(!tok)throw new Error('登录未返回有效凭证');const[uInfo,wInfo]=await Promise.all([apiGetMyUserInfo(tok),apiGetWalletInfo(tok)]);const uid=String(uInfo?.uid||'');if(!uid)throw new Error('读取账号信息失败');const wallet=parseWalletFromApi(wInfo);const finalLabel=String(label||'').trim()||String(uInfo.nickName||em.split('@')[0]);const idx=state.accountsVault.findIndex((a)=>String(a.uid)===uid);const rec={uid,label:finalLabel,email:em,password:pw,token:tok,nickName:String(uInfo.nickName||finalLabel),avatarUrl:String(uInfo.avatarUrl||''),wallet,updatedAt:Date.now(),};if(idx>=0)state.accountsVault[idx]=rec;else state.accountsVault.push(rec);await saveAllStateNow();return rec;}
async function switchToVaultAccount(acc){if(!acc)return;setStatus(`正在切换至「${acc.label}」...`,'info');try{let useTok=normalizeLmToken(acc.token);let valid=false;if(useTok){try{const ck=await apiGetMyUserInfo(useTok);if(ck&&String(ck.uid)===String(acc.uid))valid=true;}catch(_){}}
if(!valid&&acc.email&&acc.password){useTok=normalizeLmToken(await apiLoginByEmail(acc.email,acc.password));if(!useTok)throw new Error('重新登录失败');acc.token=useTok;acc.updatedAt=Date.now();await saveAllStateNow();}else if(!valid){throw new Error('登录凭证已过期，请重新输入邮箱密码保存');}
W.localStorage.setItem('jwt',useTok);showPortalToast(`已切换至「${acc.label}」，正在刷新页面...`,'ok');setTimeout(()=>W.location.reload(),450);}catch(err){setStatus(`切号失败：${err?.message||err}`,'err');showToast(`切号失败：${err?.message||err}`,'err');}}
const costAlertRuntime={baselineReady:false,lastSeenKey:'',lastSeenTs:0,probeSeq:0,timers:[],recentFliedKeys:new Set()};function clearCostProbeTimers(){while(costAlertRuntime.timers.length)clearTimeout(costAlertRuntime.timers.pop());}
function isConsumptionRow(r){if(!r||typeof r!=='object')return false;const amt=Number(r.amount);return(r.type==='消费'||(Number.isFinite(amt)&&amt<0))&&(Number(r.copperDelta||0)<0||Number(r.silverDelta||0)<0||Number(r.goldDelta||0)<0||amt<0);}
function makeBalanceKey(r){return String(r?.recordKey||r?.entryId||`${r?.createTime}|${r?.amount}|${r?.messageId}|${r?.details}`);}
function seedCostBaseline(rows){if(!Array.isArray(rows)||costAlertRuntime.baselineReady)return;const top=rows.find(isConsumptionRow);costAlertRuntime.lastSeenKey=top?makeBalanceKey(top):'';costAlertRuntime.lastSeenTs=top?(parseDateTimestamp(top.createTime)||Date.now()):(Date.now()-60000);costAlertRuntime.baselineReady=true;}
function showCostFlyNumber(spentAbs,coinTone='copper'){const num=Math.abs(Number(spentAbs));if(!Number.isFinite(num)||num<=0)return;const valStr=Number(num.toFixed(2)).toString();const portal=ensurePortal();const toneClass=coinTone==='gold'?'is-gold':(coinTone==='silver'?'is-silver':'is-copper');const rand=(a,b)=>a+Math.random()*(b-a);const sparkSvg='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0.6 L9.5 6.5 L15.4 8 L9.5 9.5 L8 15.4 L6.5 9.5 L0.6 8 L6.5 6.5 Z"/></svg>';const vw=W.innerWidth||390,vh=W.innerHeight||720;let x=vw-52,rightOffset=34,y=Math.round(vh*0.45),side='right';if(fab){const rc=fab.getBoundingClientRect();if(rc.width>0&&rc.height>0){y=Math.round(rc.top+rc.height*rand(0.12,0.48));if(rc.left+rc.width/2<vw/2){side='left';x=Math.round(rc.right+rand(6,12));}else{side='right';rightOffset=Math.round((vw-rc.left)+rand(10,16));}}}
const openDir=side==='left'?1:-1;const starCount=Math.random()<0.55?5:4;const zones=[{lx:[2,24],ty:[0,22]},{lx:[46,72],ty:[-2,18]},{lx:[76,98],ty:[10,34]},{lx:[72,96],ty:[64,92]},{lx:[26,54],ty:[74,96]},{lx:[0,20],ty:[52,82]},].sort(()=>Math.random()-0.5).slice(0,starCount);const accent=coinTone==='gold'?'pink':(coinTone==='silver'?'purple':'blue');const starsHtml=zones.map((z,idx)=>{const st=idx===0?'gold':(Math.random()<0.35?'soft':accent);const sz=st==='gold'?rand(8.4,11.4):rand(6.2,9.4);return`<span class="lmh-rf-star ${st}" style="left:${rand(z.lx[0],z.lx[1]).toFixed(1)}%;top:${rand(z.ty[0],z.ty[1]).toFixed(1)}%;width:${sz.toFixed(1)}px;height:${sz.toFixed(1)}px;--sdur:${rand(0.9,1.45).toFixed(2)}s;--sdel:${rand(0.05,0.85).toFixed(2)}s;--sdx:${rand(-3,3).toFixed(1)}px;--sdy:${rand(-5,-1.2).toFixed(1)}px;--smax:${rand(0.68,0.98).toFixed(2)};">${sparkSvg}</span>`;}).join('');const curve=['sway','arc','feather','mist'][Math.floor(Math.random()*4)];const durMs=Math.round(rand(4200,4800));const el=document.createElement('div');el.className=`lmh-ruby-fly ${toneClass}`;el.dataset.curve=curve;el.innerHTML=`<div class="lmh-rf-sway"><div class="lmh-rf-core"><span class="lmh-rf-num">-${escHtml(valStr)}</span>${starsHtml}</div></div>`;el.style.setProperty('--dur',`${(durMs/1000).toFixed(2)}s`);el.style.setProperty('--rise',`${-Math.round(rand(78,106))}px`);el.style.setProperty('--arc-x',`${(openDir*rand(14,22)).toFixed(1)}px`);el.style.top=`${Math.max(44,Math.min(vh-76,y))}px`;if(side==='left'){el.style.left=`${Math.max(20,Math.min(vw-110,x))}px`;el.style.right='auto';}else{el.style.right=`${Math.max(28,Math.min(vw-110,rightOffset))}px`;el.style.left='auto';}
portal.appendChild(el);setTimeout(()=>el.remove(),durMs+320);}
function flyThreeCoinDeltas(row){const seq=[];const c=Math.abs(Number(row.copperDelta||0));const s=Math.abs(Number(row.silverDelta||0));const g=Math.abs(Number(row.goldDelta||0));if(c>0)seq.push({val:c,tone:'copper'});if(s>0)seq.push({val:s,tone:'silver'});if(g>0)seq.push({val:g,tone:'gold'});if(!seq.length&&Math.abs(Number(row.amount||0))>0){const t=Number(row.timesType);seq.push({val:Math.abs(Number(row.amount)),tone:t===20?'silver':(t===30?'gold':'copper')});}
seq.forEach((it,idx)=>{if(idx===0)showCostFlyNumber(it.val,it.tone);else setTimeout(()=>showCostFlyNumber(it.val,it.tone),idx*420);});}
function onChatCompletionSettled(_storyId='',charMsgId=''){if(!uiReady||!state.costAlertEnabled)return;clearCostProbeTimers();const mySeq=++costAlertRuntime.probeSeq;const probe=async()=>{if(mySeq!==costAlertRuntime.probeSeq||!state.costAlertEnabled)return;try{const[txData]=await Promise.all([apiGetBalanceList(10),syncCurrentUserSnapshot(true)]);if(mySeq!==costAlertRuntime.probeSeq)return;const rows=Array.isArray(txData?.list)?txData.list:[];const spends=rows.filter(isConsumptionRow);if(!spends.length)return;if(!costAlertRuntime.baselineReady){seedCostBaseline(rows);const top=spends[0],k=makeBalanceKey(top),ts=parseDateTimestamp(top.createTime);if((charMsgId&&String(top.messageId)===String(charMsgId))||(ts&&Math.abs(Date.now()-ts)<90000)){if(!costAlertRuntime.recentFliedKeys.has(k)){clearCostProbeTimers();costAlertRuntime.recentFliedKeys.add(k);flyThreeCoinDeltas(top);}}
return;}
const fresh=[];for(const r of spends){const k=makeBalanceKey(r);if(k===costAlertRuntime.lastSeenKey)break;if(costAlertRuntime.recentFliedKeys.has(k))continue;const ts=parseDateTimestamp(r.createTime);if(ts&&costAlertRuntime.lastSeenTs&&ts<costAlertRuntime.lastSeenTs-5000)break;fresh.push({row:r,key:k,ts:ts||Date.now()});if(fresh.length>=2)break;}
if(fresh.length){clearCostProbeTimers();costAlertRuntime.lastSeenKey=fresh[0].key;costAlertRuntime.lastSeenTs=fresh[0].ts;fresh.forEach((it,idx)=>{costAlertRuntime.recentFliedKeys.add(it.key);if(idx===0)flyThreeCoinDeltas(it.row);else setTimeout(()=>flyThreeCoinDeltas(it.row),idx*520);});}}catch(_){}};[1200,3200,6500,11000].forEach((ms)=>costAlertRuntime.timers.push(setTimeout(()=>void probe(),ms)));}
async function fetchLmBillSummary(maxPages=8,tokOverride=null){const todayKey=getTodayDateKey(0);const yesterdayKey=getTodayDateKey(-1);const mk=(d)=>({date:d,count:0,copper:0,silver:0,gold:0,modelsMap:new Map()});const todayB=mk(todayKey),yesterdayB=mk(yesterdayKey);let cursor='';for(let page=1;page<=maxPages;page++){const data=await apiGetBalanceList(20,cursor,tokOverride);const rows=Array.isArray(data?.list)?data.list:[];if(!rows.length)break;let older=false;for(const r of rows){const dKey=String(r.createTime||'').slice(0,10)||(parseDateTimestamp(r.createTime)?formatDateOnly(parseDateTimestamp(r.createTime)):'');if(dKey&&dKey<yesterdayKey){older=true;continue;}
if(!isConsumptionRow(r))continue;const t=dKey===todayKey?todayB:(dKey===yesterdayKey?yesterdayB:null);if(!t)continue;const c=Math.abs(Number(r.copperDelta||0)),s=Math.abs(Number(r.silverDelta||0)),g=Math.abs(Number(r.goldDelta||0));const mName=String(r.modelName||r.details||'对话消耗').trim();t.count++;t.copper+=c;t.silver+=s;t.gold+=g;let m=t.modelsMap.get(mName);if(!m){m={name:mName,count:0,copper:0,silver:0,gold:0};t.modelsMap.set(mName,m);}
m.count++;m.copper+=c;m.silver+=s;m.gold+=g;}
if(older||!data?.hasMore||!data?.nextCursor)break;cursor=String(data.nextCursor);await sleep(50);}
const fin=(b)=>({date:b.date,count:b.count,copper:Math.round(b.copper*100)/100,silver:Math.round(b.silver*100)/100,gold:Math.round(b.gold*100)/100,models:[...b.modelsMap.values()].sort((a,b2)=>(b2.copper+b2.silver+b2.gold)-(a.copper+a.silver+a.gold)),});return{today:fin(todayB),yesterday:fin(yesterdayB),updatedTime:new Date().toLocaleTimeString('zh-CN',{hour12:false})};}
async function scanFollowAuthors(uid){if(!uid)return;const all=[];let total=0;for(let p=1;p<=40;p++){const data=await apiGetFollowList(uid,p,30);total=Number(data?.total||total||0);const rows=Array.isArray(data?.list)?data.list:[];if(!rows.length)break;for(const a of rows){const aUid=String(a.uid||'').trim();if(!aUid)continue;const prevProf=state.authorProfileCache.get(aUid);const item={uid:aUid,nickName:String(a.nickName||prevProf?.nickName||'未知作者'),avatarUrl:String(a.avatarUrl||prevProf?.avatarUrl||''),creatorLevel:Number(a.creatorLevel||prevProf?.creatorLevel||0)||0,};all.push(item);state.authorProfileCache.set(aUid,item);}
const tp=Number(data?.totalPages||0);if((tp>0&&p>=tp)||rows.length<30)break;if(antiBotGuard.batchAbortRequested||isAntiBotCooldownActive())break;}
state.followAuthors=all;state.followTotal=total||all.length;}
function normalizeRoleTagList(rawTags,catDesc=''){const out=[];const seen=new Set();const push=(t)=>{const s=String(t||'').trim().replace(/^#/,'');if(s&&!seen.has(s)){seen.add(s);out.push(s);}};if(catDesc)push(catDesc);if(Array.isArray(rawTags))rawTags.forEach(push);return out;}
function normalizeScenarioItem(s){return{id:String(s?.id||s?.scenarioId||'').trim(),title:String(s?.title||s?.scenarioDesc||s?.name||'默认开场白').trim(),description:String(s?.description||'').trim(),background:String(s?.background||'').trim(),tagSet:Array.isArray(s?.tagSet)?s.tagSet.map((t)=>String(t||'').trim()).filter(Boolean):[],storyId:s?.storyId?String(s.storyId).trim():'',time:String(s?.time||''),custom:Boolean(s?.custom),};}
async function ensureCharacterScenariosLoaded(characterId,force=false){const cid=String(characterId||'').trim();if(!cid)return[];if(!force&&state.scenariosByChar.has(cid))return state.scenariosByChar.get(cid);state.rolesLoadingScenarios.add(cid);if(uiReady&&state.view==='roles')renderRolesListOnly();try{const data=await apiGetScenarioList(cid);const arr=(Array.isArray(data)?data:(Array.isArray(data?.list)?data.list:[])).map(normalizeScenarioItem).filter((x)=>x.id);const roleRec=state.roles.find((r)=>r.characterId===cid)||state.recentUncollected.find((r)=>r.characterId===cid);if(roleRec&&Array.isArray(roleRec.historyStories)){for(const h of roleRec.historyStories){const hit=arr.find((x)=>x.id===String(h.scenarioId||''));if(hit&&!hit.storyId&&h.storyId)hit.storyId=String(h.storyId);}}
state.scenariosByChar.set(cid,arr);state.maskScenarioCache[cid]=arr.map((x)=>({id:x.id,title:x.title,description:x.description,storyId:x.storyId}));return arr;}catch(err){showToast(`读取开场白失败：${err?.message||err}`,'warn');return[];}finally{state.rolesLoadingScenarios.delete(cid);if(uiReady&&state.view==='roles')renderRolesListOnly();}}
async function openScenarioConversation(characterId,scenarioObj){const cid=String(characterId||'').trim();if(!cid)return;if(scenarioObj?.storyId){W.location.href=`${location.origin}/story/${cid}/${scenarioObj.storyId}`;return;}
if(!scenarioObj?.id){W.location.href=`${location.origin}/home?detail=${cid}`;return;}
try{showToast(`正在进入「${scenarioObj.title}」对话...`,'info');const newStoryId=String(await apiCreateStory(cid,scenarioObj.id)||'').trim();if(!newStoryId)throw new Error('未返回有效会话 ID');scenarioObj.storyId=newStoryId;const roleHit=state.roles.find((r)=>r.characterId===cid);if(roleHit&&!roleHit.storyId)roleHit.storyId=newStoryId;if(Array.isArray(state.maskScenarioCache[cid])){const scHit=state.maskScenarioCache[cid].find((x)=>x.id===scenarioObj.id);if(scHit)scHit.storyId=newStoryId;}
await saveAllStateNow();W.location.href=`${location.origin}/story/${cid}/${newStoryId}`;}catch(err){showToast(`开启对话失败：${err?.message||err}`,'err');}}
async function ensureAuthorWorksLoaded(uid,force=false){const cuid=String(uid||'').trim();if(!cuid)return[];if(!force&&state.authorWorksCache.has(cuid))return state.authorWorksCache.get(cuid);state.authorLoadingUids.add(cuid);if(uiReady&&state.view==='roles')renderRolesListOnly();try{const prevProf=state.authorProfileCache.get(cuid);if(!prevProf||!prevProf.creatorLevel||force){const info=await apiGetUserInfoByUid(cuid).catch(()=>null);if(info?.uid){state.authorProfileCache.set(cuid,{uid:cuid,nickName:String(info.nickName||prevProf?.nickName||'未知作者'),avatarUrl:String(info.avatarUrl||prevProf?.avatarUrl||''),creatorLevel:Number(info.creatorLevel||prevProf?.creatorLevel||0)||0,});}}
const works=[];for(let p=1;p<=30;p++){const wk=await apiGetCreatorWorks(cuid,p,18);const wlist=Array.isArray(wk?.list)?wk.list:[];if(!wlist.length)break;for(const w of wlist){if(w?.id==null)continue;const cid=String(w.id);const curProf=state.authorProfileCache.get(cuid);const nick=String(w.creatorNickName||curProf?.nickName||'');if(nick&&(!curProf||!curProf.nickName||curProf.nickName==='未知作者')){state.authorProfileCache.set(cuid,{uid:cuid,nickName:nick,avatarUrl:String(w.creatorAvatarUrl||curProf?.avatarUrl||''),creatorLevel:Number(curProf?.creatorLevel||0)||0,});}
const alreadyInRoles=state.roles.some((r)=>r.characterId===cid);works.push({characterId:cid,name:String(w.name||'未命名角色').trim(),avatar:String(w.avatarUrl||w.avatar||w.cardImageUrl||'').trim(),introduction:String(w.introduction||'').trim(),categoryDesc:String(w.categoryDesc||'').trim(),tagSet:normalizeRoleTagList(w.tagSet,w.categoryDesc),collected:Boolean(Number(w.collected)===1||w.collected===true||alreadyInRoles),creatorUid:String(w.creatorUid||cuid),creatorNickName:nick,visibility:Number(w.visibility??1),});}
const tp=Number(wk?.totalPages||0);if((tp>0&&p>=tp)||wlist.length<18)break;if(hasActiveBackgroundTask()&&(antiBotGuard.batchAbortRequested||isAntiBotCooldownActive()))break;if(!hasActiveBackgroundTask())await sleep(randDelayMs(240,420));}
state.authorWorksCache.set(cuid,works);scheduleSaveAll();return works;}catch(err){showToast(`读取作者主页失败：${err?.message||err}`,'warn');return[];}finally{state.authorLoadingUids.delete(cuid);if(uiReady&&state.view==='roles'){renderRolesControlsBatchOnly();renderRolesListOnly();}}}
async function toggleRoleCollectState(cardObj,nextCollect){const cid=String(cardObj?.characterId||'').trim();if(!cid)return false;try{await apiToggleCollect(cid,Boolean(nextCollect));for(const works of state.authorWorksCache.values()){const hit=works.find((x)=>x.characterId===cid);if(hit)hit.collected=Boolean(nextCollect);}
if(nextCollect){state.authorSelectedWorks.delete(cid);state.recentSelectedIds.delete(cid);state.recentUncollected=state.recentUncollected.filter((x)=>String(x.characterId)!==cid);const exist=state.roles.find((r)=>r.characterId===cid);if(!exist){state.roles.unshift({characterId:cid,name:String(cardObj.name||'未命名角色'),avatar:String(cardObj.avatar||''),introduction:String(cardObj.introduction||''),categoryDesc:String(cardObj.categoryDesc||''),tagSet:Array.isArray(cardObj.tagSet)?cardObj.tagSet.slice():[],collected:true,lastTime:String(cardObj.lastTime||new Date().toISOString()),storyId:String(cardObj.storyId||''),historyStories:Array.isArray(cardObj.historyStories)?cardObj.historyStories.slice():[],creatorUid:String(cardObj.creatorUid||''),creatorNickName:String(cardObj.creatorNickName||''),isHidden:false,});}else{exist.collected=true;}}else{state.roles=state.roles.filter((r)=>r.characterId!==cid);if(state.roles.length===0){allowEmptyRolesWrite=true;markUserExplicitEmptyKey(acctKey('roles_v3'));}}
scheduleSaveAll();return true;}catch(err){showToast(`${nextCollect?'收藏':'取消收藏'}失败：${err?.message||err}`,'err');return false;}}
function getExpandedUncollectedAuthorWorks(){const out=[];const seen=new Set();for(const uid of state.authorExpandedUids){const works=state.authorWorksCache.get(uid)||[];for(const w of works){if(!w.collected&&!seen.has(w.characterId)){seen.add(w.characterId);out.push(w);}}}
return out;}
async function toggleFollowAuthorState(authorObj,nextFollow){const uid=String(authorObj?.uid||'').trim();if(!uid)return false;try{await apiToggleFollowAuthor(uid,Boolean(nextFollow));const prof=state.authorProfileCache.get(uid);const item={uid,nickName:String(authorObj?.nickName||prof?.nickName||'未知作者'),avatarUrl:String(authorObj?.avatarUrl||prof?.avatarUrl||''),creatorLevel:Number(authorObj?.creatorLevel||prof?.creatorLevel||0)||0,};if(nextFollow){if(!state.followAuthors.some((a)=>String(a.uid)===uid)){state.followAuthors.unshift(item);state.followTotal=Math.max(state.followAuthors.length,(Number(state.followTotal)||0)+1);}}else{const had=state.followAuthors.some((a)=>String(a.uid)===uid);state.followAuthors=state.followAuthors.filter((a)=>String(a.uid)!==uid);if(had)state.followTotal=Math.max(state.followAuthors.length,Math.max(0,(Number(state.followTotal)||1)-1));}
state.authorProfileCache.set(uid,item);await saveAllStateNow();showToast(nextFollow?`已关注作者「${item.nickName}」`:`已取消关注「${item.nickName}」`,'ok');return true;}catch(err){showToast(`${nextFollow?'关注':'取消关注'}失败：${err?.message||err}`,'err');return false;}}
async function batchCollectWorksList(list,scopeLabel=''){const targets=(Array.isArray(list)?list:[]).filter((w)=>w&&!w.collected);if(!targets.length){showToast('没有需要收藏的角色','warn');return;}
if(state.rolesBatchBusy||!assertCanStartBatchTask('批量收藏'))return;state.rolesBatchBusy=true;syncBackgroundUI();renderAll();const tag=scopeLabel?`「${scopeLabel}」`:'';let okCnt=0,lastUiTick=0,endMsg='',endTone='ok';try{setStatus(`准备安全限速收藏${tag} ${targets.length} 张角色...`);setProgress('批量收藏',6);for(let i=0;i<targets.length;i++){if(antiBotGuard.batchAbortRequested||isAntiBotCooldownActive())break;const w=targets[i];const ok=await toggleRoleCollectState(w,true);if(ok){okCnt++;triggerCardStarAnim(w.characterId);}
if(antiBotGuard.batchAbortRequested||isAntiBotCooldownActive())break;const now=Date.now();if(now-lastUiTick>350||i+1===targets.length){lastUiTick=now;setStatus(`安全限速收藏中${tag} (${i+1}/${targets.length})：${w.name}...`);setProgress('批量收藏',Math.max(8,Math.round(((i+1)/targets.length)*100)));}}
await saveAllStateNow();if(antiBotGuard.batchAbortRequested||isAntiBotCooldownActive()){endMsg=isAntiBotCooldownActive()?`触发网站频控已安全中止：已收藏 ${okCnt}/${targets.length} 张`:`已手动停止批量收藏：已完成 ${okCnt}/${targets.length} 张`;endTone='warn';showToast(endMsg,'warn');}else{endMsg=`收藏${tag}完成：成功 ${okCnt}/${targets.length} 张`;showToast(endMsg,'ok');}}catch(err){await saveAllStateNow();endMsg=err?.isUserAbort?`已手动停止批量收藏：已完成 ${okCnt}/${targets.length} 张`:`批量收藏中断（已成功 ${okCnt} 张）：${err?.message||err}`;endTone=err?.isUserAbort?'warn':'err';showToast(endMsg,endTone);}finally{state.rolesBatchBusy=false;syncBackgroundUI();if(endMsg)setStatus(endMsg,endTone);renderAll();}}
async function batchCollectSelectedWorks(){const expandedUncol=getExpandedUncollectedAuthorWorks();const list=expandedUncol.filter((w)=>state.authorSelectedWorks.has(w.characterId));if(!list.length){showToast('请先勾选需要收藏的角色','warn');return;}
await batchCollectWorksList(list,'');}
async function scanRecentUncollectedRoles(force=false){if(state.recentLoading||state.rolesBatchBusy)return;if(!force&&state.recentLoadedOnce&&state.recentUncollected.length)return;if(!assertCanStartBatchTask('拉取对话列表'))return;scanStoredAuth();if(!authToken){showToast('未检测到登录凭证，请确认已登录','err');return;}
state.recentLoading=true;syncBackgroundUI();if(uiReady&&state.view==='roles')renderRolesView();let endMsg='',endTone='ok';try{const collectedIdSet=new Set(state.roles.map((r)=>String(r.characterId)));const uncolMap=new Map();let totalScanned=0;for(let page=1;page<=60;page++){if(antiBotGuard.batchAbortRequested||isAntiBotCooldownActive())break;setStatus(`正在拉取对话列表第 ${page} 页...`);setProgress('对话列表',Math.min(92,12+page*8));const data=await apiGetRecordsPage('RECENT',page,15);const rows=Array.isArray(data?.list)?data.list:[];if(!rows.length)break;totalScanned+=rows.length;for(const r of rows){const cid=String(r?.characterId||'').trim();if(!cid)continue;const isCol=Boolean(r.collected===true||Number(r.collected)===1||collectedIdSet.has(cid));if(isCol)continue;if(uncolMap.has(cid))continue;const hist=Array.isArray(r.history)?r.history.map((h)=>({scenarioId:String(h.scenarioId||''),storyId:String(h.storyId||''),scenarioDesc:String(h.scenarioDesc||''),})).filter((h)=>h.storyId):[];const firstStory=hist[0]?.storyId||'';uncolMap.set(cid,{characterId:cid,name:String(r.name||'未命名角色').trim(),avatar:String(r.avatar||'').trim(),collected:false,lastTime:String(r.lastSuccessMessageTime||r.history?.[0]?.time||''),messageCount:Number(r.messageCount||0)||0,storyId:firstStory,historyStories:hist,});}
const tp=Number(data?.totalPages||0);if((tp>0&&page>=tp)||rows.length<15)break;}
const list=[...uncolMap.values()].sort((a,b)=>parseDateTimestamp(b.lastTime)-parseDateTimestamp(a.lastTime));state.recentUncollected=list;state.recentLoadedOnce=true;const validIds=new Set(list.map((x)=>x.characterId));for(const id of[...state.recentSelectedIds]){if(!validIds.has(id))state.recentSelectedIds.delete(id);}
await saveAllStateNow();if(antiBotGuard.batchAbortRequested||isAntiBotCooldownActive()){endMsg=`已停止拉取对话列表，当前已读取 ${list.length} 张未收藏角色`;endTone='warn';}else{endMsg=`对话列表已更新：扫描 ${totalScanned} 条记录，发现 ${list.length} 张未收藏角色`;}
showToast(endMsg,endTone==='warn'?'warn':'ok');}catch(err){endMsg=`拉取对话列表失败：${err?.message||err}`;endTone='err';showToast(endMsg,'err');}finally{state.recentLoading=false;syncBackgroundUI();if(endMsg)setStatus(endMsg,endTone);if(uiReady&&state.view==='roles')renderRolesView();}}
async function scanCollectedRoles(incremental=false){if(state.rolesScanning||!assertCanStartBatchTask(incremental?'同步新卡':'扫描全部收藏'))return;scanStoredAuth();if(!authToken){showToast('未检测到登录凭证，请确认已登录','err');return;}
state.rolesScanning=true;syncBackgroundUI();renderAll();let endMsg='',endTone='ok';let lastUiTick=0;const throttleStatus=(msg,pct,force=false)=>{const now=Date.now();if(force||now-lastUiTick>350){lastUiTick=now;setStatus(msg);setProgress('扫描',pct);}};try{const u=state.currentUser||await syncCurrentUserSnapshot(true);if(u?.uid){throttleStatus('正在同步关注作者...',10,true);await scanFollowAuthors(u.uid).catch(()=>{});}
const prevByCid=new Map(state.roles.map((r)=>[r.characterId,r]));const collectedMap=new Map();for(let page=1;page<=100;page++){throttleStatus(`正在扫描收藏列表第 ${page} 页...`,Math.min(45,14+page*5));const data=await apiGetRecordsPage('COLLECTED',page,15);const rows=Array.isArray(data?.list)?data.list:[];if(!rows.length)break;for(const r of rows){const cid=String(r?.characterId||'').trim();if(!cid)continue;const prev=prevByCid.get(cid);const hist=Array.isArray(r.history)?r.history.map((h)=>({scenarioId:String(h.scenarioId||''),storyId:String(h.storyId||''),scenarioDesc:String(h.scenarioDesc||'')})).filter((h)=>h.storyId):(Array.isArray(prev?.historyStories)?prev.historyStories:[]);const firstStory=hist[0]?.storyId||String(prev?.storyId||'');collectedMap.set(cid,{characterId:cid,name:String(r.name||prev?.name||'未命名角色').trim(),avatar:String(r.avatar||prev?.avatar||'').trim(),introduction:String(prev?.introduction||''),categoryDesc:String(prev?.categoryDesc||''),tagSet:Array.isArray(prev?.tagSet)?prev.tagSet.slice():[],collected:true,lastTime:String(r.lastSuccessMessageTime||r.history?.[0]?.time||prev?.lastTime||''),storyId:firstStory,historyStories:hist,creatorUid:String(prev?.creatorUid||''),creatorNickName:String(prev?.creatorNickName||''),isHidden:Boolean(prev?.isHidden),});}
const tp=Number(data?.totalPages||0);if((tp>0&&page>=tp)||rows.length<15)break;if(antiBotGuard.batchAbortRequested||isAntiBotCooldownActive())break;}
const list=[...collectedMap.values()];const needDetail=incremental?list.filter((r)=>!r.creatorUid||!r.tagSet.length):list;for(let i=0;i<needDetail.length;i++){if(antiBotGuard.batchAbortRequested||isAntiBotCooldownActive())break;const item=needDetail[i];throttleStatus(`安全限速抓取标签与作者 (${i+1}/${needDetail.length})...`,46+Math.round(((i+1)/Math.max(1,needDetail.length))*26));try{const det=await apiGetCharacterCardDetail(item.characterId);if(det&&typeof det==='object'){if(det.creatorUid)item.creatorUid=String(det.creatorUid);if(det.introduction)item.introduction=String(det.introduction).trim();if(Array.isArray(det.tagSet))item.tagSet=normalizeRoleTagList(det.tagSet,item.categoryDesc);if(!item.avatar&&det.cardImageUrl)item.avatar=String(det.cardImageUrl);}}catch(err1){if(err1?.isUserAbort||err1?.isRateLimited||antiBotGuard.batchAbortRequested||isAntiBotCooldownActive())break;try{const det2=await apiGetCharacterDetail(item.characterId,item.storyId||'');if(det2&&typeof det2==='object'){if(det2.creatorUid)item.creatorUid=String(det2.creatorUid);if(Array.isArray(det2.tagSet))item.tagSet=normalizeRoleTagList(det2.tagSet,item.categoryDesc);}}catch(_2){}}}
const creatorUids=[...new Set(list.map((r)=>r.creatorUid).filter((x)=>x&&x!==String(u?.uid||'')))];const publicIdMap=new Map();const creatorNameMap=new Map();for(const a of state.followAuthors){if(a.uid&&a.nickName)creatorNameMap.set(a.uid,a.nickName);}
for(let i=0;i<creatorUids.length;i++){if(antiBotGuard.batchAbortRequested||isAntiBotCooldownActive())break;const cuid=creatorUids[i];if(incremental&&state.authorWorksCache.has(cuid)){const cached=state.authorWorksCache.get(cuid);publicIdMap.set(cuid,new Set(cached.map((w)=>w.characterId)));if(cached[0]?.creatorNickName)creatorNameMap.set(cuid,cached[0].creatorNickName);continue;}
throttleStatus(`安全限速核验作者主页 (${i+1}/${creatorUids.length})...`,72+Math.round(((i+1)/Math.max(1,creatorUids.length))*26));const works=await ensureAuthorWorksLoaded(cuid,true);publicIdMap.set(cuid,new Set(works.map((w)=>w.characterId)));for(const w of works){if(w.creatorNickName&&!creatorNameMap.has(cuid))creatorNameMap.set(cuid,w.creatorNickName);const hit=collectedMap.get(w.characterId);if(hit){if(w.categoryDesc)hit.categoryDesc=w.categoryDesc;hit.tagSet=normalizeRoleTagList([...(w.tagSet||[]),...(hit.tagSet||[])],hit.categoryDesc);if(w.introduction&&!hit.introduction)hit.introduction=w.introduction;}}
if(!creatorNameMap.has(cuid)&&!antiBotGuard.batchAbortRequested&&!isAntiBotCooldownActive()){const uInf=await apiGetUserInfoByUid(cuid).catch(()=>null);if(uInf?.nickName){creatorNameMap.set(cuid,String(uInf.nickName));state.authorProfileCache.set(cuid,{uid:cuid,nickName:String(uInf.nickName),avatarUrl:String(uInf.avatarUrl||''),creatorLevel:Number(uInf.creatorLevel||0)||0,});}}}
for(const r of list){if(r.creatorUid&&creatorNameMap.has(r.creatorUid))r.creatorNickName=creatorNameMap.get(r.creatorUid);if(r.creatorUid&&r.creatorUid===String(u?.uid||'')){r.creatorNickName=u?.nickName||'我自己';r.isHidden=false;}else if(r.creatorUid&&publicIdMap.has(r.creatorUid)){r.isHidden=!publicIdMap.get(r.creatorUid).has(String(r.characterId));}}
if(list.length>0||!antiBotGuard.batchAbortRequested){state.roles=list.sort((a,b)=>parseDateTimestamp(b.lastTime)-parseDateTimestamp(a.lastTime));}
if(!state.lastStoryId&&state.roles[0]?.storyId)state.lastStoryId=state.roles[0].storyId;await saveAllStateNow();const hidCnt=state.roles.filter((x)=>x.isHidden).length;if(antiBotGuard.batchAbortRequested||isAntiBotCooldownActive()){endMsg=isAntiBotCooldownActive()?`触发网站频控已安全中止，已保留已扫描的 ${state.roles.length} 张收藏`:`已手动停止扫描，已保留 ${state.roles.length} 张收藏数据`;endTone='warn';showToast(endMsg,'warn');}else{endMsg=`${incremental?'同步新卡':'扫描'}完成：收藏 ${state.roles.length} 张 · 关注 ${state.followTotal} 位作者 · 已隐藏 ${hidCnt} 张`;showToast(endMsg,'ok');}}catch(err){endMsg=`扫描角色失败：${err?.message||err}`;endTone='err';showToast(`扫描失败：${err?.message||err}`,'err');}finally{state.rolesScanning=false;syncBackgroundUI();if(endMsg)setStatus(endMsg,endTone);renderAll();}}
function getMergedAuthorsForRolesView(){const map=new Map();const put=(uid,nick,avatar,level=0)=>{const k=String(uid||'').trim();if(!k)return;const prev=map.get(k);const prof=state.authorProfileCache.get(k);map.set(k,{uid:k,nickName:String(nick||prev?.nickName||prof?.nickName||'未知作者'),avatarUrl:String(avatar||prev?.avatarUrl||prof?.avatarUrl||''),creatorLevel:Number(level||prev?.creatorLevel||prof?.creatorLevel||0)||0,followed:Boolean(prev?.followed),pinned:state.authorPinnedUids.includes(k),});};for(const a of state.followAuthors){put(a.uid,a.nickName,a.avatarUrl,a.creatorLevel||0);if(map.has(a.uid))map.get(a.uid).followed=true;}
for(const r of state.roles){if(!r.creatorUid)continue;put(r.creatorUid,r.creatorNickName,'');}
for(const cuid of state.authorCustomUids)put(cuid,'','');return[...map.values()].sort((a,b)=>{const pa=state.authorPinnedUids.indexOf(a.uid),pb=state.authorPinnedUids.indexOf(b.uid);if(pa!==-1||pb!==-1){if(pa===-1)return 1;if(pb===-1)return-1;return pa-pb;}
return(Number(b.followed)-Number(a.followed))||a.nickName.localeCompare(b.nickName,'zh-CN');});}
const GENDER_LABELS={0:'女',1:'男',2:'其他'};function normalizeMaskRecord(raw={}){const g=Number(raw.gender);return{id:String(raw.id||makeUid('msk')),characterId:String(raw.characterId||'').trim(),characterName:String(raw.characterName||'').trim(),scenarioId:String(raw.scenarioId||'').trim(),scenarioTitle:String(raw.scenarioTitle||'').trim(),worldbookNo:String(raw.worldbookNo||raw.wbNo||'').trim(),worldbookName:String(raw.worldbookName||'').trim(),cloudMaskId:String(raw.cloudMaskId||raw.maskId||'').trim(),appellation:String(raw.appellation||raw.maskName||'').trim().slice(0,60),gender:(g===1||g===2)?g:0,identityDesc:String(raw.identityDesc||raw.userDesc||raw.description||''),remark:String(raw.remark||'').trim().slice(0,30),localDirty:Boolean(raw.localDirty),updatedAt:Number(raw.updatedAt||Date.now()),};}
function resolveMaskWorldbookInfo(m){const no=String(m?.worldbookNo||'').trim();if(!no)return{wbNo:'',name:'',label:'选世界书...'};const hit=state.wbList.find((w)=>String(w.wbNo)===no);const name=String(hit?.name||m?.worldbookName||'').trim()||`世界书 ${no.slice(-6)}`;return{wbNo:no,name,label:name};}
function backfillMaskWorldbookNames(){if(!state.wbList.length)return;let changed=false;const byNo=new Map(state.wbList.map((w)=>[String(w.wbNo),String(w.name||'')]));for(const arr of[state.maskLibrary,state.maskSharedLibrary]){for(const m of arr){if(m.worldbookNo&&byNo.has(m.worldbookNo)&&byNo.get(m.worldbookNo)&&m.worldbookName!==byNo.get(m.worldbookNo)){m.worldbookName=byNo.get(m.worldbookNo);changed=true;}}}
if(changed)scheduleSaveAll();}
function getMaskTitle(m){const rem=String(m?.remark||'').trim();const app=String(m?.appellation||'').trim();if(rem&&app&&rem!==app)return`${app} · ${rem}`;return rem||app||'未命名面具';}
function mergeRoleHistoryList(listA,listB){const map=new Map();const put=(h)=>{const sid=String(h?.storyId||'').trim();if(!sid)return;const prev=map.get(sid);map.set(sid,{storyId:sid,scenarioId:String(h?.scenarioId||prev?.scenarioId||'').trim(),scenarioDesc:String(h?.scenarioDesc||h?.scenarioTitle||prev?.scenarioDesc||'').trim(),});};if(Array.isArray(listA))listA.forEach(put);if(Array.isArray(listB))listB.forEach(put);return[...map.values()];}
function getAllKnownRolesForMasks(){const map=new Map();const add=(cid,name,avatar,storyId,author='',historyStories=[])=>{const k=String(cid||'').trim();if(!k)return;const prev=map.get(k);const mergedHist=mergeRoleHistoryList(prev?.historyStories,historyStories);const firstSid=String(storyId||prev?.storyId||mergedHist[0]?.storyId||'').trim();map.set(k,{characterId:k,name:String(name||prev?.name||`角色 ${k}`),avatar:String(avatar||prev?.avatar||''),storyId:firstSid,author:String(author||prev?.author||''),historyStories:mergedHist,});};for(const r of(state.maskRoleCatalog||[]))add(r?.characterId,r?.name,r?.avatar,r?.storyId,r?.author||'',r?.historyStories||[]);for(const r of(state.roles||[]))add(r?.characterId,r?.name,r?.avatar,r?.storyId,r?.creatorNickName||'',r?.historyStories||[]);for(const m of(state.maskLibrary||[]))if(m?.characterId)add(m.characterId,m.characterName,'','','',[]);return[...map.values()].sort((a,b)=>a.name.localeCompare(b.name,'zh-CN'));}
function resolveStoryIdForMaskApi(){const ctx=getActiveStoryContext();if(ctx?.storyId)return ctx.storyId;if(state.lastStoryId)return state.lastStoryId;const known=getAllKnownRolesForMasks().find((r)=>r.storyId);return known?.storyId||'0';}
async function ensureMaskRoleScenariosLoaded(characterId,force=false){const cid=String(characterId||'').trim();if(!cid||cid.startsWith('grp_'))return[];if(!force&&Array.isArray(state.maskScenarioCache[cid])&&state.maskScenarioCache[cid].length){return state.maskScenarioCache[cid];}
state.maskLoadingChars.add(cid);if(uiReady&&state.view==='masks')renderMasksListOnly();try{const data=await apiGetScenarioList(cid);const arr=(Array.isArray(data)?data:(Array.isArray(data?.list)?data.list:[])).map(normalizeScenarioItem).filter((x)=>x.id);state.scenariosByChar.set(cid,arr);const slim=arr.map((x)=>({id:x.id,title:x.title,description:x.description,storyId:x.storyId}));state.maskScenarioCache[cid]=slim;const withStory=slim.filter((x)=>x.storyId).slice(0,8);for(const sc of withStory){try{const[st,mk]=await Promise.all([apiGetChatSetting(sc.storyId).catch(()=>null),apiGetCurrentMask(sc.storyId).catch(()=>null),]);if(st&&typeof st==='object')state.maskStoryWbMap[sc.storyId]=String(st.runtimeWorldbookNo||'').trim();if(mk?.maskId)state.maskStoryCurrentMaskMap[sc.storyId]=String(mk.maskId).trim();}catch(_){}}
scheduleSaveAll();return slim;}catch(_){return state.maskScenarioCache[cid]||[];}finally{state.maskLoadingChars.delete(cid);if(uiReady&&state.view==='masks')renderMasksListOnly();}}
async function fetchMaskRoleCatalogIndependent(){const map=new Map();const put=(cidRaw,name,avatar,storyId,author='',histArr=[])=>{const cid=String(cidRaw||'').trim();if(!cid||cid.startsWith('grp_'))return;const prev=map.get(cid);const mergedHist=mergeRoleHistoryList(prev?.historyStories,histArr);const sid=String(storyId||mergedHist[0]?.storyId||prev?.storyId||'').trim();map.set(cid,{characterId:cid,name:String(name||prev?.name||`角色 ${cid}`).trim(),avatar:String(avatar||prev?.avatar||'').trim(),storyId:sid,author:String(author||prev?.author||'').trim(),historyStories:mergedHist,});};for(const r of(state.maskRoleCatalog||[]))put(r?.characterId,r?.name,r?.avatar,r?.storyId,r?.author||'',r?.historyStories||[]);for(const r of(state.roles||[]))put(r?.characterId,r?.name,r?.avatar,r?.storyId,r?.creatorNickName||'',r?.historyStories||[]);for(const tab of['RECENT','COLLECTED']){for(let page=1;page<=100;page++){try{const data=await apiGetRecordsPage(tab,page,15);const rows=Array.isArray(data?.list)?data.list:[];if(!rows.length)break;for(const r of rows){const cid=String(r?.characterId||'').trim();if(!cid)continue;const hist=Array.isArray(r.history)?r.history.map((h)=>({storyId:String(h?.storyId||'').trim(),scenarioId:String(h?.scenarioId||'').trim(),scenarioDesc:String(h?.scenarioDesc||'').trim(),})).filter((h)=>h.storyId):[];put(cid,r.name,r.avatar,hist[0]?.storyId||'','',hist);}
const tp=Number(data?.totalPages||0);if((tp>0&&page>=tp)||rows.length<15)break;if(antiBotGuard.batchAbortRequested||isAntiBotCooldownActive())break;}catch(_){break;}}}
state.maskRoleCatalog=[...map.values()];return state.maskRoleCatalog;}
function guessRoleByMaskRemark(maskObj,catalog){const rem=String(maskObj?.remark||'').trim().toLowerCase();if(!rem||rem.length<1)return null;if(/^(测试|默认|通用|自用|副本|模板|未命名)$/.test(rem))return null;let best=null;for(const r of catalog){const rn=String(r.name||'').trim().toLowerCase();if(!rn)continue;if(rn===rem)return r;if(rem.length>=2&&(rn.includes(rem)||rem.includes(rn))){if(!best||rn.length<best.name.length)best=r;}}
if(best)return best;if(rem.length===1&&/[\u4e00-\u9fff]/.test(rem)){const starts=catalog.filter((r)=>String(r.name||'').trim().startsWith(rem));if(starts.length===1)return starts[0];}
return null;}
async function fetchAllCloudMasksReadOnly(){const sid=resolveStoryIdForMaskApi();const allCloud=[];for(let page=1;page<=20;page++){const list=await apiGetMaskList(sid,page,50);const arr=Array.isArray(list)?list:(Array.isArray(list?.list)?list.list:[]);if(!arr.length)break;allCloud.push(...arr);if(arr.length<50)break;await sleep(45);}
state.maskCloudList=allCloud;return allCloud;}
async function findMatchingCloudMaskId(localMask){if(!localMask)return'';scanStoredAuth();if(!authToken)return String(localMask.cloudMaskId||'').trim();try{const list=state.maskCloudList.length?state.maskCloudList:await fetchAllCloudMasksReadOnly();if(localMask.cloudMaskId){const byId=list.find((cm)=>String(cm.maskId||'').trim()===String(localMask.cloudMaskId).trim());if(byId)return String(byId.maskId).trim();}
const normApp=String(localMask.appellation||'').trim();const normRem=String(localMask.remark||'').trim();const normDesc=String(localMask.identityDesc||'').trim();const byBody=list.find((cm)=>String(cm.appellation||'').trim()===normApp&&String(cm.remark||'').trim()===normRem&&String(cm.identityDesc||'').trim()===normDesc);if(byBody?.maskId)return String(byBody.maskId).trim();return'';}catch(_){return String(localMask.cloudMaskId||'').trim();}}
async function syncMasksFromCloud(silent=false){if(state.maskBusy)return;const showBar=!silent;if(showBar&&!assertCanStartBatchTask('同步面具'))return;scanStoredAuth();if(!authToken){if(!silent)showToast('未检测到登录凭证','err');return;}
state.maskBusy=true;if(showBar){state.maskForegroundBusy=true;syncBackgroundUI();}
renderControls();let endMsg='',endTone='ok';try{if(showBar){setStatus('正在读取全部已聊与隐藏角色目录...');setProgress('同步面具',10);}
const catalog=await fetchMaskRoleCatalogIndependent();if(showBar){setStatus('正在读取网页账号面具列表...');setProgress('同步面具',24);}
const allCloud=await fetchAllCloudMasksReadOnly();const cloudMaskToTarget=new Map();const probeRoles=[];const seenProbe=new Set();const ctx=getActiveStoryContext();const pushProbe=(r,isCurrent=false)=>{const cid=String(r?.characterId||'').trim();if(!cid||cid.startsWith('grp_')||seenProbe.has(cid))return;const hists=Array.isArray(r?.historyStories)?r.historyStories:[];const hasAnyStory=Boolean(r?.storyId||hists.some((h)=>h.storyId));if(!hasAnyStory)return;seenProbe.add(cid);probeRoles.push({characterId:cid,name:String(r?.name||`角色 ${cid}`),storyId:String(r?.storyId||hists[0]?.storyId||''),historyStories:hists,isCurrent,});};if(ctx?.storyId){const curRole=catalog.find((r)=>r.characterId===ctx.characterId);pushProbe({characterId:ctx.characterId,name:curRole?.name||`角色 ${ctx.characterId}`,storyId:ctx.storyId,historyStories:mergeRoleHistoryList(curRole?.historyStories,[{storyId:ctx.storyId,scenarioId:'',scenarioDesc:''}]),},true);}
for(const r of catalog)pushProbe(r,false);for(const r of(state.roles||[]))pushProbe(r,false);for(let i=0;i<probeRoles.length;i++){if(antiBotGuard.batchAbortRequested||isAntiBotCooldownActive())break;const pr=probeRoles[i];if(showBar){setStatus(`安全限速核验面具归属 (${i+1}/${probeRoles.length})：${pr.name}...`);setProgress('同步面具',26+Math.round(((i+1)/Math.max(1,probeRoles.length))*66));}
try{const scList=await apiGetScenarioList(pr.characterId).then((d)=>(Array.isArray(d)?d:(Array.isArray(d?.list)?d.list:[])).map(normalizeScenarioItem).filter((x)=>x.id)).catch(()=>[]);if(antiBotGuard.batchAbortRequested||isAntiBotCooldownActive())break;const storyTargets=[];const seenSid=new Set();const addTarget=(storyId,scenarioId='',scenarioTitle='')=>{const sid=String(storyId||'').trim();if(!sid||seenSid.has(sid))return;seenSid.add(sid);storyTargets.push({storyId:sid,scenarioId:String(scenarioId||'').trim(),scenarioTitle:String(scenarioTitle||'').trim()});};for(const sc of scList){if(sc.storyId)addTarget(sc.storyId,sc.id,sc.title);}
for(const h of(pr.historyStories||[])){const matchedSc=h.scenarioId?scList.find((x)=>x.id===h.scenarioId):null;if(matchedSc&&!matchedSc.storyId)matchedSc.storyId=h.storyId;addTarget(h.storyId,h.scenarioId||matchedSc?.id||'',h.scenarioDesc||matchedSc?.title||'');}
if(pr.storyId)addTarget(pr.storyId,scList[0]?.id||'',scList[0]?.title||'');for(const stg of storyTargets){if(antiBotGuard.batchAbortRequested||isAntiBotCooldownActive())break;try{const det=await apiGetCurrentMask(stg.storyId).catch(()=>null);if(antiBotGuard.batchAbortRequested||isAntiBotCooldownActive())break;const chatSt=await apiGetChatSetting(stg.storyId).catch(()=>null);const wbNo=String(chatSt?.runtimeWorldbookNo||'').trim();if(chatSt&&typeof chatSt==='object'){state.maskStoryWbMap[stg.storyId]=wbNo;if(!stg.scenarioTitle&&chatSt.scenarioDesc)stg.scenarioTitle=String(chatSt.scenarioDesc).trim();}
const mid=det?.maskId?String(det.maskId).trim():'';if(mid){state.maskStoryCurrentMaskMap[stg.storyId]=mid;if(pr.isCurrent&&stg.storyId===ctx?.storyId)state.maskCurrentCloudId=mid;if(!cloudMaskToTarget.has(mid)){cloudMaskToTarget.set(mid,{characterId:pr.characterId,name:pr.name,scenarioId:stg.scenarioId||(stg.storyId?`hist_${stg.storyId}`:''),scenarioTitle:stg.scenarioTitle||'默认开场白',storyId:stg.storyId,worldbookNo:wbNo,});}}}catch(_){}}
if(scList.length){state.scenariosByChar.set(pr.characterId,scList);state.maskScenarioCache[pr.characterId]=scList.map((x)=>({id:x.id,title:x.title,description:x.description,storyId:x.storyId}));}else if(storyTargets.length){const synthSc=storyTargets.map((stg,idx)=>({id:stg.scenarioId||`hist_${stg.storyId}`,title:stg.scenarioTitle||`对话线 ${idx+1}`,description:'',storyId:stg.storyId,}));state.maskScenarioCache[pr.characterId]=synthSc;}}catch(_){}}
let added=0,autoGrouped=0;for(const cm of allCloud){const mid=String(cm.maskId||'').trim();if(!mid)continue;let local=state.maskLibrary.find((x)=>x.cloudMaskId===mid)||state.maskLibrary.find((x)=>!x.cloudMaskId&&x.appellation===String(cm.appellation||'').trim()&&x.remark===String(cm.remark||'').trim());const boundT=cloudMaskToTarget.get(mid)||null;if(local){local.cloudMaskId=mid;local.appellation=String(cm.appellation||'').trim();local.gender=[0,1,2].includes(Number(cm.gender))?Number(cm.gender):0;local.identityDesc=String(cm.identityDesc||'').slice(0,2000);local.remark=String(cm.remark||'').trim().slice(0,30);local.localDirty=false;if(!local.characterId){const targetRole=boundT||guessRoleByMaskRemark(local,catalog);if(targetRole){local.characterId=targetRole.characterId;local.characterName=targetRole.name;if(targetRole.scenarioId){local.scenarioId=targetRole.scenarioId;local.scenarioTitle=targetRole.scenarioTitle||'';}
autoGrouped++;}}else if(boundT&&boundT.characterId===local.characterId&&!local.scenarioId&&boundT.scenarioId){local.scenarioId=boundT.scenarioId;local.scenarioTitle=boundT.scenarioTitle||'';}
if(boundT){if(!local.worldbookNo&&boundT.worldbookNo){local.worldbookNo=boundT.worldbookNo;local.worldbookName=state.wbList.find((w)=>String(w.wbNo)===boundT.worldbookNo)?.name||'';}
state.maskRoleBindings[boundT.characterId]=local.id;if(boundT.scenarioId)state.maskScenarioBindings[`${boundT.characterId}::${boundT.scenarioId}`]=local.id;}}else{const rec=normalizeMaskRecord({cloudMaskId:mid,appellation:cm.appellation,gender:cm.gender,identityDesc:cm.identityDesc,remark:cm.remark,worldbookNo:boundT?.worldbookNo||'',worldbookName:boundT?.worldbookNo?(state.wbList.find((w)=>String(w.wbNo)===boundT.worldbookNo)?.name||''):'',localDirty:false,});const targetRole=boundT||guessRoleByMaskRemark(rec,catalog);if(targetRole){rec.characterId=targetRole.characterId;rec.characterName=targetRole.name;if(targetRole.scenarioId){rec.scenarioId=targetRole.scenarioId;rec.scenarioTitle=targetRole.scenarioTitle||'';}
autoGrouped++;}
state.maskLibrary.unshift(rec);if(boundT){state.maskRoleBindings[boundT.characterId]=rec.id;if(boundT.scenarioId)state.maskScenarioBindings[`${boundT.characterId}::${boundT.scenarioId}`]=rec.id;}
added++;}}
for(const m of state.maskLibrary){if(!m.characterId){const hit=guessRoleByMaskRemark(m,catalog);if(hit){m.characterId=hit.characterId;m.characterName=hit.name;autoGrouped++;}}}
if(!state.wbList.length)void syncAllWorldbooks(true);else backfillMaskWorldbookNames();await saveAllStateNow();if(showBar){endMsg=`已同步 ${allCloud.length} 个面具（核验 ${probeRoles.length} 个已聊/隐藏角色 · 新增 ${added} · 归类 ${autoGrouped}）`;showToast(endMsg,'ok');}}catch(err){if(showBar){endMsg=`同步面具失败：${err?.message||err}`;endTone='err';showToast(`同步失败：${err?.message||err}`,'err');}}finally{state.maskBusy=false;if(showBar){state.maskForegroundBusy=false;syncBackgroundUI();if(endMsg)setStatus(endMsg,endTone);}
renderAll();}}
async function refreshMasksForRoleGroup(characterId){const cid=String(characterId||'').trim();if(!cid||state.maskBusy||!assertCanStartBatchTask('拉取角色面具'))return;scanStoredAuth();if(!authToken){showToast('未检测到登录凭证','err');return;}
const roleInfo=getAllKnownRolesForMasks().find((r)=>r.characterId===cid);const roleName=roleInfo?.name||`角色 ${cid}`;state.maskBusy=true;state.maskForegroundBusy=true;state.maskLoadingChars.add(cid);syncBackgroundUI();renderControls();renderMasksListOnly();let endMsg='',endTone='ok';try{setStatus(`正在拉取「${roleName}」的最新面具...`);setProgress('拉取面具',15);const ctx=getActiveStoryContext();const allCloud=await fetchAllCloudMasksReadOnly();setStatus(`正在读取「${roleName}」的开场白与对话线...`);setProgress('拉取面具',38);const scList=!cid.startsWith('grp_')?await apiGetScenarioList(cid).then((d)=>(Array.isArray(d)?d:(Array.isArray(d?.list)?d.list:[])).map(normalizeScenarioItem).filter((x)=>x.id)).catch(()=>[]):[];const storyTargets=[];const seenSid=new Set();const addTarget=(storyId,scenarioId='',scenarioTitle='')=>{const sid=String(storyId||'').trim();if(!sid||seenSid.has(sid))return;seenSid.add(sid);storyTargets.push({storyId:sid,scenarioId:String(scenarioId||'').trim(),scenarioTitle:String(scenarioTitle||'').trim()});};for(const sc of scList){if(sc.storyId)addTarget(sc.storyId,sc.id,sc.title);}
for(const h of(roleInfo?.historyStories||[])){const matchedSc=h.scenarioId?scList.find((x)=>x.id===h.scenarioId):null;if(matchedSc&&!matchedSc.storyId)matchedSc.storyId=h.storyId;addTarget(h.storyId,h.scenarioId||matchedSc?.id||'',h.scenarioDesc||matchedSc?.title||'');}
if(ctx?.characterId===cid&&ctx.storyId)addTarget(ctx.storyId,scList[0]?.id||'',scList[0]?.title||'');if(roleInfo?.storyId)addTarget(roleInfo.storyId,scList[0]?.id||'',scList[0]?.title||'');const roleBoundCloudMap=new Map();for(let idx=0;idx<storyTargets.length;idx++){if(antiBotGuard.batchAbortRequested||isAntiBotCooldownActive())break;const stg=storyTargets[idx];setStatus(`安全限速核验「${roleName}」绑定 (${idx+1}/${storyTargets.length})...`);setProgress('拉取面具',42+Math.round(((idx+1)/Math.max(1,storyTargets.length))*46));try{const det=await apiGetCurrentMask(stg.storyId).catch(()=>null);if(antiBotGuard.batchAbortRequested||isAntiBotCooldownActive())break;const chatSt=await apiGetChatSetting(stg.storyId).catch(()=>null);const wbNo=String(chatSt?.runtimeWorldbookNo||'').trim();if(chatSt&&typeof chatSt==='object'){state.maskStoryWbMap[stg.storyId]=wbNo;if(!stg.scenarioTitle&&chatSt.scenarioDesc)stg.scenarioTitle=String(chatSt.scenarioDesc).trim();}
const mid=det?.maskId?String(det.maskId).trim():'';if(mid){state.maskStoryCurrentMaskMap[stg.storyId]=mid;if(ctx?.storyId===stg.storyId)state.maskCurrentCloudId=mid;if(!roleBoundCloudMap.has(mid)){roleBoundCloudMap.set(mid,{characterId:cid,name:roleName,scenarioId:stg.scenarioId||`hist_${stg.storyId}`,scenarioTitle:stg.scenarioTitle||'默认开场白',storyId:stg.storyId,worldbookNo:wbNo,});}}}catch(_){}}
if(scList.length){state.scenariosByChar.set(cid,scList);state.maskScenarioCache[cid]=scList.map((x)=>({id:x.id,title:x.title,description:x.description,storyId:x.storyId}));}else if(storyTargets.length){state.maskScenarioCache[cid]=storyTargets.map((stg,idx)=>({id:stg.scenarioId||`hist_${stg.storyId}`,title:stg.scenarioTitle||`对话线 ${idx+1}`,description:'',storyId:stg.storyId,}));}
const catalog=getAllKnownRolesForMasks();let added=0,updated=0;for(const cm of allCloud){const mid=String(cm.maskId||'').trim();if(!mid)continue;let local=state.maskLibrary.find((x)=>x.cloudMaskId===mid)||state.maskLibrary.find((x)=>!x.cloudMaskId&&x.appellation===String(cm.appellation||'').trim()&&x.remark===String(cm.remark||'').trim());const boundT=roleBoundCloudMap.get(mid)||null;if(local){const nextApp=String(cm.appellation||'').trim();const nextGender=[0,1,2].includes(Number(cm.gender))?Number(cm.gender):0;const nextDesc=String(cm.identityDesc||'').slice(0,2000);const nextRem=String(cm.remark||'').trim().slice(0,30);const changed=local.appellation!==nextApp||local.gender!==nextGender||local.identityDesc!==nextDesc||local.remark!==nextRem;local.cloudMaskId=mid;local.appellation=nextApp;local.gender=nextGender;local.identityDesc=nextDesc;local.remark=nextRem;local.localDirty=false;if(boundT){if(!local.characterId){local.characterId=boundT.characterId;local.characterName=boundT.name;}
if(local.characterId===cid&&!local.scenarioId&&boundT.scenarioId){local.scenarioId=boundT.scenarioId;local.scenarioTitle=boundT.scenarioTitle||'';}
if(!local.worldbookNo&&boundT.worldbookNo){local.worldbookNo=boundT.worldbookNo;local.worldbookName=state.wbList.find((w)=>String(w.wbNo)===boundT.worldbookNo)?.name||'';}
state.maskRoleBindings[cid]=local.id;if(boundT.scenarioId)state.maskScenarioBindings[`${cid}::${boundT.scenarioId}`]=local.id;}
if(changed)updated++;}else{const rec=normalizeMaskRecord({cloudMaskId:mid,appellation:cm.appellation,gender:cm.gender,identityDesc:cm.identityDesc,remark:cm.remark,worldbookNo:boundT?.worldbookNo||'',worldbookName:boundT?.worldbookNo?(state.wbList.find((w)=>String(w.wbNo)===boundT.worldbookNo)?.name||''):'',localDirty:false,});const targetRole=boundT||guessRoleByMaskRemark(rec,catalog);if(targetRole){rec.characterId=targetRole.characterId;rec.characterName=targetRole.name;if(targetRole.scenarioId){rec.scenarioId=targetRole.scenarioId;rec.scenarioTitle=targetRole.scenarioTitle||'';}}
state.maskLibrary.unshift(rec);if(boundT){state.maskRoleBindings[cid]=rec.id;if(boundT.scenarioId)state.maskScenarioBindings[`${cid}::${boundT.scenarioId}`]=rec.id;}
added++;}}
setProgress('拉取面具',95);await saveAllStateNow();endMsg=`已拉取「${roleName}」最新面具（新增 ${added} · 更新 ${updated}）`;showToast(endMsg,'ok');}catch(err){endMsg=`拉取面具失败：${err?.message||err}`;endTone='err';showToast(endMsg,'err');}finally{state.maskBusy=false;state.maskForegroundBusy=false;state.maskLoadingChars.delete(cid);syncBackgroundUI();if(endMsg)setStatus(endMsg,endTone);renderAll();}}
async function pushAndApplyLocalMask(localMask,opts={}){if(!localMask||state.maskBusy)return false;scanStoredAuth();if(!authToken){if(!opts.silent)showToast('未检测到登录凭证','err');return false;}
const ctx=getActiveStoryContext();const targetStoryId=String(opts.storyId||ctx?.storyId||'').trim();const sidForSave=targetStoryId||resolveStoryIdForMaskApi();state.maskBusy=true;renderAll();try{let cloudId=localMask.cloudMaskId;if(cloudId){await apiSaveMask({maskId:cloudId,appellation:localMask.appellation,identityDesc:localMask.identityDesc,gender:localMask.gender,remark:localMask.remark});}else{cloudId=String(await apiSaveMask({appellation:localMask.appellation,identityDesc:localMask.identityDesc,gender:localMask.gender,remark:localMask.remark,storyId:Number(sidForSave)||0})||'').trim();if(cloudId)localMask.cloudMaskId=cloudId;}
localMask.localDirty=false;if(targetStoryId&&cloudId){await apiSwitchMask(targetStoryId,cloudId);state.maskStoryCurrentMaskMap[targetStoryId]=cloudId;if(ctx?.storyId===targetStoryId)state.maskCurrentCloudId=cloudId;let wbSwitchedLabel='';if(localMask.worldbookNo){const curStoryWb=String(state.maskStoryWbMap[targetStoryId]||(ctx?.storyId===targetStoryId?state.wbCurrentStoryWbNo:'')||'');if(curStoryWb!==localMask.worldbookNo||opts.forceWorldbook){await apiSetChatSetting({storyId:Number(targetStoryId),runtimeWorldbookNo:String(localMask.worldbookNo)});state.maskStoryWbMap[targetStoryId]=String(localMask.worldbookNo);wbSwitchedLabel=resolveMaskWorldbookInfo(localMask).label;if(ctx?.storyId===targetStoryId){state.wbCurrentStoryWbNo=String(localMask.worldbookNo);state.wbCurrentStoryWbName=wbSwitchedLabel;if(typeof memZoneOnWorldbookChanged==='function')void memZoneOnWorldbookChanged();}}}
const bindCid=localMask.characterId||ctx?.characterId||'';if(bindCid){state.maskRoleBindings[bindCid]=localMask.id;if(!localMask.characterId){const cname=getAllKnownRolesForMasks().find((r)=>r.characterId===bindCid)?.name||`角色 ${bindCid}`;localMask.characterId=bindCid;localMask.characterName=cname;state.maskExpandedGroups.add(bindCid);}
if(localMask.scenarioId){state.maskScenarioBindings[`${bindCid}::${localMask.scenarioId}`]=localMask.id;}}
await saveAllStateNow();if(!opts.silent){const isCurPage=Boolean(ctx?.storyId===targetStoryId);const wbTail=wbSwitchedLabel?` · 同步世界书「${wbSwitchedLabel}」`:'';const tip=`已应用面具「${getMaskTitle(localMask)}」${wbTail}${(isCurPage&&state.maskAutoRefreshAfterSwitch)?'，正在刷新...':'（免刷新生效）'}`;showToast(tip,'ok');}
if(ctx?.storyId===targetStoryId&&state.maskAutoRefreshAfterSwitch&&!opts.skipRefresh)setTimeout(()=>W.location.reload(),450);}else{await saveAllStateNow();if(!opts.silent)showToast(`已保存面具「${getMaskTitle(localMask)}」`,'ok');}
return true;}catch(err){if(!opts.silent)showToast(`操作面具失败：${err?.message||err}`,'err');return false;}finally{state.maskBusy=false;syncBackgroundUI();renderAll();}}
async function bindWorldbookForScenarioStory(storyId,wbNo,wbName=''){const sid=String(storyId||'').trim();if(!sid){showToast('该开场白尚未开启对话，请先点「去对话」后再绑定世界书','warn');return;}
try{await apiSetChatSetting({storyId:Number(sid),runtimeWorldbookNo:String(wbNo||'')});state.maskStoryWbMap[sid]=String(wbNo||'');const ctx=getActiveStoryContext();if(ctx?.storyId===sid){state.wbCurrentStoryWbNo=String(wbNo||'');state.wbCurrentStoryWbName=wbNo?(wbName||state.wbList.find((x)=>String(x.wbNo)===String(wbNo))?.name||''):'';if(typeof memZoneOnWorldbookChanged==='function')void memZoneOnWorldbookChanged();}
scheduleSaveAll();showToast(wbNo?`已为该故事线切换世界书「${wbName||wbNo}」`:'已解绑该故事线世界书','ok');if(uiReady&&state.view==='masks')renderMasksListOnly();}catch(err){showToast(`切换世界书失败：${err?.message||err}`,'err');}}
async function spawnFromSharedMask(master,applyNow=false){if(!master)return;const ctx=getActiveStoryContext();const targetCid=applyNow&&ctx?.characterId?ctx.characterId:'';const targetCname=targetCid?(getAllKnownRolesForMasks().find((r)=>r.characterId===targetCid)?.name||`角色 ${targetCid}`):'';const copy=normalizeMaskRecord({...master,id:makeUid('msk'),cloudMaskId:'',characterId:targetCid,characterName:targetCname,scenarioId:'',scenarioTitle:''});state.maskLibrary.unshift(copy);if(!targetCid)state.maskStagingOpen=true;else state.maskExpandedGroups.add(targetCid);await saveAllStateNow();if(applyNow)await pushAndApplyLocalMask(copy);else{showToast(`已派生副本「${getMaskTitle(copy)}」至面具暂存处（母本保留）`,'ok');renderAll();}}
async function maybeAutoSwitchBoundMaskOnChatEnter(ctx){if(!state.maskAutoSwitchBound||!ctx?.characterId||!ctx?.storyId)return;let boundId='';try{const scList=await ensureMaskRoleScenariosLoaded(ctx.characterId,false);const hitSc=scList.find((x)=>x.storyId===ctx.storyId);if(hitSc?.id)boundId=state.maskScenarioBindings[`${ctx.characterId}::${hitSc.id}`]||'';}catch(_){}
if(!boundId)boundId=state.maskRoleBindings[ctx.characterId]||'';const local=boundId?state.maskLibrary.find((x)=>x.id===boundId):null;if(!local||!local.cloudMaskId)return;try{const cur=await apiGetCurrentMask(ctx.storyId).catch(()=>null);const curWbNo=String(state.wbCurrentStoryWbNo||state.maskStoryWbMap[ctx.storyId]||'');const maskDiff=!cur?.maskId||String(cur.maskId)!==local.cloudMaskId;const wbDiff=Boolean(local.worldbookNo&&curWbNo!==local.worldbookNo);if(!maskDiff&&!wbDiff)return;if(maskDiff){await apiSwitchMask(ctx.storyId,local.cloudMaskId);state.maskStoryCurrentMaskMap[ctx.storyId]=local.cloudMaskId;state.maskCurrentCloudId=local.cloudMaskId;}
if(wbDiff){await apiSetChatSetting({storyId:Number(ctx.storyId),runtimeWorldbookNo:String(local.worldbookNo)});state.maskStoryWbMap[ctx.storyId]=String(local.worldbookNo);state.wbCurrentStoryWbNo=String(local.worldbookNo);state.wbCurrentStoryWbName=resolveMaskWorldbookInfo(local).label;if(typeof memZoneOnWorldbookChanged==='function')void memZoneOnWorldbookChanged();}
scheduleSaveAll();showPortalToast(`已自动切换至绑定面具「${getMaskTitle(local)}」`,'ok');}catch(_){}}
function openMaskCloudConfirmModal({title='确认同步到网页账号',summaryLines=[],confirmText='确认同步',cancelText='取消',onConfirm}){const portal=ensurePortal();portal.querySelector('.lmh-mask.mk-cf')?.remove();const mask=document.createElement('div');mask.className='lmh-mask mk-cf';mask.innerHTML=`
      <div class="lmh-dialog" style="width:min(420px,94vw);">
        <div class="lmh-d-head">
          <span>${escHtml(title)}</span>
          <button type="button" class="lmh-d-close" data-x>${ico('close')}</button>
        </div>
        <div class="lmh-cf-info-box">
          ${summaryLines.map((ln)=>`<div>· ${escHtml(ln)}</div>`).join('')}
        </div>
        <div style="font-size:10.5px;color:#7C8898;line-height:1.45;">确认前不会对网页账号数据进行任何修改。</div>
        <div style="display:flex;justify-content:flex-end;gap:7px;margin-top:2px;">
          <button type="button" class="lmh-d-btn" data-x>${escHtml(cancelText)}</button>
          <button type="button" class="lmh-d-btn primary" id="mk-cf-ok">${escHtml(confirmText)}</button>
        </div>
      </div>
    `;portal.appendChild(mask);mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.addEventListener('click',(e)=>{if(e.target===mask)mask.remove();});mask.querySelector('#mk-cf-ok').onclick=async(ev)=>{const btn=ev.currentTarget;btn.disabled=true;btn.textContent='执行中...';try{mask.remove();await onConfirm?.();}catch(err){showToast(`操作失败：${err?.message||err}`,'err');}};}
function confirmAndApplyLocalMask(localMask,opts={}){if(!localMask)return;const ctx=getActiveStoryContext();const targetStoryId=String(opts.storyId||ctx?.storyId||'').trim();const title=getMaskTitle(localMask);const lines=[];lines.push(localMask.cloudMaskId?`同步更新网页账号中的面具「${title}」（${localMask.identityDesc.length}/2000 字）`:`在网页账号中新建面具「${title}」（${localMask.identityDesc.length}/2000 字）`);if(targetStoryId){const roleNm=localMask.characterName||getAllKnownRolesForMasks().find((r)=>r.characterId===(localMask.characterId||ctx?.characterId))?.name||'当前对话';const scNm=localMask.scenarioTitle?` · ${localMask.scenarioTitle}`:'';lines.push(`将对话「${roleNm}${scNm}」切换使用该面具`);if(localMask.worldbookNo){const wbLabel=resolveMaskWorldbookInfo(localMask).label;lines.push(`同步将该对话的世界书切换为「${wbLabel}」`);}}
openMaskCloudConfirmModal({title:targetStoryId?`确认应用面具 · ${title}`:`确认同步到网页 · ${title}`,summaryLines:lines,confirmText:targetStoryId?'确认同步并应用':'确认同步到网页',onConfirm:()=>pushAndApplyLocalMask(localMask,opts),});}
function confirmAndSpawnFromSharedMask(master,applyNow=false){if(!master)return;if(!applyNow){void spawnFromSharedMask(master,false);return;}
const ctx=getActiveStoryContext();const title=getMaskTitle(master);const lines=[`从共享母本「${title}」派生独立副本到当前账号（母本保留不变）`,`在网页账号中创建该面具副本`,];if(ctx?.storyId){lines.push('将当前正在聊天的对话切换使用该面具');if(master.worldbookNo)lines.push(`同步将当前对话世界书切换为「${resolveMaskWorldbookInfo(master).label}」`);}
openMaskCloudConfirmModal({title:`派生并应用 · ${title}`,summaryLines:lines,confirmText:'确认派生并应用',onConfirm:()=>spawnFromSharedMask(master,true),});}
async function openSafeDeleteMaskModal(maskItem,isShared=false){if(!maskItem)return;const portal=ensurePortal();portal.querySelector('.lmh-mask.mk-del')?.remove();const title=getMaskTitle(maskItem);const matchedCloudId=isShared?'':await findMatchingCloudMaskId(maskItem);const mask=document.createElement('div');mask.className='lmh-mask mk-del';if(matchedCloudId){mask.innerHTML=`
        <div class="lmh-dialog" style="width:min(440px,94vw);">
          <div class="lmh-d-head">
            <span>安全删除人设 · ${escHtml(title)}</span>
            <button type="button" class="lmh-d-close" data-x>${ico('close')}</button>
          </div>
          <div style="font-size:12px;color:#4C4340;line-height:1.5;">检测到该人设已保存在网页账号中，请选择删除方式：</div>
          <div class="lmh-del-warn-box">
            <div>· 仅删本地：保留网页账号中已保存的人设不受影响（后续点「存入面具库」可重新拉回）。</div>
            <div>· 同步删平台：同时删除本地记录与网页账号中的该面具（不可恢复）。</div>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:7px;flex-wrap:wrap;margin-top:2px;">
            <button type="button" class="lmh-d-btn" data-x>取消</button>
            <button type="button" class="lmh-d-btn primary" id="md-local">仅删除本地记录</button>
            <button type="button" class="lmh-d-btn danger-soft" id="md-cloud">${ico('trash')}<span>同步删除平台面具</span></button>
          </div>
        </div>
      `;}else{mask.innerHTML=`
        <div class="lmh-dialog" style="width:min(410px,94vw);">
          <div class="lmh-d-head">
            <span>安全删除人设 · ${escHtml(title)}</span>
            <button type="button" class="lmh-d-close" data-x>${ico('close')}</button>
          </div>
          <div style="font-size:12px;color:#4C4340;line-height:1.55;">确认删除${isShared?'共享母本':'本地人设'}「<b>${escHtml(title)}</b>」吗？删除后无法恢复。</div>
          <div style="display:flex;justify-content:flex-end;gap:7px;margin-top:4px;">
            <button type="button" class="lmh-d-btn" data-x>取消</button>
            <button type="button" class="lmh-d-btn danger-soft" id="md-local">${ico('trash')}<span>确认删除</span></button>
          </div>
        </div>
      `;}
portal.appendChild(mask);mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.addEventListener('click',(e)=>{if(e.target===mask)mask.remove();});mask.querySelector('#md-local').onclick=async()=>{if(isShared){state.maskSharedLibrary=state.maskSharedLibrary.filter((x)=>x.id!==maskItem.id);if(state.maskSharedLibrary.length===0)markUserExplicitEmptyKey(GLOBAL_KEYS.sharedMasks);}else{state.maskLibrary=state.maskLibrary.filter((x)=>x.id!==maskItem.id);if(state.maskLibrary.length===0){allowEmptyMasksWrite=true;markUserExplicitEmptyKey(acctKey('masks_v3'));}}
await saveAllStateNow();mask.remove();showToast(isShared?`已删除共享母本「${title}」`:`已从本地库移除「${title}」`,'ok');renderAll();};mask.querySelector('#md-cloud')?.addEventListener('click',async(ev)=>{const btn=ev.currentTarget;btn.disabled=true;btn.innerHTML='<span>删除中...</span>';try{await apiDeleteMask(matchedCloudId);state.maskCloudList=state.maskCloudList.filter((x)=>String(x.maskId)!==matchedCloudId);state.maskLibrary=state.maskLibrary.filter((x)=>x.id!==maskItem.id);if(state.maskLibrary.length===0){allowEmptyMasksWrite=true;markUserExplicitEmptyKey(acctKey('masks_v3'));}
await saveAllStateNow();mask.remove();showToast(`已同步删除本地与平台面具「${title}」`,'ok');renderAll();}catch(err){btn.disabled=false;btn.innerHTML=`${ico('trash')}<span>同步删除平台面具</span>`;showPortalToast(`删除平台面具失败：${err?.message||err}`,'err');}});}
function openMaskIoModal(){const portal=ensurePortal();portal.querySelector('.lmh-mask.mk-io')?.remove();const mask=document.createElement('div');mask.className='lmh-mask mk-io';mask.innerHTML=`
      <div class="lmh-dialog" style="width:min(430px,94vw);">
        <div class="lmh-d-head">
          <span>人设面具 · 导入 / 导出</span>
          <button type="button" class="lmh-d-close" data-x>${ico('close')}</button>
        </div>

        <div class="lmh-ex-io-card">
          <div class="lmh-ex-io-title">1. 导出 JSON 备份（完整数据）</div>
          <div class="lmh-ex-io-desc">完整保存全部本地人设（${state.maskLibrary.length} 个）、共享母本（${state.maskSharedLibrary.length} 个）与角色/开场白绑定关系，便于跨账号或换设备恢复。</div>
          <button type="button" class="lmh-uid-act-btn primary" id="mio-exp">${ico('exportTray')}<span>导出 JSON 备份</span></button>
        </div>

        <div class="lmh-ex-io-card">
          <div class="lmh-ex-io-title">2. 导出 Word 文档（.docx · 阅读留档）</div>
          <div class="lmh-ex-io-desc">按「共享母本 → 各角色分组 → 面具暂存处」清爽排版，导出前自动剥离临时记忆区标记，手机与电脑 Word/WPS 均可直接阅读。</div>
          <button type="button" class="lmh-uid-act-btn" id="mio-exp-docx">${ico('fileText')}<span>导出人设 Word（共 ${state.maskSharedLibrary.length+state.maskLibrary.length} 个）</span></button>
        </div>

        <div class="lmh-ex-io-card">
          <div class="lmh-ex-io-title">3. 导入本地 JSON 文件（安全合并）</div>
          <div class="lmh-ex-io-desc">仅写入脚本本地面具库并自动去重（绝不修改网页账号数据），导入后自动修复角色绑定关系。</div>
          <button type="button" class="lmh-uid-act-btn" id="mio-imp">${ico('folder')}<span>选择 JSON 文件导入</span></button>
        </div>
      </div>
    `;portal.appendChild(mask);mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.addEventListener('click',(e)=>{if(e.target===mask)mask.remove();});mask.querySelector('#mio-exp').onclick=()=>{mask.remove();exportMasksJsonBackup();};mask.querySelector('#mio-exp-docx').onclick=()=>{mask.remove();exportMasksWordDocx();};mask.querySelector('#mio-imp').onclick=()=>{mask.remove();controlsEl.querySelector('#mk-imp-f')?.click();};}
function exportMasksWordDocx(){const total=state.maskSharedLibrary.length+state.maskLibrary.length;if(!total){showPortalToast('暂无可导出的人设面具','warn');return;}
const cleanMaskBody=(raw)=>{if(typeof stripMaskMemoryOnly==='function')return stripMaskMemoryOnly(raw||'','');return String(raw||'').replace(/\r\n/g,'\n').trim();};const paras=[{text:'Lumao 人设面具档案',bold:true,sz:32,color:'1E40AF',after:80},{text:`导出时间：${new Date().toLocaleString('zh-CN')} · 共享母本 ${state.maskSharedLibrary.length} 个 · 本地人设 ${state.maskLibrary.length} 个`,sz:18,color:'64748B',after:180},];const appendMaskItem=(m,idx,extraTag='')=>{const title=getMaskTitle(m);const genderLbl=GENDER_LABELS[m.gender]||'女';const wbInfo=m.worldbookNo?resolveMaskWorldbookInfo(m).label:'';const metaParts=[`性别：${genderLbl}`];if(m.appellation&&m.remark&&m.appellation!==m.remark)metaParts.push(`称呼：${m.appellation}`);if(m.scenarioTitle)metaParts.push(`开场白：${m.scenarioTitle}`);if(wbInfo)metaParts.push(`关联世界书：${wbInfo}`);if(extraTag)metaParts.push(extraTag);paras.push({runs:[{text:`${idx}. ${title}`,bold:true,sz:22,color:'2B548A'},{text:`   （${metaParts.join(' · ')}）`,bold:false,sz:18,color:'6B7280'},],before:110,after:45,indentLeft:180,});const body=cleanMaskBody(m.identityDesc);if(body){const lines=body.split('\n');lines.forEach((ln,li)=>{paras.push({text:ln,sz:20,color:'2B2B2B',indentLeft:320,after:li===lines.length-1?110:28});});}else{paras.push({text:'（暂无设定正文）',sz:19,color:'94A3B8',indentLeft:320,after:100});}};if(state.maskSharedLibrary.length){paras.push({text:`一、共享人设母本（${state.maskSharedLibrary.length} 个）`,bold:true,sz:25,color:'1D4ED8',borderBottom:'BFDBFE',before:160,after:90});state.maskSharedLibrary.forEach((m,i)=>appendMaskItem(m,i+1,'跨账号共享'));}
const byRole=new Map();const staging=[];for(const m of state.maskLibrary){if(m.characterId){const k=String(m.characterId);if(!byRole.has(k)){const rName=m.characterName||getAllKnownRolesForMasks().find((r)=>r.characterId===k)?.name||`角色 ${k}`;byRole.set(k,{name:rName,items:[]});}
byRole.get(k).items.push(m);}else{staging.push(m);}}
const roleGroups=[...byRole.values()].sort((a,b)=>(b.items.length-a.items.length)||a.name.localeCompare(b.name,'zh-CN'));if(roleGroups.length){paras.push({text:`二、角色专属人设（${roleGroups.length} 位角色 · ${state.maskLibrary.length-staging.length} 个）`,bold:true,sz:25,color:'1D4ED8',borderBottom:'BFDBFE',before:180,after:90});for(const grp of roleGroups){paras.push({text:`${grp.name}（${grp.items.length} 个）`,bold:true,sz:22,color:'3B6EA5',before:120,after:50,indentLeft:80});grp.items.forEach((m,i)=>appendMaskItem(m,i+1));}}
if(staging.length){paras.push({text:`三、面具暂存处（未归类 · ${staging.length} 个）`,bold:true,sz:25,color:'475569',borderBottom:'CBD5E1',before:180,after:90});staging.forEach((m,i)=>appendMaskItem(m,i+1));}
const blob=buildSimpleWordDocxBlob(paras);downloadBlobFile(`Lumao人设面具档案_${getTodayDateKey()}.docx`,blob);showPortalToast(`已导出 ${total} 个人设面具为 Word (.docx)`,'ok');}
function exportMasksJsonBackup(){const data={schema:'lmh-masks-backup-v3',version:SCRIPT_VERSION,exportedAt:new Date().toISOString(),masks:state.maskLibrary,sharedMasks:state.maskSharedLibrary,roleBindings:state.maskRoleBindings,scenarioBindings:state.maskScenarioBindings,};downloadBlobFile(`Lumao人设面具备份_${getTodayDateKey()}.json`,new Blob([JSON.stringify(data,null,2)],{type:'application/json;charset=utf-8'}));showToast(`已导出 ${state.maskLibrary.length} 个面具 + ${state.maskSharedLibrary.length} 个共享母本`,'ok');}
async function importMasksJsonFile(file){try{const rawText=await file.text();await parseAndMergeLocalBackupText(rawText,{maskOnlyHint:true});}catch(err){showToast(`导入失败：${err?.message||err}`,'err');}}
const WB_POSITION_LABELS={0:'角色定义之前',1:'角色定义之后',2:'插入深度',3:'作者注释'};const WB_SCENE_PRESETS={core_cmd:{label:'常驻核心指令',desc:'文风/禁词/行为约束 · 深度1 · 顺序30 · 置顶',apply:(e)=>({...e,type:0,position:2,depth:1,role:0,priority:30,probability:100,preventRecursion:true,excludeRecursion:true,enabled:true,_pinTop:true}),},world_base:{label:'基础世界观',desc:'舞台背景/力量法则 · 角色定义之前 · 顺序100',apply:(e)=>({...e,type:0,position:0,depth:4,role:0,priority:100,probability:100,preventRecursion:true,excludeRecursion:true,enabled:true}),},history_mem:{label:'历史回忆',desc:'前情提要/已发生剧情 · 深度4 · 顺序10',apply:(e)=>({...e,type:0,position:2,depth:4,role:0,priority:10,probability:100,preventRecursion:true,excludeRecursion:true,enabled:true}),},keyword_lore:{label:'按需彩蛋',desc:'配角/门派/物品 · 关键词触发 · 深度4 · 顺序50',apply:(e)=>({...e,type:1,position:2,depth:4,role:0,priority:50,probability:100,preventRecursion:true,excludeRecursion:true,enabled:true,_pinBottom:true}),},};function normalizeWbEntry(raw={},idx=0){const content=String(raw.content??'');const splitKeys=(v)=>Array.isArray(v)?v.map((k)=>String(k||'').trim()).filter(Boolean):(typeof v==='string'?v.split(/[，,]/).map((s)=>s.trim()).filter(Boolean):[]);return{localEntryId:String(raw.localEntryId||makeUid('wbe')),uid:Number(raw.uid)>0?Number(raw.uid):(idx+1),name:String(raw.name||`条目 ${idx+1}`).trim(),content,type:Number(raw.type)===1?1:0,primaryKeys:splitKeys(raw.primaryKeys),secondaryKeys:splitKeys(raw.secondaryKeys),selectiveLogic:Number(raw.selectiveLogic||0)||0,position:Number.isFinite(Number(raw.position))?Number(raw.position):2,depth:Number.isFinite(Number(raw.depth))?Number(raw.depth):4,role:Number.isFinite(Number(raw.role))?Number(raw.role):0,priority:Number.isFinite(Number(raw.priority))?Number(raw.priority):10,probability:Number.isFinite(Number(raw.probability))?Number(raw.probability):100,preventRecursion:raw.preventRecursion!==false,excludeRecursion:raw.excludeRecursion!==false,enabled:raw.enabled!==false,sortOrder:idx,tokenCount:Number(raw.tokenCount)>0?Number(raw.tokenCount):estimateTokens(content),extraFields:(raw.extraFields&&typeof raw.extraFields==='object')?raw.extraFields:{},};}
function normalizeWbTagsStr(tags){if(typeof tags==='string'){try{const arr=JSON.parse(tags);if(Array.isArray(arr)&&arr.length)return JSON.stringify(arr.map(String));}catch(_){}
const parts=tags.split(/[，,]/).map((s)=>s.trim()).filter(Boolean);return JSON.stringify(parts.length?parts:['对话指令']);}
if(Array.isArray(tags)&&tags.length)return JSON.stringify(tags.map(String));return JSON.stringify(['对话指令']);}
function normalizeWbBook(raw={}){const entries=Array.isArray(raw.entries)?raw.entries.map((e,i)=>normalizeWbEntry(e,i)):[];return{localId:String(raw.localId||makeUid('wb')),wbNo:String(raw.wbNo||'').trim(),name:String(raw.name||'未命名世界书').trim().slice(0,20),description:String(raw.description||'自用').trim().slice(0,100)||'自用',image:String(raw.image||''),tags:normalizeWbTagsStr(raw.tags),visibility:Number(raw.visibility||0)||0,scanDepth:Math.max(1,Math.min(10,Number(raw.scanDepth||2)||2)),recursionMaxSteps:Math.max(1,Number(raw.recursionMaxSteps||1)||1),tokenBudget:Math.max(100,Number(raw.tokenBudget||10000)||10000),activeEntries:Math.max(1,Number(raw.activeEntries||20)||20),caseSensitive:Number(raw.caseSensitive||0)||0,matchWholeWords:Number(raw.matchWholeWords||0)||0,publishToPlaza:false,entries,updatedAt:Number(raw.updatedAt||Date.now()),};}
function buildWbSavePayload(book){const norm=normalizeWbBook(book);let uidSeq=norm.entries.reduce((m,e)=>Math.max(m,Number(e.uid)||0),0);const entries=norm.entries.map((e,idx)=>({uid:Number(e.uid)>0?Number(e.uid):(++uidSeq),name:String(e.name||`条目 ${idx+1}`).trim(),content:String(e.content||''),type:Number(e.type)===1?1:0,primaryKeys:Array.isArray(e.primaryKeys)?e.primaryKeys:[],secondaryKeys:Array.isArray(e.secondaryKeys)?e.secondaryKeys:[],selectiveLogic:Number(e.selectiveLogic||0)||0,position:Number.isFinite(Number(e.position))?Number(e.position):2,depth:Number.isFinite(Number(e.depth))?Number(e.depth):4,role:Number.isFinite(Number(e.role))?Number(e.role):0,priority:Number.isFinite(Number(e.priority))?Number(e.priority):10,probability:Number.isFinite(Number(e.probability))?Number(e.probability):100,preventRecursion:e.preventRecursion!==false,excludeRecursion:e.excludeRecursion!==false,enabled:e.enabled!==false,sortOrder:idx,tokenCount:estimateTokens(e.content),extraFields:(e.extraFields&&typeof e.extraFields==='object')?e.extraFields:{},}));const payload={name:norm.name,description:norm.description,image:norm.image||'',tags:norm.tags,visibility:norm.visibility,scanDepth:norm.scanDepth,recursionMaxSteps:norm.recursionMaxSteps,tokenBudget:norm.tokenBudget,activeEntries:norm.activeEntries,caseSensitive:norm.caseSensitive,matchWholeWords:norm.matchWholeWords,publishToPlaza:false,entries,};if(norm.wbNo)payload.wbNo=norm.wbNo;return payload;}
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
state.wbBusy=true;if(!silent){state.wbForegroundBusy=true;syncBackgroundUI();}
renderControls();try{const all=[];let cTime='',cId='';for(let page=1;page<=20;page++){const data=await apiGetWorldbookList(20,cTime,cId);const list=Array.isArray(data?.list)?data.list:[];if(!list.length)break;all.push(...list);if(!data?.hasMore||!data?.nextCursorId)break;cTime=String(data.nextCursorTime||'');cId=String(data.nextCursorId||'');await sleep(45);}
state.wbList=all;backfillMaskWorldbookNames();scheduleSaveAll();const ctx=getActiveStoryContext();if(ctx?.storyId){try{const st=await apiGetChatSetting(ctx.storyId);state.wbCurrentStoryWbNo=String(st?.runtimeWorldbookNo||'').trim();state.wbCurrentStoryWbName=all.find((x)=>String(x.wbNo)===state.wbCurrentStoryWbNo)?.name||'';if(!state.wbCurrentStoryWbName&&state.wbCurrentStoryWbNo){const rt=await apiGetRuntimeWbSummary(ctx.storyId).catch(()=>null);state.wbCurrentStoryWbName=String(rt?.name||'');}}catch(_){}}
if(!silent)showToast(`已刷新 ${all.length} 本世界书`,'ok');}catch(err){if(!silent)showToast(`刷新失败：${err?.message||err}`,'err');}finally{state.wbBusy=false;if(!silent){state.wbForegroundBusy=false;syncBackgroundUI();}
renderAll();}}
async function ensureWorldbookDetailLoaded(wbNo,forceReload=false){if(!wbNo)return null;if(!forceReload&&state.wbDetailCache.has(wbNo))return state.wbDetailCache.get(wbNo);state.wbLoadingNos.add(wbNo);renderMainList();try{const det=await apiGetWorldbookDetail(wbNo);const book=normalizeWbBook(det);state.wbDetailCache.set(wbNo,book);state.wbDirtyNos.delete(wbNo);return book;}catch(err){showToast(`读取条目失败：${err?.message||err}`,'err');return null;}finally{state.wbLoadingNos.delete(wbNo);if(uiReady&&state.view==='worldbook'){const y=listEl?listEl.scrollTop:0;renderWorldbookView();if(listEl)listEl.scrollTop=y;}else renderMainList();}}
async function saveWorldbookDirect(book,forceNew=false){if(!book||state.wbBusy)return null;const norm=normalizeWbBook(book);if(!norm.name.trim()){showToast('世界书名称不能为空','warn');return null;}
if(!norm.entries.length){showToast('请至少添加 1 条条目','warn');return null;}
if(forceNew)norm.wbNo='';const guard=applyCapacityGuardToBook(norm,state.wbAutoGuard);state.wbBusy=true;renderAll();try{const res=await apiSaveWorldbook(buildWbSavePayload(norm));const newNo=String(res?.wbNo||norm.wbNo||'');if(newNo){norm.wbNo=newNo;state.wbDetailCache.set(newNo,norm);state.wbDirtyNos.delete(newNo);state.wbActiveKey=`book:${newNo}`;state.wbGroupOpen.books=true;}
await syncAllWorldbooks(true);const extra=guard.notices.length?`（${guard.notices.join('；')}）`:'';showToast(`${forceNew?'已新建世界书':'已保存'}「${norm.name}」${extra}`,'ok');return norm;}catch(err){showToast(`保存失败：${err?.message||err}`,'err');return null;}finally{state.wbBusy=false;syncBackgroundUI();renderAll();}}
async function bindWorldbookToCurrentStory(wbNo,wbName=''){const ctx=getActiveStoryContext();if(!ctx?.storyId){showToast('请先进入角色对话页再切换绑定','warn');return;}
try{await apiSetChatSetting({storyId:Number(ctx.storyId),runtimeWorldbookNo:String(wbNo||'')});state.wbCurrentStoryWbNo=String(wbNo||'');state.wbCurrentStoryWbName=wbNo?(wbName||state.wbList.find((x)=>String(x.wbNo)===String(wbNo))?.name||''):'';showToast(wbNo?`已为当前对话应用「${state.wbCurrentStoryWbName||wbNo}」`:'已取消当前对话世界书绑定','ok');if(typeof memZoneOnWorldbookChanged==='function')void memZoneOnWorldbookChanged();renderAll();}catch(err){showToast(`绑定失败：${err?.message||err}`,'err');}}
async function deleteWorldbookFromPlatform(wbNo,wbName=''){const no=String(wbNo||'').trim();if(!no||state.wbBusy)return;const displayName=wbName||state.wbDetailCache.get(no)?.name||state.wbList.find((x)=>String(x.wbNo)===no)?.name||no;const isBound=no===state.wbCurrentStoryWbNo;const tip=isBound?`世界书「${displayName}」正绑定在当前对话中！
确认永久删除吗？将同步删除平台上的该世界书（不可撤销）。`:`确认永久删除世界书「${displayName}」吗？
将同步删除平台上的该世界书（不可撤销）。`;if(!W.confirm(tip))return;state.wbBusy=true;renderControls();try{await apiDeleteWorldbook(no);state.wbList=state.wbList.filter((x)=>String(x.wbNo)!==no);state.wbDetailCache.delete(no);state.wbDirtyNos.delete(no);if(state.wbActiveKey===`book:${no}`)state.wbActiveKey='';state.wbSelectedByKey.delete(`book:${no}`);if(isBound){state.wbCurrentStoryWbNo='';state.wbCurrentStoryWbName='';if(typeof memRuntime==='object'&&memRuntime.boundWbNo===no){memRuntime.boundWbNo='';memRuntime.boundWbName='';memRuntime.wbCacheTs=0;}}
showToast(`已同步删除世界书「${displayName}」`,'ok');}catch(err){showToast(`删除失败：${err?.message||err}`,'err');}finally{state.wbBusy=false;syncBackgroundUI();renderAll();}}
function exportBookJson(book){if(!book)return;const payload=buildWbSavePayload(book);downloadBlobFile(`世界书_${payload.name}_${getTodayDateKey()}.json`,new Blob([JSON.stringify(payload,null,2)],{type:'application/json;charset=utf-8'}));showToast(`已导出「${payload.name}」JSON`,'ok');}
async function importEntriesJsonIntoBook(file,targetBook){try{const parsed=JSON.parse(await file.text());let rawEntries=[];if(Array.isArray(parsed))rawEntries=parsed;else if(Array.isArray(parsed?.entries))rawEntries=parsed.entries;else if(parsed?.entries&&typeof parsed.entries==='object'){rawEntries=Object.values(parsed.entries).map((e)=>({name:e.comment||e.name||'导入条目',content:e.content||'',type:e.constant?0:1,primaryKeys:Array.isArray(e.key)?e.key:(Array.isArray(e.primaryKeys)?e.primaryKeys:[]),secondaryKeys:Array.isArray(e.keysecondary)?e.keysecondary:(Array.isArray(e.secondaryKeys)?e.secondaryKeys:[]),position:Number(e.position)===4?2:(Number(e.position)||2),depth:Number.isFinite(Number(e.depth))?Number(e.depth):4,priority:Number.isFinite(Number(e.order))?Number(e.order):(Number(e.priority)||10),probability:Number.isFinite(Number(e.probability))?Number(e.probability):100,enabled:e.disable===true?false:(e.enabled!==false),preventRecursion:true,excludeRecursion:true,}));}
if(!rawEntries.length){showToast('未识别到可导入的条目','warn');return;}
const base=targetBook.entries.length;targetBook.entries.push(...rawEntries.map((e,i)=>normalizeWbEntry(e,base+i)));if(targetBook.wbNo)state.wbDirtyNos.add(targetBook.wbNo);else if(targetBook.localId)state.wbDirtyMasterIds.add(targetBook.localId);showToast(`已导入 ${rawEntries.length} 条条目，请点顶部「保存」生效`,'ok');if(state.view==='worldbook')renderWorldbookView();else renderMainList();}catch(err){showToast(`JSON 解析失败：${err?.message||err}`,'err');}}
const WB_PLAZA_TAGS=['全部','对话指令','世界设定','文风','剧情','人设','禁词'];function parsePlazaTagsArr(rawTags){if(Array.isArray(rawTags))return rawTags.map((x)=>String(x||'').trim()).filter(Boolean);if(typeof rawTags==='string'){try{const arr=JSON.parse(rawTags);if(Array.isArray(arr))return arr.map((x)=>String(x||'').trim()).filter(Boolean);}catch(_){}
return rawTags.split(/[，,]/).map((s)=>s.trim()).filter(Boolean);}
return[];}
async function fetchPlazaWorldbooks({append=false,pages=1}={}){if(state.wbPlazaLoading||!assertCanStartBatchTask('拉取世界书广场'))return;scanStoredAuth();if(!authToken){showToast('未检测到登录凭证','err');return;}
state.wbPlazaLoading=true;state.wbForegroundBusy=true;syncBackgroundUI();if(uiReady&&state.view==='worldbook')renderWorldbookView();let endMsg='',endTone='ok';try{if(!append){state.wbPlazaItems=[];state.wbPlazaNextLastId='';state.wbPlazaHasMore=false;}
const seen=new Set(state.wbPlazaItems.map((x)=>String(x.plazaNo||x.id)));let added=0;const maxLoops=Math.max(1,Number(pages)||1);for(let step=0;step<maxLoops;step++){setStatus(`正在拉取世界书广场${maxLoops>1?` (${step+1}/${maxLoops} 页)`:''}...`);setProgress('广场列表',Math.min(92,Math.round(((step+1)/maxLoops)*85)));const data=await apiGetPlazaWorldbookList({pageSize:20,sort:state.wbPlazaSort||'hot',tag:state.wbPlazaTag||'',lastId:(append||step>0)?(state.wbPlazaNextLastId||''):'',});const items=Array.isArray(data?.items)?data.items:(Array.isArray(data?.list)?data.list:[]);for(const it of items){const key=String(it?.plazaNo||it?.id||'').trim();if(!key||seen.has(key))continue;seen.add(key);state.wbPlazaItems.push({id:it.id,plazaNo:String(it.plazaNo||'').trim(),wbNo:String(it.wbNo||'').trim(),ver:Number(it.ver||1)||1,name:String(it.name||'未命名世界书').trim(),description:String(it.description||'').trim(),tags:parsePlazaTagsArr(it.tags),image:String(it.image||'').trim(),entryCount:Number(it.entryCount||0)||0,tokenTotal:Number(it.tokenTotal||0)||0,tokenBudget:Number(it.tokenBudget||10000)||10000,forkCount:Number(it.forkCount||0)||0,likeCount:Number(it.likeCount||0)||0,publisherName:String(it.publisherName||'匿名作者').trim(),publisherAvatar:String(it.publisherAvatar||'').trim(),alreadyForked:Boolean(it.alreadyForked),officialRecommended:Boolean(it.officialRecommended),updateTime:String(it.updateTime||it.createdTime||'').trim(),});added++;}
state.wbPlazaHasMore=Boolean(data?.hasMore&&data?.nextLastId);state.wbPlazaNextLastId=String(data?.nextLastId||'').trim();if(!state.wbPlazaHasMore||!items.length)break;if(antiBotGuard.batchAbortRequested||isAntiBotCooldownActive())break;}
state.wbPlazaLoadedOnce=true;setProgress('广场列表',100);endMsg=append?`已加载更多 ${added} 本广场世界书（当前共 ${state.wbPlazaItems.length} 本）`:`已加载 ${state.wbPlazaItems.length} 本广场世界书`;}catch(err){endMsg=`拉取广场失败：${err?.message||err}`;endTone='err';showToast(endMsg,'err');}finally{state.wbPlazaLoading=false;state.wbForegroundBusy=false;syncBackgroundUI();if(endMsg)setStatus(endMsg,endTone);if(uiReady&&state.view==='worldbook')renderWorldbookView();}}
async function ensurePlazaWorldbookDetailLoaded(plazaNo,forceReload=false){const pno=String(plazaNo||'').trim();if(!pno)return null;if(!forceReload&&state.wbPlazaDetailCache.has(pno))return state.wbPlazaDetailCache.get(pno);state.wbPlazaLoadingNos.add(pno);if(uiReady&&state.view==='worldbook')renderWorldbookView();try{const det=await apiGetPlazaWorldbookDetail(pno);const listMeta=state.wbPlazaItems.find((x)=>x.plazaNo===pno);const book=normalizeWbBook({...det,wbNo:''});book.plazaNo=pno;book.ver=Number(det?.ver||listMeta?.ver||1)||1;book.publisherName=String(det?.publisherName||listMeta?.publisherName||'匿名作者').trim();book.publisherAvatar=String(det?.publisherAvatar||listMeta?.publisherAvatar||'').trim();book.tokenTotal=Number(det?.tokenTotal||listMeta?.tokenTotal||0)||0;book.forkCount=Number(det?.forkCount||listMeta?.forkCount||0)||0;book.likeCount=Number(det?.likeCount||listMeta?.likeCount||0)||0;state.wbPlazaDetailCache.set(pno,book);return book;}catch(err){showToast(`读取广场世界书详情失败：${err?.message||err}`,'err');return null;}finally{state.wbPlazaLoadingNos.delete(pno);if(uiReady&&state.view==='worldbook')renderWorldbookView();}}
const EXTRAS_DEFAULT_GROUP='未分类';const WB_ENTRY_QUICK_CMD='【助手】临时快捷指令';const extrasRuntime={onceIds:new Set(),longIds:new Set(),injectedWbNo:'',pendingOnceCleanup:false,syncPromise:null,syncSeq:0,};function normalizeExtrasGroupName(raw){return String(raw||'').replace(/\s+/g,' ').trim().slice(0,24);}
function normalizeExtrasItem(raw={},kind='cmd'){const prefix=kind==='story'?'es':'qc';return{id:String(raw?.id||makeUid(prefix)),group:normalizeExtrasGroupName(raw?.group||''),remark:String(raw?.remark||'').trim().slice(0,48),content:String(raw?.content||'').replace(/\r\n/g,'\n'),updatedAt:Number(raw?.updatedAt||Date.now()),};}
function normalizeExtrasGroupsObj(raw){const cleanArr=(arr)=>{const seen=new Set(),out=[];(Array.isArray(arr)?arr:[]).forEach((g)=>{const n=normalizeExtrasGroupName(g);if(n&&!seen.has(n)){seen.add(n);out.push(n);}});return out;};const obj=(raw&&typeof raw==='object')?raw:{};const cmdInit=Boolean(obj.cmdInit);const storyInit=Boolean(obj.storyInit);let cmd=cleanArr(obj.cmd);let story=cleanArr(obj.story);if(!cmdInit&&!cmd.length)cmd=[EXTRAS_DEFAULT_GROUP];if(!storyInit&&!story.length)story=[EXTRAS_DEFAULT_GROUP];return{cmd,story,cmdInit:true,storyInit:true};}
function getExtrasListByKind(kind){return kind==='story'?state.extraStories:state.quickCmds;}
function getExtrasItemDisplayTitle(item,maxPlainLen=24){const rem=String(item?.remark||'').trim();if(rem)return{text:rem,isPlain:false};const plain=String(item?.content||'').replace(/\s+/g,' ').trim();if(!plain)return{text:'空内容',isPlain:true};return{text:plain.length>maxPlainLen?`${plain.slice(0,maxPlainLen)}…`:plain,isPlain:true};}
function getExtrasAllGroups(kind){const saved=Array.isArray(state.extrasGroups?.[kind])?state.extrasGroups[kind]:[];const items=getExtrasListByKind(kind);const set=new Set();saved.forEach((g)=>{const n=normalizeExtrasGroupName(g);if(n)set.add(n);});items.forEach((it)=>{const n=normalizeExtrasGroupName(it.group);if(n)set.add(n);});if(!set.size)set.add(EXTRAS_DEFAULT_GROUP);return[...set];}
function groupExtrasItems(items,kind,includeEmptyGroups=false){const order=getExtrasAllGroups(kind);const map=new Map(order.map((g)=>[g,[]]));const fallback=[];for(const it of(items||[])){const g=normalizeExtrasGroupName(it.group);if(g){if(!map.has(g))map.set(g,[]);map.get(g).push(it);}else if(map.has(EXTRAS_DEFAULT_GROUP)){map.get(EXTRAS_DEFAULT_GROUP).push(it);}else{fallback.push(it);}}
const groups=[];for(const[gName,arr]of map.entries()){if(includeEmptyGroups||arr.length){groups.push({group:gName,items:arr,isDefault:gName===EXTRAS_DEFAULT_GROUP});}}
if(fallback.length)groups.push({group:EXTRAS_DEFAULT_GROUP,items:fallback,isDefault:true});const defIdx=groups.findIndex((g)=>g.isDefault&&g.items.length>0);if(defIdx>0)groups.unshift(groups.splice(defIdx,1)[0]);return groups;}
async function saveExtrasHubDataNow(){if(!isGlobalCacheSafeToWrite()){addDiagLog('warn','读盘完成锁：跳过未就绪时的指令/番外写盘');return;}
await Promise.all([guardedStoreSet(GLOBAL_KEYS.quickCmds,state.quickCmds,state.quickCmds.length),guardedStoreSet(GLOBAL_KEYS.extraStories,state.extraStories,state.extraStories.length),storeSet(GLOBAL_KEYS.extrasGroups,state.extrasGroups),]);}
function getActiveQuickCmdCounts(){const validIds=new Set(state.quickCmds.map((x)=>x.id));for(const id of[...extrasRuntime.onceIds]){if(!validIds.has(id))extrasRuntime.onceIds.delete(id);}
for(const id of[...extrasRuntime.longIds]){if(!validIds.has(id))extrasRuntime.longIds.delete(id);}
const longN=extrasRuntime.longIds.size;const onceN=extrasRuntime.onceIds.size;return{longN,onceN,totalN:longN+onceN};}
function buildActiveQuickCmdText(){const parts=[],seen=new Set();for(const it of state.quickCmds){if(extrasRuntime.longIds.has(it.id)&&!seen.has(it.id)){seen.add(it.id);const c=String(it.content||'').trim();if(c)parts.push(c);}}
for(const it of state.quickCmds){if(extrasRuntime.onceIds.has(it.id)&&!seen.has(it.id)){seen.add(it.id);const c=String(it.content||'').trim();if(c)parts.push(c);}}
return parts.join('\n\n');}
function refreshExtrasAcrossAllViews(){if(typeof syncMoonCmdBadge==='function')syncMoonCmdBadge();if(uiReady&&(state.view==='home'||state.view==='extras'))renderAll();if(memRuntime.panelOpen&&memRuntime.qtOpen)renderMemPortalFabAndPanel();syncBridgeGateNeeded();}
function syncQuickCmdEntryToBoundWb(storyId='',opts={}){const mySeq=++extrasRuntime.syncSeq;const task=(async()=>{const ctx=getActiveStoryContext();const sid=String(storyId||ctx?.storyId||'').trim();const desiredText=buildActiveQuickCmdText();const wantDelete=!desiredText;try{let wbNo=String(opts.targetWbNo||'').trim();if(!wbNo&&wantDelete&&extrasRuntime.injectedWbNo)wbNo=extrasRuntime.injectedWbNo;if(!wbNo&&sid){const resolved=await resolveLiveBoundWb(sid);wbNo=resolved.wbNo;}
if(!wbNo){if(!wantDelete){if(!opts.silent)showPortalToast('当前对话未绑定世界书，请先绑定任意一本世界书后再勾选（或点「复制」直接填入）','warn',3800);return{ok:false,noWb:true};}
extrasRuntime.injectedWbNo='';extrasRuntime.pendingOnceCleanup=false;return{ok:true,deleted:false};}
const res=await mutateBoundWorldbookDirect(wbNo,(book)=>{const idx=book.entries.findIndex((e)=>e.name===WB_ENTRY_QUICK_CMD);if(wantDelete){if(idx===-1)return false;book.entries.splice(idx,1);return true;}
if(idx>=0){const cur=book.entries[idx];if(cur.enabled&&cur.content.trim()===desiredText.trim()&&cur.position===2&&cur.depth===0&&cur.priority===90){return false;}
Object.assign(cur,{name:WB_ENTRY_QUICK_CMD,content:desiredText,type:0,position:2,depth:0,role:0,priority:90,probability:100,preventRecursion:true,excludeRecursion:true,enabled:true,});if(idx>0){book.entries.splice(idx,1);book.entries.unshift(cur);}
return true;}
book.entries.unshift(normalizeWbEntry({uid:book.entries.reduce((m,e)=>Math.max(m,e.uid||0),0)+1,name:WB_ENTRY_QUICK_CMD,content:desiredText,type:0,position:2,depth:0,role:0,priority:90,probability:100,preventRecursion:true,excludeRecursion:true,enabled:true,},0));return true;},opts.reason||(wantDelete?'删除临时快捷指令':'写入临时快捷指令'));if(mySeq===extrasRuntime.syncSeq){extrasRuntime.injectedWbNo=wantDelete?'':wbNo;if(wantDelete||!extrasRuntime.onceIds.size)extrasRuntime.pendingOnceCleanup=false;}
const bkName=res.book?.name||memRuntime.boundWbName||'绑定世界书';if(!opts.silent){if(opts.customToast){showPortalToast(opts.customToast.replace(/\{\{book\}\}/g,bkName),'ok',3000);}else if(wantDelete&&res.changed){showPortalToast(`已从世界书「${bkName}」删除临时指令条目`,'ok',2600);}else if(!wantDelete){showPortalToast(`已自动注入世界书「${bkName}」`,'ok',2600);}}
return{ok:true,changed:res.changed,bookName:bkName};}catch(err){if(!opts.silent)showPortalToast(`同步世界书指令失败：${err?.message||err}`,'err');return{ok:false,error:err};}finally{if(extrasRuntime.syncPromise===task)extrasRuntime.syncPromise=null;syncBridgeGateNeeded();}})();extrasRuntime.syncPromise=task;syncBridgeGateNeeded();return task;}
async function toggleQuickCmdOnce(itemId){const it=state.quickCmds.find((x)=>x.id===itemId);if(!it)return;if(extrasRuntime.longIds.has(it.id)){showPortalToast('该指令已开启「长期」，无需再勾选单次','info');return;}
const turningOn=!extrasRuntime.onceIds.has(it.id);if(turningOn)extrasRuntime.onceIds.add(it.id);else extrasRuntime.onceIds.delete(it.id);refreshExtrasAcrossAllViews();const{totalN}=getActiveQuickCmdCounts();const res=await syncQuickCmdEntryToBoundWb('',{reason:turningOn?'勾选单次快捷指令':'取消单次快捷指令',customToast:turningOn?'已自动注入世界书「{{book}}」（单次 · 发完后自动删除该条）':(totalN===0?'已取消勾选，并从世界书「{{book}}」删除该条':'已更新世界书「{{book}}」中的生效指令'),});if(turningOn&&res?.noWb){extrasRuntime.onceIds.delete(it.id);refreshExtrasAcrossAllViews();}}
async function toggleQuickCmdLong(itemId){const it=state.quickCmds.find((x)=>x.id===itemId);if(!it)return;const turningOn=!extrasRuntime.longIds.has(it.id);if(turningOn){extrasRuntime.onceIds.delete(it.id);extrasRuntime.longIds.add(it.id);}else{extrasRuntime.longIds.delete(it.id);}
refreshExtrasAcrossAllViews();const{totalN}=getActiveQuickCmdCounts();const res=await syncQuickCmdEntryToBoundWb('',{reason:turningOn?'开启长期快捷指令':'关闭长期快捷指令',customToast:turningOn?'已开启长期指令并注入世界书「{{book}}」（关闭即马上删除）':(totalN===0?'已关闭长期指令，并从世界书「{{book}}」删除该条':'已关闭该长期指令并更新世界书「{{book}}」'),});if(turningOn&&res?.noWb){extrasRuntime.longIds.delete(it.id);refreshExtrasAcrossAllViews();}}
async function clearAllActiveQuickCmds(opts={}){const hadAny=extrasRuntime.onceIds.size>0||extrasRuntime.longIds.size>0||Boolean(extrasRuntime.injectedWbNo);const oldWbNo=opts.targetWbNo||extrasRuntime.injectedWbNo;extrasRuntime.onceIds.clear();extrasRuntime.longIds.clear();extrasRuntime.pendingOnceCleanup=false;refreshExtrasAcrossAllViews();if(hadAny){await syncQuickCmdEntryToBoundWb(opts.storyId||'',{silent:Boolean(opts.silent),targetWbNo:oldWbNo,reason:opts.reason||'全部取消快捷指令',customToast:opts.silent?'':'已取消全部指令，并从世界书「{{book}}」删除临时条目',});}}
function onExtrasQuickCmdChatStarted(meta={}){if(meta?.isRetalk)return;if(extrasRuntime.onceIds.size>0){extrasRuntime.onceIds.clear();extrasRuntime.pendingOnceCleanup=true;refreshExtrasAcrossAllViews();}}
async function onExtrasQuickCmdChatSettled(meta={}){if(meta?.isRetalk)return;if(!extrasRuntime.pendingOnceCleanup)return;extrasRuntime.pendingOnceCleanup=false;const sid=String(meta?.storyId||getActiveStoryContext()?.storyId||'').trim();const{totalN}=getActiveQuickCmdCounts();await syncQuickCmdEntryToBoundWb(sid,{silent:false,reason:'单次快捷指令发后自动删除',customToast:totalN===0?'单次指令已随本轮发出，已自动从世界书「{{book}}」删除':'单次指令已随本轮发出并自动移除（长期指令继续生效）',});}
async function createExtrasGroup(kind,rawName){const g=normalizeExtrasGroupName(rawName);if(!g){showPortalToast('请输入有效的分组名称','warn');return false;}
const cur=getExtrasAllGroups(kind);if(cur.includes(g)){showPortalToast(`分组「${g}」已存在`,'warn');return false;}
state.extrasGroups={...state.extrasGroups,[kind]:[...cur,g],[`${kind}Init`]:true};await saveExtrasHubDataNow();refreshExtrasAcrossAllViews();showPortalToast(`已新增分组「${g}」`,'ok');return true;}
async function renameExtrasGroup(kind,oldG,rawNext){const nextG=normalizeExtrasGroupName(rawNext);if(!nextG){showPortalToast('分组名称不能为空','warn');return false;}
if(nextG===oldG)return false;const list=getExtrasListByKind(kind);list.forEach((x)=>{const xg=normalizeExtrasGroupName(x.group);if(xg===oldG||(!xg&&oldG===EXTRAS_DEFAULT_GROUP)){x.group=nextG;x.updatedAt=Date.now();}});const curG=getExtrasAllGroups(kind).map((x)=>(x===oldG?nextG:x));state.extrasGroups={...state.extrasGroups,[kind]:[...new Set(curG)],[`${kind}Init`]:true};await saveExtrasHubDataNow();refreshExtrasAcrossAllViews();showPortalToast(`分组已重命名为「${nextG}」`,'ok');return true;}
async function deleteExtrasGroup(kind,targetG){const list=getExtrasListByKind(kind);list.forEach((x)=>{if(normalizeExtrasGroupName(x.group)===targetG){x.group='';x.updatedAt=Date.now();}});const nextG=getExtrasAllGroups(kind).filter((x)=>x!==targetG);state.extrasGroups={...state.extrasGroups,[kind]:nextG,[`${kind}Init`]:true};await saveExtrasHubDataNow();refreshExtrasAcrossAllViews();showPortalToast(`已删除分组「${targetG}」（正文内容已保留至未分类）`,'ok');return true;}
function findLiveChatInputUniversal(){const OWN_ROOT_SEL='#lmh-host, #lmh-pv-portal, #lmh-mem-portal-host, #lmh-ps-closed-host, #lmh-ps-portal-host';const isVisibleEditable=(el)=>{if(!el||el.nodeType!==1)return false;if(el.closest&&el.closest(OWN_ROOT_SEL))return false;const tag=el.tagName;const isCE=el.isContentEditable||el.getAttribute('contenteditable')==='true'||el.getAttribute('role')==='textbox';const isField=tag==='TEXTAREA'||(tag==='INPUT'&&(!el.type||/^(text|search)$/i.test(el.type)));if(!isField&&!isCE)return false;if(el.disabled||el.readOnly)return false;const st=W.getComputedStyle?W.getComputedStyle(el):null;if(st&&(st.display==='none'||st.visibility==='hidden'||Number(st.opacity)===0))return false;const rc=el.getBoundingClientRect?.();return Boolean(rc&&rc.width>=50&&rc.height>=14&&rc.bottom>0&&rc.top<(W.innerHeight||900));};const directTa=document.querySelector('#lumeow-chat-textarea textarea, [id*="lumeow-chat-textarea"] textarea');if(isVisibleEditable(directTa))return directTa;const candidates=[];const collectInRoot=(root)=>{if(!root||!root.querySelectorAll)return;root.querySelectorAll('textarea, input, [contenteditable="true"], [contenteditable="plaintext-only"], [role="textbox"]').forEach((el)=>{if(isVisibleEditable(el))candidates.push(el);});root.querySelectorAll('*').forEach((el)=>{if(el.shadowRoot&&!(el.matches&&el.matches(OWN_ROOT_SEL)))collectInRoot(el.shadowRoot);});};collectInRoot(document);if(!candidates.length)return null;const vh=W.innerHeight||800;const scoreEl=(el)=>{const rc=el.getBoundingClientRect();const hint=[el.getAttribute('placeholder'),el.getAttribute('data-placeholder'),el.getAttribute('aria-label'),el.parentElement?.textContent?.slice(0,30),].filter(Boolean).join(' ');let sc=0;if(/输入|消息|说话|发送|聊|Enter|Message/i.test(hint))sc+=200;if(el.tagName==='TEXTAREA'||el.isContentEditable)sc+=50;if(rc.top>vh*0.45)sc+=120;sc+=Math.min(100,rc.bottom/10);return sc;};candidates.sort((a,b)=>scoreEl(b)-scoreEl(a));return candidates[0];}
function writeTextIntoAnyChatInput(el,textToAppend){if(!el)return{ok:false,appended:false,overLimit:false};const tag=el.tagName;const cleanAdd=String(textToAppend||'').replace(/\r\n/g,'\n');if(tag==='TEXTAREA'||tag==='INPUT'){const curVal=String(el.value||'');const appended=Boolean(curVal.trim());const nextVal=appended?`${curVal.replace(/[ \t\r\n]+$/,'')}\n\n${cleanAdd}`:cleanAdd;const maxLen=Number(el.maxLength||0);if(maxLen>0&&nextVal.length>maxLen){return{ok:false,appended,overLimit:true,maxLen,nextLen:nextVal.length};}
const proto=tag==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;const setter=Object.getOwnPropertyDescriptor(proto,'value')?.set;if(setter)setter.call(el,nextVal);else el.value=nextVal;try{el._valueTracker?.setValue?.(curVal);}catch(_){}
const ev=typeof InputEvent==='function'?new InputEvent('input',{bubbles:true,composed:true,inputType:'insertText',data:cleanAdd}):new Event('input',{bubbles:true});el.dispatchEvent(ev);el.dispatchEvent(new Event('change',{bubbles:true}));return{ok:true,appended,overLimit:false};}
const curText=String(el.innerText||el.textContent||'').replace(/\u200B/g,'');const appended=Boolean(curText.trim());const insertStr=appended?`\n\n${cleanAdd}`:cleanAdd;el.focus();try{const sel=W.getSelection();const range=document.createRange();range.selectNodeContents(el);range.collapse(false);sel.removeAllRanges();sel.addRange(range);const okCmd=document.execCommand&&document.execCommand('insertText',false,insertStr);if(!okCmd){el.innerText=appended?`${curText.replace(/[ \t\r\n]+$/,'')}\n\n${cleanAdd}`:cleanAdd;el.dispatchEvent(new InputEvent('input',{bubbles:true,composed:true,inputType:'insertText',data:insertStr}));}}catch(_){el.innerText=appended?`${curText.replace(/[ \t\r\n]+$/,'')}\n\n${cleanAdd}`:cleanAdd;el.dispatchEvent(new Event('input',{bubbles:true}));}
return{ok:true,appended,overLimit:false};}
async function fillExtrasItemIntoChatInput(item,{closeMemPanel=true,closeMainPanel=false}={}){if(!item||!item.content)return false;const text=String(item.content).replace(/\r\n/g,'\n');const titleObj=getExtrasItemDisplayTitle(item,14);await copyToClipboard(text);const el=findLiveChatInputUniversal();if(!el){showPortalToast(`已复制「${titleObj.text}」（当前页未检测到聊天输入框）`,'warn');return false;}
const res=writeTextIntoAnyChatInput(el,text);if(res.overLimit){showPortalToast(`追加后总字数（${res.nextLen}）超过输入框 ${res.maxLen} 字上限，正文已复制到剪贴板`,'warn',4000);return false;}
if(!res.ok){showPortalToast(`已复制「${titleObj.text}」`,'ok');return false;}
if(closeMemPanel&&memRuntime.panelOpen){memRuntime.panelOpen=false;memRuntime.panelManualPos=null;const p=memRuntime.portalShadow?.querySelector('#lmh-mem-panel');if(p)p.hidden=true;}
if(closeMainPanel&&panel&&!panel.hidden){closePanelAnimated();}
setTimeout(()=>{try{el.focus();if(typeof el.setSelectionRange==='function'){el.setSelectionRange(el.value.length,el.value.length);}
el.scrollTop=el.scrollHeight;}catch(_){}},35);showPortalToast(res.appended?`已复制并空一行追加「${titleObj.text}」`:`已复制并填入「${titleObj.text}」`,'ok');return true;}
const LMH_CRC32_TABLE=(()=>{const t=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=(c&1)?(0xedb88320^(c>>>1)):(c>>>1);t[i]=c>>>0;}
return t;})();function lmhCalcCrc32(bytes){let c=0xffffffff;for(let i=0;i<bytes.length;i++)c=LMH_CRC32_TABLE[(c^bytes[i])&0xff]^(c>>>8);return(c^0xffffffff)>>>0;}
function lmhXmlEsc(s){return String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function buildStoredZipBlob(files,mime){const enc=new TextEncoder(),parts=[],central=[];let offset=0;const d=new Date();const dosTime=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1);const dosDate=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate();for(const f of files){const nameBytes=enc.encode(f.name);const dataBytes=typeof f.data==='string'?enc.encode(f.data):f.data;const crc=lmhCalcCrc32(dataBytes);const lh=new DataView(new ArrayBuffer(30));lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint16(8,0,true);lh.setUint16(10,dosTime,true);lh.setUint16(12,dosDate,true);lh.setUint32(14,crc,true);lh.setUint32(18,dataBytes.length,true);lh.setUint32(22,dataBytes.length,true);lh.setUint16(26,nameBytes.length,true);lh.setUint16(28,0,true);parts.push(new Uint8Array(lh.buffer),nameBytes,dataBytes);const ch=new DataView(new ArrayBuffer(46));ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint16(10,0,true);ch.setUint16(12,dosTime,true);ch.setUint16(14,dosDate,true);ch.setUint32(16,crc,true);ch.setUint32(20,dataBytes.length,true);ch.setUint32(24,dataBytes.length,true);ch.setUint16(28,nameBytes.length,true);ch.setUint32(42,offset,true);central.push(new Uint8Array(ch.buffer),nameBytes);offset+=30+nameBytes.length+dataBytes.length;}
const cdSize=central.reduce((s,a)=>s+a.length,0);const eocd=new DataView(new ArrayBuffer(22));eocd.setUint32(0,0x06054b50,true);eocd.setUint16(8,files.length,true);eocd.setUint16(10,files.length,true);eocd.setUint32(12,cdSize,true);eocd.setUint32(16,offset,true);return new Blob([...parts,...central,new Uint8Array(eocd.buffer)],{type:mime});}
function buildSimpleWordDocxBlob(paragraphs){const W_NS='http://schemas.openxmlformats.org/wordprocessingml/2006/main';const R_NS='http://schemas.openxmlformats.org/officeDocument/2006/relationships';const CT_NS='http://schemas.openxmlformats.org/package/2006/content-types';const REL_NS='http://schemas.openxmlformats.org/package/2006/relationships';const DOC_TYPE='http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument';const LINK_TYPE='http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink';const DOC_MIME='application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml';const linkRels=[];const registerLink=(url)=>{const clean=String(url||'').trim();if(!clean)return'';const id=`rIdLink${linkRels.length+1}`;linkRels.push({id,url:clean});return id;};const buildRunXml=(r,defBold,defSz,defColor)=>{const t=String(r?.text??'');if(!t)return'';const bold=r?.bold!==undefined?Boolean(r.bold):defBold;const sz=Number(r?.sz)||defSz;const isLink=Boolean(r?.href);const color=r?.color||(isLink?'2563EB':defColor);const ul=(r?.underline||isLink)?'<w:u w:val="single"/>':'';const rPr=`<w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>${bold?'<w:b/>':''}<w:color w:val="${color}"/><w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/>${ul}</w:rPr>`;const runEl=`<w:r>${rPr}<w:t xml:space="preserve">${lmhXmlEsc(t)}</w:t></w:r>`;if(isLink){const rid=registerLink(r.href);return rid?`<w:hyperlink r:id="${rid}">${runEl}</w:hyperlink>`:runEl;}
return runEl;};const makePara=(p)=>{const bold=Boolean(p?.bold),sz=Number(p?.sz)||21,color=p?.color||'2B2B2B';const before=Number(p?.before)||0,after=Number(p?.after)||80;const indLeft=Number(p?.indentLeft)||0;const bdrCol=p?.borderBottom?String(p.borderBottom):'';const bdrXml=bdrCol?`<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="4" w:color="${bdrCol}"/></w:pBdr>`:'';const indXml=indLeft>0?`<w:ind w:left="${indLeft}"/>`:'';const pPr=`<w:pPr>${bdrXml}${indXml}<w:spacing w:before="${before}" w:after="${after}" w:line="320" w:lineRule="auto"/></w:pPr>`;if(p&&Array.isArray(p.runs)){return`<w:p>${pPr}${p.runs.map((r)=>buildRunXml(r,bold,sz,color)).join('')}</w:p>`;}
const txt=typeof p==='string'?p:String(p?.text??'');return`<w:p>${pPr}${txt?buildRunXml({text:txt},bold,sz,color):''}</w:p>`;};const docXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="${W_NS}" xmlns:r="${R_NS}"><w:body>${paragraphs.map(makePara).join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080"/></w:sectPr></w:body></w:document>`;const ctXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="${CT_NS}"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${DOC_MIME}"/></Types>`;const relsXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${REL_NS}"><Relationship Id="rId1" Type="${DOC_TYPE}" Target="word/document.xml"/></Relationships>`;const docRelsInner=linkRels.map((lk)=>`<Relationship Id="${lk.id}" Type="${LINK_TYPE}" Target="${lmhXmlEsc(lk.url)}" TargetMode="External"/>`).join('');const docRelsXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${REL_NS}">${docRelsInner}</Relationships>`;return buildStoredZipBlob([{name:'[Content_Types].xml',data:ctXml},{name:'_rels/.rels',data:relsXml},{name:'word/document.xml',data:docXml},{name:'word/_rels/document.xml.rels',data:docRelsXml},],'application/vnd.openxmlformats-officedocument.wordprocessingml.document');}
async function extractPlainLinesFromDocxBuffer(arrayBuffer){const bytes=new Uint8Array(arrayBuffer),view=new DataView(arrayBuffer),dec=new TextDecoder('utf-8');if(bytes.length<22||view.getUint32(0,true)!==0x04034b50){throw new Error('文件不是有效的 .docx 文档（请勿使用旧版 .doc 格式）');}
let eocdOff=-1;for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65558);i--){if(view.getUint32(i,true)===0x06054b50){eocdOff=i;break;}}
if(eocdOff<0)throw new Error('未能读取 Word 压缩目录结构');const cdCount=view.getUint16(eocdOff+10,true);let ptr=view.getUint32(eocdOff+16,true),target=null;for(let idx=0;idx<cdCount&&ptr+46<=bytes.length;idx++){if(view.getUint32(ptr,true)!==0x02014b50)break;const method=view.getUint16(ptr+10,true),compSize=view.getUint32(ptr+20,true);const nLen=view.getUint16(ptr+28,true),eLen=view.getUint16(ptr+30,true),cLen=view.getUint16(ptr+32,true);const localOff=view.getUint32(ptr+42,true);const name=dec.decode(bytes.subarray(ptr+46,ptr+46+nLen));if(name==='word/document.xml'){target={method,compSize,localOff};break;}
ptr+=46+nLen+eLen+cLen;}
if(!target)throw new Error('文档中缺少 word/document.xml 正文');const lh=target.localOff;const dataStart=lh+30+view.getUint16(lh+26,true)+view.getUint16(lh+28,true);const rawSlice=bytes.subarray(dataStart,dataStart+target.compSize);let xmlText='';if(target.method===0){xmlText=dec.decode(rawSlice);}else if(target.method===8){const DS=W.DecompressionStream||globalThis.DecompressionStream;if(typeof DS!=='function')throw new Error('当前浏览器不支持解压 .docx，请另存为 .txt 导入');const reader=new Blob([rawSlice]).stream().pipeThrough(new DS('deflate-raw')).getReader();const chunks=[];while(true){const{done,value}=await reader.read();if(done)break;if(value)chunks.push(value);}
xmlText=dec.decode(new Uint8Array(await new Blob(chunks).arrayBuffer()));}else{throw new Error(`不支持的压缩方式 (${target.method})`);}
const dom=new DOMParser().parseFromString(xmlText,'application/xml');const lines=[];const collect=(node,buf)=>{const ln=node?.localName||'';if(ln==='t'){buf.push(node.textContent||'');return;}
if(ln==='tab'){buf.push('\t');return;}
if(ln==='br'||ln==='cr'){buf.push('\n');return;}
for(let i=0;i<(node?.childNodes?.length||0);i++)collect(node.childNodes[i],buf);};for(const p of[...dom.getElementsByTagNameNS('*','p')]){const buf=[];collect(p,buf);buf.join('').replace(/\r\n/g,'\n').split('\n').forEach((sub)=>lines.push(sub));}
return lines;}
function parseExtrasTemplateLines(lines,fallbackKind='cmd'){const all=(lines||[]).map((l)=>String(l??'').replace(/\r$/,''));const head=all.slice(0,12).join('\n');let detected='';if(/番外库模板/.test(head))detected='story';else if(/指令库模板/.test(head))detected='cmd';const entries=[];let cur=null,inContent=false;const flush=()=>{if(!cur)return;const content=cur.contentLines.join('\n').replace(/^\n+|\n+$/g,'').trim();if(content&&!content.startsWith('（示例，导入时会自动跳过）')){const rawG=normalizeExtrasGroupName(cur.group);entries.push({group:rawG===EXTRAS_DEFAULT_GROUP?'':rawG,remark:cur.remark.trim().slice(0,48),content,});}
cur=null;inContent=false;};const RE_ITEM=/^\s*(?:编号|条目|序号)\s*\d+\s*[:：]?\s*$/;const RE_GROUP=/^\s*(?:分组|分类)\s*[:：]\s*(.*)$/;const RE_REMARK=/^\s*(?:备注|标题)\s*[:：]\s*(.*)$/;const RE_CONTENT=/^\s*(?:内容|正文|描述)\s*[:：]\s*(.*)$/;for(const line of all){if(RE_ITEM.test(line)){flush();cur={group:'',remark:'',contentLines:[]};continue;}
if(!cur)continue;if(!inContent){const mg=RE_GROUP.exec(line);if(mg){cur.group=mg[1].trim();continue;}
const mr=RE_REMARK.exec(line);if(mr){cur.remark=mr[1].trim();continue;}
const mc=RE_CONTENT.exec(line);if(mc){inContent=true;if(mc[1].trim())cur.contentLines.push(mc[1]);continue;}}else{cur.contentLines.push(line);}}
flush();return{kind:detected||fallbackKind,detected:Boolean(detected),entries};}
function downloadExtrasWordTemplate(kind='cmd'){const isStory=kind==='story';const headerTag=isStory?'【小助手·番外库模板】':'【小助手·指令库模板】';const sampleGroup=isStory?'小剧场':'文风调节';const sampleRemark=isStory?'雨夜坦白番外（示例）':'禁止抢话与推动剧情（示例）';const sampleContent=isStory?'（示例，导入时会自动跳过）窗外下着细雨，灯光昏黄，你推开门看到他正坐在沙发边等你……':'（示例，导入时会自动跳过）请严禁代替{{user}}发言或做决定，自然推进本轮剧情并描写细腻的环境氛围。';const paras=[{text:headerTag,bold:true,sz:28,color:'2F5D94',after:120},{text:'使用说明：请保留第一行标识（导入时自动识别归属分区，防止导错区）。每条按「编号 X: / 分组: / 备注: / 内容:」填写，支持多行正文；新分组会自动创建；示例条导入时自动跳过。',sz:19,color:'5C728A',after:160},{text:'编号 1:',bold:true,sz:22,color:'2F5D94',before:100,after:40},{text:`分组: ${sampleGroup}`,sz:20,after:40},{text:`备注: ${sampleRemark}`,sz:20,after:40},{text:`内容: ${sampleContent}`,sz:20,after:140},{text:'编号 2:',bold:true,sz:22,color:'2F5D94',before:100,after:40},{text:'分组: 未分类',sz:20,after:40},{text:'备注: ',sz:20,after:40},{text:'内容: ',sz:20,after:140},{text:'编号 3:',bold:true,sz:22,color:'2F5D94',before:100,after:40},{text:'分组: ',sz:20,after:40},{text:'备注: ',sz:20,after:40},{text:'内容: ',sz:20,after:120},];const blob=buildSimpleWordDocxBlob(paras);downloadBlobFile(isStory?'Lumao番外库预设模板.docx':'Lumao指令库预设模板.docx',blob);showPortalToast(`已下载${isStory?'番外库':'指令库'} Word 模板`,'ok');}
function exportExtrasWordDocx(kind='cmd'){const isStory=kind==='story';const list=getExtrasListByKind(kind);if(!list.length){showPortalToast(`${isStory?'番外库':'指令库'}暂无可导出的条目`,'warn');return;}
const groups=groupExtrasItems(list,kind,false);const headerTag=isStory?'【小助手·番外库模板】':'【小助手·指令库模板】';const paras=[{text:headerTag,bold:true,sz:28,color:'2F5D94',after:100},{text:`导出时间：${new Date().toLocaleString('zh-CN')} · 共 ${list.length} 条（可在 Word/WPS 中直接增改后重新导入，自动去重并建组）`,sz:18,color:'6A7C91',after:160},];let seq=0;for(const grp of groups){for(const it of grp.items){seq++;paras.push({text:`编号 ${seq}:`,bold:true,sz:22,color:'2F5D94',before:120,after:40});paras.push({text:`分组: ${grp.group}`,sz:20,after:40});paras.push({text:`备注: ${it.remark||''}`,sz:20,after:40});const contentLines=String(it.content||'').replace(/\r\n/g,'\n').split('\n');paras.push({text:`内容: ${contentLines[0]||''}`,sz:20,after:contentLines.length>1?20:120});for(let k=1;k<contentLines.length;k++){paras.push({text:contentLines[k],sz:20,after:k===contentLines.length-1?120:20});}}}
const blob=buildSimpleWordDocxBlob(paras);downloadBlobFile(`Lumao${isStory?'番外库':'指令库'}_${getTodayDateKey()}.docx`,blob);showPortalToast(`已导出 ${list.length} 条${isStory?'番外':'指令'}为 Word (.docx)`,'ok');}
async function importExtrasWordOrTxtFile(file,fallbackKind='cmd'){try{const fn=String(file?.name||'').toLowerCase();if(fn.endsWith('.json')){showPortalToast('此处仅支持导入 Word（.docx）或纯文本（.txt）模板；如需导入整包 JSON 备份，请点顶栏「说明」→「导入 JSON」','warn',4500);return;}
let lines=[];if(fn.endsWith('.docx')){lines=await extractPlainLinesFromDocxBuffer(await file.arrayBuffer());}else{const txt=await file.text();lines=txt.replace(/\r\n/g,'\n').split('\n');}
const parsed=parseExtrasTemplateLines(lines,fallbackKind);if(!parsed.entries.length){showPortalToast('未在文档中识别到有效条目（请按「编号 X: / 分组: / 备注: / 内容:」格式填写）','warn',3800);return;}
const targetKind=parsed.kind;const targetList=getExtrasListByKind(targetKind);const curGroups=new Set(getExtrasAllGroups(targetKind));let added=0,skippedDup=0,newGroups=0;for(const ent of parsed.entries){const normContent=String(ent.content||'').trim();if(!normContent)continue;if(targetList.some((x)=>String(x.content||'').trim()===normContent)){skippedDup++;continue;}
const gName=normalizeExtrasGroupName(ent.group);if(gName&&gName!==EXTRAS_DEFAULT_GROUP&&!curGroups.has(gName)){curGroups.add(gName);newGroups++;}
targetList.unshift(normalizeExtrasItem({group:gName===EXTRAS_DEFAULT_GROUP?'':gName,remark:ent.remark,content:normContent,updatedAt:Date.now(),},targetKind));added++;}
state.extrasGroups={...state.extrasGroups,[targetKind]:[...curGroups],[`${targetKind}Init`]:true};await saveExtrasHubDataNow();state.extrasTab=targetKind;refreshExtrasAcrossAllViews();const kindLabel=targetKind==='story'?'番外库':'指令库';const parts=[`已导入「${kindLabel}」新增 ${added} 条`];if(newGroups)parts.push(`新建 ${newGroups} 个分组`);if(skippedDup)parts.push(`跳过重复 ${skippedDup} 条`);showPortalToast(parts.join(' · '),'ok',3800);}catch(err){showPortalToast(`导入失败：${err?.message||err}`,'err',4200);}}
function openExtrasIoModal(){const portal=ensurePortal();portal.querySelector('.lmh-mask.ex-io')?.remove();const mask=document.createElement('div');mask.className='lmh-mask ex-io';mask.innerHTML=`
      <div class="lmh-dialog" style="width:min(440px,94vw);">
        <div class="lmh-d-head">
          <span>Word（.docx）模板导入 / 导出</span>
          <button type="button" class="lmh-d-close" data-x>${ico('close')}</button>
        </div>

        <div class="lmh-ex-io-card">
          <div class="lmh-ex-io-title">1. 下载预设 Word 模板（.docx）</div>
          <div class="lmh-ex-io-desc">用 Word / WPS 按「编号 / 分组 / 备注 / 内容」像普通文档一样填写保存，自带首行分区标识防导错区。</div>
          <div class="lmh-ex-io-grid2">
            <button type="button" class="lmh-d-btn" id="exio-tpl-cmd" style="justify-content:center;">下载指令库模板</button>
            <button type="button" class="lmh-d-btn" id="exio-tpl-story" style="justify-content:center;">下载番外库模板</button>
          </div>
        </div>

        <div class="lmh-ex-io-card">
          <div class="lmh-ex-io-title">2. 导入 Word 文档（自动识别 + 去重 + 建组）</div>
          <div class="lmh-ex-io-desc">自动识别指令库 / 番外库标识，跳过示例条，正文一致自动去重，文档中的新分组自动创建。</div>
          <button type="button" class="lmh-uid-act-btn primary" id="exio-imp">${ico('folder')}<span>选择 Word 文档（.docx / .txt）导入</span></button>
          <input type="file" id="exio-file" accept=".docx,.txt" hidden>
        </div>

        <div class="lmh-ex-io-card">
          <div class="lmh-ex-io-title">3. 导出 Word 文档（.docx）</div>
          <div class="lmh-ex-io-desc">按分组导出为标准 Word 文档，修改或批量新增后可直接导回。</div>
          <div class="lmh-ex-io-grid2">
            <button type="button" class="lmh-d-btn" id="exio-exp-cmd" style="justify-content:center;">导出指令库 (${state.quickCmds.length})</button>
            <button type="button" class="lmh-d-btn" id="exio-exp-story" style="justify-content:center;">导出番外库 (${state.extraStories.length})</button>
          </div>
        </div>
      </div>
    `;portal.appendChild(mask);mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.addEventListener('click',(e)=>{if(e.target===mask)mask.remove();});mask.querySelector('#exio-tpl-cmd').onclick=()=>downloadExtrasWordTemplate('cmd');mask.querySelector('#exio-tpl-story').onclick=()=>downloadExtrasWordTemplate('story');mask.querySelector('#exio-exp-cmd').onclick=()=>exportExtrasWordDocx('cmd');mask.querySelector('#exio-exp-story').onclick=()=>exportExtrasWordDocx('story');const fInp=mask.querySelector('#exio-file');mask.querySelector('#exio-imp').onclick=()=>fInp.click();fInp.onchange=async(e)=>{const f=e.target.files?.[0];if(f){mask.remove();await importExtrasWordOrTxtFile(f,state.extrasTab==='story'?'story':'cmd');}};}
function openExtrasGroupManagerModal(kind='cmd'){const portal=ensurePortal();portal.querySelector('.lmh-mask.ex-grp-m')?.remove();const label=kind==='story'?'番外库':'指令库';const mask=document.createElement('div');mask.className='lmh-mask ex-grp-m';portal.appendChild(mask);const draw=()=>{const list=getExtrasListByKind(kind);const groups=getExtrasAllGroups(kind);const countOf=(g)=>list.filter((x)=>{const xg=normalizeExtrasGroupName(x.group);return xg===g||(!xg&&g===EXTRAS_DEFAULT_GROUP);}).length;mask.innerHTML=`
        <div class="lmh-dialog" style="width:min(420px,94vw);">
          <div class="lmh-d-head">
            <span>管理分组 · ${escHtml(label)}</span>
            <button type="button" class="lmh-d-close" data-x>${ico('close')}</button>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            <input type="text" class="lmh-d-input" id="exg-new-inp" maxlength="24" placeholder="输入新分组名称..." style="flex:1;">
            <button type="button" class="lmh-d-btn primary" id="exg-new-add" style="height:34px;">新增分组</button>
          </div>
          <div style="max-height:48dvh;overflow-y:auto;display:flex;flex-direction:column;gap:5px;">
            ${groups.map((g)=>`
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;border-radius:11px;background:#fff;border:1px solid #D4E2F2;">
                <span style="font-size:12px;font-weight:750;color:#3E3431;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(g)} <span style="font-size:10.5px;color:#7C8DA3;font-weight:650;">(${countOf(g)} 条)</span></span>
                <span style="display:inline-flex;gap:5px;flex:0 0 auto;">
                  <button type="button" class="lmh-d-btn" style="padding:3px 9px;font-size:10.5px;" data-g-ren="${escHtml(g)}">改名</button>
                  <button type="button" class="lmh-d-btn danger-soft" style="padding:3px 9px;font-size:10.5px;" data-g-del="${escHtml(g)}">删除</button>
                </span>
              </div>
            `).join('')}
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:2px;">
            <span style="font-size:10.5px;color:#7C8898;">删除分组不会删除里面的正文内容</span>
            <button type="button" class="lmh-d-btn primary" data-x>完成</button>
          </div>
        </div>
      `;mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});const newInp=mask.querySelector('#exg-new-inp');const doAdd=async()=>{const ok=await createExtrasGroup(kind,newInp.value);if(ok&&mask.isConnected)draw();};mask.querySelector('#exg-new-add').onclick=()=>void doAdd();newInp.addEventListener('keydown',(e)=>{if(e.key==='Enter'){e.preventDefault();void doAdd();}});mask.querySelectorAll('[data-g-ren]').forEach((b)=>{b.onclick=async()=>{const oldG=b.dataset.gRen;const nextName=W.prompt(`将分组「${oldG}」重命名为（限 24 字）：`,oldG);if(nextName==null)return;const ok=await renameExtrasGroup(kind,oldG,nextName);if(ok&&mask.isConnected)draw();};});mask.querySelectorAll('[data-g-del]').forEach((b)=>{b.onclick=async()=>{const targetG=b.dataset.gDel;if(!W.confirm(`确认删除分组「${targetG}」吗？\n\n仅删除分组标签，组内正文内容会保留并自动移至「未分类」。`))return;await deleteExtrasGroup(kind,targetG);if(mask.isConnected)draw();};});};mask.addEventListener('click',(e)=>{if(e.target===mask)mask.remove();});draw();}
function openExtrasItemEditorModal(kind='cmd',existing=null,defaultGroup=''){const portal=ensurePortal();portal.querySelector('.lmh-mask.ex-ed')?.remove();const isStory=kind==='story';const isEdit=Boolean(existing);const kindLabel=isStory?'番外':'指令';const initGroupRaw=existing?normalizeExtrasGroupName(existing.group):normalizeExtrasGroupName(defaultGroup||'');const initGroup=initGroupRaw||'';const mask=document.createElement('div');mask.className='lmh-mask ex-ed';mask.innerHTML=`
      <div class="lmh-dialog" style="width:min(450px,94vw);">
        <div class="lmh-d-head">
          <span>${isEdit?`编辑${kindLabel}`:`新增${kindLabel}`}</span>
          <button type="button" class="lmh-d-close" data-x>${ico('close')}</button>
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <label class="lmh-d-lbl">所属分组<span class="lmh-d-sub">可下拉选已有分组，也可直接输入新建</span></label>
            <span id="exe-g-fb" style="font-size:10px;color:#4B8B6B;font-weight:750;"></span>
          </div>
          <div class="lmh-ex-combo" id="exe-combo">
            <input type="text" class="lmh-d-input" id="exe-group" maxlength="24" autocomplete="off" value="${escHtml(initGroup)}" placeholder="留空默认归入「未分类」，或直接输入新分组...">
            <button type="button" class="lmh-ex-combo-tgl" id="exe-combo-tgl" aria-label="展开已有分组">▾</button>
            <div class="lmh-ex-combo-menu" id="exe-combo-menu" hidden></div>
          </div>
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;">
            <label class="lmh-d-lbl">备注标题<span class="lmh-d-sub">选填 · 限 48 字</span></label>
            <span id="exe-rc" style="font-size:10.5px;color:#557CAB;font-weight:750;">${(existing?.remark||'').length} / 48</span>
          </div>
          <input type="text" class="lmh-d-input" id="exe-remark" maxlength="48" value="${escHtml(existing?.remark||'')}" placeholder="${isStory?'例如：雨夜坦白小剧场 / 现代校园番外':'例如：推动剧情 / 禁止抢话 / 细腻白描'}">
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;">
            <label class="lmh-d-lbl">${kindLabel}正文 *</label>
            <span id="exe-cc" style="font-size:10.5px;color:#557CAB;font-weight:750;">${(existing?.content||'').length} 字</span>
          </div>
          <div class="lmh-ta-wrap">
            <textarea class="lmh-d-textarea" id="exe-content" rows="7" placeholder="输入${kindLabel}正文内容...">${escHtml(existing?.content||'')}</textarea>
            <button type="button" class="lmh-ta-exp-btn" id="exe-content-exp" title="放大编辑正文">${ico('expandTa')}</button>
          </div>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:7px;">
          <button type="button" class="lmh-d-btn" data-x>取消</button>
          <button type="button" class="lmh-d-btn primary" id="exe-save">确认保存</button>
        </div>
      </div>
    `;portal.appendChild(mask);const gInp=mask.querySelector('#exe-group');const gTgl=mask.querySelector('#exe-combo-tgl');const gMenu=mask.querySelector('#exe-combo-menu');const gFb=mask.querySelector('#exe-g-fb');const rInp=mask.querySelector('#exe-remark');const cTa=mask.querySelector('#exe-content');const closeMenu=()=>{gMenu.hidden=true;gTgl.textContent='▾';};const renderGroupMenu=()=>{const allG=getExtrasAllGroups(kind);const typed=normalizeExtrasGroupName(gInp.value);const low=typed.toLowerCase();const matched=low?allG.filter((g)=>g.toLowerCase().includes(low)):allG;const exactHit=typed&&allG.some((g)=>g===typed);let html=matched.map((g)=>`
        <button type="button" class="lmh-ex-combo-opt" data-pick-g="${escHtml(g)}" data-is-new="0">
          <span>${escHtml(g)}</span>
          ${(g===typed||(!typed&&g===EXTRAS_DEFAULT_GROUP))?'<span style="font-size:10px;color:#5D97DA;">当前</span>':''}
        </button>
      `).join('');if(typed&&!exactHit){html+=`<button type="button" class="lmh-ex-combo-opt is-new" data-pick-g="${escHtml(typed)}" data-is-new="1">+ 使用新分组「${escHtml(typed)}」</button>`;}
if(!html)html='<div style="padding:8px;text-align:center;font-size:11px;color:#9C9694;">暂无分组</div>';gMenu.innerHTML=html;gMenu.querySelectorAll('[data-pick-g]').forEach((btn)=>{btn.onmousedown=(e)=>{e.preventDefault();};btn.onclick=(e)=>{e.preventDefault();e.stopPropagation();const picked=btn.dataset.pickG||EXTRAS_DEFAULT_GROUP;const isNewPick=btn.dataset.isNew==='1';gInp.value=picked;closeMenu();gInp.blur();if(gFb)gFb.textContent=isNewPick?`✓ 将新建分组「${picked}」`:`✓ 已选「${picked}」`;};});};const openMenu=()=>{renderGroupMenu();gMenu.hidden=false;gTgl.textContent='▴';};gInp.addEventListener('focus',openMenu);gInp.addEventListener('input',()=>{if(gFb)gFb.textContent='';openMenu();});gInp.addEventListener('keydown',(e)=>{if(e.key==='Escape'){e.stopPropagation();closeMenu();gInp.blur();}
else if(e.key==='Enter'){e.preventDefault();const typed=normalizeExtrasGroupName(gInp.value);if(typed&&gFb){const exists=getExtrasAllGroups(kind).includes(typed);gFb.textContent=exists?`✓ 已选「${typed}」`:`✓ 将新建分组「${typed}」`;}
closeMenu();rInp.focus();}});gTgl.onmousedown=(e)=>{e.preventDefault();};gTgl.onclick=(e)=>{e.preventDefault();e.stopPropagation();if(gMenu.hidden){openMenu();gInp.focus();}else{closeMenu();gInp.blur();}};mask.addEventListener('pointerdown',(e)=>{if(!e.target.closest('#exe-combo'))closeMenu();});rInp.oninput=()=>{mask.querySelector('#exe-rc').textContent=`${rInp.value.length} / 48`;};cTa.oninput=()=>{mask.querySelector('#exe-cc').textContent=`${cTa.value.length} 字`;};mask.querySelector('#exe-content-exp').onclick=()=>{openPortalExpandedTextareaModal({title:`放大编辑 · ${kindLabel}正文`,initialValue:cTa.value,placeholder:`输入${kindLabel}正文内容...`,onApply:(val)=>{cTa.value=String(val||'');mask.querySelector('#exe-cc').textContent=`${cTa.value.length} 字`;},});};bindModalCloseGuard(mask,()=>JSON.stringify({g:gInp.value,r:rInp.value,c:cTa.value}));mask.querySelector('#exe-save').onclick=async()=>{const content=String(cTa.value||'').replace(/\r\n/g,'\n').trim();if(!content){showPortalToast(`${kindLabel}正文不能为空`,'warn');return;}
const rawGroup=normalizeExtrasGroupName(gInp.value);const groupName=rawGroup===EXTRAS_DEFAULT_GROUP?'':rawGroup;const remark=String(rInp.value||'').trim().slice(0,48);if(groupName){const curG=getExtrasAllGroups(kind);if(!curG.includes(groupName)){state.extrasGroups={...state.extrasGroups,[kind]:[...curG,groupName],[`${kind}Init`]:true};}}
const list=getExtrasListByKind(kind);if(isEdit){Object.assign(existing,{group:groupName,remark,content,updatedAt:Date.now()});}else{list.unshift(normalizeExtrasItem({group:groupName,remark,content,updatedAt:Date.now()},kind));}
state.extrasExpandedGroups[kind].add(groupName||EXTRAS_DEFAULT_GROUP);memRuntime.qtExpandedGroups[kind].add(groupName||EXTRAS_DEFAULT_GROUP);await saveExtrasHubDataNow();mask.remove();refreshExtrasAcrossAllViews();if(!isStory&&isEdit&&(extrasRuntime.onceIds.has(existing.id)||extrasRuntime.longIds.has(existing.id))){void syncQuickCmdEntryToBoundWb('',{silent:false,customToast:'已更新世界书「{{book}}」中的生效指令'});}
showPortalToast(`已保存${kindLabel}（分组：${groupName||EXTRAS_DEFAULT_GROUP}）`,'ok');};}
const PLAZA_WORKER_URL='https://mufy-plaza.852015364.workers.dev';const LM_PLAZA_LAST_SEEN_KEY='lm_plaza_last_seen_v1';const LM_PLAZA_SAVED_MAP_KEY='lm_plaza_saved_map_v1';const LM_PLAZA_CREATOR_TOK_KEY='lm_plaza_creator_tok_v1';const LM_PLAZA_CACHE_KEY='lm_plaza_works_cache_v1';const plazaRuntime={subPage:'list',works:[],categories:[],meta:{count:0,latestUpdatedAt:0,checkedAt:0},lastSeenUpdatedAt:0,savedMap:{},creatorToken:'',creatorProfile:null,loading:false,error:'',filterTab:'all',filterCategory:'',filterTag:'',search:'',drawerOpen:false,drawerSearch:'',editorDraft:null,editorSelectedIds:new Set(),editorExpandedIds:new Set(),};function plazaApiRequest(path,method='GET',body=null,tokenOverride=null){const url=`${PLAZA_WORKER_URL}${path}`;const headers={Accept:'application/json'};if(body!=null)headers['Content-Type']='application/json';const tok=tokenOverride!==null?String(tokenOverride||'').trim():String(plazaRuntime.creatorToken||'').trim();if(tok)headers['X-Creator-Token']=tok;const payloadStr=body!=null?JSON.stringify(body):undefined;return new Promise((resolve,reject)=>{const gmXhr=(typeof GM!=='undefined'&&typeof GM.xmlHttpRequest==='function')?GM.xmlHttpRequest:(typeof GM_xmlhttpRequest==='function'?GM_xmlhttpRequest:null);if(gmXhr){try{gmXhr({method,url,timeout:15000,headers,data:payloadStr,onload:(res)=>{let data=null;try{data=JSON.parse(res.responseText||'{}');}catch(_){}
if(res.status>=200&&res.status<300&&data&&data.ok!==false)resolve(data);else reject(new Error(data?.error||`HTTP ${res.status}`));},onerror:()=>reject(new Error('无法连接指令广场服务')),ontimeout:()=>reject(new Error('连接指令广场超时，请重试')),});return;}catch(_){}}
rawFetch(url,{method,headers,body:payloadStr,credentials:'omit',cache:'no-store'}).then(async(res)=>{const data=await res.json().catch(()=>({}));if(res.ok&&data&&data.ok!==false)resolve(data);else reject(new Error(data?.error||`HTTP ${res.status}`));}).catch(()=>reject(new Error('无法连接指令广场服务')));});}
async function hydratePlazaLocalState(){try{const[lastSeenRaw,savedRaw,tokRaw,cacheRaw]=await Promise.all([storeGet(LM_PLAZA_LAST_SEEN_KEY,'0'),storeGet(LM_PLAZA_SAVED_MAP_KEY,{}),storeGet(LM_PLAZA_CREATOR_TOK_KEY,''),storeGet(LM_PLAZA_CACHE_KEY,null),]);plazaRuntime.lastSeenUpdatedAt=Number(parseJ(lastSeenRaw,0))||0;const sm=parseJ(savedRaw,{});plazaRuntime.savedMap=(sm&&typeof sm==='object'&&!Array.isArray(sm))?sm:{};plazaRuntime.creatorToken=String(tokRaw||'').replace(/^"|"$/g,'').trim();const cache=parseJ(cacheRaw,null);if(cache&&typeof cache==='object'){if(Array.isArray(cache.works))plazaRuntime.works=cache.works;if(Array.isArray(cache.categories))plazaRuntime.categories=cache.categories;if(cache.meta)plazaRuntime.meta={...plazaRuntime.meta,...cache.meta};}}catch(_){}}
function savePlazaSavedMapNow(){return storeSet(LM_PLAZA_SAVED_MAP_KEY,plazaRuntime.savedMap);}
function savePlazaCacheNow(){return storeSet(LM_PLAZA_CACHE_KEY,{works:plazaRuntime.works,categories:plazaRuntime.categories,meta:plazaRuntime.meta,});}
function hasPlazaUnreadNew(){const latest=Number(plazaRuntime.meta?.latestUpdatedAt||0);return latest>0&&latest>Number(plazaRuntime.lastSeenUpdatedAt||0);}
function getPlazaHomeSubLabel(){const cnt=Number(plazaRuntime.meta?.count||plazaRuntime.works.length||0);return cnt>0?`${cnt} 份作品`:'指令·世界书';}
function isPlazaWorkSaved(workId){const rec=plazaRuntime.savedMap?.[String(workId||'')];if(!rec)return false;return Boolean(rec.lmWbNo||rec.localBookId||rec.targetWbNo||rec.localEntryId||rec.quickCmdId);}
function isPlazaWorkHasUpdate(work){if(!work||!isPlazaWorkSaved(work.id))return false;const rec=plazaRuntime.savedMap[String(work.id)];const wTs=Number(work.updatedAt||0);if(!wTs)return false;const checks=[];if(rec.lmWbNo)checks.push(Number(rec.lmWbUpdatedAt||0));if(rec.localBookId)checks.push(Number(rec.localBookUpdatedAt||0));if(rec.targetWbNo)checks.push(Number(rec.webUpdatedAt||0));if(rec.localEntryId)checks.push(Number(rec.localEntryUpdatedAt||0));if(rec.quickCmdId)checks.push(Number(rec.quickCmdUpdatedAt||0));return checks.some((ts)=>wTs>ts);}
function canEditPlazaWork(work){const prof=plazaRuntime.creatorProfile;if(!prof||!work)return false;return Boolean(prof.isAdmin||String(work.author||'').trim()===String(prof.author||'').trim());}
function extractPlazaPureMarkdown(work){if(!work)return'';if(work.kind==='worldbook'){const entries=Array.isArray(work.entries)?work.entries:[];return entries.filter((e)=>e&&e.enabled!==false&&String(e.content||'').trim()).map((e)=>String(e.content||'').trim()).join('\n\n');}
return String(work.content||'').replace(/\r\n/g,'\n').trim();}
function getPlazaWorkStats(work){const text=extractPlazaPureMarkdown(work);const chars=text.length;const tokens=Number(work?.tokenCount)>0?Number(work.tokenCount):estimateTokens(text);return{chars,tokens};}
function formatPlazaTime(ts){const n=Number(ts||0);if(!n)return'';const d=new Date(n);const pad=(x)=>String(x).padStart(2,'0');return`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;}
function sanitizeFilename(raw,fallback='未命名'){const clean=String(raw||'').replace(/[\\/:*?"<>|]/g,'_').replace(/\s+/g,' ').trim();return(clean||fallback).slice(0,64);}
async function checkPlazaMetaLazy(force=false){const now=Date.now();if(!force&&plazaRuntime.meta.checkedAt&&(now-plazaRuntime.meta.checkedAt)<180000)return plazaRuntime.meta;try{const res=await plazaApiRequest('/api/meta','GET',null,'');plazaRuntime.meta={count:Number(res.count||0),latestUpdatedAt:Number(res.latestUpdatedAt||res.updatedAt||0),checkedAt:Date.now(),};void savePlazaCacheNow();if(uiReady&&state.view==='home')renderHomeView();}catch(_){}
return plazaRuntime.meta;}
async function verifyPlazaCreatorSilent(){if(!plazaRuntime.creatorToken){plazaRuntime.creatorProfile=null;return null;}
try{const res=await plazaApiRequest('/api/auth/verify','POST',{},plazaRuntime.creatorToken);plazaRuntime.creatorProfile={author:String(res.author||''),isAdmin:Boolean(res.isAdmin)};if(uiReady&&state.view==='plaza')renderAll();return plazaRuntime.creatorProfile;}catch(_){plazaRuntime.creatorProfile=null;return null;}}
async function fetchPlazaWorks(silent=false){plazaRuntime.loading=true;plazaRuntime.error='';if(uiReady&&state.view==='plaza'&&plazaRuntime.subPage==='list'){if(typeof updatePlazaCardsOnly==='function')updatePlazaCardsOnly();}
try{const res=await plazaApiRequest('/api/works','GET',null,'');plazaRuntime.works=Array.isArray(res.works)?res.works:[];plazaRuntime.categories=Array.isArray(res.categories)?res.categories:[];const latest=Number(res.latestUpdatedAt||plazaRuntime.works[0]?.updatedAt||0);plazaRuntime.meta={count:Number(res.count??plazaRuntime.works.length),latestUpdatedAt:latest,checkedAt:Date.now()};if(latest>plazaRuntime.lastSeenUpdatedAt){plazaRuntime.lastSeenUpdatedAt=latest;void storeSet(LM_PLAZA_LAST_SEEN_KEY,String(latest));}
await savePlazaCacheNow();if(!silent)showToast(`已刷新指令广场（共 ${plazaRuntime.works.length} 份作品）`,'ok');}catch(err){plazaRuntime.error=String(err?.message||'无法连接指令广场服务');if(!silent)showToast(plazaRuntime.error,'err');}finally{plazaRuntime.loading=false;if(uiReady&&state.view==='plaza'&&plazaRuntime.subPage==='list')renderPlazaView();else if(uiReady&&state.view==='home')renderHomeView();}}
function enterPlazaViewAutoRun(){plazaRuntime.subPage='list';const latest=Number(plazaRuntime.meta?.latestUpdatedAt||plazaRuntime.works[0]?.updatedAt||0);if(latest>plazaRuntime.lastSeenUpdatedAt){plazaRuntime.lastSeenUpdatedAt=latest;void storeSet(LM_PLAZA_LAST_SEEN_KEY,String(latest));}
renderAll();void Promise.all([verifyPlazaCreatorSilent(),fetchPlazaWorks(true)]);}
function buildLumaoSavePayloadFromWork(work,options={}){const list=Array.isArray(options.entries)?options.entries:(Array.isArray(work?.entries)?work.entries:[]);const enabledList=list.filter((e)=>e&&e.enabled!==false);const constTok=enabledList.filter((e)=>Number(e.type)===0).reduce((s,e)=>s+estimateTokens(e.content),0);let tokenBudget=Math.max(100,Number(options.tokenBudget??work?.tokenBudget)||10000);let activeEntries=Math.max(1,Number(options.activeEntries??work?.activeEntries)||20);if(options.autoGuard!==false){if(constTok>tokenBudget)tokenBudget=Math.ceil((constTok+1500)/500)*500;if(enabledList.length>activeEntries)activeEntries=enabledList.length+5;}
const tagsArr=Array.isArray(work?.tags)&&work.tags.length?work.tags.map(String):['对话指令'];const payload={name:String(options.name||work?.title||'未命名世界书').trim().slice(0,20),description:String(options.description??work?.description??'自用').trim().slice(0,100)||'自用',image:String(options.image||''),tags:JSON.stringify(tagsArr),visibility:0,scanDepth:Math.max(1,Math.min(10,Number(options.scanDepth??work?.scanDepth)||2)),recursionMaxSteps:Math.max(0,Math.min(5,Number.isFinite(Number(options.recursionMaxSteps??work?.recursionMaxSteps))?Number(options.recursionMaxSteps??work?.recursionMaxSteps):1)),tokenBudget,activeEntries,caseSensitive:0,matchWholeWords:0,publishToPlaza:false,entries:list.map((e,idx)=>({uid:idx+1,name:String(e.name||`条目 ${idx+1}`).trim().slice(0,80),content:String(e.content||''),type:Number(e.type)===1?1:0,primaryKeys:Array.isArray(e.primaryKeys)?e.primaryKeys:[],secondaryKeys:Array.isArray(e.secondaryKeys)?e.secondaryKeys:[],selectiveLogic:Number(e.selectiveLogic||0)||0,position:[0,1,2,3].includes(Number(e.position))?Number(e.position):2,depth:Number.isFinite(Number(e.depth))?Number(e.depth):4,role:[0,1,2].includes(Number(e.role))?Number(e.role):0,priority:Number.isFinite(Number(e.priority))?Number(e.priority):10,probability:Number.isFinite(Number(e.probability))?Number(e.probability):100,preventRecursion:e.preventRecursion!==false,excludeRecursion:e.excludeRecursion!==false,enabled:e.enabled!==false,sortOrder:idx,tokenCount:estimateTokens(e.content),extraFields:(e.extraFields&&typeof e.extraFields==='object')?e.extraFields:{},})),};if(options.wbNo)payload.wbNo=String(options.wbNo);return payload;}
function convertPlazaWorkToSillyTavernJson(work){const mapPosLmToSt=(p)=>{const n=Number(p);if(n===0)return 0;if(n===1)return 1;if(n===2)return 4;if(n===3)return 2;return 4;};const entriesObj={};(work?.entries||[]).forEach((e,idx)=>{const bk=e.extraFields?._stBackup||{};entriesObj[String(idx)]={uid:idx,key:Array.isArray(e.primaryKeys)?e.primaryKeys:[],keysecondary:Array.isArray(e.secondaryKeys)?e.secondaryKeys:[],comment:String(e.name||`条目 ${idx+1}`),content:String(e.content||''),constant:Number(e.type)===0,selective:bk.selective!==false,selectiveLogic:Number(e.selectiveLogic||0)||0,order:Number.isFinite(Number(e.priority))?Number(e.priority):10,position:mapPosLmToSt(e.position),depth:Number.isFinite(Number(e.depth))?Number(e.depth):4,role:[0,1,2].includes(Number(e.role))?Number(e.role):0,disable:e.enabled===false,excludeRecursion:e.excludeRecursion!==false,preventRecursion:e.preventRecursion!==false,probability:Number.isFinite(Number(e.probability))?Number(e.probability):100,useProbability:Number(e.probability)<100,displayIndex:idx,sticky:bk.sticky||0,cooldown:bk.cooldown||0,delay:bk.delay||0,group:bk.group||'',groupWeight:bk.groupWeight||100,};});return{entries:entriesObj};}
function downloadPlazaWorkAsDocx(work){const md=extractPlazaPureMarkdown(work);const paras=[{text:String(work?.title||'广场作品'),bold:true,sz:28,color:'2F5D94',after:100},{text:`作者：${work?.author||'创作者'}${work?.category?` · 分类：${work.category}`:''}`,sz:18,color:'6A7C91',after:140},];if(work?.description){paras.push({text:String(work.description),sz:19,color:'556677',after:140});}
for(const rawLine of md.split('\n')){const trimmed=rawLine.trim();if(/^#{1,6}\s+/.test(trimmed)){paras.push({text:trimmed.replace(/^#{1,6}\s+/,''),bold:true,sz:24,color:'2B548A',before:120,after:60});}else if(/^<[A-Za-z0-9_\u4e00-\u9fff/-]+>/.test(trimmed)){paras.push({text:rawLine,bold:true,sz:22,color:'3D608C',before:80,after:40});}else{paras.push({text:rawLine,sz:20,after:40});}}
const blob=buildSimpleWordDocxBlob(paras);downloadBlobFile(`${sanitizeFilename(work?.title,'指令作品')}.docx`,blob);showPortalToast(`已下载 Word 文档「${work?.title}」`,'ok');}
function downloadPlazaWorkAsStJson(work){const obj=convertPlazaWorkToSillyTavernJson(work);downloadBlobFile(`${sanitizeFilename(work?.title,'世界书')}_酒馆世界书.json`,new Blob([JSON.stringify(obj,null,2)],{type:'application/json;charset=utf-8'}));showPortalToast(`已导出酒馆 JSON「${work?.title}」`,'ok');}
function downloadPlazaWorkAsLumaoJson(work){const obj=buildLumaoSavePayloadFromWork(work,{autoGuard:true});downloadBlobFile(`${sanitizeFilename(work?.title,'世界书')}_Lumao世界书.json`,new Blob([JSON.stringify(obj,null,2)],{type:'application/json;charset=utf-8'}));showPortalToast(`已导出 Lumao JSON「${work?.title}」`,'ok');}
function inspectPlazaWorldbookHealth(work){const entries=(work?.entries||[]).map((e,i)=>normalizeWbEntry(e,i));const enabled=entries.filter((e)=>e.enabled);const constTok=enabled.filter((e)=>Number(e.type)===0).reduce((s,e)=>s+estimateTokens(e.content),0);const budget=Number(work?.tokenBudget)||10000;const actLim=Number(work?.activeEntries)||20;const hints=[];if(enabled.length>actLim)hints.push(`已启用 ${enabled.length} 条超过激活上限 (${actLim})，优化将自动扩容至 ${enabled.length+5}`);if(constTok>budget)hints.push(`常驻约 ${constTok} tok 超出预算 (${budget})，优化将自动扩容`);const longNoRec=enabled.filter((e)=>estimateTokens(e.content)>=200&&(!e.preventRecursion||!e.excludeRecursion));if(longNoRec.length)hints.push(`${longNoRec.length} 条长条目未双勾防递归，优化将自动补勾`);let seenKw=false,kwBeforeConst=false;for(const e of enabled){if(Number(e.type)===1)seenKw=true;else if(seenKw){kwBeforeConst=true;break;}}
if(kwBeforeConst)hints.push('存在关键词条目排在常驻条目之前，优化将置顶常驻条目防截断');const stWarnCnt=entries.filter((e)=>{const bk=e.extraFields?._stBackup;const hasRegex=(e.primaryKeys||[]).some((k)=>/^\/.+\/[gimsuy]*$/.test(String(k)));return hasRegex||(bk&&(Number(bk.sticky)>0||Number(bk.cooldown)>0||Number(bk.delay)>0||bk.group));}).length;if(stWarnCnt)hints.push(`${stWarnCnt} 条含酒馆专属参数（正则/Sticky/互斥组），Lumao 中不生效，原数据已留存在 extraFields`);return{hints,constTok,enabledCount:enabled.length,entries};}
function openPlazaImportWorldbookModal(work,defaultTab='web'){if(!work)return;const portal=ensurePortal();portal.querySelector('.lmh-mask.pz-imp-wb')?.remove();const rec=plazaRuntime.savedMap[String(work.id)]||{};const health=inspectPlazaWorldbookHealth(work);let curDest=defaultTab==='local'?'local':'web';let webMode='new';let localMode=rec.localBookId&&state.wbMasterBooks.some((b)=>b.localId===rec.localBookId)?'overwrite':'new';let autoOptimize=true;let webName=String(work.title||'未命名世界书').trim().slice(0,20);let webDesc=String(work.description||'自用').trim().slice(0,100)||'自用';const mask=document.createElement('div');mask.className='lmh-mask pz-imp-wb';portal.appendChild(mask);const draw=()=>{const canOverwriteWeb=Boolean(rec.lmWbNo);const canOverwriteLocal=Boolean(rec.localBookId&&state.wbMasterBooks.some((b)=>b.localId===rec.localBookId));mask.innerHTML=`
        <div class="lmh-dialog" style="width:min(450px,94vw);">
          <div class="lmh-d-head">
            <span>一键入库 · 世界书 JSON</span>
            <button type="button" class="lmh-d-close" data-x>${ico('close')}</button>
          </div>
          <div class="lmh-pz-dest-tabs" style="grid-template-columns:1fr 1fr;">
            <button type="button" class="lmh-pz-dest-tab ${curDest==='web'?'active':''}" data-dt="web">① 我的世界书（网页官网）</button>
            <button type="button" class="lmh-pz-dest-tab ${curDest==='local'?'active':''}" data-dt="local">② 世界书母本（脚本本地）</button>
          </div>

          ${curDest==='web'?`
            <div>
              <div style="display:flex;justify-content:space-between;">
                <label class="lmh-d-lbl">官网世界书名称 *<span class="lmh-d-sub">官网硬限 ≤ 20 字</span></label>
                <span id="pzw-nc" style="font-size:10px;color:#557CAB;font-weight:750;">${webName.length} / 20</span>
              </div>
              <input type="text" class="lmh-d-input" id="pzw-name" maxlength="20" value="${escHtml(webName)}">
            </div>
            <div>
              <div style="display:flex;justify-content:space-between;">
                <label class="lmh-d-lbl">简介<span class="lmh-d-sub">官网硬限 ≤ 100 字</span></label>
                <span id="pzw-dc" style="font-size:10px;color:#557CAB;font-weight:750;">${webDesc.length} / 100</span>
              </div>
              <input type="text" class="lmh-d-input" id="pzw-desc" maxlength="100" value="${escHtml(webDesc)}">
            </div>
            ${canOverwriteWeb?`
              <div style="display:flex;gap:12px;font-size:11px;padding:7px 10px;border-radius:10px;background:#fff;border:1px solid #D4E2F2;">
                <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input type="radio" name="pzw-m" value="new" ${webMode==='new'?'checked':''}>另存为新世界书（推荐）</label>
                <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input type="radio" name="pzw-m" value="overwrite" ${webMode==='overwrite'?'checked':''}>覆盖更新原世界书</label>
              </div>
            `:''}
            ${health.hints.length?`
              <div class="lmh-pz-warn-box">
                <div style="font-weight:800;margin-bottom:2px;">入库前体检提示（共 ${health.entries.length} 条 · 常驻约 ${health.constTok} tok）：</div>
                ${health.hints.map((h)=>`<div>· ${escHtml(h)}</div>`).join('')}
              </div>
            `:`<div style="font-size:11px;color:#3B7E5C;background:#ECF9F2;border:1px solid #BFE7D1;border-radius:10px;padding:6px 10px;">✓ 体检通过（共 ${health.entries.length} 条 · 常驻约 ${health.constTok} tok）</div>`}
            <label style="display:inline-flex;align-items:center;gap:6px;font-size:11px;color:#3E3431;cursor:pointer;">
              <input type="checkbox" id="pzw-opt" ${autoOptimize?'checked':''} style="margin:0;accent-color:#6E94C4;">
              <span>一键自动优化护航（自动扩容预算/条数 + 长条目双防递归 + 常驻置顶）</span>
            </label>
          `:`
            <div style="font-size:11.5px;color:#4A5D73;background:#F4F8FD;border:1px solid #CFE0F3;border-radius:11px;padding:9px 11px;line-height:1.55;">
              无损存入脚本本地「世界书母本库」（完整保留原长标题、全部 ${health.entries.length} 条条目及酒馆扩展参数 _stBackup），跨账号永久留存，随时可在脚本内二次编辑或导回酒馆。
            </div>
            ${canOverwriteLocal?`
              <div style="display:flex;gap:12px;font-size:11px;padding:7px 10px;border-radius:10px;background:#fff;border:1px solid #D4E2F2;">
                <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input type="radio" name="pzl-m" value="overwrite" ${localMode==='overwrite'?'checked':''}>覆盖更新原母本</label>
                <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input type="radio" name="pzl-m" value="new" ${localMode==='new'?'checked':''}>另存为新母本</label>
              </div>
            `:''}
          `}

          <div style="display:flex;justify-content:flex-end;gap:7px;margin-top:2px;">
            <button type="button" class="lmh-d-btn" data-x>取消</button>
            <button type="button" class="lmh-d-btn primary" id="pzw-go">${curDest==='web'?'确认入库到官网':'确认存入本地母本'}</button>
          </div>
        </div>
      `;mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.querySelectorAll('[data-dt]').forEach((b)=>{b.onclick=()=>{if(curDest==='web'){webName=mask.querySelector('#pzw-name')?.value??webName;webDesc=mask.querySelector('#pzw-desc')?.value??webDesc;}
curDest=b.dataset.dt;draw();};});mask.querySelector('#pzw-name')?.addEventListener('input',(e)=>{webName=e.target.value;const c=mask.querySelector('#pzw-nc');if(c)c.textContent=`${webName.length} / 20`;});mask.querySelector('#pzw-desc')?.addEventListener('input',(e)=>{webDesc=e.target.value;const c=mask.querySelector('#pzw-dc');if(c)c.textContent=`${webDesc.length} / 100`;});mask.querySelector('#pzw-opt')?.addEventListener('change',(e)=>{autoOptimize=e.target.checked;});mask.querySelectorAll('input[name="pzw-m"]').forEach((r)=>{r.onchange=()=>{webMode=r.value;};});mask.querySelectorAll('input[name="pzl-m"]').forEach((r)=>{r.onchange=()=>{localMode=r.value;};});mask.querySelector('#pzw-go').onclick=async(ev)=>{const btn=ev.currentTarget;if(curDest==='web'){scanStoredAuth();if(!authToken){showPortalToast('未检测到 Lumao 登录态，请先登录网页后再入库到官网','err');return;}
const nm=String(webName||'').trim().slice(0,20);if(!nm){showPortalToast('世界书名称不能为空','warn');return;}
btn.disabled=true;btn.textContent='入库中...';try{const entriesCopy=health.entries.map((e)=>({...e,primaryKeys:[...e.primaryKeys],secondaryKeys:[...e.secondaryKeys],extraFields:{...(e.extraFields||{})}}));if(autoOptimize){entriesCopy.forEach((e)=>{if(estimateTokens(e.content)>=200){e.preventRecursion=true;e.excludeRecursion=true;}});entriesCopy.sort((a,b)=>(Number(a.type)===0?0:1)-(Number(b.type)===0?0:1));}
const payload=buildLumaoSavePayloadFromWork(work,{name:nm,description:String(webDesc||'自用').trim().slice(0,100)||'自用',entries:entriesCopy,autoGuard:autoOptimize,wbNo:(canOverwriteWeb&&webMode==='overwrite')?rec.lmWbNo:'',});const res=await apiSaveWorldbook(payload);const savedNo=String(res?.wbNo||payload.wbNo||'').trim();plazaRuntime.savedMap[String(work.id)]={...rec,lmWbNo:savedNo||rec.lmWbNo||'',lmWbName:nm,lmWbUpdatedAt:Number(work.updatedAt||Date.now()),};await savePlazaSavedMapNow();void syncAllWorldbooks(true);mask.remove();if(state.view==='plaza')updatePlazaCardsOnly();showPortalToast(`已入库到官网我的世界书「${nm}」（共 ${payload.entries.length} 条）`,'ok',3500);}catch(err){btn.disabled=false;btn.textContent='确认入库到官网';showPortalToast(`入库官网失败：${err?.message||err}`,'err');}}else{const normEntries=health.entries.map((e,idx)=>normalizeWbEntry(e,idx));let localBookId='';if(canOverwriteLocal&&localMode==='overwrite'){const hit=state.wbMasterBooks.find((b)=>b.localId===rec.localBookId);if(hit){Object.assign(hit,{name:String(work.title||hit.name).trim(),description:String(work.description||'自用').trim(),tags:normalizeWbTagsStr(work.tags),scanDepth:Math.max(1,Math.min(10,Number(work.scanDepth)||2)),recursionMaxSteps:Math.max(1,Number(work.recursionMaxSteps)||1),tokenBudget:Math.max(100,Number(work.tokenBudget)||10000),activeEntries:Math.max(1,Number(work.activeEntries)||20),entries:normEntries,updatedAt:Date.now(),});localBookId=hit.localId;}}
if(!localBookId){const newBook=normalizeWbBook({...work,wbNo:'',localId:makeUid('wbm'),name:String(work.title||'未命名世界书').trim(),entries:normEntries,});newBook.name=String(work.title||'未命名世界书').trim();state.wbMasterBooks.unshift(newBook);localBookId=newBook.localId;}
plazaRuntime.savedMap[String(work.id)]={...rec,localBookId,localBookUpdatedAt:Number(work.updatedAt||Date.now()),};await Promise.all([saveAllStateNow(),savePlazaSavedMapNow()]);mask.remove();if(state.view==='plaza')updatePlazaCardsOnly();showPortalToast(`已存入脚本世界书母本「${work.title}」`,'ok');}};};mask.addEventListener('click',(e)=>{if(e.target===mask)mask.remove();});draw();}
function openPlazaSaveDocModal(work,defaultTab='web'){if(!work)return;const portal=ensurePortal();portal.querySelector('.lmh-mask.pz-imp-doc')?.remove();const rec=plazaRuntime.savedMap[String(work.id)]||{};let curDest=['web','entry','cmd'].includes(defaultTab)?defaultTab:'web';let entryName=String(work.title||'广场指令').trim().slice(0,80);let entryType=0;let primaryKeysStr='';let entryPos=2;let entryDepth=1;let entryRole=0;let entryPriority=30;let preventRec=true;let excludeRec=true;let insertPlacement='top';let activePreset='core';let webBooks=state.wbList.slice();let webLoading=false;let webSearch='';let selectedWbNo=rec.targetWbNo||state.wbCurrentStoryWbNo||webBooks[0]?.wbNo||'__new__';let newBookName=String(work.title||'新世界书').trim().slice(0,20);let cmdGroup='广场收录';let cmdRemark=String(work.title||'').trim().slice(0,48);const mask=document.createElement('div');mask.className='lmh-mask pz-imp-doc';portal.appendChild(mask);const applyPreset=(key)=>{activePreset=key;if(key==='core'){entryType=0;entryPos=2;entryDepth=1;entryRole=0;entryPriority=30;preventRec=true;excludeRec=true;insertPlacement='top';}
else if(key==='world'){entryType=0;entryPos=0;entryDepth=4;entryRole=0;entryPriority=10;preventRec=true;excludeRec=true;insertPlacement='top';}
else if(key==='kw'){entryType=1;entryPos=2;entryDepth=1;entryRole=0;entryPriority=50;preventRec=true;excludeRec=true;insertPlacement='bottom';}};const draw=()=>{const filteredBooks=webSearch.trim()?webBooks.filter((b)=>String(b.name||'').toLowerCase().includes(webSearch.trim().toLowerCase())):webBooks;const cmdGroups=[...new Set(['广场收录',...getExtrasAllGroups('cmd')])];const entryFormHtml=`
        <div>
          <label class="lmh-d-lbl">条目名称 *</label>
          <input type="text" class="lmh-d-input" id="pzd-ename" maxlength="80" value="${escHtml(entryName)}">
        </div>
        <div class="lmh-pz-preset-row">
          <button type="button" class="lmh-pz-preset-chip ${activePreset==='core'?'active':''}" data-pre="core">核心常驻指令（推荐）</button>
          <button type="button" class="lmh-pz-preset-chip ${activePreset==='world'?'active':''}" data-pre="world">全局背景/规则</button>
          <button type="button" class="lmh-pz-preset-chip ${activePreset==='kw'?'active':''}" data-pre="kw">关键词触发彩蛋</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;">
          <div>
            <label class="lmh-d-lbl">触发方式</label>
            <select class="lmh-d-select" id="pzd-type">
              <option value="0" ${entryType===0?'selected':''}>常驻（每轮必生效）</option>
              <option value="1" ${entryType===1?'selected':''}>关键词触发</option>
            </select>
          </div>
          <div>
            <label class="lmh-d-lbl">插入位置</label>
            <select class="lmh-d-select" id="pzd-pos">
              <option value="2" ${entryPos===2?'selected':''}>插入深度 (@D)</option>
              <option value="0" ${entryPos===0?'selected':''}>角色定义之前</option>
              <option value="1" ${entryPos===1?'selected':''}>角色定义之后</option>
              <option value="3" ${entryPos===3?'selected':''}>作者注释</option>
            </select>
          </div>
        </div>
        ${entryType===1?`
          <div>
            <label class="lmh-d-lbl">主关键词<span class="lmh-d-sub">中英文逗号隔开</span></label>
            <input type="text" class="lmh-d-input" id="pzd-keys" value="${escHtml(primaryKeysStr)}" placeholder="例如：状态栏, 日记, 回忆">
          </div>
        `:''}
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px;">
          <div>
            <label class="lmh-d-lbl">深度</label>
            <input type="number" class="lmh-d-input" id="pzd-depth" min="0" max="20" value="${entryDepth}">
          </div>
          <div>
            <label class="lmh-d-lbl">顺序 (priority)</label>
            <input type="number" class="lmh-d-input" id="pzd-prio" min="0" max="999" value="${entryPriority}">
          </div>
          <div>
            <label class="lmh-d-lbl">身份</label>
            <select class="lmh-d-select" id="pzd-role">
              <option value="0" ${entryRole===0?'selected':''}>System</option>
              <option value="1" ${entryRole===1?'selected':''}>User</option>
              <option value="2" ${entryRole===2?'selected':''}>Assistant</option>
            </select>
          </div>
        </div>
        <div style="display:flex;gap:12px;flex-wrap:wrap;font-size:11px;color:#4A5F78;">
          <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input type="checkbox" id="pzd-pr" ${preventRec?'checked':''} style="margin:0;accent-color:#6E94C4;">防止进一步递归</label>
          <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input type="checkbox" id="pzd-er" ${excludeRec?'checked':''} style="margin:0;accent-color:#6E94C4;">不可被递归触发</label>
        </div>
      `;mask.innerHTML=`
        <div class="lmh-dialog" style="width:min(470px,94vw);">
          <div class="lmh-d-head">
            <span>存入长指令 · ${escHtml(work.title)}</span>
            <button type="button" class="lmh-d-close" data-x>${ico('close')}</button>
          </div>
          <div class="lmh-pz-dest-tabs" style="grid-template-columns:repeat(3,minmax(0,1fr));">
            <button type="button" class="lmh-pz-dest-tab ${curDest==='web'?'active':''}" data-dt="web">① 插入官网世界书</button>
            <button type="button" class="lmh-pz-dest-tab ${curDest==='entry'?'active':''}" data-dt="entry">② 存世界书条目</button>
            <button type="button" class="lmh-pz-dest-tab ${curDest==='cmd'?'active':''}" data-dt="cmd">③ 存指令库</button>
          </div>

          ${curDest==='web'?`
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;">
                <label class="lmh-d-lbl" style="margin:0;">选择目标官网世界书</label>
                <input type="search" id="pzd-wb-q" placeholder="筛选书名..." value="${escHtml(webSearch)}" style="width:128px;height:22px;padding:0 8px;border-radius:999px;border:1px solid #C5D8EE;font-size:10.5px;outline:none;">
              </div>
              <select class="lmh-d-select" id="pzd-wb-sel">
                ${webLoading?'<option value="">正在拉取我的世界书...</option>':''}
                ${filteredBooks.map((b)=>`<option value="${escHtml(b.wbNo)}" ${String(b.wbNo)===String(selectedWbNo)?'selected':''}>${String(b.wbNo)===String(state.wbCurrentStoryWbNo)?'★ [当前绑定] ':''}${escHtml(b.name)}（${b.entryCount??'?'}条）</option>`).join('')}
                <option value="__new__" ${selectedWbNo==='__new__'?'selected':''}>+ 直接以此指令新建一本世界书</option>
              </select>
            </div>
            ${selectedWbNo==='__new__'?`
              <div>
                <label class="lmh-d-lbl">新世界书名称 *<span class="lmh-d-sub">≤ 20 字</span></label>
                <input type="text" class="lmh-d-input" id="pzd-new-bname" maxlength="20" value="${escHtml(newBookName)}">
              </div>
            `:`
              <div style="display:flex;gap:12px;font-size:11px;padding:6px 10px;border-radius:10px;background:#fff;border:1px solid #D4E2F2;flex-wrap:wrap;">
                <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input type="radio" name="pzd-place" value="top" ${insertPlacement==='top'?'checked':''}>插入常驻区顶部（防截断，推荐）</label>
                <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input type="radio" name="pzd-place" value="bottom" ${insertPlacement==='bottom'?'checked':''}>追加到列表末尾</label>
              </div>
            `}
            ${entryFormHtml}
          `:(curDest==='entry'?`
            <div style="font-size:11px;color:#4A5D73;background:#F4F8FD;border:1px solid #CFE0F3;border-radius:10px;padding:7px 10px;">
              存为脚本本地「世界书条目」母本，方便随时拼装进任意世界书；云端改版后支持一键原地更新正文（保留自定义参数）。
            </div>
            ${entryFormHtml}
          `:`
            <div style="font-size:11px;color:#4A5D73;background:#F4F8FD;border:1px solid #CFE0F3;border-radius:10px;padding:7px 10px;">
              存入「指令库」（小月亮快捷工具），可在聊天页勾选单次/长期临时注入世界书，或点复制一键填入输入框。
            </div>
            <div>
              <label class="lmh-d-lbl">归属分组<span class="lmh-d-sub">可手打新建或选已有分组</span></label>
              <div class="lmh-ex-combo" id="pzd-cmd-combo">
                <input type="text" class="lmh-d-input" id="pzd-cmd-grp" maxlength="24" autocomplete="off" value="${escHtml(cmdGroup)}" placeholder="默认「广场收录」">
                <button type="button" class="lmh-ex-combo-tgl" id="pzd-cmd-tgl">▾</button>
                <div class="lmh-ex-combo-menu" id="pzd-cmd-menu" hidden>
                  ${cmdGroups.map((g)=>`<button type="button" class="lmh-ex-combo-opt" data-cg="${escHtml(g)}"><span>${escHtml(g)}</span></button>`).join('')}
                </div>
              </div>
            </div>
            <div>
              <label class="lmh-d-lbl">指令备注标题<span class="lmh-d-sub">限 48 字</span></label>
              <input type="text" class="lmh-d-input" id="pzd-cmd-rem" maxlength="48" value="${escHtml(cmdRemark)}">
            </div>
          `)}

          <div style="display:flex;justify-content:flex-end;gap:7px;margin-top:2px;">
            <button type="button" class="lmh-d-btn" data-x>取消</button>
            <button type="button" class="lmh-d-btn primary" id="pzd-go">${curDest==='web'?'确认插入官网世界书':(curDest==='entry'?'确认存入世界书条目':'确认存入指令库')}</button>
          </div>
        </div>
      `;const syncFieldsFromDom=()=>{const en=mask.querySelector('#pzd-ename');if(en)entryName=en.value;const et=mask.querySelector('#pzd-type');if(et)entryType=Number(et.value)===1?1:0;const ek=mask.querySelector('#pzd-keys');if(ek)primaryKeysStr=ek.value;const ep=mask.querySelector('#pzd-pos');if(ep)entryPos=Number(ep.value);const ed=mask.querySelector('#pzd-depth');if(ed)entryDepth=Number(ed.value)||0;const epr=mask.querySelector('#pzd-prio');if(epr)entryPriority=Number(epr.value)||0;const er=mask.querySelector('#pzd-role');if(er)entryRole=Number(er.value)||0;const prC=mask.querySelector('#pzd-pr');if(prC)preventRec=prC.checked;const erC=mask.querySelector('#pzd-er');if(erC)excludeRec=erC.checked;const nb=mask.querySelector('#pzd-new-bname');if(nb)newBookName=nb.value;const cg=mask.querySelector('#pzd-cmd-grp');if(cg)cmdGroup=cg.value;const cr=mask.querySelector('#pzd-cmd-rem');if(cr)cmdRemark=cr.value;};mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.querySelectorAll('[data-dt]').forEach((b)=>{b.onclick=()=>{syncFieldsFromDom();curDest=b.dataset.dt;draw();};});mask.querySelectorAll('[data-pre]').forEach((b)=>{b.onclick=()=>{syncFieldsFromDom();applyPreset(b.dataset.pre);draw();};});mask.querySelector('#pzd-type')?.addEventListener('change',(e)=>{syncFieldsFromDom();entryType=Number(e.target.value)===1?1:0;draw();});mask.querySelector('#pzd-wb-sel')?.addEventListener('change',(e)=>{syncFieldsFromDom();selectedWbNo=e.target.value;draw();});mask.querySelector('#pzd-wb-q')?.addEventListener('input',(e)=>{syncFieldsFromDom();webSearch=e.target.value;draw();const qEl=mask.querySelector('#pzd-wb-q');if(qEl){qEl.focus();qEl.setSelectionRange(webSearch.length,webSearch.length);}});mask.querySelectorAll('input[name="pzd-place"]').forEach((r)=>{r.onchange=()=>{insertPlacement=r.value;};});const cgInp=mask.querySelector('#pzd-cmd-grp'),cgTgl=mask.querySelector('#pzd-cmd-tgl'),cgMenu=mask.querySelector('#pzd-cmd-menu');if(cgInp&&cgTgl&&cgMenu){cgTgl.onmousedown=(e)=>e.preventDefault();cgTgl.onclick=(e)=>{e.preventDefault();e.stopPropagation();cgMenu.hidden=!cgMenu.hidden;};cgInp.onfocus=()=>{cgMenu.hidden=false;};cgMenu.querySelectorAll('[data-cg]').forEach((b)=>{b.onmousedown=(e)=>e.preventDefault();b.onclick=()=>{cgInp.value=b.dataset.cg;cmdGroup=b.dataset.cg;cgMenu.hidden=true;};});mask.addEventListener('pointerdown',(e)=>{if(!e.target.closest('#pzd-cmd-combo'))cgMenu.hidden=true;});}
mask.querySelector('#pzd-go').onclick=async(ev)=>{syncFieldsFromDom();const btn=ev.currentTarget;const pureContent=extractPlazaPureMarkdown(work);if(!pureContent){showPortalToast('作品正文为空，无法存入','warn');return;}
const buildEntryObj=()=>normalizeWbEntry({name:String(entryName||work.title||'广场指令').trim().slice(0,80),content:pureContent,type:entryType,primaryKeys:entryType===1?primaryKeysStr.split(/[，,]/).map((s)=>s.trim()).filter(Boolean):[],secondaryKeys:[],selectiveLogic:0,position:entryPos,depth:entryDepth,role:entryRole,priority:entryPriority,probability:100,preventRecursion:preventRec,excludeRecursion:excludeRec,enabled:true,extraFields:{sourcePlazaWorkId:String(work.id)},},0);if(curDest==='web'){scanStoredAuth();if(!authToken){showPortalToast('未检测到 Lumao 登录态，请先登录网页','err');return;}
btn.disabled=true;btn.textContent='同步中...';try{const newEntry=buildEntryObj();if(selectedWbNo==='__new__'||!selectedWbNo){const bName=String(newBookName||work.title||'新世界书').trim().slice(0,20);if(!bName){showPortalToast('新世界书名称不能为空','warn');btn.disabled=false;btn.textContent='确认插入官网世界书';return;}
const payload=buildLumaoSavePayloadFromWork({title:bName,description:work.description||'自用',tags:work.tags},{name:bName,entries:[newEntry],autoGuard:true});const res=await apiSaveWorldbook(payload);const newWbNo=String(res?.wbNo||'').trim();plazaRuntime.savedMap[String(work.id)]={...rec,targetWbNo:newWbNo,targetWbName:bName,targetEntryName:newEntry.name,webUpdatedAt:Number(work.updatedAt||Date.now())};await savePlazaSavedMapNow();void syncAllWorldbooks(true);mask.remove();if(state.view==='plaza')updatePlazaCardsOnly();showPortalToast(`已新建官网世界书「${bName}」并写入该指令`,'ok',3500);return;}
const rawDetail=await apiGetWorldbookDetail(selectedWbNo);if(!rawDetail||!Array.isArray(rawDetail.entries)){throw new Error('拉取目标世界书原数据异常，已中止写入防止误清空');}
const book=normalizeWbBook(rawDetail);pushWbLocalSnapshot(rawDetail,`广场插入「${newEntry.name}」前自动备份`);const existIdx=book.entries.findIndex((e)=>String(e.extraFields?.sourcePlazaWorkId||'')===String(work.id)||(rec.targetWbNo===selectedWbNo&&rec.targetEntryName&&e.name===rec.targetEntryName));let actionVerb='插入';if(existIdx>=0){const prev=book.entries[existIdx];Object.assign(prev,{name:newEntry.name,content:newEntry.content,type:newEntry.type,primaryKeys:newEntry.primaryKeys,position:newEntry.position,depth:newEntry.depth,role:newEntry.role,priority:newEntry.priority,preventRecursion:newEntry.preventRecursion,excludeRecursion:newEntry.excludeRecursion,extraFields:{...(prev.extraFields||{}),sourcePlazaWorkId:String(work.id)},});actionVerb='原地更新';}else if(insertPlacement==='top'){const firstNonHelper=book.entries.findIndex((e)=>!/^(?:【助手】|【小助手】)/.test(String(e.name||'')));if(firstNonHelper>=0)book.entries.splice(firstNonHelper,0,newEntry);else book.entries.push(newEntry);}else{book.entries.push(newEntry);}
book.entries.forEach((e,idx)=>{e.sortOrder=idx;e.uid=idx+1;});const guard=applyCapacityGuardToBook(book,true);await apiSaveWorldbook(buildWbSavePayload(book));state.wbDetailCache.set(selectedWbNo,book);plazaRuntime.savedMap[String(work.id)]={...rec,targetWbNo:selectedWbNo,targetWbName:book.name,targetEntryName:newEntry.name,webUpdatedAt:Number(work.updatedAt||Date.now()),};await savePlazaSavedMapNow();void syncAllWorldbooks(true);mask.remove();if(state.view==='plaza')updatePlazaCardsOnly();const extraTip=guard.notices.length?`（${guard.notices.join('；')}）`:'';showPortalToast(`已${actionVerb}至官网世界书「${book.name}」${extraTip}`,'ok',3600);}catch(err){btn.disabled=false;btn.textContent='确认插入官网世界书';showPortalToast(`插入官网世界书失败：${err?.message||err}`,'err',4200);}}else if(curDest==='entry'){const newEntry=buildEntryObj();let localEntryId='';const exist=rec.localEntryId?state.wbMasterEntries.find((e)=>e.localEntryId===rec.localEntryId):null;if(exist){exist.content=newEntry.content;exist.tokenCount=estimateTokens(newEntry.content);exist.extraFields={...(exist.extraFields||{}),sourcePlazaWorkId:String(work.id)};localEntryId=exist.localEntryId;}else{state.wbMasterEntries.unshift(newEntry);localEntryId=newEntry.localEntryId;}
plazaRuntime.savedMap[String(work.id)]={...rec,localEntryId,localEntryUpdatedAt:Number(work.updatedAt||Date.now()),};await Promise.all([saveAllStateNow(),savePlazaSavedMapNow()]);mask.remove();if(state.view==='plaza')updatePlazaCardsOnly();showPortalToast(exist?`已原地更新本地世界书条目「${exist.name}」`:`已存入脚本世界书条目「${newEntry.name}」`,'ok');}else{const cleanG=normalizeExtrasGroupName(cmdGroup||'广场收录');const gForStore=cleanG===EXTRAS_DEFAULT_GROUP?'':cleanG;if(gForStore){const curG=getExtrasAllGroups('cmd');if(!curG.includes(gForStore)){state.extrasGroups={...state.extrasGroups,cmd:[...curG,gForStore],cmdInit:true};}}
const cleanRem=String(cmdRemark||work.title||'').trim().slice(0,48);let quickCmdId='';const existCmd=rec.quickCmdId?state.quickCmds.find((x)=>x.id===rec.quickCmdId):null;if(existCmd){existCmd.content=pureContent;existCmd.remark=cleanRem||existCmd.remark;existCmd.group=gForStore;existCmd.updatedAt=Date.now();quickCmdId=existCmd.id;}else{const created=normalizeExtrasItem({group:gForStore,remark:cleanRem,content:pureContent,updatedAt:Date.now()},'cmd');state.quickCmds.unshift(created);quickCmdId=created.id;}
plazaRuntime.savedMap[String(work.id)]={...rec,quickCmdId,quickCmdUpdatedAt:Number(work.updatedAt||Date.now()),};await Promise.all([saveExtrasHubDataNow(),savePlazaSavedMapNow()]);refreshExtrasAcrossAllViews();mask.remove();if(state.view==='plaza')updatePlazaCardsOnly();showPortalToast(existCmd?`已原地更新指令库「${cleanRem}」`:`已存入指令库「${cleanRem}」（分组：${cleanG||EXTRAS_DEFAULT_GROUP}）`,'ok');}};};mask.addEventListener('click',(e)=>{if(e.target===mask)mask.remove();});draw();if(authToken){webLoading=true;draw();void(async()=>{try{const data=await apiGetWorldbookList(50);const list=Array.isArray(data?.list)?data.list:[];if(list.length){webBooks=list;state.wbList=list;if(!selectedWbNo||(selectedWbNo!=='__new__'&&!list.some((b)=>String(b.wbNo)===String(selectedWbNo)))){selectedWbNo=state.wbCurrentStoryWbNo||String(list[0].wbNo);}}}catch(_){}
finally{webLoading=false;if(mask.isConnected)draw();}})();}}
function openPlazaWorkDetailModal(work){if(!work)return;const portal=ensurePortal();portal.querySelector('.lmh-mask.pz-det')?.remove();const isWb=work.kind==='worldbook';const entries=isWb&&Array.isArray(work.entries)?work.entries:[];const stats=getPlazaWorkStats(work);const pureMd=extractPlazaPureMarkdown(work);let viewTab='full';const mask=document.createElement('div');mask.className='lmh-mask pz-det';portal.appendChild(mask);const draw=()=>{const posName=(e)=>{const p=Number(e.position);if(p===0)return'角色定义之前';if(p===1)return'角色定义之后';if(p===3)return'作者注释';return`插入深度 ${Number.isFinite(Number(e.depth))?Number(e.depth):4}`;};mask.innerHTML=`
        <div class="lmh-dialog" style="width:min(720px,96vw);max-height:88dvh;padding:13px 14px;">
          <div class="lmh-d-head" style="align-items:flex-start;">
            <div style="min-width:0;flex:1;">
              <div style="font-size:14px;font-weight:850;color:#3E3431;word-break:break-word;">${escHtml(work.title||'未命名作品')}</div>
              <div style="font-size:10.5px;color:#768394;font-weight:650;margin-top:2px;">
                作者：${escHtml(work.author||'创作者')}${isWb?` · 共 ${entries.length} 条`:''} · 约 ${stats.tokens} tok · ${stats.chars} 字
              </div>
            </div>
            <div style="display:inline-flex;align-items:center;gap:6px;flex:0 0 auto;">
              ${isWb?`
                <div class="lmh-pz-seg">
                  <button type="button" class="lmh-pz-seg-btn ${viewTab==='full'?'active':''}" data-vt="full">全文预览</button>
                  <button type="button" class="lmh-pz-seg-btn ${viewTab==='entries'?'active':''}" data-vt="entries">逐条条目</button>
                </div>
              `:''}
              <button type="button" class="lmh-d-close" data-x>${ico('close')}</button>
            </div>
          </div>

          <div style="flex:1 1 auto;min-height:140px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding-right:2px;">
            ${viewTab==='full'?`
              ${work.description?`<div style="padding:8px 11px;border-radius:11px;background:#EDF5FD;border:1px solid #C8DDF3;font-size:11.5px;color:#3E5E84;line-height:1.55;">${escHtml(work.description)}</div>`:''}
              <pre class="lmh-pz-pv-pre">${escHtml(pureMd||'（正文为空）')}</pre>
            `:`
              ${entries.length?entries.map((e,idx)=>{const isKw=Number(e.type)===1;const isDis=e.enabled===false;const keys=Array.isArray(e.primaryKeys)?e.primaryKeys.filter(Boolean):[];return`
                  <details class="lmh-pz-pv-det" ${idx===0?'open':''}>
                    <summary>
                      <span style="display:inline-flex;align-items:center;gap:5px;min-width:0;flex:1;">
                        <span style="padding:1px 6px;border-radius:999px;font-size:9.5px;background:${isKw?'#EFEAFE':'#E3F0FC'};color:${isKw?'#6750B5':'#35679F'};flex:0 0 auto;">${isKw?'关键词':'常驻'}</span>
                        <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(e.name||`条目 ${idx+1}`)}</span>
                        ${isDis?'<span style="padding:1px 6px;border-radius:999px;font-size:9px;background:#FDECEF;color:#C24A60;">已禁用</span>':''}
                      </span>
                      <span style="font-size:10px;color:#6E829A;font-weight:700;flex:0 0 auto;">${escHtml(posName(e))} · ${estimateTokens(e.content)} tok</span>
                    </summary>
                    ${(isKw&&keys.length)?`<div class="lmh-pz-pv-kw">关键词：${escHtml(keys.join(' / '))}</div>`:''}
                    <div style="padding:8px 10px 10px;"><pre class="lmh-pz-pv-pre" style="border-style:dashed;">${escHtml(String(e.content||''))}</pre></div>
                  </details>
                `;}).join(''):'<div style="text-align:center;padding:24px;font-size:11.5px;color:#9C9694;">暂无条目</div>'}
            `}
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;padding-top:6px;border-top:1px dashed rgba(196,214,236,0.85);">
            <div style="display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;">
              <button type="button" class="lmh-d-btn" id="pzd-dl-docx">下载 Word (.docx)</button>
              ${isWb?'<button type="button" class="lmh-d-btn" id="pzd-dl-st">酒馆 JSON</button><button type="button" class="lmh-d-btn" id="pzd-dl-lm">Lumao JSON</button>':''}
              <button type="button" class="lmh-d-btn" id="pzd-copy">复制正文</button>
            </div>
            <div style="display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;margin-left:auto;">
              ${isWb?'<button type="button" class="lmh-d-btn" id="pzd-save-mb">存世界书母本</button><button type="button" class="lmh-d-btn primary" id="pzd-save-webwb">一键入库(网页)</button>':'<button type="button" class="lmh-d-btn" id="pzd-save-ent">存世界书条目</button><button type="button" class="lmh-d-btn" id="pzd-save-cmd">存指令库</button><button type="button" class="lmh-d-btn primary" id="pzd-save-webins">插入世界书(网页)</button>'}
            </div>
          </div>
        </div>
      `;mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.querySelectorAll('[data-vt]').forEach((b)=>{b.onclick=()=>{viewTab=b.dataset.vt;draw();};});mask.querySelector('#pzd-dl-docx').onclick=()=>downloadPlazaWorkAsDocx(work);mask.querySelector('#pzd-dl-st')?.addEventListener('click',()=>downloadPlazaWorkAsStJson(work));mask.querySelector('#pzd-dl-lm')?.addEventListener('click',()=>downloadPlazaWorkAsLumaoJson(work));mask.querySelector('#pzd-copy').onclick=async()=>{const ok=await copyToClipboard(pureMd);showPortalToast(ok?'已复制纯净正文':'复制失败',ok?'ok':'warn');};mask.querySelector('#pzd-save-mb')?.addEventListener('click',()=>openPlazaImportWorldbookModal(work,'local'));mask.querySelector('#pzd-save-webwb')?.addEventListener('click',()=>openPlazaImportWorldbookModal(work,'web'));mask.querySelector('#pzd-save-ent')?.addEventListener('click',()=>openPlazaSaveDocModal(work,'entry'));mask.querySelector('#pzd-save-cmd')?.addEventListener('click',()=>openPlazaSaveDocModal(work,'cmd'));mask.querySelector('#pzd-save-webins')?.addEventListener('click',()=>openPlazaSaveDocModal(work,'web'));};mask.addEventListener('click',(e)=>{if(e.target===mask)mask.remove();});draw();}
function openPlazaCategoryManagerModal(){const prof=plazaRuntime.creatorProfile;if(!prof){showPortalToast('请先完成创作者验证','warn');return;}
const portal=ensurePortal();portal.querySelector('.lmh-mask.pz-cat-m')?.remove();const mask=document.createElement('div');mask.className='lmh-mask pz-cat-m';portal.appendChild(mask);const draw=()=>{const cats=[...new Set([...(plazaRuntime.categories||[]),...plazaRuntime.works.map((w)=>String(w.category||'').trim()).filter(Boolean)])];const countOf=(c)=>plazaRuntime.works.filter((w)=>String(w.category||'').trim()===c).length;mask.innerHTML=`
        <div class="lmh-dialog" style="width:min(420px,94vw);">
          <div class="lmh-d-head">
            <span>管理云端自定义分类</span>
            <button type="button" class="lmh-d-close" data-x>${ico('close')}</button>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            <input type="text" class="lmh-d-input" id="pzc-new" maxlength="20" placeholder="输入新分类名称..." style="flex:1;">
            <button type="button" class="lmh-d-btn primary" id="pzc-add" style="height:34px;">+ 新增</button>
          </div>
          <div style="max-height:46dvh;overflow-y:auto;display:flex;flex-direction:column;gap:5px;">
            ${cats.length?cats.map((c)=>`
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;border-radius:11px;background:#fff;border:1px solid #D4E2F2;">
                <span style="font-size:12px;font-weight:750;color:#3E3431;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(c)} <span style="font-size:10.5px;color:#7C8DA3;">(${countOf(c)})</span></span>
                <span style="display:inline-flex;gap:5px;flex:0 0 auto;">
                  ${prof.isAdmin?`<button type="button" class="lmh-d-btn" style="padding:3px 9px;font-size:10.5px;" data-c-ren="${escHtml(c)}">改名</button>
                       <button type="button" class="lmh-d-btn danger-soft" style="padding:3px 9px;font-size:10.5px;" data-c-del="${escHtml(c)}">删除</button>`:'<span style="font-size:10.5px;color:#488261;font-weight:750;padding:2px 8px;border-radius:999px;background:#EAF5EE;">可用</span>'}
                </span>
              </div>
            `).join(''):'<div style="text-align:center;padding:18px;font-size:11px;color:#9C9694;">暂无云端自定义分类</div>'}
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span style="font-size:10px;color:#7C8898;">${prof.isAdmin?'管理员权限：改名同步改作品，删除仅清分类标记':'创作者权限：可新增分类，改名/删除需管理员权限'}</span>
            <button type="button" class="lmh-d-btn primary" data-x>完成</button>
          </div>
        </div>
      `;mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});const inp=mask.querySelector('#pzc-new');const doAdd=async()=>{const name=String(inp.value||'').trim().slice(0,20);if(!name){showPortalToast('请输入分类名称','warn');return;}
const addBtn=mask.querySelector('#pzc-add');addBtn.disabled=true;try{const res=await plazaApiRequest('/api/categories','POST',{action:'add',name});if(Array.isArray(res.categories))plazaRuntime.categories=res.categories;else if(!plazaRuntime.categories.includes(name))plazaRuntime.categories.push(name);await savePlazaCacheNow();showPortalToast(`已新增云端分类「${name}」`,'ok');if(mask.isConnected)draw();}catch(err){showPortalToast(`新增失败：${err?.message||err}`,'err');}finally{if(addBtn.isConnected)addBtn.disabled=false;}};mask.querySelector('#pzc-add').onclick=()=>void doAdd();inp.addEventListener('keydown',(e)=>{if(e.key==='Enter'){e.preventDefault();void doAdd();}});mask.querySelectorAll('[data-c-ren]').forEach((b)=>{b.onclick=async()=>{const oldName=b.dataset.cRen;const next=W.prompt(`将云端分类「${oldName}」重命名为（限 20 字）：`,oldName);if(next==null)return;const newName=String(next).trim().slice(0,20);if(!newName||newName===oldName)return;try{const res=await plazaApiRequest('/api/categories','POST',{action:'rename',oldName,newName});if(Array.isArray(res.categories))plazaRuntime.categories=res.categories;plazaRuntime.works.forEach((w)=>{if(w.category===oldName)w.category=newName;});await savePlazaCacheNow();showPortalToast(`已重命名为「${newName}」`,'ok');if(mask.isConnected)draw();}catch(err){showPortalToast(`改名失败：${err?.message||err}`,'err');}};});mask.querySelectorAll('[data-c-del]').forEach((b)=>{b.onclick=async()=>{const name=b.dataset.cDel;if(!W.confirm(`确认删除云端分类「${name}」吗？\n\n不会删除作品本身，仅清除关联作品上的该分类标记。`))return;try{const res=await plazaApiRequest('/api/categories','POST',{action:'delete',name});if(Array.isArray(res.categories))plazaRuntime.categories=res.categories;plazaRuntime.works.forEach((w)=>{if(w.category===name)w.category='';});await savePlazaCacheNow();showPortalToast(`已删除分类「${name}」`,'ok');if(mask.isConnected)draw();}catch(err){showPortalToast(`删除失败：${err?.message||err}`,'err');}};});};mask.addEventListener('click',(e)=>{if(e.target===mask)mask.remove();});draw();}
function openPlazaEditorSubpage(existingWork=null){if(!plazaRuntime.creatorProfile){plazaRuntime.subPage='auth';renderAll();return;}
plazaRuntime.editorSelectedIds.clear();plazaRuntime.editorExpandedIds.clear();if(existingWork){const entries=Array.isArray(existingWork.entries)?existingWork.entries.map((e,i)=>normalizeWbEntry(e,i)):[];plazaRuntime.editorDraft={id:String(existingWork.id||''),kind:existingWork.kind==='worldbook'?'worldbook':'doc',title:String(existingWork.title||''),category:String(existingWork.category||''),tagsStr:Array.isArray(existingWork.tags)?existingWork.tags.join(', '):'',description:String(existingWork.description||''),content:String(existingWork.content||''),scanDepth:Math.max(1,Math.min(10,Number(existingWork.scanDepth)||2)),tokenBudget:Math.max(100,Number(existingWork.tokenBudget)||10000),activeEntries:Math.max(1,Number(existingWork.activeEntries)||20),recursionMaxSteps:Math.max(0,Math.min(5,Number.isFinite(Number(existingWork.recursionMaxSteps))?Number(existingWork.recursionMaxSteps):1)),entries,};}else{plazaRuntime.editorDraft={id:'',kind:'doc',title:'',category:'',tagsStr:'',description:'',content:'',scanDepth:2,tokenBudget:10000,activeEntries:20,recursionMaxSteps:1,entries:[],};}
plazaRuntime.subPage='editor';renderAll();}
function getFilteredPlazaWorks(){let list=plazaRuntime.works.slice();if(plazaRuntime.filterTab==='doc')list=list.filter((w)=>w.kind!=='worldbook');else if(plazaRuntime.filterTab==='worldbook')list=list.filter((w)=>w.kind==='worldbook');else if(plazaRuntime.filterTab==='saved')list=list.filter((w)=>isPlazaWorkSaved(w.id));if(plazaRuntime.filterCategory){list=list.filter((w)=>String(w.category||'').trim()===plazaRuntime.filterCategory);}
if(plazaRuntime.filterTag){list=list.filter((w)=>Array.isArray(w.tags)&&w.tags.includes(plazaRuntime.filterTag));}
const qRaw=String(plazaRuntime.search||'').trim().toLowerCase();if(qRaw){const terms=qRaw.split(/[\s,，]+/).filter(Boolean);list=list.filter((w)=>{const hay=`${w.title||''} ${w.author||''} ${w.category||''} ${(w.tags||[]).join(' ')} ${w.description||''} ${extractPlazaPureMarkdown(w)}`.toLowerCase();return terms.every((t)=>hay.includes(t));});}
return list;}
function updatePlazaDrawerOnly(){const drawer=controlsEl?.querySelector('#lmh-pz-drawer-body');if(!drawer)return;const dq=String(plazaRuntime.drawerSearch||'').trim().toLowerCase();const catCount=new Map();(plazaRuntime.categories||[]).forEach((c)=>{const n=String(c||'').trim();if(n&&!catCount.has(n))catCount.set(n,0);});const tagCount=new Map();for(const w of plazaRuntime.works){const c=String(w.category||'').trim();if(c)catCount.set(c,(catCount.get(c)||0)+1);if(Array.isArray(w.tags)){for(const t of w.tags){const tn=String(t||'').trim().replace(/^#/,'');if(tn)tagCount.set(tn,(tagCount.get(tn)||0)+1);}}}
const cats=[...catCount.entries()].filter(([name])=>!dq||name.toLowerCase().includes(dq));const tags=[...tagCount.entries()].sort((a,b)=>b[1]-a[1]).filter(([name])=>!dq||name.toLowerCase().includes(dq));const hasFilter=Boolean(plazaRuntime.filterCategory||plazaRuntime.filterTag);drawer.innerHTML=`
      <div class="lmh-pz-drawer-sec">
        <div class="lmh-pz-drawer-head">
          <span>自定义分类 (${cats.length})</span>
          ${hasFilter?'<button type="button" class="lmh-jump-link secondary" id="pz-clr-filter" style="padding:1px 7px;font-size:9.5px;">清除筛选</button>':''}
        </div>
        <div class="lmh-pz-chip-wrap">
          ${cats.length?cats.map(([name,cnt])=>`<button type="button" class="lmh-pz-chip cat ${plazaRuntime.filterCategory===name?'active':''}" data-pz-cat="${escHtml(name)}">${escHtml(name)} (${cnt})</button>`).join(''):'<span style="font-size:10.5px;color:#9C9694;">暂无匹配分类</span>'}
        </div>
      </div>
      <div class="lmh-pz-drawer-sec">
        <div class="lmh-pz-drawer-head"><span>标签筛选 (${tags.length})</span></div>
        <div class="lmh-pz-chip-wrap">
          ${tags.length?tags.map(([name,cnt])=>`<button type="button" class="lmh-pz-chip tag ${plazaRuntime.filterTag===name?'active':''}" data-pz-tag="${escHtml(name)}">#${escHtml(name)} (${cnt})</button>`).join(''):'<span style="font-size:10.5px;color:#9C9694;">暂无匹配标签</span>'}
        </div>
      </div>
    `;drawer.querySelector('#pz-clr-filter')?.addEventListener('click',()=>{plazaRuntime.filterCategory='';plazaRuntime.filterTag='';renderPlazaView();});drawer.querySelectorAll('[data-pz-cat]').forEach((b)=>{b.onclick=()=>{const v=b.dataset.pzCat;plazaRuntime.filterCategory=plazaRuntime.filterCategory===v?'':v;renderPlazaView();};});drawer.querySelectorAll('[data-pz-tag]').forEach((b)=>{b.onclick=()=>{const v=b.dataset.pzTag;plazaRuntime.filterTag=plazaRuntime.filterTag===v?'':v;renderPlazaView();};});}
function updatePlazaCardsOnly(){if(state.view!=='plaza'||plazaRuntime.subPage!=='list')return;if(plazaRuntime.loading&&!plazaRuntime.works.length){listEl.innerHTML='<div class="lmh-empty">正在连接指令广场加载作品...</div>';return;}
if(plazaRuntime.error&&!plazaRuntime.works.length){listEl.innerHTML=`<div class="lmh-empty"><div>${escHtml(plazaRuntime.error)}</div><div style="margin-top:10px;"><button type="button" class="lmh-btn primary sm" id="pz-retry">重试连接</button></div></div>`;listEl.querySelector('#pz-retry')?.addEventListener('click',()=>void fetchPlazaWorks(false));return;}
const list=getFilteredPlazaWorks();if(!list.length){listEl.innerHTML=`<div class="lmh-empty">${plazaRuntime.works.length?'当前筛选条件下暂无作品':'广场暂无作品'}</div>`;return;}
listEl.innerHTML=list.map((w)=>{const isWb=w.kind==='worldbook';const stats=getPlazaWorkStats(w);const saved=isPlazaWorkSaved(w.id);const hasUpd=isPlazaWorkHasUpdate(w);const tags=Array.isArray(w.tags)?w.tags.slice(0,3):[];const entryCnt=isWb&&Array.isArray(w.entries)?w.entries.length:0;const canEdit=canEditPlazaWork(w);const primaryLbl=isWb?(hasUpd?'更新入库':(saved?'已入库 ✓':'一键入库')):(hasUpd?'更新条目':(saved?'已存入 ✓':'存入世界书'));return`
        <div class="lmh-pz-card">
          <span class="lmh-pz-tok-ride">约 ${stats.tokens} tok · ${stats.chars} 字</span>
          <div class="lmh-pz-badges">
            <span class="lmh-pz-b ${isWb?'wb':'doc'}">${isWb?`世界书 · ${entryCnt} 条`:'Word 长指令'}</span>
            ${w.category?`<span class="lmh-pz-b cat">${escHtml(w.category)}</span>`:''}
            ${tags.map((t)=>`<span class="lmh-pz-b tag">#${escHtml(String(t).replace(/^#/,''))}</span>`).join('')}
            ${hasUpd?'<span class="lmh-pz-b upd">有更新</span>':''}
          </div>
          <div class="lmh-pz-title">${escHtml(w.title||'未命名作品')}</div>
          ${w.description?`<div class="lmh-pz-desc">${escHtml(w.description)}</div>`:''}
          <div class="lmh-pz-meta">
            <span>作者：${escHtml(w.author||'创作者')}</span>
            <span>${escHtml(formatPlazaTime(w.updatedAt))}</span>
          </div>
          <div class="lmh-pz-acts">
            <button type="button" class="lmh-jump-link secondary" data-pz-pv="${escHtml(w.id)}">预览 / 下载</button>
            <button type="button" class="lmh-jump-link ${hasUpd||!saved?'is-solid':''}" data-pz-save="${escHtml(w.id)}">${escHtml(primaryLbl)}</button>
            ${canEdit?`<button type="button" class="lmh-jump-link secondary" data-pz-edit="${escHtml(w.id)}" style="margin-left:auto;">✎ 编辑</button>`:''}
          </div>
        </div>
      `;}).join('');listEl.querySelectorAll('[data-pz-pv]').forEach((b)=>{b.onclick=()=>{const w=plazaRuntime.works.find((x)=>String(x.id)===b.dataset.pzPv);if(w)openPlazaWorkDetailModal(w);};});listEl.querySelectorAll('[data-pz-save]').forEach((b)=>{b.onclick=()=>{const w=plazaRuntime.works.find((x)=>String(x.id)===b.dataset.pzSave);if(!w)return;if(w.kind==='worldbook')openPlazaImportWorldbookModal(w,'web');else openPlazaSaveDocModal(w,'web');};});listEl.querySelectorAll('[data-pz-edit]').forEach((b)=>{b.onclick=()=>{const w=plazaRuntime.works.find((x)=>String(x.id)===b.dataset.pzEdit);if(w)openPlazaEditorSubpage(w);};});}
function renderPlazaAuthSubpage(){controlsEl.innerHTML='';const prof=plazaRuntime.creatorProfile;if(!prof){listEl.innerHTML=`
        <div class="lmh-pz-subcard">
          <div style="font-size:13.5px;font-weight:850;color:#3E3431;">创作者身份验证</div>
          <div style="font-size:11px;color:#6C7A8C;line-height:1.5;">请输入创作者口令进行身份校验，验证通过后可在插件面板内直接发布、编辑作品及管理云端分类。</div>
          <div>
            <label class="lmh-pz-lbl">创作者口令</label>
            <input type="password" class="inp" id="pz-auth-tok" value="${escHtml(plazaRuntime.creatorToken)}" placeholder="请输入创作者口令...">
          </div>
          <div style="display:flex;justify-content:flex-end;gap:7px;margin-top:2px;">
            <button type="button" class="lmh-btn sm" id="pz-auth-back">返回广场</button>
            <button type="button" class="lmh-btn primary sm" id="pz-auth-go">验证身份</button>
          </div>
        </div>
      `;const tokInp=listEl.querySelector('#pz-auth-tok');const goBtn=listEl.querySelector('#pz-auth-go');const doVerify=async()=>{const tok=String(tokInp.value||'').trim();if(!tok){showToast('请输入创作者口令','warn');return;}
goBtn.disabled=true;goBtn.textContent='验证中...';try{const res=await plazaApiRequest('/api/auth/verify','POST',{},tok);plazaRuntime.creatorToken=tok;plazaRuntime.creatorProfile={author:String(res.author||''),isAdmin:Boolean(res.isAdmin)};await storeSet(LM_PLAZA_CREATOR_TOK_KEY,tok);showToast(`身份验证通过：${plazaRuntime.creatorProfile.author}`,'ok');plazaRuntime.subPage='list';renderAll();}catch(err){showToast(`验证失败：${err?.message||'口令无效'}`,'err');}finally{if(goBtn.isConnected){goBtn.disabled=false;goBtn.textContent='验证身份';}}};goBtn.onclick=()=>void doVerify();tokInp.addEventListener('keydown',(e)=>{if(e.key==='Enter'){e.preventDefault();void doVerify();}});listEl.querySelector('#pz-auth-back').onclick=()=>{plazaRuntime.subPage='list';renderAll();};return;}
listEl.innerHTML=`
      <div class="lmh-pz-subcard">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-size:13.5px;font-weight:850;color:#2F5D94;">当前创作者：${escHtml(prof.author)}</div>
            <div style="font-size:10.5px;color:#6C7A8C;margin-top:2px;">${prof.isAdmin?'管理员权限：可管理全站作品与云端自定义分类':'已验证创作者：可发布/编辑本人作品与新增云端分类'}</div>
          </div>
          ${prof.isAdmin?'<span class="lmh-pill ice">管理员</span>':'<span class="lmh-pill public">已验证</span>'}
        </div>
        <div style="display:flex;flex-direction:column;gap:7px;margin-top:4px;">
          <button type="button" class="lmh-pz-auth-btn primary" id="pz-m-pub">${ico('plus')}<span>发布新作品</span></button>
          <button type="button" class="lmh-pz-auth-btn" id="pz-m-cats">${ico('folder')}<span>管理自定义分类</span></button>
          <button type="button" class="lmh-pz-auth-btn" id="pz-m-studio">${ico('link')}<span>打开独立网页工作台</span></button>
          <button type="button" class="lmh-pz-auth-btn danger" id="pz-m-logout">退出创作者身份</button>
        </div>
      </div>
    `;listEl.querySelector('#pz-m-pub').onclick=()=>openPlazaEditorSubpage(null);listEl.querySelector('#pz-m-cats').onclick=()=>openPlazaCategoryManagerModal();listEl.querySelector('#pz-m-studio').onclick=()=>W.open(`${PLAZA_WORKER_URL}/studio`,'_blank','noopener');listEl.querySelector('#pz-m-logout').onclick=async()=>{plazaRuntime.creatorToken='';plazaRuntime.creatorProfile=null;await storeSet(LM_PLAZA_CREATOR_TOK_KEY,'');showToast('已退出创作者身份','ok');plazaRuntime.subPage='list';renderAll();};}
function renderPlazaEditorSubpage(){controlsEl.innerHTML='';const d=plazaRuntime.editorDraft;if(!d){plazaRuntime.subPage='list';renderAll();return;}
const isEdit=Boolean(d.id);const isWb=d.kind==='worldbook';const docStats={tokens:estimateTokens(d.content),chars:String(d.content||'').length};const constTok=isWb?d.entries.filter((e)=>e.enabled!==false&&Number(e.type)===0).reduce((s,e)=>s+estimateTokens(e.content),0):0;const selN=plazaRuntime.editorSelectedIds.size;listEl.innerHTML=`
      <div class="lmh-pz-subcard">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
          <div class="lmh-ex-tabs" style="flex:1;min-width:190px;">
            <button type="button" class="lmh-ex-tab ${!isWb?'is-active':''}" data-ed-kind="doc">Word / 长指令</button>
            <button type="button" class="lmh-ex-tab ${isWb?'is-active':''}" data-ed-kind="worldbook">世界书 JSON</button>
          </div>
          <button type="button" class="lmh-btn primary sm" id="pze-up-btn">${ico('exportTray')}<span>${isEdit?'上传新版覆盖':'上传文件'}</span></button>
          <input type="file" id="pze-up-file" accept=".docx,.json,.md,.txt" hidden>
        </div>

        <div>
          <label class="lmh-pz-lbl">发布标题 *（限 48 字）</label>
          <input type="text" class="inp" id="pze-title" maxlength="48" value="${escHtml(d.title)}" placeholder="输入作品标题...">
        </div>

        <div class="lmh-pz-grid2">
          <div>
            <label class="lmh-pz-lbl">分类（输入新建 / 下拉选）</label>
            <div class="lmh-pz-combo" id="pze-cat-combo">
              <input type="text" class="inp" id="pze-cat" maxlength="20" autocomplete="off" value="${escHtml(d.category)}" placeholder="留空或选分类...">
              <button type="button" class="lmh-pz-combo-tgl" id="pze-cat-tgl">▾</button>
              <div class="lmh-pz-combo-menu" id="pze-cat-menu" hidden></div>
            </div>
          </div>
          <div>
            <label class="lmh-pz-lbl">标签（逗号隔开）</label>
            <input type="text" class="inp" id="pze-tags" value="${escHtml(d.tagsStr)}" placeholder="文风, 状态栏, 剧情">
          </div>
        </div>

        <div>
          <label class="lmh-pz-lbl">简介 / 使用说明（限 200 字）</label>
          <input type="text" class="inp" id="pze-desc" maxlength="200" value="${escHtml(d.description)}" placeholder="简短介绍适用场景与特点...">
        </div>
      </div>

      ${!isWb?`
        <div class="lmh-pz-subcard">
          <div style="font-size:11.5px;font-weight:800;color:#2F4D72;">指令正文 *</div>
          <div class="lmh-pz-ta-wrap">
            <span class="lmh-pz-tok-ride" id="pze-doc-tok">约 ${docStats.tokens} tok · ${docStats.chars} 字</span>
            <textarea id="pze-content" placeholder="输入或上传长指令正文...">${escHtml(d.content)}</textarea>
            <button type="button" class="lmh-pz-ta-expand" id="pze-doc-exp" title="大屏放大编辑">${ico('expandTa')}</button>
          </div>
        </div>
      `:`
        <div class="lmh-pz-subcard">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
            <span style="font-size:11.5px;font-weight:800;color:#2F4D72;">检索策略</span>
            <span style="font-size:10.5px;font-weight:750;color:#4A71A3;" id="pze-const-tok">常驻合计：约 ${constTok} tok</span>
          </div>
          <div class="lmh-pz-step-grid">
            <div class="lmh-pz-step-cell"><span style="font-size:10.5px;font-weight:700;color:#4A5F78;">扫描深度</span><span class="lmh-pz-step-ctrl"><button type="button" class="lmh-pz-step-btn" data-st="scanDepth" data-d="-1">-</button><span class="lmh-pz-step-val">${d.scanDepth}</span><button type="button" class="lmh-pz-step-btn" data-st="scanDepth" data-d="1">+</button></span></div>
            <div class="lmh-pz-step-cell"><span style="font-size:10.5px;font-weight:700;color:#4A5F78;">Token 上限</span><span class="lmh-pz-step-ctrl"><button type="button" class="lmh-pz-step-btn" data-st="tokenBudget" data-d="-500">-</button><span class="lmh-pz-step-val">${d.tokenBudget}</span><button type="button" class="lmh-pz-step-btn" data-st="tokenBudget" data-d="500">+</button></span></div>
            <div class="lmh-pz-step-cell"><span style="font-size:10.5px;font-weight:700;color:#4A5F78;">条目上限</span><span class="lmh-pz-step-ctrl"><button type="button" class="lmh-pz-step-btn" data-st="activeEntries" data-d="-1">-</button><span class="lmh-pz-step-val">${d.activeEntries}</span><button type="button" class="lmh-pz-step-btn" data-st="activeEntries" data-d="1">+</button></span></div>
            <div class="lmh-pz-step-cell"><span style="font-size:10.5px;font-weight:700;color:#4A5F78;">最大递归</span><span class="lmh-pz-step-ctrl"><button type="button" class="lmh-pz-step-btn" data-st="recursionMaxSteps" data-d="-1">-</button><span class="lmh-pz-step-val">${d.recursionMaxSteps}</span><button type="button" class="lmh-pz-step-btn" data-st="recursionMaxSteps" data-d="1">+</button></span></div>
          </div>
        </div>

        <div class="lmh-pz-subcard">
          <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
            <button type="button" class="lmh-jump-link is-solid" id="pze-e-add">+ 新增条目</button>
            <button type="button" class="lmh-jump-link secondary" id="pze-e-exp">导出条目</button>
            <button type="button" class="lmh-jump-link secondary" id="pze-e-imp">导入条目</button>
            <input type="file" id="pze-e-imp-f" accept=".json" hidden>
            ${selN>0?`<button type="button" class="lmh-jump-link danger-soft" id="pze-e-del-sel">删已选 (${selN})</button>`:''}
            <label style="margin-left:auto;display:inline-flex;align-items:center;gap:4px;font-size:10.5px;font-weight:750;color:#4A6D96;cursor:pointer;">
              <input type="checkbox" id="pze-e-all" ${(d.entries.length&&selN===d.entries.length)?'checked':''} style="margin:0;accent-color:#6E94C4;">全选
            </label>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${d.entries.length?d.entries.map((ent,idx)=>{const eid=ent.localEntryId;const isOpen=plazaRuntime.editorExpandedIds.has(eid);const isSel=plazaRuntime.editorSelectedIds.has(eid);const eTok=estimateTokens(ent.content);return`
                <div class="lmh-pz-e-card">
                  <div class="lmh-pz-e-head" data-pe-tgl="${escHtml(eid)}">
                    <input type="checkbox" class="lmh-entry-chk" data-pe-chk="${escHtml(eid)}" ${isSel?'checked':''}>
                    <span class="lmh-line1" style="flex:1;font-size:11.5px;font-weight:800;color:${ent.enabled===false?'#9C9694':'#2F4D72'};">${escHtml(ent.name||`条目 ${idx+1}`)}</span>
                    <button type="button" class="lmh-mini-switch ${ent.enabled!==false?'is-on':''}" data-pe-en="${escHtml(eid)}" title="启用/禁用"></button>
                    <button type="button" class="lmh-pz-step-btn" data-pe-up="${idx}" ${idx===0?'disabled':''} title="上移">↑</button>
                    <button type="button" class="lmh-pz-step-btn" data-pe-dn="${idx}" ${idx===d.entries.length-1?'disabled':''} title="下移">↓</button>
                    <button type="button" class="lmh-pz-step-btn" data-pe-dup="${idx}" title="复制">⧉</button>
                    <button type="button" class="lmh-pz-step-btn" data-pe-del="${idx}" style="color:#C24A60;" title="删除">✕</button>
                    <span style="font-size:10px;color:#5C7EA8;">${isOpen?'▾':'▸'}</span>
                  </div>
                  ${isOpen?`
                    <div class="lmh-pz-e-body">
                      <div>
                        <label class="lmh-pz-lbl">名称 *</label>
                        <input type="text" class="inp" data-pe-f="name" data-pe-i="${idx}" value="${escHtml(ent.name)}">
                      </div>
                      <div>
                        <label class="lmh-pz-lbl">内容 *</label>
                        <div class="lmh-pz-ta-wrap">
                          <span class="lmh-pz-tok-ride" data-pe-tok="${idx}">约 ${eTok} tok · ${String(ent.content||'').length} 字</span>
                          <textarea data-pe-f="content" data-pe-i="${idx}" style="min-height:96px;">${escHtml(ent.content)}</textarea>
                          <button type="button" class="lmh-pz-ta-expand" data-pe-exp="${idx}" title="大屏放大编辑">${ico('expandTa')}</button>
                        </div>
                      </div>
                      <details class="lmh-pz-e-adv">
                        <summary>高级设置（${Number(ent.type)===1?'关键词':'常驻'} · 深度 ${ent.depth} · 顺序 ${ent.priority}）</summary>
                        <div class="lmh-pz-e-adv-body">
                          <div class="lmh-pz-grid2">
                            <div><label class="lmh-pz-lbl">触发条件</label><select class="sel" data-pe-f="type" data-pe-i="${idx}"><option value="0" ${Number(ent.type)===0?'selected':''}>常驻</option><option value="1" ${Number(ent.type)===1?'selected':''}>关键词</option></select></div>
                            <div><label class="lmh-pz-lbl">触发概率 (%)</label><input type="number" class="inp" min="0" max="100" data-pe-f="probability" data-pe-i="${idx}" value="${ent.probability??100}"></div>
                          </div>
                          <div class="lmh-pz-grid2">
                            <div><label class="lmh-pz-lbl">主关键词（逗号隔开）</label><input type="text" class="inp" data-pe-f="primaryKeys" data-pe-i="${idx}" value="${escHtml((ent.primaryKeys||[]).join(', '))}"></div>
                            <div><label class="lmh-pz-lbl">次级关键词</label><input type="text" class="inp" data-pe-f="secondaryKeys" data-pe-i="${idx}" value="${escHtml((ent.secondaryKeys||[]).join(', '))}"></div>
                          </div>
                          <div class="lmh-pz-grid2">
                            <div><label class="lmh-pz-lbl">次级过滤逻辑</label><select class="sel" data-pe-f="selectiveLogic" data-pe-i="${idx}"><option value="0" ${Number(ent.selectiveLogic)===0?'selected':''}>与任意 (AND ANY)</option><option value="1" ${Number(ent.selectiveLogic)===1?'selected':''}>非全部 (NOT ALL)</option><option value="2" ${Number(ent.selectiveLogic)===2?'selected':''}>非任意 (NOT ANY)</option><option value="3" ${Number(ent.selectiveLogic)===3?'selected':''}>与全部 (AND ALL)</option></select></div>
                            <div><label class="lmh-pz-lbl">插入位置</label><select class="sel" data-pe-f="position" data-pe-i="${idx}"><option value="0" ${Number(ent.position)===0?'selected':''}>角色定义之前</option><option value="1" ${Number(ent.position)===1?'selected':''}>角色定义之后</option><option value="2" ${Number(ent.position)===2?'selected':''}>插入深度</option><option value="3" ${Number(ent.position)===3?'selected':''}>作者注释</option></select></div>
                          </div>
                          <div class="lmh-pz-grid2">
                            <div><label class="lmh-pz-lbl">角色身份</label><select class="sel" data-pe-f="role" data-pe-i="${idx}"><option value="0" ${Number(ent.role)===0?'selected':''}>System</option><option value="1" ${Number(ent.role)===1?'selected':''}>User</option><option value="2" ${Number(ent.role)===2?'selected':''}>Assistant</option></select></div>
                            <div class="lmh-pz-grid2">
                              <div><label class="lmh-pz-lbl">深度</label><input type="number" class="inp" min="0" max="20" data-pe-f="depth" data-pe-i="${idx}" value="${ent.depth??4}"></div>
                              <div><label class="lmh-pz-lbl">顺序</label><input type="number" class="inp" min="0" max="999" data-pe-f="priority" data-pe-i="${idx}" value="${ent.priority??10}"></div>
                            </div>
                          </div>
                          <div style="display:flex;gap:12px;flex-wrap:wrap;font-size:10.5px;color:#4A5F78;">
                            <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input type="checkbox" data-pe-f="preventRecursion" data-pe-i="${idx}" ${ent.preventRecursion!==false?'checked':''} style="margin:0;accent-color:#6E94C4;">防止进一步递归</label>
                            <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input type="checkbox" data-pe-f="excludeRecursion" data-pe-i="${idx}" ${ent.excludeRecursion!==false?'checked':''} style="margin:0;accent-color:#6E94C4;">不可被递归触发</label>
                          </div>
                        </div>
                      </details>
                    </div>
                  `:''}
                </div>
              `;}).join(''):'<div style="text-align:center;padding:16px;font-size:11px;color:#9C9694;">暂无条目，点「+ 新增条目」或上传世界书 JSON</div>'}
          </div>
        </div>
      `}

      <div class="lmh-pz-subcard" style="flex-direction:row;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
        ${isEdit?'<button type="button" class="lmh-btn danger sm" id="pze-del">下架删除</button>':'<span></span>'}
        <div style="display:inline-flex;gap:6px;">
          <button type="button" class="lmh-btn sm" id="pze-cancel">取消</button>
          <button type="button" class="lmh-btn primary sm" id="pze-submit">${isEdit?'保存修改':'发布作品'}</button>
        </div>
      </div>
    `;listEl.querySelectorAll('[data-ed-kind]').forEach((b)=>{b.onclick=()=>{if(d.kind!==b.dataset.edKind){d.kind=b.dataset.edKind;renderPlazaEditorSubpage();}};});listEl.querySelector('#pze-title').oninput=(e)=>{d.title=e.target.value;};listEl.querySelector('#pze-tags').oninput=(e)=>{d.tagsStr=e.target.value;};listEl.querySelector('#pze-desc').oninput=(e)=>{d.description=e.target.value;};const catInp=listEl.querySelector('#pze-cat'),catTgl=listEl.querySelector('#pze-cat-tgl'),catMenu=listEl.querySelector('#pze-cat-menu');const renderCatMenu=()=>{const allCats=[...new Set([...(plazaRuntime.categories||[]),...plazaRuntime.works.map((w)=>String(w.category||'').trim()).filter(Boolean)])];const typed=String(catInp.value||'').trim().slice(0,20);const low=typed.toLowerCase();const matched=low?allCats.filter((c)=>c.toLowerCase().includes(low)):allCats;let html='';if(typed&&!allCats.includes(typed)){html+=`<button type="button" class="lmh-pz-combo-opt is-new" data-pcat="${escHtml(typed)}">+ 新建分类「${escHtml(typed)}」</button>`;}
html+=matched.map((c)=>`<button type="button" class="lmh-pz-combo-opt" data-pcat="${escHtml(c)}"><span>${escHtml(c)}</span>${c===typed?'<span style="font-size:9.5px;color:#5D97DA;">当前</span>':''}</button>`).join('');if(typed)html+='<button type="button" class="lmh-pz-combo-opt is-clr" data-pcat="__clear__">（不设分类 / 清空）</button>';catMenu.innerHTML=html||'<div style="padding:7px;text-align:center;font-size:10.5px;color:#9C9694;">输入文字可直接创建新分类</div>';catMenu.querySelectorAll('[data-pcat]').forEach((btn)=>{btn.onmousedown=(e)=>e.preventDefault();btn.onclick=()=>{const val=btn.dataset.pcat==='__clear__'?'':btn.dataset.pcat;catInp.value=val;d.category=val;catMenu.hidden=true;};});};catInp.onfocus=()=>{renderCatMenu();catMenu.hidden=false;};catInp.oninput=()=>{d.category=catInp.value.trim().slice(0,20);renderCatMenu();catMenu.hidden=false;};catTgl.onmousedown=(e)=>e.preventDefault();catTgl.onclick=(e)=>{e.preventDefault();e.stopPropagation();if(catMenu.hidden){renderCatMenu();catMenu.hidden=false;catInp.focus();}else catMenu.hidden=true;};listEl.addEventListener('pointerdown',(e)=>{if(!e.target.closest('#pze-cat-combo'))catMenu.hidden=true;});const upInp=listEl.querySelector('#pze-up-file');listEl.querySelector('#pze-up-btn').onclick=()=>upInp.click();upInp.onchange=async(e)=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;const fn=String(f.name||''),lowFn=fn.toLowerCase();const stem=fn.replace(/\.[^.]+$/,'').slice(0,48);try{if(lowFn.endsWith('.docx')){const lines=await extractPlainLinesFromDocxBuffer(await f.arrayBuffer());d.kind='doc';d.content=lines.join('\n').trim();if(!d.title.trim())d.title=stem;showToast(`已读取 Word 文档「${fn}」`,'ok');}else if(lowFn.endsWith('.json')){const parsed=JSON.parse(await f.text());let rawEntries=[];if(Array.isArray(parsed))rawEntries=parsed;else if(Array.isArray(parsed?.entries))rawEntries=parsed.entries;else if(parsed?.entries&&typeof parsed.entries==='object'){rawEntries=Object.values(parsed.entries).map((it)=>({name:it.comment||it.name||'导入条目',content:it.content||'',type:it.constant?0:1,primaryKeys:Array.isArray(it.key)?it.key:[],secondaryKeys:Array.isArray(it.keysecondary)?it.keysecondary:[],selectiveLogic:Number(it.selectiveLogic||0)||0,position:Number(it.position)===4?2:([0,1].includes(Number(it.position))?Number(it.position):([2,3].includes(Number(it.position))?3:2)),depth:Number.isFinite(Number(it.depth))?Number(it.depth):4,role:[0,1,2].includes(Number(it.role))?Number(it.role):0,priority:Number.isFinite(Number(it.order))?Number(it.order):10,probability:Number.isFinite(Number(it.probability))?Number(it.probability):100,enabled:it.disable===true?false:(it.enabled!==false),preventRecursion:it.preventRecursion!==false,excludeRecursion:it.excludeRecursion!==false,extraFields:{_stBackup:{sticky:it.sticky||0,cooldown:it.cooldown||0,delay:it.delay||0,group:it.group||'',groupWeight:it.groupWeight||100,selective:it.selective!==false}},}));}
if(!rawEntries.length)throw new Error('未识别到有效世界书条目');d.kind='worldbook';d.entries=rawEntries.map((it,idx)=>normalizeWbEntry(it,idx));if(!d.title.trim())d.title=String(parsed?.name||stem).slice(0,48);if(!d.description.trim()&&parsed?.description)d.description=String(parsed.description).slice(0,200);if(parsed?.scanDepth)d.scanDepth=Math.max(1,Math.min(10,Number(parsed.scanDepth)||2));if(parsed?.tokenBudget)d.tokenBudget=Math.max(100,Number(parsed.tokenBudget)||10000);if(parsed?.activeEntries)d.activeEntries=Math.max(1,Number(parsed.activeEntries)||20);if(parsed?.recursionMaxSteps!=null)d.recursionMaxSteps=Math.max(0,Math.min(5,Number(parsed.recursionMaxSteps)||1));showToast(`已导入世界书 JSON（${d.entries.length} 条）`,'ok');}else{d.kind='doc';d.content=(await f.text()).replace(/\r\n/g,'\n').trim();if(!d.title.trim())d.title=stem;showToast(`已读取文本「${fn}」`,'ok');}
renderPlazaEditorSubpage();}catch(err){showToast(`文件解析失败：${err?.message||err}`,'err');}};if(!isWb){const cTa=listEl.querySelector('#pze-content'),tokRide=listEl.querySelector('#pze-doc-tok'),expBtn=listEl.querySelector('#pze-doc-exp');cTa.oninput=()=>{d.content=cTa.value;tokRide.textContent=`约 ${estimateTokens(d.content)} tok · ${d.content.length} 字`;};expBtn.onmousedown=(e)=>e.preventDefault();expBtn.onclick=()=>{openPortalExpandedTextareaModal({title:'大屏编辑 · 长指令正文',initialValue:d.content,showTokens:true,onApply:(val)=>{d.content=String(val||'');cTa.value=d.content;tokRide.textContent=`约 ${estimateTokens(d.content)} tok · ${d.content.length} 字`;},});};}else{listEl.querySelectorAll('[data-st]').forEach((b)=>{b.onclick=()=>{const k=b.dataset.st,delta=Number(b.dataset.d);if(k==='scanDepth')d.scanDepth=Math.max(1,Math.min(10,d.scanDepth+delta));else if(k==='tokenBudget')d.tokenBudget=Math.max(100,d.tokenBudget+delta);else if(k==='activeEntries')d.activeEntries=Math.max(1,d.activeEntries+delta);else if(k==='recursionMaxSteps')d.recursionMaxSteps=Math.max(0,Math.min(5,d.recursionMaxSteps+delta));renderPlazaEditorSubpage();};});listEl.querySelector('#pze-e-add').onclick=()=>{const ne=normalizeWbEntry({name:`条目 ${d.entries.length+1}`,content:'',type:0,position:2,depth:1,priority:30},d.entries.length);d.entries.push(ne);plazaRuntime.editorExpandedIds.add(ne.localEntryId);renderPlazaEditorSubpage();};listEl.querySelector('#pze-e-exp').onclick=()=>{const picked=selN>0?d.entries.filter((e)=>plazaRuntime.editorSelectedIds.has(e.localEntryId)):d.entries;if(!picked.length){showToast('暂无可导出的条目','warn');return;}
downloadBlobFile(`${sanitizeFilename(d.title,'世界书条目')}_条目.json`,new Blob([JSON.stringify({entries:picked},null,2)],{type:'application/json;charset=utf-8'}));showToast(`已导出 ${picked.length} 条条目`,'ok');};const impF=listEl.querySelector('#pze-e-imp-f');listEl.querySelector('#pze-e-imp').onclick=()=>impF.click();impF.onchange=async(e)=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;try{const parsed=JSON.parse(await f.text());const raw=Array.isArray(parsed)?parsed:(Array.isArray(parsed?.entries)?parsed.entries:(parsed?.entries&&typeof parsed.entries==='object'?Object.values(parsed.entries):[]));if(!raw.length)throw new Error('未识别到条目');const base=d.entries.length;d.entries.push(...raw.map((it,i)=>normalizeWbEntry({...it,name:it.name||it.comment||`导入条目 ${base+i+1}`,type:it.constant===true?0:(it.constant===false?1:it.type),primaryKeys:it.primaryKeys||it.key||[],enabled:it.disable===true?false:(it.enabled!==false)},base+i)));showToast(`已追加导入 ${raw.length} 条条目`,'ok');renderPlazaEditorSubpage();}catch(err){showToast(`导入失败：${err?.message||err}`,'err');}};listEl.querySelector('#pze-e-del-sel')?.addEventListener('click',()=>{d.entries=d.entries.filter((e)=>!plazaRuntime.editorSelectedIds.has(e.localEntryId));plazaRuntime.editorSelectedIds.clear();renderPlazaEditorSubpage();});listEl.querySelector('#pze-e-all').onchange=(e)=>{plazaRuntime.editorSelectedIds.clear();if(e.target.checked)d.entries.forEach((x)=>plazaRuntime.editorSelectedIds.add(x.localEntryId));renderPlazaEditorSubpage();};listEl.querySelectorAll('[data-pe-tgl]').forEach((h)=>{h.onclick=(e)=>{if(e.target.closest('input, button'))return;const id=h.dataset.peTgl;if(plazaRuntime.editorExpandedIds.has(id))plazaRuntime.editorExpandedIds.delete(id);else plazaRuntime.editorExpandedIds.add(id);renderPlazaEditorSubpage();};});listEl.querySelectorAll('[data-pe-chk]').forEach((c)=>{c.onchange=()=>{const id=c.dataset.peChk;if(c.checked)plazaRuntime.editorSelectedIds.add(id);else plazaRuntime.editorSelectedIds.delete(id);renderPlazaEditorSubpage();};});listEl.querySelectorAll('[data-pe-en]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();const ent=d.entries.find((x)=>x.localEntryId===b.dataset.peEn);if(ent){ent.enabled=ent.enabled===false;renderPlazaEditorSubpage();}};});listEl.querySelectorAll('[data-pe-up]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();const i=Number(b.dataset.peUp);if(i>0){const[it]=d.entries.splice(i,1);d.entries.splice(i-1,0,it);renderPlazaEditorSubpage();}};});listEl.querySelectorAll('[data-pe-dn]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();const i=Number(b.dataset.peDn);if(i<d.entries.length-1){const[it]=d.entries.splice(i,1);d.entries.splice(i+1,0,it);renderPlazaEditorSubpage();}};});listEl.querySelectorAll('[data-pe-dup]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();const i=Number(b.dataset.peDup);const srcE=d.entries[i];if(srcE){const cp=normalizeWbEntry({...JSON.parse(JSON.stringify(srcE)),localEntryId:makeUid('wbe'),name:`${srcE.name}（副本）`},i+1);d.entries.splice(i+1,0,cp);renderPlazaEditorSubpage();}};});listEl.querySelectorAll('[data-pe-del]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();const i=Number(b.dataset.peDel);const[rm]=d.entries.splice(i,1);if(rm){plazaRuntime.editorSelectedIds.delete(rm.localEntryId);plazaRuntime.editorExpandedIds.delete(rm.localEntryId);}renderPlazaEditorSubpage();};});listEl.querySelectorAll('[data-pe-f]').forEach((inp)=>{const handler=()=>{const i=Number(inp.dataset.peI),f=inp.dataset.peF,ent=d.entries[i];if(!ent)return;if(f==='name')ent.name=inp.value;else if(f==='content'){ent.content=inp.value;const tokEl=listEl.querySelector(`[data-pe-tok="${i}"]`);if(tokEl)tokEl.textContent=`约 ${estimateTokens(ent.content)} tok · ${ent.content.length} 字`;const ctEl=listEl.querySelector('#pze-const-tok');if(ctEl)ctEl.textContent=`常驻合计：约 ${d.entries.filter((x)=>x.enabled!==false&&Number(x.type)===0).reduce((s,x)=>s+estimateTokens(x.content),0)} tok`;}
else if(f==='type'||f==='selectiveLogic'||f==='position'||f==='role'||f==='depth'||f==='priority'||f==='probability')ent[f]=Number(inp.value)||0;else if(f==='primaryKeys'||f==='secondaryKeys')ent[f]=inp.value.split(/[，,]/).map((s)=>s.trim()).filter(Boolean);else if(f==='preventRecursion'||f==='excludeRecursion')ent[f]=inp.checked;};inp.addEventListener(inp.tagName==='SELECT'||inp.type==='checkbox'?'change':'input',handler);});listEl.querySelectorAll('[data-pe-exp]').forEach((b)=>{b.onmousedown=(e)=>e.preventDefault();b.onclick=()=>{const i=Number(b.dataset.peExp),ent=d.entries[i];if(!ent)return;openPortalExpandedTextareaModal({title:`大屏编辑 · ${ent.name||`条目 ${i+1}`}`,initialValue:ent.content,showTokens:true,onApply:(val)=>{ent.content=String(val||'');renderPlazaEditorSubpage();},});};});}
listEl.querySelector('#pze-cancel').onclick=()=>{plazaRuntime.subPage='list';renderAll();};listEl.querySelector('#pze-del')?.addEventListener('click',async()=>{if(!W.confirm(`确认下架并永久删除作品「${d.title}」吗？此操作不可恢复。`))return;try{await plazaApiRequest(`/api/works?id=${encodeURIComponent(d.id)}`,'DELETE');showToast(`已下架删除「${d.title}」`,'ok');plazaRuntime.subPage='list';await fetchPlazaWorks(true);renderAll();}catch(err){showToast(`删除失败：${err?.message||err}`,'err');}});listEl.querySelector('#pze-submit').onclick=async(ev)=>{const btn=ev.currentTarget;const title=String(d.title||'').trim().slice(0,48);if(!title){showToast('请填写发布标题','warn');return;}
if(!isWb&&!String(d.content||'').trim()){showToast('指令正文不能为空','warn');return;}
if(isWb&&!d.entries.length){showToast('世界书至少需要 1 条条目','warn');return;}
const tags=String(d.tagsStr||'').split(/[,，、]+/).map((s)=>s.trim().replace(/^#/,'')).filter(Boolean);const payload={kind:d.kind,title,category:String(d.category||'').trim().slice(0,20),tags,description:String(d.description||'').trim().slice(0,200),};if(d.id)payload.id=d.id;if(isWb){payload.scanDepth=d.scanDepth;payload.tokenBudget=d.tokenBudget;payload.activeEntries=d.activeEntries;payload.recursionMaxSteps=d.recursionMaxSteps;payload.entries=d.entries.map((e,idx)=>({uid:idx+1,name:String(e.name||`条目 ${idx+1}`).trim(),content:String(e.content||''),type:Number(e.type)===1?1:0,primaryKeys:Array.isArray(e.primaryKeys)?e.primaryKeys:[],secondaryKeys:Array.isArray(e.secondaryKeys)?e.secondaryKeys:[],selectiveLogic:Number(e.selectiveLogic||0)||0,position:[0,1,2,3].includes(Number(e.position))?Number(e.position):2,depth:Number.isFinite(Number(e.depth))?Number(e.depth):4,role:[0,1,2].includes(Number(e.role))?Number(e.role):0,priority:Number.isFinite(Number(e.priority))?Number(e.priority):10,probability:Number.isFinite(Number(e.probability))?Number(e.probability):100,preventRecursion:e.preventRecursion!==false,excludeRecursion:e.excludeRecursion!==false,enabled:e.enabled!==false,sortOrder:idx,tokenCount:estimateTokens(e.content),extraFields:e.extraFields||{},}));}else{payload.content=String(d.content||'').replace(/\r\n/g,'\n').trim();}
btn.disabled=true;btn.textContent=isEdit?'保存中...':'发布中...';try{await plazaApiRequest('/api/works','POST',payload);showToast(isEdit?`已保存修改「${title}」`:`已发布作品「${title}」`,'ok');plazaRuntime.subPage='list';await fetchPlazaWorks(true);renderAll();}catch(err){showToast(`提交失败：${err?.message||err}`,'err');}finally{if(btn.isConnected){btn.disabled=false;btn.textContent=isEdit?'保存修改':'发布作品';}}};}
function renderPlazaListOrSubpage(){if(plazaRuntime.subPage==='auth'){renderPlazaAuthSubpage();return;}
if(plazaRuntime.subPage==='editor'){renderPlazaEditorSubpage();return;}
updatePlazaCardsOnly();}
function renderPlazaView(){listEl.classList.remove('is-home');if(plazaRuntime.subPage==='auth'){renderPlazaAuthSubpage();return;}
if(plazaRuntime.subPage==='editor'){renderPlazaEditorSubpage();return;}
const allN=plazaRuntime.works.length;const docN=plazaRuntime.works.filter((w)=>w.kind!=='worldbook').length;const wbN=plazaRuntime.works.filter((w)=>w.kind==='worldbook').length;const savedN=plazaRuntime.works.filter((w)=>isPlazaWorkSaved(w.id)).length;const activeDropLabel=plazaRuntime.filterCategory||(plazaRuntime.filterTag?`#${plazaRuntime.filterTag}`:'');controlsEl.innerHTML=`
      <div class="lmh-pz-search-row">
        <input type="search" class="lmh-input" id="pz-q" placeholder="搜索标题、作者、分类、标签或正文..." value="${escHtml(plazaRuntime.search)}">
        <button type="button" class="lmh-btn sm" id="pz-ref" ${plazaRuntime.loading?'disabled':''}>${ico('refresh')}<span>刷新</span></button>
        ${plazaRuntime.creatorProfile?`<button type="button" class="lmh-btn primary sm" id="pz-pub">${ico('plus')}<span>发布</span></button>`:''}
      </div>
      <div class="lmh-pz-filter-bar">
        <div class="lmh-pz-tabs-scroll">
          <button type="button" class="lmh-pz-tab ${plazaRuntime.filterTab==='all'?'active':''}" data-pt="all">全部 (${allN})</button>
          <button type="button" class="lmh-pz-tab ${plazaRuntime.filterTab==='doc'?'active':''}" data-pt="doc">Word 长指令 (${docN})</button>
          <button type="button" class="lmh-pz-tab ${plazaRuntime.filterTab==='worldbook'?'active':''}" data-pt="worldbook">世界书 JSON (${wbN})</button>
          <button type="button" class="lmh-pz-tab ${plazaRuntime.filterTab==='saved'?'active':''}" data-pt="saved">已入库 (${savedN})</button>
        </div>
        <button type="button" class="lmh-pz-drop-btn ${(plazaRuntime.drawerOpen||activeDropLabel)?'is-active':''}" id="pz-drop-tgl" title="按分类或标签筛选">
          <span>${activeDropLabel?escHtml(activeDropLabel):''} ${plazaRuntime.drawerOpen?'▴':'▾'}</span>
        </button>
      </div>
      ${plazaRuntime.drawerOpen?`
        <div class="lmh-pz-drawer">
          <input type="search" class="lmh-input" id="pz-dq" style="height:27px;font-size:11px;" placeholder="搜索分类或标签..." value="${escHtml(plazaRuntime.drawerSearch)}">
          <div id="lmh-pz-drawer-body" style="display:flex;flex-direction:column;gap:7px;"></div>
        </div>
      `:''}
    `;bindSearchInputWithIme(controlsEl.querySelector('#pz-q'),(val)=>{plazaRuntime.search=val;updatePlazaCardsOnly();});controlsEl.querySelector('#pz-ref').onclick=()=>void fetchPlazaWorks(false);controlsEl.querySelector('#pz-pub')?.addEventListener('click',()=>openPlazaEditorSubpage(null));controlsEl.querySelectorAll('[data-pt]').forEach((b)=>{b.onclick=()=>{plazaRuntime.filterTab=b.dataset.pt;renderPlazaView();};});controlsEl.querySelector('#pz-drop-tgl').onclick=()=>{plazaRuntime.drawerOpen=!plazaRuntime.drawerOpen;renderPlazaView();};if(plazaRuntime.drawerOpen){bindSearchInputWithIme(controlsEl.querySelector('#pz-dq'),(val)=>{plazaRuntime.drawerSearch=val;updatePlazaDrawerOnly();});updatePlazaDrawerOnly();}
updatePlazaCardsOnly();}
const WB_ENTRY_MEM_CMD='【助手】记忆区输出与屏蔽指令';const WB_ENTRY_MEM_ARCHIVE='【助手】临时记忆归档指令';const WB_ENTRY_MEM_HISTORY='【助手】历史回忆总结';const DEFAULT_SHORT_ARCHIVE_BODY='按场景合并主干归纳为 150~200 字：将同场景多轮互动整合为“起因→关键行动→结果”，剔除细碎动作与过渡对话，只留关键转折、信息差、重要道具/状态变化与未兑现约定，禁按时间线逐条拼接，不添加未确认事实';const DEFAULT_LONG_ARCHIVE_BODY='精炼归纳为约 300 字，写出完整的具体事件、人物关系与关键约定内容，不添加未确认事实';const LOCKED_SHORT_ARCHIVE_TAIL='在“【长期记忆】”下方仅输出这 1 条新归纳内容（格式为“[{{nextIndex}}] 具体归纳内容”，严禁只写编号而留空内容），无需重复输出此前的已有条目。';const LOCKED_LONG_ARCHIVE_TAIL='在“【永久记忆】”下方仅输出这 1 条新归纳内容（格式为“[{{nextIndex}}] 具体归纳内容”，严禁只写编号而留空内容），无需重复输出此前的已有条目。';const MEM_PRESETS=[{id:'new_mem',name:'预设 · 新建记忆区',cardType:'none',builtin:true,prefix:'- 在每次回复全部正文与状态栏的最末尾（严禁插在正文与状态栏中间；若存在</state>标签则写在</state>之后，严禁写入<state>内部）严格按以下格式输出【记忆区】：\n【记忆区】\n【当前记忆】：',body:'（限50字左右，YYYY/MM/DD HH:mm 地点：概括本轮核心动作与结果，仅遇关键决策原话、称呼/关系突破或重要道具约定时顺带记入，琐事寒暄不记，每次无需输出编号，无需复述之前的记忆内容。）',suffix:'【/记忆区】',shortArchiveBody:DEFAULT_SHORT_ARCHIVE_BODY,longArchiveBody:DEFAULT_LONG_ARCHIVE_BODY,},{id:'replace_mem',name:'预设 · 替换原卡记忆区',cardType:'builtin',builtin:true,prefix:'- 保留角色卡原有的状态栏/属性栏等正文排版，仅禁止输出角色卡自带的旧记忆/回忆总结模块；并在整条回复全部正文与状态栏的最末尾（严禁插在状态栏前面，若存在</state>则放在</state>之后）严格按以下格式输出【记忆区】：\n【记忆区】\n【当前记忆】：',body:'（限50字左右，YYYY/MM/DD HH:mm 地点：概括本轮核心动作与结果，仅遇关键决策原话、称呼/关系突破或重要道具约定时顺带记入，琐事寒暄不记，每次无需输出编号，无需复述之前的记忆内容。）',suffix:'【/记忆区】',shortArchiveBody:DEFAULT_SHORT_ARCHIVE_BODY,longArchiveBody:DEFAULT_LONG_ARCHIVE_BODY,},];function createDefaultMemZoneCfg(){return{enabled:false,defaultMode:'archive',autoTakeoverOfficial:true,storyModes:{},displayMode:'collapse',popupSeconds:10,autoWrite:true,shortThreshold:10,enablePermanent:false,longThreshold:10,presetId:'new_mem',customPresets:[],banOriginalByStory:{},numberingStyle:'star_zh',customNumberingTpl:'* [回忆{{n}}]：{{text}}',fabPos:null,ancientTimeEnabled:true,};}
let memZoneCfg=createDefaultMemZoneCfg();const memRuntime={portalHost:null,portalShadow:null,panelOpen:false,panelManualPos:null,activeTab:'cm',busy:false,isStreaming:false,settleInFlight:false,beforeSendInFlight:false,activeStoryId:'',boundWbNo:'',boundWbName:'',autoArchiveOn:false,currentState:{hasMemory:false,cm:'',stm:[],ltm:[],pm:[],latestRecord:null,needsWriteBack:false,signature:'empty',recordCount:0},draft:{cm:'',stm:[],ltm:[],pm:[]},dirtyDraft:false,clearedMaskKey:'',writtenRecordMap:new Map(),freshUnwrittenMap:new Map(),preTurnLastAiId:'',preTurnLastAiBlockNorm:'',lastShownPopSig:'',streamEpoch:0,streamSafetyTimer:0,settleTimers:[],presetPickerOpen:false,blockEditorOpen:false,blockSyncBusy:false,statusText:'等待 AI 输出【记忆区】。',archivePasteDraft:'',archiveReplaceBubble:true,countdownRaf:0,countdownRemainMs:0,countdownTotalMs:10000,countdownVisible:false,countdownHoverPaused:false,domObserver:null,observedNode:null,purifyingNow:false,purifyTimer:0,writePromise:null,lastStreamSettledAt:0,wbCacheSid:'',wbCacheTs:0,wbResolvePromise:null,modeSyncSeq:0,domDetectTimer:0,lastDomSeenMemSig:'',panelAutoWriteTimer:0,lastWrittenBlockBody:'',qtOpen:false,qtActiveDrawer:'',qtSearch:'',qtExpandedGroups:{cmd:new Set(),story:new Set()},qtPreviewIds:new Set(),qtTipTimer:0,qtTipFaded:false,};function getAllMemPresets(){return[...MEM_PRESETS,...(memZoneCfg.customPresets||[])];}
function getCurrentMemPreset(){return getAllMemPresets().find((x)=>x.id===memZoneCfg.presetId)||MEM_PRESETS[0];}
function getEffectiveMemMode(storyId=''){const sid=String(storyId||getActiveStoryContext()?.storyId||'').trim();if(sid&&(memZoneCfg.storyModes?.[sid]==='memory'||memZoneCfg.storyModes?.[sid]==='archive'))return memZoneCfg.storyModes[sid];return memZoneCfg.defaultMode==='memory'?'memory':'archive';}
function getActiveMemModeLabel(){return getEffectiveMemMode()==='memory'?'记忆区':'归档工具';}
let memSaveTimer=0;function scheduleSaveMemZoneCfg(){clearTimeout(memSaveTimer);memSaveTimer=setTimeout(()=>{void saveMemZoneCfgNow();},450);}
async function saveMemZoneCfgNow(){clearTimeout(memSaveTimer);memSaveTimer=0;await storeSet(acctKey('mem_zone_v3'),memZoneCfg);syncBridgeGateNeeded();}
function parseBanKeywordsList(rawStr){const clean=String(rawStr||'').trim().slice(0,120);if(!clean)return[];const seen=new Set(),out=[];for(const p of clean.split(/[,，、\n;；/]+/)){const w=p.trim().replace(/^[「『"'【\[]+|[」』"'】\]]+$/g,'').trim();if(w&&!seen.has(w)){seen.add(w);out.push(w);}}
return out;}
function buildMemOutputDirectiveText(presetOverride=null){const preset=presetOverride||getCurrentMemPreset();const rawPre=String(preset.prefix||'').replace(/^\s*\$/,'');const pref=/^\s*-\s/.test(rawPre)?rawPre:`- ${rawPre.trimStart()}`;return`${pref}${String(preset.body||'').trim()}\n${preset.suffix}`;}
function buildFullMemRuleForWb(storyId='',presetOverride=null){const base=buildMemOutputDirectiveText(presetOverride);const sid=String(storyId||getActiveStoryContext()?.storyId||'').trim();const rec=sid?memZoneCfg.banOriginalByStory?.[sid]:null;if(rec&&rec.enabled){const words=parseBanKeywordsList(rec.keywords);if(words.length)return`${base}\n\n- 严禁输出${words.map((w)=>`「${w}」`).join('、')}及其相关内容。`;}
return base;}
const MEM_ARCHIVED_MARK_RE=/\[(?:已归档|当前记忆已填入(?:世界书|人设|面具))\]/;function memNormKey(str){return String(str||'').replace(/[\s，。、,.:：;；\-—_*•·\[\]【】()（）"'“”‘’]/g,'').trim().toLowerCase();}
function isEmptyMemPlaceholder(str){const s=String(str||'').replace(/[\s，。、,.:：;；\-—_*•·\[\]【】()（）]/g,'').trim();return!s||/^(?:无|暂无|无记忆|暂无记忆|空|略|none|null|na|已归档|当前记忆已填入世界书|记忆已归档)$/i.test(s);}
function cleanMemItemLine(raw){let s=String(raw||'').trim();if(!s)return'';s=s.replace(/^(?:[-*•·]\s*)?(?:\[\s*(?:回忆)?\d+\s*\]|\d+[.、)）])\s*[:：]?\s*/,'').trim();return(!s||isEmptyMemPlaceholder(s))?'':s;}
function memUniqueLines(arr){const out=[],seen=new Set();for(const raw of(arr||[])){const s=String(raw||'').trim();if(!s||isEmptyMemPlaceholder(s))continue;const k=memNormKey(s);if(!k||seen.has(k))continue;seen.add(k);out.push(s);}
return out;}
function formatCmPlain(val){if(Array.isArray(val))return val.map(cleanMemItemLine).filter(Boolean).join('\n').trim();const raw=String(val||'').replace(/\r\n/g,'\n').trim();return(!raw||isEmptyMemPlaceholder(raw))?'':raw.split('\n').map(cleanMemItemLine).filter(Boolean).join('\n').trim();}
function cmToLines(cmStr){const p=formatCmPlain(cmStr);return p?p.split('\n').map(cleanMemItemLine).filter(Boolean):[];}
function numberMemLines(arr){const list=memUniqueLines(arr);return list.length?list.map((t,i)=>`[${i+1}] ${t}`).join('\n'):'';}
function parseEditorTierLines(raw){const s=String(raw||'').replace(/\r\n/g,'\n').trim();return(!s||isEmptyMemPlaceholder(s))?[]:memUniqueLines(s.split('\n').map(cleanMemItemLine).filter(Boolean));}
function parseMemSectionItems(rawSec,single=false){const raw=String(rawSec||'').replace(/\r\n/g,'\n').trim();if(!raw||isEmptyMemPlaceholder(raw))return[];const lines=raw.replace(/\s+(?=\[\d+\]\s*)/g,'\n').split('\n').map((l)=>l.trim()).filter(Boolean);if(single){const j=lines.map(cleanMemItemLine).filter(Boolean).join(' ');return j?[j]:[];}
const items=[];for(const ln of lines){const cleaned=cleanMemItemLine(ln);if(!cleaned)continue;if(/^(?:[-*•·]\s*)?(?:\[\d+\]|\d+[.、)）])/.test(ln)||!items.length)items.push(cleaned);else items[items.length-1]+=' '+cleaned;}
return memUniqueLines(items);}
const MEM_OPEN_TAG_RE=/(?:\*{1,2}|_{1,2})?(?:【\s*(?:记忆区|记忆池)\s*】|<\s*(?:记忆区|记忆池)\s*>|\[\s*(?:记忆区|记忆池)\s*\])(?:\*{1,2}|_{1,2})?/;const MEM_CLOSE_TAG_RE=/(?:\*{1,2}|_{1,2})?(?:【\s*\/\s*(?:记忆区|记忆池)\s*】|<\s*\/\s*(?:记忆区|记忆池)\s*>|\[\s*\/\s*(?:记忆区|记忆池)\s*\])(?:\*{1,2}|_{1,2})?/;const MEM_CLOSED_BLOCK_RE=/(?:\*{1,2}|_{1,2})?(?:【\s*(?:记忆区|记忆池)\s*】|<\s*(?:记忆区|记忆池)\s*>|\[\s*(?:记忆区|记忆池)\s*\])(?:\*{1,2}|_{1,2})?([\s\S]*?)(?:\*{1,2}|_{1,2})?(?:【\s*\/\s*(?:记忆区|记忆池)\s*】|<\s*\/\s*(?:记忆区|记忆池)\s*>|\[\s*\/\s*(?:记忆区|记忆池)\s*\])(?:\*{1,2}|_{1,2})?/g;function locateMemoryBlockRangeInAiText(rawText){const text=String(rawText||'').replace(/\r\n/g,'\n');if(!text)return null;MEM_CLOSED_BLOCK_RE.lastIndex=0;let lastMatch=null,m;while((m=MEM_CLOSED_BLOCK_RE.exec(text))!==null)lastMatch=m;if(lastMatch)return{start:lastMatch.index,end:lastMatch.index+lastMatch[0].length,inner:lastMatch[1],rawBlock:lastMatch[0],closed:true};const openMatch=text.match(/(?:\*{1,2}|_{1,2})?(?:【\s*(?:记忆区|记忆池)\s*】|<\s*(?:记忆区|记忆池)\s*>)(?:\*{1,2}|_{1,2})?([\s\S]*)$/);if(openMatch){let inner=openMatch[1],endPos=text.length;const stIdx=inner.indexOf('<state>');if(stIdx>=0){endPos=openMatch.index+(openMatch[0].length-inner.length)+stIdx;inner=inner.slice(0,stIdx);}
return{start:openMatch.index,end:endPos,inner,rawBlock:text.slice(openMatch.index,endPos),closed:false};}
const openBracket=text.match(/(?:\*{1,2}|_{1,2})?\[\s*(?:记忆区|记忆池)\s*\](?:\*{1,2}|_{1,2})?([\s\S]*)$/);if(openBracket&&/【\s*(?:永久记忆|长期记忆|短期记忆|当前记忆)\s*】/.test(openBracket[1])){let inner=openBracket[1],endPos=text.length;const stIdx=inner.indexOf('<state>');if(stIdx>=0){endPos=openBracket.index+(openBracket[0].length-inner.length)+stIdx;inner=inner.slice(0,stIdx);}
return{start:openBracket.index,end:endPos,inner,rawBlock:text.slice(openBracket.index,endPos),closed:false};}
return null;}
function parseMemoryBlockFromText(rawText){const loc=locateMemoryBlockRangeInAiText(rawText);if(!loc)return{found:false,closed:false,hasFullWrittenSections:false,archivedPm:false,archivedLtm:false,pm:[],ltm:[],stm:[],cm:[],loc:null};const body=String(loc.inner||'').replace(/\r\n/g,'\n');const secRe=/【\s*(永久记忆|长期记忆|短期记忆|当前记忆)\s*】\s*[:：]?/g;const markers=[];let sm;while((sm=secRe.exec(body))!==null)markers.push({key:sm[1],start:sm.index,contentStart:sm.index+sm[0].length});const seenKeys=new Set(markers.map((x)=>x.key));const hasFullWrittenSections=Boolean((seenKeys.has('长期记忆')&&seenKeys.has('短期记忆')&&seenKeys.has('当前记忆'))||MEM_ARCHIVED_MARK_RE.test(body));const out={found:true,closed:loc.closed,hasFullWrittenSections,archivedPm:false,archivedLtm:false,pm:[],ltm:[],stm:[],cm:[],loc};if(!markers.length){out.cm=parseMemSectionItems(body,true);return out;}
for(let i=0;i<markers.length;i++){const cur=markers[i];const seg=body.slice(cur.contentStart,i+1<markers.length?markers[i+1].start:body.length).trim();if(cur.key==='永久记忆'){out.pm=parseMemSectionItems(seg,false);if(!out.pm.length&&MEM_ARCHIVED_MARK_RE.test(seg))out.archivedPm=true;}
else if(cur.key==='长期记忆'){out.ltm=parseMemSectionItems(seg,false);if(!out.ltm.length&&MEM_ARCHIVED_MARK_RE.test(seg))out.archivedLtm=true;}
else if(cur.key==='短期记忆')out.stm=parseMemSectionItems(seg,false);else if(cur.key==='当前记忆')out.cm=parseMemSectionItems(seg,true);}
return out;}
function formatFullMemoryInner(memory,clearedKey='',enablePm=memZoneCfg.enablePermanent){const pm=memUniqueLines(memory.pm||[]),ltm=memUniqueLines(memory.ltm||[]),stm=memUniqueLines(memory.stm||[]),cm=formatCmPlain(memory.cm||'');const pmC=pm.length===0&&(String(clearedKey).includes('pm')||memory.archivedPm);const ltmC=ltm.length===0&&(String(clearedKey).includes('ltm')||memory.archivedLtm);const parts=[];if(enablePm||pm.length>0||pmC)parts.push('【永久记忆】\n'+(numberMemLines(pm)||(pmC?'[已归档]':'无')));parts.push('【长期记忆】\n'+(numberMemLines(ltm)||(ltmC?'[已归档]':'无')));parts.push('【短期记忆】\n'+(numberMemLines(stm)||'无'));parts.push('【当前记忆】\n'+(cm||'无'));return parts.join('\n');}
function buildFullMemoryAiContentSafe(beforeRaw,memory,clearedKey='',enablePm=memZoneCfg.enablePermanent){const text=String(beforeRaw||'').replace(/\r\n/g,'\n');const block=`【记忆区】\n${formatFullMemoryInner(memory,clearedKey,enablePm)}\n【/记忆区】`;const stStart=text.lastIndexOf('<state>');const stEndTag=stStart>=0?text.indexOf('</state>',stStart):-1;const stEnd=stEndTag>=0?stEndTag+'</state>'.length:-1;let cleaned=text;const loc=locateMemoryBlockRangeInAiText(text);if(loc){const insideState=stStart>=0&&stEnd>stStart&&loc.start>=stStart&&loc.end<=stEnd;if(!insideState){const head=text.slice(0,loc.start).replace(/[ \t]+$/,'').replace(/\n+$/,'');const tail=text.slice(loc.end).replace(/^\n+/,'');cleaned=head&&tail?`${head}\n\n${tail}`:(head||tail);}}
const base=cleaned.trimEnd();return base?`${base}\n\n${block}`:block;}
function replaceSnippetOutsideState(rawMsg,pastedText){const raw=String(rawMsg??'').replace(/\r\n/g,'\n');const clean=String(pastedText??'').replace(/\r\n/g,'\n').trim();if(!clean)return{ok:false,text:raw,reason:'粘贴内容为空'};const stStart=raw.lastIndexOf('<state>'),stEnd=stStart>=0?raw.indexOf('</state>',stStart):-1;const safe=(next)=>!(stStart>=0&&stEnd>stStart&&(!next.includes('<state>')||!next.includes('</state>')));const idx=raw.lastIndexOf(clean);if(idx>=0){const next=raw.slice(0,idx)+'[记忆已归档]'+raw.slice(idx+clean.length);return safe(next)?{ok:true,text:next}:{ok:false,text:raw,reason:'选区跨越状态栏标签，已跳过替换'};}
const lines=clean.split('\n').map((l)=>l.trim()).filter((l)=>l.length>=2);if(lines.length){try{const re=new RegExp(lines.map((l)=>l.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'\\s+')).join('[\\s\\S]{0,160}?'),'g');let last=null,hit;while((hit=re.exec(raw)))last=hit;if(last){const next=raw.slice(0,last.index)+'[记忆已归档]'+raw.slice(last.index+last[0].length);return safe(next)?{ok:true,text:next}:{ok:false,text:raw,reason:'选区跨越状态栏标签，已跳过替换'};}}catch(_){}}
return{ok:false,text:raw,reason:'未在最新 AI 回复原文中定位到该片段'};}
function computeStateFromRecords(records,STM_LIMIT,LTM_LIMIT,enablePm){if(!Array.isArray(records)||!records.length)return{hasMemory:false,cm:'',stm:[],ltm:[],pm:[],latestRecord:null,needsWriteBack:false};const latestRecord=records[records.length-1];if(latestRecord.isConfirmed){return{hasMemory:true,cm:formatCmPlain(latestRecord.parsed.cm),stm:memUniqueLines(latestRecord.parsed.stm),ltm:memUniqueLines(latestRecord.parsed.ltm),pm:memUniqueLines(latestRecord.parsed.pm),latestRecord,needsWriteBack:false};}
let baseIdx=-1;for(let i=records.length-2;i>=0;i--){if(records[i].isConfirmed){baseIdx=i;break;}}
let baseStm=[],baseLtm=[],basePm=[];if(baseIdx>=0){const b=records[baseIdx].parsed;baseStm=memUniqueLines(b.stm);baseLtm=memUniqueLines(b.ltm);basePm=memUniqueLines(b.pm);for(let i=baseIdx;i<records.length-1;i++){const step=cmToLines(records[i].parsed.cm);if(step.length)baseStm=memUniqueLines([...baseStm,...step]);}}else{const prior=[];for(let i=0;i<records.length-1;i++)prior.push(...cmToLines(records[i].parsed.cm));baseStm=memUniqueLines([...prior,...memUniqueLines(latestRecord.parsed.stm)]);baseLtm=memUniqueLines(latestRecord.parsed.ltm);basePm=memUniqueLines(latestRecord.parsed.pm);}
const aiLtm=memUniqueLines(latestRecord.parsed.ltm),exLtm=new Set(baseLtm.map(memNormKey));const newLtm=aiLtm.filter((t)=>memNormKey(t).length>=2&&!exLtm.has(memNormKey(t)));if(baseStm.length>=STM_LIMIT&&newLtm.length){baseLtm=memUniqueLines([...baseLtm,newLtm[0]]);baseStm=baseStm.slice(STM_LIMIT);}
const aiPm=memUniqueLines(latestRecord.parsed.pm),exPm=new Set(basePm.map(memNormKey));const newPm=aiPm.filter((t)=>memNormKey(t).length>=2&&!exPm.has(memNormKey(t)));if(enablePm&&baseLtm.length>=LTM_LIMIT&&newPm.length){basePm=memUniqueLines([...basePm,newPm[0]]);baseLtm=baseLtm.slice(LTM_LIMIT);}
return{hasMemory:true,cm:formatCmPlain(latestRecord.parsed.cm),stm:baseStm,ltm:baseLtm,pm:basePm,latestRecord,needsWriteBack:true};}
function snapshotMemDraft(){return{cm:formatCmPlain(memRuntime.draft.cm),stm:memUniqueLines(memRuntime.draft.stm),ltm:memUniqueLines(memRuntime.draft.ltm),pm:memUniqueLines(memRuntime.draft.pm)};}
function formatCountSummaryLine(snap){const N=Math.max(3,Number(memZoneCfg.shortThreshold)||10),M=Math.max(3,Number(memZoneCfg.longThreshold)||10);const parts=[`短期 ${snap.stm.length}/${N}${snap.stm.length>=N?'(满)':''}`,memZoneCfg.enablePermanent?`长期 ${snap.ltm.length}/${M}${snap.ltm.length>=M?'(满)':''}`:`长期 ${snap.ltm.length}条`];if(memZoneCfg.enablePermanent||snap.pm.length>0)parts.push(`永久 ${snap.pm.length}条`);return parts.join(' · ');}
function buildArchiveInstructionIfNeeded(snap){const N=Math.max(3,Number(memZoneCfg.shortThreshold)||10),M=Math.max(3,Number(memZoneCfg.longThreshold)||10),preset=getCurrentMemPreset();if(snap.stm.length>=N){const nextIdx=snap.ltm.length+1,body=String(preset.shortArchiveBody||DEFAULT_SHORT_ARCHIVE_BODY).trim();const rule=`${body}。${LOCKED_SHORT_ARCHIVE_TAIL}`.replace(/\{\{\s*nextIndex\s*\}\}/gi,String(nextIdx)).replace(/\{\{\s*N\s*\}\}/g,String(N));return`【重要指令：短期记忆归档】\n检测到“短期记忆”已满 ${N} 条，请直接读取上下文最新一条【记忆区】中【短期记忆】的 [1] 至 [${N}] 条，并在本轮回复的【记忆区】中严格执行：\n1. 【当前记忆】：正常输出本轮最新的 1 条当前记忆（无编号）。\n2. 【长期记忆】：将最新一条【记忆区】中【短期记忆】的 [1] 至 [${N}] 条合并归纳为 1 条长期记忆：${rule}\n3. 【短期记忆】：无需输出。`;}
if(memZoneCfg.enablePermanent&&snap.ltm.length>=M){const nextIdx=snap.pm.length+1,body=String(preset.longArchiveBody||DEFAULT_LONG_ARCHIVE_BODY).trim();const rule=`${body}。${LOCKED_LONG_ARCHIVE_TAIL}`.replace(/\{\{\s*nextIndex\s*\}\}/gi,String(nextIdx)).replace(/\{\{\s*M\s*\}\}/g,String(M));return`【重要指令：长期记忆归档】\n检测到“长期记忆”已满 ${M} 条，请直接读取上下文最新一条【记忆区】中【长期记忆】的 [1] 至 [${M}] 条，并在本轮回复的【记忆区】中严格执行：\n1. 【当前记忆】：正常输出本轮最新的 1 条当前记忆（无编号）。\n2. 【永久记忆】：将最新一条【记忆区】中【长期记忆】的 [1] 至 [${M}] 条合并归纳为 1 条永久记忆：${rule}\n3. 【长期记忆】【短期记忆】：无需输出。`;}
return'';}
async function applyOfficialMemoryOffAnd3Rounds(storyId='',silent=false){const sid=String(storyId||getActiveStoryContext()?.storyId||'').trim();if(!sid){if(!silent)showToast('请先进入角色对话页','warn');return false;}
try{const info=await apiGetOfficialMemInfo(sid);if(!info||typeof info!=='object')throw new Error('未获取到官方记忆配置');if(info.open===false&&Number(info.losslessMemory)===3){if(!silent)showToast('当前已是「官方记忆关闭 + 无损 3 轮」','ok');return true;}
await apiSetOfficialMemConfig({...info,open:false,losslessMemory:3,storyId:Number(sid)});if(!silent)showToast('已关闭官方记忆并设为无损 3 轮','ok');return true;}catch(err){if(!silent)showToast(`设置失败：${err?.message||err}`,'err');return false;}}
async function resolveLiveBoundWb(storyId,force=false){const sid=String(storyId||getActiveStoryContext()?.storyId||'').trim();if(!sid)return{wbNo:'',wbName:''};if(!force&&memRuntime.wbCacheSid===sid&&(Date.now()-memRuntime.wbCacheTs)<5000&&memRuntime.boundWbNo){return{wbNo:memRuntime.boundWbNo,wbName:memRuntime.boundWbName};}
if(!force&&memRuntime.wbResolvePromise&&memRuntime.wbCacheSid===sid){return memRuntime.wbResolvePromise;}
memRuntime.wbCacheSid=sid;const p=(async()=>{try{const st=await apiGetChatSetting(sid);const wbNo=String(st?.runtimeWorldbookNo||'').trim();let wbName='';if(wbNo){const cachedName=state.wbList.find((x)=>String(x.wbNo)===wbNo)?.name||'';if(cachedName)wbName=cachedName;else{const rt=await apiGetRuntimeWbSummary(sid).catch(()=>null);wbName=String(rt?.name||`世界书 ${wbNo.slice(-6)}`);}}
memRuntime.boundWbNo=wbNo;memRuntime.boundWbName=wbName;memRuntime.wbCacheSid=sid;memRuntime.wbCacheTs=Date.now();state.wbCurrentStoryWbNo=wbNo;state.wbCurrentStoryWbName=wbName;return{wbNo,wbName};}catch(_){return{wbNo:memRuntime.boundWbNo,wbName:memRuntime.boundWbName};}finally{if(memRuntime.wbResolvePromise===p)memRuntime.wbResolvePromise=null;}})();memRuntime.wbResolvePromise=p;return p;}
async function mutateBoundWorldbookDirect(wbNo,mutatorFn,snapshotReason='记忆区自动更新'){if(!wbNo)throw new Error('当前对话未绑定世界书，请先绑定任意一本世界书');const detail=await apiGetWorldbookDetail(wbNo);const book=normalizeWbBook(detail);pushWbLocalSnapshot(detail,snapshotReason);if(mutatorFn(book)===false)return{changed:false,book};applyCapacityGuardToBook(book,state.wbAutoGuard);await apiSaveWorldbook(buildWbSavePayload(book));state.wbDetailCache.set(wbNo,book);return{changed:true,book};}
async function syncMemOutputEntryToBoundWb(storyId,shouldEnable,silent=false){const sid=String(storyId||getActiveStoryContext()?.storyId||'').trim();if(!sid)return{ok:false};try{const{wbNo}=await resolveLiveBoundWb(sid);if(!wbNo){if(!silent)showPortalToast('当前对话未绑定世界书，请先在网页中绑定任意一本世界书','warn');return{ok:false};}
const desired=buildFullMemRuleForWb(sid);const res=await mutateBoundWorldbookDirect(wbNo,(book)=>{const idx=book.entries.findIndex((e)=>e.name===WB_ENTRY_MEM_CMD||e.name==='【小助手】记忆区输出与屏蔽指令');if(!shouldEnable){if(idx===-1||!book.entries[idx].enabled)return false;book.entries[idx].enabled=false;return true;}
if(idx>=0){const cur=book.entries[idx];if(cur.name===WB_ENTRY_MEM_CMD&&cur.enabled&&cur.content.trim()===desired.trim()&&cur.position===2&&cur.depth===1&&cur.priority===30)return false;Object.assign(cur,{name:WB_ENTRY_MEM_CMD,content:desired,type:0,position:2,depth:1,role:0,priority:30,probability:100,preventRecursion:true,excludeRecursion:true,enabled:true});if(idx>0){book.entries.splice(idx,1);book.entries.unshift(cur);}
return true;}
book.entries.unshift(normalizeWbEntry({uid:book.entries.reduce((m,e)=>Math.max(m,e.uid||0),0)+1,name:WB_ENTRY_MEM_CMD,content:desired,type:0,position:2,depth:1,role:0,priority:30,probability:100,preventRecursion:true,excludeRecursion:true,enabled:true,},0));return true;},shouldEnable?'注入记忆区输出指令':'关闭记忆区输出指令');if(!silent&&res.changed){showPortalToast(shouldEnable?`已向世界书「${res.book.name}」写入记忆指令`:`已关闭世界书「${res.book.name}」中的记忆指令`,'ok');}
return{ok:true,changed:res.changed};}catch(err){if(!silent)showPortalToast(`同步记忆指令失败：${err?.message||err}`,'warn');return{ok:false};}}
async function setDynamicArchiveEntryInBoundWb(storyId,enabledFlag,directiveText=''){const sid=String(storyId||getActiveStoryContext()?.storyId||'').trim();if(!sid)return false;try{const{wbNo}=await resolveLiveBoundWb(sid);if(!wbNo)return false;const res=await mutateBoundWorldbookDirect(wbNo,(book)=>{const idx=book.entries.findIndex((e)=>e.name===WB_ENTRY_MEM_ARCHIVE||e.name==='【小助手】临时记忆归档指令');if(!enabledFlag){if(idx===-1||!book.entries[idx].enabled)return false;book.entries[idx].enabled=false;return true;}
if(idx>=0){const cur=book.entries[idx];if(cur.name===WB_ENTRY_MEM_ARCHIVE&&cur.enabled&&cur.content.trim()===directiveText.trim())return false;Object.assign(cur,{name:WB_ENTRY_MEM_ARCHIVE,content:directiveText,type:0,position:2,depth:0,role:0,priority:100,probability:100,preventRecursion:true,excludeRecursion:true,enabled:true});if(idx>0){book.entries.splice(idx,1);book.entries.unshift(cur);}
return true;}
book.entries.unshift(normalizeWbEntry({uid:book.entries.reduce((m,e)=>Math.max(m,e.uid||0),0)+1,name:WB_ENTRY_MEM_ARCHIVE,content:directiveText,type:0,position:2,depth:0,role:0,priority:100,probability:100,preventRecursion:true,excludeRecursion:true,enabled:true,},0));return true;},enabledFlag?'开启临时归档指令':'关闭临时归档指令');memRuntime.autoArchiveOn=Boolean(enabledFlag);return res.changed;}catch(_){return false;}}
function formatNumberedMemoryLine(num,text){const clean=String(text||'').trim();const st=memZoneCfg.numberingStyle||'star_zh';if(st==='star_en')return`* [回忆${num}]: ${clean}`;if(st==='bracket')return`[${num}] ${clean}`;if(st==='custom')return String(memZoneCfg.customNumberingTpl||'* [回忆{{n}}]：{{text}}').replace(/\{\{\s*n\s*\}\}/gi,String(num)).replace(/\{\{\s*text\s*\}\}/gi,clean);return`* [回忆${num}]：${clean}`;}
function detectMaxMemoryIndexInText(rawText){let maxIdx=0;const re=/\[\s*(?:回忆)?(\d+)\s*\]/g;let m;while((m=re.exec(String(rawText||'')))!==null){const n=Number(m[1]);if(Number.isFinite(n)&&n>maxIdx&&n<99999)maxIdx=n;}
return maxIdx;}
async function appendHistoryMemoryToWb(wbNo,appendText){const add=String(appendText||'').replace(/\r\n/g,'\n').trim();if(!add)throw new Error('待写入内容为空');const header='## 历史回忆总结\n按时间顺序记录已发生的前序剧情，与【短期记忆】衔接，承接其中的因果、信息差与关系进度：';return mutateBoundWorldbookDirect(wbNo,(book)=>{const idx=book.entries.findIndex((e)=>e.name===WB_ENTRY_MEM_HISTORY||/历史回忆总结/.test(String(e.name||'')));if(idx>=0){const cur=book.entries[idx];const prev=String(cur.content||'').replace(/\r\n/g,'\n').trim();if(cur.name==='【小助手】历史回忆总结')cur.name=WB_ENTRY_MEM_HISTORY;cur.content=prev?`${prev}\n${add}`:`${header}\n${add}`;cur.enabled=true;return true;}
book.entries.push(normalizeWbEntry({uid:book.entries.reduce((m,e)=>Math.max(m,e.uid||0),0)+1,name:WB_ENTRY_MEM_HISTORY,content:`${header}\n${add}`,type:0,position:2,depth:4,role:0,priority:10,probability:100,preventRecursion:true,excludeRecursion:true,enabled:true,},book.entries.length));return true;},'追加写入历史回忆总结');}
async function fetchActiveAiMessages(storyId){const groups=await apiGetMessageList(storyId,40);if(!Array.isArray(groups))return[];const chrono=groups.slice().reverse();const out=[];for(const g of chrono){if(Number(g?.role)!==2)continue;const list=Array.isArray(g.messages)?g.messages:[];const picked=list.find((x)=>Number(x.active)===1)||list[0];if(picked&&picked.messageId){out.push({id:String(picked.messageId),rawText:String(picked.message||''),complete:picked.complete!==false,});}}
return out;}
async function apiSaveMessageWithRetry(messageId,message){const waits=[2400,3800];for(let attempt=0;attempt<=waits.length;attempt++){try{return await apiSaveMessage(messageId,message);}catch(err){const msg=String(err?.message||err);const isFreq=/频繁|too many|rate|429/i.test(msg);if(isFreq&&attempt<waits.length){memRuntime.statusText=`接口冷却中，${(waits[attempt]/1000).toFixed(1)} 秒后自动重试写回...`;if(memRuntime.panelOpen)updateMemPanelStatusLineOnly();await sleep(waits[attempt]);continue;}
throw err;}}}
function updateMemPanelStatusLineOnly(){const stEl=memRuntime.portalShadow?.querySelector('[data-pstatus]');if(stEl)stEl.textContent=memRuntime.statusText;}
async function hydrateCurrentChatMemoryState(ctx,opts={}){const c=ctx||getActiveStoryContext();if(!c?.storyId)return null;const sid=c.storyId;memRuntime.activeStoryId=sid;if(!opts.skipWbCheck)await resolveLiveBoundWb(sid);if(getEffectiveMemMode(sid)!=='memory'){if(memRuntime.panelOpen)renderMemPortalFabAndPanel();return null;}
try{const aiMsgs=await fetchActiveAiMessages(sid);const records=[];for(let i=0;i<aiMsgs.length;i++){const m=aiMsgs[i],parsed=parseMemoryBlockFromText(m.rawText);if(!parsed.found)continue;const isLast=i===aiMsgs.length-1,blockRaw=parsed.loc?parsed.loc.rawBlock:m.rawText,blockNorm=memNormKey(blockRaw);const saved=memRuntime.writtenRecordMap.get(m.id);let isConfirmed=false;if(saved&&saved.normBlockText===blockNorm)isConfirmed=true;else if(isLast&&memRuntime.freshUnwrittenMap.get(m.id)===blockNorm)isConfirmed=false;else if(parsed.hasFullWrittenSections)isConfirmed=isLast||Boolean(parsed.pm.length||parsed.ltm.length||parsed.stm.length||MEM_ARCHIVED_MARK_RE.test(blockRaw));records.push({id:m.id,rawText:m.rawText,parsed,isConfirmed,isLastAiMessage:isLast,complete:m.complete});}
const N=Math.max(3,Number(memZoneCfg.shortThreshold)||10),M=Math.max(3,Number(memZoneCfg.longThreshold)||10);const computed=computeStateFromRecords(records,N,M,Boolean(memZoneCfg.enablePermanent));const sig=records.length?records.map((r)=>`${r.id}:${r.isConfirmed?'C':'U'}:${memNormKey(r.parsed.loc?.rawBlock||r.rawText)}`).join('||'):'empty';computed.signature=sig;computed.recordCount=records.length;const sigChanged=sig!==memRuntime.currentState.signature;memRuntime.currentState=computed;if(opts.forceResetDirty||sigChanged||!memRuntime.dirtyDraft){memRuntime.draft={cm:computed.cm||'',stm:(computed.stm||[]).slice(),ltm:(computed.ltm||[]).slice(),pm:(computed.pm||[]).slice()};memRuntime.dirtyDraft=false;memRuntime.clearedMaskKey='';}
const snap=snapshotMemDraft();memRuntime.statusText=!computed.hasMemory?(memRuntime.boundWbNo?'等待 AI 输出【记忆区】。':'当前对话未绑定世界书，请先绑定任意一本世界书。'):(computed.needsWriteBack?`已捕获最新记忆，待写回（${formatCountSummaryLine(snap)}）`:`已同步最新记忆（${formatCountSummaryLine(snap)}）`);updateMemPendingIndicators();if(memRuntime.panelOpen)renderMemPortalFabAndPanel();schedulePurifyChatBubbles(120);if(opts.allowDynamicArchive&&memRuntime.boundWbNo){const archTxt=buildArchiveInstructionIfNeeded(snap);if(archTxt)void setDynamicArchiveEntryInBoundWb(sid,true,archTxt).then((ch)=>{if(ch)showPortalToast('记忆条数已满，已自动开启世界书临时归档条目','ok');});else if(memRuntime.autoArchiveOn)void setDynamicArchiveEntryInBoundWb(sid,false,'');}
if(opts.allowCountdownPop&&computed.hasMemory&&computed.cm&&computed.needsWriteBack){const latestRec=computed.latestRecord;const latestId=latestRec?.id||'',lastAi=aiMsgs.length?aiMsgs[aiMsgs.length-1]:null;if(lastAi&&lastAi.complete!==false&&(!opts.requireLastAiHasMem||(latestId&&latestId===lastAi.id))){const popSig=`${latestId}::${memNormKey(computed.cm)}`;if(popSig!==memRuntime.lastShownPopSig){memRuntime.lastShownPopSig=popSig;if(!memRuntime.panelOpen){showMemCountdownBubble(computed.cm,latestId);}else if(memZoneCfg.autoWrite&&!memRuntime.isStreaming&&!memRuntime.beforeSendInFlight){clearTimeout(memRuntime.panelAutoWriteTimer);memRuntime.statusText='已捕获本轮记忆，2 秒后自动写回...';updateMemPanelStatusLineOnly();memRuntime.panelAutoWriteTimer=setTimeout(()=>{memRuntime.panelAutoWriteTimer=0;if(memZoneCfg.autoWrite&&!memRuntime.isStreaming&&!memRuntime.beforeSendInFlight&&memRuntime.currentState.needsWriteBack){void writeFullMemoryToLatestAiRow(memRuntime.currentState.latestRecord,snapshotMemDraft());}},2200);}}}}
return computed;}catch(err){addDiagLog('warn','读取对话记忆失败',err?.message||String(err));return null;}}
async function writeFullMemoryToLatestAiRow(targetRecord,memorySnap,opts={}){if(memRuntime.writePromise)return memRuntime.writePromise;const ctx=getActiveStoryContext();if(!ctx?.storyId)return{ok:false,reason:'当前不在对话页'};if(memRuntime.isStreaming)return{ok:false,reason:'回复生成中暂停写回'};const snap={cm:formatCmPlain(memorySnap.cm),stm:memUniqueLines(memorySnap.stm),ltm:memUniqueLines(memorySnap.ltm),pm:memUniqueLines(memorySnap.pm)};const clearedKey=opts.clearedMaskKey??memRuntime.clearedMaskKey??'';if(!opts.allowEmpty&&!snap.cm&&!snap.stm.length&&!snap.ltm.length&&!snap.pm.length&&!clearedKey)return{ok:false,reason:'空记忆保护已拦截'};const task=(async()=>{setMemFabBusy(true);try{const sinceSettle=Date.now()-(memRuntime.lastStreamSettledAt||0);if(!opts.skipCooldown&&memRuntime.lastStreamSettledAt&&sinceSettle>=0&&sinceSettle<1600){await sleep(1600-sinceSettle);}
const aiMsgs=await fetchActiveAiMessages(ctx.storyId);const lastAi=aiMsgs.length?aiMsgs[aiMsgs.length-1]:null;if(!lastAi)return{ok:false,reason:'未找到最新 AI 回复'};const targetMsg=aiMsgs.find((m)=>m.id===(targetRecord?.id||lastAi.id))||lastAi;const nextText=buildFullMemoryAiContentSafe(targetMsg.rawText,snap,clearedKey,Boolean(memZoneCfg.enablePermanent));if(nextText!==targetMsg.rawText)await apiSaveMessageWithRetry(targetMsg.id,nextText);const parsedAfter=parseMemoryBlockFromText(nextText);const writtenBody=formatFullMemoryInner(snap,clearedKey,Boolean(memZoneCfg.enablePermanent));memRuntime.lastWrittenBlockBody=writtenBody;memRuntime.freshUnwrittenMap.delete(targetMsg.id);memRuntime.writtenRecordMap.set(targetMsg.id,{normBlockText:memNormKey(parsedAfter.loc?.rawBlock||nextText)});memRuntime.currentState={...memRuntime.currentState,hasMemory:true,cm:snap.cm,stm:snap.stm,ltm:snap.ltm,pm:snap.pm,latestRecord:{id:targetMsg.id,rawText:nextText,parsed:parsedAfter,isConfirmed:true,isLastAiMessage:true},needsWriteBack:false,};memRuntime.draft={cm:snap.cm,stm:snap.stm.slice(),ltm:snap.ltm.slice(),pm:snap.pm.slice()};memRuntime.dirtyDraft=false;memRuntime.clearedMaskKey='';memRuntime.statusText=`已写回最新回复（${formatCountSummaryLine(snap)}）`;try{const folds=document.querySelectorAll('.lmh-mem-fold[data-lmh-mem-fold="1"] .lmh-mem-fold-body');if(folds.length)folds[folds.length-1].textContent=writtenBody;}catch(_){}
updateMemPendingIndicators();if(memRuntime.panelOpen)renderMemPortalFabAndPanel();return{ok:true,msgId:targetMsg.id};}catch(err){const reason=String(err?.message||err);memRuntime.statusText=`写回失败：${reason}`;if(memRuntime.panelOpen)updateMemPanelStatusLineOnly();return{ok:false,reason};}finally{setMemFabBusy(false);memRuntime.writePromise=null;}})();memRuntime.writePromise=task;return task;}
async function memZoneHandleBeforeSendGate(req){const release=()=>{try{W.postMessage({type:BRIDGE_EVENT_TYPE,kind:'chat_before_send_ok',reqId:req?.reqId},'*');}catch(_){}};try{const ctx=getActiveStoryContext();if(!ctx||!memZoneCfg.enabled){release();return;}
if(extrasRuntime.syncPromise){try{await extrasRuntime.syncPromise;}catch(_){}}
if(extrasRuntime.pendingOnceCleanup){extrasRuntime.pendingOnceCleanup=false;await syncQuickCmdEntryToBoundWb(ctx.storyId,{silent:true,reason:'发前清理残留单次指令'});}
if(getEffectiveMemMode(ctx.storyId)!=='memory'){release();return;}
memRuntime.beforeSendInFlight=true;clearTimeout(memRuntime.panelAutoWriteTimer);hideMemCountdownBubble();const needsFlush=Boolean((memZoneCfg.autoWrite&&memRuntime.currentState.needsWriteBack)||memRuntime.dirtyDraft);if(needsFlush&&memRuntime.currentState.latestRecord){await writeFullMemoryToLatestAiRow(memRuntime.currentState.latestRecord,snapshotMemDraft(),{skipCooldown:true});}
if(memRuntime.boundWbNo){const archTxt=buildArchiveInstructionIfNeeded(snapshotMemDraft());if(archTxt)await setDynamicArchiveEntryInBoundWb(ctx.storyId,true,archTxt);}}catch(_){}
finally{memRuntime.beforeSendInFlight=false;release();}}
function memZoneOnChatStarted(meta={}){onExtrasQuickCmdChatStarted(meta);if(typeof ancientTimeSetStreaming==='function')ancientTimeSetStreaming(true);const prevRec=memRuntime.currentState?.latestRecord;memRuntime.preTurnLastAiId=prevRec?.id||'';memRuntime.preTurnLastAiBlockNorm=prevRec?memNormKey(prevRec.parsed?.loc?.rawBlock||prevRec.rawText):'';memRuntime.isStreaming=true;memRuntime.settleInFlight=false;memRuntime.streamEpoch++;while(memRuntime.settleTimers.length)clearTimeout(memRuntime.settleTimers.pop());clearTimeout(memRuntime.streamSafetyTimer);clearTimeout(memRuntime.panelAutoWriteTimer);hideMemCountdownBubble();setMemFabBusy(true);memRuntime.streamSafetyTimer=setTimeout(()=>{if(memRuntime.isStreaming){memRuntime.isStreaming=false;memRuntime.lastStreamSettledAt=Date.now();setMemFabBusy(false);void hydrateCurrentChatMemoryState(getActiveStoryContext(),{forceResetDirty:true,allowCountdownPop:true,requireLastAiHasMem:true,allowDynamicArchive:true,skipWbCheck:true});}},90000);}
async function memZoneOnChatSettled(meta={}){clearTimeout(memRuntime.streamSafetyTimer);memRuntime.isStreaming=false;memRuntime.lastStreamSettledAt=Date.now();if(typeof ancientTimeSetStreaming==='function')ancientTimeSetStreaming(false);const ctx=getActiveStoryContext();if(!meta?.failed&&extrasRuntime.pendingOnceCleanup){void onExtrasQuickCmdChatSettled(meta);}
if(!ctx||!memZoneCfg.enabled||getEffectiveMemMode(ctx.storyId)!=='memory'||meta?.failed){setMemFabBusy(false);return;}
const myEpoch=memRuntime.streamEpoch;const wait=(ms)=>new Promise((r)=>memRuntime.settleTimers.push(setTimeout(r,ms)));const delays=[350,850,1400,2200,2800,3400];memRuntime.settleInFlight=true;setMemFabBusy(true);try{for(let i=0;i<delays.length;i++){await wait(delays[i]);if(memRuntime.isStreaming||memRuntime.streamEpoch!==myEpoch)return;const aiMsgs=await fetchActiveAiMessages(ctx.storyId);const lastAi=aiMsgs.length?aiMsgs[aiMsgs.length-1]:null;if(!lastAi||lastAi.complete===false)continue;const lp=parseMemoryBlockFromText(lastAi.rawText),lNorm=memNormKey(lp.loc?.rawBlock||lastAi.rawText);const isNew=!memRuntime.preTurnLastAiId||lastAi.id!==memRuntime.preTurnLastAiId||(meta.isRetalk&&lNorm!==memRuntime.preTurnLastAiBlockNorm);if(!isNew&&i<delays.length-1)continue;if(isNew&&!lp.found&&i<delays.length-1)continue;if(isNew&&lp.found){const saved=memRuntime.writtenRecordMap.get(lastAi.id);if(!(saved&&saved.normBlockText===lNorm))memRuntime.freshUnwrittenMap.set(lastAi.id,lNorm);}
await hydrateCurrentChatMemoryState(ctx,{forceResetDirty:true,allowCountdownPop:true,requireLastAiHasMem:true,allowDynamicArchive:true,skipWbCheck:true});break;}}finally{if(memRuntime.streamEpoch===myEpoch){memRuntime.settleInFlight=false;setMemFabBusy(false);}}}
function memZoneOnChatMutated(d){const ctx=getActiveStoryContext();if(typeof scheduleAncientTimeScan==='function'&&atRuntime.active&&!atRuntime.streaming){scheduleAncientTimeScan(520);}
if(!ctx||!memZoneCfg.enabled||memRuntime.isStreaming||memRuntime.busy||memRuntime.writePromise)return;const skipWb=Boolean(d?.action&&/message\/save|message\/slide/i.test(String(d.action)));setTimeout(()=>void hydrateCurrentChatMemoryState(ctx,{forceResetDirty:false,allowCountdownPop:false,skipWbCheck:skipWb}),500);}
function memZoneOnWorldbookChanged(){memRuntime.wbCacheTs=0;const ctx=getActiveStoryContext();if(ctx)void hydrateCurrentChatMemoryState(ctx,{forceResetDirty:false,allowCountdownPop:false,skipWbCheck:false});}
const PAGE_FOLD_STYLE_ID='lmh-mem-bubble-style-v3';const PAGE_FOLD_CSS=`
    [data-lmh-mem-hidden="1"] { display: none !important; }
    .lmh-mem-fold { display: block; width: 100%; margin: 10px 0 4px; border-radius: 10px; background: rgba(132,169,214,0.14); border: 1px solid rgba(164,198,236,0.36); overflow: hidden; font-size: 12px; line-height: 1.55; clear: both; }
    .lmh-mem-fold > summary { list-style: none; cursor: pointer; padding: 5px 10px; font-size: 11.5px; font-weight: 700; color: #9EC0E6; user-select: none; }
    .lmh-mem-fold > summary::-webkit-details-marker { display: none; }
    .lmh-mem-fold-body { padding: 6px 10px 8px; border-top: 1px dashed rgba(164,198,236,0.30); white-space: pre-wrap; word-break: break-word; font-size: 11.5px; }
  `;function restorePurifiedChatBubbles(){document.querySelectorAll('.lmh-mem-fold[data-lmh-mem-fold="1"]').forEach((el)=>el.remove());document.querySelectorAll('[data-lmh-mem-hidden="1"]').forEach((el)=>el.removeAttribute('data-lmh-mem-hidden'));}
function extractMemNodeRawText(el){if(!el)return'';let out='';const BLOCK=new Set(['DIV','P','LI','UL','OL','TR','BLOCKQUOTE','PRE','SECTION','ARTICLE','H1','H2','H3','H4','H5','H6']);const walk=(nd)=>{if(!nd)return;if(nd.nodeType===3){out+=nd.nodeValue||'';return;}
if(nd.nodeType!==1)return;if(nd.tagName==='SCRIPT'||nd.tagName==='STYLE')return;if(nd.getAttribute?.('data-lmh-mem-fold')==='1'||nd.classList?.contains('lmh-mem-fold'))return;if(nd.tagName==='BR'){out+='\n';return;}
const isBlk=BLOCK.has(nd.tagName);if(isBlk&&out&&!out.endsWith('\n'))out+='\n';for(const ch of nd.childNodes)walk(ch);if(isBlk&&out&&!out.endsWith('\n'))out+='\n';};walk(el);return out.replace(/\r\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();}
function findBlockElementForTextNode(node,stopRoot){let cur=node?.parentElement;while(cur&&cur!==stopRoot&&cur.parentElement&&cur.parentElement!==stopRoot){const tag=cur.tagName;if(tag==='P'||tag==='DIV'||tag==='PRE'||tag==='BLOCKQUOTE'||tag==='LI')return cur;cur=cur.parentElement;}
return node?.parentElement||null;}
function purifyChatBubblesLight(){const ctx=getActiveStoryContext();if(!ctx||!memZoneCfg.enabled||getEffectiveMemMode(ctx.storyId)!=='memory'||memRuntime.isStreaming){if(!memZoneCfg.enabled||(ctx&&getEffectiveMemMode(ctx.storyId)!=='memory'))restorePurifiedChatBubbles();return;}
if(!document.getElementById(PAGE_FOLD_STYLE_ID)){const st=document.createElement('style');st.id=PAGE_FOLD_STYLE_ID;st.textContent=PAGE_FOLD_CSS;(document.head||document.documentElement).appendChild(st);}
const container=document.querySelector('main')||document.querySelector('[class*="chat"], [class*="message"]');if(!container)return;if(memRuntime.domObserver&&memRuntime.observedNode!==container){try{memRuntime.domObserver.disconnect();memRuntime.domObserver.observe(container,{childList:true,subtree:true,characterData:true});memRuntime.observedNode=container;}catch(_){}}
memRuntime.purifyingNow=true;try{const hiddenByParent=new Map();container.querySelectorAll('[data-lmh-mem-hidden="1"]').forEach((el)=>{const p=el.parentElement;if(!p){el.removeAttribute('data-lmh-mem-hidden');return;}
if(!hiddenByParent.has(p))hiddenByParent.set(p,[]);hiddenByParent.get(p).push(el);});for(const[,els]of hiddenByParent.entries()){const joined=els.map((e)=>extractMemNodeRawText(e)).join('\n');if(!MEM_OPEN_TAG_RE.test(joined)){els.forEach((e)=>e.removeAttribute('data-lmh-mem-hidden'));}}
const hideOnly=memZoneCfg.displayMode==='hide';const tw=document.createTreeWalker(container,NodeFilter.SHOW_TEXT);const startBlocks=new Set();let node;while((node=tw.nextNode())){const val=node.nodeValue;if(!val||(!val.includes('记忆区')&&!val.includes('记忆池')))continue;if(!MEM_OPEN_TAG_RE.test(val))continue;const p=findBlockElementForTextNode(node,container);if(!p||p.closest('.lmh-mem-fold, #lmh-host, #lmh-mem-portal-host, #lmh-pv-portal, #lmh-ps-closed-host, #lmh-ps-portal-host, textarea, input'))continue;startBlocks.add(p);}
const openStartRe=/^(?:\*{1,2}|_{1,2})?(?:【\s*(?:记忆区|记忆池)\s*】|<\s*(?:记忆区|记忆池)\s*>|\[\s*(?:记忆区|记忆池)\s*\])(?:\*{1,2}|_{1,2})?/;const closeEndRe=/(?:\*{1,2}|_{1,2})?(?:【\s*\/\s*(?:记忆区|记忆池)\s*】|<\s*\/\s*(?:记忆区|记忆池)\s*>|\[\s*\/\s*(?:记忆区|记忆池)\s*\])(?:\*{1,2}|_{1,2})?$/;const startArr=[...startBlocks];let latestFoldBodyTxt='';for(const startEl of startArr){const parentBox=startEl.parentElement;if(!parentBox)continue;const firstTxt=extractMemNodeRawText(startEl);const rangeEls=[];let combinedTxt='';if(openStartRe.test(firstTxt)&&closeEndRe.test(firstTxt)){rangeEls.push(startEl);combinedTxt=firstTxt;}else if(openStartRe.test(firstTxt)){let cur=startEl,closed=false;const buf=[];for(let step=0;cur&&step<18;step++,cur=cur.nextElementSibling){if(cur.classList?.contains('lmh-mem-fold'))continue;const t=extractMemNodeRawText(cur);rangeEls.push(cur);buf.push(t);if(MEM_CLOSE_TAG_RE.test(t)){closed=true;break;}}
if(!closed)continue;combinedTxt=buf.join('\n');}else{continue;}
rangeEls.forEach((el)=>el.setAttribute('data-lmh-mem-hidden','1'));const cleanBody=combinedTxt.replace(openStartRe,'').replace(closeEndRe,'').trim();latestFoldBodyTxt=cleanBody;let foldEl=parentBox.querySelector(':scope > .lmh-mem-fold[data-lmh-mem-fold="1"]');if(hideOnly){if(foldEl)foldEl.remove();}else{if(!foldEl){foldEl=document.createElement('details');foldEl.className='lmh-mem-fold';foldEl.setAttribute('data-lmh-mem-fold','1');foldEl.innerHTML='<summary>▸ 记忆区 · 点击展开</summary><div class="lmh-mem-fold-body"></div>';parentBox.appendChild(foldEl);}else if(foldEl!==parentBox.lastElementChild){parentBox.appendChild(foldEl);}
const b=foldEl.querySelector('.lmh-mem-fold-body');const displayTxt=(startEl===startArr[startArr.length-1]&&memRuntime.lastWrittenBlockBody&&!memRuntime.currentState.needsWriteBack)?memRuntime.lastWrittenBlockBody:cleanBody;if(b&&b.textContent!==displayTxt)b.textContent=displayTxt;}}
container.querySelectorAll('.lmh-mem-fold[data-lmh-mem-fold="1"]').forEach((foldEl)=>{const p=foldEl.parentElement;if(!p||!p.querySelector(':scope > [data-lmh-mem-hidden="1"]'))foldEl.remove();});if(latestFoldBodyTxt&&!memRuntime.isStreaming&&!memRuntime.settleInFlight){const domSig=`${ctx.storyId}::${memNormKey(latestFoldBodyTxt)}`;if(domSig!==memRuntime.lastDomSeenMemSig){memRuntime.lastDomSeenMemSig=domSig;clearTimeout(memRuntime.domDetectTimer);memRuntime.domDetectTimer=setTimeout(()=>{memRuntime.domDetectTimer=0;if(!memRuntime.isStreaming&&!memRuntime.settleInFlight&&memZoneCfg.enabled&&getEffectiveMemMode()==='memory'){void hydrateCurrentChatMemoryState(getActiveStoryContext(),{forceResetDirty:false,allowCountdownPop:true,requireLastAiHasMem:true,allowDynamicArchive:true,skipWbCheck:true});}},900);}}}finally{memRuntime.purifyingNow=false;}}
function schedulePurifyChatBubbles(ms=320){clearTimeout(memRuntime.purifyTimer);memRuntime.purifyTimer=setTimeout(()=>{memRuntime.purifyTimer=0;purifyChatBubblesLight();},ms);}
function startMemBubbleObserver(){if(memRuntime.domObserver)return;memRuntime.domObserver=new MutationObserver((muts)=>{if(memRuntime.purifyingNow||memRuntime.isStreaming||!memZoneCfg.enabled||!getActiveStoryContext())return;for(const m of muts){if((m.addedNodes&&m.addedNodes.length)||m.type==='characterData'){schedulePurifyChatBubbles(360);return;}}});const target=document.querySelector('main')||document.body;if(target){memRuntime.observedNode=target;memRuntime.domObserver.observe(target,{childList:true,subtree:true,characterData:true});}}
function setMemZoneEnabled(flag){memZoneCfg.enabled=Boolean(flag);const ctx=getActiveStoryContext();if(!memZoneCfg.enabled){restorePurifiedChatBubbles();hideMemCountdownBubble();memRuntime.panelOpen=false;}
updateMemPortalVisibility();renderMemPortalFabAndPanel();if(uiReady&&(state.view==='home'||state.view==='memory'))renderAll();const seq=++memRuntime.modeSyncSeq;void(async()=>{await saveMemZoneCfgNow();if(!memZoneCfg.enabled||!ctx||seq!==memRuntime.modeSyncSeq)return;await resolveLiveBoundWb(ctx.storyId);if(seq!==memRuntime.modeSyncSeq)return;if(getEffectiveMemMode(ctx.storyId)==='memory'){await Promise.all([memZoneCfg.autoTakeoverOfficial?applyOfficialMemoryOffAnd3Rounds(ctx.storyId,true):Promise.resolve(),memRuntime.boundWbNo?syncMemOutputEntryToBoundWb(ctx.storyId,true,false):Promise.resolve(),hydrateCurrentChatMemoryState(ctx,{forceResetDirty:true,skipWbCheck:true}),]);}else{await hydrateCurrentChatMemoryState(ctx,{forceResetDirty:false,skipWbCheck:true});}})();}
function setMemZoneMode(nextMode,asGlobal=false){const mode=nextMode==='memory'?'memory':'archive';const ctx=getActiveStoryContext();if(asGlobal||!ctx){memZoneCfg.defaultMode=mode;if(ctx)memZoneCfg.storyModes[ctx.storyId]=mode;}
else{memZoneCfg.storyModes[ctx.storyId]=mode;}
if(mode==='archive'){hideMemCountdownBubble();restorePurifiedChatBubbles();}else{memRuntime.statusText='正在同步世界书与当前对话记忆...';}
updateMemPortalVisibility();renderMemPortalFabAndPanel();if(uiReady&&(state.view==='home'||state.view==='memory'))renderAll();const seq=++memRuntime.modeSyncSeq;void(async()=>{await saveMemZoneCfgNow();if(!ctx||!memZoneCfg.enabled||seq!==memRuntime.modeSyncSeq)return;await resolveLiveBoundWb(ctx.storyId);if(seq!==memRuntime.modeSyncSeq)return;if(mode==='memory'){await Promise.all([memZoneCfg.autoTakeoverOfficial?applyOfficialMemoryOffAnd3Rounds(ctx.storyId,true):Promise.resolve(),syncMemOutputEntryToBoundWb(ctx.storyId,true,false),hydrateCurrentChatMemoryState(ctx,{forceResetDirty:true,skipWbCheck:true}),]);}else if(memRuntime.boundWbNo){await syncMemOutputEntryToBoundWb(ctx.storyId,false,false);if(memRuntime.autoArchiveOn)await setDynamicArchiveEntryInBoundWb(ctx.storyId,false,'');}})();}
const MEM_PORTAL_CSS=`
    :host { all: initial !important; color-scheme: light !important; scrollbar-color: auto !important; scrollbar-width: auto !important; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif !important; }
    * { box-sizing: border-box; }
    [hidden] { display: none !important; }
    @keyframes lmh-mem-float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-3.5px)} }
    @keyframes lmh-mem-breathe { 0%,100%{opacity:0.78;filter:drop-shadow(0 0 5px rgba(206,226,255,0.42))} 50%{opacity:1;filter:drop-shadow(0 0 11px rgba(220,236,255,0.84))} }
    @keyframes lmh-mem-orbit-spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
    @keyframes lmh-mem-star-twinkle { 0%,100%{opacity:0.68;transform:scale(0.92)} 50%{opacity:1;transform:scale(1.12)} }
    @keyframes lmh-mem-ring-drain { from{stroke-dashoffset:0} to{stroke-dashoffset:43.98} }

    .lmh-svg { width:14px; height:14px; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round; display:block; }
    .lmh-star-emblem { width:20px; height:20px; overflow:visible; }
    .lmh-sc-outer { transform-origin:14px 14px; animation:lmh-mem-orbit-spin 28s linear infinite; }
    .lmh-sc-inner { transform-origin:14px 14px; animation:lmh-mem-orbit-spin 42s linear infinite reverse; }

    .lmh-mem-fab {
      position:fixed; right:16px; bottom:132px; z-index:2147483644; pointer-events:auto;
      width:46px; height:46px; padding:0; border:0; background:transparent;
      cursor:grab; touch-action:none; display:flex; align-items:center; justify-content:center;
      border-radius:50%; outline:none; -webkit-tap-highlight-color:transparent;
    }
    .lmh-mem-fab:active { cursor:grabbing; }
    .lmh-mem-fab-aura {
      position:relative; width:44px; height:44px; border-radius:50%;
      display:flex; align-items:center; justify-content:center;
      background:radial-gradient(circle, rgba(214,231,255,0.24) 0%, rgba(164,198,240,0.08) 52%, transparent 74%);
      animation:lmh-mem-float 4.2s ease-in-out infinite;
    }
    .lmh-mem-fab-svg { width:38px; height:38px; overflow:visible; animation:lmh-mem-breathe 3.4s ease-in-out infinite; }
    .lmh-mem-orbit { transform-origin:20px 20px; animation:lmh-mem-orbit-spin 30s linear infinite; }
    .lmh-mem-spark { transform-origin:27.2px 13.4px; animation:lmh-mem-star-twinkle 2.6s ease-in-out infinite; }
    .lmh-mem-fab-dot {
      position:absolute; top:5px; right:5px; width:7px; height:7px; border-radius:50%;
      background:#F4B96A; border:1.5px solid rgba(255,255,255,0.92);
      box-shadow:0 0 8px rgba(244,185,106,0.85); display:none;
    }
    .lmh-mem-fab.has-pending .lmh-mem-fab-dot { display:block; }
    .lmh-mem-fab.is-busy .lmh-mem-orbit { animation-duration:3.5s; }

    .lmh-mem-pop {
      position:fixed; z-index:2147483645; pointer-events:auto;
      width:min(326px, calc(100vw - 24px)); border-radius:17px; padding:9px 10px 8px; color:#3E3431;
      background:linear-gradient(165deg, rgba(235,243,252,0.96), rgba(252,250,247,0.97));
      border:1.5px solid rgba(255,255,255,0.94);
      box-shadow:0 14px 36px rgba(62,86,118,0.24), inset 0 1px 0 rgba(255,255,255,0.92);
      backdrop-filter:blur(22px) saturate(160%); -webkit-backdrop-filter:blur(22px) saturate(160%);
      display:flex; flex-direction:column; gap:6px;
    }
    .lmh-mem-pop-head { display:flex; align-items:center; justify-content:space-between; gap:6px; }
    .lmh-mem-pop-title { display:inline-flex; align-items:center; gap:5px; font-size:11.5px; font-weight:800; color:#3E3431; min-width:0; }
    .lmh-mem-pop-tag { font-size:9.5px; font-weight:750; padding:1px 6px; border-radius:999px; background:#E4EFFB; color:#4A71A3; white-space:nowrap; }
    .lmh-mem-astro-timer {
      display:inline-flex; align-items:center; gap:4px; padding:2px 7px 2px 4px; border-radius:999px;
      background:rgba(255,255,255,0.86); border:1px solid rgba(186,208,234,0.78);
      font-size:10px; font-weight:800; color:#4A71A3; font-variant-numeric:tabular-nums;
    }
    .lmh-mem-astro-svg { width:17px; height:17px; flex:0 0 17px; display:block; }
    .lmh-mem-astro-arc { stroke-dasharray:43.98; stroke-dashoffset:0; animation:lmh-mem-ring-drain var(--lmh-mem-dur, 10s) linear forwards; }
    .lmh-mem-pop.is-paused .lmh-mem-astro-arc { animation-play-state:paused; }
    .lmh-mem-pop-ta {
      width:100%; min-height:68px; max-height:132px; resize:none; padding:6px 26px 6px 8px; border-radius:10px;
      border:1px solid rgba(196,214,236,0.88); background:rgba(255,255,255,0.94); color:#3E3431;
      font-size:12px; line-height:1.5; outline:none; font-family:inherit;
    }
    .lmh-mem-pop-ta:focus { border-color:#7EA5D5; box-shadow:0 0 0 2px rgba(126,165,213,0.18); }
    .lmh-mem-pop-status { font-size:10px; color:#557CAB; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .lmh-mem-pop-foot {
      display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap;
      padding-top:5px; border-top:1px dashed rgba(186,208,234,0.72); font-size:10px; color:#677A8F; font-weight:700;
    }

    .lmh-mem-panel {
      position:fixed; z-index:2147483645; pointer-events:auto;
      width:min(392px, calc(100vw - 20px)); max-height:82dvh; overflow-y:auto;
      border-radius:20px; padding:11px 12px; color:#3E3431;
      background:linear-gradient(175deg, rgba(232,240,249,0.97), rgba(250,248,245,0.98));
      border:1.5px solid rgba(255,255,255,0.95); box-shadow:0 18px 46px rgba(62,86,118,0.28);
      backdrop-filter:blur(24px) saturate(160%); -webkit-backdrop-filter:blur(24px) saturate(160%);
      display:flex; flex-direction:column; gap:8px; overscroll-behavior:contain;
    }
    .lmh-mem-panel-head { display:flex; align-items:center; justify-content:space-between; gap:5px; cursor:grab; user-select:none; touch-action:none; }
    .lmh-mem-panel-head:active { cursor:grabbing; }
    .lmh-mem-head-left { display:inline-flex; align-items:center; gap:5px; min-width:0; flex:1; }
    .lmh-mem-head-right { display:inline-flex; align-items:center; gap:4px; flex:0 0 auto; }
    .lmh-mem-title-moon { width:20px; height:20px; display:inline-flex; align-items:center; justify-content:center; color:#6893C7; flex:0 0 20px; }
    .lmh-mem-mode-seg { display:inline-flex; align-items:center; padding:2px; border-radius:999px; background:rgba(222,235,249,0.88); border:1px solid rgba(190,212,236,0.88); gap:2px; }
    .lmh-mem-mode-btn {
      border:0; border-radius:999px; padding:3.5px 8.5px; font-size:10px; font-weight:800; line-height:1.15;
      background:transparent; color:#5C7EA8; cursor:pointer; white-space:nowrap; touch-action:manipulation;
      display:inline-flex; align-items:center; gap:4px; transition:all .15s ease;
    }
    .lmh-mem-mode-btn.active { background:#ffffff; color:#2F5E96; box-shadow:0 2px 6px rgba(102,138,184,0.22); }
    .lmh-mode-dot { width:5.5px; height:5.5px; border-radius:50%; background:#5D95DB; flex:0 0 5.5px; box-shadow:0 0 4px rgba(93,149,219,0.55); }
    .lmh-mem-ch-tip {
      display:flex; align-items:center; justify-content:space-between; gap:6px;
      padding:5px 9px; border-radius:11px; background:rgba(255,255,255,0.82);
      border:1px solid rgba(203,218,236,0.82); font-size:10.5px; font-weight:700; color:#4A6E9B;
    }
    .lmh-mem-ch-tip span { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .lmh-mem-tpl-picker { display:flex; flex-direction:column; gap:4px; padding:7px 8px; border-radius:11px; background:rgba(246,250,255,0.96); border:1px solid rgba(186,208,234,0.9); }
    .lmh-mem-tpl-opt { display:flex; align-items:center; justify-content:space-between; gap:6px; padding:5px 9px; border-radius:9px; border:1px solid rgba(196,214,236,0.8); background:#fff; color:#445C7A; font-size:11px; font-weight:750; cursor:pointer; }
    .lmh-mem-tpl-opt.active { background:linear-gradient(135deg, #95B7DF, #7EA5D5); color:#fff; border-color:transparent; }
    .lmh-mem-tabs { display:grid; grid-template-columns:repeat(3, minmax(0,1fr)); gap:4px; }
    .lmh-mem-tabs.cols-4 { grid-template-columns:repeat(4, minmax(0,1fr)); }
    .lmh-mem-tab {
      border:1px solid rgba(196,214,236,0.85); background:rgba(255,255,255,0.88); color:#5E7591;
      border-radius:11px; padding:5px 3px; cursor:pointer; touch-action:manipulation;
      display:flex; flex-direction:column; align-items:center; gap:1px; font-size:10.5px; font-weight:750;
    }
    .lmh-mem-tab span:last-child { font-size:9.5px; font-weight:700; opacity:0.85; }
    .lmh-mem-tab.active { background:linear-gradient(135deg, #95B7DF, #7EA5D5); color:#ffffff; border-color:transparent; box-shadow:0 3px 10px rgba(114,150,196,0.28); }
    .lmh-mem-tab.is-full:not(.active) { border-color:rgba(230,180,108,0.92); background:rgba(253,245,230,0.95); color:#A66B22; }
    .lmh-mem-ta-wrap { position:relative; width:100%; }
    .lmh-mem-panel-ta {
      width:100%; height:170px; min-height:110px; max-height:36dvh; resize:none;
      padding:8px 28px 8px 10px; border-radius:12px; border:1px solid rgba(196,214,236,0.90);
      background:rgba(255,255,255,0.95); color:#3E3431; font-size:12px; line-height:1.58; outline:none; font-family:inherit;
    }
    .lmh-mem-panel-ta:focus { border-color:#7EA5D5; box-shadow:0 0 0 2px rgba(126,165,213,0.18); }
    .lmh-mem-exp-btn {
      position:absolute; top:6px; right:6px; width:22px; height:22px; border-radius:7px;
      border:1px solid rgba(196,214,236,0.85); background:rgba(244,248,253,0.92); color:#557CAB;
      display:inline-flex; align-items:center; justify-content:center; cursor:pointer; padding:0;
    }
    .lmh-mem-exp-btn .lmh-svg { width:12px; height:12px; }
    .lmh-mem-panel-actions { display:flex; flex-wrap:wrap; gap:5px; align-items:center; }
    .lmh-pvp-btn {
      display:inline-flex; align-items:center; justify-content:center; gap:4px;
      height:27px; padding:0 10px; border-radius:999px; font-size:10.5px; font-weight:750;
      border:1px solid rgba(196,214,236,0.9); background:rgba(255,255,255,0.95); color:#4A71A3;
      cursor:pointer; white-space:nowrap; touch-action:manipulation;
    }
    .lmh-pvp-btn.primary { background:linear-gradient(135deg, #95B7DF, #7EA5D5); color:#ffffff; border-color:transparent; box-shadow:0 3px 9px rgba(126,165,213,0.32); }
    .lmh-pvp-btn:disabled { opacity:0.5; cursor:not-allowed; }
    .lmh-mf-act-btn {
      height:23px; padding:0 9px; border-radius:999px; font-size:10px; font-weight:750;
      border:1px solid rgba(190,210,234,0.9); background:rgba(255,255,255,0.95); color:#4A71A3;
      cursor:pointer; white-space:nowrap; touch-action:manipulation;
    }
    .lmh-mf-act-btn.primary { background:linear-gradient(135deg, #95B7DF, #7EA5D5); color:#ffffff; border-color:transparent; }
    .lmh-pvp-close {
      width:23px; height:23px; border-radius:50%; border:0; background:rgba(255,255,255,0.78);
      color:#6E7D90; font-size:14px; line-height:1; cursor:pointer; display:inline-flex; align-items:center; justify-content:center;
    }
    .lmh-pvp-close:hover { background:#FDECEF; color:#C24A60; }
    .lmh-mem-block-bar { display:flex; flex-direction:column; gap:6px; padding:6px 9px; border-radius:11px; background:rgba(255,255,255,0.82); border:1px solid rgba(203,218,236,0.78); }
    .lmh-mem-block-top { display:flex; align-items:center; justify-content:space-between; gap:6px; }
    .lmh-mem-block-pill { display:inline-flex; align-items:center; max-width:168px; height:21px; padding:0 8px; border-radius:999px; border:1px solid rgba(154,186,224,0.72); background:#EFF6FE; color:#3F6EA3; font-size:10.5px; font-weight:700; cursor:pointer; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .lmh-mini-switch { position:relative; width:32px; height:18px; border-radius:999px; flex:0 0 32px; background:rgba(196,208,222,0.78); border:1px solid rgba(255,255,255,0.9); cursor:pointer; padding:0; }
    .lmh-mini-switch-knob { position:absolute; top:1.5px; left:1.5px; width:13px; height:13px; border-radius:50%; background:#ffffff; box-shadow:0 1px 3px rgba(62,52,49,0.22); transition:transform .18s ease; pointer-events:none; }
    .lmh-mini-switch.is-on { background:linear-gradient(135deg, #95B7DF, #7EA5D5); border-color:transparent; }
    .lmh-mini-switch.is-on .lmh-mini-switch-knob { transform:translateX(14px); }
    .lmh-mem-inp, .lmh-mp-select { width:100%; height:30px; border-radius:999px; border:1px solid #C5D8EE; background:#ffffff; color:#3E3431; font-size:11px; padding:0 10px; outline:none; font-family:inherit; }
    .lmh-mem-panel-status { font-size:10.5px; color:#557CAB; font-weight:700; padding:5px 8px; border-radius:9px; background:rgba(255,255,255,0.78); border:1px solid rgba(203,216,232,0.72); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .lmh-mp-mask { position:fixed; inset:0; z-index:2147483647; pointer-events:auto; background:rgba(40,56,78,0.36); backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; padding:12px; }
    .lmh-mp-dialog { width:min(440px, 95vw); max-height:84dvh; overflow-y:auto; border-radius:18px; padding:12px 13px; background:linear-gradient(160deg, rgba(236,243,251,0.99), rgba(252,250,247,0.99)); border:1px solid rgba(182,206,236,0.95); box-shadow:0 18px 46px rgba(42,60,88,0.32); display:flex; flex-direction:column; gap:8px; color:#3E3431; }
    @keyframes lmh-qt-pop-in { from { opacity:0; transform:translateY(-4px); } to { opacity:1; transform:translateY(0); } }
    @keyframes lmh-neb-drift { 0%,100%{transform:translate3d(0,0,0)} 50%{transform:translate3d(0,-2.5px,0)} }
    @keyframes lmh-neb-drift-center { 0%,100%{transform:translate3d(-50%,0,0)} 50%{transform:translate3d(-50%,-2.5px,0)} }
    @keyframes lmh-neb-star-pulse { 0%,100%{opacity:.72;transform:scale(.90);filter:drop-shadow(0 0 3px rgba(154,208,255,.72))} 50%{opacity:1;transform:scale(1.18);filter:drop-shadow(0 0 7px rgba(182,224,255,.98))} }
    .lmh-mem-fab { overflow:visible; }
    .lmh-cmd-cap {
      position:absolute; z-index:2; overflow:visible; isolation:isolate;
      max-width:142px; padding:0 2px; background:transparent; border:0;
      display:inline-flex; align-items:center; gap:3px;
      color:rgba(238,246,255,0.92); font-size:9px; font-weight:500;
      letter-spacing:0.25px; line-height:1.25; white-space:nowrap;
      text-shadow:0 0 8px rgba(202,226,255,0.80), 0 0 16px rgba(146,192,248,0.50), 0 1px 2.5px rgba(8,14,28,0.88);
      pointer-events:none; cursor:pointer; opacity:0; filter:blur(3.5px);
      transition:opacity 0.85s cubic-bezier(0.22,1,0.36,1), filter 0.85s cubic-bezier(0.22,1,0.36,1), top 0.55s ease, bottom 0.55s ease;
    }
    .lmh-cmd-cap::before {
      content:''; position:absolute; inset:-11px -16px; border-radius:50%; pointer-events:none; z-index:-1;
      background:radial-gradient(ellipse 68% 58% at 50% 50%, rgba(214,232,255,0.42) 0%, rgba(168,204,248,0.22) 38%, rgba(142,184,240,0) 84%);
      filter:blur(7px);
    }
    .lmh-cmd-cap.is-vis { opacity:0.88; filter:blur(0px); pointer-events:auto; animation:lmh-neb-drift 4.2s ease-in-out infinite; }
    .lmh-cmd-cap.is-vis:hover { opacity:1; }
    .lmh-cmd-cap[data-pos="bottom"] { top:calc(100% + 1px); right:-1px; left:auto; bottom:auto; }
    .lmh-cmd-cap[data-pos="top"] { bottom:calc(100% + 1px); right:-1px; left:auto; top:auto; }
    .lmh-mem-fab.is-dock-left .lmh-cmd-cap[data-pos="bottom"] { top:calc(100% + 1px); left:-1px; right:auto; }
    .lmh-mem-fab.is-dock-left .lmh-cmd-cap[data-pos="top"] { bottom:calc(100% + 1px); left:-1px; right:auto; }
    .lmh-mem-fab.is-dock-center .lmh-cmd-cap { left:50%; right:auto; transform:translate3d(-50%,0,0); }
    .lmh-mem-fab.is-dock-center .lmh-cmd-cap.is-vis { animation-name:lmh-neb-drift-center; }
    .lmh-neb-star { width:9px; height:9px; flex:0 0 9px; display:inline-flex; align-items:center; justify-content:center; }
    .lmh-neb-star svg { width:9px; height:9px; fill:#DCF0FF; stroke:rgba(255,255,255,0.9); stroke-width:0.45; animation:lmh-neb-star-pulse 2.6s ease-in-out infinite; }

    .lmh-mem-qt-btn {
      height:24px; padding:0 9.5px; border-radius:999px; font-size:10.5px; font-weight:800;
      border:1px solid rgba(176,204,234,0.92); background:rgba(255,255,255,0.94); color:#4A71A3;
      cursor:pointer; white-space:nowrap; touch-action:manipulation; flex:0 0 auto;
      display:inline-flex; align-items:center; gap:3px; transition:all .15s ease;
    }
    .lmh-mem-qt-btn:hover { background:#EDF5FF; border-color:#7EAEE5; color:#2F5D94; }
    .lmh-mem-qt-btn.active { background:linear-gradient(135deg, #8AB5E6, #74A1D7); border-color:transparent; color:#ffffff; box-shadow:0 2px 7px rgba(116,161,215,0.38); }
    .lmh-qt-wrap { display:flex; flex-direction:column; gap:7px; }
    .lmh-qt-grid-2 { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:6px; }
    .lmh-qt-tile {
      width:100%; box-sizing:border-box; margin:0; text-align:left; font-family:inherit;
      padding:8px 9.5px; border-radius:12px;
      background:rgba(255,255,255,0.90); border:1px solid rgba(196,214,236,0.85);
      box-shadow:0 2px 7px rgba(78,114,158,0.06);
      display:flex; flex-direction:column; gap:3px; cursor:pointer;
      transition:background .14s ease, border-color .14s ease, box-shadow .14s ease;
    }
    .lmh-qt-tile:hover { background:rgba(242,248,255,0.96); border-color:rgba(146,184,230,0.95); }
    .lmh-qt-tile.is-open {
      background:linear-gradient(145deg, rgba(235,244,255,0.96), rgba(249,252,255,0.98));
      border-color:#7EAEE5; box-shadow:0 3px 10px rgba(108,156,218,0.16);
    }
    .lmh-qt-tile.is-live { border-color:rgba(114,166,228,0.94); }
    .lmh-qt-tile-top { display:flex; align-items:center; justify-content:space-between; gap:4px; width:100%; }
    .lmh-qt-tile-title { font-size:11.5px; font-weight:800; color:#3E3431; white-space:nowrap; }
    .lmh-qt-tile-sub { font-size:9.5px; color:#7C8898; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .lmh-qt-tag { padding:1px 7px; border-radius:999px; font-size:9.5px; font-weight:750; background:#F1F5FA; color:#7B8DA3; white-space:nowrap; }
    .lmh-qt-tag.is-live { background:linear-gradient(135deg, #82B3EC, #689FE0); color:#ffffff; }
    .lmh-qt-tile.is-open .lmh-qt-tag:not(.is-live) { background:#E4F0FD; color:#3D6CA3; }
    .lmh-qt-drawer {
      padding:8px 9px 9px; border-radius:12px;
      background:rgba(246,250,255,0.92); border:1px solid rgba(164,196,234,0.88);
      box-shadow:inset 0 1px 0 rgba(255,255,255,0.9);
      display:flex; flex-direction:column; gap:6px;
      animation:lmh-qt-pop-in 0.14s ease-out;
    }
    .lmh-qt-bar { display:flex; align-items:center; gap:5px; }
    .lmh-qt-search {
      flex:1 1 auto; min-width:0; height:27px; padding:0 10px; border-radius:999px;
      border:1px solid #C5D8EE; background:#ffffff; color:#3E3431; font-size:11px; outline:none; font-family:inherit;
    }
    .lmh-qt-search:focus { border-color:#7EA5D5; box-shadow:0 0 0 2px rgba(126,165,213,0.16); }
    .lmh-qt-tip {
      font-size:9.5px; line-height:1.45; color:#5C7796; padding:4.5px 8px; border-radius:8px;
      background:rgba(235,244,254,0.88); border:1px solid rgba(182,208,236,0.68);
      max-height:66px; opacity:1; overflow:hidden;
      transition:opacity 0.55s ease, max-height 0.55s ease, padding 0.55s ease, margin 0.55s ease, border-width 0.55s ease;
    }
    .lmh-qt-tip.is-fading { opacity:0; max-height:0; padding-top:0; padding-bottom:0; margin-top:-6px; border-width:0; pointer-events:none; }
    .lmh-qt-live-bar {
      display:flex; align-items:center; justify-content:space-between; gap:6px;
      padding:5px 8px; border-radius:9px; background:#E9F3FE; border:1px solid rgba(146,184,230,0.85);
      font-size:10px; font-weight:750; color:#346094;
    }
    .lmh-qt-ex-list {
      display:flex; flex-direction:column; gap:6px; max-height:220px; overflow-y:auto;
      overscroll-behavior:contain; -webkit-overflow-scrolling:touch; touch-action:pan-y; padding-right:1px;
    }
    .lmh-mem-panel, .lmh-mp-dialog, .lmh-qt-ex-list, .lmh-qt-ex-preview, .lmh-mem-panel-ta, .lmh-mem-pop-ta { scrollbar-width:thin; scrollbar-color:rgba(132,169,214,0.48) transparent; }
    .lmh-mem-panel::-webkit-scrollbar, .lmh-mp-dialog::-webkit-scrollbar, .lmh-qt-ex-list::-webkit-scrollbar, .lmh-qt-ex-preview::-webkit-scrollbar, .lmh-mem-panel-ta::-webkit-scrollbar, .lmh-mem-pop-ta::-webkit-scrollbar { width:4.5px; height:4.5px; }
    .lmh-mem-panel::-webkit-scrollbar-track, .lmh-mp-dialog::-webkit-scrollbar-track, .lmh-qt-ex-list::-webkit-scrollbar-track, .lmh-qt-ex-preview::-webkit-scrollbar-track, .lmh-mem-panel-ta::-webkit-scrollbar-track, .lmh-mem-pop-ta::-webkit-scrollbar-track { background:transparent; margin:4px 0; }
    .lmh-mem-panel::-webkit-scrollbar-thumb, .lmh-mp-dialog::-webkit-scrollbar-thumb, .lmh-qt-ex-list::-webkit-scrollbar-thumb, .lmh-qt-ex-preview::-webkit-scrollbar-thumb, .lmh-mem-panel-ta::-webkit-scrollbar-thumb, .lmh-mem-pop-ta::-webkit-scrollbar-thumb { background:rgba(132,169,214,0.45); border-radius:999px; }
    .lmh-mem-panel::-webkit-scrollbar-thumb:hover, .lmh-mp-dialog::-webkit-scrollbar-thumb:hover, .lmh-qt-ex-list::-webkit-scrollbar-thumb:hover, .lmh-qt-ex-preview::-webkit-scrollbar-thumb:hover, .lmh-mem-panel-ta::-webkit-scrollbar-thumb:hover, .lmh-mem-pop-ta::-webkit-scrollbar-thumb:hover { background:rgba(108,150,202,0.72); }
    .lmh-mem-panel::-webkit-scrollbar-button, .lmh-mp-dialog::-webkit-scrollbar-button, .lmh-qt-ex-list::-webkit-scrollbar-button, .lmh-qt-ex-preview::-webkit-scrollbar-button, .lmh-mem-panel-ta::-webkit-scrollbar-button, .lmh-mem-pop-ta::-webkit-scrollbar-button { display:none; width:0; height:0; }
    .lmh-qt-ex-grp { border-radius:11px; background:rgba(255,255,255,0.94); border:1px solid rgba(210,224,240,0.92); overflow:hidden; flex-shrink:0; }
    .lmh-qt-ex-grp.is-live { border-color:rgba(122,168,224,0.94); }
    .lmh-qt-ex-ghead {
      width:100%; border:0; background:rgba(238,245,253,0.65); padding:6px 9px; font-family:inherit;
      display:flex; align-items:center; justify-content:space-between; gap:6px;
      font-size:11px; font-weight:800; color:#3E3431; cursor:pointer; text-align:left;
    }
    .lmh-qt-ex-ghead:hover { background:rgba(228,239,252,0.85); }
    .lmh-qt-ex-gbody { padding:2px 4px 4px; border-top:1px dashed rgba(196,214,236,0.80); display:flex; flex-direction:column; }
    .lmh-qt-ex-row-wrap { display:flex; flex-direction:column; border-bottom:1px dashed rgba(176,202,232,0.72); }
    .lmh-qt-ex-row-wrap:last-child { border-bottom:0; }
    .lmh-qt-ex-row-wrap.is-live { background:rgba(235,245,255,0.72); border-radius:7px; }
    .lmh-qt-ex-row { display:flex; align-items:center; gap:5px; padding:5.5px 6px; }
    .lmh-qt-ex-chk { margin:0; width:13.5px; height:13.5px; flex:0 0 13.5px; accent-color:#6DA4E3; cursor:pointer; }
    .lmh-qt-ex-chk:disabled { opacity:0.65; cursor:not-allowed; }
    .lmh-qt-ex-name {
      flex:1; min-width:0; border:0; background:transparent; text-align:left; padding:0; font-family:inherit;
      font-size:11px; font-weight:750; color:#2E4868;
      overflow:hidden; text-overflow:ellipsis; white-space:nowrap; cursor:pointer;
    }
    .lmh-qt-ex-name.is-plain { font-weight:500; color:#4A5F78; }
    .lmh-qt-ex-name:hover { color:#3D6CA3; }
    .lmh-qt-long-btn {
      height:22px; padding:0 8px; border-radius:999px; font-size:9.5px; font-weight:750;
      border:1px solid rgba(154,190,232,0.85); background:#F5F9FF; color:#54759A;
      cursor:pointer; white-space:nowrap; transition:all .14s ease;
    }
    .lmh-qt-long-btn.is-on {
      background:linear-gradient(135deg, #82B3EC, #689FE0); border-color:transparent;
      color:#ffffff; box-shadow:0 2px 6px rgba(104,159,224,0.34);
    }
    .lmh-qt-ex-preview {
      margin:0 6px 6px; padding:5.5px 8px; border-radius:8px;
      background:#F6FAFF; border:1px solid rgba(196,214,236,0.78);
      font-size:10.5px; line-height:1.5; color:#3E3431; white-space:pre-wrap; word-break:break-word;
      max-height:88px; overflow-y:auto;
    }
    .lmh-qt-empty { text-align:center; padding:16px 10px; font-size:11px; color:#8A96A6; line-height:1.55; }
    .lmh-qt-at-card {
      display:flex; align-items:center; justify-content:space-between; gap:8px;
      padding:8px 10.5px; border-radius:12px;
      background:rgba(255,255,255,0.92); border:1px solid rgba(196,214,236,0.88);
      box-shadow:0 2px 7px rgba(78,114,158,0.06);
    }
    .lmh-qt-at-meta { display:flex; flex-direction:column; gap:1px; min-width:0; }
    .lmh-qt-at-title { font-size:11.5px; font-weight:800; color:#3E3431; white-space:nowrap; }
    .lmh-qt-at-sub { font-size:9.5px; color:#7C8898; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    @media (max-width: 640px) {
      .lmh-mem-pop { left:50% !important; right:auto !important; top:58px !important; bottom:auto !important; transform:translateX(-50%); width:min(350px, calc(100vw - 20px)); }
    }
  `;function ensureMemPortal(){if(memRuntime.portalHost&&memRuntime.portalHost.isConnected&&memRuntime.portalShadow)return memRuntime.portalShadow;document.getElementById('lmh-mem-portal-host')?.remove();const h=document.createElement('div');h.id='lmh-mem-portal-host';h.setAttribute('style','all:initial !important;position:fixed !important;inset:0 !important;width:0 !important;height:0 !important;pointer-events:none !important;z-index:2147483644 !important;color-scheme:light !important;');(document.documentElement||document.body).appendChild(h);const sh=h.attachShadow({mode:'open'});const st=document.createElement('style');st.textContent=MEM_PORTAL_CSS;sh.appendChild(st);const wrap=document.createElement('div');wrap.id='lmh-mem-root';wrap.innerHTML=`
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
        <span class="lmh-cmd-cap" data-cmd-cap data-pos="bottom" hidden title="当前有生效中的世界书临时指令，点击查看或关闭">
          <span class="lmh-neb-star" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M8 1 L9.7 6.3 L15 8 L9.7 9.7 L8 15 L6.3 9.7 L1 8 L6.3 6.3 Z"/></svg></span>
          <span class="lmh-cmd-cap-txt" data-cmd-cap-txt></span>
        </span>
      </button>
      <div id="lmh-mem-pop" class="lmh-mem-pop" hidden></div>
      <div id="lmh-mem-panel" class="lmh-mem-panel" hidden></div>
    `;['keydown','keyup','keypress'].forEach((ev)=>wrap.addEventListener(ev,(e)=>e.stopPropagation(),false));sh.appendChild(wrap);memRuntime.portalHost=h;memRuntime.portalShadow=sh;bindMemFabDrag(sh.querySelector('#lmh-mem-fab'));bindMemPanelDrag(sh.querySelector('#lmh-mem-panel'));const capEl=sh.querySelector('[data-cmd-cap]');if(capEl){capEl.addEventListener('pointerdown',(e)=>{e.stopPropagation();});capEl.addEventListener('click',(e)=>{e.preventDefault();e.stopPropagation();hideMemCountdownBubble();memRuntime.panelOpen=true;memRuntime.qtOpen=true;memRuntime.qtActiveDrawer='cmd';memRuntime.qtTipFaded=false;renderMemPortalFabAndPanel();});}
return sh;}
function setMemFabBusy(flag){memRuntime.busy=Boolean(flag);const f=memRuntime.portalShadow?.querySelector('#lmh-mem-fab');if(f)f.classList.toggle('is-busy',memRuntime.busy);}
function syncMoonCmdBadge(){const sh=memRuntime.portalShadow;if(!sh)return;const fabEl=sh.querySelector('#lmh-mem-fab');const capEl=sh.querySelector('[data-cmd-cap]');const txtEl=sh.querySelector('[data-cmd-cap-txt]');if(!fabEl||!capEl||!txtEl)return;const{longN,onceN,totalN}=getActiveQuickCmdCounts();if(!totalN||fabEl.hidden||!memZoneCfg.enabled||!getActiveStoryContext()){capEl.classList.remove('is-vis');capEl.hidden=true;return;}
const parts=[];if(longN>0)parts.push(`长期×${longN}`);if(onceN>0)parts.push(`单次×${onceN}`);txtEl.textContent=parts.join('·');capEl.title=`当前已注入绑定世界书：${longN?`长期 ${longN} 条`:''}${longN&&onceN?'、':''}${onceN?`单次 ${onceN} 条`:''}（点击打开指令库查看或关闭）`;const vw=W.innerWidth||390,vh=W.innerHeight||720;const rc=fabEl.getBoundingClientRect();fabEl.classList.remove('is-dock-left','is-dock-center');if(rc.width>0){if(rc.left<=36)fabEl.classList.add('is-dock-left');else if(vw-rc.right>36)fabEl.classList.add('is-dock-center');capEl.setAttribute('data-pos',(vh-rc.bottom<42)?'top':'bottom');}
const wasHidden=capEl.hidden;capEl.hidden=false;if(wasHidden)requestAnimationFrame(()=>capEl.classList.add('is-vis'));else capEl.classList.add('is-vis');}
function applyMemFabPosition(fabEl){if(!fabEl)return;const vw=W.innerWidth||390,vh=W.innerHeight||720;if(memZoneCfg.fabPos&&Number.isFinite(memZoneCfg.fabPos.left)&&Number.isFinite(memZoneCfg.fabPos.top)){fabEl.style.left=`${Math.max(6,Math.min(Math.max(6,vw-52),memZoneCfg.fabPos.left))}px`;fabEl.style.top=`${Math.max(40,Math.min(Math.max(40,vh-54),memZoneCfg.fabPos.top))}px`;fabEl.style.right='auto';fabEl.style.bottom='auto';}else{fabEl.style.left='auto';fabEl.style.top='auto';fabEl.style.right='16px';fabEl.style.bottom='132px';}
syncMoonCmdBadge();}
function bindMemFabDrag(fabEl){if(!fabEl)return;applyMemFabPosition(fabEl);let drag=false,moved=false,sx=0,sy=0,il=0,it=0;fabEl.addEventListener('touchmove',(e)=>{if(drag&&e.cancelable)e.preventDefault();},{passive:false});fabEl.addEventListener('pointerdown',(e)=>{if(e.target.closest?.('[data-cmd-cap]'))return;e.preventDefault();drag=true;moved=false;sx=e.clientX;sy=e.clientY;const rc=fabEl.getBoundingClientRect();il=rc.left;it=rc.top;try{fabEl.setPointerCapture(e.pointerId);}catch(_){}});fabEl.addEventListener('pointermove',(e)=>{if(!drag)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(!moved&&Math.hypot(dx,dy)<6)return;moved=true;const vw=W.innerWidth||390,vh=W.innerHeight||720;fabEl.style.left=`${Math.max(6,Math.min(Math.max(6,vw-52),il+dx))}px`;fabEl.style.top=`${Math.max(40,Math.min(Math.max(40,vh-54),it+dy))}px`;fabEl.style.right='auto';fabEl.style.bottom='auto';});const end=(e)=>{if(!drag)return;drag=false;try{fabEl.releasePointerCapture(e.pointerId);}catch(_){}
if(!moved){memRuntime.panelOpen=!memRuntime.panelOpen;if(memRuntime.panelOpen){hideMemCountdownBubble();void hydrateCurrentChatMemoryState(getActiveStoryContext(),{forceResetDirty:false});}
else memRuntime.panelManualPos=null;renderMemPortalFabAndPanel();return;}
const rc=fabEl.getBoundingClientRect(),vw=W.innerWidth||390,vh=W.innerHeight||720;memZoneCfg.fabPos={left:Math.round(Math.max(6,Math.min(Math.max(6,vw-52),rc.left))),top:Math.round(Math.max(40,Math.min(Math.max(40,vh-54),rc.top))),};applyMemFabPosition(fabEl);scheduleSaveMemZoneCfg();};fabEl.addEventListener('pointerup',end);fabEl.addEventListener('pointercancel',end);W.addEventListener('resize',()=>{if(!fabEl.hidden)applyMemFabPosition(fabEl);});}
function bindMemPanelDrag(panelEl){if(!panelEl||panelEl.__lmhDragBound)return;panelEl.__lmhDragBound=true;let drag=false,moved=false,pid=null,sx=0,sy=0,il=0,it=0;panelEl.addEventListener('touchmove',(e)=>{if(drag&&e.cancelable)e.preventDefault();},{passive:false});panelEl.addEventListener('pointerdown',(e)=>{if(e.button!==undefined&&e.button!==0)return;const t=e.target;if(!t?.closest?.('[data-mem-drag]')||t.closest('button, a, input, textarea, select, label'))return;e.preventDefault();drag=true;moved=false;pid=e.pointerId;sx=e.clientX;sy=e.clientY;const rc=panelEl.getBoundingClientRect();il=rc.left;it=rc.top;try{panelEl.setPointerCapture(e.pointerId);}catch(_){}});panelEl.addEventListener('pointermove',(e)=>{if(!drag||(pid!==null&&e.pointerId!==pid))return;const dx=e.clientX-sx,dy=e.clientY-sy;if(!moved&&Math.hypot(dx,dy)<4)return;moved=true;const vw=W.innerWidth||390,vh=W.innerHeight||720;const nl=Math.max(4,Math.min(Math.max(4,vw-(panelEl.offsetWidth||360)-4),il+dx));const nt=Math.max(6,Math.min(Math.max(6,vh-54),it+dy));panelEl.style.left=`${Math.round(nl)}px`;panelEl.style.top=`${Math.round(nt)}px`;panelEl.style.right='auto';panelEl.style.bottom='auto';memRuntime.panelManualPos={left:Math.round(nl),top:Math.round(nt)};});const end=(e)=>{if(!drag||(pid!==null&&e.pointerId!==pid))return;drag=false;try{panelEl.releasePointerCapture(pid);}catch(_){}pid=null;};panelEl.addEventListener('pointerup',end);panelEl.addEventListener('pointercancel',end);}
function positionMemFloatingBox(boxEl,keepIfPositioned=false){if(!boxEl||!memRuntime.portalShadow)return;const vw=W.innerWidth||390,vh=W.innerHeight||720;if(boxEl.id==='lmh-mem-pop'&&vw<=640){boxEl.style.left='';boxEl.style.top='';boxEl.style.right='';boxEl.style.bottom='';return;}
const bw=boxEl.offsetWidth||Math.min(370,vw-20),bh=boxEl.offsetHeight||280;if(boxEl.id==='lmh-mem-panel'&&memRuntime.panelManualPos){boxEl.style.left=`${Math.max(4,Math.min(Math.max(4,vw-bw-4),memRuntime.panelManualPos.left))}px`;boxEl.style.top=`${Math.max(6,Math.min(Math.max(6,vh-54),memRuntime.panelManualPos.top))}px`;boxEl.style.right='auto';boxEl.style.bottom='auto';return;}
if(keepIfPositioned&&boxEl.style.left&&boxEl.style.left!=='auto'&&boxEl.style.top&&boxEl.style.top!=='auto'){const curL=parseFloat(boxEl.style.left)||8,curT=parseFloat(boxEl.style.top)||56;boxEl.style.left=`${Math.max(8,Math.min(Math.max(8,vw-bw-8),curL))}px`;boxEl.style.top=`${Math.max(46,Math.min(Math.max(46,vh-bh-16),curT))}px`;return;}
if(vw<=640){boxEl.style.left=`${Math.max(10,Math.round((vw-bw)/2))}px`;boxEl.style.top=`${Math.max(52,Math.min(Math.max(52,vh-bh-76),Math.round((vh-bh)/2)))}px`;boxEl.style.right='auto';boxEl.style.bottom='auto';return;}
const f=memRuntime.portalShadow.querySelector('#lmh-mem-fab');const frc=f?f.getBoundingClientRect():null;const rc=(frc&&frc.width>0&&frc.height>0)?frc:{left:vw-62,right:vw-16,top:vh-178,bottom:vh-132};let rawL;if(rc.left>=bw+18)rawL=rc.left-bw-10;else if(vw-rc.right>=bw+18)rawL=rc.right+10;else rawL=Math.round((vw-bw)/2);const nl=Math.max(8,Math.min(Math.max(8,vw-bw-8),Math.round(rawL)));const nt=Math.round(Math.max(46,Math.min(Math.max(46,vh-bh-16),rc.bottom-bh)));boxEl.style.left=`${nl}px`;boxEl.style.top=`${nt}px`;boxEl.style.right='auto';boxEl.style.bottom='auto';}
function updateMemPendingIndicators(){const sh=memRuntime.portalShadow;if(!sh)return;const ctx=getActiveStoryContext(),isMem=Boolean(ctx&&getEffectiveMemMode(ctx.storyId)==='memory'),snap=snapshotMemDraft();const N=Math.max(3,Number(memZoneCfg.shortThreshold)||10),M=Math.max(3,Number(memZoneCfg.longThreshold)||10);const f=sh.querySelector('#lmh-mem-fab');if(f){f.classList.toggle('has-pending',isMem&&(snap.stm.length>=N||(memZoneCfg.enablePermanent&&snap.ltm.length>=M)));f.classList.toggle('is-busy',memRuntime.busy);f.title=isMem?`记忆区（${formatCountSummaryLine(snap)}）`:'归档工具（不注入记忆指令）';}}
function updateMemPortalVisibility(){const sh=ensureMemPortal(),ctx=getActiveStoryContext(),show=Boolean(ctx&&memZoneCfg.enabled);const f=sh.querySelector('#lmh-mem-fab'),p=sh.querySelector('#lmh-mem-panel');if(f){f.hidden=!show;if(show)applyMemFabPosition(f);}
if(!show){memRuntime.panelOpen=false;memRuntime.panelManualPos=null;if(p)p.hidden=true;hideMemCountdownBubble();}
updateMemPendingIndicators();syncBridgeGateNeeded();}
function openMemShadowExpandedEditor(title,initVal,onSave){const sh=ensureMemPortal();sh.querySelectorAll('.lmh-mp-mask.exp-mask').forEach((m)=>m.remove());const mask=document.createElement('div');mask.className='lmh-mp-mask exp-mask';mask.innerHTML=`<div class="lmh-mp-dialog" style="width:min(520px,96vw);height:min(74dvh,540px);"><div style="display:flex;align-items:center;justify-content:space-between;font-size:12.5px;font-weight:800;color:#446B9C;"><span>${escHtml(title||'放大编辑')}</span><button type="button" class="lmh-pvp-close" data-x>×</button></div><textarea class="lmh-mem-panel-ta" id="lmh-exp-ta" style="flex:1;height:auto;max-height:none;">${escHtml(initVal||'')}</textarea><div style="display:flex;justify-content:flex-end;gap:7px;"><button type="button" class="lmh-pvp-btn" data-x>取消</button><button type="button" class="lmh-pvp-btn primary" id="lmh-exp-ok">确认</button></div></div>`;sh.appendChild(mask);mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.querySelector('#lmh-exp-ok').onclick=()=>{const v=mask.querySelector('#lmh-exp-ta').value;mask.remove();onSave?.(v);};}
function hideMemCountdownBubble(){cancelAnimationFrame(memRuntime.countdownRaf);memRuntime.countdownRaf=0;memRuntime.countdownVisible=false;memRuntime.countdownHoverPaused=false;const pop=memRuntime.portalShadow?.querySelector('#lmh-mem-pop');if(pop){pop.hidden=true;pop.classList.remove('is-paused');}}
function showMemCountdownBubble(currentMemText,_msgId){if(!memZoneCfg.enabled||!getActiveStoryContext()||memRuntime.panelOpen)return;const sh=ensureMemPortal(),pop=sh.querySelector('#lmh-mem-pop');if(!pop)return;cancelAnimationFrame(memRuntime.countdownRaf);const secTotal=Math.max(5,Math.min(30,Number(memZoneCfg.popupSeconds)||10));memRuntime.countdownTotalMs=secTotal*1000;memRuntime.countdownRemainMs=secTotal*1000;memRuntime.countdownVisible=true;memRuntime.countdownHoverPaused=false;const snap=snapshotMemDraft();pop.style.setProperty('--lmh-mem-dur',`${secTotal}s`);pop.classList.remove('is-paused');pop.innerHTML=`
      <div class="lmh-mem-pop-head">
        <span class="lmh-mem-pop-title"><span>当前记忆</span><span class="lmh-mem-pop-tag">${memZoneCfg.autoWrite?'点击可改 · 到点自动写回':'点击可改 · 手动写回'}</span></span>
        <div style="display:inline-flex;align-items:center;gap:5px;">
          <span class="lmh-mem-astro-timer" title="悬停或编辑时暂停倒计时">
            <svg class="lmh-mem-astro-svg" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8.2" fill="none" stroke="rgba(126,165,213,0.34)" stroke-width="0.8" stroke-dasharray="1.6 2.1"/><circle cx="10" cy="10" r="7" fill="none" stroke="rgba(126,165,213,0.22)" stroke-width="1.6"/><circle class="lmh-mem-astro-arc" cx="10" cy="10" r="7" fill="none" stroke="#6895CB" stroke-width="1.6" stroke-linecap="round" transform="rotate(-90 10 10)"/><path d="M10 6.2 L10.9 9.1 L13.8 10 L10.9 10.9 L10 13.8 L9.1 10.9 L6.2 10 L9.1 9.1 Z" fill="#6895CB"/></svg>
            <span data-pop-sec>${secTotal}s</span>
          </span>
          <button type="button" class="lmh-pvp-close" data-pop-close>×</button>
        </div>
      </div>
      <div class="lmh-mem-ta-wrap">
        <textarea class="lmh-mem-pop-ta" data-pop-ta>${escHtml(currentMemText||'')}</textarea>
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
    `;pop.hidden=false;positionMemFloatingBox(pop);const ta=pop.querySelector('[data-pop-ta]'),secEl=pop.querySelector('[data-pop-sec]'),stEl=pop.querySelector('[data-pop-st]');const isFocused=()=>Boolean(document.activeElement===ta||sh.activeElement===ta);ta.oninput=()=>{memRuntime.draft.cm=ta.value;memRuntime.dirtyDraft=true;if(stEl)stEl.textContent='已修改草稿，点「写回」或倒计时结束自动写入';};pop.onpointerenter=(e)=>{if(e.pointerType==='mouse')memRuntime.countdownHoverPaused=true;};pop.onpointerleave=(e)=>{if(e.pointerType==='mouse')memRuntime.countdownHoverPaused=false;};pop.querySelector('[data-pop-exp]').onclick=()=>{memRuntime.countdownHoverPaused=true;openMemShadowExpandedEditor('编辑本轮【当前记忆】',ta.value,(v)=>{ta.value=v;memRuntime.draft.cm=v;memRuntime.dirtyDraft=true;memRuntime.countdownHoverPaused=false;});};pop.querySelector('[data-pop-close]').onclick=()=>hideMemCountdownBubble();pop.querySelector('[data-pop-open]').onclick=()=>{hideMemCountdownBubble();memRuntime.panelOpen=true;memRuntime.activeTab='cm';renderMemPortalFabAndPanel();};pop.querySelector('[data-pop-write]').onclick=async()=>{memRuntime.draft.cm=formatCmPlain(ta.value);hideMemCountdownBubble();const res=await writeFullMemoryToLatestAiRow(memRuntime.currentState.latestRecord,snapshotMemDraft());showPortalToast(res.ok?'已写回最新回复':`写回失败：${res.reason}`,res.ok?'ok':'warn');};let lastTick=performance.now();const tick=(now)=>{if(!memRuntime.countdownVisible||pop.hidden)return;const dt=Math.min(120,Math.max(0,now-lastTick));lastTick=now;const paused=memRuntime.countdownHoverPaused||isFocused();pop.classList.toggle('is-paused',paused);if(!paused)memRuntime.countdownRemainMs=Math.max(0,memRuntime.countdownRemainMs-dt);if(secEl)secEl.textContent=paused?'暂停':`${Math.max(1,Math.ceil(memRuntime.countdownRemainMs/1000))}s`;if(memRuntime.countdownRemainMs<=0){const rec=memRuntime.currentState.latestRecord,snapNow=snapshotMemDraft();hideMemCountdownBubble();if(memZoneCfg.autoWrite&&!memRuntime.isStreaming&&!memRuntime.beforeSendInFlight&&rec)void writeFullMemoryToLatestAiRow(rec,snapNow);return;}
memRuntime.countdownRaf=requestAnimationFrame(tick);};memRuntime.countdownRaf=requestAnimationFrame(tick);}
function openWriteMemoryToWbModal({mode='memory',linesFromArchive=[],replaceOriginalAi=false,rawPastedForReplace=''}={}){const sh=ensureMemPortal();sh.querySelectorAll('.lmh-mp-mask.wm-mask').forEach((m)=>m.remove());const ctx=getActiveStoryContext(),snap=snapshotMemDraft();const tierChecks={pm:snap.pm.length>0,ltm:snap.pm.length===0&&snap.ltm.length>0,stm:snap.pm.length===0&&snap.ltm.length===0&&snap.stm.length>0,cm:snap.pm.length===0&&snap.ltm.length===0&&snap.stm.length===0&&Boolean(snap.cm),};const gatherLines=()=>{if(mode==='archive')return linesFromArchive.slice();const out=[];if(tierChecks.pm)out.push(...snap.pm);if(tierChecks.ltm)out.push(...snap.ltm);if(tierChecks.stm)out.push(...snap.stm);if(tierChecks.cm&&snap.cm)out.push(snap.cm);return out;};const mask=document.createElement('div');mask.className='lmh-mp-mask wm-mask';sh.appendChild(mask);let books=[],selectedWbNo='',loading=true;const detailCache=new Map();const renderDlg=()=>{const det=selectedWbNo?detailCache.get(selectedWbNo):null;const histEntry=det?.entries?.find((e)=>e.name===WB_ENTRY_MEM_HISTORY||/历史回忆总结/.test(String(e.name||'')));const startNum=detectMaxMemoryIndexInText(histEntry?.content||'')+1;const rawLines=gatherLines();const previewLines=rawLines.map((ln,idx)=>formatNumberedMemoryLine(startNum+idx,ln));mask.innerHTML=`
        <div class="lmh-mp-dialog">
          <div style="display:flex;align-items:center;justify-content:space-between;font-size:12.5px;font-weight:800;color:#446B9C;"><span>写入世界书 · 确认预览</span><button type="button" class="lmh-pvp-close" data-x>×</button></div>
          <select class="lmh-mp-select" id="lmh-wm-sel">
            ${loading?'<option value="">正在读取当前绑定与全部世界书...</option>':(books.length?books.map((b)=>`<option value="${escHtml(b.wbNo)}" ${b.wbNo===selectedWbNo?'selected':''}>${escHtml(b.label)}</option>`).join(''):'<option value="">暂无可用世界书</option>')}
          </select>
          ${mode==='memory'?`
            <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:11px;background:#fff;padding:6px 9px;border-radius:10px;border:1px solid #D8E6F5;">
              ${snap.pm.length?`<label style="display:inline-flex;align-items:center;gap:4px;"><input type="checkbox" data-tier="pm" ${tierChecks.pm?'checked':''}>永久(${snap.pm.length})</label>`:''}
              ${snap.ltm.length?`<label style="display:inline-flex;align-items:center;gap:4px;"><input type="checkbox" data-tier="ltm" ${tierChecks.ltm?'checked':''}>长期(${snap.ltm.length})</label>`:''}
              ${snap.stm.length?`<label style="display:inline-flex;align-items:center;gap:4px;"><input type="checkbox" data-tier="stm" ${tierChecks.stm?'checked':''}>短期(${snap.stm.length})</label>`:''}
              ${snap.cm?`<label style="display:inline-flex;align-items:center;gap:4px;"><input type="checkbox" data-tier="cm" ${tierChecks.cm?'checked':''}>当前(1)</label>`:''}
            </div>
          `:''}
          <div style="font-size:10.5px;color:#526174;">将自动顺延编号（从 <b>#${startNum}</b> 起，共 <b>${previewLines.length}</b> 条）：</div>
          <textarea class="lmh-mem-panel-ta" id="lmh-wm-ta" style="height:132px;">${escHtml(previewLines.join('\n'))}</textarea>
          <div style="display:flex;justify-content:flex-end;gap:7px;">
            <button type="button" class="lmh-pvp-btn" data-x>取消</button>
            <button type="button" class="lmh-pvp-btn primary" id="lmh-wm-ok" ${(!selectedWbNo||!previewLines.length||loading)?'disabled':''}>确认写入</button>
          </div>
        </div>
      `;mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.querySelectorAll('[data-tier]').forEach((c)=>{c.onchange=()=>{tierChecks[c.dataset.tier]=c.checked;renderDlg();};});mask.querySelector('#lmh-wm-sel')?.addEventListener('change',async(e)=>{selectedWbNo=e.target.value;if(selectedWbNo&&!detailCache.has(selectedWbNo)){try{detailCache.set(selectedWbNo,await apiGetWorldbookDetail(selectedWbNo));}catch(_){}}
if(mask.isConnected)renderDlg();});mask.querySelector('#lmh-wm-ok')?.addEventListener('click',async(ev)=>{const btn=ev.currentTarget,txt=String(mask.querySelector('#lmh-wm-ta')?.value||'').trim();if(!selectedWbNo||!txt)return;btn.disabled=true;btn.textContent='写入中...';try{const res=await appendHistoryMemoryToWb(selectedWbNo,txt);if(mode==='memory'){const remain={pm:tierChecks.pm?[]:snap.pm.slice(),ltm:tierChecks.ltm?[]:snap.ltm.slice(),stm:tierChecks.stm?[]:snap.stm.slice(),cm:tierChecks.cm?'':snap.cm};const ck=[tierChecks.pm?'pm':'',tierChecks.ltm?'ltm':''].filter(Boolean).join(',');memRuntime.clearedMaskKey=ck;await writeFullMemoryToLatestAiRow(memRuntime.currentState.latestRecord,remain,{allowEmpty:true,clearedMaskKey:ck});}else if(mode==='archive'){memRuntime.archivePasteDraft='';if(replaceOriginalAi&&rawPastedForReplace&&ctx?.storyId){const aiMsgs=await fetchActiveAiMessages(ctx.storyId);const lastAi=aiMsgs.length?aiMsgs[aiMsgs.length-1]:null;if(lastAi){const rep=replaceSnippetOutsideState(lastAi.rawText,rawPastedForReplace);if(rep.ok)await apiSaveMessage(lastAi.id,rep.text);}}}
mask.remove();renderMemPortalFabAndPanel();showPortalToast(`已写入世界书「${res.book.name}」的「历史回忆总结」`,'ok');}catch(err){btn.disabled=false;btn.textContent='确认写入';showPortalToast(`写入失败：${err?.message||err}`,'err');}});};renderDlg();void(async()=>{try{const[bound,listData]=await Promise.all([ctx?.storyId?resolveLiveBoundWb(ctx.storyId):Promise.resolve({wbNo:'',wbName:''}),apiGetWorldbookList(50).catch(()=>({list:state.wbList}))]);const list=Array.isArray(listData?.list)?listData.list:state.wbList;const opts=[],seen=new Set();if(bound.wbNo){opts.push({wbNo:bound.wbNo,label:`★ [当前绑定] ${bound.wbName||bound.wbNo}`});seen.add(bound.wbNo);}
for(const w of list){const no=String(w.wbNo||'');if(!no||seen.has(no))continue;seen.add(no);opts.push({wbNo:no,label:`${w.name}（${w.entryCount??'?'}条）`});}
books=opts;selectedWbNo=opts[0]?.wbNo||'';if(selectedWbNo){try{detailCache.set(selectedWbNo,await apiGetWorldbookDetail(selectedWbNo));}catch(_){}}}finally{loading=false;if(mask.isConnected)renderDlg();}})();}
function getActiveTabTextValue(tab){if(tab==='cm')return String(memRuntime.draft.cm||'');if(tab==='stm')return numberMemLines(memRuntime.draft.stm||[]);if(tab==='ltm')return numberMemLines(memRuntime.draft.ltm||[]);if(tab==='pm')return numberMemLines(memRuntime.draft.pm||[]);return'';}
function applyEditorTextToActiveTab(tab,rawVal){if(tab==='cm')memRuntime.draft.cm=String(rawVal||'');else if(tab==='stm')memRuntime.draft.stm=parseEditorTierLines(rawVal);else if(tab==='ltm')memRuntime.draft.ltm=parseEditorTierLines(rawVal);else if(tab==='pm')memRuntime.draft.pm=parseEditorTierLines(rawVal);memRuntime.dirtyDraft=true;memRuntime.statusText='已修改草稿（点「立即写回」生效，或发下条前自动写回）';updateMemPendingIndicators();}
function renderMemPortalFabAndPanel(){const sh=ensureMemPortal(),panelEl=sh.querySelector('#lmh-mem-panel');updateMemPendingIndicators();if(!panelEl)return;const ctx=getActiveStoryContext();if(!memRuntime.panelOpen||!memZoneCfg.enabled||!ctx){memRuntime.panelManualPos=null;panelEl.hidden=true;return;}
const sid=ctx.storyId,mode=getEffectiveMemMode(sid),snap=snapshotMemDraft();const N=Math.max(3,Number(memZoneCfg.shortThreshold)||10),M=Math.max(3,Number(memZoneCfg.longThreshold)||10);const showPm=Boolean(memZoneCfg.enablePermanent||snap.pm.length>0);if(!showPm&&memRuntime.activeTab==='pm')memRuntime.activeTab='ltm';const banRec=memZoneCfg.banOriginalByStory?.[sid]||{enabled:false,keywords:''};const curPreset=getCurrentMemPreset(),allPresets=getAllMemPresets();const wbTip=memRuntime.boundWbNo?`绑定世界书：${memRuntime.boundWbName||memRuntime.boundWbNo}`:'当前未绑定世界书（请先绑定）';const qtOpen=Boolean(memRuntime.qtOpen);const{longN,onceN,totalN:cmdActiveN}=getActiveQuickCmdCounts();const cmdGroupsCnt=groupExtrasItems(state.quickCmds,'cmd',false).length;const storyGroupsCnt=groupExtrasItems(state.extraStories,'story',false).length;const cmdLiveSubParts=[];if(longN>0)cmdLiveSubParts.push(`长期 ${longN}`);if(onceN>0)cmdLiveSubParts.push(`单次 ${onceN}`);const cmdSubText=cmdActiveN>0?cmdLiveSubParts.join(' · '):(state.quickCmds.length?'勾选注入世界书 · 复=填入':'点击新增指令');const buildQtListHtml=(kind)=>{const isCmd=kind==='cmd';const allItems=getExtrasListByKind(kind);const qRaw=String(memRuntime.qtSearch||'').trim().toLowerCase();const qTerms=qRaw?qRaw.split(/[\s,，]+/).filter(Boolean):[];const filtered=qTerms.length?allItems.filter((it)=>{const hay=`${it.group||EXTRAS_DEFAULT_GROUP} ${it.remark||''} ${it.content||''}`.toLowerCase();return qTerms.every((t)=>hay.includes(t));}):allItems;const groups=groupExtrasItems(filtered,kind,false);if(!groups.length){return`<div class="lmh-qt-empty">${allItems.length?'未搜索到匹配条目':`暂无${isCmd?'常用指令':'番外片段'}，点上方「+ 新增」添加`}</div>`;}
const expSet=memRuntime.qtExpandedGroups[kind];return groups.map((grp)=>{const grpHasLive=isCmd&&grp.items.some((it)=>extrasRuntime.onceIds.has(it.id)||extrasRuntime.longIds.has(it.id));const isOpen=Boolean(qTerms.length||groups.length===1||grpHasLive||expSet.has(grp.group));return`
          <div class="lmh-qt-ex-grp ${grpHasLive?'is-live':''}">
            <button type="button" class="lmh-qt-ex-ghead" data-qt-g="${escHtml(grp.group)}">
              <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${isOpen?'▾':'▸'} ${escHtml(grp.group)}</span>
              <span style="display:inline-flex;align-items:center;gap:4px;flex:0 0 auto;">
                ${grpHasLive?'<span class="lmh-qt-tag is-live">使用中</span>':''}
                <span class="lmh-qt-tag">${grp.items.length} 条</span>
              </span>
            </button>
            ${isOpen?`
              <div class="lmh-qt-ex-gbody">
                ${grp.items.map((it)=>{const tObj=getExtrasItemDisplayTitle(it,isCmd?22:24);const pvOpen=memRuntime.qtPreviewIds.has(it.id);const isLong=isCmd&&extrasRuntime.longIds.has(it.id);const isOnce=isCmd&&extrasRuntime.onceIds.has(it.id);const isLive=isLong||isOnce;return`
                    <div class="lmh-qt-ex-row-wrap ${isLive?'is-live':''}">
                      <div class="lmh-qt-ex-row">
                        ${isCmd?`<input type="checkbox" class="lmh-qt-ex-chk" data-qt-once="${escHtml(it.id)}" ${(isOnce||isLong)?'checked':''} ${isLong?'disabled':''} title="${isLong?'已开启长期开关，无需再勾选单次':'单次随发：自动注入绑定世界书，发完本轮自动删除'}">`:''}
                        <button type="button" class="lmh-qt-ex-name ${tObj.isPlain?'is-plain':''}" data-qt-pv="${escHtml(it.id)}" title="${escHtml(it.content)}">${escHtml(tObj.text)}</button>
                        ${isCmd?`<button type="button" class="lmh-mf-act-btn" data-qt-cpfill="${escHtml(it.id)}" title="复制并一键填入聊天输入框（已有字空一行追加）">复制</button>
                             <button type="button" class="lmh-qt-long-btn ${isLong?'is-on':''}" data-qt-long="${escHtml(it.id)}" title="${isLong?'点击关闭并立即从世界书删除该条':'长期每轮生效：自动注入绑定世界书，关闭即删除'}">${isLong?'长期 ✓':'长期'}</button>`:`<button type="button" class="lmh-mf-act-btn" data-qt-cp="${escHtml(it.id)}">复制</button>
                             <button type="button" class="lmh-mf-act-btn primary" data-qt-fill="${escHtml(it.id)}">填入</button>`}
                      </div>
                      ${pvOpen?`<div class="lmh-qt-ex-preview">${escHtml(it.content)}</div>`:''}
                    </div>
                  `;}).join('')}
              </div>
            `:''}
          </div>
        `;}).join('');};panelEl.innerHTML=`
      <div class="lmh-mem-panel-head" data-mem-drag>
        <div class="lmh-mem-head-left">
          <span class="lmh-mem-title-moon">${ico('moonBadge')}</span>
          <button type="button" class="lmh-mem-qt-btn ${qtOpen?'active':''}" data-pqt title="打开/收起快捷工具（不影响当前归档工具/记忆区开关）">快捷工具</button>
          <div class="lmh-mem-mode-seg" role="group">
            <button type="button" class="lmh-mem-mode-btn ${mode==='archive'?'active':''}" data-pmode="archive">${mode==='archive'?'<span class="lmh-mode-dot"></span>':''}归档工具</button>
            <button type="button" class="lmh-mem-mode-btn ${mode==='memory'?'active':''}" data-pmode="memory">${mode==='memory'?'<span class="lmh-mode-dot"></span>':''}记忆区</button>
          </div>
        </div>
        <div class="lmh-mem-head-right">
          ${qtOpen?'':'<button type="button" class="lmh-mf-act-btn" data-poff3 title="关闭官方长短期记忆并设无损3轮">官记关·3轮</button>'}
          <button type="button" class="lmh-mf-act-btn" data-pset>设置</button>
          <button type="button" class="lmh-pvp-close" data-pclose>×</button>
        </div>
      </div>

      ${qtOpen?`
        <div class="lmh-qt-wrap">
          <div class="lmh-qt-grid-2">
            <button type="button" class="lmh-qt-tile ${memRuntime.qtActiveDrawer==='cmd'?'is-open':''} ${cmdActiveN>0?'is-live':''}" data-qt-tile="cmd">
              <span class="lmh-qt-tile-top">
                <span class="lmh-qt-tile-title">指令库</span>
                ${cmdActiveN>0?`<span class="lmh-qt-tag is-live">${cmdActiveN} 生效</span>`:`<span class="lmh-qt-tag">${state.quickCmds.length} 条</span>`}
              </span>
              <span class="lmh-qt-tile-sub">${escHtml(cmdSubText)}</span>
            </button>
            <button type="button" class="lmh-qt-tile ${memRuntime.qtActiveDrawer==='story'?'is-open':''}" data-qt-tile="story">
              <span class="lmh-qt-tile-top">
                <span class="lmh-qt-tile-title">番外库</span>
                <span class="lmh-qt-tag">${state.extraStories.length} 条</span>
              </span>
              <span class="lmh-qt-tile-sub">${state.extraStories.length?`${storyGroupsCnt} 分组 · 一键复制填入`:'点击新增番外片段'}</span>
            </button>
          </div>
          ${(memRuntime.qtActiveDrawer==='cmd'||memRuntime.qtActiveDrawer==='story')?`
            <div class="lmh-qt-drawer">
              <div class="lmh-qt-bar">
                <input type="search" class="lmh-qt-search" id="lmh-qt-q" placeholder="搜关键词、备注或分组..." value="${escHtml(memRuntime.qtSearch)}">
                <button type="button" class="lmh-mf-act-btn primary" id="lmh-qt-add">+ 新增</button>
                <button type="button" class="lmh-mf-act-btn" id="lmh-qt-mgr">管理</button>
              </div>
              <div class="lmh-qt-tip ${memRuntime.qtTipFaded?'is-fading':''}" id="lmh-qt-tip">
                ${memRuntime.qtActiveDrawer==='cmd'?'勾选单次/长期会自动注入当前绑定世界书（单次发后自删 · 长期关即删）<br>点「复制」= 复制并一键填入输入框（已有字空一行追加） · 切角色清空':'点「填入」一键复制并填入输入框（已有字则空一行追加）'}
              </div>
              ${(memRuntime.qtActiveDrawer==='cmd'&&cmdActiveN>0)?`
                <div class="lmh-qt-live-bar">
                  <span>已注入世界书：${escHtml(cmdLiveSubParts.join(' · '))}</span>
                  <button type="button" class="lmh-mf-act-btn" id="lmh-qt-clear-all">全部取消</button>
                </div>
              `:''}
              <div class="lmh-qt-ex-list" id="lmh-qt-list-box">${buildQtListHtml(memRuntime.qtActiveDrawer)}</div>
            </div>
          `:''}
          <div class="lmh-qt-at-card" title="为聊天正文里的古风时辰、雅称与时长加虚线，轻点显示现代时间">
            <div class="lmh-qt-at-meta">
              <span class="lmh-qt-at-title">古风时辰</span>
              <span class="lmh-qt-at-sub">点虚线看时间</span>
            </div>
            <button type="button" class="lmh-mini-switch ${memZoneCfg.ancientTimeEnabled!==false?'is-on':''}" data-qt-at-sw role="switch" aria-checked="${memZoneCfg.ancientTimeEnabled!==false?'true':'false'}">
              <span class="lmh-mini-switch-knob"></span>
            </button>
          </div>
        </div>
      `:(mode==='archive'?`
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
      `:`
        <div class="lmh-mem-ch-tip">
          <span title="${escHtml(wbTip)}">${escHtml(wbTip)}</span>
          <div style="display:inline-flex;gap:4px;flex:0 0 auto;">
            <button type="button" class="lmh-mf-act-btn ${memRuntime.presetPickerOpen?'primary':''}" data-ptpl>切换模板</button>
            <button type="button" class="lmh-mf-act-btn" data-prefresh>刷新</button>
          </div>
        </div>
        ${memRuntime.presetPickerOpen?`
          <div class="lmh-mem-tpl-picker">
            ${allPresets.map((pr)=>`<button type="button" class="lmh-mem-tpl-opt ${pr.id===curPreset.id?'active':''}" data-ppick="${escHtml(pr.id)}"><span>${escHtml(pr.name)}</span><span style="font-size:9.5px;opacity:.85;">${pr.id===curPreset.id?'当前选用':'点击切换'}</span></button>`).join('')}
          </div>
        `:''}
        <div class="lmh-mem-tabs ${showPm?'cols-4':''}">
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
              ${banRec.enabled?`<button type="button" class="lmh-mem-block-pill" data-pbpill>${banRec.keywords?`已禁用：${escHtml(banRec.keywords)} ✎`:'待填写标签 ✎'}</button>`:''}
            </div>
            <button type="button" class="lmh-mini-switch ${banRec.enabled?'is-on':''}" data-pbsw><span class="lmh-mini-switch-knob"></span></button>
          </div>
          ${(banRec.enabled&&memRuntime.blockEditorOpen)?`
            <div style="display:flex;gap:5px;padding-top:4px;border-top:1px dashed rgba(186,208,234,0.75);">
              <input type="text" class="lmh-mem-inp" data-pbkw placeholder="如：原卡记忆区折叠栏标题-Diary（逗号分隔）" value="${escHtml(banRec.keywords||'')}" style="flex:1;">
              <button type="button" class="lmh-pvp-btn primary" data-pbsave>保存并同步</button>
            </div>
          `:''}
        </div>
        <div class="lmh-mem-panel-status" data-pstatus>${escHtml(memRuntime.statusText)}</div>
      `)}
    `;const wasVisible=!panelEl.hidden;panelEl.hidden=false;positionMemFloatingBox(panelEl,wasVisible);panelEl.querySelector('[data-pclose]').onclick=()=>{memRuntime.panelOpen=false;memRuntime.panelManualPos=null;panelEl.hidden=true;};panelEl.querySelector('[data-poff3]')?.addEventListener('click',()=>void applyOfficialMemoryOffAnd3Rounds(sid,false));panelEl.querySelector('[data-pset]').onclick=()=>{memRuntime.panelOpen=false;panelEl.hidden=true;openPanelAnimated();navigateTo('memory');};panelEl.querySelector('[data-pqt]').onclick=()=>{memRuntime.qtOpen=!memRuntime.qtOpen;clearTimeout(memRuntime.qtTipTimer);renderMemPortalFabAndPanel();};panelEl.querySelectorAll('[data-pmode]').forEach((b)=>{b.onclick=()=>{const nextM=b.dataset.pmode;if(memRuntime.qtOpen){memRuntime.qtOpen=false;if(nextM!==mode)void setMemZoneMode(nextM,false);else renderMemPortalFabAndPanel();}else if(nextM!==mode){void setMemZoneMode(nextM,false);}};});if(qtOpen){panelEl.querySelector('[data-qt-at-sw]')?.addEventListener('click',async()=>{memZoneCfg.ancientTimeEnabled=!(memZoneCfg.ancientTimeEnabled!==false);await saveMemZoneCfgNow();if(typeof syncAncientTimeRuntime==='function')syncAncientTimeRuntime();renderMemPortalFabAndPanel();showPortalToast(memZoneCfg.ancientTimeEnabled?'已开启古风时辰标注':'已关闭古风时辰标注','ok',2000);});panelEl.querySelector('#lmh-qt-clear-all')?.addEventListener('click',()=>{void clearAllActiveQuickCmds({silent:false});});const bindQtListEvents=()=>{const kind=memRuntime.qtActiveDrawer;const box=panelEl.querySelector('#lmh-qt-list-box');if(!box||!kind)return;const list=getExtrasListByKind(kind);box.querySelectorAll('[data-qt-g]').forEach((btn)=>{btn.onclick=()=>{const g=btn.dataset.qtG;const s=memRuntime.qtExpandedGroups[kind];if(s.has(g))s.delete(g);else s.add(g);box.innerHTML=buildQtListHtml(kind);bindQtListEvents();};});box.querySelectorAll('[data-qt-once]').forEach((chk)=>{chk.onchange=()=>{void toggleQuickCmdOnce(chk.dataset.qtOnce);};});box.querySelectorAll('[data-qt-long]').forEach((btn)=>{btn.onclick=()=>{void toggleQuickCmdLong(btn.dataset.qtLong);};});box.querySelectorAll('[data-qt-pv]').forEach((btn)=>{btn.onclick=()=>{const id=btn.dataset.qtPv;if(memRuntime.qtPreviewIds.has(id))memRuntime.qtPreviewIds.delete(id);else memRuntime.qtPreviewIds.add(id);box.innerHTML=buildQtListHtml(kind);bindQtListEvents();};});box.querySelectorAll('[data-qt-cpfill]').forEach((btn)=>{btn.onclick=()=>{const it=list.find((x)=>x.id===btn.dataset.qtCpfill);if(it)void fillExtrasItemIntoChatInput(it,{closeMemPanel:true,closeMainPanel:false});};});box.querySelectorAll('[data-qt-cp]').forEach((btn)=>{btn.onclick=async()=>{const it=list.find((x)=>x.id===btn.dataset.qtCp);if(!it)return;const ok=await copyToClipboard(it.content);showPortalToast(ok?`已复制${kind==='story'?'番外':'指令'}`:'复制失败',ok?'ok':'warn');};});box.querySelectorAll('[data-qt-fill]').forEach((btn)=>{btn.onclick=()=>{const it=list.find((x)=>x.id===btn.dataset.qtFill);if(it)void fillExtrasItemIntoChatInput(it,{closeMemPanel:true,closeMainPanel:false});};});};panelEl.querySelectorAll('[data-qt-tile]').forEach((tile)=>{tile.onclick=()=>{const nextD=tile.dataset.qtTile;clearTimeout(memRuntime.qtTipTimer);if(memRuntime.qtActiveDrawer===nextD){memRuntime.qtActiveDrawer='';memRuntime.qtTipFaded=false;}else{memRuntime.qtActiveDrawer=nextD;memRuntime.qtSearch='';memRuntime.qtTipFaded=false;}
renderMemPortalFabAndPanel();};});if(memRuntime.qtActiveDrawer==='cmd'||memRuntime.qtActiveDrawer==='story'){const kind=memRuntime.qtActiveDrawer;const qInp=panelEl.querySelector('#lmh-qt-q');bindSearchInputWithIme(qInp,(val)=>{memRuntime.qtSearch=val;const box=panelEl.querySelector('#lmh-qt-list-box');if(box){box.innerHTML=buildQtListHtml(kind);bindQtListEvents();}});panelEl.querySelector('#lmh-qt-add').onclick=()=>openExtrasItemEditorModal(kind,null);panelEl.querySelector('#lmh-qt-mgr').onclick=()=>{memRuntime.panelOpen=false;panelEl.hidden=true;state.extrasTab=kind;openPanelAnimated();navigateTo('extras');};bindQtListEvents();if(!memRuntime.qtTipFaded){clearTimeout(memRuntime.qtTipTimer);memRuntime.qtTipTimer=setTimeout(()=>{memRuntime.qtTipTimer=0;memRuntime.qtTipFaded=true;const tipEl=memRuntime.portalShadow?.querySelector('#lmh-qt-tip');if(tipEl)tipEl.classList.add('is-fading');},5000);}}
return;}
if(mode==='archive'){const ta=panelEl.querySelector('#lmh-arc-ta'),chk=panelEl.querySelector('#lmh-arc-rep');ta.oninput=()=>{memRuntime.archivePasteDraft=ta.value;};chk.onchange=()=>{memRuntime.archiveReplaceBubble=chk.checked;};panelEl.querySelector('#lmh-arc-exp').onclick=()=>openMemShadowExpandedEditor('手动归档回忆粘贴',ta.value,(v)=>{ta.value=v;memRuntime.archivePasteDraft=v;});panelEl.querySelector('#lmh-arc-clear').onclick=()=>{memRuntime.archivePasteDraft='';ta.value='';};panelEl.querySelector('#lmh-arc-write').onclick=()=>{const raw=String(ta.value||'').trim(),lines=raw.replace(/\r\n/g,'\n').split('\n').map(cleanMemItemLine).filter(Boolean);if(!lines.length){showPortalToast('请先粘贴需要归档的回忆内容','warn');return;}
openWriteMemoryToWbModal({mode:'archive',linesFromArchive:lines,replaceOriginalAi:Boolean(chk.checked),rawPastedForReplace:raw});};return;}
const edTa=panelEl.querySelector('[data-pedit]');edTa.oninput=()=>{applyEditorTextToActiveTab(memRuntime.activeTab,edTa.value);const curS=snapshotMemDraft(),setT=(k,t)=>{const e=panelEl.querySelector(`[data-tcnt="${k}"]`);if(e)e.textContent=t;};setT('cm',curS.cm?'1条':'0条');setT('stm',`${curS.stm.length}/${N}`);setT('ltm',memZoneCfg.enablePermanent?`${curS.ltm.length}/${M}`:`${curS.ltm.length}条`);setT('pm',`${curS.pm.length}条`);};panelEl.querySelector('[data-pexp]').onclick=()=>openMemShadowExpandedEditor('编辑当前分区',edTa.value,(v)=>{edTa.value=v;applyEditorTextToActiveTab(memRuntime.activeTab,v);});panelEl.querySelectorAll('[data-ptab]').forEach((b)=>{b.onclick=()=>{memRuntime.activeTab=b.dataset.ptab;renderMemPortalFabAndPanel();};});panelEl.querySelector('[data-pauto]').onchange=async(e)=>{memZoneCfg.autoWrite=e.target.checked;await saveMemZoneCfgNow();if(uiReady&&state.view==='memory')renderMemorySettingsView();};panelEl.querySelector('[data-ptpl]').onclick=()=>{memRuntime.presetPickerOpen=!memRuntime.presetPickerOpen;renderMemPortalFabAndPanel();};panelEl.querySelectorAll('[data-ppick]').forEach((b)=>{b.onclick=async()=>{memZoneCfg.presetId=b.dataset.ppick;memRuntime.presetPickerOpen=false;await saveMemZoneCfgNow();renderMemPortalFabAndPanel();await syncMemOutputEntryToBoundWb(sid,true,false);};});panelEl.querySelector('[data-prefresh]').onclick=async()=>{await hydrateCurrentChatMemoryState(ctx,{forceResetDirty:true});await syncMemOutputEntryToBoundWb(sid,true,false);};panelEl.querySelectorAll('[data-pact]').forEach((b)=>{b.onclick=async()=>{const act=b.dataset.pact;if(act==='write'){const res=await writeFullMemoryToLatestAiRow(memRuntime.currentState.latestRecord,snapshotMemDraft());showPortalToast(res.ok?'已写回最新回复':`写回失败：${res.reason}`,res.ok?'ok':'warn');}
else if(act==='read'){await hydrateCurrentChatMemoryState(ctx,{forceResetDirty:true});showPortalToast('已重读对话并更新记忆池','ok');}
else if(act==='copy-tab'){const ok=await copyToClipboard(getActiveTabTextValue(memRuntime.activeTab));showPortalToast(ok?'已复制当前分区':'复制失败',ok?'ok':'warn');}
else if(act==='copy-all'){const ok=await copyToClipboard('【记忆区】\n'+formatFullMemoryInner(snapshotMemDraft(),'',showPm)+'\n【/记忆区】');showPortalToast(ok?'已复制完整记忆区':'复制失败',ok?'ok':'warn');}
else if(act==='sync-wb'){openWriteMemoryToWbModal({mode:'memory'});}};});panelEl.querySelector('[data-pbpill]')?.addEventListener('click',()=>{memRuntime.blockEditorOpen=!memRuntime.blockEditorOpen;renderMemPortalFabAndPanel();});panelEl.querySelector('[data-pbsw]').onclick=async()=>{const prev=memZoneCfg.banOriginalByStory?.[sid]||{enabled:false,keywords:''};const turningOn=!prev.enabled;memZoneCfg.banOriginalByStory[sid]={enabled:turningOn,keywords:prev.keywords||''};await saveMemZoneCfgNow();memRuntime.blockEditorOpen=turningOn&&!prev.keywords;renderMemPortalFabAndPanel();if(!turningOn||prev.keywords)await syncMemOutputEntryToBoundWb(sid,true,false);};panelEl.querySelector('[data-pbsave]')?.addEventListener('click',async()=>{const kw=parseBanKeywordsList(panelEl.querySelector('[data-pbkw]')?.value||'').join('、');if(!kw){showPortalToast('请输入要禁用的折叠栏标题','warn');return;}
memZoneCfg.banOriginalByStory[sid]={enabled:true,keywords:kw};memRuntime.blockEditorOpen=false;await saveMemZoneCfgNow();renderMemPortalFabAndPanel();await syncMemOutputEntryToBoundWb(sid,true,false);});}
function renderMemorySettingsView(){listEl.classList.remove('is-home');controlsEl.innerHTML='';const ctx=getActiveStoryContext();const sid=ctx?ctx.storyId:'';const mode=getEffectiveMemMode(sid);const isMemoryMode=mode==='memory';const isDiffFromGlobal=Boolean(sid&&mode!==memZoneCfg.defaultMode);const preset=getCurrentMemPreset();const allPresets=getAllMemPresets();const isBuiltinPreset=Boolean(preset.builtin);const fullDirective=buildMemOutputDirectiveText();const dirTokens=estimateTokens(fullDirective);const N=Math.max(3,Number(memZoneCfg.shortThreshold)||10);const M=Math.max(3,Number(memZoneCfg.longThreshold)||10);const shortArchPrefix='直接读取最新一条【记忆区】中【短期记忆】的 [1] 至 [{{N}}] 条，合并归纳为 1 条长期记忆：';const shortArchSuffix=LOCKED_SHORT_ARCHIVE_TAIL;const longArchPrefix='直接读取最新一条【记忆区】中【长期记忆】的 [1] 至 [{{M}}] 条，合并归纳为 1 条永久记忆：';const longArchSuffix=LOCKED_LONG_ARCHIVE_TAIL;listEl.innerHTML=`
      <div class="lmh-mz-wrap">
        <!-- 卡片 1：顶部模式切换 + 打开聊天页工具按钮 + 状态说明 -->
        <div class="lmh-mz-card">
          <div class="lmh-mz-head">
            <div style="display:inline-flex;align-items:center;gap:7px;">
              <span class="lmh-mz-moon-ico" aria-hidden="true">${ico('moonBadge')}</span>
              <div class="lmh-mz-mode-seg" role="group">
                <button type="button" class="lmh-mz-mode-btn ${!isMemoryMode?'active':''}" data-mz-mode="archive">归档工具</button>
                <button type="button" class="lmh-mz-mode-btn ${isMemoryMode?'active':''}" data-mz-mode="memory">记忆区</button>
              </div>
            </div>
            <button type="button" class="lmh-mini-switch ${memZoneCfg.enabled?'is-on':''}" id="mz-master-sw" aria-label="记忆区悬浮挂件开关"></button>
          </div>

          <button type="button" class="lmh-mz-open-btn" id="mz-open-chat-tool">
            ${ico('miniMoon')}<span>${isMemoryMode?'打开聊天页记忆面板':'打开聊天页归档工具'}</span>
          </button>

          <div class="lmh-mz-note-box">
            ${!isMemoryMode?`<span>${ctx?'当前对话「归档工具」：不往世界书注入记忆指令':'全局默认「归档工具」：不往世界书注入记忆指令（各对话可在聊天页独立切换）'}</span>`:`<span>当前输出规则占用：<b>${dirTokens} token</b></span>`}
            <div style="display:inline-flex;gap:5px;flex:0 0 auto;">
              ${isDiffFromGlobal?'<button type="button" class="lmh-jump-link secondary" id="mz-set-global" style="font-size:9.5px;padding:2px 8px;">设为全局默认</button>':''}
              <button type="button" class="lmh-jump-link secondary" id="mz-off3" style="font-size:9.5px;padding:2px 8px;">官记关·3轮</button>
            </div>
          </div>
        </div>

        <!-- 卡片 2：记忆区设置（归档工具模式下灰显锁死） -->
        <div class="lmh-mz-card ${!isMemoryMode?'is-locked':''}">
          <div class="lmh-mz-head">
            <span class="lmh-mz-title">记忆区设置</span>
            ${!isMemoryMode?`<span class="lmh-mz-lock-pill">${ico('lock')}<span>切至记忆区后可调</span></span>`:'<span class="lmh-mz-subhint">悬浮秒数 · 归档阈值</span>'}
          </div>
          <div class="lmh-mz-lock-body" style="display:flex;flex-direction:column;gap:7px;">
            <div class="lmh-mz-subbox">
              <div class="lmh-mz-cell-lbl">
                <span class="lmh-mz-cell-t">记忆区显示</span>
                <span class="lmh-mz-cell-s">聊天气泡内的展示方式</span>
              </div>
              <div class="lmh-mz-disp-seg">
                <button type="button" class="lmh-mz-disp-btn ${memZoneCfg.displayMode==='hide'?'active':''}" data-mz-disp="hide">隐藏</button>
                <button type="button" class="lmh-mz-disp-btn ${memZoneCfg.displayMode==='collapse'?'active':''}" data-mz-disp="collapse">折叠栏</button>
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
                <button type="button" class="lmh-mini-switch ${memZoneCfg.autoWrite?'is-on':''}" id="mz-auto-sw"></button>
              </div>
              <div class="lmh-mz-subbox">
                <div class="lmh-mz-cell-lbl"><span class="lmh-mz-cell-t">永久记忆归档</span><span class="lmh-mz-cell-s">开启四级归档</span></div>
                <button type="button" class="lmh-mini-switch ${memZoneCfg.enablePermanent?'is-on':''}" id="mz-perm-sw"></button>
              </div>
            </div>

            ${memZoneCfg.enablePermanent?`
              <div class="lmh-mz-subbox">
                <div class="lmh-mz-cell-lbl"><span class="lmh-mz-cell-t">长期归档进永久</span><span class="lmh-mz-cell-s">满条数自动归纳为永久记忆</span></div>
                <div class="lmh-mz-num-wrap"><input type="number" class="lmh-mz-num" id="mz-long-m" min="3" max="30" value="${M}"><span style="font-size:10.5px;color:#766E6B;">条</span></div>
              </div>
            `:''}

            <div class="lmh-mz-subbox">
              <div class="lmh-mz-cell-lbl"><span class="lmh-mz-cell-t">自动关闭官方记忆并设 3 轮</span><span class="lmh-mz-cell-s">开启记忆区时自动接管官方无损上下文</span></div>
              <button type="button" class="lmh-mini-switch ${memZoneCfg.autoTakeoverOfficial?'is-on':''}" id="mz-takeover-sw"></button>
            </div>
          </div>
        </div>

        <!-- 卡片 3：写入世界书 · 历史回忆格式（归档工具模式下也始终可调！） -->
        <div class="lmh-mz-card">
          <span class="lmh-mz-title">写入世界书 · 历史回忆的格式</span>
          <select class="lmh-mz-sel" id="mz-num-style">
            <option value="star_zh" ${memZoneCfg.numberingStyle==='star_zh'?'selected':''}>* [回忆1]：内容（全角冒号 · 自动顺延）</option>
            <option value="star_en" ${memZoneCfg.numberingStyle==='star_en'?'selected':''}>* [回忆1]: 内容（半角冒号 · 自动顺延）</option>
            <option value="bracket" ${memZoneCfg.numberingStyle==='bracket'?'selected':''}>[1] 内容（方括号 · 自动顺延）</option>
            <option value="custom" ${memZoneCfg.numberingStyle==='custom'?'selected':''}>自定义模板（{{n}} 编号 · {{text}} 内容）</option>
          </select>
          ${memZoneCfg.numberingStyle==='custom'?`<input type="text" class="lmh-input" id="mz-num-tpl" placeholder="使用 {{n}} 表示编号，{{text}} 表示内容" value="${escHtml(memZoneCfg.customNumberingTpl)}">`:''}
          <div style="font-size:10.5px;color:#767E8A;line-height:1.48;">按当前对话绑定世界书「历史回忆总结」已有最大编号顺延写入（归档工具与记忆区均适用）。</div>
        </div>

        <!-- 卡片 4：记忆与归档规则（归档工具模式下灰显锁死；含带锁头尾预览、+ 新建、折叠归档规则、同步刷新/保存） -->
        <div class="lmh-mz-card ${!isMemoryMode?'is-locked':''}">
          <div class="lmh-mz-head" style="flex-wrap:wrap;">
            <span class="lmh-mz-title">记忆与归档规则</span>
            ${!isMemoryMode?`<span class="lmh-mz-lock-pill">${ico('lock')}<span>切至记忆区后可调</span></span>`:`<div style="display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;">
                   <select class="lmh-mz-sel sm" id="mz-preset-sel">
                     ${allPresets.map((pr)=>`<option value="${escHtml(pr.id)}" ${pr.id===preset.id?'selected':''}>${escHtml(pr.name)}</option>`).join('')}
                   </select>
                   <button type="button" class="lmh-jump-link is-solid" id="mz-new-preset" style="height:26px;padding:0 10px;">+ 新建</button>
                   ${!isBuiltinPreset?'<button type="button" class="lmh-jump-link danger-soft" id="mz-del-preset" style="height:26px;padding:0 8px;">删除</button>':''}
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
            <textarea class="lmh-mz-ta" id="mz-prompt-body" ${isBuiltinPreset?'readonly':''} placeholder="输入总结要求（建议保留中文括号）...">${escHtml(preset.body)}</textarea>
            <div class="lmh-mz-lock-box">${ico('lock')}<span>${escHtml(preset.suffix)}</span></div>

            <div style="font-size:10px;color:#7A8492;line-height:1.45;">
              ${isBuiltinPreset?'预设模板不可直接修改，点「+ 新建」可自定义；带锁区块为脚本运行必需字段，无法改动。':'自定义模板已解锁：可直接编辑中间要求并点击下方「保存」；带锁区块为脚本运行必需字段。'}
            </div>

            <details class="lmh-mz-fold">
              <summary>长期记忆归档规则</summary>
              <div class="lmh-mz-fold-body">
                <div class="lmh-mz-lock-box">${ico('lock')}<span>${escHtml(shortArchPrefix)}</span></div>
                <textarea class="lmh-mz-ta" id="mz-short-arch-body" style="min-height:66px;" ${isBuiltinPreset?'readonly':''}>${escHtml(preset.shortArchiveBody||DEFAULT_SHORT_ARCHIVE_BODY)}</textarea>
                <div class="lmh-mz-lock-box">${ico('lock')}<span>${escHtml(shortArchSuffix)}</span></div>
              </div>
            </details>

            ${memZoneCfg.enablePermanent?`
              <details class="lmh-mz-fold">
                <summary>永久记忆归档规则</summary>
                <div class="lmh-mz-fold-body">
                  <div class="lmh-mz-lock-box">${ico('lock')}<span>${escHtml(longArchPrefix)}</span></div>
                  <textarea class="lmh-mz-ta" id="mz-long-arch-body" style="min-height:66px;" ${isBuiltinPreset?'readonly':''}>${escHtml(preset.longArchiveBody||DEFAULT_LONG_ARCHIVE_BODY)}</textarea>
                  <div class="lmh-mz-lock-box">${ico('lock')}<span>${escHtml(longArchSuffix)}</span></div>
                </div>
              </details>
            `:''}

            <div class="lmh-mz-foot-btns">
              <button type="button" class="lmh-mz-btn" id="mz-btn-sync">同步刷新</button>
              <button type="button" class="lmh-mz-btn primary" id="mz-btn-save">保存</button>
            </div>
          </div>
        </div>
      </div>
    `;listEl.querySelector('#mz-master-sw')?.addEventListener('click',()=>void setMemZoneEnabled(!memZoneCfg.enabled));listEl.querySelectorAll('[data-mz-mode]').forEach((b)=>{b.onclick=()=>void setMemZoneMode(b.dataset.mzMode,false);});listEl.querySelector('#mz-open-chat-tool')?.addEventListener('click',async()=>{const c=getActiveStoryContext();if(!c){showToast('请先进入任意角色对话页后再打开浮窗','warn');return;}
if(!memZoneCfg.enabled)await setMemZoneEnabled(true);closePanelAnimated();hideMemCountdownBubble();memRuntime.panelOpen=true;renderMemPortalFabAndPanel();});listEl.querySelector('#mz-set-global')?.addEventListener('click',async()=>{memZoneCfg.defaultMode=mode;await saveMemZoneCfgNow();showToast(`已将「${mode==='memory'?'记忆区':'归档工具'}」设为全局默认`,'ok');renderMemorySettingsView();});listEl.querySelector('#mz-off3')?.addEventListener('click',()=>void applyOfficialMemoryOffAnd3Rounds('',false));listEl.querySelectorAll('[data-mz-disp]').forEach((b)=>{b.onclick=async()=>{memZoneCfg.displayMode=b.dataset.mzDisp==='hide'?'hide':'collapse';await saveMemZoneCfgNow();schedulePurifyChatBubbles(40);renderMemorySettingsView();};});listEl.querySelector('#mz-pop-sec')?.addEventListener('change',async(e)=>{memZoneCfg.popupSeconds=Math.max(5,Math.min(30,Number(e.target.value)||10));e.target.value=String(memZoneCfg.popupSeconds);await saveMemZoneCfgNow();});listEl.querySelector('#mz-short-n')?.addEventListener('change',async(e)=>{memZoneCfg.shortThreshold=Math.max(3,Math.min(30,Number(e.target.value)||10));e.target.value=String(memZoneCfg.shortThreshold);await saveMemZoneCfgNow();updateMemPendingIndicators();renderMemorySettingsView();});listEl.querySelector('#mz-auto-sw')?.addEventListener('click',async()=>{memZoneCfg.autoWrite=!memZoneCfg.autoWrite;await saveMemZoneCfgNow();renderMemorySettingsView();});listEl.querySelector('#mz-perm-sw')?.addEventListener('click',async()=>{memZoneCfg.enablePermanent=!memZoneCfg.enablePermanent;await saveMemZoneCfgNow();renderMemorySettingsView();});listEl.querySelector('#mz-takeover-sw')?.addEventListener('click',async()=>{memZoneCfg.autoTakeoverOfficial=!memZoneCfg.autoTakeoverOfficial;await saveMemZoneCfgNow();renderMemorySettingsView();});listEl.querySelector('#mz-long-m')?.addEventListener('change',async(e)=>{memZoneCfg.longThreshold=Math.max(3,Math.min(30,Number(e.target.value)||10));e.target.value=String(memZoneCfg.longThreshold);await saveMemZoneCfgNow();renderMemorySettingsView();});listEl.querySelector('#mz-num-style')?.addEventListener('change',async(e)=>{memZoneCfg.numberingStyle=e.target.value;await saveMemZoneCfgNow();renderMemorySettingsView();});listEl.querySelector('#mz-num-tpl')?.addEventListener('change',async(e)=>{memZoneCfg.customNumberingTpl=String(e.target.value||'').trim()||'* [回忆{{n}}]：{{text}}';await saveMemZoneCfgNow();});listEl.querySelector('#mz-preset-sel')?.addEventListener('change',async(e)=>{memZoneCfg.presetId=e.target.value;await saveMemZoneCfgNow();renderMemorySettingsView();if(ctx&&memZoneCfg.enabled&&isMemoryMode)await syncMemOutputEntryToBoundWb(ctx.storyId,true,false);});listEl.querySelector('#mz-new-preset')?.addEventListener('click',()=>{const portal=ensurePortal();portal.querySelectorAll('.lmh-mask.mz-new-mask').forEach((m)=>m.remove());const mask=document.createElement('div');mask.className='lmh-mask mz-new-mask';const defName=`自定义规则 ${memZoneCfg.customPresets.length+1}`;let baseTplId=preset.cardType==='builtin'?'replace_mem':'new_mem';const renderNewDlg=()=>{const chosenBase=MEM_PRESETS.find((x)=>x.id===baseTplId)||MEM_PRESETS[0];mask.innerHTML=`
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
const chosen=MEM_PRESETS.find((x)=>x.id===baseTplId)||MEM_PRESETS[0];const item={id:`mp_${Date.now().toString(36)}`,name,cardType:chosen.cardType,builtin:false,prefix:chosen.prefix,body:preset.body||chosen.body,suffix:chosen.suffix,shortArchiveBody:preset.shortArchiveBody||DEFAULT_SHORT_ARCHIVE_BODY,longArchiveBody:preset.longArchiveBody||DEFAULT_LONG_ARCHIVE_BODY};memZoneCfg.customPresets.push(item);memZoneCfg.presetId=item.id;await saveMemZoneCfgNow();mask.remove();showToast(`已新建「${name}」，现在可编辑中间规则`,'ok');renderMemorySettingsView();};};portal.appendChild(mask);renderNewDlg();});listEl.querySelector('#mz-del-preset')?.addEventListener('click',async()=>{if(isBuiltinPreset||!W.confirm(`确认删除自定义规则「${preset.name}」吗？`))return;memZoneCfg.customPresets=memZoneCfg.customPresets.filter((x)=>x.id!==preset.id);memZoneCfg.presetId=MEM_PRESETS[0].id;await saveMemZoneCfgNow();renderMemorySettingsView();});listEl.querySelector('#mz-copy-dir')?.addEventListener('click',async()=>{showToast(await copyToClipboard(buildMemOutputDirectiveText())?'已复制记忆区输出指令':'复制失败','ok');});listEl.querySelector('#mz-prompt-body')?.addEventListener('input',(e)=>{if(isBuiltinPreset)return;const tokLbl=listEl.querySelector('#mz-tok-lbl');if(tokLbl)tokLbl.textContent=`${estimateTokens(`${preset.prefix}${e.target.value}\n${preset.suffix}`)} tok`;});listEl.querySelector('#mz-btn-sync')?.addEventListener('click',async()=>{if(ctx){await hydrateCurrentChatMemoryState(ctx,{forceResetDirty:true});showToast('已刷新当前对话与世界书状态','ok');}
else{await saveMemZoneCfgNow();showToast('已刷新配置','ok');}
renderMemorySettingsView();});listEl.querySelector('#mz-btn-save')?.addEventListener('click',async()=>{const pI=listEl.querySelector('#mz-pop-sec'),sI=listEl.querySelector('#mz-short-n'),lI=listEl.querySelector('#mz-long-m');if(pI)memZoneCfg.popupSeconds=Math.max(5,Math.min(30,Number(pI.value)||10));if(sI)memZoneCfg.shortThreshold=Math.max(3,Math.min(30,Number(sI.value)||10));if(lI)memZoneCfg.longThreshold=Math.max(3,Math.min(30,Number(lI.value)||10));if(!isBuiltinPreset){const target=memZoneCfg.customPresets.find((x)=>x.id===preset.id);if(target){const bE=listEl.querySelector('#mz-prompt-body'),saE=listEl.querySelector('#mz-short-arch-body'),laE=listEl.querySelector('#mz-long-arch-body');if(bE&&bE.value.trim())target.body=bE.value.trim();if(saE&&saE.value.trim())target.shortArchiveBody=saE.value.trim();if(laE&&laE.value.trim())target.longArchiveBody=laE.value.trim();}}
await saveMemZoneCfgNow();if(ctx&&memZoneCfg.enabled&&isMemoryMode)await syncMemOutputEntryToBoundWb(ctx.storyId,true,false);showToast('记忆区设置已保存','ok');renderMemorySettingsView();});}
const STYLE_CSS=`
    :host {
      --bg-glass: linear-gradient(180deg, rgba(217, 229, 241, 0.86) 0%, rgba(235, 241, 248, 0.84) 36%, rgba(249, 246, 242, 0.90) 100%);
      --bg-card: rgba(255, 255, 255, 0.88);
      --bg-card-hover: rgba(255, 255, 255, 0.98);
      --border: rgba(203, 216, 232, 0.55);
      --border-strong: rgba(146, 178, 214, 0.78);
      --salt-blue: #84A9D6;
      --salt-blue-deep: #6E94C4;
      --salt-grad: linear-gradient(135deg, #95B7DF 0%, #7EA5D5 100%);
      --salt-soft-grad: linear-gradient(135deg, #A4C2E5 0%, #8BB0DC 100%);
      --caramel-grad: linear-gradient(135deg, #E7BA82 0%, #D9A366 100%);
      --rose-grad: linear-gradient(135deg, #E5929F 0%, #D47888 100%);
      --oreo-title: #3E3431;
      --oreo-main: #4C4340;
      --oreo-sub: #766E6B;
      --oreo-muted: #9C9694;
      --shadow-panel: 0 22px 54px rgba(88, 110, 138, 0.20), 0 4px 16px rgba(62, 52, 49, 0.06);
      --shadow-card: 0 4px 14px rgba(112, 134, 160, 0.07), 0 1px 2px rgba(62, 52, 49, 0.03);
      --shadow-pill: 0 3px 10px rgba(126, 165, 213, 0.30);
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif;
      color: var(--oreo-main);
      color-scheme: light;
      scrollbar-color: auto !important; scrollbar-width: auto !important;
    }
    * { box-sizing: border-box; scrollbar-color: auto !important; scrollbar-width: auto !important; }
    button, input, select, textarea { font-family: inherit; } button { touch-action: manipulation; }
    [hidden] { display: none !important; }
    .lmh-svg { width: 13px; height: 13px; flex: 0 0 13px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; display: inline-block; vertical-align: middle; }

    @keyframes lmh-sc-spin-cw { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    @keyframes lmh-sc-spin-ccw { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
    @keyframes lmh-sc-core-pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.09); } }
    @keyframes lmh-sc-twinkle { 0%, 100% { opacity: 0.42; transform: scale(0.84); } 50% { opacity: 1; transform: scale(1.16); } }
    @keyframes lmh-star-breathe { 0%, 100% { filter: drop-shadow(0 0 2.5px rgba(255,255,255,0.92)) drop-shadow(0 0 4.5px rgba(126,174,234,0.44)); } 50% { filter: drop-shadow(0 0 4.5px rgba(255,255,255,1)) drop-shadow(0 0 8px rgba(126,174,234,0.74)); } }
    @keyframes lmh-diamond-side { 0%, 100% { transform: rotate(45deg) scale(1); background: rgba(255,255,255,0.94); border-color: #6E97C9; } 38% { transform: rotate(225deg) scale(1.22); background: #8CB6E3; border-color: #ffffff; } 72% { transform: rotate(225deg) scale(1); background: rgba(255,255,255,0.94); border-color: #6E97C9; } }
    @keyframes lmh-diamond-mid { 0%, 100% { transform: rotate(45deg) scale(1); background: #7CA5D6; border-color: #ffffff; } 38% { transform: rotate(225deg) scale(1.24); background: #5389CB; border-color: #ffffff; } 72% { transform: rotate(225deg) scale(1); background: #7CA5D6; border-color: #ffffff; } }
    @keyframes lmh-astro-spin-cw { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

    .lmh-star-emblem { width: 24px; height: 24px; flex: 0 0 24px; color: #6B97CC; overflow: visible; animation: lmh-star-breathe 3.6s ease-in-out infinite; }
    .lmh-star-emblem .lmh-sc-outer { transform-origin: 14px 14px; animation: lmh-sc-spin-cw 20s linear infinite; }
    .lmh-star-emblem .lmh-sc-inner { transform-origin: 14px 14px; animation: lmh-sc-spin-ccw 15s linear infinite; }
    .lmh-star-emblem .lmh-sc-core { transform-origin: 14px 14px; animation: lmh-sc-core-pulse 3.4s ease-in-out infinite; }
    .lmh-star-emblem .lmh-sc-spark1 { transform-origin: 22.8px 6px; animation: lmh-sc-twinkle 3.0s ease-in-out infinite; }
    .lmh-star-emblem .lmh-sc-spark2 { transform-origin: 5.2px 21.8px; animation: lmh-sc-twinkle 3.0s ease-in-out 1.5s infinite; }

    /* ── 原版侧边悬浮入口 ── */
    #lmh-fab {
      position: fixed; z-index: 2147483645; overflow: visible; pointer-events: auto;
      display: flex; align-items: center; justify-content: center;
      background: linear-gradient(155deg, rgba(224, 234, 245, 0.56), rgba(249, 246, 242, 0.54));
      backdrop-filter: blur(18px) saturate(160%); -webkit-backdrop-filter: blur(18px) saturate(160%);
      border: 1.25px solid rgba(255, 255, 255, 0.78); color: var(--oreo-title);
      box-shadow: 0 6px 18px rgba(96, 122, 152, 0.16), inset 0 1px 0 rgba(255,255,255,0.85);
      cursor: pointer; user-select: none; touch-action: none; opacity: 0.68;
      transition: width .2s ease, height .2s ease, border-radius .2s ease, opacity .22s ease, background .22s ease, box-shadow .22s ease;
    }
    #lmh-fab:hover { opacity: 1; background: rgba(252, 251, 249, 0.92); border-color: rgba(255, 255, 255, 0.96); box-shadow: 0 9px 24px rgba(96, 122, 152, 0.26); }
    #lmh-fab.is-ball { width: 38px; height: 38px; border-radius: 50%; background: linear-gradient(155deg, rgba(224, 234, 245, 0.68), rgba(249, 246, 242, 0.66)); opacity: 0.78; }
    #lmh-fab.is-ball .lmh-star-emblem { width: 20px; height: 20px; flex: 0 0 20px; }
    #lmh-fab.is-bar { width: 26px; height: 74px; }
    #lmh-fab .lmh-fab-icon { display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none; }
    #lmh-fab.is-left-bar .lmh-fab-icon { transform: translateX(5px); }
    #lmh-fab.is-right-bar .lmh-fab-icon { transform: translateX(-5px); }
    .lmh-fab-thread { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; padding: 4px 0; }
    .lmh-fab-thread::before { content: ''; position: absolute; top: 0; bottom: 0; left: 50%; width: 1px; transform: translateX(-50%); background: linear-gradient(180deg, transparent 0%, rgba(126, 165, 213, 0.56) 50%, transparent 100%); }
    .lmh-fab-diamond { position: relative; z-index: 1; width: 3.5px; height: 3.5px; transform: rotate(45deg); border: 1px solid #6E97C9; background: rgba(255, 255, 255, 0.94); }
    .lmh-fab-diamond.is-mid { width: 4.8px; height: 4.8px; background: #7CA5D6; border-color: #ffffff; }
    #lmh-fab.is-bg-running .lmh-fab-diamond.is-top { animation: lmh-diamond-side 1.95s ease-in-out 0s infinite; }
    #lmh-fab.is-bg-running .lmh-fab-diamond.is-mid { animation: lmh-diamond-mid 1.95s ease-in-out 0.34s infinite; }
    #lmh-fab.is-bg-running .lmh-fab-diamond.is-bot { animation: lmh-diamond-side 1.95s ease-in-out 0.68s infinite; }
    @keyframes lmh-prog-star-bloom { 0% { transform: translateY(-50%) scale(1) rotate(0deg); } 45% { transform: translateY(-50%) scale(1.38) rotate(45deg); } 100% { transform: translateY(-50%) scale(1) rotate(90deg); } }
    @keyframes lmh-pop-right { 0% { opacity: 0; transform: translate(0, 4px) scale(0.35) rotate(0deg); } 22% { opacity: 1; transform: translate(12px, -8px) scale(1.16) rotate(45deg); } 72% { opacity: 0.92; transform: translate(20px, -22px) scale(0.95) rotate(110deg); } 100% { opacity: 0; transform: translate(25px, -32px) scale(0.45) rotate(150deg); } }
    @keyframes lmh-pop-left { 0% { opacity: 0; transform: translate(0, 4px) scale(0.35) rotate(0deg); } 22% { opacity: 1; transform: translate(-12px, -8px) scale(1.16) rotate(-45deg); } 72% { opacity: 0.92; transform: translate(-20px, -22px) scale(0.95) rotate(-110deg); } 100% { opacity: 0; transform: translate(-25px, -32px) scale(0.45) rotate(-150deg); } }
    @keyframes lmh-pop-up { 0% { opacity: 0; transform: translate(0, 4px) scale(0.35) rotate(0deg); } 25% { opacity: 1; transform: translate(0, -12px) scale(1.16) rotate(45deg); } 100% { opacity: 0; transform: translate(0, -32px) scale(0.45) rotate(140deg); } }
    .lmh-fab-burst { position: absolute; inset: 0; pointer-events: none; overflow: visible; z-index: 3; }
    .lmh-fab-pop-star { position: absolute; top: 50%; left: 50%; width: 15px; height: 15px; margin: -7.5px 0 0 -7.5px; display: inline-flex; align-items: center; justify-content: center; color: #6B9AD2; opacity: 0; filter: drop-shadow(0 0 3px rgba(255,255,255,1)) drop-shadow(0 0 6px rgba(132,184,246,0.72)); }
    .lmh-fab-pop-star .lmh-svg { width: 100%; height: 100%; flex: 0 0 100%; }
    .lmh-fab-pop-star.is-sub1 { width: 9px; height: 9px; margin: -13px 0 0 -3px; animation-delay: 0.14s !important; animation-duration: 1.45s !important; }
    .lmh-fab-pop-star.is-sub2 { width: 8px; height: 8px; margin: 3px 0 0 -5px; animation-delay: 0.28s !important; animation-duration: 1.38s !important; }
    #lmh-fab.is-bg-running { opacity: 0.94; border-color: rgba(132, 178, 232, 0.92); box-shadow: 0 0 0 2px rgba(126, 165, 213, 0.24), 0 8px 22px rgba(84, 128, 184, 0.30); }
    #lmh-fab.is-bursting { opacity: 1 !important; border-color: rgba(154, 194, 240, 0.96); box-shadow: 0 0 0 3px rgba(140, 184, 238, 0.28), 0 8px 24px rgba(84, 128, 184, 0.32); }
    .lmh-fab-run-dot { position: absolute; width: 6px; height: 6px; border-radius: 50%; background: #5D98DE; box-shadow: 0 0 0 2px rgba(255,255,255,0.92), 0 0 8px rgba(93,152,222,0.85); opacity: 0; pointer-events: none; transition: opacity .2s ease; }
    #lmh-fab.is-left-bar .lmh-fab-run-dot { top: 8px; right: 4px; }
    #lmh-fab.is-right-bar .lmh-fab-run-dot { top: 8px; left: 4px; }
    #lmh-fab.is-ball .lmh-fab-run-dot { bottom: 2px; left: 2px; }
    @keyframes lmh-run-dot-pulse { 0%, 100% { transform: scale(0.88); opacity: 0.78; } 50% { transform: scale(1.25); opacity: 1; } }
    #lmh-fab.is-bg-running .lmh-fab-run-dot { opacity: 1; animation: lmh-run-dot-pulse 1.5s ease-in-out infinite; }
    #lmh-fab.is-left-bar .lmh-fab-pop-star { left: 78%; animation: lmh-pop-right 1.65s cubic-bezier(0.22, 0.68, 0.36, 1) forwards; }
    #lmh-fab.is-right-bar .lmh-fab-pop-star { left: 22%; animation: lmh-pop-left 1.65s cubic-bezier(0.22, 0.68, 0.36, 1) forwards; }
    #lmh-fab.is-ball .lmh-fab-pop-star { top: 26%; animation: lmh-pop-up 1.65s cubic-bezier(0.22, 0.68, 0.36, 1) forwards; }

    /* ── 主面板 ── */
    #lmh-panel {
      position: fixed; right: 18px; top: 7vh; z-index: 2147483646; pointer-events: auto;
      width: min(464px, calc(100vw - 20px)); height: min(650px, 84vh); height: min(650px, 84dvh);
      min-width: 280px; min-height: 280px; container-type: inline-size; container-name: lmhpanel;
      display: flex; flex-direction: column; overflow: hidden; border-radius: 24px;
      background: var(--bg-glass); backdrop-filter: blur(28px) saturate(165%); -webkit-backdrop-filter: blur(28px) saturate(165%);
      border: 1.5px solid rgba(255, 255, 255, 0.88);
      box-shadow: var(--shadow-panel), inset 0 1px 0 rgba(255, 255, 255, 0.95);
      color: var(--oreo-main); opacity: 1; transform: translateY(0) scale(1);
      transition: opacity 0.42s cubic-bezier(0.16, 1, 0.3, 1), transform 0.42s cubic-bezier(0.16, 1, 0.3, 1);
    }
    #lmh-panel.is-closing { opacity: 0; transform: translateY(10px) scale(0.97); pointer-events: none; transition: opacity 0.3s ease, transform 0.3s ease; }

    /* ── 顶栏 ── */
    .lmh-header {
      display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 12px 13px 9px;
      background: linear-gradient(180deg, rgba(255,255,255,0.46) 0%, rgba(255,255,255,0.10) 100%);
      border-bottom: 1px solid rgba(255, 255, 255, 0.60); cursor: move; user-select: none; touch-action: none; flex-shrink: 0;
    }
    .lmh-title-box { display: flex; align-items: center; gap: 7px; min-width: 0; flex: 1; }
    .lmh-title-star, .lmh-title-star .lmh-star-emblem { display: inline-flex; width: 18px; height: 18px; flex: 0 0 18px; }
    .lmh-back-btn {
      flex: 0 0 auto; white-space: nowrap; display: inline-flex; align-items: center; justify-content: center; gap: 2px;
      border: 1px solid rgba(255,255,255,0.92); background: rgba(255,255,255,0.86); color: var(--oreo-title);
      border-radius: 999px; padding: 4px 10px 4px 7px; font-size: 11.5px; font-weight: 700; line-height: 1.2; cursor: pointer;
      box-shadow: 0 2px 6px rgba(96, 118, 145, 0.08);
    }
    .lmh-back-btn:hover { background: #ffffff; color: #5C83B3; }
    .lmh-title { font-size: 14px; font-weight: 800; color: var(--oreo-title); letter-spacing: 0.2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
    .lmh-ver-btn {
      font-size: 9.5px; font-weight: 700; color: #5C83B3; background: rgba(255,255,255,0.88);
      border: 1px solid rgba(204,220,238,0.8); padding: 2px 7px; border-radius: 999px; white-space: nowrap; flex: 0 0 auto; line-height: 1.2;
    }
    .lmh-head-actions { display: flex; align-items: center; gap: 5px; flex: 0 0 auto; }
    .lmh-icon-btn {
      position: relative; white-space: nowrap; flex: 0 0 auto; height: 23px;
      display: inline-flex; align-items: center; justify-content: center; gap: 3px;
      border: 1px solid rgba(255,255,255,0.90); background: rgba(255,255,255,0.82); color: var(--oreo-main);
      border-radius: 999px; padding: 0 8.5px; font-size: 10.5px; font-weight: 700; line-height: 1; cursor: pointer;
      box-shadow: 0 2px 6px rgba(96, 118, 145, 0.07); transition: all .15s ease;
    }
    .lmh-icon-btn .lmh-svg { width: 11.5px; height: 11.5px; flex: 0 0 11.5px; }
    .lmh-icon-btn:hover { background: #ffffff; color: #5B82B2; }
    .lmh-icon-btn.sq { width: 23px; padding: 0; border-radius: 50%; }
    .lmh-close {
      width: 23px; height: 23px; padding: 0; flex: 0 0 23px; display: inline-flex; align-items: center; justify-content: center;
      border-radius: 50%; border: 1px solid rgba(255,255,255,0.90); background: rgba(255,255,255,0.84); color: #D24D61; cursor: pointer;
      box-shadow: 0 2px 6px rgba(96, 118, 145, 0.07);
    }
    .lmh-close:hover { background: #FDECEF; color: #B83549; }

    /* ── 状态横幅（20px 悬停暂停星盘倒计时 + 星轨细进度条 + 后台提示行 + 雾化收起） ── */
    .lmh-status-wrap {
      padding: 6px 14px; max-height: 130px; opacity: 1; filter: blur(0); overflow: hidden;
      background: rgba(255, 255, 255, 0.34); border-bottom: 1px solid rgba(255, 255, 255, 0.55); flex-shrink: 0;
      transition: opacity 0.68s cubic-bezier(0.4, 0, 0.2, 1), max-height 0.56s cubic-bezier(0.4, 0, 0.2, 1), padding 0.5s ease, filter 0.6s ease, border-color 0.48s ease;
    }
    .lmh-status-wrap.is-hidden { opacity: 0; max-height: 0; padding-top: 0; padding-bottom: 0; border-bottom-color: transparent; filter: blur(2.5px); pointer-events: none; }
    .lmh-status-line { display: flex; align-items: center; gap: 6px; font-size: 10.5px; font-weight: 650; line-height: 1.42; color: var(--oreo-sub); }
    .lmh-status-line.ok { color: #3B679B; }
    .lmh-status-line.warn { color: #A6732C; }
    .lmh-status-line.err { color: #B85265; }
    .lmh-status-text { flex: 1 1 auto; min-width: 0; word-break: break-word; }
    .lmh-status-astro { position: relative; width: 20px; height: 20px; flex: 0 0 20px; display: inline-flex; align-items: center; justify-content: center; color: #5E8EC7; filter: drop-shadow(0 0 2.5px rgba(132,174,226,0.34)); }
    .lmh-status-astro[hidden] { display: none !important; }
    .lmh-status-astro svg { width: 20px; height: 20px; display: block; overflow: visible; }
    .lmh-status-astro-outer { transform-origin: 14px 14px; animation: lmh-sc-spin-cw 14s linear infinite; }
    .lmh-status-wrap.is-paused .lmh-status-astro-outer { animation-play-state: paused; }
    .lmh-status-astro-num { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 8px; font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; color: currentColor; }
    .lmh-status-line.warn .lmh-status-astro { color: #C98836; }
    .lmh-status-line.err .lmh-status-astro { color: #C95B6E; }
    .lmh-progress-track { position: relative; margin: 7px 6px 4px 2px; height: 3px; border-radius: 999px; background: rgba(154,182,214,0.26); overflow: visible; }
    .lmh-progress-track[hidden] { display: none !important; }
    .lmh-progress-fill { position: relative; height: 100%; width: 0%; border-radius: 999px; background: linear-gradient(90deg, rgba(168,200,236,0.72) 0%, #8CB5E2 58%, #6B9BD2 100%); box-shadow: 0 0 5px rgba(132,176,230,0.36); transition: width .22s ease; }
    .lmh-progress-star { position: absolute; right: -6px; top: 50%; width: 13px; height: 13px; transform: translateY(-50%) scale(0.85); display: inline-flex; align-items: center; justify-content: center; color: #6796CE; opacity: 0; pointer-events: none; filter: drop-shadow(0 0 2.5px rgba(255,255,255,0.96)) drop-shadow(0 0 4.5px rgba(126,174,236,0.55)); transition: opacity .22s ease, transform .22s ease; }
    .lmh-progress-star .lmh-svg { width: 13px; height: 13px; flex: 0 0 13px; }
    .lmh-progress-track.has-pct .lmh-progress-star { opacity: 1; transform: translateY(-50%) scale(1); }
    .lmh-progress-track.is-running .lmh-progress-star .lmh-svg { animation: lmh-sc-spin-cw 2.2s linear infinite; }
    .lmh-progress-track.is-done .lmh-progress-star { animation: lmh-prog-star-bloom 0.72s ease-out 1; }
    .lmh-update-banner { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 7px 12px; background: linear-gradient(135deg, rgba(253, 244, 226, 0.94), rgba(232, 241, 251, 0.95)); border-bottom: 1px solid rgba(255, 255, 255, 0.78); font-size: 11px; font-weight: 700; color: var(--oreo-title); flex-shrink: 0; }
    .lmh-update-banner[hidden] { display: none !important; }
    .lmh-update-banner-txt { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .lmh-bg-hint { display: block; margin-top: 5px; max-height: 44px; opacity: 1; filter: blur(0); transform: translateY(0); overflow: hidden; font-size: 9.5px; font-weight: 600; color: #6B85A3; line-height: 1.38; transition: opacity 0.64s ease, max-height 0.52s ease, margin-top 0.48s ease, filter 0.54s ease, transform 0.54s ease; }
    .lmh-bg-hint.is-hidden { opacity: 0; max-height: 0; margin-top: 0; filter: blur(2.5px); transform: translateY(-3px); pointer-events: none; }
    .lmh-au-batch-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
    .lmh-au-batch-btn { height: 30px; border-radius: 999px; border: 1px solid rgba(196,214,236,0.88); background: rgba(255,255,255,0.92); color: #4A71A3; font-size: 11px; font-weight: 750; display: inline-flex; align-items: center; justify-content: center; gap: 5px; cursor: pointer; white-space: nowrap; transition: all .15s; }
    .lmh-au-batch-btn.primary { background: var(--salt-grad); border-color: transparent; color: #ffffff; box-shadow: var(--shadow-pill); }
    .lmh-au-batch-btn:disabled { opacity: 0.52; cursor: not-allowed; }
    .lmh-pin-pill { display: inline-flex; align-items: center; padding: 1px 6px; border-radius: 999px; background: #FFF2DC; color: #C27B1A; font-size: 9.5px; font-weight: 800; white-space: nowrap; }
    .lmh-jump-link.is-pinned { background: #FFF2DC; color: #B97214; border-color: rgba(235, 194, 126, 0.85); }
    .lmh-jump-link.is-pinned:hover { background: #F5DEB5; color: #9A5C0C; border-color: transparent; }

    /* ── 控制区与滚动体 ── */
    .lmh-controls { padding: 8px 11px; display: flex; flex-direction: column; gap: 6px; background: rgba(255, 255, 255, 0.24); border-bottom: 1px solid rgba(255, 255, 255, 0.52); flex-shrink: 0; }
    .lmh-controls:empty { display: none; }
    .lmh-list { flex: 1 1 0; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 9px 11px 18px; display: flex; flex-direction: column; gap: 8px; overflow-anchor: none; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; }
    .lmh-list > * { flex-shrink: 0; }
    .lmh-list.is-home { padding: 0; }
    .lmh-list, .lmh-pd-scroll, .lmh-pd-log-box, .lmh-pz-chip-wrap, .lmh-pz-combo-menu, .lmh-pop-card { scrollbar-width: thin; scrollbar-color: rgba(132, 169, 214, 0.46) transparent; }
    .lmh-list::-webkit-scrollbar, .lmh-pd-scroll::-webkit-scrollbar, .lmh-pd-log-box::-webkit-scrollbar, .lmh-pz-chip-wrap::-webkit-scrollbar, .lmh-pz-combo-menu::-webkit-scrollbar, .lmh-pop-card::-webkit-scrollbar { width: 4.5px; height: 4.5px; }
    .lmh-list::-webkit-scrollbar-track, .lmh-pd-scroll::-webkit-scrollbar-track, .lmh-pd-log-box::-webkit-scrollbar-track, .lmh-pz-chip-wrap::-webkit-scrollbar-track, .lmh-pz-combo-menu::-webkit-scrollbar-track, .lmh-pop-card::-webkit-scrollbar-track { background: transparent; margin: 4px 0; }
    .lmh-list::-webkit-scrollbar-thumb, .lmh-pd-scroll::-webkit-scrollbar-thumb, .lmh-pd-log-box::-webkit-scrollbar-thumb, .lmh-pz-chip-wrap::-webkit-scrollbar-thumb, .lmh-pz-combo-menu::-webkit-scrollbar-thumb, .lmh-pop-card::-webkit-scrollbar-thumb { background: rgba(132, 169, 214, 0.45); border-radius: 999px; }
    .lmh-list::-webkit-scrollbar-thumb:hover, .lmh-pd-scroll::-webkit-scrollbar-thumb:hover, .lmh-pd-log-box::-webkit-scrollbar-thumb:hover, .lmh-pz-chip-wrap::-webkit-scrollbar-thumb:hover, .lmh-pz-combo-menu::-webkit-scrollbar-thumb:hover, .lmh-pop-card::-webkit-scrollbar-thumb:hover { background: rgba(108, 150, 202, 0.72); }
    .lmh-list::-webkit-scrollbar-button, .lmh-pd-scroll::-webkit-scrollbar-button, .lmh-pd-log-box::-webkit-scrollbar-button, .lmh-pz-chip-wrap::-webkit-scrollbar-button, .lmh-pz-combo-menu::-webkit-scrollbar-button, .lmh-pop-card::-webkit-scrollbar-button { display: none; width: 0; height: 0; }

    /* ── 通用按钮、输入框、胶囊、卡片 ── */
    .lmh-btn-row, .lmh-row { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .lmh-row.between { justify-content: space-between; }
    .lmh-btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 4px;
      height: 31px; padding: 0 12px; border-radius: 999px;
      border: 1px solid rgba(203, 216, 232, 0.72); background: rgba(255, 255, 255, 0.90);
      color: var(--oreo-title); font-size: 11.5px; font-weight: 750; line-height: 1;
      cursor: pointer; white-space: nowrap; box-shadow: 0 2px 6px rgba(96, 118, 145, 0.08); transition: all .16s ease;
    }
    .lmh-btn.flex1 { flex: 1 1 auto; }
    .lmh-btn:hover:not(:disabled) { background: #ffffff; color: #557CAB; border-color: rgba(164, 192, 224, 0.9); }
    .lmh-btn:disabled { opacity: 0.55; cursor: not-allowed; }
    .lmh-btn.primary { background: var(--salt-grad); border-color: transparent; color: #ffffff; box-shadow: var(--shadow-pill); }
    .lmh-btn.primary:hover:not(:disabled) { filter: brightness(1.04); color: #ffffff; }
    .lmh-btn.sky { background: var(--salt-soft-grad); border-color: transparent; color: #ffffff; box-shadow: 0 3px 10px rgba(138, 174, 218, 0.28); }
    .lmh-btn.sky:hover:not(:disabled) { filter: brightness(1.04); color: #ffffff; }
    .lmh-btn.danger { background: var(--rose-grad); border-color: transparent; color: #ffffff; }
    .lmh-btn.sm { height: 27px; padding: 0 10px; font-size: 10.5px; }

    .lmh-input, .lmh-select {
      flex: 1 1 auto; min-width: 0; width: 100%; height: 30px; padding: 0 12px;
      border-radius: 999px; border: 1px solid rgba(196, 214, 236, 0.85);
      background: rgba(255, 255, 255, 0.92); color: var(--oreo-title); font-size: 11.5px; outline: none;
    }
    .lmh-input:focus, .lmh-select:focus { border-color: var(--salt-blue); background-color: #ffffff; box-shadow: 0 0 0 2px rgba(132, 169, 214, 0.16); }

    .lmh-mini-switch {
      position: relative; width: 34px; height: 19px; border-radius: 999px; flex: 0 0 34px;
      background: rgba(196, 208, 222, 0.74); border: 1px solid rgba(255,255,255,0.90);
      cursor: pointer; transition: background .2s ease; padding: 0;
    }
    .lmh-mini-switch::after {
      content: ''; position: absolute; top: 2px; left: 2px; width: 13px; height: 13px;
      border-radius: 50%; background: #ffffff; box-shadow: 0 1px 3px rgba(62,52,49,0.22);
      transition: transform .22s cubic-bezier(0.34, 1.4, 0.64, 1);
    }
    .lmh-mini-switch.is-on { background: var(--salt-grad); border-color: transparent; }
    .lmh-mini-switch.is-on::after { transform: translateX(15px); }

    .lmh-pill { display: inline-flex; align-items: center; gap: 3px; padding: 1px 6.5px; border-radius: 999px; font-size: 9.5px; font-weight: 700; line-height: 1.4; white-space: nowrap; }
    .lmh-pill.public { background: #EAF5EE; color: #488261; }
    .lmh-pill.hidden { background: #EFEFF9; color: #6B72A8; }
    .lmh-pill.ice { background: #EDF3FA; color: #557CAB; }
    .lmh-pill.unknown { background: #F2F3F5; color: #7C7876; }
    .lmh-pill.warn { background: #FDF3E1; color: #A6732C; }

    .lmh-jump-link {
      display: inline-flex; align-items: center; justify-content: center; gap: 3px;
      padding: 3px 9px; border-radius: 999px; line-height: 1.25;
      background: #EDF3FA; border: 1px solid rgba(196, 214, 236, 0.75);
      color: #557CAB; font-size: 10px; font-weight: 700; text-decoration: none; cursor: pointer; white-space: nowrap; transition: all .14s;
    }
    .lmh-jump-link .lmh-svg { width: 11px; height: 11px; flex: 0 0 11px; }
    .lmh-jump-link:hover:not(:disabled) { background: var(--salt-blue); color: #ffffff; border-color: transparent; }
    .lmh-jump-link:disabled { opacity: 0.5; cursor: not-allowed; }
    .lmh-jump-link.is-solid { background: var(--salt-grad); border-color: transparent; color: #ffffff; box-shadow: 0 2px 8px rgba(126,165,213,0.3); }
    .lmh-jump-link.secondary { background: #FAF8F6; color: var(--oreo-sub); border-color: rgba(220, 216, 212, 0.85); }
    .lmh-jump-link.secondary:hover:not(:disabled) { background: #EDF3FA; color: #557CAB; border-color: rgba(182,204,230,0.8); }
    .lmh-jump-link.danger-soft { background: #FDF2F4; color: #B85265; border-color: rgba(235, 190, 198, 0.85); }
    .lmh-jump-link.danger-soft:hover:not(:disabled) { background: #D47888; color: #ffffff; border-color: transparent; }

    .lmh-card { background: var(--bg-card); border: 1px solid rgba(255,255,255,0.95); border-radius: 16px; padding: 10px 11px; box-shadow: var(--shadow-card); display: flex; flex-direction: column; gap: 6px; }
    .lmh-card:hover { background: var(--bg-card-hover); border-color: rgba(176,202,232,0.78); }
    .lmh-card-head { display: flex; align-items: flex-start; gap: 9px; min-width: 0; }
    .lmh-card-body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
    .lmh-card-title { font-size: 12.5px; font-weight: 800; color: var(--oreo-title); line-height: 1.3; word-break: break-word; }
    .lmh-card-meta { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; font-size: 10px; color: var(--oreo-muted); }
    .lmh-card-footer { margin-top: 2px; padding-top: 6px; border-top: 1px dashed rgba(208, 220, 234, 0.72); display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
    .lmh-line1 { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

    /* ── 原版主页 1:1 布局 ── */
    .lmh-home-wrap { flex: 1 0 auto; min-height: 100%; padding: 10px 11px 14px; display: flex; flex-direction: column; gap: 8px; overflow: visible !important; }
    .lmh-home-main { display: flex; flex-direction: column; gap: 8px; overflow: visible !important; }
    .lmh-home-plaza-row { display: grid; grid-template-columns: 94px minmax(0, 1fr); gap: 7px; align-items: stretch; overflow: visible !important; }
    .lmh-home-plaza-tile {
      position: relative; overflow: visible !important; border-radius: 16px; padding: 8px 6px;
      background: linear-gradient(155deg, rgba(235, 243, 253, 0.96), rgba(255, 255, 255, 0.94));
      border: 1px solid rgba(176, 202, 232, 0.88);
      box-shadow: var(--shadow-card);
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px;
      text-align: center; cursor: pointer; transition: all .18s ease; min-width: 0;
    }
    .lmh-home-plaza-tile:hover { transform: translateY(-1px); background: linear-gradient(155deg, rgba(224, 236, 250, 0.98), #ffffff); border-color: rgba(146, 180, 220, 0.96); }
    .lmh-home-plaza-lbl { font-size: 12px; font-weight: 850; color: #3D6594; line-height: 1.2; white-space: nowrap; margin-top: 1px; }
    .lmh-home-plaza-sub { font-size: 9.5px; color: #7C8898; line-height: 1.2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
    .lmh-plaza-new-badge {
      position: absolute; top: -7px; right: -4px; z-index: 5; pointer-events: none;
      padding: 1px 6.5px; border-radius: 999px;
      background: linear-gradient(135deg, #EA768B, #CC4C64); color: #ffffff;
      font-size: 9px; font-weight: 850; letter-spacing: 0.3px; line-height: 1.35;
      border: 1.5px solid #ffffff; box-shadow: 0 3px 9px rgba(204, 76, 100, 0.36);
    }
    .lmh-home-top-row { display: grid; grid-template-columns: minmax(0, 1.85fr) minmax(106px, 1fr); gap: 7px; align-items: stretch; }
    .lmh-home-summary { padding: 7px 9px 9px; border-radius: 16px; background: rgba(255,255,255,0.86); border: 1px solid rgba(255,255,255,0.95); box-shadow: var(--shadow-card); display: flex; flex-direction: column; justify-content: center; gap: 5px; }
    .lmh-sum-badge { display: inline-flex; width: fit-content; align-items: center; padding: 1.5px 7px; border-radius: 999px; background: #EAF2FA; border: 1px solid rgba(190,212,236,0.78); color: #547CAB; font-size: 9px; font-weight: 800; }
    .lmh-sum-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 2px; text-align: center; }
    .lmh-sum-num { font-size: 15px; font-weight: 800; color: var(--oreo-title); line-height: 1.15; }
    .lmh-sum-lbl { font-size: 9px; color: var(--oreo-muted); margin-top: 2px; white-space: nowrap; }

    .lmh-home-acc-card {
      border-radius: 16px; padding: 8px 10px;
      background: linear-gradient(145deg, rgba(232,241,251,0.95), rgba(255,255,255,0.92));
      border: 1px solid rgba(176,202,232,0.85); box-shadow: var(--shadow-card);
      display: flex; flex-direction: column; justify-content: center; gap: 3px; text-align: left; cursor: pointer; transition: all .18s ease; min-width: 0;
    }
    .lmh-home-acc-card:hover { background: linear-gradient(145deg, rgba(222,235,250,0.98), #ffffff); transform: translateY(-1px); }
    .lmh-home-acc-top { display: flex; align-items: center; justify-content: space-between; gap: 5px; font-size: 12.5px; font-weight: 800; color: #4A71A3; }
    .lmh-home-acc-sub { font-size: 10px; color: var(--oreo-sub); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

    .lmh-roles-hero-card {
      width: 100%; text-align: left; display: flex; flex-direction: column; justify-content: center; gap: 5px;
      padding: 10px 12px; border-radius: 16px; background: var(--bg-card);
      border: 1px solid rgba(255,255,255,0.95); box-shadow: var(--shadow-card); cursor: pointer; transition: all .18s ease; min-width: 0;
    }
    .lmh-roles-hero-card:hover { background: var(--bg-card-hover); transform: translateY(-1px); }
    .lmh-roles-hero-top { display: flex; align-items: center; gap: 7px; min-width: 0; width: 100%; }
    .lmh-roles-hero-ico { width: 28px; height: 28px; border-radius: 10px; flex: 0 0 28px; background: linear-gradient(145deg, #E8F0F9, #F5F8FC); border: 1px solid rgba(214,227,242,0.75); color: #6B93C4; display: flex; align-items: center; justify-content: center; }
    .lmh-roles-hero-title { flex: 1; min-width: 0; font-size: 13px; font-weight: 800; color: var(--oreo-title); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .lmh-roles-hero-desc { font-size: 10px; color: var(--oreo-muted); line-height: 1.38; }
    .lmh-menu-right { display: flex; align-items: center; gap: 5px; flex: 0 0 auto; }
    .lmh-menu-badge { font-size: 10px; font-weight: 700; color: #5F84B2; background: #EDF3FA; border-radius: 999px; padding: 2px 8px; }

    .lmh-home-mem-row { display: grid; grid-template-columns: minmax(0, 1fr) 94px; gap: 7px; align-items: stretch; }
    /* 1. 磁贴外框（关闭=浅奶蓝磨砂，开启 .is-tool-on=海盐蓝渐变） */
    .lmh-home-sync-tile {
      border-radius: 16px;
      padding: 6px 5px;
      background: linear-gradient(155deg, rgba(232, 241, 251, 0.96), rgba(255, 255, 255, 0.94));
      border: 1px solid rgba(176, 202, 232, 0.88);
      box-shadow: 0 4px 14px rgba(112, 134, 160, 0.07), 0 1px 2px rgba(62, 52, 49, 0.03);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      text-align: center;
      cursor: pointer;
      transition: all .18s ease;
      min-width: 0;
    }
    .lmh-home-sync-tile:hover { transform: translateY(-1px); background: linear-gradient(155deg, rgba(224, 236, 250, 0.98), #ffffff); border-color: rgba(146, 180, 220, 0.94); }
    .lmh-home-sync-tile.is-tool-on {
      background: linear-gradient(155deg, rgba(149, 183, 223, 0.96), rgba(126, 165, 213, 0.96));
      border-color: transparent;
      box-shadow: 0 3px 10px rgba(126, 165, 213, 0.30);
    }
    .lmh-home-sync-tile.is-tool-on:hover { background: linear-gradient(155deg, rgba(139, 176, 220, 0.98), rgba(116, 158, 208, 0.98)); }
    /* 2. 上方月亮图标底框：圆角小方块（26×26，圆角 9px） */
    .lmh-home-sync-ico {
      width: 26px;
      height: 26px;
      flex: 0 0 26px;
      border-radius: 9px;
      background: rgba(255, 255, 255, 0.92);
      border: 1px solid rgba(192, 214, 238, 0.85);
      color: #557CAB;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .lmh-home-sync-tile.is-tool-on .lmh-home-sync-ico {
      background: rgba(255, 255, 255, 0.94);
      border-color: transparent;
      color: #557CAB;
    }
    .lmh-home-sync-ico svg { width: 14px; height: 14px; flex: 0 0 14px; }
    /* 3. 中间标题（跟随模式切「归档工具 / 记忆区」） */
    .lmh-home-sync-lbl {
      font-size: 11px;
      font-weight: 800;
      color: #446B9C;
      line-height: 1.2;
      white-space: nowrap;
    }
    .lmh-home-sync-tile.is-tool-on .lmh-home-sync-lbl { color: #ffffff; }
    /* 4. 下方 1:1 正圆泡泡开关（28×28 正圆 + 顶部偏上 11px 小白点） */
    .lmh-bubble-switch {
      position: relative;
      width: 28px;
      height: 28px;
      flex: 0 0 28px;
      margin-top: 1px;
      padding: 0;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.85);
      background: rgba(196, 204, 214, 0.72);
      box-shadow: inset 0 1px 2px rgba(72, 86, 104, 0.14);
      cursor: pointer;
      transition: background .18s ease, border-color .18s ease, box-shadow .18s ease;
    }
    .lmh-bubble-switch.is-on {
      background: rgba(255, 255, 255, 0.38);
      border-color: rgba(255, 255, 255, 0.72);
      box-shadow: 0 2px 6px rgba(126, 165, 213, 0.32);
    }
    .lmh-bubble-switch-knob {
      position: absolute;
      top: 1.5px;
      left: 1.5px;
      width: 11px;
      height: 11px;
      border-radius: 50%;
      background: #ffffff;
      box-shadow: 0 1px 3px rgba(62, 52, 49, 0.22);
      transition: transform .18s ease;
      pointer-events: none;
    }
    .lmh-bubble-switch.is-on .lmh-bubble-switch-knob {
      transform: translateX(12px);
    }

    .cmh-home-footer { margin-top: auto; padding-top: 4px; flex-shrink: 0; display: flex; flex-direction: column; gap: 6px; }
    .lmh-lume-divider { display: flex; align-items: center; justify-content: center; gap: 6px; padding: 1px 6px; pointer-events: none; }
    .lmh-lume-divider::before { content: ''; flex: 1; height: 1px; background: linear-gradient(90deg, transparent, rgba(132,169,214,0.46)); }
    .lmh-lume-divider::after { content: ''; flex: 1; height: 1px; background: linear-gradient(90deg, rgba(132,169,214,0.46), transparent); }
    .lmh-lume-dot { width: 3px; height: 3px; border-radius: 50%; background: rgba(132,169,214,0.65); }
    .lmh-lume-moon { width: 11px; height: 11px; color: #7EA5D5; display: inline-flex; align-items: center; justify-content: center; }
    .cmh-home-update-float-row { display: flex; justify-content: space-between; align-items: center; gap: 6px; }
    .cmh-home-float-right { display: inline-flex; align-items: center; gap: 6px; margin-left: auto; }
    .cmh-home-update-pill {
      display: inline-flex; align-items: center; justify-content: center; gap: 4px;
      padding: 4px 10px; border-radius: 999px;
      background: rgba(255, 255, 255, 0.90);
      border: 1px solid rgba(190, 210, 234, 0.85);
      box-shadow: 0 3px 10px rgba(96, 120, 148, 0.14);
      color: #4A71A3; font-size: 10.5px; font-weight: 700; line-height: 1.2;
      cursor: pointer; transition: all .16s ease; white-space: nowrap;
    }
    .cmh-home-update-pill:hover:not(:disabled) {
      background: #ffffff; color: #3D6599; transform: translateY(-1px);
      box-shadow: 0 5px 14px rgba(96, 120, 148, 0.20);
    }
    .cmh-home-update-pill:disabled { opacity: 0.65; cursor: wait; }
    .cmh-home-update-pill.is-update-new { background: linear-gradient(135deg, #FBF0DC, #FFF8EC); border-color: rgba(230, 184, 118, 0.92); color: #A66B22; }
    .cmh-home-update-pill .cmh-svg {
      width: 11px; height: 11px; flex: 0 0 11px;
      stroke: currentColor; fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round;
    }
    .cmh-home-update-pill .cmh-ps-dot { width: 6px; height: 6px; border-radius: 50%; flex: 0 0 6px; background: #B8C6D8; display: none; }
    .cmh-home-update-pill.ps-ok .cmh-ps-dot { display: inline-block; background: #4FA576; box-shadow: 0 0 0 2px rgba(79,165,118,0.22); }
    .cmh-home-update-pill.ps-busy .cmh-ps-dot { display: inline-block; background: #6C98CE; box-shadow: 0 0 0 2px rgba(108,152,206,0.25); }
    .cmh-home-update-pill.ps-warn .cmh-ps-dot { display: inline-block; background: #D4933B; box-shadow: 0 0 0 2px rgba(212,147,59,0.24); }
    .cmh-home-update-pill.ps-err .cmh-ps-dot { display: inline-block; background: #C85A6E; box-shadow: 0 0 0 2px rgba(200,90,110,0.24); }
    .lmh-author-credit { text-align: center; font-size: 9px; line-height: 1.5; color: var(--oreo-muted); padding: 6px 10px; border-radius: 11px; background: rgba(255,255,255,0.66); border: 1px solid rgba(255,255,255,0.88); }
    .lmh-author-credit b { color: var(--oreo-title); }
    .lmh-credit-mail { border: 0; background: transparent; padding: 0; margin: 0; color: #557CAB; font-size: 9px; font-weight: 700; cursor: pointer; text-decoration: underline; text-underline-offset: 2px; }
    .lmh-credit-mail:hover { color: #3D6291; }

    /* ── 账号管理（原版 .rbh-acc-* 风格） ── */
    .lmh-acc-watch-bar {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 7px 12px; border-radius: 999px; background: rgba(255, 255, 255, 0.88);
      border: 1px solid rgba(255, 255, 255, 0.96); box-shadow: var(--shadow-card);
      font-size: 11.5px; font-weight: 750; color: #4A71A3;
    }
    .lmh-acc-card {
      padding: 11px 12px; border-radius: 16px; background: var(--bg-card);
      border: 1px solid rgba(255,255,255,0.96); box-shadow: var(--shadow-card);
      display: flex; flex-direction: column; gap: 7px;
    }
    .lmh-acc-card.is-current { background: linear-gradient(160deg, rgba(235,243,252,0.96), rgba(255,255,255,0.95)); border-color: #96B7DF; box-shadow: 0 4px 16px rgba(126,165,213,0.16); }
    .lmh-acc-head-row { display: flex; align-items: flex-start; gap: 9px; min-width: 0; }
    .lmh-acc-avatar { width: 38px; height: 38px; border-radius: 11px; flex: 0 0 38px; object-fit: cover; background: #EDF3FA; border: 1px solid rgba(196,214,236,0.78); }
    .lmh-acc-avatar-ph { width: 38px; height: 38px; border-radius: 11px; flex: 0 0 38px; background: linear-gradient(145deg, #E6EFF8, #F6F8FB); border: 1px solid rgba(196,214,236,0.72); color: #6E94C4; font-weight: 800; font-size: 14px; display: flex; align-items: center; justify-content: center; }
    .lmh-acc-gem-box { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 12px; border-radius: 13px; background: rgba(244,247,252,0.92); border: 1px solid rgba(214,226,240,0.78); color: var(--oreo-sub); }
    .lmh-acc-bal-col { display: flex; flex-direction: column; gap: 4px; min-width: 0; flex: 1; }
    .lmh-acc-bal-main { font-size: 14px; font-weight: 850; color: #3E3431; line-height: 1.25; letter-spacing: 0.1px; }
    .lmh-acc-bal-sub { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; font-size: 11px; color: #7A8594; line-height: 1.35; }
    .lmh-acc-vip-col { display: flex; flex-direction: column; align-items: flex-end; justify-content: center; gap: 4px; flex: 0 0 auto; min-width: 86px; }
    .lmh-vip-pill { display: inline-flex; align-items: center; padding: 2px 8.5px; border-radius: 999px; font-size: 10px; font-weight: 750; white-space: nowrap; line-height: 1.35; }
    .lmh-vip-pill.bas { background: #E9F2FB; color: #4A74A8; }
    .lmh-vip-pill.mid { background: #EFEFF9; color: #6B72A8; }
    .lmh-vip-pill.adv { background: #FDECEF; color: #B84962; }
    .lmh-vip-pill.none { background: #F0F1F4; color: #8F8B89; font-weight: 600; }
    .lmh-coin-copper { color: #4A7EC4; font-weight: 800; }
    .lmh-coin-silver { color: #7C6CD9; font-weight: 800; }
    .lmh-coin-gold { color: #C94D68; font-weight: 800; }

    /* ── 原版账单速览浮层（.lm-guide-float · 1:1 复刻清透卡片布局） ── */
    .lm-guide-float {
      position: absolute; left: 10px; right: 10px; top: 48px; z-index: 28;
      max-height: calc(100% - 62px); overflow-y: auto; padding: 13px 14px 11px; border-radius: 19px;
      background: linear-gradient(168deg, rgba(246, 250, 255, 0.96), rgba(253, 252, 250, 0.97));
      backdrop-filter: blur(22px) saturate(160%); -webkit-backdrop-filter: blur(22px) saturate(160%);
      border: 1.5px solid rgba(186, 210, 238, 0.92); box-shadow: 0 18px 42px rgba(72, 94, 122, 0.24);
      display: flex; flex-direction: column; gap: 9px;
    }
    .lm-guide-float > * { flex-shrink: 0; }
    .lm-gf-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .lm-gf-title { display: inline-flex; align-items: center; gap: 6px; font-size: 13.5px; font-weight: 850; color: #4A71A3; }
    .lm-gf-title .lmh-svg { width: 14px; height: 14px; flex: 0 0 14px; color: #5482B8; }
    .lm-gf-close { width: 26px; height: 26px; padding: 0; border-radius: 50%; border: 1px solid rgba(255,255,255,0.92); background: rgba(255,255,255,0.92); color: #D24D61; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 2px 8px rgba(96,118,145,0.12); }
    .lm-gf-close:hover { background: #FDECEF; color: #B83549; }
    .lm-gf-status { padding: 8px 12px; border-radius: 12px; font-size: 11.5px; font-weight: 800; background: #EAF2FB; border: 1px solid rgba(190,212,238,0.88); color: #3D6594; display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; line-height: 1.4; }
    .lm-gf-desc { font-size: 11px; color: #6B7888; line-height: 1.5; padding: 0 2px; }
    .lm-gf-desc b.hi { color: #C24A60; font-weight: 800; }
    .lm-gf-loading { background: rgba(255, 255, 255, 0.78); border: 1px solid rgba(206, 220, 238, 0.85); border-radius: 14px; padding: 24px 12px; text-align: center; font-size: 12px; font-weight: 600; color: #7A8696; line-height: 1.5; }
    .lm-gf-subcard { background: rgba(255, 255, 255, 0.86); border: 1px solid rgba(208, 222, 238, 0.88); border-radius: 14px; padding: 10px 12px; display: flex; flex-direction: column; gap: 0; }
    .lm-gf-subhead { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; font-weight: 850; color: #3E3431; padding-bottom: 7px; border-bottom: 1px dashed rgba(204, 218, 236, 0.85); }
    .lm-gf-rows { display: flex; flex-direction: column; gap: 6px; padding-top: 8px; font-size: 11.5px; color: #546273; }
    .lm-gf-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .lm-gf-mname { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #3E3431; font-weight: 600; }
    .lm-gf-mcnt { color: #96A1B0; font-size: 10.5px; font-weight: 650; margin-left: 4px; }
    .lm-gf-cols { display: inline-flex; align-items: center; gap: 10px; flex: 0 0 auto; font-size: 11.5px; font-variant-numeric: tabular-nums; }
    .lm-gf-col-zero { color: #B4BDC9; font-weight: 700; }
    .lm-gf-foot { display: flex; align-items: center; justify-content: flex-end; gap: 7px; padding-top: 2px; user-select: none; }
    .lm-wb-batch-bar { display: flex; align-items: center; justify-content: space-between; gap: 5px; flex-wrap: wrap; padding: 6px 8px; border-radius: 11px; background: #EEF5FD; border: 1px solid rgba(186, 208, 234, 0.85); }
    .lmh-wb-op-dock {
      display: flex; flex-direction: column; gap: 6px; padding: 8px 9px; border-radius: 14px;
      background: linear-gradient(155deg, rgba(235, 244, 254, 0.96), rgba(255, 255, 255, 0.96));
      border: 1.5px solid rgba(146, 182, 224, 0.90);
      box-shadow: 0 4px 14px rgba(102, 134, 174, 0.14);
    }
    .lmh-wb-op-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; min-width: 0; }
    .lmh-wb-op-title { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; font-weight: 850; color: #365783; min-width: 0; }
    .lmh-plaza-tags { display: flex; align-items: center; gap: 4px; overflow-x: auto; padding-bottom: 2px; scrollbar-width: none; }
    .lmh-plaza-tags::-webkit-scrollbar { display: none; }
    .lmh-plaza-tag-btn {
      flex: 0 0 auto; padding: 3px 10px; border-radius: 999px;
      border: 1px solid rgba(196, 214, 236, 0.85); background: rgba(255, 255, 255, 0.92);
      color: #547296; font-size: 10.5px; font-weight: 750; cursor: pointer; white-space: nowrap; transition: all .14s;
    }
    .lmh-plaza-tag-btn.active { background: var(--salt-grad); border-color: transparent; color: #ffffff; box-shadow: 0 2px 7px rgba(126, 165, 213, 0.30); }
    .lmh-plaza-author-btn {
      display: inline-flex; align-items: center; gap: 5px; padding: 2px 8px 2px 3px; border-radius: 999px;
      border: 1px solid rgba(196, 214, 236, 0.82); background: #F4F8FD; color: #4A6E9B;
      font-size: 10.5px; font-weight: 750; cursor: pointer; max-width: 170px; transition: all .14s;
    }
    .lmh-plaza-author-btn:hover { background: #E3EFFC; border-color: #84A9D6; color: #365783; }
    .lmh-plaza-author-av { width: 17px; height: 17px; border-radius: 50%; object-fit: cover; flex: 0 0 17px; background: #DCE9F8; }
    .lmh-plaza-author-ph { width: 17px; height: 17px; border-radius: 50%; flex: 0 0 17px; background: #DCE9F8; color: #4A71A3; font-size: 9px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; }
    .lmh-plaza-cover { width: 42px; height: 42px; border-radius: 10px; object-fit: cover; flex: 0 0 42px; background: #EDF3FA; border: 1px solid rgba(196, 214, 236, 0.85); }
    .lm-wb-chk-lbl { display: inline-flex; align-items: center; gap: 5px; font-size: 10.5px; font-weight: 750; color: #456A96; cursor: pointer; user-select: none; }
    .lm-wb-chk-lbl input, .lmh-entry-chk { width: 15px; height: 15px; margin: 0; accent-color: #6E94C4; cursor: pointer; flex: 0 0 15px; }
    .lmh-entry-chk-done {
      width: 15px; height: 15px; flex: 0 0 15px; border-radius: 4px;
      border: 1px solid rgba(154, 186, 222, 0.78); background: #EAF2FB; color: #5D87B8;
      display: inline-flex; align-items: center; justify-content: center;
      font-size: 10px; font-weight: 850; line-height: 1; user-select: none;
    }
    .lmh-entry-row.is-selected { border-color: #84A9D6; background: #F2F7FE; }
    .lmh-au-hidden-fold {
      margin-top: 2px; border-radius: 12px; border: 1px dashed rgba(164, 174, 218, 0.85);
      background: rgba(243, 244, 252, 0.72); padding: 6px 8px;
      display: flex; flex-direction: column; gap: 6px;
    }
    .lmh-au-hidden-toggle {
      width: 100%; border: 0; background: transparent; padding: 2px 2px; cursor: pointer;
      display: flex; align-items: center; justify-content: space-between; gap: 6px;
      font-size: 11px; font-weight: 800; color: #5E66A2; text-align: left;
    }
    .lmh-au-hidden-toggle:hover { color: #434B88; }
    .lmh-au-follow-btn {
      flex: 0 0 auto; height: 24px; padding: 0 10px; border-radius: 999px;
      border: 1px solid rgba(186, 210, 238, 0.92); background: #EEF4FC; color: #4A71A3;
      font-size: 10.5px; font-weight: 750; line-height: 1; cursor: pointer;
      display: inline-flex; align-items: center; justify-content: center; gap: 2px;
      white-space: nowrap; transition: all .15s ease;
    }
    .lmh-au-follow-btn:hover:not(:disabled) { background: var(--salt-grad); border-color: transparent; color: #ffffff; }
    .lmh-au-follow-btn.is-on {
      background: #EAF5EE; border-color: rgba(164, 212, 182, 0.85); color: #488261;
    }
    .lmh-au-follow-btn.is-on:hover:not(:disabled) { background: #FDECEF; border-color: rgba(235, 190, 198, 0.9); color: #B85265; }
    .lmh-au-follow-btn:disabled { opacity: 0.55; cursor: wait; }
    .lmh-au-oneclick-bar {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 4px 2px 6px; border-bottom: 1px dashed rgba(190, 210, 234, 0.72);
    }
    .lmh-au-oneclick-txt { font-size: 11px; font-weight: 650; color: #748396; }
    .lmh-au-oneclick-btn {
      height: 26px; padding: 0 11px; border-radius: 999px;
      border: 1px solid rgba(180, 206, 236, 0.92); background: rgba(242, 247, 253, 0.96); color: #4A71A3;
      font-size: 10.5px; font-weight: 750; cursor: pointer; white-space: nowrap;
      display: inline-flex; align-items: center; justify-content: center; gap: 3px;
      transition: all .15s ease;
    }
    .lmh-au-oneclick-btn:hover:not(:disabled) { background: var(--salt-grad); border-color: transparent; color: #ffffff; box-shadow: 0 2px 8px rgba(126,165,213,0.3); }
    .lmh-au-oneclick-btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .lmh-scombo-wrap { position: relative; flex: 1 1 auto; min-width: 0; width: 100%; display: flex; align-items: center; }
    .lmh-scombo-btn {
      width: 100%; min-width: 0; padding: 5.5px 9px 5.5px 10px; font-size: 11px; font-family: inherit;
      color: #3E3431; font-weight: 600; border-radius: 999px; border: 1px solid rgba(196, 214, 236, 0.92);
      background: rgba(255, 255, 255, 0.96); outline: none; cursor: pointer;
      display: flex; align-items: center; justify-content: space-between; gap: 6px; text-align: left;
      transition: all .15s ease; touch-action: manipulation;
    }
    .lmh-scombo-btn:hover, .lmh-scombo-btn.is-open { border-color: #84A9D6; box-shadow: 0 0 0 2px rgba(132,169,214,0.2); background: #ffffff; }
    .lmh-scombo-btn:disabled { opacity: 0.55; cursor: not-allowed; }
    .lmh-scombo-text { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .lmh-scombo-btn.is-placeholder .lmh-scombo-text { color: #9C9694; font-weight: 400; }
    .lmh-scombo-caret { flex: 0 0 auto; color: #6E94C4; font-size: 10.5px; line-height: 1; transition: transform .15s ease; }
    .lmh-scombo-btn.is-open .lmh-scombo-caret { transform: rotate(180deg); }
    .lmh-scombo-wrap.is-compact .lmh-scombo-btn { padding: 3.5px 8px 3.5px 9px; font-size: 10.5px; border-radius: 999px; }
    .lm-gf-paused-tip { font-size: 10px; font-weight: 700; color: #6B89AE; }
    .lm-gf-astrolabe { position: relative; width: 32px; height: 32px; flex: 0 0 32px; display: inline-flex; align-items: center; justify-content: center; color: #5483BA; }
    .lm-gf-astrolabe svg { width: 32px; height: 32px; display: block; overflow: visible; }
    .lm-gf-astro-outer { transform-origin: 18px 18px; animation: lmh-astro-spin-cw 18s linear infinite; }
    .lm-guide-float.is-paused .lm-gf-astro-outer { animation-play-state: paused; }
    .lm-gf-astro-num { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 9.5px; font-weight: 800; color: #4A71A3; font-variant-numeric: tabular-nums; }

    /* ── 角色总览分类卡 & 标签 / 开场白 / 三级人设树 ── */
    .lmh-cat-grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 5px; }
    .lmh-cat-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
    .lmh-cat-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
    .lmh-tag-row { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 2px; }
    .lmh-tag-chip { display: inline-flex; align-items: center; padding: 1.5px 6.5px; border-radius: 7px; background: #EEF4FC; border: 1px solid rgba(196,214,236,0.72); color: #5479A8; font-size: 9.5px; font-weight: 700; line-height: 1.35; }
    .lmh-uid-pill { display: inline-flex; align-items: center; padding: 1px 6.5px; border-radius: 999px; background: #F2F6FC; border: 1px solid rgba(190,210,234,0.85); color: #557CAB; font-size: 9.5px; font-weight: 750; cursor: pointer; }
    .lmh-uid-pill:hover { background: #84A9D6; color: #ffffff; border-color: transparent; }
    @keyframes lmh-star-pop {
      0% { transform: scale(0.62) rotate(-18deg); }
      42% { transform: scale(1.38) rotate(12deg); }
      72% { transform: scale(0.92) rotate(-5deg); }
      100% { transform: scale(1) rotate(0deg); }
    }
    @keyframes lmh-star-spark-fly {
      0% { opacity: 0; transform: translate(0, 0) scale(0.3) rotate(0deg); }
      28% { opacity: 1; transform: translate(var(--sx, 0px), var(--sy, -10px)) scale(1.05) rotate(35deg); }
      100% { opacity: 0; transform: translate(calc(var(--sx, 0px) * 1.45), calc(var(--sy, -10px) * 1.45)) scale(0.35) rotate(85deg); }
    }
    .lmh-star-btn {
      position: relative; width: 22px; height: 22px; padding: 0; border: none; border-radius: 0;
      background: transparent; box-shadow: none; color: #9BB0C6; cursor: pointer;
      display: inline-flex; align-items: center; justify-content: center; flex: 0 0 22px;
      overflow: visible; transition: transform .18s cubic-bezier(0.34, 1.56, 0.64, 1), color .16s ease, filter .18s ease;
    }
    .lmh-star-btn .lmh-svg { width: 16px; height: 16px; flex: 0 0 16px; transition: transform .18s ease; }
    .lmh-star-btn:hover { background: transparent; color: #E5A028; transform: scale(1.16); filter: drop-shadow(0 0 4px rgba(242,176,65,0.45)); }
    .lmh-star-btn:active { transform: scale(0.86); }
    .lmh-star-btn.is-on { background: transparent; color: #E59A24; filter: drop-shadow(0 1px 4px rgba(242,176,65,0.42)); }
    .lmh-star-btn.is-on:hover { color: #C98212; transform: scale(1.16); }
    .lmh-star-btn.is-pop .lmh-svg { animation: lmh-star-pop 0.56s cubic-bezier(0.22, 1.4, 0.36, 1) forwards; }
    .lmh-star-sparks { position: absolute; inset: 0; pointer-events: none; overflow: visible; }
    .lmh-star-sparks i {
      position: absolute; top: 50%; left: 50%; width: 7px; height: 7px; margin: -3.5px 0 0 -3.5px;
      font-style: normal; display: inline-flex; align-items: center; justify-content: center;
      color: #F2B041; opacity: 0; filter: drop-shadow(0 0 3px rgba(255,220,130,0.9));
      animation: lmh-star-spark-fly 0.62s cubic-bezier(0.2, 0.72, 0.3, 1) forwards;
    }
    .lmh-star-sparks i svg { width: 100%; height: 100%; fill: currentColor; stroke: none; }
    .lmh-sc-box { margin-top: 4px; padding: 7px 8px; border-radius: 13px; background: rgba(244,248,253,0.85); border: 1px dashed rgba(176,202,232,0.88); display: flex; flex-direction: column; gap: 6px; }
    .lmh-sc-item { padding: 8px 9px; border-radius: 11px; background: #ffffff; border: 1px solid rgba(214,226,240,0.9); display: flex; flex-direction: column; gap: 4px; }
    .lmh-mk-char-wrap { border-radius: 16px; background: var(--bg-card); border: 1px solid rgba(255,255,255,0.96); box-shadow: var(--shadow-card); padding: 9px 10px; display: flex; flex-direction: column; gap: 7px; }
    .lmh-mk-char-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; cursor: pointer; user-select: none; }
    .lmh-mk-sc-wrap { border-radius: 13px; background: rgba(255,255,255,0.94); border: 1px solid rgba(196,214,236,0.9); padding: 8px 9px; display: flex; flex-direction: column; gap: 6px; }
    .lmh-mk-sc-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; cursor: pointer; user-select: none; }
    .lmh-mk-pair-bar { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 6px; align-items: center; margin-top: 2px; }
    .lmh-mk-pair-bar.is-single { grid-template-columns: minmax(0, 1fr); }
    .lmh-mk-pair-item { display: flex; align-items: center; gap: 5px; min-width: 0; }
    .lmh-mk-pair-lbl { flex: 0 0 auto; font-size: 10.5px; font-weight: 800; color: #4F78AB; white-space: nowrap; }
    .lmh-mk-combo-btn { height: 26px; padding: 0 7px 0 9px; font-size: 10.5px; border-radius: 999px; }
    .lmh-mk-cur-pill, .lmh-mk-live-pill { display: inline-flex; align-items: center; padding: 1.5px 7.5px; border-radius: 999px; background: var(--salt-grad); color: #ffffff; font-size: 9.5px; font-weight: 800; line-height: 1.35; white-space: nowrap; flex: 0 0 auto; box-shadow: 0 2px 6px rgba(126,165,213,0.26); }
    .lmh-mk-group-card { border-radius: 16px; background: var(--bg-card); border: 1px solid rgba(255,255,255,0.96); box-shadow: var(--shadow-card); padding: 9px 11px; display: flex; flex-direction: column; gap: 7px; }
    .lmh-mk-group-card:hover { background: var(--bg-card-hover); border-color: rgba(176,202,232,0.78); }
    .lmh-mk-group-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; cursor: pointer; user-select: none; min-width: 0; }
    @media (max-width: 390px) { .lmh-mk-pair-bar { grid-template-columns: minmax(0, 1fr); gap: 5px; } }
    .lmh-cat-chip { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; padding: 6px 4px; border-radius: 13px; background: rgba(255,255,255,0.84); border: 1px solid rgba(255,255,255,0.95); box-shadow: 0 2px 8px rgba(102,124,152,0.06); cursor: pointer; }
    .lmh-cat-chip.active { background: var(--salt-grad); border-color: transparent; box-shadow: var(--shadow-pill); }
    .lmh-cat-num { font-size: 13px; font-weight: 850; color: var(--oreo-title); line-height: 1.15; }
    .lmh-cat-lbl { font-size: 9.5px; font-weight: 650; color: var(--oreo-sub); white-space: nowrap; }
    .lmh-cat-chip.active .lmh-cat-num, .lmh-cat-chip.active .lmh-cat-lbl { color: #ffffff; }

    /* ── 人设面具与世界书分组折叠条 ── */
    .lmh-toggle-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
    .lmh-toggle-box { display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 6px 10px; border-radius: 13px; background: rgba(255,255,255,0.88); border: 1px solid rgba(255,255,255,0.96); font-size: 11px; font-weight: 750; color: var(--oreo-title); }
    .lmh-group-bar {
      display: flex; align-items: center; justify-content: space-between; gap: 6px;
      padding: 10px 12px; border-radius: 15px; background: var(--bg-card);
      border: 1px solid rgba(255,255,255,0.96); box-shadow: var(--shadow-card); cursor: pointer; user-select: none;
    }
    .lmh-group-bar:hover { background: var(--bg-card-hover); border-color: rgba(176,202,232,0.78); }
    .lmh-help-q { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; padding: 0; border-radius: 50%; border: 1px solid rgba(154,184,220,0.88); background: rgba(238,245,253,0.94); color: #4A73A6; font-size: 10px; font-weight: 800; cursor: pointer; transition: all .15s ease; }
    .lmh-help-q:hover, .lmh-help-q.is-open { background: var(--salt-grad); border-color: transparent; color: #ffffff; box-shadow: 0 2px 6px rgba(126,165,213,0.34); }
    .lmh-mini-add { padding: 3px 9px; border-radius: 999px; border: 1px solid #D4E2F2; background: #F7FAFD; color: #547CAB; font-size: 10.5px; font-weight: 750; cursor: pointer; white-space: nowrap; }
    .lmh-mini-add:hover { background: #E8F2FC; }
    .lmh-subbox { margin-top: 2px; padding: 7px 8px; border-radius: 13px; background: rgba(244,248,253,0.76); border: 1px dashed rgba(176,202,232,0.85); display: flex; flex-direction: column; gap: 6px; }
    .lmh-entry-row { padding: 8px 9px; border-radius: 12px; background: #ffffff; border: 1px solid rgba(214,226,240,0.88); display: flex; flex-direction: column; gap: 4px; }

    /* ── 1:1 原版主面板「记忆区」4张卡片 CSS（含 .is-locked 灰显锁死） ── */
    .lmh-mz-wrap { display: flex; flex-direction: column; gap: 10px; padding: 2px 1px 16px; }
    .lmh-mz-card {
      background: rgba(255, 255, 255, 0.92); border: 1px solid rgba(255, 255, 255, 0.96);
      border-radius: 18px; padding: 11px 12px; box-shadow: 0 6px 20px rgba(105, 130, 160, 0.11);
      display: flex; flex-direction: column; gap: 9px; transition: opacity .18s ease, filter .18s ease;
    }
    .lmh-mz-card.is-locked { opacity: 0.56; filter: saturate(0.75); }
    .lmh-mz-card.is-locked .lmh-mz-lock-body { pointer-events: none; user-select: none; }
    .lmh-mz-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .lmh-mz-title { font-size: 13px; font-weight: 850; color: var(--oreo-title); letter-spacing: 0.1px; }
    .lmh-mz-subhint { font-size: 10.5px; color: #8A96A6; font-weight: 600; }
    .lmh-mz-lock-pill { display: inline-flex; align-items: center; gap: 3px; padding: 3px 9px; border-radius: 999px; background: #EDF1F6; color: #738296; font-size: 10px; font-weight: 750; white-space: nowrap; }
    .lmh-mz-lock-pill .lmh-svg { width: 10px; height: 10px; }
    .lmh-mz-mode-seg { display: inline-flex; align-items: center; padding: 2.5px; border-radius: 999px; background: #E8F0FA; border: 1px solid rgba(190, 212, 236, 0.85); gap: 2px; }
    .lmh-mz-mode-btn { border: 0; border-radius: 999px; padding: 4px 12px; font-size: 11.5px; font-weight: 800; background: transparent; color: #5D7EA6; cursor: pointer; transition: all .15s; white-space: nowrap; }
    .lmh-mz-mode-btn.active { background: #ffffff; color: #3E6799; box-shadow: 0 2px 6px rgba(105, 130, 160, 0.18); }
    .lmh-mz-open-btn {
      width: 100%; height: 36px; border: 0; border-radius: 999px;
      background: linear-gradient(135deg, #95B7DF, #7EA5D5); color: #ffffff;
      font-size: 12px; font-weight: 800; letter-spacing: 0.2px;
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      box-shadow: 0 5px 14px rgba(126, 165, 213, 0.36); cursor: pointer;
    }
    .lmh-mz-open-btn:hover { filter: brightness(1.04); }
    .lmh-mz-note-box { padding: 8px 11px; border-radius: 12px; background: #F5F8FC; border: 1px solid rgba(206, 220, 238, 0.85); font-size: 11px; color: #4A5B70; line-height: 1.5; display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
    .lmh-mz-subbox { background: #F9FBFD; border: 1px solid rgba(212, 225, 240, 0.85); border-radius: 13px; padding: 8px 10px; display: flex; align-items: center; justify-content: space-between; gap: 8px; min-width: 0; }
    .lmh-mz-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; }
    .lmh-mz-cell-lbl { display: flex; flex-direction: column; gap: 1.5px; min-width: 0; }
    .lmh-mz-cell-t { font-size: 11.5px; font-weight: 800; color: #3E3431; line-height: 1.25; }
    .lmh-mz-cell-s { font-size: 9.5px; color: #8A94A3; line-height: 1.25; }
    .lmh-mz-num-wrap { display: inline-flex; align-items: center; gap: 4px; flex: 0 0 auto; }
    .lmh-mz-num { width: 44px; height: 26px; border-radius: 999px; border: 1px solid #C8D9EE; background: #ffffff; color: #3E3431; font-size: 11.5px; font-weight: 800; text-align: center; outline: none; padding: 0 4px; }
    .lmh-mz-disp-seg { display: inline-flex; align-items: center; padding: 2px; border-radius: 999px; background: #EAF1FA; border: 1px solid #D1E0F2; gap: 2px; flex: 0 0 auto; }
    .lmh-mz-disp-btn { border: 0; border-radius: 999px; padding: 3.5px 10px; font-size: 11px; font-weight: 800; background: transparent; color: #6B829E; cursor: pointer; white-space: nowrap; }
    .lmh-mz-disp-btn.active { background: #ffffff; color: #3E6799; box-shadow: 0 1px 4px rgba(90,115,148,0.18); }
    .lmh-mz-sel { width: 100%; height: 34px; border-radius: 12px; border: 1px solid #C9DAEE; background: #ffffff; color: #3E3431; font-size: 11.5px; font-weight: 700; padding: 0 10px; outline: none; }
    .lmh-mz-sel.sm { width: auto; height: 28px; border-radius: 999px; font-size: 11px; padding: 0 9px; max-width: 146px; }
    .lmh-mz-lock-box { font-size: 10.5px; color: #6B7D94; background: #F5F8FC; border: 1px dashed #C7D9EE; border-radius: 11px; padding: 7px 10px; line-height: 1.55; white-space: pre-wrap; word-break: break-word; display: flex; align-items: flex-start; gap: 6px; }
    .lmh-mz-lock-box .lmh-svg { width: 11px; height: 11px; flex: 0 0 11px; margin-top: 3px; color: #8AA2BE; }
    .lmh-mz-ta { width: 100%; min-height: 82px; border-radius: 11px; border: 1px solid #C9DAEE; background: #ffffff; color: #3E3431; font-size: 11px; line-height: 1.58; padding: 8px 10px; outline: none; resize: vertical; }
    .lmh-mz-ta[readonly] { background: #FAFBFD; color: #525B66; cursor: default; }
    .lmh-mz-fold { border: 1px solid rgba(206, 220, 238, 0.88); border-radius: 12px; background: #F9FBFD; overflow: hidden; }
    .lmh-mz-fold > summary { list-style: none; cursor: pointer; padding: 8px 11px; font-size: 11.5px; font-weight: 800; color: #466894; display: flex; align-items: center; gap: 6px; user-select: none; }
    .lmh-mz-fold > summary::-webkit-details-marker { display: none; }
    .lmh-mz-fold > summary::before { content: '▸'; font-size: 10px; transition: transform .15s; display: inline-block; }
    .lmh-mz-fold[open] > summary::before { transform: rotate(90deg); }
    .lmh-mz-fold-body { padding: 8px 10px 10px; display: flex; flex-direction: column; gap: 6px; border-top: 1px dashed rgba(203, 216, 232, 0.75); }
    .lmh-mz-foot-btns { display: flex; align-items: center; gap: 8px; padding-top: 2px; }
    .lmh-mz-btn { height: 32px; padding: 0 14px; border-radius: 999px; font-size: 11.5px; font-weight: 800; border: 1px solid #C5D8EE; background: #EDF4FC; color: #4A71A3; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 4px; white-space: nowrap; }
    .lmh-mz-btn.primary { flex: 1; background: linear-gradient(135deg, #95B7DF, #7EA5D5); color: #ffffff; border-color: transparent; box-shadow: 0 4px 12px rgba(126, 165, 213, 0.34); }
    .lmh-mz-moon-ico { width: 22px; height: 22px; display: inline-flex; align-items: center; justify-content: center; color: #6E94C4; flex: 0 0 22px; }
    .lmh-mz-moon-ico .lmh-svg { width: 22px; height: 22px; }

    /* ── 面板内浮层弹窗（说明 / 日志，限定在主面板内部显示，不铺满全屏） ── */
    .lmh-panel-mask {
      position: absolute; inset: 0; z-index: 40;
      background: rgba(210, 222, 238, 0.46);
      backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
      display: flex; align-items: center; justify-content: center;
      padding: 13px;
    }
    .lmh-panel-dialog {
      width: 100%; max-height: 100%;
      display: flex; flex-direction: column; gap: 8px;
      background: linear-gradient(175deg, rgba(240, 246, 253, 0.97), rgba(252, 251, 249, 0.99));
      border: 1.5px solid rgba(255, 255, 255, 0.96);
      border-radius: 20px; padding: 13px 14px;
      box-shadow: 0 14px 36px rgba(72, 92, 118, 0.20), inset 0 1px 0 rgba(255, 255, 255, 0.96);
      color: var(--oreo-main); overflow: hidden;
    }
    .lmh-pd-head {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      font-size: 13.5px; font-weight: 850; color: var(--oreo-title); flex-shrink: 0;
    }
    .lmh-pd-close {
      width: 24px; height: 24px; flex: 0 0 24px; padding: 0; border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.92); background: rgba(255, 255, 255, 0.88);
      color: #D24D61; cursor: pointer; display: inline-flex; align-items: center; justify-content: center;
      box-shadow: 0 2px 6px rgba(96, 118, 145, 0.08);
    }
    .lmh-pd-close:hover { background: #FDECEF; color: #B83549; }
    .lmh-pd-scroll {
      flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain;
      display: flex; flex-direction: column; gap: 8px; padding-right: 2px;
    }
    .lmh-pd-scroll::-webkit-scrollbar { width: 5px; }
    .lmh-pd-scroll::-webkit-scrollbar-thumb { background: rgba(132, 169, 214, 0.45); border-radius: 99px; }
    .lmh-pd-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; flex-shrink: 0; }
    .lmh-pd-tab {
      height: 30px; border-radius: 999px; border: 1px solid rgba(204, 218, 236, 0.88);
      background: rgba(255, 255, 255, 0.94); color: var(--oreo-sub);
      font-size: 11.5px; font-weight: 750; cursor: pointer;
      display: inline-flex; align-items: center; justify-content: center; gap: 4px;
      box-shadow: 0 2px 6px rgba(96, 118, 145, 0.06); transition: all .15s ease;
    }
    .lmh-pd-tab.active { background: var(--salt-grad); border-color: transparent; color: #ffffff; box-shadow: var(--shadow-pill); }
    .lmh-pd-meta-bar {
      padding: 6px 10px; border-radius: 11px; flex-shrink: 0;
      background: rgba(255, 255, 255, 0.88); border: 1px solid rgba(212, 224, 238, 0.85);
      font-size: 10.5px; color: var(--oreo-sub); line-height: 1.4;
    }
    .lmh-pd-log-box {
      flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain;
      padding: 7px; border-radius: 14px; background: rgba(255, 255, 255, 0.94);
      border: 1px solid rgba(210, 224, 240, 0.88);
      display: flex; flex-direction: column; gap: 6px;
    }
    .lmh-pd-log-box::-webkit-scrollbar { width: 5px; }
    .lmh-pd-log-box::-webkit-scrollbar-thumb { background: rgba(132, 169, 214, 0.45); border-radius: 99px; }
    .lmh-pd-log-row {
      padding: 7px 9px; border-radius: 10px; background: #F4F7FB;
      border: 1px solid rgba(224, 233, 244, 0.85);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 10.5px; line-height: 1.48; color: #3E4752; word-break: break-all;
    }
    .lmh-pd-log-row.is-warn { background: #FEF8EE; border-color: rgba(238, 212, 168, 0.85); color: #8A5D1F; }
    .lmh-pd-log-row.is-err { background: #FDF2F4; border-color: rgba(238, 196, 204, 0.85); color: #A63F53; }
    .lmh-pd-foot { display: flex; align-items: center; justify-content: flex-end; gap: 6px; flex-shrink: 0; padding-top: 2px; }
    .lmh-pd-storage-card {
      padding: 10px 11px; border-radius: 14px;
      background: linear-gradient(145deg, rgba(235, 243, 253, 0.95), rgba(250, 252, 255, 0.96));
      border: 1px solid rgba(186, 210, 238, 0.88);
      display: flex; flex-direction: column; gap: 5px;
    }
    .lmh-pd-storage-card.is-warn { background: #FDF0F2; border-color: #EBB5BF; }
    .lmh-guide-dot {
      position: absolute; top: -2px; right: -2px; width: 7px; height: 7px; border-radius: 50%;
      background: #E05368; border: 1.5px solid #ffffff; box-shadow: 0 0 6px rgba(224, 83, 104, 0.72);
      pointer-events: none;
    }
    .lmh-home-warn-card {
      padding: 9px 11px; border-radius: 15px;
      background: linear-gradient(155deg, #FEF1F3 0%, #FFF8F9 100%);
      border: 1.5px solid rgba(235, 168, 180, 0.94);
      box-shadow: 0 4px 14px rgba(196, 76, 98, 0.12);
      display: flex; flex-direction: column; gap: 6px;
    }
    .lmh-home-warn-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 12px; font-weight: 850; color: #B83D54; }
    .lmh-home-warn-desc { font-size: 10.5px; color: #7C3C49; line-height: 1.48; }
    .lmh-home-warn-acts { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .lmh-home-remind-card {
      padding: 9px 11px; border-radius: 15px;
      background: linear-gradient(155deg, rgba(236, 244, 254, 0.94) 0%, rgba(252, 251, 249, 0.97) 100%);
      border: 1px solid rgba(182, 208, 238, 0.92);
      box-shadow: 0 3px 10px rgba(96, 128, 168, 0.08);
      display: flex; flex-direction: column; gap: 6px;
    }
    .lmh-home-remind-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 11.5px; font-weight: 800; color: #365C8A; }
    .lmh-home-remind-desc { font-size: 10.5px; color: #5C6F84; line-height: 1.48; }
    .lmh-home-snooze-btn {
      border: 1px solid rgba(186, 208, 234, 0.85); background: rgba(255, 255, 255, 0.88);
      color: #6B7F96; border-radius: 999px; padding: 2px 8px; font-size: 10px; font-weight: 700; cursor: pointer;
    }
    .lmh-home-snooze-btn:hover { background: #ffffff; color: #3E6799; }
    .lmh-pd-guide-card {
      padding: 9px 11px; border-radius: 13px; background: rgba(255, 255, 255, 0.94);
      border: 1px solid rgba(206, 220, 238, 0.86);
      display: flex; flex-direction: column; gap: 3px;
    }
    .lmh-pd-guide-title { font-size: 12px; font-weight: 800; color: #4F78AB; }
    .lmh-pd-guide-desc { font-size: 11px; color: #524946; line-height: 1.55; }
    .lmh-pd-guide-warn { font-size: 10.5px; color: #C25567; font-weight: 700; line-height: 1.45; margin-top: 2px; }

    /* ── 状态栏「停止」按钮（安全中止批量任务） ── */
    .lmh-bg-stop-btn {
      flex: 0 0 auto; height: 20px; padding: 0 8.5px; border-radius: 999px;
      border: 1px solid rgba(226, 152, 166, 0.92); background: #FDF2F4; color: #BE485E;
      font-size: 10px; font-weight: 800; cursor: pointer; white-space: nowrap;
      display: inline-flex; align-items: center; justify-content: center; transition: all .14s;
    }
    .lmh-bg-stop-btn:hover:not(:disabled) { background: #D46C7F; border-color: transparent; color: #ffffff; }
    .lmh-bg-stop-btn:disabled { opacity: 0.55; cursor: wait; }

    /* ── 人设库空默认分组虚线收纳折叠 ── */
    .lmh-mask-empty-fold {
      border-radius: 13px;
      border: 1px dashed rgba(164, 188, 220, 0.85);
      background: rgba(242, 247, 253, 0.65);
      overflow: hidden;
    }
    .lmh-mask-empty-fold-btn {
      width: 100%; border: 0; background: transparent;
      padding: 6.5px 11px; font-family: inherit;
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      font-size: 10.5px; font-weight: 750; color: #567399;
      cursor: pointer; transition: background .14s ease, color .14s ease;
    }
    .lmh-mask-empty-fold-btn:hover { background: rgba(230, 240, 252, 0.72); color: #3D608C; }
    .lmh-mask-empty-fold-body { padding: 0 6px 6px; display: flex; flex-direction: column; gap: 6px; }

    /* ── 指令 × 番外库主管理页样式 ── */
    .lmh-ex-tabs {
      display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 3px;
      border-radius: 12px; background: rgba(226, 238, 250, 0.78);
      border: 1px solid rgba(186, 208, 234, 0.82);
    }
    .lmh-ex-tab {
      border: 0; background: transparent; padding: 6px 8px; border-radius: 9px;
      font-size: 12px; font-weight: 750; color: #567396; cursor: pointer; transition: all .15s ease;
    }
    .lmh-ex-tab.is-active { background: #FFFFFF; color: #2D5A92; box-shadow: 0 2px 7px rgba(80, 120, 170, 0.16); }
    .lmh-ex-tipbar {
      padding: 6px 10px; border-radius: 10px; font-size: 10.5px; color: #4A6D96; line-height: 1.45;
      background: rgba(236, 244, 253, 0.88); border: 1px solid rgba(190, 212, 238, 0.80);
    }
    .lmh-ex-group {
      border-radius: 13px; background: rgba(255, 255, 255, 0.92);
      border: 1px solid rgba(196, 214, 236, 0.86); box-shadow: var(--shadow-card); overflow: hidden;
    }
    .lmh-ex-group-head {
      width: 100%; border: 0; background: rgba(238, 245, 253, 0.82); padding: 7.5px 11px;
      display: flex; align-items: center; justify-content: space-between; gap: 6px;
      font-size: 11.5px; font-weight: 800; color: #2F4D72; cursor: pointer; text-align: left;
    }
    .lmh-ex-item {
      padding: 8px 10px; border-top: 1px dashed rgba(186, 208, 234, 0.78);
      display: flex; flex-direction: column; gap: 5px;
    }
    .lmh-ex-preview {
      font-size: 11px; color: #524946; line-height: 1.5; white-space: pre-wrap; word-break: break-word;
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
    }

    /* ── 指令广场 v4 完整样式（三端防溢出 + 单排筛选 + 骑框 Token + 聚焦放大） ── */
    .lmh-icon-btn.is-plaza-verified { background: var(--salt-grad); border-color: transparent; color: #ffffff; box-shadow: var(--shadow-pill); }
    .lmh-icon-btn.is-plaza-verified:hover { color: #ffffff; filter: brightness(1.05); }
    .lmh-pz-search-row { display: flex; align-items: center; gap: 5px; }
    .lmh-pz-filter-bar { display: flex; align-items: center; gap: 5px; min-width: 0; }
    .lmh-pz-tabs-scroll {
      flex: 1 1 auto; min-width: 0; display: flex; align-items: center; gap: 4px;
      flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; padding: 1px 0;
    }
    .lmh-pz-tabs-scroll::-webkit-scrollbar { display: none; }
    .lmh-pz-tab {
      flex: 0 0 auto; height: 26px; padding: 0 9.5px; border-radius: 999px;
      border: 1px solid rgba(190, 210, 234, 0.86); background: rgba(255, 255, 255, 0.90);
      color: #547296; font-size: 10.5px; font-weight: 750; cursor: pointer; white-space: nowrap; transition: all .14s;
    }
    .lmh-pz-tab.active { background: var(--salt-grad); border-color: transparent; color: #ffffff; box-shadow: 0 2px 7px rgba(126, 165, 213, 0.30); }
    .lmh-pz-drop-btn {
      flex: 0 0 auto; height: 26px; padding: 0 9px; border-radius: 999px; max-width: 118px;
      border: 1px solid rgba(182, 206, 234, 0.92); background: rgba(255, 255, 255, 0.94);
      color: #4A71A3; font-size: 10.5px; font-weight: 750; cursor: pointer;
      display: inline-flex; align-items: center; gap: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .lmh-pz-drop-btn.is-active { background: var(--salt-grad); border-color: transparent; color: #ffffff; }
    .lmh-pz-drawer {
      padding: 8px 9px; border-radius: 13px; background: rgba(246, 250, 255, 0.96);
      border: 1px solid rgba(176, 204, 234, 0.90); display: flex; flex-direction: column; gap: 7px;
      box-shadow: 0 6px 18px rgba(78, 110, 150, 0.12);
    }
    .lmh-pz-drawer-sec { display: flex; flex-direction: column; gap: 5px; }
    .lmh-pz-drawer-head { display: flex; align-items: center; justify-content: space-between; font-size: 10px; font-weight: 800; color: #547296; }
    .lmh-pz-chip-wrap { display: flex; flex-wrap: wrap; gap: 4px; max-height: 102px; overflow-y: auto; }
    .lmh-pz-chip {
      padding: 2.5px 9px; border-radius: 999px; font-size: 10px; font-weight: 750; cursor: pointer;
      border: 1px solid rgba(186, 208, 234, 0.85); background: #ffffff; color: #4A6C94; white-space: nowrap;
    }
    .lmh-pz-chip.cat.active { background: linear-gradient(135deg, #86B7EE, #689FE0); border-color: transparent; color: #ffffff; }
    .lmh-pz-chip.tag.active { background: linear-gradient(135deg, #9A8BE2, #7B6BD1); border-color: transparent; color: #ffffff; }
    .lmh-pz-card {
      position: relative; overflow: visible !important; margin-top: 6px;
      background: var(--bg-card); border: 1px solid rgba(255, 255, 255, 0.96);
      border-radius: 16px; padding: 10px 11px 9px; box-shadow: var(--shadow-card);
      display: flex; flex-direction: column; gap: 5px;
    }
    .lmh-pz-card:hover { background: var(--bg-card-hover); border-color: rgba(164, 194, 230, 0.88); }
    .lmh-pz-tok-ride {
      position: absolute; top: -8px; right: 10px; z-index: 2; pointer-events: none;
      padding: 1.5px 8px; border-radius: 999px;
      background: linear-gradient(135deg, #8AB5E6, #6F9DD5); color: #ffffff;
      font-size: 9.5px; font-weight: 800; line-height: 1.3;
      border: 1.5px solid #ffffff; box-shadow: 0 2px 7px rgba(108, 152, 208, 0.34);
    }
    .lmh-pz-badges { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; padding-right: 112px; min-height: 18px; }
    .lmh-pz-b { display: inline-flex; align-items: center; padding: 1.5px 7px; border-radius: 999px; font-size: 9.5px; font-weight: 800; white-space: nowrap; }
    .lmh-pz-b.doc { background: #E8F2FC; color: #3D6DA5; }
    .lmh-pz-b.wb { background: #F0ECFC; color: #6B57B8; }
    .lmh-pz-b.cat { background: #E5F6EE; color: #2D7D5B; }
    .lmh-pz-b.tag { background: #F1F3F6; color: #6A7686; font-weight: 700; }
    .lmh-pz-b.upd { background: #FDECEF; color: #C6445C; }
    .lmh-pz-title { font-size: 13px; font-weight: 850; color: var(--oreo-title); line-height: 1.35; word-break: break-word; }
    .lmh-pz-desc {
      font-size: 11px; color: var(--oreo-sub); line-height: 1.48; word-break: break-word;
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
    }
    .lmh-pz-meta { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 10px; color: var(--oreo-muted); }
    .lmh-pz-acts { margin-top: 2px; padding-top: 6px; border-top: 1px dashed rgba(204, 218, 236, 0.78); display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }

    /* ── 创作者验证与面板内嵌编辑页（严防手机端输入框向右飞出！） ── */
    .lmh-pz-subcard {
      box-sizing: border-box; width: 100%; max-width: 100%; min-width: 0;
      padding: 11px 12px; border-radius: 16px; background: rgba(255, 255, 255, 0.90);
      border: 1px solid rgba(204, 218, 236, 0.88); box-shadow: var(--shadow-card);
      display: flex; flex-direction: column; gap: 8px;
    }
    .lmh-pz-subcard .inp, .lmh-pz-subcard .sel, .lmh-pz-subcard textarea {
      display: block; width: 100%; max-width: 100%; min-width: 0; box-sizing: border-box;
      border-radius: 11px; border: 1px solid #C5D8EE; background: #ffffff;
      color: #3E3431; font-size: 11.5px; outline: none; font-family: inherit;
    }
    .lmh-pz-subcard .inp, .lmh-pz-subcard .sel { height: 32px; padding: 0 10px; }
    .lmh-pz-subcard .inp:focus, .lmh-pz-subcard .sel:focus, .lmh-pz-subcard textarea:focus { border-color: #7EA5D5; box-shadow: 0 0 0 2px rgba(126, 165, 213, 0.16); }
    .lmh-pz-grid2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; width: 100%; min-width: 0; }
    .lmh-pz-grid2 > div { min-width: 0; }
    .lmh-pz-lbl { display: block; font-size: 10.5px; font-weight: 800; color: #4A5F78; margin-bottom: 3px; }
    .lmh-pz-combo { position: relative; width: 100%; min-width: 0; }
    .lmh-pz-combo .inp { padding-right: 28px; }
    .lmh-pz-combo-tgl {
      position: absolute; right: 3px; top: 50%; transform: translateY(-50%);
      width: 24px; height: 24px; border: 0; border-radius: 7px; background: transparent;
      color: #5C7FA8; font-size: 11px; cursor: pointer;
    }
    .lmh-pz-combo-menu {
      position: absolute; left: 0; right: 0; top: calc(100% + 4px); z-index: 30;
      max-height: 168px; overflow-y: auto; padding: 4px; border-radius: 10px;
      background: #ffffff; border: 1px solid rgba(164, 196, 234, 0.94);
      box-shadow: 0 8px 22px rgba(64, 96, 138, 0.18); display: flex; flex-direction: column; gap: 2px;
    }
    .lmh-pz-combo-opt {
      width: 100%; border: 0; background: transparent; border-radius: 7px;
      padding: 5.5px 8px; text-align: left; font-size: 11px; font-weight: 700; color: #344F70;
      cursor: pointer; display: flex; align-items: center; justify-content: space-between;
    }
    .lmh-pz-combo-opt:hover { background: #EDF5FF; }
    .lmh-pz-combo-opt.is-new { color: #2D7D5B; background: #ECF9F2; }
    .lmh-pz-combo-opt.is-clr { color: #8A96A6; border-top: 1px dashed rgba(196, 214, 236, 0.8); margin-top: 2px; }
    .lmh-pz-ta-wrap { position: relative; width: 100%; margin-top: 6px; }
    .lmh-pz-ta-wrap textarea { padding: 10px 11px 28px; min-height: 148px; line-height: 1.55; resize: vertical; }
    .lmh-pz-ta-expand {
      position: absolute; right: 7px; bottom: 7px; width: 24px; height: 24px; padding: 0;
      border-radius: 7px; border: 1px solid rgba(176, 204, 234, 0.9);
      background: rgba(242, 248, 255, 0.92); color: #4A71A3;
      display: inline-flex; align-items: center; justify-content: center; cursor: pointer;
      opacity: 0; pointer-events: none; transform: scale(0.92); transition: all .15s ease;
    }
    .lmh-pz-ta-wrap:focus-within .lmh-pz-ta-expand { opacity: 0.92; pointer-events: auto; transform: scale(1); }
    .lmh-pz-ta-expand:hover { opacity: 1 !important; background: #E3EFFC; }
    .lmh-pz-step-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
    .lmh-pz-step-cell {
      padding: 6px 8px; border-radius: 10px; background: #F5F9FE; border: 1px solid rgba(196, 214, 236, 0.8);
      display: flex; align-items: center; justify-content: space-between; gap: 4px; min-width: 0;
    }
    .lmh-pz-step-ctrl { display: inline-flex; align-items: center; gap: 4px; flex: 0 0 auto; }
    .lmh-pz-step-btn {
      width: 21px; height: 21px; border-radius: 6px; border: 1px solid #C5D8EE; background: #ffffff;
      color: #4A71A3; font-size: 12px; font-weight: 800; line-height: 1; cursor: pointer;
      display: inline-flex; align-items: center; justify-content: center; padding: 0;
    }
    .lmh-pz-step-val { min-width: 34px; text-align: center; font-size: 11px; font-weight: 800; color: #2F4D72; font-variant-numeric: tabular-nums; }
    .lmh-pz-e-card { border-radius: 12px; background: #ffffff; border: 1px solid rgba(196, 214, 236, 0.88); overflow: hidden; }
    .lmh-pz-e-head { display: flex; align-items: center; gap: 5px; padding: 6.5px 8px; background: rgba(238, 245, 253, 0.68); cursor: pointer; }
    .lmh-pz-e-body { padding: 8px 9px; border-top: 1px dashed rgba(196, 214, 236, 0.82); display: flex; flex-direction: column; gap: 7px; }
    .lmh-pz-e-adv { border-radius: 10px; background: #F7FAFE; border: 1px solid rgba(196, 214, 236, 0.78); overflow: hidden; }
    .lmh-pz-e-adv summary { padding: 6px 9px; font-size: 10.5px; font-weight: 800; color: #4A71A3; cursor: pointer; user-select: none; }
    .lmh-pz-e-adv-body { padding: 7px 9px 9px; border-top: 1px dashed rgba(196, 214, 236, 0.75); display: flex; flex-direction: column; gap: 6px; }
    .lmh-pz-auth-btn {
      width: 100%; height: 36px; border-radius: 12px; border: 1px solid rgba(190, 210, 234, 0.9);
      background: #ffffff; color: #3D6291; font-size: 12px; font-weight: 800; cursor: pointer;
      display: flex; align-items: center; justify-content: center; gap: 6px; transition: all .15s;
    }
    .lmh-pz-auth-btn:hover { background: #EEF5FD; border-color: #7EA5D5; }
    .lmh-pz-auth-btn.primary { background: var(--salt-grad); border-color: transparent; color: #ffffff; box-shadow: var(--shadow-pill); }
    .lmh-pz-auth-btn.danger { background: #FDF2F4; border-color: rgba(235, 190, 198, 0.9); color: #C24A60; }

    .lmh-empty { text-align: center; padding: 24px 14px; font-size: 11px; color: var(--oreo-muted); background: rgba(255,255,255,0.56); border-radius: 16px; border: 1px dashed rgba(186,206,228,0.75); line-height: 1.65; }
    .lmh-resize { position: absolute; right: 2px; bottom: 2px; width: 24px; height: 24px; cursor: nwse-resize; z-index: 15; opacity: 0.55; touch-action: none; background: linear-gradient(135deg, transparent 58%, rgba(126,165,213,0.78) 58%, transparent 66%, rgba(126,165,213,0.78) 76%, transparent 82%); }

    @media (max-width: 640px) {
      #lmh-fab.is-ball { width: 36px; height: 36px; }
      #lmh-panel { width: calc(100vw - 14px); height: 82dvh; right: 7px; top: 5vh; }
      .lmh-header { padding: 9px 10px 7px; }
      .lmh-title { font-size: 12px; }
    }
  `;const LM_PS_CONFIG='lm_ps_config_v1';const LM_PS_BASE='lm_ps_baseline_v1';const LM_TRI_CFG='lm_tri_shared_cfg_v2';const LM_PS_CONFLICTS='lm_ps_conflicts_v1';const PS_FILE_LOCAL='lumao-private/v1.json';const TRI_FILE_V2='choyi-shared/v2.json';const TRI_FILE_V1='choyi-shared/v1.json';const psChunkSize=160*1024;const psMinChunk=48*1024;const psInline=48*1024;const psEncode=(b)=>{let s='';for(let i=0;i<b.length;i+=16384)s+=String.fromCharCode(...b.subarray(i,i+16384));return btoa(s);};const psDecode=(s)=>Uint8Array.from(atob(s),(c)=>c.charCodeAt(0));const psText=(s)=>new TextEncoder().encode(s);const psUtf=(b)=>new TextDecoder().decode(b);const psB64=(s)=>psEncode(psText(s));const psDigest=async(s)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',psText(s))),(b)=>b.toString(16).padStart(2,'0')).join('');const psJSON=(x)=>JSON.stringify(x,(k,v)=>(/^(?:__proto__|constructor|prototype|.*password|pwd|hasPwd|cookie|.*token|authorization|api[_-]?key|secret|headers|preview|messages|dialogs|chatContent|lastMessage|lastDialog|lastErr|error)$/i.test(k)?undefined:v));const psEq=(a,b)=>psJSON(a)===psJSON(b);async function psZip(bytes,unzip=false){const Ctor=unzip?(W.DecompressionStream||globalThis.DecompressionStream):(W.CompressionStream||globalThis.CompressionStream);if(typeof Ctor!=='function')throw Error('当前浏览器版本过低，不支持内置 gzip 压缩');const reader=new Blob([bytes]).stream().pipeThrough(new Ctor('gzip')).getReader();const parts=[];let size=0;while(true){const{done,value}=await reader.read();if(done)break;if((size+=value.length)>64000000){void reader.cancel();throw Error('数据超过 64 MB');}
parts.push(value);}
return new Uint8Array(await new Blob(parts).arrayBuffer());}
async function psDerive(pass,saltB64){const k=await crypto.subtle.importKey('raw',psText(pass),'PBKDF2',false,['deriveBits']);return psEncode(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:psDecode(saltB64),iterations:600000,hash:'SHA-256'},k,256)));}
async function triDeriveSubKey(masterKeyB64,domain=TRI_FILE_V2,info='choyi-shared-content-v2'){const k=await crypto.subtle.importKey('raw',psDecode(masterKeyB64),'HKDF',false,['deriveBits']);return psEncode(new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt:psText(domain),info:psText(info)},k,256)));}
async function psCrypt(conf,input,open=false,context=PS_FILE_LOCAL){const normRepo=String(conf.repo||'').trim().toLowerCase();const key=await crypto.subtle.importKey('raw',psDecode(conf.key),'AES-GCM',false,['encrypt','decrypt']);const iv=open?psDecode(input.iv):crypto.getRandomValues(new Uint8Array(12));const alg={name:'AES-GCM',iv,additionalData:psText(`${context}|${normRepo}|${conf.salt}`)};if(!open){const bytes=psText(psJSON(input));const enc=await crypto.subtle.encrypt(alg,key,await psZip(bytes));return{v:1,salt:conf.salt,iv:psEncode(iv),body:psEncode(new Uint8Array(enc))};}
if(!input||typeof input!=='object'){const err=Error('云端加密包格式异常');err.code='BAD_PACKET';throw err;}
if(input.salt!==conf.salt){const err=Error('本地盐值与云端文件不一致，请重新输入原同步口令自动对齐');err.code='SALT_MISMATCH';err.remoteSalt=String(input.salt||'');throw err;}
if(input.v!==1){const err=Error('云端索引基线版本异常，请点击「手动上传」重建干净快照');err.code='BAD_INDEX_BASE';throw err;}
let raw;try{raw=await crypto.subtle.decrypt(alg,key,psDecode(input.body));}
catch{const err=Error('解密失败，请检查同步口令是否正确');err.code='DECRYPT_FAILED';throw err;}
return JSON.parse(psJSON(JSON.parse(psUtf(await psZip(raw,true)))));}
async function triWrapConnect(conf,pass){if(await psDerive(pass,conf.salt)!==conf.key)throw Error('口令不正确');const salt=psEncode(crypto.getRandomValues(new Uint8Array(16)));const key=await psDerive(pass,salt);return JSON.stringify(await psCrypt({repo:'config',salt,key},{repo:conf.repo,pat:conf.pat,format:'tri2'},false,'local-transfer-v2'));}
async function triUnpackConnect(rawText,pass){if(!pass||!rawText||rawText.length>16384)throw Error('请选择有效配置文件并输入原口令');const packet=JSON.parse(rawText);if(packet?.v!==1||typeof packet.salt!=='string'||packet.salt.length!==24)throw Error('无效配置文件');const key=await psDerive(pass,packet.salt);const val=await psCrypt({repo:'config',salt:packet.salt,key},packet,true,'local-transfer-v2');if(val?.format!=='tri2'||!val.repo||!val.pat)throw Error('配置格式不兼容');return{repo:String(val.repo).trim().toLowerCase(),pat:String(val.pat).trim(),pass};}
function psDelta(a,b){const ops=[];function walk(x,y,p){if(x===y)return;if(x&&y&&typeof x==='object'&&typeof y==='object'&&!Array.isArray(x)&&!Array.isArray(y)&&p.length<5){for(const k of new Set([...Object.keys(x),...Object.keys(y)])){if(!Object.prototype.hasOwnProperty.call(y,k))ops.push([[...p,k]]);else if(!Object.prototype.hasOwnProperty.call(x,k))ops.push([[...p,k],structuredClone(y[k])]);else walk(x[k],y[k],[...p,k]);}}else if(!psEq(x,y)){ops.push([p,structuredClone(y)]);}}
walk(a,b,[]);return ops;}
function psPatch(doc,ops){for(const op of ops){const path=op[0];if(!Array.isArray(path)||!path.length||path.length>5||path.some((k)=>typeof k!=='string'||['__proto__','constructor','prototype'].includes(k))){throw Error('云端文件路径异常');}
let x=doc;let skipOp=false;for(const k of path.slice(0,-1)){if(!Object.prototype.hasOwnProperty.call(x,k)||!x[k]||typeof x[k]!=='object'||Array.isArray(x[k])){if(op.length===1){skipOp=true;break;}
x[k]={};}
x=x[k];}
if(skipOp)continue;if(op.length===1)delete x[path.at(-1)];else x[path.at(-1)]=structuredClone(op[1]);}
return doc;}
function ghApiRaw(method,url,pat,body=null){return new Promise((resolve,reject)=>{const gmXhr=(typeof GM!=='undefined'&&typeof GM.xmlHttpRequest==='function')?GM.xmlHttpRequest:(typeof GM_xmlhttpRequest==='function'?GM_xmlhttpRequest:null);if(!gmXhr){reject(new Error('当前环境缺少 GM_xmlhttpRequest 权限，无法连接 GitHub API'));return;}
const headers={Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',};if(pat)headers.Authorization=`Bearer ${String(pat).trim()}`;if(body!=null)headers['Content-Type']='application/json';try{gmXhr({method,url,anonymous:true,timeout:20000,headers,data:body!=null?JSON.stringify(body):undefined,onload:(res)=>{let parsed=null;try{parsed=res.responseText?JSON.parse(res.responseText):null;}catch(_){}
if(res.status===404){resolve({status:404,data:null});return;}
if(res.status===409){const e409=new Error(parsed?.message||'GitHub 文件版本冲突 (409)');e409.status=409;reject(e409);return;}
if(res.status===413){const e413=new Error(parsed?.message||'分块内容过大 (413)');e413.status=413;e413.shrink=true;reject(e413);return;}
if(res.status<200||res.status>=300){const e=new Error(parsed?.message||`GitHub API 错误 (HTTP ${res.status})`);e.status=res.status;reject(e);return;}
resolve({status:res.status,data:parsed});},onerror:()=>reject(new Error('无法连接 GitHub 服务，请检查网络或代理')),ontimeout:()=>reject(new Error('连接 GitHub 超时，请稍后重试')),});}catch(err){reject(err);}});}
async function verifyPrivateRepoMeta(repoFull,pat){const cleanRepo=String(repoFull||'').trim().toLowerCase();if(!/^[a-z0-9_.-]+\/[a-z0-9_.-]+$/i.test(cleanRepo)||cleanRepo.includes('@')){throw Error('仓库格式应为「用户名/仓库名」，且不能包含 @');}
const cleanPat=String(pat||'').trim();if(!/^(?:github_pat_|ghp_)/.test(cleanPat)){throw Error('请输入有效的 GitHub 个人访问令牌（以 github_pat_ 或 ghp_ 开头）');}
const{status,data}=await ghApiRaw('GET',`https://api.github.com/repos/${cleanRepo}`,cleanPat);if(status===404||!data)throw Error('仓库不存在或令牌无权访问该仓库');if(data.private!==true)throw Error('安全拦截：必须使用私有仓库（Private），禁止使用公开仓库防止私人数据泄漏');if(data.fork===true)throw Error('安全拦截：请勿使用 Fork 仓库作为私人云存储');return data;}
async function psFetchRemoteFile(conf,filePath){const cleanRepo=String(conf.repo||'').trim().toLowerCase();const encPath=String(filePath).split('/').map(encodeURIComponent).join('/');const{status,data}=await ghApiRaw('GET',`https://api.github.com/repos/${cleanRepo}/contents/${encPath}`,conf.pat);if(status===404||!data)return{packet:null,sha:''};const b64=String(data.content||'').replace(/\s+/g,'');if(!b64)return{packet:null,sha:String(data.sha||'')};const rawStr=psUtf(psDecode(b64));let packet=null;try{packet=JSON.parse(rawStr);}catch(_){packet=null;}
return{packet,sha:String(data.sha||'')};}
async function psBlob(conf,blobSha){const cleanRepo=String(conf.repo||'').trim().toLowerCase();const{data}=await ghApiRaw('GET',`https://api.github.com/repos/${cleanRepo}/git/blobs/${encodeURIComponent(String(blobSha))}`,conf.pat);if(!data?.content)throw Error('读取 Git 分块失败');const encType=String(data.encoding||'base64').toLowerCase();if(encType==='base64')return psUtf(psDecode(String(data.content).replace(/\s+/g,'')));return String(data.content);}
async function psPut(conf,filePath,contentStr,sha='',message='sync',isBlobPart=false,commitMsgOverride=''){const cleanRepo=String(conf.repo||'').trim().toLowerCase();const encPath=String(filePath).split('/').map(encodeURIComponent).join('/');let curSha=String(sha||'');for(let attempt=0;attempt<3;attempt++){if(!curSha&&!isBlobPart){try{const cur=await psFetchRemoteFile(conf,filePath);if(cur.sha)curSha=cur.sha;}catch(_){}}
const payload={message:commitMsgOverride||message||`Update ${filePath}`,content:psB64(String(contentStr)),};if(curSha)payload.sha=curSha;try{const{data}=await ghApiRaw('PUT',`https://api.github.com/repos/${cleanRepo}/contents/${encPath}`,conf.pat,payload);if(isBlobPart)return String(data?.content?.sha||'');return String(data?.content?.sha||'');}catch(err){if(err?.status===409&&attempt<2){const latest=await psFetchRemoteFile(conf,filePath).catch(()=>({sha:''}));curSha=latest.sha||'';await sleep(300*(attempt+1));continue;}
throw err;}}
throw Error('写入 GitHub 发生多次版本冲突，请稍后重试');}
async function psReadDocSnapshot(cryptConf,remote,contextFile=PS_FILE_LOCAL){if(!remote?.packet)return{v:1,sections:{}};if(remote.packet.v===1){const doc=await psCrypt(cryptConf,remote.packet,true,contextFile);return(doc&&typeof doc==='object')?doc:{v:1,sections:{}};}
if(remote.packet.v!==2)throw Error('私人云文件版本不受支持');const index=await psCrypt(cryptConf,{...remote.packet,v:1},true,'index-v1');remote.index=index;const doc=index.base?await psCrypt(cryptConf,JSON.parse(await psBlob(cryptConf,index.base)),true,contextFile):{v:1,sections:{}};for(const part of index.parts||[]){let text='';for(const id of part.ids||[]){text+=await psBlob(cryptConf,id);if(text.length>32000000)throw Error('私人云备份数据过大');}
if(await psDigest(text)!==part.hash)throw Error('私人云分块校验失败');psPatch(doc,await psCrypt(cryptConf,JSON.parse(text),true,'changes-v1'));}
return psPatch(doc,index.tail||[]);}
let psPending=null;async function psUploadDocSnapshot(cryptConf,remote,localPrev,next,check){let index=remote.index||{base:(remote.packet?.v===1?(remote.sha||''):''),parts:[],tail:[]};let ops=psDelta(localPrev,next);if(!ops.length&&remote.packet)return'';if(index.parts.length>=12){const orig=index.base?await psCrypt(cryptConf,JSON.parse(await psBlob(cryptConf,index.base)),true,PS_FILE_LOCAL):{v:1,sections:{}};index={base:index.base,parts:[],tail:[]};ops=psDelta(orig,next);}
const tail=index.tail.concat(ops);let updated={...index,tail};const seal=async(x)=>JSON.stringify({...await psCrypt(cryptConf,x,false,'index-v1'),v:2});let text=psText(psJSON(tail)).length<200000?await seal(updated):'';if(!text||text.length>psInline){const key=`${cryptConf.repo}|${remote.sha}|${cryptConf.salt}|${await psDigest(cryptConf.key+psJSON(tail))}`;if(psPending?.key!==key){psPending={key,ids:[],data:JSON.stringify(await psCrypt(cryptConf,tail,false,'changes-v1'))};}
const pending=psPending,raw=pending.data;const hash=await psDigest(raw);pending.offset??=0;pending.size??=psChunkSize;while(pending.offset<raw.length){check();const offset=pending.offset;const piece=raw.slice(offset,offset+pending.size);const path=`lumao-private/parts/${hash}-${offset}-${piece.length}.txt`;let id;try{id=await psPut(cryptConf,path,piece,'','上传私人云分块',true,'Encrypted Lumao private cloud backup');}
catch(e){if(!e.shrink)throw e;pending.size=psMinChunk;continue;}
pending.ids.push(id);pending.offset+=piece.length;}
updated={base:index.base,parts:[...index.parts,{ids:pending.ids,hash}],tail:[]};text=await seal(updated);}
check();await psPut(cryptConf,PS_FILE_LOCAL,text,remote.sha,'上传私人云索引',false,'Encrypted Lumao private cloud backup');psPending=null;}
async function triReadDocSnapshot(cryptConf,remote,contextFile=TRI_FILE_V2){if(!remote?.packet)return{v:2,items:{}};if(remote.packet.v===1){const doc=await psCrypt(cryptConf,remote.packet,true,contextFile);return(doc&&typeof doc==='object'&&doc.items&&typeof doc.items==='object')?doc:{v:2,items:{}};}
if(remote.packet.v!==2)throw Error('三端共享云端文件需要更新版本');const index=await psCrypt(cryptConf,{...remote.packet,v:1},true,'index-v2');remote.index=index;const doc=index.base?await psCrypt(cryptConf,JSON.parse(await psBlob(cryptConf,index.base)),true,contextFile):{v:2,items:{}};if(!doc.items||typeof doc.items!=='object')doc.items={};for(const part of index.parts||[]){let text='';for(const id of part.ids||[]){text+=await psBlob(cryptConf,id);if(text.length>32000000)throw Error('共享云端文件过大');}
if(await psDigest(text)!==part.hash)throw Error('共享分块校验失败');psPatch(doc,await psCrypt(cryptConf,JSON.parse(text),true,'changes-v2'));}
return psPatch(doc,index.tail||[]);}
let triPending=null;async function triUploadDocSnapshot(cryptConf,remote,cloud,next,check){let index=remote.index||{base:(remote.packet?.v===1?(remote.sha||''):''),parts:[],tail:[]};let ops=psDelta(cloud,next);if(!ops.length&&remote.packet)return'';if(index.parts.length>=12){const orig=index.base?await psCrypt(cryptConf,JSON.parse(await psBlob(cryptConf,index.base)),true,TRI_FILE_V2):{v:2,items:{}};index={base:index.base,parts:[],tail:[]};ops=psDelta(orig,next);}
const tail=index.tail.concat(ops);let updated={...index,tail};const seal=async(x)=>JSON.stringify({...await psCrypt(cryptConf,x,false,'index-v2'),v:2});let text=psText(psJSON(tail)).length<200000?await seal(updated):'';if(!text||text.length>psInline){const key=`${cryptConf.repo}|${remote.sha}|${cryptConf.salt}|${await psDigest(cryptConf.key+psJSON(tail))}`;if(triPending?.key!==key){triPending={key,ids:[],data:JSON.stringify(await psCrypt(cryptConf,tail,false,'changes-v2'))};}
const pending=triPending,raw=pending.data;const hash=await psDigest(raw);pending.offset??=0;pending.size??=psChunkSize;while(pending.offset<raw.length){check();const offset=pending.offset;const piece=raw.slice(offset,offset+pending.size);const path=`choyi-shared/parts-v2/${hash}-${offset}-${piece.length}.txt`;let id;try{id=await psPut(cryptConf,path,piece,'','上传共享分块',true,'Encrypted tri-shared sync');}
catch(e){if(!e.shrink)throw e;pending.size=psMinChunk;continue;}
pending.ids.push(id);pending.offset+=piece.length;}
updated={base:index.base,parts:[...index.parts,{ids:pending.ids,hash}],tail:[]};text=await seal(updated);}
check();await psPut(cryptConf,TRI_FILE_V2,text,remote.sha,'上传三端共享索引',false,'Encrypted tri-shared sync');triPending=null;}
const TRI_FALLBACK_MEM_HEADER_RE=/(?:^|\n)[ \t]*(?:#{1,6}\s*|【|\[|<)?(?:历史回忆总结|历史回忆|前情提要|记忆区域|记忆区|故事回忆|长期记忆|短期记忆|临时记忆|记忆归档|剧情回顾|与\{\{char\}\}的经历)(?:】|\]|>)?[ \t]*(?:\n|$)/i;function stripMaskMemoryOnly(rawDesc,preferredHeader='',preferredEndTag=''){let clean=String(rawDesc??'').replace(/\r\n?/g,'\n');const h=String(preferredHeader||'').replace(/\r\n?/g,'\n').trim();if(h&&h.length>=2){const idx=clean.indexOf(h);if(idx!==-1){const before=clean.slice(0,idx).trim();const rest=clean.slice(idx+h.length);const endTag=String(preferredEndTag||'').trim();if(endTag){const endIdx=rest.indexOf(endTag);const after=endIdx!==-1?rest.slice(endIdx+endTag.length).trim():'';clean=(before&&after)?`${before}\n\n${after}`:(before||after);}else{clean=before;}}}
const m=TRI_FALLBACK_MEM_HEADER_RE.exec(clean);if(m&&m.index!=null){const before=clean.slice(0,m.index).trim();if(before)clean=before;}
return clean.trim();}
function triRandomHex32(){return Array.from(crypto.getRandomValues(new Uint8Array(16)),(b)=>b.toString(16).padStart(2,'0')).join('');}
function mapSexToLmGender(sexRaw,fallback=0){const s=String(sexRaw??'').trim();if(/^(?:1|男|male|m)$/i.test(s))return 1;if(/^(?:2|其他|无性|中性|other)$/i.test(s))return 2;if(/^(?:0|女|female|f)$/i.test(s))return 0;return[0,1,2].includes(Number(fallback))?Number(fallback):0;}
function mapLmGenderToSex(g){const n=Number(g);if(n===1)return'男';if(n===2)return'其他';return'女';}
function triNormalizeItem(kind,raw={}){const k=String(kind||raw?.kind||'').trim();if(k==='mask'){const name=String(raw?.name||'').trim().slice(0,80);const body=String(raw?.body??raw?.content??'').replace(/\r\n/g,'\n').trim();if(!name&&!body)return null;return{kind:'mask',name:name||'未命名人设',body,note:String(raw?.note||'').trim().slice(0,60),sex:String(raw?.sex||'').trim(),origin:raw?.origin==='role'?'role':'shared',sourceRole:String(raw?.sourceRole||'').trim(),};}
if(k==='prompt'||k==='short'||k==='story'){const body=String(raw?.body??raw?.content??'').replace(/\r\n/g,'\n').trim();if(!body)return null;const defName=k==='prompt'?'未命名指令':'';return{kind:k,name:String(raw?.name??raw?.remark??defName).trim().slice(0,64),body,group:normalizeExtrasGroupName(raw?.group||''),};}
return null;}
function triItemCanonical(v){if(!v)return'';if(v.kind==='mask')return JSON.stringify(['mask',v.name,v.body,v.note||'']);return JSON.stringify([v.kind,v.name||'',v.body,v.group||'']);}
async function triItemFingerprint(v){if(!v)return'';if(v.kind==='mask'){return psDigest(JSON.stringify([v.kind,v.name,v.body,v.note||'',v.sex||'',v.origin||'shared',v.sourceRole||'']));}
return psDigest(JSON.stringify([v.kind,v.name||'',v.body,v.group||'']));}
const psRuntime={conf:null,triSalt:'',triKey:'',triEnabled:false,baselineSections:null,conflicts:[],lastSyncTime:0,lastStatus:'idle',lastMessage:'未连接 GitHub 私人云',lastCounts:{mask:0,prompt:0,short:0,story:0},psBusy:false,triBusy:false,modalOpen:false,mutexQueue:Promise.resolve(),};function getPsHomeStatusClass(){if(!psRuntime.conf?.repo||!psRuntime.conf?.pat)return'';if(psRuntime.psBusy||psRuntime.triBusy||psRuntime.lastStatus==='busy')return'ps-busy';if(psRuntime.lastStatus==='warn')return'ps-warn';if(psRuntime.lastStatus==='err')return'ps-err';if(psRuntime.lastStatus==='ok')return'ps-ok';return'ps-ok';}
function getPsEffectiveTone(){if(!psRuntime.conf?.repo||!psRuntime.conf?.pat)return'idle';if(psRuntime.psBusy||psRuntime.triBusy||psRuntime.lastStatus==='busy')return'busy';if(psRuntime.lastStatus==='warn')return'warn';if(psRuntime.lastStatus==='err')return'err';return'ok';}
function computeLocalBackupCounts(){const maskCnt=(state.maskSharedLibrary?.length||0)+(state.maskLibrary?.length||0);const wbBookCnt=state.wbMasterBooks?.length||0;const wbEntryCnt=state.wbMasterEntries?.length||0;const shortCnt=state.quickCmds?.length||0;const storyCnt=state.extraStories?.length||0;return{maskCnt,wbBookCnt,wbEntryCnt,shortCnt,storyCnt};}
function computeTriSharedLiveCounts(){const maskCnt=(state.maskSharedLibrary?.length||0)+(state.maskLibrary||[]).filter((x)=>x?.triShare).length;const promptCnt=state.wbMasterEntries?.length||0;const shortCnt=state.quickCmds?.length||0;const storyCnt=state.extraStories?.length||0;return{maskCnt,promptCnt,shortCnt,storyCnt};}
function getTriMapKey(repo,salt){return`lm_tri_map_v2_${String(repo||'').trim().toLowerCase()}|${String(salt||'').trim()}`;}
async function hydratePrivateCloudLocalState(){try{const[confRaw,triRaw,baseRaw,cflRaw]=await Promise.all([storeGet(LM_PS_CONFIG,null),storeGet(LM_TRI_CFG,null),storeGet(LM_PS_BASE,null),storeGet(LM_PS_CONFLICTS,[]),]);const c=parseJ(confRaw,null);if(c&&typeof c==='object'&&c.repo&&c.pat){psRuntime.conf={repo:String(c.repo).trim().toLowerCase(),pat:String(c.pat).trim(),salt:String(c.salt||''),key:String(c.key||''),auto:Boolean(c.auto),initial:Boolean(c.initial),};psRuntime.lastMessage=`已配置 · ${psRuntime.conf.repo}`;psRuntime.lastStatus='ok';}
const t=parseJ(triRaw,null);if(t&&typeof t==='object'){psRuntime.triEnabled=Boolean(t.enabled);const sameRepo=!psRuntime.conf?.repo||!t.repo||String(t.repo).trim().toLowerCase()===psRuntime.conf.repo;if(sameRepo&&t.triSalt&&t.triKey){psRuntime.triSalt=String(t.triSalt);psRuntime.triKey=String(t.triKey);}}
const b=parseJ(baseRaw,null);if(b&&typeof b==='object')psRuntime.baselineSections=b;const cf=parseJ(cflRaw,[]);psRuntime.conflicts=Array.isArray(cf)?cf.slice(0,40):[];}catch(_){}}
async function savePsLocalMeta(){await Promise.all([storeSet(LM_PS_CONFIG,psRuntime.conf||null),storeSet(LM_TRI_CFG,{repo:psRuntime.conf?.repo||'',triSalt:psRuntime.triSalt||'',triKey:psRuntime.triKey||'',enabled:Boolean(psRuntime.triEnabled),}),storeSet(LM_PS_BASE,psRuntime.baselineSections||null),storeSet(LM_PS_CONFLICTS,psRuntime.conflicts.slice(0,40)),]);}
async function psVerifyOuterPacket(cryptConf,packet,v1Context,v2IndexContext){if(!packet||typeof packet!=='object')return;if(packet.v===1){await psCrypt(cryptConf,packet,true,v1Context);}else if(packet.v===2){await psCrypt(cryptConf,{...packet,v:1},true,v2IndexContext);}}
function promptPassForSaltAlign(label,silent){if(silent){throw Error(`云端「${label}」的密钥盐值与本机不同，请点「立即同步」输入原口令自动对齐`);}
const p=W.prompt(`检测到云端「${label}」由其他设备新建或更新了密钥盐值，请输入原同步口令以自动对齐：`);if(!p)throw Error('已取消输入口令，同步已中止');return p;}
async function resolveCloudKeysOnConnect(repoVal,patVal,passVal,existingConf=null){const cleanRepo=String(repoVal||'').trim().toLowerCase();const cleanPat=String(patVal||'').trim();const probeConf={repo:cleanRepo,pat:cleanPat};const[remoteLocal,remoteV2]=await Promise.all([psFetchRemoteFile(probeConf,PS_FILE_LOCAL).catch(()=>({packet:null,sha:''})),psFetchRemoteFile(probeConf,TRI_FILE_V2).catch(()=>({packet:null,sha:''})),]);const sameExistingRepo=Boolean(existingConf&&existingConf.repo===cleanRepo);const remoteLocalSalt=(remoteLocal?.packet&&typeof remoteLocal.packet.salt==='string'&&remoteLocal.packet.salt)?String(remoteLocal.packet.salt):'';const remoteV2Salt=(remoteV2?.packet&&typeof remoteV2.packet.salt==='string'&&remoteV2.packet.salt)?String(remoteV2.packet.salt):'';let localSalt='';let localKey='';if(remoteLocalSalt){localSalt=remoteLocalSalt;if(passVal){localKey=await psDerive(passVal,localSalt);try{await psVerifyOuterPacket({repo:cleanRepo,salt:localSalt,key:localKey},remoteLocal.packet,PS_FILE_LOCAL,'index-v1');}catch(err){if(err?.code==='DECRYPT_FAILED')throw Error('同步口令不正确，无法解密云端 Lumao 备份');throw err;}}else if(sameExistingRepo&&existingConf.salt===localSalt&&existingConf.key){localKey=existingConf.key;}else{throw Error('云端已有加密备份，请输入原同步口令以校验连接');}}else if(passVal){localSalt=remoteV2Salt||(sameExistingRepo&&existingConf.salt)||psEncode(crypto.getRandomValues(new Uint8Array(16)));localKey=await psDerive(passVal,localSalt);}else if(sameExistingRepo&&existingConf.salt&&existingConf.key){localSalt=existingConf.salt;localKey=existingConf.key;}else{throw Error('请填写同步加密口令');}
let triSalt='';let triKey='';if(remoteV2Salt){triSalt=remoteV2Salt;if(passVal){const triMaster=(triSalt===localSalt&&localKey)?localKey:await psDerive(passVal,triSalt);triKey=await triDeriveSubKey(triMaster,TRI_FILE_V2,'choyi-shared-content-v2');try{await psVerifyOuterPacket({repo:cleanRepo,salt:triSalt,key:triKey},remoteV2.packet,TRI_FILE_V2,'index-v2');}catch(err){if(err?.code==='DECRYPT_FAILED')throw Error('同步口令不正确，无法解密三端共享库（choyi-shared/v2.json）');throw err;}}else if(sameExistingRepo&&psRuntime.triSalt===triSalt&&psRuntime.triKey){triKey=psRuntime.triKey;}else if(triSalt===localSalt&&localKey){triKey=await triDeriveSubKey(localKey,TRI_FILE_V2,'choyi-shared-content-v2');}else{triSalt='';triKey='';}}else{triSalt=localSalt;triKey=localKey?await triDeriveSubKey(localKey,TRI_FILE_V2,'choyi-shared-content-v2'):'';}
return{localSalt,localKey,triSalt,triKey};}
function recordPsConflict(sourceType,title,summary){psRuntime.conflicts.unshift({id:makeUid('cfl'),source:String(sourceType||'三端共享'),title:String(title||'未命名条目'),summary:String(summary||''),savedAt:Date.now(),});if(psRuntime.conflicts.length>40)psRuntime.conflicts=psRuntime.conflicts.slice(0,40);}
function buildLocalPrivateSections(){const maskSharedClean=(state.maskSharedLibrary||[]).map((m)=>({id:m.id,appellation:m.appellation,gender:m.gender,identityDesc:m.identityDesc,remark:m.remark,worldbookNo:m.worldbookNo||'',worldbookName:m.worldbookName||'',updatedAt:m.updatedAt||Date.now(),}));const maskLocalClean=(state.maskLibrary||[]).map((m)=>({id:m.id,characterId:m.characterId||'',characterName:m.characterName||'',scenarioId:m.scenarioId||'',scenarioTitle:m.scenarioTitle||'',worldbookNo:m.worldbookNo||'',worldbookName:m.worldbookName||'',cloudMaskId:m.cloudMaskId||'',appellation:m.appellation,gender:m.gender,identityDesc:m.identityDesc,remark:m.remark,triShare:Boolean(m.triShare),updatedAt:m.updatedAt||Date.now(),}));const safeAccounts=(state.accountsVault||[]).map((a)=>({uid:a.uid,label:a.label,nickName:a.nickName,avatarUrl:a.avatarUrl,updatedAt:a.updatedAt,}));const memCfgClean={...createDefaultMemZoneCfg(),...(memZoneCfg&&typeof memZoneCfg==='object'?memZoneCfg:{}),storyModes:(memZoneCfg?.storyModes&&typeof memZoneCfg.storyModes==='object')?{...memZoneCfg.storyModes}:{},customPresets:Array.isArray(memZoneCfg?.customPresets)?memZoneCfg.customPresets.map((p)=>({...p})):[],banOriginalByStory:(memZoneCfg?.banOriginalByStory&&typeof memZoneCfg.banOriginalByStory==='object')?{...memZoneCfg.banOriginalByStory}:{},fabPos:(memZoneCfg?.fabPos&&typeof memZoneCfg.fabPos==='object')?{...memZoneCfg.fabPos}:null,};return{wbMasterBooks:state.wbMasterBooks||[],wbMasterEntries:state.wbMasterEntries||[],maskSharedLibrary:maskSharedClean,maskLibrary:maskLocalClean,quickCmds:state.quickCmds||[],extraStories:state.extraStories||[],extrasGroups:state.extrasGroups||{cmd:['未分类'],story:['未分类'],cmdInit:true,storyInit:true},memZoneCfg:memCfgClean,accountsSnapshot:safeAccounts,};}
function psStripVolatileSec(sec){if(!sec||typeof sec!=='object')return{};const{exportedAt:_ignored,...rest}=sec;return rest;}
function applyLocalPrivateSections(sec,markConflict=false){if(!sec||typeof sec!=='object')return;if(Array.isArray(sec.wbMasterBooks)&&sec.wbMasterBooks.length){state.wbMasterBooks=sec.wbMasterBooks.map(normalizeWbBook);}
if(Array.isArray(sec.wbMasterEntries)&&sec.wbMasterEntries.length){state.wbMasterEntries=sec.wbMasterEntries.map((e,i)=>normalizeWbEntry(e,i));}
if(Array.isArray(sec.maskSharedLibrary)&&sec.maskSharedLibrary.length){state.maskSharedLibrary=sec.maskSharedLibrary.map(normalizeMaskRecord);}
if(Array.isArray(sec.maskLibrary)&&sec.maskLibrary.length){const merged=sec.maskLibrary.map(normalizeMaskRecord);const existingById=new Map(state.maskLibrary.map((x)=>[x.id,x]));for(const m of merged){const cur=existingById.get(m.id);if(cur&&markConflict&&psJSON(cur)!==psJSON(m)){recordPsConflict('本平台备份',getMaskTitle(m),'远端备份与当前本地面具存在差异，已按远端版本恢复');}}
state.maskLibrary=merged;}
if(Array.isArray(sec.quickCmds)&&(sec.quickCmds.length>0||state.quickCmds.length===0)){state.quickCmds=sec.quickCmds.map((x)=>normalizeExtrasItem(x,'cmd'));}
if(Array.isArray(sec.extraStories)&&(sec.extraStories.length>0||state.extraStories.length===0)){state.extraStories=sec.extraStories.map((x)=>normalizeExtrasItem(x,'story'));}
if(sec.extrasGroups&&typeof sec.extrasGroups==='object'){state.extrasGroups=normalizeExtrasGroupsObj(sec.extrasGroups);}
if(sec.memZoneCfg&&typeof sec.memZoneCfg==='object'){const mergedMem={...createDefaultMemZoneCfg(),...sec.memZoneCfg,storyModes:(sec.memZoneCfg.storyModes&&typeof sec.memZoneCfg.storyModes==='object')?{...sec.memZoneCfg.storyModes}:{},customPresets:Array.isArray(sec.memZoneCfg.customPresets)?sec.memZoneCfg.customPresets.map((p)=>({...p})):[],banOriginalByStory:(sec.memZoneCfg.banOriginalByStory&&typeof sec.memZoneCfg.banOriginalByStory==='object')?{...sec.memZoneCfg.banOriginalByStory}:{},fabPos:(sec.memZoneCfg.fabPos&&typeof sec.memZoneCfg.fabPos==='object')?{...sec.memZoneCfg.fabPos}:null,ancientTimeEnabled:sec.memZoneCfg.ancientTimeEnabled!==false,};memZoneCfg=mergedMem;void saveMemZoneCfgNow();if(!memZoneCfg.enabled){restorePurifiedChatBubbles();hideMemCountdownBubble();memRuntime.panelOpen=false;}
if(typeof updateMemPortalVisibility==='function')updateMemPortalVisibility();if(typeof renderMemPortalFabAndPanel==='function')renderMemPortalFabAndPanel();if(typeof schedulePurifyChatBubbles==='function')schedulePurifyChatBubbles(120);if(typeof syncAncientTimeRuntime==='function')syncAncientTimeRuntime();if(uiReady&&state.view==='memory'&&typeof renderMemorySettingsView==='function')renderMemorySettingsView();}}
const LM_TRI_ADAPTER={mask:{readAll:()=>{const list=[];for(const sm of(state.maskSharedLibrary||[])){list.push({...sm,_isSharedMaster:true,_refKey:`mask_sh:${sm.id}`});}
for(const lm of(state.maskLibrary||[])){if(lm.triShare){list.push({...lm,_isSharedMaster:false,_refKey:`mask_lc:${lm.id}`});}}
return list;},toShared:(item)=>{const cleanBody=stripMaskMemoryOnly(item.identityDesc||item.body||'','');return{kind:'mask',name:String(item.appellation||item.remark||item.name||'未命名人设').trim().slice(0,80),body:cleanBody,note:String(item.remark||item.note||'').trim().slice(0,60),sex:mapLmGenderToSex(item.gender),origin:item._isSharedMaster?'shared':'role',sourceRole:item._isSharedMaster?'':String(item.characterName||''),};},applyFromCloud:(cid,v,oldItem)=>{const localId=oldItem?.id||`tri_mask_${cid}`;const inLocalRoleLib=Boolean(oldItem&&state.maskLibrary.some((x)=>x.id===localId));const overLimit=String(v.body||'').length>2000||String(v.name||'').length>60||String(v.note||'').length>30;const rec=normalizeMaskRecord({...(oldItem||{}),id:localId,appellation:String(v.name||'未命名人设').trim().slice(0,60),identityDesc:String(v.body||''),remark:String(v.note||(v.origin==='role'&&v.sourceRole?`[${v.sourceRole}]`:'')).trim().slice(0,30),gender:mapSexToLmGender(v.sex,oldItem?.gender??0),updatedAt:Date.now(),});rec.overLimit=overLimit;rec.triOrigin=v.origin||'shared';rec.triSourceRole=v.sourceRole||'';if(inLocalRoleLib){rec.triShare=Boolean(oldItem.triShare);const lIdx=state.maskLibrary.findIndex((x)=>x.id===localId);if(lIdx>=0)state.maskLibrary[lIdx]=rec;return{id:localId,item:rec,isRoleMask:true};}
const idx=state.maskSharedLibrary.findIndex((x)=>x.id===localId);if(idx>=0)state.maskSharedLibrary[idx]=rec;else state.maskSharedLibrary.unshift(rec);return{id:localId,item:rec,isRoleMask:false};},findLocalById:(id)=>state.maskSharedLibrary.find((x)=>x.id===id)||state.maskLibrary.find((x)=>x.id===id)||null,removeLocalById:(id)=>{state.maskSharedLibrary=state.maskSharedLibrary.filter((x)=>x.id!==id);},},prompt:{readAll:()=>(state.wbMasterEntries||[]).map((e)=>({...e,_refKey:`prompt:${e.localEntryId}`})),toShared:(item)=>({kind:'prompt',name:String(item.name||'未命名指令').trim().slice(0,64),body:String(item.content||'').trim(),group:normalizeExtrasGroupName(item.group||''),}),applyFromCloud:(cid,v,oldItem)=>{const localId=oldItem?.localEntryId||`tri_prompt_${cid}`;const grp=normalizeExtrasGroupName(v.group||'');const entry=normalizeWbEntry({...(oldItem||{type:0,position:2,depth:1,role:0,priority:30,probability:100,preventRecursion:true,excludeRecursion:true,enabled:false,}),localEntryId:localId,name:String(v.name||'未命名指令').trim().slice(0,64),content:String(v.body||''),extraFields:{...(oldItem?.extraFields||{}),triGroup:grp},},0);entry.group=grp;const idx=state.wbMasterEntries.findIndex((x)=>x.localEntryId===localId);if(idx>=0)state.wbMasterEntries[idx]=entry;else state.wbMasterEntries.unshift(entry);return{id:localId,item:entry};},findLocalById:(id)=>state.wbMasterEntries.find((x)=>x.localEntryId===id)||null,removeLocalById:(id)=>{state.wbMasterEntries=state.wbMasterEntries.filter((x)=>x.localEntryId!==id);},},short:{readAll:()=>(state.quickCmds||[]).map((x)=>({...x,_refKey:`short:${x.id}`})),toShared:(item)=>({kind:'short',name:String(item.remark||'').trim().slice(0,48),body:String(item.content||'').trim(),group:normalizeExtrasGroupName(item.group||''),}),applyFromCloud:(cid,v,oldItem)=>{const localId=oldItem?.id||`tri_short_${cid}`;const grp=normalizeExtrasGroupName(v.group||'');if(grp&&grp!==EXTRAS_DEFAULT_GROUP){const curG=getExtrasAllGroups('cmd');if(!curG.includes(grp))state.extrasGroups={...state.extrasGroups,cmd:[...curG,grp],cmdInit:true};}
const it=normalizeExtrasItem({...(oldItem||{}),id:localId,group:grp===EXTRAS_DEFAULT_GROUP?'':grp,remark:String(v.name||'').trim().slice(0,48),content:String(v.body||''),updatedAt:Date.now(),},'cmd');const idx=state.quickCmds.findIndex((x)=>x.id===localId);if(idx>=0)state.quickCmds[idx]=it;else state.quickCmds.unshift(it);return{id:localId,item:it};},findLocalById:(id)=>state.quickCmds.find((x)=>x.id===id)||null,removeLocalById:(id)=>{state.quickCmds=state.quickCmds.filter((x)=>x.id!==id);},},story:{readAll:()=>(state.extraStories||[]).map((x)=>({...x,_refKey:`story:${x.id}`})),toShared:(item)=>({kind:'story',name:String(item.remark||'').trim().slice(0,48),body:String(item.content||'').trim(),group:normalizeExtrasGroupName(item.group||''),}),applyFromCloud:(cid,v,oldItem)=>{const localId=oldItem?.id||`tri_story_${cid}`;const grp=normalizeExtrasGroupName(v.group||'');if(grp&&grp!==EXTRAS_DEFAULT_GROUP){const curG=getExtrasAllGroups('story');if(!curG.includes(grp))state.extrasGroups={...state.extrasGroups,story:[...curG,grp],storyInit:true};}
const it=normalizeExtrasItem({...(oldItem||{}),id:localId,group:grp===EXTRAS_DEFAULT_GROUP?'':grp,remark:String(v.name||'').trim().slice(0,48),content:String(v.body||''),updatedAt:Date.now(),},'story');const idx=state.extraStories.findIndex((x)=>x.id===localId);if(idx>=0)state.extraStories[idx]=it;else state.extraStories.unshift(it);return{id:localId,item:it};},findLocalById:(id)=>state.extraStories.find((x)=>x.id===id)||null,removeLocalById:(id)=>{state.extraStories=state.extraStories.filter((x)=>x.id!==id);},},};async function runTriSharedMerge(baseConf,{passOverride='',silent=false,check=()=>{}}={}){const cleanRepo=String(baseConf.repo||'').trim().toLowerCase();const remoteV2=await psFetchRemoteFile({repo:cleanRepo,pat:baseConf.pat},TRI_FILE_V2);const remoteSalt=(remoteV2?.packet&&typeof remoteV2.packet.salt==='string'&&remoteV2.packet.salt)?String(remoteV2.packet.salt):'';if(remoteSalt){if(psRuntime.triSalt===remoteSalt&&psRuntime.triKey){}else if(remoteSalt===baseConf.salt&&baseConf.key){psRuntime.triSalt=remoteSalt;psRuntime.triKey=await triDeriveSubKey(baseConf.key,TRI_FILE_V2,'choyi-shared-content-v2');}else{const usePass=passOverride||promptPassForSaltAlign('三端共享库',silent);const triMaster=await psDerive(usePass,remoteSalt);const derivedTriKey=await triDeriveSubKey(triMaster,TRI_FILE_V2,'choyi-shared-content-v2');try{await psVerifyOuterPacket({repo:cleanRepo,salt:remoteSalt,key:derivedTriKey},remoteV2.packet,TRI_FILE_V2,'index-v2');}catch(err){if(err?.code==='DECRYPT_FAILED')throw Error('同步口令不正确，无法解密三端共享库');throw err;}
psRuntime.triSalt=remoteSalt;psRuntime.triKey=derivedTriKey;await savePsLocalMeta();}}else if(!psRuntime.triSalt||!psRuntime.triKey){psRuntime.triSalt=baseConf.salt;psRuntime.triKey=await triDeriveSubKey(baseConf.key,TRI_FILE_V2,'choyi-shared-content-v2');}
const triCryptConf={repo:cleanRepo,pat:baseConf.pat,salt:psRuntime.triSalt,key:psRuntime.triKey};const cloud=await triReadDocSnapshot(triCryptConf,remoteV2,TRI_FILE_V2);if(!cloud.items||typeof cloud.items!=='object')cloud.items={};const cloudBefore=structuredClone(cloud);if(!remoteV2.packet){try{const remoteV1=await psFetchRemoteFile({repo:cleanRepo,pat:baseConf.pat},TRI_FILE_V1);if(remoteV1?.packet){const v1Salt=remoteV1.packet.salt;let v1Key='';if(passOverride){v1Key=await triDeriveSubKey(await psDerive(passOverride,v1Salt),'choyi-shared/v1.json','choyi-shared-content-v1');}else if(v1Salt===baseConf.salt&&baseConf.key){v1Key=await triDeriveSubKey(baseConf.key,'choyi-shared/v1.json','choyi-shared-content-v1');}
if(v1Key){const v1Doc=await triReadDocSnapshot({repo:cleanRepo,pat:baseConf.pat,salt:v1Salt,key:v1Key},remoteV1,'choyi-shared/v1.json');for(const[vid,vv]of Object.entries(v1Doc?.items||{})){const norm=triNormalizeItem(vv?.kind,vv);if(norm&&/^[a-f0-9]{32}$/.test(vid))cloud.items[vid]=norm;}}}}catch(_){}}
const mapKey=getTriMapKey(cleanRepo,triCryptConf.salt);const linkMapRaw=parseJ(await storeGet(mapKey,{}),{});const linkMap=(linkMapRaw&&typeof linkMapRaw==='object')?linkMapRaw:{};const nextLinks={};const observedRefs=new Set();const seenCloudIds=new Set();const lookup=new Map();for(const[cid,item]of Object.entries(cloud.items)){const norm=triNormalizeItem(item?.kind,item);if(!norm)continue;cloud.items[cid]=norm;const can=triItemCanonical(norm);if(can&&!lookup.has(can))lookup.set(can,cid);}
let copies=0;for(const kind of['mask','prompt','short','story']){const adp=LM_TRI_ADAPTER[kind];for(const rec of adp.readAll()){const v=triNormalizeItem(kind,adp.toShared(rec));if(!v)continue;const ref=rec._refKey;observedRefs.add(ref);const prev=linkMap[ref]||null;const fp=await triItemFingerprint(v);const rawIdStr=String(rec.localEntryId||rec.id||'');const embedded=/^tri_(?:mask|prompt|short|story)_([0-9a-f]{32})$/.exec(rawIdStr)?.[1]||'';const cid=prev?.id||lookup.get(triItemCanonical(v))||embedded||triRandomHex32();const target=cloud.items[cid]||null;const targetFp=target?await triItemFingerprint(target):'';if(target&&prev&&fp!==prev.fp&&!psEq(target,v)&&prev.remote!==targetFp){const altCid=triRandomHex32();cloud.items[altCid]=v;recordPsConflict('三端共享',v.name||'未命名条目','双端同时修改且内容不同，已保留独立副本防丢失');copies++;nextLinks[ref]={id:altCid,fp,remote:await triItemFingerprint(v),kind};seenCloudIds.add(altCid);seenCloudIds.add(cid);continue;}
if(target&&prev&&fp===prev.fp&&prev.remote!==targetFp){const existingLocal=adp.findLocalById(rawIdStr)||adp.findLocalById(`tri_${kind}_${cid}`);const applied=adp.applyFromCloud(cid,target,existingLocal);const nextFp=await triItemFingerprint(triNormalizeItem(kind,adp.toShared({...applied.item,_isSharedMaster:!applied.isRoleMask})));nextLinks[ref]={id:cid,fp:nextFp,remote:targetFp,kind};seenCloudIds.add(cid);continue;}
cloud.items[cid]=v;nextLinks[ref]={id:cid,fp,remote:await triItemFingerprint(v),kind};seenCloudIds.add(cid);}}
for(const[ref,p]of Object.entries(linkMap)){if(!observedRefs.has(ref)&&p?.id){seenCloudIds.add(String(p.id));}}
for(const[cid,item]of Object.entries(cloud.items)){if(seenCloudIds.has(cid))continue;const norm=triNormalizeItem(item?.kind,item);if(!norm||!LM_TRI_ADAPTER[norm.kind])continue;const adp=LM_TRI_ADAPTER[norm.kind];const applied=adp.applyFromCloud(cid,norm,null);const nextFp=await triItemFingerprint(triNormalizeItem(norm.kind,adp.toShared({...applied.item,_isSharedMaster:true})));const newRef=norm.kind==='mask'?`mask_sh:${applied.id}`:`${norm.kind}:${applied.id}`;nextLinks[newRef]={id:cid,fp:nextFp,remote:await triItemFingerprint(norm),kind:norm.kind,};seenCloudIds.add(cid);}
const nextDoc={v:2,items:cloud.items};await triUploadDocSnapshot(triCryptConf,remoteV2,cloudBefore,nextDoc,check);await storeSet(mapKey,nextLinks);const counts={mask:0,prompt:0,short:0,story:0};for(const it of Object.values(nextDoc.items)){if(it?.kind&&Object.prototype.hasOwnProperty.call(counts,it.kind))counts[it.kind]++;}
psRuntime.lastCounts=counts;return{counts,copies};}
async function runPrivateLocalSync(baseConf,{forceUploadLocal=false,restoreIfEmpty=false,passOverride='',silent=false,check=()=>{}}={}){const cleanRepo=String(baseConf.repo||'').trim().toLowerCase();baseConf.repo=cleanRepo;const remote=await psFetchRemoteFile(baseConf,PS_FILE_LOCAL);if(remote?.packet&&typeof remote.packet.salt==='string'&&remote.packet.salt&&remote.packet.salt!==baseConf.salt){const remoteSalt=String(remote.packet.salt);const usePass=passOverride||promptPassForSaltAlign('本平台私人云备份',silent);const newKey=await psDerive(usePass,remoteSalt);try{await psVerifyOuterPacket({repo:cleanRepo,salt:remoteSalt,key:newKey},remote.packet,PS_FILE_LOCAL,'index-v1');}catch(err){if(err?.code==='DECRYPT_FAILED')throw Error('同步口令不正确，无法对齐云端备份');throw err;}
baseConf.salt=remoteSalt;baseConf.key=newKey;if(psRuntime.conf){psRuntime.conf.salt=remoteSalt;psRuntime.conf.key=newKey;}
psRuntime.baselineSections=null;await savePsLocalMeta();}
const curSec=buildLocalPrivateSections();let cloudDoc=null;try{cloudDoc=await psReadDocSnapshot(baseConf,remote,PS_FILE_LOCAL);}catch(err){if(err?.code==='BAD_INDEX_BASE'){if(forceUploadLocal){remote.index={base:'',parts:[],tail:[]};psRuntime.baselineSections=null;await psUploadDocSnapshot(baseConf,remote,{v:1,sections:{}},{v:1,sections:curSec},check);psRuntime.baselineSections=curSec;return{action:'rebuilt_corrupt'};}
throw Error('云端旧索引已损坏，请点击「手动上传」自动重建干净快照');}
throw err;}
const baseSec=psRuntime.baselineSections||null;const cloudSec=(cloudDoc&&typeof cloudDoc==='object'&&cloudDoc.sections&&typeof cloudDoc.sections==='object')?cloudDoc.sections:null;if(!cloudSec&&!remote.packet){await psUploadDocSnapshot(baseConf,remote,{v:1,sections:{}},{v:1,sections:curSec},check);psRuntime.baselineSections=curSec;return{action:'uploaded_initial'};}
const baseClean=baseSec?psStripVolatileSec(baseSec):null;const cloudClean=cloudSec?psStripVolatileSec(cloudSec):null;if(!forceUploadLocal&&baseClean&&typeof baseClean==='object'){const critDefs=[{key:'maskLibrary',name:'本地人设库',physKey:acctKey('masks_v3'),core:true},{key:'maskSharedLibrary',name:'共享人设母本',physKey:GLOBAL_KEYS.sharedMasks,core:true},{key:'wbMasterBooks',name:'世界书母本',physKey:GLOBAL_KEYS.wbMasterBooks,core:true},{key:'wbMasterEntries',name:'世界书条目',physKey:GLOBAL_KEYS.wbMasterEntries,core:true},{key:'quickCmds',name:'指令库',physKey:GLOBAL_KEYS.quickCmds,core:true},{key:'extraStories',name:'番外库',physKey:GLOBAL_KEYS.extraStories,core:true},{key:'accountsSnapshot',name:'账号快照',physKey:GLOBAL_KEYS.accountsVault,core:false},];const wipedNames=[];let coreBaseTotal=0;let coreLocalTotal=0;for(const cd of critDefs){const bCnt=Array.isArray(baseClean[cd.key])?baseClean[cd.key].length:0;const lCnt=Array.isArray(curSec[cd.key])?curSec[cd.key].length:0;if(cd.core){coreBaseTotal+=bCnt;coreLocalTotal+=lCnt;}
if(bCnt>=3&&lCnt===0&&!userExplicitEmptyKeys.has(cd.physKey)){wipedNames.push(`${cd.name}(原${bCnt}条)`);}}
const massCoreDrop=coreBaseTotal>=6&&coreLocalTotal<=Math.floor(coreBaseTotal*0.2)&&(coreBaseTotal-coreLocalTotal)>=5;if(wipedNames.length||massCoreDrop){const reasonStr=wipedNames.length?wipedNames.join('、'):`核心资料从 ${coreBaseTotal} 条骤降至 ${coreLocalTotal} 条`;addDiagLog('warn','云同步安全熔断：已阻止异常空数据上传',reasonStr);return{action:'circuit_broken',reason:reasonStr};}}
const curDiffBase=!baseClean||!psEq(baseClean,curSec);const cloudDiffBase=!baseClean||!psEq(baseClean,cloudClean||{});if(forceUploadLocal){if(cloudSec&&cloudDiffBase&&!psEq(cloudClean,curSec)){applyLocalPrivateSections(cloudSec,Boolean(baseClean&&curDiffBase));await saveAllStateNow();const mergedSec=buildLocalPrivateSections();await psUploadDocSnapshot(baseConf,remote,cloudDoc,{v:1,sections:mergedSec},check);psRuntime.baselineSections=mergedSec;return{action:'merged_and_pushed'};}
await psUploadDocSnapshot(baseConf,remote,cloudDoc,{v:1,sections:curSec},check);psRuntime.baselineSections=curSec;return{action:'pushed_local'};}
if(cloudDiffBase&&!curDiffBase){applyLocalPrivateSections(cloudSec,false);psRuntime.baselineSections=cloudSec;return{action:'pulled_remote'};}
if(curDiffBase&&!cloudDiffBase){await psUploadDocSnapshot(baseConf,remote,cloudDoc,{v:1,sections:curSec},check);psRuntime.baselineSections=curSec;return{action:'pushed_local'};}
if(curDiffBase&&cloudDiffBase){applyLocalPrivateSections(cloudSec,Boolean(baseClean));await saveAllStateNow();const mergedSec=buildLocalPrivateSections();await psUploadDocSnapshot(baseConf,remote,cloudDoc,{v:1,sections:mergedSec},check);psRuntime.baselineSections=mergedSec;return{action:'merged_conflict'};}
if(restoreIfEmpty&&cloudSec){applyLocalPrivateSections(cloudSec,false);psRuntime.baselineSections=cloudSec;return{action:'restored'};}
return{action:'up_to_date'};}
function enqueuePrivateCloudTask(fn){const run=async()=>{if(psRuntime.psBusy||psRuntime.triBusy)return;psRuntime.psBusy=true;try{await fn();}finally{psRuntime.psBusy=false;psRuntime.triBusy=false;}};const next=psRuntime.mutexQueue.then(run,run);psRuntime.mutexQueue=next.catch(()=>{});return next;}
async function executeFullPrivateCloudSync({forceUploadLocal=false,passOverride='',silent=false}={}){const conf=psRuntime.conf;if(!conf?.repo||!conf?.pat||!conf?.key){if(!silent)showPortalToast('请先填写私有仓库、令牌和同步口令并保存','warn');return false;}
return enqueuePrivateCloudTask(async()=>{const check=()=>{};try{psRuntime.lastMessage=forceUploadLocal?'正在校验索引并上传本平台备份...':'正在执行本平台加密备份...';if(psRuntime.modalOpen)renderPrivateCloudModalBody();if(!isGlobalCacheSafeToWrite()){psRuntime.lastStatus='warn';psRuntime.lastMessage='本地缓存仍在加载，已暂缓云同步防覆写';if(!silent)showPortalToast('本地资料尚未加载完毕，请稍后再同步','warn');return false;}
const localRes=await runPrivateLocalSync(conf,{forceUploadLocal,restoreIfEmpty:!conf.initial,passOverride,silent,check,});if(localRes?.action==='circuit_broken'){psRuntime.lastStatus='warn';psRuntime.lastMessage=`安全熔断：本机 ${localRes.reason} 异常归零，已暂停上传防覆盖云端，请检查历史备份或重启刷新`;if(uiReady)showPortalToast(`云同步安全熔断：本机 ${localRes.reason} 异常归零，已拦截上传`,'warn',5200);return false;}
psRuntime.triBusy=true;let triInfo=null;if(psRuntime.triEnabled){psRuntime.lastMessage='正在同步三端共享库（v2）...';if(psRuntime.modalOpen)renderPrivateCloudModalBody();triInfo=await runTriSharedMerge(conf,{passOverride,silent,check});}
conf.initial=true;await Promise.all([saveAllStateNow(),saveExtrasHubDataNow(),savePsLocalMeta()]);refreshExtrasAcrossAllViews();psRuntime.lastSyncTime=Date.now();psRuntime.lastStatus=triInfo?.copies?'warn':'ok';const tStr=new Date(psRuntime.lastSyncTime).toLocaleTimeString('zh-CN',{hour12:false});psRuntime.lastMessage=triInfo?.copies?`已同步 ${tStr} · 冲突副本 ${triInfo.copies} 项`:(localRes?.action==='rebuilt_corrupt'?`已重建干净快照 ${tStr} · ${conf.repo}`:`已同步 ${tStr} · ${conf.repo}`);if(!silent){if(localRes?.action==='rebuilt_corrupt'){showPortalToast('检测到旧索引损坏，已自动重建干净快照并同步完成','ok',3600);}else{showPortalToast(triInfo?.copies?`同步完成（发现 ${triInfo.copies} 项冲突已留副本）`:'私人云与三端共享同步完成',triInfo?.copies?'warn':'ok');}}
return true;}catch(err){psRuntime.lastStatus='err';psRuntime.lastMessage=`同步失败：${err?.message||err}`;addDiagLog('error','私人云同步失败',err?.message||String(err));if(!silent)showPortalToast(`同步失败：${err?.message||err}`,'err',4200);return false;}finally{psRuntime.psBusy=false;psRuntime.triBusy=false;if(uiReady&&state.view==='home')renderHomeView();if(uiReady&&state.view==='masks')renderMasksListOnly();if(uiReady&&state.view==='memory')renderMemorySettingsView();if(psRuntime.modalOpen)renderPrivateCloudModalBody();}});}
function psMaybeAutoSyncOnBoot(retry=0){if(!psRuntime.conf?.auto||!psRuntime.conf?.repo||!psRuntime.conf?.pat||!psRuntime.conf?.key)return;if(!isGlobalCacheSafeToWrite()||(currentAccountUid&&!accountCacheLoaded)){if(retry<6)setTimeout(()=>psMaybeAutoSyncOnBoot(retry+1),900);return;}
void executeFullPrivateCloudSync({forceUploadLocal:false,silent:true});}
function openOverlengthMaskSplitModal(sharedMask){if(!sharedMask)return;const portal=ensurePortal();portal.querySelector('.lmh-mask.ov-split-m')?.remove();const fullText=String(sharedMask.identityDesc||'');const shortPart=fullText.slice(0,1800);const splitPart=fullText.slice(1800);const entryName=`${getMaskTitle(sharedMask)} · 设定拆分`.slice(0,80);const mask=document.createElement('div');mask.className='lmh-mask ov-split-m';mask.innerHTML=`
      <div class="lmh-dialog" style="width:min(520px,95vw);max-height:86dvh;overflow-y:auto;">
        <div class="lmh-d-head">
          <span>精简并拆分到世界书（原长 ${fullText.length} 字）</span>
          <button type="button" class="lmh-d-close" data-x>${ico('close')}</button>
        </div>
        <div style="font-size:10.5px;color:#5D748E;line-height:1.45;">上方保留核心人设（限 2000 字，可直接写 LM 官网）；下方拆分段落存入本地世界书条目母本，绝不覆盖云端原件。</div>
        <div>
          <div style="display:flex;justify-content:space-between;">
            <label class="lmh-d-lbl">精简版人设（≤ 2000 字）</label>
            <span id="ovs-sc" style="font-size:10.5px;font-weight:750;color:#4A71A3;">${shortPart.length} / 2000</span>
          </div>
          <textarea class="lmh-d-textarea" id="ovs-short" rows="5">${escHtml(shortPart)}</textarea>
        </div>
        <div>
          <label class="lmh-d-lbl">拆分条目名称</label>
          <input type="text" class="lmh-d-input" id="ovs-ename" maxlength="80" value="${escHtml(entryName)}">
        </div>
        <div>
          <label class="lmh-d-lbl">拆分出的世界书条目正文</label>
          <textarea class="lmh-d-textarea" id="ovs-part" rows="5">${escHtml(splitPart)}</textarea>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:7px;flex-wrap:wrap;">
          <button type="button" class="lmh-d-btn" data-x>取消</button>
          <button type="button" class="lmh-d-btn" id="ovs-save-local">仅存本地精简副本</button>
          <button type="button" class="lmh-d-btn primary" id="ovs-apply-both">拆分存条目 + 写官网人设</button>
        </div>
      </div>
    `;portal.appendChild(mask);mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});const sTa=mask.querySelector('#ovs-short'),pTa=mask.querySelector('#ovs-part'),eInp=mask.querySelector('#ovs-ename');sTa.oninput=()=>{const c=mask.querySelector('#ovs-sc');if(c){c.textContent=`${sTa.value.length} / 2000`;c.style.color=sTa.value.length>2000?'#C24A60':'#4A71A3';}};const saveSplitEntryIfNeeded=()=>{const pTxt=String(pTa.value||'').trim();if(!pTxt)return false;const ent=normalizeWbEntry({name:String(eInp.value||`${getMaskTitle(sharedMask)} · 设定`).trim().slice(0,80),content:pTxt,type:0,position:2,depth:1,role:0,priority:30,preventRecursion:true,excludeRecursion:true,enabled:true,},0);state.wbMasterEntries.unshift(ent);return true;};mask.querySelector('#ovs-save-local').onclick=async()=>{const sTxt=String(sTa.value||'').trim();if(!sTxt){showPortalToast('精简人设不能为空','warn');return;}
const hadEnt=saveSplitEntryIfNeeded();const copy=normalizeMaskRecord({appellation:sharedMask.appellation,gender:sharedMask.gender,remark:`${sharedMask.remark||sharedMask.appellation}·精简`.slice(0,30),identityDesc:sTxt.slice(0,2000),});state.maskLibrary.unshift(copy);await saveAllStateNow();mask.remove();renderMasksListOnly();showPortalToast(hadEnt?'已保存精简人设副本并生成世界书条目（云端原件未改动）':'已保存精简人设副本（云端原件未改动）','ok');};mask.querySelector('#ovs-apply-both').onclick=async(ev)=>{const sTxt=String(sTa.value||'').trim();if(!sTxt){showPortalToast('精简人设不能为空','warn');return;}
if(sTxt.length>2000){showPortalToast('官网人设上限 2000 字，请先精简至 2000 字以内','warn');return;}
scanStoredAuth();if(!authToken){showPortalToast('未检测到 Lumao 登录态','err');return;}
const btn=ev.currentTarget;btn.disabled=true;btn.textContent='写入中...';try{saveSplitEntryIfNeeded();const sidForSave=resolveStoryIdForMaskApi();const cloudId=String(await apiSaveMask({appellation:sharedMask.appellation||'未命名面具',identityDesc:sTxt,gender:sharedMask.gender??0,remark:String(sharedMask.remark||'').slice(0,30),storyId:Number(sidForSave)||0,})||'').trim();const copy=normalizeMaskRecord({appellation:sharedMask.appellation,gender:sharedMask.gender,remark:String(sharedMask.remark||'').slice(0,30),identityDesc:sTxt,cloudMaskId:cloudId,});state.maskLibrary.unshift(copy);await saveAllStateNow();mask.remove();renderMasksListOnly();showPortalToast('已生成拆分条目并写入 Lumao 官网人设（云端原件未改动）','ok');}catch(err){btn.disabled=false;btn.textContent='拆分存条目 + 写官网人设';showPortalToast(`写入失败：${err?.message||err}`,'err');}};}
async function convertOverlengthMaskWholeToEntry(sharedMask){if(!sharedMask)return;const bodyTxt=String(sharedMask.identityDesc||'').trim();if(!bodyTxt){showPortalToast('人设正文为空','warn');return;}
const ent=normalizeWbEntry({name:`${getMaskTitle(sharedMask)}（整篇人设）`.slice(0,80),content:bodyTxt,type:0,position:0,depth:4,role:0,priority:30,preventRecursion:true,excludeRecursion:true,enabled:true,},0);state.wbMasterEntries.unshift(ent);await saveAllStateNow();showPortalToast(`已将整篇人设（${bodyTxt.length} 字）转存为世界书条目「${ent.name}」`,'ok');}
let psModalEditForm=false;let psModalSubDrawer='';let psShadowHost=null;let psShadowRoot=null;let psShowPassPlain=false;const PS_SHADOW_CSS=`
    :host { all: initial; }
    * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif; }
    [hidden] { display: none !important; }
    .ps-mask {
      position: fixed; inset: 0; padding: 14px; z-index: 2147483647;
      background: rgba(34, 48, 68, 0.36);
      backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
      display: flex; align-items: center; justify-content: center;
    }
    .ps-card {
      width: min(410px, 100%); max-height: 86vh; max-height: 86dvh; overflow: hidden;
      border-radius: 22px; padding: 14px 15px 13px;
      background: linear-gradient(168deg, #EEF4FB 0%, #F8F6F2 58%, #FBF9F6 100%);
      border: 1.5px solid rgba(255, 255, 255, 0.96);
      box-shadow: 0 22px 52px rgba(48, 68, 96, 0.28), 0 2px 8px rgba(72, 92, 118, 0.08);
      color: #3E3431; display: flex; flex-direction: column; gap: 10px;
    }
    .ps-head { flex: 0 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .ps-scroll-body {
      flex: 1 1 auto; min-height: 0; overflow-y: auto; overflow-x: hidden;
      -webkit-overflow-scrolling: touch; overscroll-behavior: contain;
      display: flex; flex-direction: column; gap: 10px;
      padding: 1px 5px 3px 1px; margin-right: -5px;
      scrollbar-width: thin; scrollbar-color: rgba(132, 169, 214, 0.48) transparent;
    }
    .ps-scroll-body > * { flex-shrink: 0; }
    .ps-scroll-body::-webkit-scrollbar, .ps-drawer::-webkit-scrollbar { width: 4.5px; height: 4.5px; }
    .ps-scroll-body::-webkit-scrollbar-track, .ps-drawer::-webkit-scrollbar-track { background: transparent; margin: 4px 0; }
    .ps-scroll-body::-webkit-scrollbar-thumb, .ps-drawer::-webkit-scrollbar-thumb { background: rgba(132, 169, 214, 0.45); border-radius: 999px; }
    .ps-scroll-body::-webkit-scrollbar-thumb:hover, .ps-drawer::-webkit-scrollbar-thumb:hover { background: rgba(108, 150, 202, 0.72); }
    .ps-scroll-body::-webkit-scrollbar-button, .ps-drawer::-webkit-scrollbar-button { display: none; width: 0; height: 0; }
    .ps-title { display: inline-flex; align-items: center; gap: 7px; font-size: 14.5px; font-weight: 800; color: #365072; letter-spacing: 0.2px; }
    .ps-title svg { width: 17px; height: 17px; stroke: #5E83B3; fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
    .ps-close {
      width: 28px; height: 28px; border-radius: 50%; border: 1px solid rgba(190, 208, 232, 0.85);
      background: rgba(255, 255, 255, 0.86); color: #5F7794; cursor: pointer;
      display: inline-flex; align-items: center; justify-content: center; transition: all .15s ease;
    }
    .ps-close:hover { background: #ffffff; color: #365072; transform: scale(1.04); }
    .ps-close svg { width: 14px; height: 14px; stroke: currentColor; fill: none; stroke-width: 2.2; stroke-linecap: round; }
    .ps-stat {
      display: flex; align-items: center; gap: 8px; padding: 9px 11px; border-radius: 14px;
      background: rgba(255, 255, 255, 0.86); border: 1px solid rgba(203, 218, 236, 0.86);
      font-size: 11.5px; line-height: 1.45; color: #4A5E76;
    }
    .ps-stat-dot { width: 8px; height: 8px; border-radius: 50%; flex: 0 0 8px; background: #B0C0D4; }
    .ps-stat[data-tone="ok"] { background: rgba(235, 248, 241, 0.92); border-color: rgba(154, 212, 180, 0.85); color: #2D6B4B; }
    .ps-stat[data-tone="ok"] .ps-stat-dot { background: #48A170; box-shadow: 0 0 0 3px rgba(72, 161, 112, 0.18); }
    .ps-stat[data-tone="busy"] { background: rgba(236, 244, 254, 0.94); border-color: rgba(164, 198, 236, 0.9); color: #3E6699; }
    .ps-stat[data-tone="busy"] .ps-stat-dot { background: #5E8FC9; box-shadow: 0 0 0 3px rgba(94, 143, 201, 0.22); }
    .ps-stat[data-tone="warn"] { background: rgba(253, 245, 230, 0.94); border-color: rgba(232, 194, 134, 0.9); color: #8A5A1A; }
    .ps-stat[data-tone="warn"] .ps-stat-dot { background: #D4933B; box-shadow: 0 0 0 3px rgba(212, 147, 59, 0.20); }
    .ps-stat[data-tone="err"] { background: rgba(253, 239, 242, 0.95); border-color: rgba(232, 174, 186, 0.9); color: #B44458; }
    .ps-stat[data-tone="err"] .ps-stat-dot { background: #C85A6E; box-shadow: 0 0 0 3px rgba(200, 90, 110, 0.20); }
    .ps-stat-text { flex: 1; min-width: 0; overflow-wrap: anywhere; font-weight: 700; }
    .ps-repo-bar {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 8px 11px; border-radius: 13px;
      background: rgba(255, 255, 255, 0.78); border: 1px solid rgba(203, 218, 236, 0.78);
      font-size: 11.5px; color: #4A5E76;
    }
    .ps-repo-name { font-weight: 750; color: #365072; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ps-form {
      display: flex; flex-direction: column; gap: 8px; padding: 11px; border-radius: 15px;
      background: rgba(255, 255, 255, 0.80); border: 1px solid rgba(203, 218, 236, 0.82);
    }
    .ps-field { display: flex; flex-direction: column; gap: 4px; }
    .ps-label { font-size: 11px; font-weight: 750; color: #546C89; display: flex; justify-content: space-between; align-items: center; }
    .ps-label small { font-weight: 500; color: #8A96A6; font-size: 10px; }
    .ps-inp-wrap { position: relative; display: flex; align-items: center; }
    .ps-inp {
      width: 100%; padding: 8px 10px; border-radius: 11px;
      border: 1px solid rgba(190, 208, 232, 0.92); background: #ffffff;
      color: #3E3431; font-size: 12.5px; outline: none; transition: border-color .15s ease, box-shadow .15s ease;
    }
    .ps-inp.has-eye { padding-right: 36px; }
    .ps-inp:focus { border-color: #7EA5D5; box-shadow: 0 0 0 3px rgba(126, 165, 213, 0.18); }
    .ps-eye {
      position: absolute; right: 5px; width: 26px; height: 26px; border: none; border-radius: 8px;
      background: transparent; color: #7C92AD; cursor: pointer; display: inline-flex; align-items: center; justify-content: center;
    }
    .ps-eye svg { width: 14px; height: 14px; stroke: currentColor; fill: none; stroke-width: 1.9; }
    .ps-sec-note { font-size: 10.5px; color: #6E8198; line-height: 1.5; background: rgba(237, 243, 250, 0.72); border-radius: 10px; padding: 6px 9px; }
    .ps-switch-row {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 8px 11px; border-radius: 13px;
      background: rgba(255, 255, 255, 0.80); border: 1px solid rgba(203, 218, 236, 0.78);
    }
    .ps-switch-meta { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1; }
    .ps-switch-meta b { font-size: 12px; color: #365072; }
    .ps-switch-meta span { font-size: 10.5px; color: #7C8CA0; }
    .ps-switch {
      position: relative; width: 38px; height: 22px; border-radius: 999px; border: none;
      background: #CBD6E4; cursor: pointer; flex: 0 0 38px; padding: 0; transition: background .18s ease;
    }
    .ps-switch.is-on { background: linear-gradient(135deg, #7EA5D5, #5C86BD); }
    .ps-switch-knob {
      position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%;
      background: #ffffff; box-shadow: 0 1px 4px rgba(48, 68, 96, 0.25); transition: transform .18s ease;
    }
    .ps-switch.is-on .ps-switch-knob { transform: translateX(16px); }
    .ps-tri-box {
      display: flex; flex-direction: column; gap: 6px; padding: 9px 11px; border-radius: 14px;
      background: rgba(242, 248, 255, 0.88); border: 1px solid rgba(178, 206, 238, 0.86);
    }
    .ps-tri-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .ps-tri-stat {
      font-size: 10.5px; line-height: 1.45; color: #4A688A; overflow-wrap: anywhere;
      padding: 5px 8px; border-radius: 9px; background: rgba(255, 255, 255, 0.82);
      border: 1px solid rgba(198, 218, 240, 0.78);
    }
    .ps-tri-stat[data-tone="ok"] { color: #2D6B4B; background: rgba(235, 248, 241, 0.90); border-color: rgba(154, 212, 180, 0.82); }
    .ps-tri-stat[data-tone="busy"] { color: #36649B; background: rgba(236, 244, 254, 0.92); border-color: rgba(164, 198, 236, 0.85); }
    .ps-tri-stat[data-tone="warn"] { color: #8A5A1A; background: rgba(253, 245, 230, 0.92); border-color: rgba(232, 194, 134, 0.85); }
    .ps-tri-stat[data-tone="err"] { color: #B44458; background: rgba(253, 239, 242, 0.94); border-color: rgba(232, 174, 186, 0.85); }
    .ps-btn-row { display: flex; flex-wrap: wrap; gap: 7px; }
    .ps-btn {
      flex: 1 1 auto; display: inline-flex; align-items: center; justify-content: center; gap: 5px;
      padding: 8px 12px; border-radius: 12px; font-size: 12px; font-weight: 750;
      border: 1px solid rgba(190, 208, 232, 0.90); background: rgba(255, 255, 255, 0.92);
      color: #466891; cursor: pointer; transition: all .15s ease; white-space: nowrap;
    }
    .ps-btn:hover:not(:disabled) { background: #ffffff; border-color: #8BB0DC; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(96, 124, 158, 0.14); }
    .ps-btn:disabled { opacity: 0.55; cursor: not-allowed; }
    .ps-btn.primary {
      background: linear-gradient(135deg, #7DA4D4, #5982B8); border-color: transparent; color: #ffffff;
      box-shadow: 0 5px 14px rgba(89, 130, 184, 0.26);
    }
    .ps-btn.danger { background: rgba(253, 242, 244, 0.92); border-color: rgba(232, 180, 192, 0.85); color: #B84C60; flex: 0 0 auto; }
    .ps-btn.sm { padding: 5px 10px; font-size: 11px; border-radius: 10px; flex: 0 0 auto; }
    .ps-btn svg { width: 13px; height: 13px; stroke: currentColor; fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
    .ps-scope, .ps-guide {
      border-radius: 13px; background: rgba(255, 255, 255, 0.76); border: 1px solid rgba(203, 218, 236, 0.78); overflow: hidden;
    }
    .ps-scope summary, .ps-guide summary {
      list-style: none; cursor: pointer; padding: 7.5px 11px; font-size: 11px; font-weight: 700;
      color: #46668F; display: flex; align-items: center; justify-content: space-between; gap: 6px; user-select: none;
    }
    .ps-scope summary::-webkit-details-marker, .ps-guide summary::-webkit-details-marker { display: none; }
    .ps-scope summary::after, .ps-guide summary::after { content: '▸'; font-size: 10.5px; color: #7C95B4; flex: 0 0 auto; transition: transform .15s ease; }
    .ps-scope[open] summary::after, .ps-guide[open] summary::after { transform: rotate(90deg); }
    .ps-scope-head-l { display: inline-flex; align-items: center; gap: 6px; min-width: 0; }
    .ps-scope-head-r { font-size: 10.5px; font-weight: 600; color: #7488A1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ps-scope-body { padding: 8px 11px 9px; border-top: 1px dashed rgba(203, 218, 236, 0.78); display: flex; flex-direction: column; gap: 5px; font-size: 11px; }
    .ps-scope-row { display: flex; align-items: baseline; gap: 6px; line-height: 1.48; }
    .ps-scope-tag { flex: 0 0 60px; font-size: 10.5px; font-weight: 800; color: #3B5B84; background: rgba(226, 237, 250, 0.75); border-radius: 7px; padding: 1px 6px; text-align: center; }
    .ps-scope-val { color: #52647A; min-width: 0; overflow-wrap: anywhere; }
    .ps-scope-note { margin-top: 2px; font-size: 10px; color: #7C8CA0; line-height: 1.45; }
    .ps-drawer {
      display: flex; flex-direction: column; gap: 6px; padding: 9px 10px; border-radius: 13px;
      background: rgba(255, 255, 255, 0.85); border: 1px solid rgba(203, 218, 236, 0.85);
      max-height: 170px; overflow-y: auto; font-size: 11px;
      scrollbar-width: thin; scrollbar-color: rgba(132, 169, 214, 0.48) transparent;
    }
    .ps-mig-body { display: flex; flex-direction: column; gap: 7px; padding: 8px 11px 10px; border-top: 1px dashed rgba(196, 214, 236, 0.72); }
    .ps-mig-note { font-size: 10.5px; color: #677B91; line-height: 1.48; }
    .ps-guide-body { padding: 8px 11px 10px; font-size: 11px; line-height: 1.62; color: #546170; border-top: 1px dashed rgba(203, 218, 236, 0.78); }
    .ps-guide-body ol { margin: 0; padding-left: 17px; display: flex; flex-direction: column; gap: 4px; }
  `;function ensurePsClosedShadow(){if(psShadowHost&&psShadowHost.isConnected&&psShadowRoot)return psShadowRoot;document.getElementById('lmh-ps-closed-host')?.remove();const host=document.createElement('div');host.id='lmh-ps-closed-host';host.style.cssText='position:fixed;inset:0;z-index:2147483647;pointer-events:none;';(document.documentElement||document.body).appendChild(host);const sh=host.attachShadow({mode:'closed'});psShadowHost=host;psShadowRoot=sh;return sh;}
function renderPrivateCloudModalBody(){if(!psRuntime.modalOpen||!psShadowRoot)return;const conf=psRuntime.conf;const isConnected=Boolean(conf?.repo&&conf?.pat&&conf?.key);const showForm=!isConnected||psModalEditForm;const tone=getPsEffectiveTone();const locC=computeLocalBackupCounts();const triC=computeTriSharedLiveCounts();const snapList=(state.wbSnapshots||[]).slice(0,12);const memOnText=memZoneCfg?.enabled?'已开启':'未开启';const memModeText=memZoneCfg?.defaultMode==='memory'?'默认记忆区':'默认归档工具';const memN=Math.max(3,Number(memZoneCfg?.shortThreshold)||10);const memM=Math.max(3,Number(memZoneCfg?.longThreshold)||10);const memCustomCnt=Array.isArray(memZoneCfg?.customPresets)?memZoneCfg.customPresets.length:0;const memDesc=`${memOnText} · ${memModeText} · 短期 ${memN} 轮 / 长期 ${memM} 轮${memZoneCfg?.enablePermanent?'（四级）':''}${memCustomCnt?` · 自定义模板 ${memCustomCnt}`:''}`;const scopeOpenAttr=psShadowRoot.querySelector('#ps-scope-box')?.hasAttribute('open')?'open':'';const migOpenAttr=psShadowRoot.querySelector('#ps-mig-box')?.hasAttribute('open')?'open':'';const guideOpenAttr=psShadowRoot.querySelector('#ps-guide')?.hasAttribute('open')?'open':'';const privCloudSvg='<svg viewBox="0 0 24 24"><path d="M6.8 17.5H6a4.5 4.5 0 0 1-.42-8.98A6 6 0 0 1 17.2 7.1 4 4 0 0 1 20 11a3.9 3.9 0 0 1-1.3 2.9"/><rect x="10" y="14" width="8" height="6" rx="1.5"/><path d="M12 14v-1.8a2 2 0 0 1 4 0V14"/></svg>';const closeSvg='<svg viewBox="0 0 24 24"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>';const refreshSvg='<svg viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>';const exportSvg='<svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>';const clockSvg='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>';const archiveSvg='<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19V9"/><line x1="10" y1="13" x2="14" y2="13"/></svg>';const eyeSvg=psShowPassPlain?'<svg viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>':'<svg viewBox="0 0 24 24"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>';psShadowRoot.innerHTML=`
      <style>${PS_SHADOW_CSS}</style>
      <div class="ps-mask" id="ps-mask">
        <div class="ps-card" role="dialog" aria-modal="true" aria-label="私人云同步">
          <div class="ps-head">
            <div class="ps-title">${privCloudSvg}<span>私人云同步</span></div>
            <button type="button" class="ps-close" id="ps-dismiss" title="关闭">${closeSvg}</button>
          </div>

          <div class="ps-scroll-body">
          <div class="ps-stat" id="ps-stat-card" data-tone="${escHtml(tone)}">
            <span class="ps-stat-dot" aria-hidden="true"></span>
            <span class="ps-stat-text" id="ps-stat-text">${escHtml(psRuntime.lastMessage||'未连接 GitHub 私人云')}</span>
          </div>

          ${isConnected?`
            <div class="ps-repo-bar" id="ps-repo-bar">
              <span class="ps-repo-name" id="ps-repo-label">已连接 · ${escHtml(conf.repo)}</span>
              <button type="button" class="ps-btn sm" id="ps-toggle-cfg">${showForm?'收起配置':'修改配置'}</button>
            </div>
          `:''}

          <details class="ps-scope" id="ps-scope-box" ${scopeOpenAttr}>
            <summary>
              <span class="ps-scope-head-l"><span>同步内容明细</span></span>
              <span class="ps-scope-head-r" id="ps-scope-brief">人设 ${locC.maskCnt} · 世界书 ${locC.wbBookCnt+locC.wbEntryCnt} · 番外指令 ${locC.shortCnt+locC.storyCnt} · 记忆区</span>
            </summary>
            <div class="ps-scope-body" id="ps-scope-body">
              <div class="ps-scope-row"><span class="ps-scope-tag">人设面具</span><span class="ps-scope-val">本地人设 ${state.maskLibrary?.length||0} 个 · 共享母本 ${state.maskSharedLibrary?.length||0} 个</span></div>
              <div class="ps-scope-row"><span class="ps-scope-tag">世界书</span><span class="ps-scope-val">母本 ${locC.wbBookCnt} 本 · 条目母本 ${locC.wbEntryCnt} 条</span></div>
              <div class="ps-scope-row"><span class="ps-scope-tag">番外指令</span><span class="ps-scope-val">指令库 ${locC.shortCnt} 条 · 番外库 ${locC.storyCnt} 条（含 ${getExtrasAllGroups('cmd').length+getExtrasAllGroups('story').length} 个自定义分组）</span></div>
              <div class="ps-scope-row"><span class="ps-scope-tag">记忆区</span><span class="ps-scope-val">${escHtml(memDesc)}</span></div>
              <div class="ps-scope-row"><span class="ps-scope-tag">账号快照</span><span class="ps-scope-val">账号列表 ${state.accountsVault?.length||0} 个（不含密码与令牌）</span></div>
              <div class="ps-scope-note">注：账号密码、登录令牌与聊天正文不会上传。</div>
            </div>
          </details>

          <div class="ps-form" id="ps-form-box" ${showForm?'':'hidden'}>
            <div class="ps-field">
              <label class="ps-label"><span>GitHub 私有仓库</span><small>用户名/仓库名</small></label>
              <div class="ps-inp-wrap">
                <input type="text" class="ps-inp" id="ps-in-repo" readonly autocomplete="off" value="${escHtml(conf?.repo||'')}" placeholder="例如：username/lumao-vault">
              </div>
            </div>
            <div class="ps-field">
              <label class="ps-label"><span>GitHub 令牌 (PAT)</span><small>github_pat_ / ghp_</small></label>
              <div class="ps-inp-wrap">
                <input type="password" class="ps-inp" id="ps-in-pat" readonly autocomplete="new-password" value="${escHtml(conf?.pat||'')}" placeholder="输入私有仓库读写令牌...">
              </div>
            </div>
            <div class="ps-field">
              <label class="ps-label"><span>端到端加密口令</span><small>建议 12 位以上</small></label>
              <div class="ps-inp-wrap">
                <input type="${psShowPassPlain?'text':'password'}" class="ps-inp has-eye" id="ps-in-pass" readonly autocomplete="new-password" placeholder="输入同步口令...">
                <button type="button" class="ps-eye" id="ps-pass-eye" title="显示/隐藏口令">${eyeSvg}</button>
              </div>
            </div>
            <div class="ps-sec-note">仅支持私有仓库（Private），本地 PBKDF2 + AES-GCM 加密后上传，绝不上传密码与登录凭证。</div>
            <div class="ps-btn-row" style="justify-content:flex-end;">
              ${(isConnected&&psModalEditForm)?'<button type="button" class="ps-btn sm" id="ps-cancel-cfg">取消</button>':''}
              <button type="button" class="ps-btn primary sm" id="ps-save-cfg">校验私有库并连接</button>
            </div>
          </div>

          <div class="ps-switch-row">
            <div class="ps-switch-meta">
              <b>自动同步</b>
              <span>改动后增量静默合并，切回页面自动检查</span>
            </div>
            <button type="button" class="ps-switch ${conf?.auto?'is-on':''}" id="ps-auto-sw" role="switch" aria-checked="${conf?.auto?'true':'false'}">
              <span class="ps-switch-knob"></span>
            </button>
          </div>

          <div class="ps-tri-box" id="ps-tri-box">
            <div class="ps-tri-top">
              <div class="ps-switch-meta">
                <b>三端共享（Mufy · Rubii · Lumao）</b>
                <span id="ps-tri-sub">人设 ${triC.maskCnt} · 指令 ${triC.promptCnt} · 快捷 ${triC.shortCnt} · 番外 ${triC.storyCnt}</span>
              </div>
              <button type="button" class="ps-switch ${psRuntime.triEnabled?'is-on':''}" id="ps-tri-sw" role="switch" aria-checked="${psRuntime.triEnabled?'true':'false'}">
                <span class="ps-switch-knob"></span>
              </button>
            </div>
            <div class="ps-tri-stat" id="ps-tri-stat" data-tone="${escHtml(tone)}" ${psRuntime.triEnabled?'':'hidden'}>
              ${psRuntime.triEnabled?'已启用 choyi-shared/v2.json 互通 · 人设剥离记忆区 · 指令/番外原样同步':'关闭后仅同步本平台备份，不读写三端共享库'}
            </div>
          </div>

          <div class="ps-btn-row" id="ps-act-row">
            <button type="button" class="ps-btn primary" id="ps-now" ${(!isConnected||psRuntime.psBusy)?'disabled':''}>${refreshSvg}<span>${psRuntime.psBusy?'同步中...':'立即同步'}</span></button>
            <button type="button" class="ps-btn" id="ps-push" style="flex:0 0 auto;padding:8px 10px;" ${(!isConnected||psRuntime.psBusy)?'disabled':''}>${exportSvg}<span>手动上传</span></button>
            <button type="button" class="ps-btn danger" id="ps-off" style="padding:8px 10px;" ${(!isConnected||psRuntime.psBusy)?'disabled':''}>断开本机</button>
          </div>

          <div class="ps-btn-row" id="ps-tools-row">
            <button type="button" class="ps-btn" id="ps-history">${clockSvg}<span>历史备份 (${snapList.length})</span></button>
            <button type="button" class="ps-btn" id="ps-copies">${archiveSvg}<span>冲突副本 (${psRuntime.conflicts.length})</span></button>
          </div>

          <div class="ps-drawer" id="ps-drawer" ${psModalSubDrawer?'':'hidden'}>
            ${psModalSubDrawer==='history'?(snapList.length?snapList.map((s)=>`
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:4px 6px;border-radius:8px;background:rgba(244,248,253,0.9);">
                  <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><b>${escHtml(s.name||'世界书')}</b> · ${escHtml(s.reason||'备份')}</span>
                  <button type="button" class="ps-btn sm" style="padding:2px 8px;font-size:10px;" data-ps-re="${escHtml(s.id)}">还原</button>
                </div>
              `).join(''):'<div style="text-align:center;color:#8A96A6;padding:6px;">暂无历史备份快照</div>'):''}
            ${psModalSubDrawer==='conflicts'?(psRuntime.conflicts.length?psRuntime.conflicts.map((cf)=>`
                <div style="padding:5px 7px;border-radius:8px;background:rgba(255,248,232,0.95);color:#6B4D1E;">
                  <b>[${escHtml(cf.source)}] ${escHtml(cf.title)}</b> · ${escHtml(new Date(cf.savedAt).toLocaleTimeString('zh-CN',{hour12:false}))}
                  <div style="opacity:.85;margin-top:2px;">${escHtml(cf.summary)}</div>
                </div>
              `).join(''):'<div style="text-align:center;color:#8A96A6;padding:6px;">暂无合并冲突副本</div>'):''}
          </div>

          <details class="ps-scope" id="ps-mig-box" ${migOpenAttr}>
            <summary>
              <span class="ps-scope-head-l"><span>迁移连接配置（加密导出 / 导入）</span></span>
              <span class="ps-scope-head-r">跨端 / 换设备一键连</span>
            </summary>
            <div class="ps-mig-body">
              <div class="ps-mig-note">兼容 Mufy v3.0.2 与亲友 2.2 的 choyi-connect.json 加密连接包（输入原口令即可连通，兼容 10 位及 12 位以上口令）。</div>
              <div class="ps-btn-row">
                <button type="button" class="ps-btn sm" id="ps-exp-conn" ${!isConnected?'disabled':''}>导出 choyi-connect.json</button>
                <button type="button" class="ps-btn primary sm" id="ps-imp-conn">导入 choyi-connect.json</button>
                <input type="file" id="ps-conn-file" accept=".json" hidden>
              </div>
            </div>
          </details>

          <details class="ps-guide" id="ps-guide" ${guideOpenAttr}>
            <summary>新手配置指引（3 步开通免费私有云同步）</summary>
            <div class="ps-guide-body">
              <ol>
                <li>前往 GitHub 新建一个仓库，务必勾选 <b>Private（私有）</b>（切勿使用公开库或 Fork 库）。</li>
                <li>前往 GitHub Settings → Developer settings → Personal access tokens 创建带 Contents 读写权限的令牌。</li>
                <li>填入「用户名/仓库名」、令牌与加密口令后点击「校验私有库并连接」，即可实现加密备份与三端互通。</li>
              </ol>
            </div>
          </details>
          </div>
        </div>
      </div>
    `;const closeAll=()=>{psRuntime.modalOpen=false;psModalEditForm=false;psModalSubDrawer='';if(psShadowHost)psShadowHost.style.pointerEvents='none';if(psShadowRoot)psShadowRoot.innerHTML='';};psShadowRoot.querySelector('#ps-dismiss')?.addEventListener('click',closeAll);psShadowRoot.querySelector('#ps-mask')?.addEventListener('click',(e)=>{if(e.target===psShadowRoot.querySelector('#ps-mask'))closeAll();});psShadowRoot.querySelectorAll('#ps-in-repo, #ps-in-pat, #ps-in-pass').forEach((inp)=>{const unlock=()=>inp.removeAttribute('readonly');inp.addEventListener('pointerdown',unlock);inp.addEventListener('focus',unlock);});psShadowRoot.querySelector('#ps-pass-eye')?.addEventListener('click',()=>{psShowPassPlain=!psShowPassPlain;renderPrivateCloudModalBody();});psShadowRoot.querySelector('#ps-toggle-cfg')?.addEventListener('click',()=>{psModalEditForm=!psModalEditForm;renderPrivateCloudModalBody();});psShadowRoot.querySelector('#ps-cancel-cfg')?.addEventListener('click',()=>{psModalEditForm=false;renderPrivateCloudModalBody();});psShadowRoot.querySelector('#ps-save-cfg')?.addEventListener('click',async(ev)=>{const btn=ev.currentTarget;const repoVal=String(psShadowRoot.querySelector('#ps-in-repo')?.value||'').trim().toLowerCase();const patVal=String(psShadowRoot.querySelector('#ps-in-pat')?.value||'').trim();const passVal=String(psShadowRoot.querySelector('#ps-in-pass')?.value||'');if(!repoVal||!patVal){showPortalToast('请填写私有仓库与令牌','warn');return;}
if(!passVal&&!conf?.key){showPortalToast('请填写同步加密口令','warn');return;}
btn.disabled=true;btn.textContent='校验中...';try{await verifyPrivateRepoMeta(repoVal,patVal);const resolved=await resolveCloudKeysOnConnect(repoVal,patVal,passVal,conf);const repoChanged=!conf||conf.repo!==repoVal||conf.salt!==resolved.localSalt;psRuntime.conf={repo:repoVal,pat:patVal,salt:resolved.localSalt,key:resolved.localKey,auto:conf?.auto??true,initial:repoChanged?false:Boolean(conf?.initial),};psRuntime.triSalt=resolved.triSalt;psRuntime.triKey=resolved.triKey;if(repoChanged)psRuntime.baselineSections=null;psRuntime.lastStatus='ok';psRuntime.lastMessage=`已连接 · ${repoVal}`;await savePsLocalMeta();psModalEditForm=false;renderPrivateCloudModalBody();if(uiReady&&state.view==='home')renderHomeView();showPortalToast(`已校验并连接私有仓库「${repoVal}」`,'ok');void executeFullPrivateCloudSync({forceUploadLocal:false,passOverride:passVal,silent:false});}catch(err){btn.disabled=false;btn.textContent='校验私有库并连接';showPortalToast(err?.message||'连接失败','err',4200);}});psShadowRoot.querySelector('#ps-auto-sw')?.addEventListener('click',async()=>{if(!psRuntime.conf)return;psRuntime.conf.auto=!psRuntime.conf.auto;await savePsLocalMeta();renderPrivateCloudModalBody();});psShadowRoot.querySelector('#ps-tri-sw')?.addEventListener('click',async()=>{psRuntime.triEnabled=!psRuntime.triEnabled;await savePsLocalMeta();renderPrivateCloudModalBody();if(psRuntime.triEnabled&&isConnected){void executeFullPrivateCloudSync({forceUploadLocal:false,silent:false});}});psShadowRoot.querySelector('#ps-now')?.addEventListener('click',()=>{void executeFullPrivateCloudSync({forceUploadLocal:false,silent:false});});psShadowRoot.querySelector('#ps-push')?.addEventListener('click',()=>{void executeFullPrivateCloudSync({forceUploadLocal:true,silent:false});});psShadowRoot.querySelector('#ps-off')?.addEventListener('click',async()=>{if(!W.confirm('确认断开本机私人云连接吗？（不会删除云端仓库数据）'))return;psRuntime.conf=null;psRuntime.triSalt='';psRuntime.triKey='';psRuntime.baselineSections=null;psRuntime.triEnabled=false;psRuntime.lastStatus='idle';psRuntime.lastMessage='未连接 GitHub 私人云';psModalEditForm=false;psModalSubDrawer='';await savePsLocalMeta();renderPrivateCloudModalBody();if(uiReady&&state.view==='home')renderHomeView();showPortalToast('已断开本机私人云连接','ok');});psShadowRoot.querySelector('#ps-history')?.addEventListener('click',()=>{psModalSubDrawer=psModalSubDrawer==='history'?'':'history';renderPrivateCloudModalBody();});psShadowRoot.querySelector('#ps-copies')?.addEventListener('click',()=>{psModalSubDrawer=psModalSubDrawer==='conflicts'?'':'conflicts';renderPrivateCloudModalBody();});psShadowRoot.querySelectorAll('[data-ps-re]').forEach((b)=>{b.onclick=async()=>{const hit=(state.wbSnapshots||[]).find((x)=>x.id===b.dataset.psRe);if(!hit||!W.confirm(`确认还原快照「${hit.name}」吗？`))return;await saveWorldbookDirect(JSON.parse(JSON.stringify(hit.book)),false);renderPrivateCloudModalBody();};});psShadowRoot.querySelector('#ps-exp-conn')?.addEventListener('click',async()=>{const pass=W.prompt('请输入当前同步口令以加密导出 choyi-connect.json：');if(!pass)return;try{const jsonStr=await triWrapConnect(psRuntime.conf,pass);downloadBlobFile('choyi-connect.json',new Blob([jsonStr],{type:'application/json;charset=utf-8'}));showPortalToast('已导出加密连接包 choyi-connect.json','ok');}catch(err){showPortalToast(err?.message||'导出失败','err');}});const connFileInp=psShadowRoot.querySelector('#ps-conn-file');psShadowRoot.querySelector('#ps-imp-conn')?.addEventListener('click',()=>connFileInp?.click());connFileInp?.addEventListener('change',async(e)=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;const pass=W.prompt('请输入该 choyi-connect.json 对应的原同步口令（兼容 10 位及 12 位以上）：');if(!pass)return;try{const unpacked=await triUnpackConnect(await f.text(),pass);await verifyPrivateRepoMeta(unpacked.repo,unpacked.pat);const resolved=await resolveCloudKeysOnConnect(unpacked.repo,unpacked.pat,unpacked.pass,null);psRuntime.conf={repo:unpacked.repo,pat:unpacked.pat,salt:resolved.localSalt,key:resolved.localKey,auto:true,initial:false,};psRuntime.triSalt=resolved.triSalt;psRuntime.triKey=resolved.triKey;psRuntime.baselineSections=null;psRuntime.triEnabled=true;psRuntime.lastStatus='ok';psRuntime.lastMessage=`已连接 · ${unpacked.repo}`;psModalEditForm=false;await savePsLocalMeta();renderPrivateCloudModalBody();if(uiReady&&state.view==='home')renderHomeView();showPortalToast('已导入连接配置并开启三端共享，正在同步...','ok');void executeFullPrivateCloudSync({forceUploadLocal:false,passOverride:unpacked.pass,silent:false});}catch(err){showPortalToast(err?.message||'导入连接包失败','err',4200);}});}
function openPrivateCloudModal(){const sh=ensurePsClosedShadow();if(psShadowHost)psShadowHost.style.pointerEvents='auto';psRuntime.modalOpen=true;psModalEditForm=false;psModalSubDrawer='';renderPrivateCloudModalBody();}
const AT_STYLE_ID='lmh-ancient-time-style';const AT_BRANCH_HOUR={'子':23,'丑':1,'寅':3,'卯':5,'辰':7,'巳':9,'午':11,'未':13,'申':15,'酉':17,'戌':19,'亥':21,};const AT_CN_NUM={'一':1,'二':2,'两':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'十':10,'十一':11,'十二':12,'1':1,'2':2,'3':3,'4':4,'5':5,'6':6,'7':7,'8':8,};const AT_WATCH_HOUR={'初':19,'头':19,'一':19,'二':21,'三':23,'四':1,'五':3};const AT_PERIOD_MAP={'夜半':'23:00–01:00','子夜':'23:00–01:00','鸡鸣':'01:00–03:00','荒鸡':'01:00–03:00','平旦':'03:00–05:00','平明':'03:00–05:00','昧爽':'03:00–05:00','寅夜':'03:00–05:00','更残漏尽':'03:00–05:00','漏尽':'03:00–05:00','残更':'03:00–05:00','食时':'07:00–09:00','朝食':'07:00–09:00','日上三竿':'08:00–09:30','隅中':'09:00–11:00','日昳':'13:00–15:00','日昃':'13:00–15:00','晡时':'15:00–17:00','夕食':'15:00–17:00','日入':'17:00–19:00','向晚':'17:00–19:00','日暮':'17:00–19:00','薄暮':'17:30–19:00','掌灯时分':'18:30–19:30','掌灯':'18:30–19:30','定昏':'19:00–21:00','人定':'21:00–23:00','月上中天':'23:00–01:00','三更半夜':'23:00–01:00','半夜三更':'23:00–01:00',};const AT_SHORT_DUR_MAP={'须臾':'约数分钟','俄顷':'约数分钟','少顷':'约几分钟','一弹指':'极短（约数秒）','弹指间':'极短（约数秒）',};const AT_MASTER_RE=new RegExp(['[子丑寅卯辰巳午未申酉戌亥][初正][一二两三四1-4]刻','[子丑寅卯辰巳午未申酉戌亥]时(?:初|正|末|[一二两三四五六七八1-8])刻','[子丑寅卯辰巳午未申酉戌亥][初正末]刻','[子丑寅卯辰巳午未申酉戌亥]时(?:过半|将尽|初|正|末|半|尾)','[子丑寅卯辰巳午未申酉戌亥]时','[子丑寅卯辰巳午未申酉戌亥][初正末]','[初头一二三四五]更[一二三四五]点','三更半夜|半夜三更','[初一二三四五]更(?:天|时分|鼓|漏)?','(?:十一|十二|[一二两三四五六七八九十])个半时辰','(?:半|十一|十二|[一二两三四五六七八九十])个?时辰','(?:半|[一二两三四五六七八])刻钟|半刻','(?:半|[一二两三四五六七八九十])[炷柱]香(?:的?(?:工夫|功夫|时间|光景))?','(?:半|[一二两三四五])[盏盅]茶(?:的?(?:工夫|功夫|时间|光景))?','一顿饭的?(?:工夫|功夫|时间|光景)','一[袋锅]烟的?(?:工夫|功夫|时间|光景)','更残漏尽|掌灯时分|日上三竿|月上中天|夜半|子夜|鸡鸣|荒鸡|平旦|平明|昧爽|寅夜|漏尽|残更|食时|朝食|隅中|日昳|日昃|晡时|夕食|日入|向晚|日暮|薄暮|掌灯|定昏|人定|须臾|俄顷|少顷|一弹指|弹指间',].join('|'),'g');const AT_GUARD={zishiPrev:'男女孩父母夫妻兄弟姐妹君太皇公王世老小日身脑桌椅房院袖裙靴鞋扇瓶杯碗盒箱袋册折奏婢奴丫婆汉疯傻呆胖瘦个一这那两几些儿孙弟侄影样性面胆步法点牌单本稿卷首曲架榻帘帕带扣珠玉石沙叶花果瓜豆米种虫蚊鸽鸭兔猴狮狗猫',zishiNext:'常不而代期尚候刻',chouPrev:'出献遮家嫌怪小丢露扬藏怕羞太好真很最极',weiPrev:'尚还并从久仍竟绝暂迄岂莫决永',weiNext:'常必曾能敢免知见闻尝',shenPrev:'重再自引辩诉递报请',wuPrev:'上下中端正晌傍近过',chenPrev:'良生诞忌星北吉佳',riskyBarePrevPunctRe:/^[\s·•・|\/\\,，。、；;：:！!？?（(【\[「『《〈—–\-~～"“'‘]$/,riskyBarePrevAllowZi:'已至到近临过约刚入交值逢时夜',riskyBarePrevAllowChouWei:'已至到近临过约刚入交值逢时日夜',bareNext:'在式视巧常经确直当好要欲步次期始来见心面色眼身手气义统派规宗室房妻妃位宫殿门中间尾端梢路途值睡休膳饭餐茶前后如似是因被把将给向朝对与和跟同离去走回站坐躺靠看望听说笑哭喊叫问答想思念等待忙赶往飞跑落起开关写读画弹唱舞吃喝醒梦病痛伤死活衣冠襟装厅堂文本版品牌负反数极电名言声理法德容颜貌态立卧露生成恋吻审选诊产婚班车事儿题轨点午月春夏秋冬雪稿衷级夜赛试犯学段日世年代流节页句章了',gengPrev:'第每日周月断催加爆连双万停复欠补追',gengNext:'正换改新变替多好加大小快慢高低深浅远近强弱重轻易难甚为具胜显步层般些衣名姓迭始生',shishiPrev:'饮进用禁断绝节偏挑喂觅捕零美主副熟生素荤肉寒热冷甜咸苦酸辣',riruNext:'不之账库门宫府斗万千百十几数过破逾',zhangdengPrev:'去来命令叫唤让快先再重另提举执持捧',zhangdengNext:'人太宫侍丫小奴婢童妇',rendingNext:'胜了下拉居情心睛神住定',};const AT_BLOCK_TAGS=new Set(['DIV','P','BR','HR','LI','UL','OL','TR','TD','TH','TABLE','SECTION','ARTICLE','HEADER','FOOTER','ASIDE','MAIN','DETAILS','SUMMARY','H1','H2','H3','H4','H5','H6','BLOCKQUOTE','PRE',]);function atPad2(n){return String(Math.floor(n)).padStart(2,'0');}
function atFmtHM(totalMin){const m=((totalMin%1440)+1440)%1440;return`${atPad2(m/60)}:${atPad2(m%60)}`;}
function atFmtRange(startHour){return`${atPad2(startHour%24)}:00–${atPad2((startHour+2)%24)}:00`;}
function atPeekPrecedingChar(textNode){let cur=textNode;let steps=0;while(cur&&steps<12){steps++;let sib=cur.previousSibling;while(!sib){const p=cur.parentElement;if(!p||AT_BLOCK_TAGS.has(p.tagName)||p.tagName==='BODY')return'';cur=p;sib=cur.previousSibling;}
if(sib.nodeType===1&&AT_BLOCK_TAGS.has(sib.tagName))return'';const chunk=String(sib.textContent||'');if(chunk){if(/[\r\n]/.test(chunk)){const tail=chunk.split(/[\r\n]/).pop()||'';return tail?tail[tail.length-1]:'';}
return chunk[chunk.length-1];}
cur=sib;}
return'';}
function atPeekFollowingText(textNode,afterInNode,maxChars=44){let out=String(afterInNode||'');if(out.length>=maxChars)return out.slice(0,maxChars);if(out&&!/^[\s\]】」』》〉）)]*$/.test(out))return out;let cur=textNode;let steps=0;while(cur&&out.length<maxChars&&steps<12){steps++;let sib=cur.nextSibling;while(!sib){const p=cur.parentElement;if(!p||AT_BLOCK_TAGS.has(p.tagName)||p.tagName==='BODY')return out;cur=p;sib=cur.nextSibling;}
if(sib.nodeType===1&&AT_BLOCK_TAGS.has(sib.tagName))break;const chunk=String(sib.textContent||'');if(chunk){if(/[\r\n]/.test(chunk)){out+=chunk.split(/[\r\n]/)[0];break;}
out+=chunk;}
cur=sib;}
return out.slice(0,maxChars);}
function atHasInlineModernGloss(afterText,isDuration=false){if(!afterText)return false;const s=String(afterText).replace(/^[\s\]】」』》〉）)]*/,'');if(!s)return false;if(isDuration){if(/^[\s·•/|—–\-=≈:：]*[(（\[【]\s*(?:约|大约|约莫|大概|即|合)?\s*(?:\d+(?:\.\d+)?|[一二两三四五六七八九十半]+)\s*(?:[-–~～至到]\s*(?:\d+(?:\.\d+)?|[一二两三四五六七八九十半]+)\s*)?(?:分钟|分|小时|个?钟头|秒|min|hr?s?)/i.test(s)){return true;}
return/^[\s]*[=≈/·|]\s*(?:约|大约|约莫)?\s*(?:\d+(?:\.\d+)?|[一二两三四五六七八九十半]+)\s*(?:分钟|小时|个?钟头|秒)/i.test(s);}
if(/^[\s·•/|—–\-=≈:：,，]*[(（\[【]?\s*(?:约|大约|现代|即|凌晨|清晨|早晨|早上|上午|中午|正午|午后|下午|傍晚|黄昏|晚间|晚上|夜间|深夜)?\s*(?:[01]?\d|2[0-4])\s*[:：]\s*[0-5]\d/.test(s)){return true;}
if(/^[\s·•/|—–\-=≈:：,，]*[(（\[【]\s*(?:约|大约|现代|即)?\s*(?:凌晨|清晨|早晨|早上|上午|中午|正午|午后|下午|傍晚|黄昏|晚间|晚上|夜间|深夜)?\s*(?:[01]?\d|2[0-4]|[零一二两三四五六七八九十]{1,3})\s*(?:[-–~～至到]\s*(?:[01]?\d|2[0-4]|[零一二两三四五六七八九十]{1,3})\s*)?(?:点(?:半|钟|\d{1,2}分?)?|时(?:\d{1,2}分)?)\s*[)）\]】]/.test(s)){return true;}
if(/^[\s]*[·•/|—–\-=≈]\s*(?:约|凌晨|清晨|早晨|早上|上午|中午|正午|午后|下午|傍晚|黄昏|晚间|晚上|夜间|深夜)?\s*(?:[01]?\d|2[0-4])\s*点/.test(s)){return true;}
return false;}
function resolveAncientTimeTerm(term,prevCh='',nextCh=''){if(!term)return null;if(term==='子时'){if((prevCh&&AT_GUARD.zishiPrev.includes(prevCh))||(nextCh&&AT_GUARD.zishiNext.includes(nextCh)))return null;}else if(term==='丑时'){if(prevCh&&AT_GUARD.chouPrev.includes(prevCh))return null;}else if(term==='未时'){if((prevCh&&AT_GUARD.weiPrev.includes(prevCh))||(nextCh&&AT_GUARD.weiNext.includes(nextCh)))return null;}else if(term==='申时'){if(prevCh&&AT_GUARD.shenPrev.includes(prevCh))return null;}else if(term==='午时'){if(prevCh&&AT_GUARD.wuPrev.includes(prevCh))return null;}else if(term==='辰时'){if(prevCh&&AT_GUARD.chenPrev.includes(prevCh))return null;}else if(term.length===2&&'子丑寅卯辰巳午未申酉戌亥'.includes(term[0])&&'初正末'.includes(term[1])){if(nextCh&&AT_GUARD.bareNext.includes(nextCh))return null;if('子丑未'.includes(term[0])){if(prevCh){const allowStr=term[0]==='子'?AT_GUARD.riskyBarePrevAllowZi:AT_GUARD.riskyBarePrevAllowChouWei;if(!AT_GUARD.riskyBarePrevPunctRe.test(prevCh)&&!allowStr.includes(prevCh))return null;}}
if(term[0]==='午'&&prevCh&&AT_GUARD.wuPrev.includes(prevCh))return null;if(term[0]==='辰'&&prevCh&&AT_GUARD.chenPrev.includes(prevCh))return null;if(term[0]==='申'&&prevCh&&AT_GUARD.shenPrev.includes(prevCh))return null;}else if(/^[初一二三四五]更$/.test(term)){if((prevCh&&AT_GUARD.gengPrev.includes(prevCh))||(nextCh&&AT_GUARD.gengNext.includes(nextCh)))return null;}else if(term==='食时'){if(prevCh&&AT_GUARD.shishiPrev.includes(prevCh))return null;}else if(term==='日入'){if(nextCh&&AT_GUARD.riruNext.includes(nextCh))return null;}else if(term==='掌灯'){if((prevCh&&AT_GUARD.zhangdengPrev.includes(prevCh))||(nextCh&&AT_GUARD.zhangdengNext.includes(nextCh)))return null;}else if(term==='人定'){if(nextCh&&AT_GUARD.rendingNext.includes(nextCh))return null;}
if(Object.prototype.hasOwnProperty.call(AT_PERIOD_MAP,term)){return{text:AT_PERIOD_MAP[term],isDuration:false};}
if(Object.prototype.hasOwnProperty.call(AT_SHORT_DUR_MAP,term)){return{text:AT_SHORT_DUR_MAP[term],isDuration:true};}
let m=/^([子丑寅卯辰巳午未申酉戌亥])([初正])([一二两三四1-4])刻$/.exec(term);if(m){const h=AT_BRANCH_HOUR[m[1]]+(m[2]==='正'?1:0);return{text:atFmtHM(h*60+AT_CN_NUM[m[3]]*15),isDuration:false};}
m=/^([子丑寅卯辰巳午未申酉戌亥])时?(初|正|末)刻$/.exec(term);if(m){const h=AT_BRANCH_HOUR[m[1]];if(m[2]==='初')return{text:atFmtHM(h*60),isDuration:false};if(m[2]==='正')return{text:atFmtHM((h+1)*60),isDuration:false};return{text:`约 ${atFmtHM((h+1)*60+45)}`,isDuration:false};}
m=/^([子丑寅卯辰巳午未申酉戌亥])时([一二两三四五六七八1-8])刻$/.exec(term);if(m){return{text:atFmtHM(AT_BRANCH_HOUR[m[1]]*60+AT_CN_NUM[m[2]]*15),isDuration:false};}
m=/^([子丑寅卯辰巳午未申酉戌亥])时(过半|将尽|初|正|末|半|尾)$/.exec(term);if(m){const h=AT_BRANCH_HOUR[m[1]];if(m[2]==='初')return{text:atFmtHM(h*60),isDuration:false};if(m[2]==='正'||m[2]==='过半'||m[2]==='半')return{text:atFmtHM((h+1)*60),isDuration:false};return{text:`约 ${atFmtHM((h+1)*60+45)}`,isDuration:false};}
m=/^([子丑寅卯辰巳午未申酉戌亥])([初正末])$/.exec(term);if(m){const h=AT_BRANCH_HOUR[m[1]];if(m[2]==='初')return{text:atFmtHM(h*60),isDuration:false};if(m[2]==='正')return{text:atFmtHM((h+1)*60),isDuration:false};return{text:`约 ${atFmtHM((h+1)*60+45)}`,isDuration:false};}
m=/^([子丑寅卯辰巳午未申酉戌亥])时$/.exec(term);if(m){return{text:atFmtRange(AT_BRANCH_HOUR[m[1]]),isDuration:false};}
m=/^([初头一二三四五])更([一二三四五])点$/.exec(term);if(m){const startMin=AT_WATCH_HOUR[m[1]]*60+(AT_CN_NUM[m[2]]-1)*24;return{text:`${atFmtHM(startMin)}–${atFmtHM(startMin+24)}`,isDuration:false};}
m=/^([初一二三四五])更(?:天|时分|鼓|漏)?$/.exec(term);if(m){return{text:atFmtRange(AT_WATCH_HOUR[m[1]]),isDuration:false};}
m=/^(十一|十二|[一二两三四五六七八九十])个半时辰$/.exec(term);if(m){return{text:`约 ${AT_CN_NUM[m[1]]*2+1} 小时`,isDuration:true};}
m=/^(半|十一|十二|[一二两三四五六七八九十])个?时辰$/.exec(term);if(m){return{text:m[1]==='半'?'约 1 小时':`约 ${AT_CN_NUM[m[1]]*2} 小时`,isDuration:true};}
if(term==='半刻'||term==='半刻钟')return{text:'约 7–8 分钟',isDuration:true};m=/^([一二两三四五六七八])刻钟$/.exec(term);if(m){const mins=AT_CN_NUM[m[1]]*15;if(mins===60)return{text:'约 1 小时',isDuration:true};if(mins>60)return{text:`约 ${Number((mins/60).toFixed(2))} 小时`,isDuration:true};return{text:`约 ${mins} 分钟`,isDuration:true};}
m=/^(半|[一二两三四五六七八九十])[炷柱]香/.exec(term);if(m){if(m[1]==='半')return{text:'约 15 分钟',isDuration:true};const mins=AT_CN_NUM[m[1]]*30;if(mins<60)return{text:`约 ${mins} 分钟`,isDuration:true};const hrs=mins/60;return{text:`约 ${Number.isInteger(hrs)?hrs:hrs.toFixed(1)} 小时`,isDuration:true};}
m=/^(半|[一二两三四五])[盏盅]茶/.exec(term);if(m){if(m[1]==='半')return{text:'约 5–8 分钟',isDuration:true};const n=AT_CN_NUM[m[1]];return{text:`约 ${n*10}–${n*15} 分钟`,isDuration:true};}
if(term.startsWith('一顿饭'))return{text:'约 30 分钟',isDuration:true};if(term.startsWith('一袋烟')||term.startsWith('一锅烟'))return{text:'约 10–15 分钟',isDuration:true};return null;}
const atRuntime={active:false,streaming:false,streamSafetyTimer:0,observer:null,observedNode:null,scanTimer:0,mutating:false,listenersBound:false,bubbleEl:null,activeTermEl:null,hideTimer:0,iframeRecords:new Map(),};function atParseRgba(str){if(!str||str==='transparent'||str==='none')return null;const m=/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/i.exec(String(str).trim());if(!m)return null;const a=m[4]!==undefined?Number(m[4]):1;if(!Number.isFinite(a)||a<=0.01)return null;return{r:Math.round(Number(m[1])||0),g:Math.round(Number(m[2])||0),b:Math.round(Number(m[3])||0),a};}
function atRelLum(c){if(!c)return 0;const ch=(v)=>{const s=Math.max(0,Math.min(255,v))/255;return s<=0.03928?s/12.92:Math.pow((s+0.055)/1.055,2.4);};return 0.2126*ch(c.r)+0.7152*ch(c.g)+0.0722*ch(c.b);}
function atSat(c){if(!c)return 0;const mx=Math.max(c.r,c.g,c.b);const mn=Math.min(c.r,c.g,c.b);return mx<=0?0:(mx-mn)/mx;}
function atMix(c1,c2,t){const k=Math.max(0,Math.min(1,t));return{r:Math.round(c1.r+(c2.r-c1.r)*k),g:Math.round(c1.g+(c2.g-c1.g)*k),b:Math.round(c1.b+(c2.b-c1.b)*k),};}
function atRgbaStr(c,a){return`rgba(${c.r}, ${c.g}, ${c.b}, ${a})`;}
function atExtractGradientColor(bgImg){const s=String(bgImg||'');if(!s||!/gradient\(/i.test(s))return null;const re=/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)/gi;let m;const stops=[];while((m=re.exec(s))){const a=m[4]!==undefined?Number(m[4]):1;if(!Number.isFinite(a)||a<=0.05)continue;stops.push({r:Math.round(Number(m[1])||0),g:Math.round(Number(m[2])||0),b:Math.round(Number(m[3])||0),a,});}
if(!stops.length)return null;let best=stops[0];let bestScore=-1;for(const c of stops){const sat=atSat(c);const lum=atRelLum(c);const score=sat*2.2+(lum>=0.08&&lum<=0.86?0.35:0);if(score>bestScore){bestScore=score;best=c;}}
return best;}
function atSamplePalette(el,ownerWin=W,ownerDoc=document){let txtC=null;let gradTxtC=null;let isGradientText=false;let solidBgC=null;let cardTint=null;const win=ownerWin||W;const doc=ownerDoc||document;try{const target=(el&&el.nodeType===1)?el:el?.parentElement;if(target){const cs0=win.getComputedStyle(target);txtC=atParseRgba(cs0.color);const tfRaw=cs0.webkitTextFillColor||'';if(tfRaw&&atParseRgba(tfRaw)===null)txtC=null;let cur=target;for(let i=0;cur&&cur.nodeType===1&&i<10;i++,cur=cur.parentElement){const cs=i===0?cs0:win.getComputedStyle(cur);const bgClip=String(cs.webkitBackgroundClip||cs.backgroundClip||'').toLowerCase();if(bgClip.includes('text')){isGradientText=true;if(!gradTxtC)gradTxtC=atExtractGradientColor(cs.backgroundImage);if(cur===doc.body)break;continue;}
const bg=atParseRgba(cs.backgroundColor);if(bg){if(!solidBgC&&bg.a>=0.72)solidBgC=bg;if(!cardTint&&bg.a>=0.14&&atSat(bg)>=0.18)cardTint=bg;}
if(!cardTint){const bw=parseFloat(cs.borderTopWidth)||parseFloat(cs.borderLeftWidth)||parseFloat(cs.borderBottomWidth)||0;if(bw>0){const bd=atParseRgba(cs.borderTopColor||cs.borderLeftColor||cs.borderBottomColor);if(bd&&bd.a>=0.18&&atSat(bd)>=0.18)cardTint=bd;}}
if(cur===doc.body)break;}
if(isGradientText&&gradTxtC){txtC=gradTxtC;}else if(!txtC&&gradTxtC){txtC=gradTxtC;}}
if(!solidBgC&&doc.body){const bodyBg=atParseRgba(win.getComputedStyle(doc.body).backgroundColor);if(bodyBg&&bodyBg.a>=0.72)solidBgC=bodyBg;}}catch(_){}
const isLightCard=Boolean(solidBgC&&atRelLum(solidBgC)>=0.62);const isDark=!isLightCard;const txtHasTint=Boolean(txtC&&atSat(txtC)>=0.16);const cardHasTint=Boolean(cardTint&&atSat(cardTint)>=0.16);const hasTint=txtHasTint||cardHasTint;const seed=txtHasTint?txtC:(cardHasTint?cardTint:(isDark?{r:204,g:220,b:244}:{r:88,g:112,b:146}));let lineRgb={r:seed.r,g:seed.g,b:seed.b};if(isDark&&atRelLum(lineRgb)<0.24){lineRgb=atMix(lineRgb,{r:255,g:255,b:255},0.34);}else if(!isDark&&atRelLum(lineRgb)>0.60){lineRgb=atMix(lineRgb,{r:34,g:42,b:56},0.45);}
let bubbleBg,bubbleBd,bubbleFg,bubbleTsh,bubbleIn,bubbleDrop;if(isDark){const bgBase=hasTint?{r:Math.round(16+seed.r*0.15),g:Math.round(16+seed.g*0.13),b:Math.round(20+seed.b*0.15)}:{r:24,g:28,b:38};const bdRgb=atMix(lineRgb,{r:255,g:255,b:255},0.36);let fgRgb=hasTint?atMix(seed,{r:255,g:255,b:255},0.86):{r:244,g:247,b:253};if(atRelLum(fgRgb)<0.80)fgRgb=atMix(fgRgb,{r:255,g:255,b:255},0.60);bubbleBg=atRgbaStr(bgBase,0.76);bubbleBd=atRgbaStr(bdRgb,0.42);bubbleFg=`rgb(${fgRgb.r}, ${fgRgb.g}, ${fgRgb.b})`;bubbleTsh='0 1px 2px rgba(0, 0, 0, 0.44)';bubbleIn='rgba(255, 255, 255, 0.16)';bubbleDrop=`drop-shadow(0 6px 14px rgba(0, 0, 0, 0.40)) drop-shadow(0 0 8px ${atRgbaStr(lineRgb,0.16)})`;}else{const bgBase=hasTint?atMix(seed,{r:255,g:255,b:255},0.86):{r:250,g:251,b:254};const bdRgb=hasTint?atMix(seed,{r:30,g:36,b:48},0.28):{r:120,g:140,b:168};let fgRgb=hasTint?atMix(seed,{r:22,g:24,b:30},0.66):{r:32,g:44,b:62};if(atRelLum(fgRgb)>0.16)fgRgb=atMix(fgRgb,{r:18,g:20,b:26},0.55);bubbleBg=atRgbaStr(bgBase,0.80);bubbleBd=atRgbaStr(bdRgb,0.38);bubbleFg=`rgb(${fgRgb.r}, ${fgRgb.g}, ${fgRgb.b})`;bubbleTsh='0 1px 0 rgba(255, 255, 255, 0.56)';bubbleIn='rgba(255, 255, 255, 0.82)';bubbleDrop='drop-shadow(0 6px 14px rgba(32, 44, 64, 0.15))';}
return{isDark,isGradientText,line:atRgbaStr(lineRgb,isDark?0.64:0.60),lineHi:atRgbaStr(lineRgb,isDark?0.96:0.92),glow:atRgbaStr(lineRgb,isDark?0.36:0.24),glowHi:atRgbaStr(lineRgb,isDark?0.58:0.38),bubbleBg,bubbleBd,bubbleFg,bubbleTsh,bubbleIn,bubbleDrop,};}
function atApplyUnderlinePalette(span,pal){if(!span||!pal)return;span.style.setProperty('--lmh-at-line',pal.line);span.style.setProperty('--lmh-at-line-hi',pal.lineHi);span.style.setProperty('--lmh-at-glow',pal.glow);span.style.setProperty('--lmh-at-glow-hi',pal.glowHi);if(pal.isGradientText)span.setAttribute('data-lmh-at-grad','1');else span.removeAttribute('data-lmh-at-grad');}
function ensureAncientTimePageStyle(targetDoc=document){if(!targetDoc)return;const css=`
      span.lmh-at-term[data-lmh-at-term="1"] {
        display: inline !important;
        color: inherit !important;
        font: inherit !important;
        outline: none !important;
        border: 0 !important;
        border-bottom: 1px dashed var(--lmh-at-line, rgba(204, 220, 244, 0.64)) !important;
        box-shadow: 0 2px 4px -2px var(--lmh-at-glow, rgba(204, 220, 244, 0.34)) !important;
        padding-bottom: 0.5px !important;
        cursor: pointer !important;
        text-decoration: none !important;
        -webkit-tap-highlight-color: transparent !important;
        transition: border-bottom-color 0.16s ease, box-shadow 0.16s ease !important;
      }
      span.lmh-at-term[data-lmh-at-term="1"][data-lmh-at-grad="1"] {
        box-shadow: none !important;
      }
      span.lmh-at-term[data-lmh-at-term="1"]:hover,
      span.lmh-at-term[data-lmh-at-term="1"].is-at-active {
        border-bottom-color: var(--lmh-at-line-hi, rgba(220, 234, 255, 0.96)) !important;
        box-shadow: 0 2px 6px -1px var(--lmh-at-glow-hi, rgba(204, 220, 244, 0.54)) !important;
      }
      span.lmh-at-term[data-lmh-at-term="1"][data-lmh-at-grad="1"]:hover,
      span.lmh-at-term[data-lmh-at-term="1"][data-lmh-at-grad="1"].is-at-active {
        box-shadow: none !important;
      }
    `;let st=targetDoc.getElementById(AT_STYLE_ID);if(st){if(st.textContent!==css)st.textContent=css;return;}
st=targetDoc.createElement('style');st.id=AT_STYLE_ID;st.textContent=css;(targetDoc.head||targetDoc.documentElement||targetDoc.body)?.appendChild(st);}
function hideAncientTimeBubble(immediate=false){if(atRuntime.activeTermEl){try{atRuntime.activeTermEl.classList.remove('is-at-active');}catch(_){}
atRuntime.activeTermEl=null;}
const b=atRuntime.bubbleEl;if(!b)return;clearTimeout(atRuntime.hideTimer);b.classList.remove('is-show');if(immediate){b.hidden=true;}else{atRuntime.hideTimer=setTimeout(()=>{if(atRuntime.bubbleEl&&!atRuntime.bubbleEl.classList.contains('is-show')){atRuntime.bubbleEl.hidden=true;}},170);}}
function atBuildBubbleStrokePath(w,h,r,ax,placeBelow){const rad=Math.max(4,Math.min(r,h/2-1,w/2-7));const tw=5.5;const th=5.5;const x0=0.5;const x1=w-0.5;const a=Math.max(rad+tw+1,Math.min(w-rad-tw-1,ax));if(!placeBelow){const y0=0.5;const y1=h-0.5;return`M ${x0+rad} ${y0} H ${x1-rad} A ${rad} ${rad} 0 0 1 ${x1} ${y0+rad} V ${y1-rad} A ${rad} ${rad} 0 0 1 ${x1-rad} ${y1} H ${a+tw} L ${a} ${h+th} L ${a-tw} ${y1} H ${x0+rad} A ${rad} ${rad} 0 0 1 ${x0} ${y1-rad} V ${y0+rad} A ${rad} ${rad} 0 0 1 ${x0+rad} ${y0} Z`;}
const off=6;const y0=off+0.5;const y1=off+h-0.5;return`M ${x0+rad} ${y0} H ${a-tw} L ${a} ${off-th} L ${a+tw} ${y0} H ${x1-rad} A ${rad} ${rad} 0 0 1 ${x1} ${y0+rad} V ${y1-rad} A ${rad} ${rad} 0 0 1 ${x1-rad} ${y1} H ${x0+rad} A ${rad} ${rad} 0 0 1 ${x0} ${y1-rad} V ${y0+rad} A ${rad} ${rad} 0 0 1 ${x0+rad} ${y0} Z`;}
function showAncientTimeBubble(termEl,ownerIframe=null){if(!termEl||!termEl.isConnected)return;const val=String(termEl.getAttribute('data-lmh-at-val')||'').trim();if(!val)return;if(atRuntime.activeTermEl===termEl&&atRuntime.bubbleEl&&!atRuntime.bubbleEl.hidden&&atRuntime.bubbleEl.classList.contains('is-show')){hideAncientTimeBubble(false);return;}
if(atRuntime.activeTermEl&&atRuntime.activeTermEl!==termEl){try{atRuntime.activeTermEl.classList.remove('is-at-active');}catch(_){}}
const portal=ensurePortal();if(!atRuntime.bubbleEl||!atRuntime.bubbleEl.isConnected){const b=document.createElement('div');b.className='lmh-at-bubble';b.setAttribute('role','tooltip');b.hidden=true;b.innerHTML='<div class="lmh-at-bubble-bg"></div><div class="lmh-at-bubble-tail"></div><svg class="lmh-at-bubble-svg" aria-hidden="true"><path class="lmh-at-bubble-path" fill="none" stroke-width="1" stroke-linejoin="round"/></svg><span class="lmh-at-bubble-txt"></span>';portal.appendChild(b);atRuntime.bubbleEl=b;}
const b=atRuntime.bubbleEl;const txtEl=b.querySelector('.lmh-at-bubble-txt');const svgEl=b.querySelector('.lmh-at-bubble-svg');const pathEl=b.querySelector('.lmh-at-bubble-path');const ownerDoc=termEl.ownerDocument||document;const ownerWin=ownerDoc.defaultView||W;const pal=atSamplePalette(termEl,ownerWin,ownerDoc);atApplyUnderlinePalette(termEl,pal);b.style.setProperty('--lmh-at-bg',pal.bubbleBg);b.style.setProperty('--lmh-at-bd',pal.bubbleBd);b.style.setProperty('--lmh-at-fg',pal.bubbleFg);b.style.setProperty('--lmh-at-tsh',pal.bubbleTsh);b.style.setProperty('--lmh-at-in',pal.bubbleIn);b.style.setProperty('--lmh-at-drop',pal.bubbleDrop);clearTimeout(atRuntime.hideTimer);if(txtEl)txtEl.textContent=val;b.classList.remove('is-show');b.hidden=false;const rawR=termEl.getBoundingClientRect();let rLeft=rawR.left;let rTop=rawR.top;let rBottom=rawR.bottom;const rWidth=rawR.width;if(ownerIframe&&ownerIframe.isConnected){const ir=ownerIframe.getBoundingClientRect();rLeft+=ir.left;rTop+=ir.top;rBottom+=ir.top;}
const bw=Math.ceil(b.offsetWidth||68);const bh=Math.ceil(b.offsetHeight||28);const vw=W.innerWidth||390;const gap=7;const placeBelow=rTop<bh+gap+14;const top=placeBelow?Math.round(rBottom+gap):Math.round(rTop-bh-gap);const centerX=rLeft+rWidth/2;const minLeft=10;const maxLeft=Math.max(minLeft,vw-bw-10);const left=Math.round(Math.max(minLeft,Math.min(maxLeft,centerX-bw/2)));const arrowX=Math.round(Math.max(16,Math.min(bw-16,centerX-left)));b.setAttribute('data-dir',placeBelow?'down':'up');b.style.left=`${left}px`;b.style.top=`${top}px`;b.style.setProperty('--lmh-at-ax',`${arrowX}px`);if(svgEl&&pathEl){svgEl.setAttribute('width',String(bw));svgEl.setAttribute('height',String(bh+6));svgEl.style.top=placeBelow?'-6px':'0px';pathEl.setAttribute('d',atBuildBubbleStrokePath(bw,bh,10,arrowX,placeBelow));pathEl.setAttribute('stroke',pal.bubbleBd);}
atRuntime.activeTermEl=termEl;termEl.classList.add('is-at-active');requestAnimationFrame(()=>{if(atRuntime.activeTermEl===termEl&&atRuntime.bubbleEl===b){b.classList.add('is-show');}});}
function isSkippedAncientTimeEl(el){if(!el||el.nodeType!==1)return true;const tag=el.tagName;if(tag==='SCRIPT'||tag==='STYLE'||tag==='NOSCRIPT'||tag==='TEXTAREA'||tag==='INPUT'||tag==='SELECT'||tag==='OPTION'||tag==='BUTTON'||tag==='A'||tag==='CODE'||tag==='PRE'||tag==='SVG'||tag==='MATH'){return true;}
if(el.isContentEditable)return true;if(el.hasAttribute('data-lmh-at-term'))return true;if(el.closest('#lmh-host, #lmh-pv-portal, #lmh-mem-portal-host, #lmh-ps-closed-host, #lmh-ps-portal-host, .lumeow-message-bubble-user, [class*="_userMessage_"], [data-lmh-mem-hidden="1"], [data-lmh-mem-wrapped="1"], [data-lmh-mem-fold="1"], [contenteditable="true"], button, a, pre, code, textarea, input, select')){return true;}
return false;}
function annotateAncientTimeInDoc(rootEl,ownerWin=W,ownerDoc=document){if(!rootEl||!rootEl.isConnected||atRuntime.streaming)return;ensureAncientTimePageStyle(ownerDoc);const textNodes=[];const walker=ownerDoc.createTreeWalker(rootEl,NodeFilter.SHOW_TEXT,{acceptNode(node){const val=node.nodeValue;if(!val||val.length<2)return NodeFilter.FILTER_REJECT;const p=node.parentElement;if(!p||isSkippedAncientTimeEl(p))return NodeFilter.FILTER_REJECT;AT_MASTER_RE.lastIndex=0;if(!AT_MASTER_RE.test(val))return NodeFilter.FILTER_REJECT;return NodeFilter.FILTER_ACCEPT;},});let cur;while((cur=walker.nextNode()))textNodes.push(cur);if(!textNodes.length)return;const palCache=new WeakMap();const getParentPal=(parentEl)=>{if(!parentEl)return null;if(palCache.has(parentEl))return palCache.get(parentEl);const pal=atSamplePalette(parentEl,ownerWin,ownerDoc);palCache.set(parentEl,pal);return pal;};atRuntime.mutating=true;try{for(const node of textNodes){if(!node.isConnected||!node.parentNode)continue;const val=String(node.nodeValue||'');const parentEl=node.parentElement;AT_MASTER_RE.lastIndex=0;let match;let lastIdx=0;let frag=null;let pal=null;while((match=AT_MASTER_RE.exec(val))){const term=match[0];if(!term){AT_MASTER_RE.lastIndex++;continue;}
const prevCh=match.index>0?val[match.index-1]:atPeekPrecedingChar(node);const afterText=atPeekFollowingText(node,val.slice(match.index+term.length),44);const nextCh=(match.index+term.length)<val.length?val[match.index+term.length]:(afterText?afterText[0]:'');const resolved=resolveAncientTimeTerm(term,prevCh,nextCh);if(!resolved||!resolved.text)continue;if(atHasInlineModernGloss(afterText,resolved.isDuration))continue;if(!frag){frag=ownerDoc.createDocumentFragment();pal=getParentPal(parentEl);}
if(match.index>lastIdx){frag.appendChild(ownerDoc.createTextNode(val.slice(lastIdx,match.index)));}
const span=ownerDoc.createElement('span');span.className='lmh-at-term';span.setAttribute('data-lmh-at-term','1');span.setAttribute('data-lmh-at-val',resolved.text);if(pal)atApplyUnderlinePalette(span,pal);span.textContent=term;frag.appendChild(span);lastIdx=match.index+term.length;}
if(frag){if(lastIdx<val.length){frag.appendChild(ownerDoc.createTextNode(val.slice(lastIdx)));}
node.parentNode.replaceChild(frag,node);}}}finally{atRuntime.mutating=false;}}
function atUnwrapMarksInDoc(doc){if(!doc)return;try{const spans=doc.querySelectorAll('span.lmh-at-term[data-lmh-at-term="1"]');const touchedParents=new Set();spans.forEach((sp)=>{const p=sp.parentNode;if(!p)return;p.replaceChild(doc.createTextNode(sp.textContent||''),sp);touchedParents.add(p);});touchedParents.forEach((p)=>{try{p.normalize();}catch(_){}});}catch(_){}}
function atDetachIframeRecord(iframe,unwrapMarks=false){const rec=atRuntime.iframeRecords.get(iframe);if(!rec)return;clearTimeout(rec.scanTimer);if(rec.observer){try{rec.observer.disconnect();}catch(_){}}
if(rec.onLoad){try{iframe.removeEventListener('load',rec.onLoad);}catch(_){}}
if(rec.doc){try{if(rec.onClick)rec.doc.removeEventListener('click',rec.onClick,true);}catch(_){}
try{if(rec.onScroll&&rec.win)rec.win.removeEventListener('scroll',rec.onScroll,true);}catch(_){}
if(unwrapMarks)atUnwrapMarksInDoc(rec.doc);}
atRuntime.iframeRecords.delete(iframe);}
function atAttachAndScanIframe(iframe){if(!iframe||!iframe.isConnected||!atRuntime.active)return;if(iframe.closest('#lmh-host, #lmh-pv-portal, #lmh-mem-portal-host, #lmh-ps-closed-host, #lmh-ps-portal-host, .lumeow-message-bubble-user, [class*="_userMessage_"]'))return;let fdoc=null;let fwin=null;try{fdoc=iframe.contentDocument;fwin=iframe.contentWindow;}catch(_){return;}
if(!fdoc||!fwin)return;let rec=atRuntime.iframeRecords.get(iframe);if(rec&&rec.doc!==fdoc){atDetachIframeRecord(iframe,false);rec=null;}
if(!rec){rec={doc:fdoc,win:fwin,observer:null,scanTimer:0,onLoad:()=>{if(!atRuntime.active)return;setTimeout(()=>atAttachAndScanIframe(iframe),200);setTimeout(()=>atAttachAndScanIframe(iframe),900);},onClick:(e)=>{const termEl=e.target&&e.target.closest?e.target.closest('span.lmh-at-term[data-lmh-at-term="1"]'):null;if(termEl){e.preventDefault();e.stopPropagation();showAncientTimeBubble(termEl,iframe);return;}
if(atRuntime.bubbleEl&&!atRuntime.bubbleEl.hidden){hideAncientTimeBubble(false);}},onScroll:()=>{if(atRuntime.bubbleEl&&!atRuntime.bubbleEl.hidden)hideAncientTimeBubble(true);},};iframe.addEventListener('load',rec.onLoad);try{fdoc.addEventListener('click',rec.onClick,true);}catch(_){}
try{fwin.addEventListener('scroll',rec.onScroll,true);}catch(_){}
if(fdoc.body){rec.observer=new MutationObserver((muts)=>{if(atRuntime.mutating||!atRuntime.active||atRuntime.streaming)return;let relevant=false;for(const m of muts){if(m.type==='characterData'){relevant=true;break;}
if(m.addedNodes&&m.addedNodes.length){for(const nd of m.addedNodes){if(nd.nodeType===1&&nd.getAttribute?.('data-lmh-at-term')==='1')continue;relevant=true;break;}}
if(relevant)break;}
if(relevant){clearTimeout(rec.scanTimer);rec.scanTimer=setTimeout(()=>{if(!atRuntime.active||atRuntime.streaming||!iframe.isConnected)return;try{if(iframe.contentDocument&&iframe.contentDocument.body){annotateAncientTimeInDoc(iframe.contentDocument.body,iframe.contentWindow,iframe.contentDocument);}}catch(_){}},320);}});try{rec.observer.observe(fdoc.body,{childList:true,subtree:true,characterData:true});}catch(_){}}
atRuntime.iframeRecords.set(iframe,rec);}
if(fdoc.body){annotateAncientTimeInDoc(fdoc.body,fwin,fdoc);}}
function annotateAncientTimeInRoot(rootEl){if(!rootEl||!rootEl.isConnected||atRuntime.streaming)return;annotateAncientTimeInDoc(rootEl,W,document);for(const[f]of atRuntime.iframeRecords){if(!f.isConnected)atDetachIframeRecord(f,false);}
try{const iframes=rootEl.querySelectorAll('iframe');for(let i=0;i<iframes.length;i++){atAttachAndScanIframe(iframes[i]);}}catch(_){}}
function clearAllAncientTimeMarks(){hideAncientTimeBubble(true);atRuntime.mutating=true;try{atUnwrapMarksInDoc(document);for(const[iframe]of[...atRuntime.iframeRecords]){atDetachIframeRecord(iframe,true);}}finally{atRuntime.mutating=false;}}
function findAncientTimeChatRoot(){const direct=document.querySelector('[class*="_messageList_"]');if(direct)return direct;const msg=document.querySelector('.lumeow-message-assistant-wrapper, [class*="_modelMessage_"]');if(msg){for(let cur=msg.parentElement;cur&&cur!==document.body;cur=cur.parentElement){try{const oy=W.getComputedStyle(cur).overflowY;if(oy==='auto'||oy==='scroll')return cur;}catch(_){}}}
return document.querySelector('main')||null;}
function scheduleAncientTimeScan(delay=420){if(!atRuntime.active||atRuntime.streaming)return;clearTimeout(atRuntime.scanTimer);atRuntime.scanTimer=setTimeout(()=>{atRuntime.scanTimer=0;if(!atRuntime.active||atRuntime.streaming)return;const root=findAncientTimeChatRoot();if(!root)return;if(atRuntime.observedNode!==root){rebindAncientTimeObserver(root);}
annotateAncientTimeInRoot(root);},delay);}
function rebindAncientTimeObserver(targetNode){if(atRuntime.observer){try{atRuntime.observer.disconnect();}catch(_){}}
atRuntime.observedNode=targetNode||null;if(!targetNode||!atRuntime.active)return;atRuntime.observer=new MutationObserver((muts)=>{if(atRuntime.mutating||!atRuntime.active||atRuntime.streaming)return;let relevant=false;for(const m of muts){if(m.type==='characterData'){relevant=true;break;}
if(m.addedNodes&&m.addedNodes.length){for(const nd of m.addedNodes){if(nd.nodeType===1&&(nd.getAttribute?.('data-lmh-at-term')==='1'||nd.id==='lmh-host'||nd.id==='lmh-pv-portal'||nd.id==='lmh-mem-portal-host'||nd.id==='lmh-ps-closed-host'||nd.id==='lmh-ps-portal-host')){continue;}
relevant=true;break;}}
if(relevant)break;}
if(relevant)scheduleAncientTimeScan(420);});try{atRuntime.observer.observe(targetNode,{childList:true,subtree:true,characterData:true});}catch(_){}}
function bindAncientTimeGlobalListeners(){if(atRuntime.listenersBound)return;atRuntime.listenersBound=true;document.addEventListener('click',(e)=>{const termEl=e.target&&e.target.closest?e.target.closest('span.lmh-at-term[data-lmh-at-term="1"]'):null;if(termEl){e.preventDefault();e.stopPropagation();showAncientTimeBubble(termEl,null);return;}
if(atRuntime.bubbleEl&&!atRuntime.bubbleEl.hidden){hideAncientTimeBubble(false);}},true);document.addEventListener('keydown',(e)=>{if(e.key==='Escape'&&atRuntime.bubbleEl&&!atRuntime.bubbleEl.hidden){hideAncientTimeBubble(false);}},true);W.addEventListener('scroll',()=>{if(atRuntime.bubbleEl&&!atRuntime.bubbleEl.hidden)hideAncientTimeBubble(true);},true);W.addEventListener('resize',()=>{if(atRuntime.bubbleEl&&!atRuntime.bubbleEl.hidden)hideAncientTimeBubble(true);});}
function ancientTimeSetStreaming(isStreaming){atRuntime.streaming=Boolean(isStreaming);clearTimeout(atRuntime.streamSafetyTimer);if(atRuntime.streaming){clearTimeout(atRuntime.scanTimer);atRuntime.streamSafetyTimer=setTimeout(()=>{atRuntime.streaming=false;if(atRuntime.active)scheduleAncientTimeScan(360);},90000);}else if(atRuntime.active){scheduleAncientTimeScan(520);setTimeout(()=>{if(atRuntime.active&&!atRuntime.streaming)scheduleAncientTimeScan(200);},1450);setTimeout(()=>{if(atRuntime.active&&!atRuntime.streaming)scheduleAncientTimeScan(200);},3000);}}
function syncAncientTimeRuntime(){const onChat=Boolean(getActiveStoryContext());const shouldRun=Boolean(onChat&&memZoneCfg.ancientTimeEnabled!==false);if(!shouldRun){atRuntime.active=false;clearTimeout(atRuntime.scanTimer);if(atRuntime.observer){try{atRuntime.observer.disconnect();}catch(_){}atRuntime.observer=null;}
atRuntime.observedNode=null;clearAllAncientTimeMarks();return;}
bindAncientTimeGlobalListeners();ensureAncientTimePageStyle(document);atRuntime.active=true;const chatRoot=findAncientTimeChatRoot();rebindAncientTimeObserver(chatRoot||document.body||document.documentElement);scheduleAncientTimeScan(320);setTimeout(()=>{if(atRuntime.active)scheduleAncientTimeScan(260);},1500);setTimeout(()=>{if(atRuntime.active)scheduleAncientTimeScan(260);},3200);}
function ensurePortal(){let portal=document.getElementById('lmh-pv-portal');if(portal)return portal;portal=document.createElement('div');portal.id='lmh-pv-portal';portal.style.cssText='all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",sans-serif;';const st=document.createElement('style');st.textContent=`
      #lmh-pv-portal * { box-sizing: border-box; font-family: inherit; scrollbar-color: auto !important; scrollbar-width: auto !important; }
      #lmh-pv-portal [hidden] { display: none !important; }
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
      #lmh-pv-portal * { scrollbar-width: thin; scrollbar-color: rgba(132, 169, 214, 0.48) transparent; }
      #lmh-pv-portal *::-webkit-scrollbar { width: 4.5px; height: 4.5px; }
      #lmh-pv-portal *::-webkit-scrollbar-track { background: transparent; margin: 4px 0; }
      #lmh-pv-portal *::-webkit-scrollbar-thumb { background: rgba(132, 169, 214, 0.46); border-radius: 999px; }
      #lmh-pv-portal *::-webkit-scrollbar-thumb:hover { background: rgba(108, 150, 202, 0.74); }
      #lmh-pv-portal *::-webkit-scrollbar-button { display: none; width: 0; height: 0; }
      #lmh-pv-portal .lmh-ta-wrap { position: relative; width: 100%; }
      #lmh-pv-portal .lmh-d-textarea { width: 100%; padding: 8px 30px 8px 10px; border-radius: 11px; border: 1px solid #C5D5E8; background: #fff; color: #3E3431; font-size: 12px; line-height: 1.55; outline: none; resize: vertical; }
      #lmh-pv-portal .lmh-d-textarea:focus, #lmh-pv-portal .lmh-d-input:focus { border-color: #7EA5D5; box-shadow: 0 0 0 2px rgba(126, 165, 213, 0.18); }
      #lmh-pv-portal .lmh-ta-exp-btn { position: absolute; top: 6px; right: 7px; width: 22px; height: 22px; border-radius: 7px; border: 1px solid rgba(190, 210, 234, 0.9); background: rgba(244, 248, 253, 0.94); color: #557CAB; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; padding: 0; transition: all .15s ease; }
      #lmh-pv-portal .lmh-ta-exp-btn:hover { background: #84A9D6; color: #ffffff; border-color: transparent; }
      #lmh-pv-portal .lmh-ta-exp-btn .lmh-svg { width: 12px; height: 12px; flex: 0 0 12px; }
      #lmh-pv-portal .lmh-scombo-wrap { position: relative; flex: 1 1 auto; min-width: 0; width: 100%; display: flex; align-items: center; }
      #lmh-pv-portal .lmh-scombo-btn { width: 100%; min-width: 0; height: 34px; padding: 0 10px 0 11px; font-size: 12px; font-family: inherit; color: #3E3431; font-weight: 500; border-radius: 11px; border: 1px solid #C5D5E8; background: #ffffff; outline: none; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 6px; text-align: left; transition: all .15s ease; touch-action: manipulation; }
      #lmh-pv-portal .lmh-scombo-btn:hover, #lmh-pv-portal .lmh-scombo-btn.is-open { border-color: #84A9D6; box-shadow: 0 0 0 2px rgba(132, 169, 214, 0.2); }
      #lmh-pv-portal .lmh-scombo-btn:disabled { opacity: 0.55; cursor: not-allowed; }
      #lmh-pv-portal .lmh-scombo-text { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      #lmh-pv-portal .lmh-scombo-btn.is-placeholder .lmh-scombo-text { color: #9C9694; font-weight: 400; }
      #lmh-pv-portal .lmh-scombo-caret { flex: 0 0 auto; color: #6E94C4; font-size: 11px; line-height: 1; transition: transform .15s ease; }
      #lmh-pv-portal .lmh-scombo-btn.is-open .lmh-scombo-caret { transform: rotate(180deg); }
      #lmh-pv-portal .lmh-float-combo-list { position: fixed; z-index: 2147483647; pointer-events: auto; max-height: 276px; overflow: hidden; background: rgba(255, 255, 255, 0.99); border: 1px solid rgba(164, 196, 230, 0.95); border-radius: 14px; padding: 6px; box-shadow: 0 14px 34px rgba(64, 88, 120, 0.26); display: flex; flex-direction: column; gap: 5px; }
      #lmh-pv-portal .lmh-fc-head { flex: 0 0 auto; position: relative; display: flex; align-items: center; }
      #lmh-pv-portal .lmh-fc-search { width: 100%; min-width: 0; padding: 6px 26px 6px 10px; font-size: 12px; color: #3E3431; border-radius: 10px; border: 1px solid rgba(186, 208, 234, 0.92); background: #F4F8FD; outline: none; transition: all .14s ease; }
      #lmh-pv-portal .lmh-fc-search:focus { border-color: #7EA5D5; background: #ffffff; box-shadow: 0 0 0 2px rgba(126, 165, 213, 0.2); }
      #lmh-pv-portal .lmh-fc-clear { position: absolute; right: 5px; top: 50%; transform: translateY(-50%); width: 18px; height: 18px; border: 0; border-radius: 50%; background: rgba(164, 188, 216, 0.34); color: #557CAB; font-size: 11px; line-height: 1; cursor: pointer; padding: 0; display: inline-flex; align-items: center; justify-content: center; }
      #lmh-pv-portal .lmh-fc-clear[hidden] { display: none !important; }
      #lmh-pv-portal .lmh-fc-items { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; touch-action: pan-y; display: flex; flex-direction: column; gap: 2px; }
      #lmh-pv-portal .lmh-combo-item { width: 100%; border: 0; background: transparent; border-radius: 8px; padding: 6.5px 9px; text-align: left; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 12px; color: #3E3431; font-weight: 600; }
      #lmh-pv-portal .lmh-combo-item:hover { background: #EDF3FA; color: #3D6599; }
      #lmh-pv-portal .lmh-combo-item.is-selected { background: #E3EEF9; color: #3B679B; font-weight: 800; }
      #lmh-pv-portal .lmh-combo-item-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
      #lmh-pv-portal .lmh-combo-empty { padding: 10px; text-align: center; font-size: 11px; color: #9C9694; }
      #lmh-pv-portal .lmh-combo-hint { padding: 5px 8px 3px; text-align: center; font-size: 10px; color: #7C8FA6; font-weight: 650; border-top: 1px dashed rgba(196, 214, 236, 0.72); margin-top: 2px; }
      #lmh-pv-portal .lmh-tp-group { border: 1px solid rgba(208, 222, 238, 0.90); border-radius: 13px; background: rgba(255, 255, 255, 0.96); padding: 7px 8px; display: flex; flex-direction: column; gap: 4px; }
      #lmh-pv-portal .lmh-tp-group.is-current { border-color: rgba(132, 169, 214, 0.88); background: linear-gradient(160deg, rgba(239, 246, 254, 0.98), rgba(255, 255, 255, 0.98)); }
      #lmh-pv-portal .lmh-tp-live-badge { display: inline-flex; width: fit-content; align-items: center; padding: 1.5px 8px; border-radius: 999px; background: linear-gradient(135deg, #95B7DF, #7EA5D5); color: #ffffff; font-size: 9.5px; font-weight: 800; line-height: 1.35; margin-bottom: 1px; }
      #lmh-pv-portal .lmh-tp-char-row { display: flex; align-items: center; gap: 8px; padding: 4px 4px; border-radius: 9px; cursor: pointer; transition: background .14s; }
      #lmh-pv-portal .lmh-tp-char-row:hover { background: #EEF4FC; }
      #lmh-pv-portal .lmh-tp-char-row.is-selected { background: #E3EEF9; }
      #lmh-pv-portal .lmh-tp-av { width: 30px; height: 30px; border-radius: 9px; flex: 0 0 30px; object-fit: cover; background: #EDF3FA; border: 1px solid rgba(196,214,236,0.8); }
      #lmh-pv-portal .lmh-tp-av-ph { width: 30px; height: 30px; border-radius: 9px; flex: 0 0 30px; background: linear-gradient(145deg, #E6EFF8, #F6F8FB); border: 1px solid rgba(196,214,236,0.72); color: #6E94C4; font-weight: 800; font-size: 12px; display: flex; align-items: center; justify-content: center; }
      #lmh-pv-portal .lmh-tp-char-info { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
      #lmh-pv-portal .lmh-tp-char-name { font-size: 12px; font-weight: 800; color: #3E3431; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #lmh-pv-portal .lmh-tp-char-sub { font-size: 9.5px; color: #8A96A6; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #lmh-pv-portal .lmh-tp-char-ops { display: inline-flex; align-items: center; gap: 4px; flex: 0 0 auto; }
      #lmh-pv-portal .lmh-tp-cnt { padding: 1.5px 7px; border-radius: 999px; background: #EDF3FA; color: #5479A8; font-size: 9.5px; font-weight: 750; white-space: nowrap; }
      #lmh-pv-portal .lmh-tp-pull { padding: 2px 8px; border-radius: 999px; border: 1px solid rgba(176, 204, 234, 0.9); background: #ffffff; color: #4A71A3; font-size: 9.5px; font-weight: 750; cursor: pointer; white-space: nowrap; }
      #lmh-pv-portal .lmh-tp-pull:hover:not(:disabled) { background: #84A9D6; color: #ffffff; border-color: transparent; }
      #lmh-pv-portal .lmh-tp-pull:disabled { opacity: 0.55; cursor: wait; }
      #lmh-pv-portal .lmh-tp-sc-list { display: flex; flex-direction: column; gap: 2px; border-top: 1px dashed rgba(206, 220, 236, 0.85); padding-top: 4px; }
      #lmh-pv-portal .lmh-tp-sc-btn { width: 100%; border: 0; background: transparent; border-radius: 8px; padding: 6px 8px; text-align: left; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 11.5px; color: #445364; font-weight: 600; }
      #lmh-pv-portal .lmh-tp-sc-btn:hover { background: #EDF3FA; color: #355D8F; }
      #lmh-pv-portal .lmh-tp-sc-btn.is-selected { background: #E3EEF9; color: #3B679B; font-weight: 800; }
      #lmh-pv-portal .lmh-tp-sc-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      #lmh-pv-portal .lmh-tp-cur-pill { display: inline-flex; align-items: center; gap: 2px; padding: 1.5px 7px; border-radius: 999px; background: linear-gradient(135deg, #95B7DF, #7EA5D5); color: #ffffff; font-size: 9.5px; font-weight: 800; white-space: nowrap; flex: 0 0 auto; }
      #lmh-pv-portal .lmh-tp-chat-dot { font-size: 9.5px; color: #54906F; background: #EAF5EE; padding: 1px 6px; border-radius: 999px; font-weight: 700; flex: 0 0 auto; }
      #lmh-pv-portal .lmh-tp-unbind-btn { width: 100%; border: 1px dashed rgba(186, 206, 228, 0.9); background: #F7FAFD; color: #5B7696; border-radius: 10px; padding: 6px 9px; font-size: 11px; font-weight: 750; cursor: pointer; text-align: center; }
      #lmh-pv-portal .lmh-tp-unbind-btn:hover { background: #EDF3FA; color: #3B679B; border-color: #84A9D6; }
      #lmh-pv-portal .lmh-tp-foot { flex: 0 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-top: 5px; border-top: 1px solid rgba(220, 230, 242, 0.85); font-size: 10px; color: #7C8CA0; font-weight: 650; }
      #lmh-pv-portal .lmh-tp-foot-ref { display: inline-flex; align-items: center; gap: 3px; padding: 2.5px 9px; border-radius: 999px; border: 1px solid rgba(186, 208, 234, 0.9); background: #F4F8FD; color: #4A71A3; font-size: 10px; font-weight: 750; cursor: pointer; }
      #lmh-pv-portal .lmh-tp-foot-ref:hover:not(:disabled) { background: #84A9D6; color: #fff; border-color: transparent; }
      #lmh-pv-portal .lmh-tp-foot-ref .lmh-svg { width: 10.5px; height: 10.5px; flex: 0 0 10.5px; }
      #lmh-pv-portal .lmh-ex-combo { position: relative; display: flex; align-items: center; }
      #lmh-pv-portal .lmh-ex-combo input { width: 100%; padding-right: 30px; }
      #lmh-pv-portal .lmh-ex-combo-tgl { position: absolute; right: 4px; top: 50%; transform: translateY(-50%); width: 24px; height: 24px; border: 0; border-radius: 7px; background: transparent; color: #5C7FA8; font-size: 11px; cursor: pointer; }
      #lmh-pv-portal .lmh-ex-combo-tgl:hover { background: #EDF5FF; }
      #lmh-pv-portal .lmh-ex-combo-menu { position: absolute; left: 0; right: 0; top: calc(100% + 4px); z-index: 25; max-height: 168px; overflow-y: auto; padding: 4px; border-radius: 10px; background: #FFFFFF; border: 1px solid rgba(164, 196, 234, 0.92); box-shadow: 0 8px 22px rgba(64, 96, 138, 0.18); display: flex; flex-direction: column; gap: 2px; }
      #lmh-pv-portal .lmh-ex-combo-opt { width: 100%; border: 0; background: transparent; border-radius: 7px; padding: 5.5px 8px; text-align: left; font-size: 11.5px; font-weight: 650; color: #344F70; cursor: pointer; display: flex; align-items: center; justify-content: space-between; }
      #lmh-pv-portal .lmh-ex-combo-opt:hover { background: #EDF5FF; }
      #lmh-pv-portal .lmh-ex-combo-opt.is-new { color: #3D6FA8; border-top: 1px dashed rgba(186, 208, 234, 0.72); margin-top: 2px; font-weight: 750; }
      #lmh-pv-portal .lmh-ex-io-card { padding: 10px 11px; border-radius: 13px; background: rgba(255,255,255,0.92); border: 1px solid rgba(196,214,236,0.88); display: flex; flex-direction: column; gap: 7px; }
      #lmh-pv-portal .lmh-ex-io-title { font-size: 12px; font-weight: 800; color: #2F4E75; }
      #lmh-pv-portal .lmh-ex-io-desc { font-size: 10.5px; color: #6B7989; line-height: 1.48; }
      #lmh-pv-portal .lmh-ex-io-grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
      #lmh-pv-portal .lmh-bk-summary {
        padding: 9px 11px; border-radius: 13px;
        background: linear-gradient(155deg, rgba(235,244,254,0.96), rgba(250,252,255,0.98));
        border: 1px solid rgba(182, 208, 238, 0.90);
        display: flex; flex-direction: column; gap: 4px;
      }
      #lmh-pv-portal .lmh-bk-paste-box {
        display: flex; flex-direction: column; gap: 6px; padding-top: 4px;
        border-top: 1px dashed rgba(190, 210, 234, 0.85);
      }
      #lmh-pv-portal .lmh-bk-mono-ta {
        width: 100%; min-height: 84px; padding: 7px 9px; border-radius: 10px;
        border: 1px solid #C5D5E8; background: #ffffff; color: #3E3431;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 11px; line-height: 1.48; outline: none; resize: vertical;
      }
      #lmh-pv-portal .lmh-bk-mono-ta:focus { border-color: #7EA5D5; box-shadow: 0 0 0 2px rgba(126,165,213,0.18); }
      #lmh-pv-portal .lmh-pz-pv-pre { margin: 0; padding: 10px 12px; border-radius: 12px; background: #ffffff; border: 1px solid rgba(196, 214, 236, 0.88); font-size: 11.5px; line-height: 1.62; color: #2E343B; white-space: pre-wrap; word-break: break-word; font-family: inherit; }
      #lmh-pv-portal .lmh-pz-pv-det { border-radius: 12px; background: #ffffff; border: 1px solid rgba(196, 214, 236, 0.88); overflow: hidden; }
      #lmh-pv-portal .lmh-pz-pv-det summary { padding: 7.5px 10px; background: rgba(238, 245, 253, 0.72); cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 11.5px; font-weight: 800; color: #2F4D72; list-style: none; }
      #lmh-pv-portal .lmh-pz-pv-det summary::-webkit-details-marker { display: none; }
      #lmh-pv-portal .lmh-pz-pv-kw { margin: 7px 10px 0; padding: 4px 8px; border-radius: 8px; background: #F3EEFD; color: #6750B5; font-size: 10.5px; font-weight: 700; }
      #lmh-pv-portal .lmh-pz-seg { display: inline-flex; padding: 2px; border-radius: 999px; background: #E4EEF9; border: 1px solid rgba(186, 208, 234, 0.88); gap: 2px; }
      #lmh-pv-portal .lmh-pz-seg-btn { border: 0; border-radius: 999px; padding: 3px 10px; font-size: 10.5px; font-weight: 800; background: transparent; color: #567396; cursor: pointer; }
      #lmh-pv-portal .lmh-pz-seg-btn.active { background: #ffffff; color: #2F5D94; box-shadow: 0 2px 5px rgba(80, 120, 170, 0.16); }
      #lmh-pv-portal .lmh-pz-dest-tabs { display: grid; gap: 4px; padding: 3px; border-radius: 12px; background: #E4EEF9; border: 1px solid rgba(186, 208, 234, 0.85); }
      #lmh-pv-portal .lmh-pz-dest-tab { border: 0; border-radius: 9px; padding: 6px 6px; font-size: 11px; font-weight: 800; background: transparent; color: #567396; cursor: pointer; }
      #lmh-pv-portal .lmh-pz-dest-tab.active { background: #ffffff; color: #2D5A92; box-shadow: 0 2px 6px rgba(80, 120, 170, 0.16); }
      #lmh-pv-portal .lmh-pz-preset-row { display: flex; flex-wrap: wrap; gap: 5px; }
      #lmh-pv-portal .lmh-pz-preset-chip { padding: 3px 8.5px; border-radius: 999px; border: 1px solid rgba(176, 204, 234, 0.88); background: #F5F9FF; color: #4A71A3; font-size: 10px; font-weight: 750; cursor: pointer; }
      #lmh-pv-portal .lmh-pz-preset-chip.active { background: linear-gradient(135deg, #8AB5E6, #6F9DD5); border-color: transparent; color: #ffffff; }
      #lmh-pv-portal .lmh-pz-warn-box { padding: 7px 10px; border-radius: 10px; background: #FFF8EC; border: 1px solid #EBD2A0; color: #9A661B; font-size: 10.5px; line-height: 1.5; }
      #lmh-pv-portal .lmh-d-lbl { font-size: 11px; font-weight: 750; color: #4C4340; display: block; margin-bottom: 3px; }
      #lmh-pv-portal .lmh-d-sub { font-size: 9.5px; font-weight: 600; color: #7C8798; margin-left: 4px; }
      #lmh-pv-portal .lmh-d-btn { padding: 5.5px 12px; border-radius: 999px; border: 1px solid rgba(200,215,232,0.9); background: rgba(255,255,255,0.94); color: #4C4340; font-size: 11px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; }
      #lmh-pv-portal .lmh-d-btn.primary { background: linear-gradient(135deg, #95B7DF, #7EA5D5); border-color: transparent; color: #fff; box-shadow: 0 3px 10px rgba(126,165,213,0.32); }
      #lmh-pv-portal .lmh-d-btn.danger-soft { background: #FDF2F4; border-color: rgba(235, 190, 198, 0.92); color: #C25567; }
      #lmh-pv-portal .lmh-d-btn.danger-soft:hover:not(:disabled) { background: #D47888; border-color: transparent; color: #ffffff; }
      #lmh-pv-portal .lmh-at-bubble {
        position: fixed; z-index: 2147483646; pointer-events: auto;
        background: transparent; border: 0; overflow: visible;
        filter: var(--lmh-at-drop, drop-shadow(0 6px 14px rgba(0, 0, 0, 0.38)));
        user-select: none; -webkit-user-select: none;
        opacity: 0; transform: translate3d(0, 4px, 0) scale(0.96);
        transition: opacity 0.16s ease, transform 0.16s cubic-bezier(0.22, 1, 0.36, 1);
      }
      #lmh-pv-portal .lmh-at-bubble[data-dir="down"] {
        transform: translate3d(0, -4px, 0) scale(0.96);
      }
      #lmh-pv-portal .lmh-at-bubble.is-show {
        opacity: 1; transform: translate3d(0, 0, 0) scale(1);
      }
      #lmh-pv-portal .lmh-at-bubble[hidden] { display: none !important; }
      #lmh-pv-portal .lmh-at-bubble-bg {
        position: absolute; inset: 0; z-index: 0; border-radius: 10px;
        background: var(--lmh-at-bg, rgba(24, 28, 38, 0.76));
        box-shadow: inset 0 1px 0 var(--lmh-at-in, rgba(255, 255, 255, 0.16));
        backdrop-filter: blur(18px) saturate(160%); -webkit-backdrop-filter: blur(18px) saturate(160%);
        pointer-events: none;
      }
      #lmh-pv-portal .lmh-at-bubble-tail {
        position: absolute; z-index: 0; left: calc(var(--lmh-at-ax, 50%) - 5.5px);
        top: 100%; width: 11px; height: 6px;
        background: var(--lmh-at-bg, rgba(24, 28, 38, 0.76));
        backdrop-filter: blur(18px) saturate(160%); -webkit-backdrop-filter: blur(18px) saturate(160%);
        clip-path: polygon(0 0, 100% 0, 50% 100%);
        pointer-events: none;
      }
      #lmh-pv-portal .lmh-at-bubble[data-dir="down"] .lmh-at-bubble-tail {
        top: auto; bottom: 100%;
        clip-path: polygon(50% 0, 0 100%, 100% 100%);
      }
      #lmh-pv-portal .lmh-at-bubble-svg {
        position: absolute; left: 0; top: 0; z-index: 1;
        overflow: visible; pointer-events: none;
      }
      #lmh-pv-portal .lmh-at-bubble-txt {
        position: relative; z-index: 2; display: block;
        padding: 4.5px 10.5px;
        color: var(--lmh-at-fg, #F2F6FC);
        text-shadow: var(--lmh-at-tsh, 0 1px 2px rgba(0, 0, 0, 0.42));
        font-size: 12px; font-weight: 760; line-height: 1.3;
        font-variant-numeric: tabular-nums; letter-spacing: 0.25px;
        white-space: nowrap;
      }
      #lmh-pv-portal .lmh-d-btn:disabled { opacity: 0.5; cursor: not-allowed; }
      #lmh-pv-portal .lmh-del-warn-box { padding: 10px 12px; border-radius: 12px; background: rgba(253, 240, 243, 0.92); border: 1px solid rgba(238, 196, 204, 0.92); color: #C25567; font-size: 11px; line-height: 1.65; display: flex; flex-direction: column; gap: 3px; }
      #lmh-pv-portal .lmh-cf-info-box { padding: 10px 12px; border-radius: 12px; background: rgba(237, 244, 253, 0.92); border: 1px solid rgba(186, 210, 238, 0.92); color: #3D6594; font-size: 11.5px; line-height: 1.65; display: flex; flex-direction: column; gap: 3px; font-weight: 600; }
      #lmh-pv-portal .lmh-help-pop {
        position: fixed; z-index: 2147483647; pointer-events: auto;
        width: min(320px, calc(100vw - 24px));
        padding: 12px 14px 13px; border-radius: 16px;
        background: linear-gradient(168deg, rgba(246, 250, 255, 0.98), rgba(255, 255, 255, 0.99));
        border: 1.5px solid rgba(176, 204, 236, 0.94);
        box-shadow: 0 12px 32px rgba(68, 92, 122, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.95);
        backdrop-filter: blur(20px) saturate(160%); -webkit-backdrop-filter: blur(20px) saturate(160%);
        display: flex; flex-direction: column; gap: 6px;
      }
      #lmh-pv-portal .lmh-help-pop-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      #lmh-pv-portal .lmh-help-pop-title { font-size: 13px; font-weight: 850; color: #365783; line-height: 1.3; }
      #lmh-pv-portal .lmh-help-pop-close {
        width: 22px; height: 22px; padding: 0; border: 0; border-radius: 50%;
        background: transparent; color: #7C8FA8; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center; transition: all .15s;
      }
      #lmh-pv-portal .lmh-help-pop-close:hover { background: #EDF3FA; color: #3D6599; }
      #lmh-pv-portal .lmh-help-pop-body { font-size: 12px; color: #4A4340; line-height: 1.6; word-break: break-word; }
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
      @keyframes lmh-pt-sheen { from { transform: translateX(-140%) skewX(-20deg); opacity: 0.78; } to { transform: translateX(340%) skewX(-20deg); opacity: 0; } }
      @keyframes lmh-pt-ring { from { stroke-dashoffset: 0; } to { stroke-dashoffset: 31.42; } }
      #lmh-pv-portal .lmh-p-toast {
        position: fixed; left: 50%; top: max(14px, env(safe-area-inset-top, 14px)); z-index: 2147483647;
        width: max-content; max-width: min(376px, calc(100vw - 28px)); padding: 8.5px 14px 8.5px 11px; border-radius: 15px;
        overflow: hidden; background: linear-gradient(155deg, rgba(238,245,253,0.96), rgba(252,250,247,0.97));
        border: 1px solid rgba(255,255,255,0.96); backdrop-filter: blur(20px) saturate(155%); -webkit-backdrop-filter: blur(20px) saturate(155%);
        box-shadow: 0 10px 28px rgba(56,80,112,0.20), inset 0 1px 0 rgba(255,255,255,0.92);
        color: #355275; font-size: 12px; font-weight: 700; line-height: 1.45; pointer-events: none;
        opacity: 0; transform: translateX(-50%) translateY(-10px) scale(0.97);
        transition: opacity .44s cubic-bezier(0.4,0,0.2,1), transform .44s cubic-bezier(0.4,0,0.2,1);
      }
      #lmh-pv-portal .lmh-p-toast::after {
        content: ''; position: absolute; inset: 0; width: 42%; pointer-events: none; opacity: 0;
        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.68), transparent);
        transform: translateX(-140%) skewX(-20deg);
      }
      #lmh-pv-portal .lmh-p-toast.show { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); transition: opacity .48s cubic-bezier(0.16,1,0.3,1), transform .48s cubic-bezier(0.16,1,0.3,1); }
      #lmh-pv-portal .lmh-p-toast.show.sheen::after { animation: lmh-pt-sheen 1.15s ease-out 1; }
      #lmh-pv-portal .lmh-p-toast-inner { position: relative; z-index: 1; display: flex; align-items: center; gap: 7px; filter: blur(1.8px); opacity: 0.45; transition: filter .46s cubic-bezier(0.16,1,0.3,1), opacity .46s cubic-bezier(0.16,1,0.3,1); }
      #lmh-pv-portal .lmh-p-toast.show .lmh-p-toast-inner { filter: blur(0); opacity: 1; }
      #lmh-pv-portal .lmh-p-toast-ring { width: 14px; height: 14px; flex: 0 0 14px; display: block; color: #5D8AC0; }
      #lmh-pv-portal .lmh-p-toast.show .lmh-p-toast-ring-arc { animation: lmh-pt-ring var(--lmh-pt-dur, 2800ms) linear forwards; }
      #lmh-pv-portal .lmh-p-toast.warn { background: linear-gradient(155deg, rgba(254,244,226,0.97), rgba(255,251,242,0.98)); color: #8F5C1C; }
      #lmh-pv-portal .lmh-p-toast.warn .lmh-p-toast-ring { color: #C98836; }
      #lmh-pv-portal .lmh-p-toast.err { background: linear-gradient(155deg, rgba(253,234,238,0.97), rgba(255,247,249,0.98)); color: #A63F53; }
      #lmh-pv-portal .lmh-p-toast.err .lmh-p-toast-ring { color: #D25368; }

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
let host,shadow,fab,panel,headerTitleEl,controlsEl,listEl,statusWrapEl,statusEl,statusTextEl,bgStopBtnEl,statusAstroEl,statusAstroRingEl,statusAstroNumEl,progressTrackEl,progressFillEl,bgHintEl;let portalToastTimer=0,portalToastRemoveTimer=0,progressFinishTimer=0,bgHintTimer=0,statusAstroRaf=0,statusFadeWatchdog=0,pendingListAnchor=null;let wasBgRunning=false,hadProgressDuringRun=false,bgHintShownForRun=false,statusAstroPaused=false,statusAstroRemain=0,statusAstroDuration=3000,statusAstroLastTick=0,pendingStatusDurationMs=3000,lastFabBurstTs=0;const ASTRO_RING_CIRC=51.52;function hasActiveBackgroundTask(){return Boolean(state.rolesScanning||state.recentLoading||state.rolesBatchBusy||state.maskForegroundBusy||state.wbForegroundBusy);}
function triggerFabStarBurst(){if(!fab)return;const now=Date.now();if(now-lastFabBurstTs<1000)return;lastFabBurstTs=now;fab.querySelector('.lmh-fab-burst')?.remove();fab.classList.add('is-bursting');const burst=document.createElement('span');burst.className='lmh-fab-burst';burst.setAttribute('aria-hidden','true');burst.innerHTML=`<span class="lmh-fab-pop-star">${ico('miniStar')}</span><span class="lmh-fab-pop-star is-sub1">${ico('miniStar')}</span><span class="lmh-fab-pop-star is-sub2">${ico('miniStar')}</span>`;fab.appendChild(burst);setTimeout(()=>{try{burst.remove();}catch(_){}
fab?.classList.remove('is-bursting');},1850);}
function compareSemver(a,b){const pa=String(a||'').replace(/^v/i,'').split(/[^\d]+/).filter(Boolean).map(Number);const pb=String(b||'').replace(/^v/i,'').split(/[^\d]+/).filter(Boolean).map(Number);const len=Math.max(pa.length,pb.length);for(let i=0;i<len;i++){const na=pa[i]||0,nb=pb[i]||0;if(na!==nb)return na>nb?1:-1;}
return 0;}
function fetchRemoteUpdateText(url){return new Promise((resolve,reject)=>{const gmXhr=(typeof GM!=='undefined'&&typeof GM.xmlHttpRequest==='function')?GM.xmlHttpRequest:(typeof GM_xmlhttpRequest==='function'?GM_xmlhttpRequest:null);if(gmXhr){try{gmXhr({method:'GET',url,nocache:true,timeout:15000,headers:{Accept:'text/plain, */*','Cache-Control':'no-cache',Pragma:'no-cache'},onload:(res)=>{if(res.status>=200&&res.status<300)resolve(String(res.responseText||''));else reject(new Error(`HTTP ${res.status}`));},onerror:()=>reject(new Error('网络连接失败')),ontimeout:()=>reject(new Error('连接 GitHub 超时')),});return;}catch(_){}}
rawFetch(url,{method:'GET',cache:'no-store',credentials:'omit'}).then((res)=>{if(!res.ok)throw new Error(`HTTP ${res.status}`);return res.text();}).then(resolve).catch(reject);});}
function renderUpdateBanner(){if(!panel)return;const banner=panel.querySelector('#lmh-update-banner');if(banner){const show=Boolean(state.updateAvailable&&!state.updateDismissed);banner.hidden=!show;if(show){banner.innerHTML=`
          <span class="lmh-update-banner-txt">发现新版 <b>v${escHtml(state.latestVersion)}</b>${state.updateNote?`：${escHtml(state.updateNote)}`:''}</span>
          <span style="display:inline-flex;gap:5px;flex:0 0 auto;">
            <button type="button" class="lmh-jump-link is-solid" id="lmh-upd-go">立即更新</button>
            <button type="button" class="lmh-jump-link secondary" id="lmh-upd-later">稍后</button>
          </span>
        `;banner.querySelector('#lmh-upd-go').onclick=()=>openScriptUpdateInstall();banner.querySelector('#lmh-upd-later').onclick=()=>{state.updateDismissed=true;renderUpdateBanner();};}}
if(uiReady&&state.view==='home'){const pill=listEl?.querySelector('#cmh-home-update-tile');if(pill){pill.disabled=state.updateChecking;pill.classList.toggle('is-update-new',state.updateAvailable);pill.innerHTML=`<svg class="cmh-svg" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg><span>${state.updateChecking?'检查中...':(state.updateAvailable?`更新 v${escHtml(state.latestVersion)}`:'检查更新')}</span>`;}}}
function openScriptUpdateInstall(){const url=state.updateInstallUrl||`${CLOUD_UPDATE_URL}?t=${Date.now()}`;W.open(url,'_blank','noopener');showToast('已打开新版安装页，在油猴弹窗点「更新/重新安装」后刷新即可','ok');}
async function checkForScriptUpdate(manual=false){if(state.updateChecking)return false;if(!manual){try{const cached=JSON.parse(W.localStorage.getItem(UPDATE_CHECK_KEY)||'null');if(cached&&cached.checkedAt&&Date.now()-Number(cached.checkedAt)<UPDATE_CHECK_INTERVAL_MS){state.latestVersion=String(cached.latestVersion||'');state.updateNote=String(cached.updateNote||'');state.updateCheckedAt=Number(cached.checkedAt||0);state.updateInstallUrl=`${CLOUD_UPDATE_URL}?t=${cached.checkedAt}`;state.updateAvailable=compareSemver(state.latestVersion,SCRIPT_VERSION)>0;renderUpdateBanner();return state.updateAvailable;}}catch(_){}}
state.updateChecking=true;if(manual){state.updateDismissed=false;showToast('正在连接云端检查更新...','info');}
renderUpdateBanner();try{const now=Date.now();const checkUrl=`${CLOUD_UPDATE_URL}?t=${now}`;const text=await fetchRemoteUpdateText(checkUrl);const header=text.slice(0,3500);const m=header.match(/^\/\/\s*@version\s+([^\s]+)\s*$/mi);const latest=m?String(m[1]).trim():'';if(!latest)throw new Error('未识别到云端版本号');state.latestVersion=latest;state.updateCheckedAt=now;state.updateInstallUrl=checkUrl;state.updateAvailable=compareSemver(latest,SCRIPT_VERSION)>0;try{W.localStorage.setItem(UPDATE_CHECK_KEY,JSON.stringify({latestVersion:latest,updateNote:state.updateNote,checkedAt:now}));}catch(_){}
if(manual){if(state.updateAvailable)showToast(`发现新版 v${latest}，点击「立即更新」即可升级`,'ok');else showToast(`当前已是最新版本（v${SCRIPT_VERSION}）`,'ok');}
return state.updateAvailable;}catch(err){addDiagLog('warn','检查云端更新失败',err?.message||String(err));if(manual)showToast(`检查更新失败：${err?.message||err}`,'warn');return false;}finally{state.updateChecking=false;renderUpdateBanner();}}
let activeFloatingCombo=null;function isTouchMobileViewport(){try{if(W.matchMedia&&W.matchMedia('(pointer: coarse)').matches)return true;}catch(_){}
return('ontouchstart'in W||(navigator.maxTouchPoints||0)>0)&&(W.innerWidth||999)<=960;}
let activeHelpPopover=null;function closeHelpCardPopover(){const cur=activeHelpPopover;if(!cur)return;activeHelpPopover=null;try{cur.cleanup();}catch(_){}
try{cur.popEl.remove();}catch(_){}
try{cur.anchorEl?.classList?.remove('is-open');}catch(_){}}
function openHelpCardPopover({anchorEl,title,body}){if(!anchorEl||!anchorEl.isConnected)return;const sameAnchor=Boolean(activeHelpPopover&&activeHelpPopover.anchorEl===anchorEl);closeHelpCardPopover();if(sameAnchor)return;const portal=ensurePortal();const popEl=document.createElement('div');popEl.className='lmh-help-pop';popEl.setAttribute('role','dialog');popEl.innerHTML=`
      <div class="lmh-help-pop-head">
        <span class="lmh-help-pop-title">${escHtml(title)}</span>
        <button type="button" class="lmh-help-pop-close" aria-label="关闭">${ico('close')}</button>
      </div>
      <div class="lmh-help-pop-body">${escHtml(body)}</div>
    `;portal.appendChild(popEl);anchorEl.classList.add('is-open');const positionPop=()=>{if(!popEl.isConnected)return;if(!anchorEl.isConnected){closeHelpCardPopover();return;}
const rect=anchorEl.getBoundingClientRect();const vw=W.innerWidth||390,vh=W.innerHeight||720;const pw=popEl.offsetWidth||Math.min(320,vw-24);const ph=popEl.offsetHeight||110;let left=rect.left-86;if(panel){const pr=panel.getBoundingClientRect();if(pr.width>0)left=Math.max(pr.left+8,Math.min(left,pr.right-pw-8));}
left=Math.max(10,Math.min(left,vw-pw-10));let top=rect.top-ph-10;if(top<10)top=Math.min(vh-ph-10,rect.bottom+8);popEl.style.left=`${Math.round(left)}px`;popEl.style.top=`${Math.round(Math.max(10,top))}px`;};popEl.querySelector('.lmh-help-pop-close').onclick=(ev)=>{ev.stopPropagation();closeHelpCardPopover();};const onOutside=(ev)=>{const path=typeof ev.composedPath==='function'?ev.composedPath():[];if(path.includes(popEl)||path.includes(anchorEl)||popEl.contains(ev.target)||anchorEl.contains(ev.target))return;closeHelpCardPopover();};const onKey=(ev)=>{if(ev.key==='Escape')closeHelpCardPopover();};const onMove=()=>positionPop();document.addEventListener('pointerdown',onOutside,true);document.addEventListener('keydown',onKey,true);W.addEventListener('resize',onMove);W.addEventListener('scroll',onMove,true);const cleanup=()=>{document.removeEventListener('pointerdown',onOutside,true);document.removeEventListener('keydown',onKey,true);W.removeEventListener('resize',onMove);W.removeEventListener('scroll',onMove,true);};activeHelpPopover={anchorEl,popEl,cleanup};positionPop();}
function closeFloatingComboMenu(invokeOnClose=true){const cur=activeFloatingCombo;if(!cur)return;activeFloatingCombo=null;try{cur.cleanup();}catch(_){}
try{cur.menuEl.remove();}catch(_){}
if(invokeOnClose&&typeof cur.onClose==='function'){try{cur.onClose();}catch(_){}}}
function openFloatingComboMenu({anchorEl,wrapEl=null,options=[],selectedValue='',searchPlaceholder='输入关键词搜索...',emptyText='无匹配项',maxRender=120,onPick=null,onClose=null}){if(!anchorEl||!anchorEl.isConnected)return null;const hostWrap=wrapEl||anchorEl;const portal=ensurePortal();closeFloatingComboMenu(true);const menuEl=document.createElement('div');menuEl.className='lmh-float-combo-list';menuEl.innerHTML=`
      <div class="lmh-fc-head">
        <input type="search" class="lmh-fc-search" autocomplete="off" placeholder="${escHtml(searchPlaceholder)}">
        <button type="button" class="lmh-fc-clear" aria-label="清空搜索" hidden>×</button>
      </div>
      <div class="lmh-fc-items"></div>
    `;portal.appendChild(menuEl);const searchInp=menuEl.querySelector('.lmh-fc-search');const clearBtn=menuEl.querySelector('.lmh-fc-clear');const itemsBox=menuEl.querySelector('.lmh-fc-items');const positionMenu=()=>{if(!menuEl.isConnected)return;if(!anchorEl.isConnected){closeFloatingComboMenu(true);return;}
const vv=W.visualViewport;const vvTop=vv?vv.offsetTop:0,vvLeft=vv?vv.offsetLeft:0;const vvW=vv?vv.width:(W.innerWidth||375),vvH=vv?vv.height:(W.innerHeight||667);const searchFocused=document.activeElement===searchInp;const rect=anchorEl.getBoundingClientRect();if(!searchFocused&&((rect.width===0&&rect.height===0)||rect.bottom<vvTop-8||rect.top>vvTop+vvH+8)){closeFloatingComboMenu(true);return;}
const width=Math.min(vvW-16,Math.max(rect.width||220,200));const left=Math.max(vvLeft+8,Math.min(rect.left,vvLeft+vvW-width-8));const spaceBelow=Math.max(0,(vvTop+vvH)-rect.bottom-10);const spaceAbove=Math.max(0,rect.top-vvTop-10);menuEl.style.width=`${Math.round(width)}px`;menuEl.style.left=`${Math.round(left)}px`;if(searchFocused&&spaceBelow<140&&spaceAbove<140){menuEl.style.top=`${Math.round(vvTop+10)}px`;menuEl.style.maxHeight=`${Math.max(128,Math.floor(vvH-20))}px`;return;}
if(spaceBelow>=190||spaceBelow>=spaceAbove){const topPx=Math.max(vvTop+8,rect.bottom+4);menuEl.style.top=`${Math.round(topPx)}px`;menuEl.style.maxHeight=`${Math.min(280,Math.max(120,Math.floor((vvTop+vvH)-topPx-8)))}px`;}else{const maxH=Math.min(280,Math.max(120,Math.floor(spaceAbove)));const topPx=Math.max(vvTop+8,rect.top-maxH-4);menuEl.style.top=`${Math.round(topPx)}px`;menuEl.style.maxHeight=`${Math.min(maxH,Math.max(120,Math.floor(rect.top-topPx-4)))}px`;}};const renderOptions=(kw='')=>{clearBtn.hidden=!String(kw||'').trim();const qRaw=String(kw||'').trim().toLowerCase();const qTerms=qRaw?qRaw.split(/\s+/).filter(Boolean):[];const matched=(options||[]).filter((o)=>{if(!qTerms.length)return true;const hay=`${o.label||''} ${o.value||''}`.toLowerCase();return qTerms.every((t)=>hay.includes(t));});if(!matched.length){itemsBox.innerHTML=`<div class="lmh-combo-empty">${escHtml(emptyText)}</div>`;return;}
const shown=matched.slice(0,maxRender);itemsBox.innerHTML=shown.map((o,idx)=>`
        <button type="button" class="lmh-combo-item ${String(o.value)===String(selectedValue)?'is-selected':''}" data-fc-idx="${idx}" ${o.disabled?'disabled':''}>
          <span class="lmh-combo-item-name" title="${escHtml(o.label)}">${escHtml(o.label)}</span>
        </button>
      `).join('')+(matched.length>maxRender?`<div class="lmh-combo-hint">仅显示前 ${maxRender} 项（共 ${matched.length} 项），输入关键词筛选</div>`:'');itemsBox.querySelectorAll('.lmh-combo-item').forEach((btn)=>{btn.addEventListener('click',(ev)=>{ev.preventDefault();ev.stopPropagation();const opt=shown[Number(btn.dataset.fcIdx)];if(!opt||opt.disabled)return;closeFloatingComboMenu(false);onPick?.(opt);});});};bindSearchInputWithIme(searchInp,(val)=>{renderOptions(val);positionMenu();});clearBtn.onclick=(ev)=>{ev.preventDefault();ev.stopPropagation();searchInp.value='';renderOptions('');searchInp.focus();};searchInp.addEventListener('keydown',(ev)=>{if(ev.key==='Escape'){ev.preventDefault();ev.stopPropagation();closeFloatingComboMenu(true);}});const onOutsideDown=(ev)=>{const path=typeof ev.composedPath==='function'?ev.composedPath():[];if(path.includes(menuEl)||path.includes(hostWrap)||menuEl.contains(ev.target)||hostWrap.contains(ev.target))return;closeFloatingComboMenu(true);};const onScrollOrResize=(ev)=>{if(ev&&ev.target&&(ev.target===itemsBox||menuEl.contains(ev.target)))return;positionMenu();};document.addEventListener('pointerdown',onOutsideDown,true);W.addEventListener('resize',onScrollOrResize);W.addEventListener('scroll',onScrollOrResize,true);const vv=W.visualViewport;if(vv){vv.addEventListener('resize',onScrollOrResize);vv.addEventListener('scroll',onScrollOrResize);}
const cleanup=()=>{document.removeEventListener('pointerdown',onOutsideDown,true);W.removeEventListener('resize',onScrollOrResize);W.removeEventListener('scroll',onScrollOrResize,true);if(vv){vv.removeEventListener('resize',onScrollOrResize);vv.removeEventListener('scroll',onScrollOrResize);}};activeFloatingCombo={menuEl,cleanup,onClose};renderOptions('');positionMenu();if(!isTouchMobileViewport())setTimeout(()=>{if(menuEl.isConnected)searchInp.focus();},20);return activeFloatingCombo;}
function enhanceSelectToSearchCombo(selectEl,opts={}){if(!selectEl)return null;if(selectEl.__lmhComboApi&&selectEl.__lmhComboApi.wrapEl?.isConnected){selectEl.__lmhComboApi.sync();return selectEl.__lmhComboApi;}
const compact=Boolean(opts.compact);const placeholder=String(opts.placeholder||'选择或搜索...');const searchPlaceholder=String(opts.searchPlaceholder||'输入关键词搜索...');const emptyText=String(opts.emptyText||'无匹配项');selectEl.hidden=true;selectEl.style.display='none';const wrapEl=document.createElement('div');wrapEl.className=`lmh-scombo-wrap${compact?' is-compact':''}`;const btnEl=document.createElement('button');btnEl.type='button';btnEl.className='lmh-scombo-btn';btnEl.innerHTML='<span class="lmh-scombo-text"></span><span class="lmh-scombo-caret" aria-hidden="true">▾</span>';const textEl=btnEl.querySelector('.lmh-scombo-text');wrapEl.appendChild(btnEl);selectEl.insertAdjacentElement('afterend',wrapEl);let isOpen=false;const readOptions=()=>[...selectEl.options].map((o)=>({value:o.value,label:String(o.textContent||'').trim(),disabled:Boolean(o.disabled),}));const sync=()=>{const options=readOptions();const curVal=String(selectEl.value??'');const hit=options.find((o)=>String(o.value)===curVal);const displayLabel=hit?hit.label:placeholder;textEl.textContent=displayLabel||placeholder;btnEl.classList.toggle('is-placeholder',!hit);btnEl.classList.toggle('is-open',isOpen);btnEl.disabled=Boolean(selectEl.disabled);btnEl.title=displayLabel||placeholder;};const pickOption=(opt)=>{const prevVal=String(selectEl.value??'');const nextVal=String(opt.value??'');selectEl.value=nextVal;isOpen=false;sync();if(prevVal!==nextVal)selectEl.dispatchEvent(new Event('change',{bubbles:true}));};btnEl.addEventListener('click',(e)=>{e.preventDefault();e.stopPropagation();if(selectEl.disabled)return;if(isOpen){closeFloatingComboMenu(true);return;}
isOpen=true;btnEl.classList.add('is-open');openFloatingComboMenu({anchorEl:btnEl,wrapEl,options:readOptions(),selectedValue:selectEl.value,searchPlaceholder,emptyText,onPick:pickOption,onClose:()=>{isOpen=false;btnEl.classList.remove('is-open');},});});const api={sync,wrapEl,btnEl};selectEl.__lmhComboApi=api;selectEl.__syncCombo=sync;sync();return api;}
function openMaskTargetComboMenu({anchorEl,maskItem,onPick,onUnbind,onClose=null}){if(!anchorEl||!anchorEl.isConnected)return null;const portal=ensurePortal();closeFloatingComboMenu(true);const menuEl=document.createElement('div');menuEl.className='lmh-float-combo-list';menuEl.innerHTML=`
      <div class="lmh-fc-head">
        <input type="search" class="lmh-fc-search" autocomplete="off" placeholder="输入角色名、开场白名或作者搜索...">
        <button type="button" class="lmh-fc-clear" aria-label="清空搜索" hidden>×</button>
      </div>
      <div class="lmh-fc-items" style="gap:6px;padding:1px 0;"></div>
      <div class="lmh-tp-foot">
        <span id="lmh-tp-stats">读取中...</span>
        <button type="button" class="lmh-tp-foot-ref" id="lmh-tp-ref">${ico('refresh')}<span>刷新</span></button>
      </div>
    `;portal.appendChild(menuEl);const searchInp=menuEl.querySelector('.lmh-fc-search');const clearBtn=menuEl.querySelector('.lmh-fc-clear');const itemsBox=menuEl.querySelector('.lmh-fc-items');const statsEl=menuEl.querySelector('#lmh-tp-stats');const refBtn=menuEl.querySelector('#lmh-tp-ref');let kwCur='';let autoPullAborted=false;const loadingCids=new Set();const positionMenu=()=>{if(!menuEl.isConnected)return;if(!anchorEl.isConnected){closeFloatingComboMenu(true);return;}
const vv=W.visualViewport;const vvTop=vv?vv.offsetTop:0,vvLeft=vv?vv.offsetLeft:0;const vvW=vv?vv.width:(W.innerWidth||375),vvH=vv?vv.height:(W.innerHeight||667);const searchFocused=document.activeElement===searchInp;const rect=anchorEl.getBoundingClientRect();if(!searchFocused&&((rect.width===0&&rect.height===0)||rect.bottom<vvTop-8||rect.top>vvTop+vvH+8)){closeFloatingComboMenu(true);return;}
const width=Math.min(vvW-16,Math.max(rect.width||280,Math.min(372,vvW-24)));const left=Math.max(vvLeft+8,Math.min(rect.right-width,vvLeft+vvW-width-8));const spaceBelow=Math.max(0,(vvTop+vvH)-rect.bottom-10);const spaceAbove=Math.max(0,rect.top-vvTop-10);menuEl.style.width=`${Math.round(width)}px`;menuEl.style.left=`${Math.round(left)}px`;if(searchFocused&&spaceBelow<180&&spaceAbove<180){menuEl.style.top=`${Math.round(vvTop+10)}px`;menuEl.style.maxHeight=`${Math.max(150,Math.floor(vvH-20))}px`;return;}
const targetMaxH=Math.min(380,Math.max(160,Math.floor(vvH-24)));if(spaceBelow>=240||spaceBelow>=spaceAbove){const topPx=Math.max(vvTop+8,rect.bottom+4);menuEl.style.top=`${Math.round(topPx)}px`;menuEl.style.maxHeight=`${Math.min(targetMaxH,Math.max(140,Math.floor((vvTop+vvH)-topPx-8)))}px`;}else{const maxH=Math.min(targetMaxH,Math.max(140,Math.floor(spaceAbove)));const topPx=Math.max(vvTop+8,rect.top-maxH-4);menuEl.style.top=`${Math.round(topPx)}px`;menuEl.style.maxHeight=`${Math.min(maxH,Math.max(140,Math.floor(rect.top-topPx-4)))}px`;}};const getOrderedEntries=()=>{const ctx=getActiveStoryContext();const ctxCid=ctx?.characterId||'';const maskCid=maskItem?.characterId||'';const knownRoles=getAllKnownRolesForMasks();if(ctxCid&&!knownRoles.some((r)=>r.characterId===ctxCid)){knownRoles.unshift({characterId:ctxCid,name:`角色 ${ctxCid}`,avatar:'',storyId:ctx.storyId||'',author:''});}
let totalScCount=0;const entries=knownRoles.map((r)=>{const scRaw=Array.isArray(state.maskScenarioCache[r.characterId])?state.maskScenarioCache[r.characterId]:[];totalScCount+=scRaw.length;const scSorted=scRaw.slice().sort((a,b)=>{const aLive=Boolean(ctx?.storyId&&a.storyId===ctx.storyId);const bLive=Boolean(ctx?.storyId&&b.storyId===ctx.storyId);if(aLive!==bLive)return aLive?-1:1;const aSel=Boolean(maskItem?.characterId===r.characterId&&maskItem?.scenarioId&&a.id===maskItem.scenarioId);const bSel=Boolean(maskItem?.characterId===r.characterId&&maskItem?.scenarioId&&b.id===maskItem.scenarioId);if(aSel!==bSel)return aSel?-1:1;const aChat=Boolean(a.storyId),bChat=Boolean(b.storyId);if(aChat!==bChat)return aChat?-1:1;return 0;});const isLiveChatChar=Boolean(ctxCid&&r.characterId===ctxCid);const isMaskCurChar=Boolean(maskCid&&r.characterId===maskCid);const rank=isLiveChatChar?0:(isMaskCurChar?1:2);return{role:r,scenarios:scSorted,isLiveChatChar,isMaskCurChar,rank};}).sort((a,b)=>{if(a.rank!==b.rank)return a.rank-b.rank;const aHasSc=a.scenarios.length>0,bHasSc=b.scenarios.length>0;if(aHasSc!==bHasSc)return aHasSc?-1:1;return a.role.name.localeCompare(b.role.name,'zh-CN');});return{entries,totalRoles:knownRoles.length,totalScCount,ctx};};const renderList=()=>{if(!menuEl.isConnected)return;const prevScroll=itemsBox.scrollTop;const{entries,totalRoles,totalScCount,ctx}=getOrderedEntries();const qRaw=String(kwCur||'').trim();const qTerms=qRaw?qRaw.toLowerCase().split(/\s+/).filter(Boolean):[];clearBtn.hidden=!qRaw;const filtered=entries.filter(({role,scenarios})=>{if(!qTerms.length)return true;const scHay=scenarios.map((s)=>s.title).join(' ');const hay=`${role.name} ${role.author||''} ${scHay}`.toLowerCase();return qTerms.every((t)=>hay.includes(t));});if(statsEl)statsEl.textContent=`已存 ${totalRoles} 角色 · ${totalScCount} 开场白`;const shown=filtered.slice(0,60);const htmlParts=[];if(maskItem?.characterId&&!qRaw){htmlParts.push('<button type="button" class="lmh-tp-unbind-btn" data-tp-unbind="1">↩ 移回面具暂存处（未分类）</button>');}
if(!shown.length){htmlParts.push('<div class="lmh-combo-empty">无匹配角色或开场白</div>');}else{for(const{role,scenarios,isLiveChatChar,isMaskCurChar}of shown){const cid=role.characterId;const isPinned=isLiveChatChar||isMaskCurChar;const isRoleCommonSel=Boolean(maskItem?.characterId===cid&&!maskItem?.scenarioId);const isLoading=loadingCids.has(cid)||state.maskLoadingChars.has(cid);const visibleScenarios=qTerms.length?(scenarios.filter((s)=>qTerms.every((t)=>`${role.name} ${role.author||''} ${s.title}`.toLowerCase().includes(t))).length?scenarios.filter((s)=>qTerms.every((t)=>`${role.name} ${role.author||''} ${s.title}`.toLowerCase().includes(t))):scenarios):scenarios;const badgeHtml=isLiveChatChar?'<span class="lmh-tp-live-badge">当前角色</span>':(isMaskCurChar?'<span class="lmh-tp-live-badge">当前分组</span>':'');htmlParts.push(`
            <div class="lmh-tp-group ${isPinned?'is-current':''}">
              ${badgeHtml}
              <div class="lmh-tp-char-row ${isRoleCommonSel?'is-selected':''}" data-tp-role="${escHtml(cid)}" data-tp-rname="${escHtml(role.name)}" title="点击归入「${escHtml(role.name)}（通用）」">
                ${role.avatar?`<img class="lmh-tp-av" src="${escHtml(role.avatar)}" loading="lazy">`:`<div class="lmh-tp-av-ph">${escHtml(String(role.name||'?').slice(0,1))}</div>`}
                <div class="lmh-tp-char-info">
                  <span class="lmh-tp-char-name">${escHtml(role.name)}</span>
                  ${role.author?`<span class="lmh-tp-char-sub">作者：${escHtml(role.author)}</span>`:''}
                </div>
                <div class="lmh-tp-char-ops">
                  ${(!cid.startsWith('grp_')&&!Array.isArray(state.maskScenarioCache[cid])&&!isLoading)?`<button type="button" class="lmh-tp-pull" data-tp-pull="${escHtml(cid)}" title="按需拉取该角色的开场白列表">读开场白</button>`:`<span class="lmh-tp-cnt">${isLoading?'读取中...':(scenarios.length?`${scenarios.length} 开场白`:'通用')}</span>`}
                </div>
              </div>
              ${visibleScenarios.length?`
                <div class="lmh-tp-sc-list">
                  ${visibleScenarios.map((sc)=>{const isCurSc=Boolean(ctx?.storyId&&sc.storyId===ctx.storyId);const isScSel=Boolean(maskItem?.characterId===cid&&maskItem?.scenarioId===sc.id);return`
                      <button type="button" class="lmh-tp-sc-btn ${isScSel?'is-selected':''}" data-tp-sc="1" data-cid="${escHtml(cid)}" data-rname="${escHtml(role.name)}" data-scid="${escHtml(sc.id)}" data-sctitle="${escHtml(sc.title)}">
                        <span class="lmh-tp-sc-name" title="${escHtml(sc.title)}">${escHtml(sc.title)}</span>
                        ${isCurSc?'<span class="lmh-tp-cur-pill">当前开场白</span>':(sc.storyId?'<span class="lmh-tp-chat-dot">已聊</span>':'')}
                      </button>
                    `;}).join('')}
                </div>
              `:''}
            </div>
          `);}
if(filtered.length>60){htmlParts.push(`<div class="lmh-combo-hint">仅显示前 60 个角色（共 ${filtered.length} 个），输入关键词精准筛选</div>`);}}
if(qRaw&&!entries.some((e)=>e.role.name.toLowerCase()===qRaw.toLowerCase())){htmlParts.push(`<button type="button" class="lmh-tp-unbind-btn" data-tp-custom="${escHtml(qRaw)}">+ 新建自定义角色分组「${escHtml(qRaw)}」</button>`);}
itemsBox.innerHTML=htmlParts.join('');itemsBox.scrollTop=prevScroll;itemsBox.querySelector('[data-tp-unbind]')?.addEventListener('click',(ev)=>{ev.preventDefault();ev.stopPropagation();closeFloatingComboMenu(false);onUnbind?.();});itemsBox.querySelector('[data-tp-custom]')?.addEventListener('click',(ev)=>{ev.preventDefault();ev.stopPropagation();const cname=ev.currentTarget.dataset.tpCustom||'';if(!cname)return;closeFloatingComboMenu(false);onPick?.({characterId:`grp_${cname}`,characterName:cname,scenarioId:'',scenarioTitle:''});});itemsBox.querySelectorAll('[data-tp-pull]').forEach((btn)=>{btn.addEventListener('click',async(ev)=>{ev.preventDefault();ev.stopPropagation();const cid=btn.dataset.tpPull||'';if(!cid||loadingCids.has(cid))return;loadingCids.add(cid);renderList();try{await ensureMaskRoleScenariosLoaded(cid,false);}finally{loadingCids.delete(cid);if(menuEl.isConnected&&!autoPullAborted){renderList();positionMenu();}}});});itemsBox.querySelectorAll('[data-tp-role]').forEach((row)=>{row.addEventListener('click',(ev)=>{if(ev.target.closest('[data-tp-pull]'))return;ev.preventDefault();ev.stopPropagation();closeFloatingComboMenu(false);onPick?.({characterId:row.dataset.tpRole||'',characterName:row.dataset.tpRname||'',scenarioId:'',scenarioTitle:'',});});});itemsBox.querySelectorAll('[data-tp-sc]').forEach((btn)=>{btn.addEventListener('click',(ev)=>{ev.preventDefault();ev.stopPropagation();closeFloatingComboMenu(false);onPick?.({characterId:btn.dataset.cid||'',characterName:btn.dataset.rname||'',scenarioId:btn.dataset.scid||'',scenarioTitle:btn.dataset.sctitle||'',});});});};const autoLoadAllMissingScenarios=async()=>{const liveCtx=getActiveStoryContext();const targetCid=liveCtx?.characterId||'';if(!targetCid||targetCid.startsWith('grp_')||Array.isArray(state.maskScenarioCache[targetCid]))return;if(autoPullAborted||!menuEl.isConnected)return;loadingCids.add(targetCid);renderList();try{await ensureMaskRoleScenariosLoaded(targetCid,false);}finally{loadingCids.delete(targetCid);if(menuEl.isConnected&&!autoPullAborted){renderList();positionMenu();}}};bindSearchInputWithIme(searchInp,(val)=>{kwCur=val;renderList();positionMenu();});clearBtn.onclick=(ev)=>{ev.preventDefault();ev.stopPropagation();kwCur='';searchInp.value='';renderList();positionMenu();searchInp.focus();};refBtn.onclick=async(ev)=>{ev.preventDefault();ev.stopPropagation();if(isAntiBotCooldownActive()){showPortalToast(`安全冷却中（剩余 ${getAntiBotCooldownLeftSec()} 秒），请稍候再刷新`,'warn');return;}
refBtn.disabled=true;try{await fetchMaskRoleCatalogIndependent();const liveCtx=getActiveStoryContext();if(liveCtx?.characterId&&!liveCtx.characterId.startsWith('grp_')&&!autoPullAborted&&menuEl.isConnected){await ensureMaskRoleScenariosLoaded(liveCtx.characterId,true);}
if(menuEl.isConnected){renderList();positionMenu();}}finally{if(refBtn.isConnected)refBtn.disabled=false;}};searchInp.addEventListener('keydown',(ev)=>{if(ev.key==='Escape'){ev.preventDefault();ev.stopPropagation();closeFloatingComboMenu(true);}});const onOutsideDown=(ev)=>{const path=typeof ev.composedPath==='function'?ev.composedPath():[];if(path.includes(menuEl)||path.includes(anchorEl)||menuEl.contains(ev.target)||anchorEl.contains(ev.target))return;closeFloatingComboMenu(true);};const onScrollOrResize=(ev)=>{if(ev&&ev.target&&(ev.target===itemsBox||menuEl.contains(ev.target)))return;positionMenu();};document.addEventListener('pointerdown',onOutsideDown,true);W.addEventListener('resize',onScrollOrResize);W.addEventListener('scroll',onScrollOrResize,true);const vv=W.visualViewport;if(vv){vv.addEventListener('resize',onScrollOrResize);vv.addEventListener('scroll',onScrollOrResize);}
const cleanup=()=>{autoPullAborted=true;document.removeEventListener('pointerdown',onOutsideDown,true);W.removeEventListener('resize',onScrollOrResize);W.removeEventListener('scroll',onScrollOrResize,true);if(vv){vv.removeEventListener('resize',onScrollOrResize);vv.removeEventListener('scroll',onScrollOrResize);}};activeFloatingCombo={menuEl,cleanup,onClose};renderList();positionMenu();if(!isTouchMobileViewport())setTimeout(()=>{if(menuEl.isConnected)searchInp.focus();},20);void autoLoadAllMissingScenarios();return activeFloatingCombo;}
function bindModalCloseGuard(mask,getSnapFn){let initialSnap=getSnapFn();const tryClose=()=>{closeFloatingComboMenu(true);if(getSnapFn()!==initialSnap){if(!W.confirm('当前内容尚未保存，确定放弃修改并关闭吗？'))return false;}
mask.remove();return true;};mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>{tryClose();};});return{tryClose,resetBaseline:()=>{initialSnap=getSnapFn();},};}
function openPortalExpandedTextareaModal({title='放大编辑',initialValue='',maxLength=0,showTokens=false,placeholder='',onApply}){const portal=ensurePortal();portal.querySelector('.lmh-mask.exp-ta-m')?.remove();const mask=document.createElement('div');mask.className='lmh-mask exp-ta-m';mask.style.zIndex='2147483647';const fmtCounter=(v)=>{const len=String(v||'').length;if(showTokens)return`约 ${estimateTokens(v)} tok · ${len} 字`;return maxLength>0?`${len} / ${maxLength}`:`${len} 字`;};mask.innerHTML=`
      <div class="lmh-dialog" style="width:min(560px,96vw);height:min(78dvh,580px);">
        <div class="lmh-d-head">
          <span>${escHtml(title)}</span>
          <span style="display:inline-flex;align-items:center;gap:8px;">
            <span id="eta-cnt" style="font-size:11px;color:#557CAB;font-weight:750;">${escHtml(fmtCounter(initialValue))}</span>
            <button type="button" class="lmh-d-close" data-x>${ico('close')}</button>
          </span>
        </div>
        <textarea class="lmh-d-textarea" id="eta-ta" ${maxLength>0?`maxlength="${maxLength}"`:''} placeholder="${escHtml(placeholder)}" style="flex:1;min-height:220px;resize:none;padding:10px 12px;">${escHtml(initialValue||'')}</textarea>
        <div style="display:flex;justify-content:flex-end;gap:7px;">
          <button type="button" class="lmh-d-btn" data-x>取消</button>
          <button type="button" class="lmh-d-btn primary" id="eta-ok">确认应用</button>
        </div>
      </div>
    `;portal.appendChild(mask);const ta=mask.querySelector('#eta-ta'),cntEl=mask.querySelector('#eta-cnt');ta.oninput=()=>{cntEl.textContent=fmtCounter(ta.value);};bindModalCloseGuard(mask,()=>ta.value);mask.querySelector('#eta-ok').onclick=()=>{const val=ta.value;mask.remove();onApply?.(val);};setTimeout(()=>{ta.focus();},30);}
function triggerCardStarAnim(cid){const k=String(cid||'').trim();if(!k)return;state.starAnimIds.add(k);setTimeout(()=>{state.starAnimIds.delete(k);},720);}
function renderStarSparksHtml(){const sp='<svg viewBox="0 0 16 16"><path d="M8 0.6 L9.6 6.4 L15.4 8 L9.6 9.6 L8 15.4 L6.4 9.6 L0.6 8 L6.4 6.4 Z"/></svg>';return`<span class="lmh-star-sparks" aria-hidden="true"><i style="--sx:-11px;--sy:-10px;">${sp}</i><i style="--sx:11px;--sy:-9px;animation-delay:0.06s;">${sp}</i><i style="--sx:0px;--sy:12px;animation-delay:0.1s;">${sp}</i></span>`;}
function escAttrSel(v){return String(v??'').replace(/["\\]/g,'\\$&');}
function pinListAnchor(attrName,attrVal){if(!listEl)return;const el=listEl.querySelector(`[${attrName}="${escAttrSel(attrVal)}"]`);if(!el)return;const offsetTop=el.getBoundingClientRect().top-listEl.getBoundingClientRect().top;pendingListAnchor={attrName,attrVal:String(attrVal),offsetTop,ts:Date.now()};}
function restoreListAnchor(){if(!pendingListAnchor||!listEl||Date.now()-pendingListAnchor.ts>2500){pendingListAnchor=null;return;}
const{attrName,attrVal,offsetTop}=pendingListAnchor;pendingListAnchor=null;const nextEl=listEl.querySelector(`[${attrName}="${escAttrSel(attrVal)}"]`);if(!nextEl)return;const curOffset=nextEl.getBoundingClientRect().top-listEl.getBoundingClientRect().top;listEl.scrollTop+=(curOffset-offsetTop);}
function bindSearchInputWithIme(inpEl,onFilter){if(!inpEl)return;let composing=false;inpEl.addEventListener('compositionstart',()=>{composing=true;});inpEl.addEventListener('compositionend',()=>{composing=false;onFilter(inpEl.value);});inpEl.addEventListener('input',()=>{if(!composing)onFilter(inpEl.value);});}
function showPortalToast(msg,tone='info',duration=2800){const portal=ensurePortal();clearTimeout(portalToastTimer);clearTimeout(portalToastRemoveTimer);portal.querySelectorAll('.lmh-p-toast').forEach((n)=>n.remove());const stay=Math.max(1600,Number(duration)||2800);const t=document.createElement('div');t.className=`lmh-p-toast ${tone==='warn'?'warn':(tone==='err'?'err':'')}`;t.style.setProperty('--lmh-pt-dur',`${stay}ms`);const ringSvg='<svg class="lmh-p-toast-ring" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-opacity="0.22" stroke-width="1.4"/><circle class="lmh-p-toast-ring-arc" cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="31.42" stroke-dashoffset="0" transform="rotate(-90 7 7)"/></svg>';t.innerHTML=`<div class="lmh-p-toast-inner">${ringSvg}<span>${escHtml(String(msg||''))}</span></div>`;portal.appendChild(t);void t.offsetWidth;requestAnimationFrame(()=>requestAnimationFrame(()=>{if(t.isConnected)t.classList.add('show','sheen');}));portalToastTimer=setTimeout(()=>{t.classList.remove('show','sheen');portalToastRemoveTimer=setTimeout(()=>{try{t.remove();}catch(_){}},460);},stay);}
const showToast=(msg,tone='info')=>showPortalToast(msg,tone);function stopBgHintCountdown(){if(bgHintTimer){clearTimeout(bgHintTimer);bgHintTimer=0;}
if(bgHintEl)bgHintEl.classList.add('is-hidden');}
function startBgHintOnce(){if(!bgHintEl||bgHintShownForRun)return;bgHintShownForRun=true;clearTimeout(bgHintTimer);bgHintEl.classList.remove('is-hidden');bgHintTimer=setTimeout(()=>{bgHintTimer=0;bgHintEl?.classList.add('is-hidden');},3000);}
function stopStatusCountdown(){if(statusAstroRaf){cancelAnimationFrame(statusAstroRaf);statusAstroRaf=0;}
if(statusFadeWatchdog){clearInterval(statusFadeWatchdog);statusFadeWatchdog=0;}
statusAstroRemain=0;statusAstroPaused=false;statusWrapEl?.classList.remove('is-paused');if(statusAstroEl)statusAstroEl.hidden=true;}
function cancelProgressFinishTimer(){if(progressFinishTimer){clearTimeout(progressFinishTimer);progressFinishTimer=0;}}
function hideProgressTrackNow(){if(progressTrackEl){progressTrackEl.hidden=true;progressTrackEl.classList.remove('has-pct','is-running','is-done');}
if(progressFillEl)progressFillEl.style.width='0%';state.progressPct=0;hadProgressDuringRun=false;}
function startStatusCountdown(durationMs=3000){cancelProgressFinishTimer();stopStatusCountdown();if(hasActiveBackgroundTask()||!statusWrapEl||!statusAstroEl)return;hideProgressTrackNow();const dur=Number(durationMs)>0?Number(durationMs):3000;statusAstroDuration=dur;statusAstroRemain=dur;statusAstroLastTick=Date.now();statusAstroEl.hidden=false;statusAstroEl.title=`${Math.round(dur/1000)} 秒后自动收起（悬停可暂停）`;if(statusAstroRingEl)statusAstroRingEl.setAttribute('stroke-dashoffset','0');if(statusAstroNumEl)statusAstroNumEl.textContent=String(Math.max(1,Math.ceil(dur/1000)));const advance=()=>{if(hasActiveBackgroundTask()){stopStatusCountdown();return false;}
const now=Date.now();if(!statusAstroPaused){const dt=Math.min(250,Math.max(0,now-statusAstroLastTick));statusAstroRemain=Math.max(0,statusAstroRemain-dt);}
statusAstroLastTick=now;const frac=statusAstroRemain/Math.max(1,statusAstroDuration);if(statusAstroRingEl)statusAstroRingEl.setAttribute('stroke-dashoffset',String((ASTRO_RING_CIRC*(1-frac)).toFixed(2)));if(statusAstroNumEl)statusAstroNumEl.textContent=String(Math.max(1,Math.ceil(statusAstroRemain/1000)));if(statusAstroRemain<=0){stopStatusCountdown();if(statusWrapEl&&!hasActiveBackgroundTask())statusWrapEl.classList.add('is-hidden');return false;}
return true;};const step=()=>{if(advance())statusAstroRaf=requestAnimationFrame(step);};statusAstroRaf=requestAnimationFrame(step);statusFadeWatchdog=setInterval(()=>{if(!statusAstroRaf){clearInterval(statusFadeWatchdog);statusFadeWatchdog=0;return;}
if(!advance()){clearInterval(statusFadeWatchdog);statusFadeWatchdog=0;}},260);}
function syncBackgroundUI(){const running=hasActiveBackgroundTask();if(bgStopBtnEl){bgStopBtnEl.hidden=!running;if(running&&!antiBotGuard.batchAbortRequested){bgStopBtnEl.disabled=false;bgStopBtnEl.textContent='停止';}}
if(fab){fab.classList.toggle('is-bg-running',running);fab.title=running?`${SCRIPT_NAME}（后台任务运行中，点击展开）`:`${SCRIPT_NAME}（可拖动，靠边自动吸附）`;}
if(running&&!wasBgRunning){cancelProgressFinishTimer();bgHintShownForRun=false;stopStatusCountdown();hideProgressTrackNow();}else if(running){cancelProgressFinishTimer();stopStatusCountdown();if(progressTrackEl){const showTrack=state.progressPct>0;progressTrackEl.hidden=!showTrack;if(showTrack)progressTrackEl.classList.add('is-running');}}
if(!running){const progressStillVisible=Boolean(progressTrackEl&&!progressTrackEl.hidden);const statusStuckVisible=Boolean(statusWrapEl&&!statusWrapEl.classList.contains('is-hidden')&&!statusAstroRaf&&!progressFinishTimer);if(wasBgRunning){stopBgHintCountdown();bgHintShownForRun=false;triggerFabStarBurst();const dur=pendingStatusDurationMs||3000;pendingStatusDurationMs=3000;if(hadProgressDuringRun&&progressTrackEl&&progressFillEl){progressTrackEl.hidden=false;progressTrackEl.classList.remove('is-running');progressTrackEl.classList.add('has-pct','is-done');progressFillEl.style.width='100%';state.progressPct=100;cancelProgressFinishTimer();progressFinishTimer=setTimeout(()=>{progressFinishTimer=0;if(!hasActiveBackgroundTask())startStatusCountdown(pendingStatusDurationMs||dur);},420);}else{hideProgressTrackNow();if(statusWrapEl&&!statusWrapEl.classList.contains('is-hidden'))startStatusCountdown(dur);}}else if((progressStillVisible||statusStuckVisible)&&!progressFinishTimer){const dur=pendingStatusDurationMs||3000;pendingStatusDurationMs=3000;stopBgHintCountdown();bgHintShownForRun=false;hideProgressTrackNow();if(statusWrapEl&&!statusWrapEl.classList.contains('is-hidden'))startStatusCountdown(dur);}}
wasBgRunning=running;}
function setStatus(text,tone='info',durationMs=3000){state.statusText=String(text||'');state.statusTone=tone;const dur=Number(durationMs)>0?Number(durationMs):3000;pendingStatusDurationMs=dur;if(!statusWrapEl||!statusEl||!statusTextEl)return;statusWrapEl.classList.remove('is-hidden');statusEl.className=`lmh-status-line ${tone}`;statusTextEl.textContent=state.statusText;if(hasActiveBackgroundTask()){syncBackgroundUI();stopStatusCountdown();startBgHintOnce();}else if(progressFinishTimer){pendingStatusDurationMs=dur;}else{pendingStatusDurationMs=3000;startStatusCountdown(dur);}}
function setProgress(_label,pct){const p=Math.max(0,Math.min(100,Number(pct||0)));state.progressPct=p;if(!progressFillEl||!progressTrackEl||!hasActiveBackgroundTask())return;if(p>0){hadProgressDuringRun=true;progressTrackEl.hidden=false;progressTrackEl.classList.add('has-pct','is-running');progressTrackEl.classList.remove('is-done');progressFillEl.style.width=`${p}%`;}else{progressTrackEl.hidden=true;progressTrackEl.classList.remove('has-pct','is-running','is-done');progressFillEl.style.width='0%';}
if(statusWrapEl)statusWrapEl.classList.remove('is-hidden');syncBackgroundUI();}
function navigateTo(viewName){closeHelpCardPopover();panel?.querySelector('.lm-guide-float')?.remove();panel?.querySelectorAll('.lmh-panel-mask').forEach((m)=>m.remove());state.view=viewName||'home';if(state.view==='masks'&&authToken&&!state.wbList.length){void syncAllWorldbooks(true);}
if(state.view==='worldbook'&&!state.wbList.length&&authToken)void syncAllWorldbooks(true);if(state.view==='plaza'){enterPlazaViewAutoRun();return;}
renderAll();}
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
            ${fmtCoinsAligned(b.copper,b.silver,b.gold,activeCols)}
          </div>
          <div class="lm-gf-rows">
            ${b.models.length?b.models.map((m)=>`
              <div class="lm-gf-row">
                <span class="lm-gf-mname">${escHtml(m.name)}<span class="lm-gf-mcnt">×${m.count}</span></span>
                ${fmtCoinsAligned(m.copper,m.silver,m.gold,activeCols)}
              </div>
            `).join(''):'<div style="color:#9BA4B0;">暂无消耗记录</div>'}
          </div>
        </div>
      `;};void Promise.all([apiGetWalletInfo(useTok).then(parseWalletFromApi).catch(()=>wInit),fetchLmBillSummary(8,useTok)]).then(([freshW,summary])=>{if(!card.isConnected)return;const bar=card.querySelector('#lm-gf-bal');if(bar){bar.innerHTML=freshW?`<span>当前剩余：<span class="lmh-coin-copper">铜 ${freshW.copper}/${freshW.copperLimit}</span> · <span class="lmh-coin-silver">银 ${formatCompactNum(freshW.silver)}</span> · <span class="lmh-coin-gold">金 ${formatCompactNum(freshW.gold)}</span></span><span style="font-size:10px;color:#788EA8;font-weight:650;">${escHtml(summary.updatedTime)}</span>`:`<span>账单已更新</span><span style="font-size:10px;color:#788EA8;">${escHtml(summary.updatedTime)}</span>`;}
const body=card.querySelector('#lm-gf-body');if(body)body.innerHTML=renderSec(summary.today,'今日消耗')+renderSec(summary.yesterday,'昨日消耗总计');remain=totalMs;}).catch((err)=>{if(!card.isConnected)return;const bar=card.querySelector('#lm-gf-bal');if(bar)bar.innerHTML='<span style="color:#B85265;">账单读取失败</span>';const body=card.querySelector('#lm-gf-body');if(body)body.innerHTML=`<div class="lm-gf-loading" style="color:#B85265;">读取失败：${escHtml(err?.message||err)}</div>`;});}
function openAccountEditorModal(existing=null){const portal=ensurePortal();portal.querySelector('.lmh-mask.acc-ed')?.remove();const mask=document.createElement('div');mask.className='lmh-mask acc-ed';mask.innerHTML=`
      <div class="lmh-dialog" style="width:min(410px,94vw);">
        <div class="lmh-d-head"><span>${existing?'编辑账号备注':'添加账号'}</span><button type="button" class="lmh-d-close" data-x>${ico('close')}</button></div>
        <div><label class="lmh-d-lbl">账号备注</label><input type="text" class="lmh-d-input" id="aa-lbl" value="${escHtml(existing?.label||'')}" placeholder="例如：主号 / 小号1"></div>
        ${existing?'':`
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
          ${existing?'<span></span>':'<button type="button" class="lmh-d-btn" id="aa-cur">保存当前登录号</button>'}
          <div style="display:inline-flex;gap:6px;">
            <button type="button" class="lmh-d-btn" data-x>取消</button>
            <button type="button" class="lmh-d-btn primary" id="aa-ok">${existing?'保存':'验证并保存'}</button>
          </div>
        </div>
      </div>
    `;portal.appendChild(mask);bindModalCloseGuard(mask,()=>JSON.stringify({lbl:mask.querySelector('#aa-lbl')?.value||'',em:mask.querySelector('#aa-em')?.value||'',pw:mask.querySelector('#aa-pw')?.value||'',}));mask.querySelector('#aa-pw-eye')?.addEventListener('click',(ev)=>{const inp=mask.querySelector('#aa-pw'),btn=ev.currentTarget;if(!inp)return;const show=inp.type==='password';inp.type=show?'text':'password';btn.innerHTML=ico(show?'eyeOff':'eye');});mask.querySelector('#aa-cur')?.addEventListener('click',async()=>{const lbl=mask.querySelector('#aa-lbl').value;mask.remove();await saveCurrentAccountToVault(lbl);});mask.querySelector('#aa-ok').onclick=async(ev)=>{const btn=ev.currentTarget;const lbl=String(mask.querySelector('#aa-lbl').value||'').trim();if(existing){if(lbl)existing.label=lbl;await saveAllStateNow();mask.remove();renderAll();return;}
const em=mask.querySelector('#aa-em').value,pw=mask.querySelector('#aa-pw').value;btn.disabled=true;btn.textContent='验证中...';try{const rec=await addAccountByEmailPassword(em,pw,lbl);mask.remove();showPortalToast(`已保存账号「${rec.label}」`,'ok');renderAll();}catch(err){btn.disabled=false;btn.textContent='验证并保存';showPortalToast(`验证失败：${err?.message||err}`,'err');}};}
function openMaskEditorModal(existing=null,isShared=false,defaultCid='',defaultScId='',defaultScTitle=''){const portal=ensurePortal();portal.querySelector('.lmh-mask.mk-ed')?.remove();const isEdit=Boolean(existing);const knownRoles=getAllKnownRolesForMasks();const initCid=existing?(existing.characterId||''):(isShared?'':defaultCid);const initScId=existing?(existing.scenarioId||''):(isShared?'':defaultScId);const initWbNo=existing?String(existing.worldbookNo||'').trim():'';const mask=document.createElement('div');mask.className='lmh-mask mk-ed';mask.innerHTML=`
      <div class="lmh-dialog">
        <div class="lmh-d-head"><span>${isShared?(isEdit?'编辑共享母本':'新建共享母本'):(isEdit?'编辑人设面具':'新建人设面具')}</span><button type="button" class="lmh-d-close" data-x>${ico('close')}</button></div>
        ${isShared?'':`
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <div>
              <label class="lmh-d-lbl">归属角色</label>
              <select class="lmh-d-select" id="me-role">
                <option value="">面具暂存处（未分类）</option>
                ${knownRoles.map((r)=>`<option value="${escHtml(r.characterId)}" ${r.characterId===initCid?'selected':''}>${escHtml(r.name)}</option>`).join('')}
                <option value="__custom__">+ 手动输入角色名...</option>
              </select>
            </div>
            <div id="me-sc-box" ${initCid&&initCid!=='__custom__'?'':'hidden'}>
              <label class="lmh-d-lbl">归属开场白（时刻）</label>
              <select class="lmh-d-select" id="me-sc">
                <option value="">角色通用（不限开场白）</option>
              </select>
            </div>
          </div>
          <input type="text" class="lmh-d-input" id="me-custom-role" placeholder="输入角色名作为分组名称" hidden>
        `}
        <div>
          <label class="lmh-d-lbl">关联世界书<span class="lmh-d-sub">应用该人设时同步切换</span></label>
          <select class="lmh-d-select" id="me-wb">
            <option value="">不绑定世界书</option>
            ${state.wbList.map((w)=>`<option value="${escHtml(w.wbNo)}" ${String(w.wbNo)===initWbNo?'selected':''}>${escHtml(w.name)}</option>`).join('')}
            ${initWbNo&&!state.wbList.some((w)=>String(w.wbNo)===initWbNo)?`<option value="${escHtml(initWbNo)}" selected>${escHtml(existing?.worldbookName||`世界书 ${initWbNo.slice(-6)}`)}</option>`:''}
          </select>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div><label class="lmh-d-lbl">称呼 *</label><input type="text" class="lmh-d-input" id="me-app" maxlength="60" value="${escHtml(existing?.appellation||'')}" placeholder="例如：乔壹"></div>
          <div><label class="lmh-d-lbl">性别</label><select class="lmh-d-select" id="me-g"><option value="0" ${(existing?.gender??0)===0?'selected':''}>女</option><option value="1" ${existing?.gender===1?'selected':''}>男</option><option value="2" ${existing?.gender===2?'selected':''}>其他</option></select></div>
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;"><label class="lmh-d-lbl">身份认知（限 2000 字）</label><span id="me-dc" style="font-size:10.5px;color:#557CAB;font-weight:750;">${(existing?.identityDesc||'').length} / 2000</span></div>
          <div class="lmh-ta-wrap">
            <textarea class="lmh-d-textarea" id="me-desc" rows="7" maxlength="2000">${escHtml(existing?.identityDesc||'')}</textarea>
            <button type="button" class="lmh-ta-exp-btn" id="me-desc-exp" title="放大编辑身份认知">${ico('expandTa')}</button>
          </div>
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;"><label class="lmh-d-lbl">备注（限 30 字）</label><span id="me-rc" style="font-size:10.5px;color:#557CAB;font-weight:750;">${(existing?.remark||'').length} / 30</span></div>
          <input type="text" class="lmh-d-input" id="me-rem" maxlength="30" value="${escHtml(existing?.remark||'')}">
        </div>
        <div style="display:flex;justify-content:flex-end;gap:7px;">
          <button type="button" class="lmh-d-btn" data-x>取消</button>
          <button type="button" class="lmh-d-btn primary" id="me-save">保存</button>
        </div>
      </div>
    `;portal.appendChild(mask);const dEl=mask.querySelector('#me-desc'),rEl=mask.querySelector('#me-rem'),roleSel=mask.querySelector('#me-role'),custInp=mask.querySelector('#me-custom-role'),scBox=mask.querySelector('#me-sc-box'),scSel=mask.querySelector('#me-sc'),wbSel=mask.querySelector('#me-wb');dEl.oninput=()=>{mask.querySelector('#me-dc').textContent=`${dEl.value.length} / 2000`;};rEl.oninput=()=>{mask.querySelector('#me-rc').textContent=`${rEl.value.length} / 30`;};let loadedScList=[];const refreshScSelect=async(cid,selectId='')=>{if(!scBox||!scSel)return;if(!cid||cid==='__custom__'||cid.startsWith('grp_')){scBox.hidden=true;loadedScList=[];return;}
scBox.hidden=false;scSel.innerHTML='<option value="">正在读取开场白...</option>';const arr=await ensureMaskRoleScenariosLoaded(cid,false);loadedScList=arr;if(!mask.isConnected)return;const opts=['<option value="">角色通用（不限开场白）</option>'];arr.forEach((sc)=>opts.push(`<option value="${escHtml(sc.id)}" ${sc.id===selectId?'selected':''}>${escHtml(sc.title)}</option>`));if(selectId&&!arr.some((x)=>x.id===selectId)){opts.push(`<option value="${escHtml(selectId)}" selected>${escHtml(existing?.scenarioTitle||defaultScTitle||`开场白 ${selectId}`)}</option>`);}
scSel.innerHTML=opts.join('');scSel.__syncCombo?.();if(selectId===initScId)guard.resetBaseline();};if(wbSel)enhanceSelectToSearchCombo(wbSel,{placeholder:'搜索或选择关联世界书...',emptyText:'无匹配世界书'});if(roleSel)enhanceSelectToSearchCombo(roleSel,{placeholder:'搜索或选择归属角色...',emptyText:'无匹配角色'});if(scSel)enhanceSelectToSearchCombo(scSel,{placeholder:'搜索或选择开场白...',emptyText:'无匹配开场白'});const getMaskFormSnap=()=>JSON.stringify({wb:wbSel?.value||'',role:roleSel?.value||'',sc:scSel?.value||'',cust:custInp?.value||'',app:mask.querySelector('#me-app')?.value||'',g:mask.querySelector('#me-g')?.value||'0',desc:dEl.value||'',rem:rEl.value||'',});const guard=bindModalCloseGuard(mask,getMaskFormSnap);mask.querySelector('#me-desc-exp')?.addEventListener('click',()=>{openPortalExpandedTextareaModal({title:'放大编辑 · 身份认知（限 2000 字）',initialValue:dEl.value,maxLength:2000,placeholder:'输入身份认知内容...',onApply:(val)=>{dEl.value=String(val||'').slice(0,2000);mask.querySelector('#me-dc').textContent=`${dEl.value.length} / 2000`;},});});if(!isShared&&initCid)void refreshScSelect(initCid,initScId);roleSel?.addEventListener('change',()=>{if(custInp)custInp.hidden=roleSel.value!=='__custom__';void refreshScSelect(roleSel.value,'');});mask.querySelector('#me-save').onclick=async()=>{const app=String(mask.querySelector('#me-app').value||'').trim();if(!app){showPortalToast('请填写称呼','warn');return;}
const gender=Number(mask.querySelector('#me-g').value||0),desc=String(dEl.value||'').slice(0,2000),rem=String(rEl.value||'').trim().slice(0,30);let cid='',cname='',scId='',scTitle='';if(!isShared&&roleSel){if(roleSel.value==='__custom__'){const customName=String(custInp?.value||'').trim();if(customName){cid=`grp_${customName}`;cname=customName;}}else if(roleSel.value){cid=roleSel.value;cname=knownRoles.find((r)=>r.characterId===cid)?.name||`角色 ${cid}`;if(scSel&&scSel.value){scId=scSel.value;scTitle=loadedScList.find((x)=>x.id===scId)?.title||(scId===initScId?(existing?.scenarioTitle||defaultScTitle):'')||`开场白 ${scId}`;}}}
const selWbNo=String(wbSel?.value||'').trim();const selWbName=selWbNo?(state.wbList.find((w)=>String(w.wbNo)===selWbNo)?.name||existing?.worldbookName||''):'';const arr=isShared?state.maskSharedLibrary:state.maskLibrary;if(isEdit){const contentChanged=existing.appellation!==app||existing.gender!==gender||existing.identityDesc!==desc||existing.remark!==rem;Object.assign(existing,{appellation:app,gender,identityDesc:desc,remark:rem,worldbookNo:selWbNo,worldbookName:selWbName,localDirty:Boolean(!isShared&&existing.cloudMaskId&&(existing.localDirty||contentChanged)),updatedAt:Date.now(),});if(!isShared){existing.characterId=cid;existing.characterName=cname;existing.scenarioId=scId;existing.scenarioTitle=scTitle;}}else{arr.unshift(normalizeMaskRecord({id:makeUid(isShared?'shmsk':'msk'),characterId:cid,characterName:cname,scenarioId:scId,scenarioTitle:scTitle,worldbookNo:selWbNo,worldbookName:selWbName,appellation:app,gender,identityDesc:desc,remark:rem}));}
if(cid){state.maskExpandedGroups.add(cid);state.maskExpandedScenarios.add(`${cid}::${scId||'__common__'}`);}
await saveAllStateNow();mask.remove();showToast('已保存到本地面具库（未修改网页数据）','ok');renderAll();};}
function openQuickAssignMaskRoleModal(maskItem){const portal=ensurePortal();portal.querySelector('.lmh-mask.mk-asg')?.remove();const knownRoles=getAllKnownRolesForMasks();const mask=document.createElement('div');mask.className='lmh-mask mk-asg';mask.innerHTML=`
      <div class="lmh-dialog" style="width:min(410px,94vw);">
        <div class="lmh-d-head"><span>归类面具：${escHtml(getMaskTitle(maskItem))}</span><button type="button" class="lmh-d-close" data-x>${ico('close')}</button></div>
        <div>
          <label class="lmh-d-lbl">选择目标角色</label>
          <select class="lmh-d-select" id="ma-sel">
            <option value="">移回面具暂存处（未分类）</option>
            ${knownRoles.map((r)=>`<option value="${escHtml(r.characterId)}" ${r.characterId===maskItem.characterId?'selected':''}>${escHtml(r.name)}</option>`).join('')}
            <option value="__custom__">+ 输入自定义角色名新建分组...</option>
          </select>
          <input type="text" class="lmh-d-input" id="ma-cust" placeholder="输入角色名称" style="margin-top:6px;" hidden>
        </div>
        <div id="ma-sc-box" ${maskItem.characterId&&!maskItem.characterId.startsWith('grp_')?'':'hidden'}>
          <label class="lmh-d-lbl">选择归属开场白（可选）</label>
          <select class="lmh-d-select" id="ma-sc"><option value="">角色通用（不限开场白）</option></select>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:7px;">
          <button type="button" class="lmh-d-btn" data-x>取消</button>
          <button type="button" class="lmh-d-btn primary" id="ma-ok">确认归类</button>
        </div>
      </div>
    `;portal.appendChild(mask);const sel=mask.querySelector('#ma-sel'),cust=mask.querySelector('#ma-cust'),scBox=mask.querySelector('#ma-sc-box'),scSel=mask.querySelector('#ma-sc');let scList=[];const loadSc=async(cid,pickId='')=>{if(!cid||cid==='__custom__'||cid.startsWith('grp_')){scBox.hidden=true;scList=[];return;}
scBox.hidden=false;scSel.innerHTML='<option value="">正在读取开场白...</option>';scList=await ensureMaskRoleScenariosLoaded(cid,false);if(!mask.isConnected)return;scSel.innerHTML=`<option value="">角色通用（不限开场白）</option>${scList.map((s)=>`<option value="${escHtml(s.id)}" ${s.id===pickId?'selected':''}>${escHtml(s.title)}</option>`).join('')}`;scSel.__syncCombo?.();if(pickId===maskItem.scenarioId)assignGuard.resetBaseline();};enhanceSelectToSearchCombo(sel,{placeholder:'搜索或选择目标角色...',emptyText:'无匹配角色'});enhanceSelectToSearchCombo(scSel,{placeholder:'搜索或选择归属开场白...',emptyText:'无匹配开场白'});const assignGuard=bindModalCloseGuard(mask,()=>JSON.stringify({sel:sel.value,cust:cust.value,sc:scSel.value}));if(maskItem.characterId)void loadSc(maskItem.characterId,maskItem.scenarioId);sel.onchange=()=>{cust.hidden=sel.value!=='__custom__';void loadSc(sel.value,'');};mask.querySelector('#ma-ok').onclick=async()=>{if(sel.value==='__custom__'){const cn=String(cust.value||'').trim();if(!cn){showPortalToast('请输入角色名','warn');return;}
maskItem.characterId=`grp_${cn}`;maskItem.characterName=cn;maskItem.scenarioId='';maskItem.scenarioTitle='';}else if(sel.value){maskItem.characterId=sel.value;maskItem.characterName=knownRoles.find((r)=>r.characterId===sel.value)?.name||`角色 ${sel.value}`;maskItem.scenarioId=scSel.value||'';maskItem.scenarioTitle=scList.find((x)=>x.id===maskItem.scenarioId)?.title||'';}else{maskItem.characterId='';maskItem.characterName='';maskItem.scenarioId='';maskItem.scenarioTitle='';}
if(maskItem.characterId){state.maskExpandedGroups.add(maskItem.characterId);state.maskExpandedScenarios.add(`${maskItem.characterId}::${maskItem.scenarioId||'__common__'}`);}
await saveAllStateNow();mask.remove();showToast(maskItem.characterName?`已归类到「${maskItem.characterName}${maskItem.scenarioTitle?` / ${maskItem.scenarioTitle}`:''}」`:'已移回面具暂存处','ok');renderMainList();};}
function openWbEntryEditorModal({entry=null,title='新增世界书条目',onSave}){const portal=ensurePortal();portal.querySelector('.lmh-mask.wbe-ed')?.remove();const cur=entry?normalizeWbEntry(entry,0):normalizeWbEntry({name:'',content:'',position:2,depth:4,priority:10},0);const mask=document.createElement('div');mask.className='lmh-mask wbe-ed';mask.innerHTML=`
      <div class="lmh-dialog">
        <div class="lmh-d-head"><span>${escHtml(title)}</span><button type="button" class="lmh-d-close" data-x>${ico('close')}</button></div>
        <div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center;">
          <span style="font-size:10.5px;font-weight:750;color:#4A71A3;">一键预设：</span>
          ${Object.entries(WB_SCENE_PRESETS).map(([k,p])=>`<button type="button" class="lmh-d-btn" style="padding:3px 9px;font-size:10.5px;" data-pr="${k}" title="${escHtml(p.desc)}">${escHtml(p.label)}</button>`).join('')}
        </div>
        <div><label class="lmh-d-lbl">条目名称 *</label><input type="text" class="lmh-d-input" id="we-name" value="${escHtml(cur.name)}" placeholder="例如：文风与禁词 / 人物关系 / 历史回忆"></div>
        <div>
          <div style="display:flex;justify-content:space-between;"><label class="lmh-d-lbl">条目正文 *</label><span id="we-tok" style="font-size:10.5px;color:#557CAB;font-weight:750;">约 ${estimateTokens(cur.content)} tok</span></div>
          <div class="lmh-ta-wrap">
            <textarea class="lmh-d-textarea" id="we-content" rows="7" placeholder="输入世界书条目正文内容...">${escHtml(cur.content)}</textarea>
            <button type="button" class="lmh-ta-exp-btn" id="we-content-exp" title="放大编辑条目正文">${ico('expandTa')}</button>
          </div>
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
    `;portal.appendChild(mask);const tEl=mask.querySelector('#we-type'),kwBox=mask.querySelector('#we-kw-box'),cEl=mask.querySelector('#we-content');let pinHint='';tEl.onchange=()=>{kwBox.hidden=Number(tEl.value)!==1;};cEl.oninput=()=>{mask.querySelector('#we-tok').textContent=`约 ${estimateTokens(cEl.value)} tok`;};mask.querySelectorAll('[data-pr]').forEach((b)=>{b.onclick=()=>{const p=WB_SCENE_PRESETS[b.dataset.pr],a=p.apply(cur);tEl.value=String(a.type);mask.querySelector('#we-pos').value=String(a.position);mask.querySelector('#we-depth').value=String(a.depth);mask.querySelector('#we-prio').value=String(a.priority);mask.querySelector('#we-en').checked=true;mask.querySelector('#we-ex').checked=true;mask.querySelector('#we-pr').checked=true;kwBox.hidden=a.type!==1;pinHint=a._pinTop?'top':(a._pinBottom?'bottom':'');showPortalToast(`已套用「${p.label}」参数`,'ok',1400);};});mask.querySelector('#we-content-exp')?.addEventListener('click',()=>{openPortalExpandedTextareaModal({title:'放大编辑 · 世界书条目正文',initialValue:cEl.value,showTokens:true,placeholder:'输入世界书条目正文内容...',onApply:(val)=>{cEl.value=String(val||'');mask.querySelector('#we-tok').textContent=`约 ${estimateTokens(cEl.value)} tok`;},});});bindModalCloseGuard(mask,()=>JSON.stringify({name:mask.querySelector('#we-name')?.value||'',content:cEl.value||'',type:tEl.value,pos:mask.querySelector('#we-pos')?.value||'',depth:mask.querySelector('#we-depth')?.value||'',prio:mask.querySelector('#we-prio')?.value||'',pkeys:mask.querySelector('#we-pkeys')?.value||'',en:mask.querySelector('#we-en')?.checked,ex:mask.querySelector('#we-ex')?.checked,pr:mask.querySelector('#we-pr')?.checked,}));mask.querySelector('#we-save').onclick=()=>{const name=String(mask.querySelector('#we-name').value||'').trim();const content=String(cEl.value||'').trim();if(!name||!content){showPortalToast('条目名称和正文不能为空','warn');return;}
const next=normalizeWbEntry({...cur,name,content,type:Number(tEl.value),position:Number(mask.querySelector('#we-pos').value),depth:Number(mask.querySelector('#we-depth').value)||0,priority:Number(mask.querySelector('#we-prio').value)||0,primaryKeys:String(mask.querySelector('#we-pkeys').value||'').split(/[，,]/).map((s)=>s.trim()).filter(Boolean),enabled:mask.querySelector('#we-en').checked,excludeRecursion:mask.querySelector('#we-ex').checked,preventRecursion:mask.querySelector('#we-pr').checked,},0);mask.remove();onSave?.(next,pinHint);};}
function openCreateNewWorldbookModal(seedBook=null){const portal=ensurePortal();portal.querySelector('.lmh-mask.wb-new-m')?.remove();const mask=document.createElement('div');mask.className='lmh-mask wb-new-m';const pickedMasterIds=new Set();mask.innerHTML=`
      <div class="lmh-dialog">
        <div class="lmh-d-head"><span>${seedBook?`从母本新建世界书`:'新建世界书'}</span><button type="button" class="lmh-d-close" data-x>${ico('close')}</button></div>
        <div><label class="lmh-d-lbl">世界书名称 *<span class="lmh-d-sub">限 20 字</span></label><input type="text" class="lmh-d-input" id="wn-name" maxlength="20" value="${escHtml(seedBook?`${seedBook.name.slice(0,16)}_新`:'')}" placeholder="输入世界书名称"></div>
        <div><label class="lmh-d-lbl">简介<span class="lmh-d-sub">限 100 字</span></label><input type="text" class="lmh-d-input" id="wn-desc" maxlength="100" value="${escHtml(seedBook?.description||'自用')}"></div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;">
          <div><label class="lmh-d-lbl">扫描深度</label><input type="number" class="lmh-d-input" id="wn-sd" min="1" max="10" value="${seedBook?.scanDepth||2}"></div>
          <div><label class="lmh-d-lbl">Token 上限</label><input type="number" class="lmh-d-input" id="wn-tb" min="100" step="500" value="${seedBook?.tokenBudget||10000}"></div>
          <div><label class="lmh-d-lbl">条目上限</label><input type="number" class="lmh-d-input" id="wn-ae" min="1" value="${seedBook?.activeEntries||20}"></div>
        </div>
        ${(!seedBook&&state.wbMasterEntries.length)?`
          <div>
            <label class="lmh-d-lbl">勾选复用「我的世界书」常用条目（可选）</label>
            <div style="max-height:140px;overflow-y:auto;display:flex;flex-direction:column;gap:4px;padding:6px;background:#F4F8FD;border:1px solid #D4E2F2;border-radius:11px;">
              ${state.wbMasterEntries.map((e)=>`<label style="display:flex;align-items:center;gap:6px;font-size:11px;background:#fff;padding:5px 8px;border-radius:8px;cursor:pointer;"><input type="checkbox" data-me="${escHtml(e.localEntryId)}" checked><span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><b>${escHtml(e.name)}</b></span><span style="color:#6E829C;font-size:10px;">${estimateTokens(e.content)} tok</span></label>`).join('')}
            </div>
          </div>
        `:''}
        <div style="display:flex;justify-content:flex-end;gap:7px;">
          <button type="button" class="lmh-d-btn" data-x>取消</button>
          <button type="button" class="lmh-d-btn primary" id="wn-go">立即创建</button>
        </div>
      </div>
    `;portal.appendChild(mask);state.wbMasterEntries.forEach((e)=>pickedMasterIds.add(e.localEntryId));mask.querySelectorAll('[data-me]').forEach((c)=>{c.onchange=()=>{if(c.checked)pickedMasterIds.add(c.dataset.me);else pickedMasterIds.delete(c.dataset.me);};});bindModalCloseGuard(mask,()=>JSON.stringify({name:mask.querySelector('#wn-name')?.value||'',desc:mask.querySelector('#wn-desc')?.value||'',sd:mask.querySelector('#wn-sd')?.value||'',tb:mask.querySelector('#wn-tb')?.value||'',ae:mask.querySelector('#wn-ae')?.value||'',picked:[...pickedMasterIds].sort(),}));mask.querySelector('#wn-go').onclick=async()=>{const name=String(mask.querySelector('#wn-name').value||'').trim();if(!name){showPortalToast('请填写世界书名称','warn');return;}
let entries=[];if(seedBook&&Array.isArray(seedBook.entries))entries=JSON.parse(JSON.stringify(seedBook.entries));else entries=state.wbMasterEntries.filter((e)=>pickedMasterIds.has(e.localEntryId)).map((e)=>JSON.parse(JSON.stringify(e)));if(!entries.length)entries=[normalizeWbEntry({name:'初始条目',content:'在此填写世界观或对话规则。',type:0,position:2,depth:1,priority:30},0)];const newBook=normalizeWbBook({name,description:String(mask.querySelector('#wn-desc').value||'自用').trim(),scanDepth:Number(mask.querySelector('#wn-sd').value)||2,tokenBudget:Number(mask.querySelector('#wn-tb').value)||10000,activeEntries:Number(mask.querySelector('#wn-ae').value)||20,entries,});mask.remove();state.wbTab='mine';state.wbGroupOpen.books=true;await saveWorldbookDirect(newBook,true);};}
function openInsertEntriesToWbModal(entriesList,sourceWbNo=''){const items=Array.isArray(entriesList)?entriesList.filter(Boolean):[entriesList].filter(Boolean);if(!items.length){showToast('请先勾选需要加入的条目','warn');return;}
const portal=ensurePortal();portal.querySelector('.lmh-mask.wb-ins-m')?.remove();const candidates=state.wbList.slice().sort((a,b)=>((String(a.wbNo)===sourceWbNo)?1:0)-((String(b.wbNo)===sourceWbNo)?1:0));const desc=items.length===1?`将条目「<b>${escHtml(items[0].name)}</b>」追加到：`:`将已勾选的 <b>${items.length} 条条目</b> 批量追加到：`;const mask=document.createElement('div');mask.className='lmh-mask wb-ins-m';mask.innerHTML=`
      <div class="lmh-dialog" style="width:min(420px,94vw);">
        <div class="lmh-d-head"><span>加入指定世界书</span><button type="button" class="lmh-d-close" data-x>${ico('close')}</button></div>
        <div style="font-size:11.5px;color:#4E76A8;">${desc}</div>
        <select class="lmh-d-select" id="wi-sel">
          ${candidates.length?candidates.map((w)=>`<option value="${escHtml(w.wbNo)}">${escHtml(w.name)}${String(w.wbNo)===sourceWbNo?'（当前这本）':''} · ${w.entryCount??0}条</option>`).join(''):'<option value="">请先刷新全部世界书</option>'}
        </select>
        <div style="display:flex;justify-content:flex-end;gap:7px;">
          <button type="button" class="lmh-d-btn" data-x>取消</button>
          <button type="button" class="lmh-d-btn primary" id="wi-ok" ${candidates.length?'':'disabled'}>确认写入并保存</button>
        </div>
      </div>
    `;portal.appendChild(mask);const wiSel=mask.querySelector('#wi-sel');if(wiSel)enhanceSelectToSearchCombo(wiSel,{placeholder:'搜索或选择目标世界书...',emptyText:'无匹配世界书'});mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>{closeFloatingComboMenu(true);mask.remove();};});mask.querySelector('#wi-ok')?.addEventListener('click',async(ev)=>{const wbNo=mask.querySelector('#wi-sel').value;if(!wbNo)return;ev.currentTarget.disabled=true;ev.currentTarget.textContent='写入中...';try{const book=await ensureWorldbookDetailLoaded(wbNo,true);if(!book)throw new Error('读取目标世界书失败');const baseLen=book.entries.length;items.forEach((ent,idx)=>{book.entries.push(normalizeWbEntry({...JSON.parse(JSON.stringify(ent)),uid:0,localEntryId:makeUid('wbe')},baseLen+idx));});await saveWorldbookDirect(book,false);mask.remove();}catch(err){ev.currentTarget.disabled=false;ev.currentTarget.textContent='确认写入并保存';showPortalToast(`写入失败：${err?.message||err}`,'err');}});}
function openInsertMasterEntryModal(masterEntry){openInsertEntriesToWbModal([masterEntry],'');}
function openSaveSelectedAsMasterBookModal(srcBook,selectedEntries){if(!selectedEntries.length){showToast('请先勾选至少 1 条条目','warn');return;}
const portal=ensurePortal();portal.querySelector('.lmh-mask.wb-smb-m')?.remove();const defName=`${String(srcBook?.name||'世界书').slice(0,16)}_精选`;const mask=document.createElement('div');mask.className='lmh-mask wb-smb-m';mask.innerHTML=`
      <div class="lmh-dialog" style="width:min(410px,94vw);">
        <div class="lmh-d-head"><span>存为新的世界书母本</span><button type="button" class="lmh-d-close" data-x>${ico('close')}</button></div>
        <div style="font-size:11px;color:#4E76A8;">将已勾选的 <b>${selectedEntries.length} 条条目</b> 打包存入「我的世界书（母本）」，随时可一键复用新建。</div>
        <div><label class="lmh-d-lbl">母本名称 *<span class="lmh-d-sub">限 20 字</span></label><input type="text" class="lmh-d-input" id="smb-name" maxlength="20" value="${escHtml(defName)}"></div>
        <div><label class="lmh-d-lbl">简介<span class="lmh-d-sub">限 100 字</span></label><input type="text" class="lmh-d-input" id="smb-desc" maxlength="100" value="${escHtml(srcBook?.description||'精选母本')}"></div>
        <div style="display:flex;justify-content:flex-end;gap:7px;">
          <button type="button" class="lmh-d-btn" data-x>取消</button>
          <button type="button" class="lmh-d-btn primary" id="smb-ok">确认存入母本</button>
        </div>
      </div>
    `;portal.appendChild(mask);bindModalCloseGuard(mask,()=>JSON.stringify({name:mask.querySelector('#smb-name')?.value||'',desc:mask.querySelector('#smb-desc')?.value||'',}));mask.querySelector('#smb-ok').onclick=async()=>{const name=String(mask.querySelector('#smb-name').value||'').trim();if(!name){showPortalToast('请输入母本名称','warn');return;}
const desc=String(mask.querySelector('#smb-desc').value||'精选母本').trim();const copied=selectedEntries.map((e,idx)=>normalizeWbEntry({...JSON.parse(JSON.stringify(e)),localEntryId:makeUid('wbe')},idx));state.wbMasterBooks.unshift(normalizeWbBook({...srcBook,wbNo:'',localId:makeUid('wbm'),name,description:desc,entries:copied,}));await saveAllStateNow();mask.remove();showToast(`已存为新母本世界书「${name}」（${copied.length} 条）`,'ok');renderWorldbookView();};}
function openClonePlazaWorldbookModal(plazaMetaOrDet){if(!plazaMetaOrDet)return;const portal=ensurePortal();portal.querySelector('.lmh-mask.wb-pcl-m')?.remove();const ver=Number(plazaMetaOrDet.ver||1)||1;const rawBaseName=String(plazaMetaOrDet.name||'广场世界书').trim();const verSuffix=`_v${ver}`;const defaultName=rawBaseName.length+verSuffix.length<=20?`${rawBaseName}${verSuffix}`:`${rawBaseName.slice(0,Math.max(4,20-verSuffix.length))}${verSuffix}`;const dateTag=getTodayDateKey().slice(5).replace('-','');const dateName=rawBaseName.length+dateTag.length+1<=20?`${rawBaseName}_${dateTag}`:`${rawBaseName.slice(0,Math.max(4,19-dateTag.length))}_${dateTag}`;const mask=document.createElement('div');mask.className='lmh-mask wb-pcl-m';mask.innerHTML=`
      <div class="lmh-dialog" style="width:min(430px,94vw);">
        <div class="lmh-d-head">
          <span>复制入库（多版本独立共存）</span>
          <button type="button" class="lmh-d-close" data-x>${ico('close')}</button>
        </div>
        <div class="lmh-cf-info-box">
          <div>· 来源：${escHtml(rawBaseName)}（v${ver} · 作者：${escHtml(plazaMetaOrDet.publisherName||'匿名作者')}）</div>
          <div>· 将作为<b>全新独立世界书</b>存入你的账号，不会覆盖或冲突任何已有旧版本，可无限次复制多份。</div>
        </div>
        <div>
          <label class="lmh-d-lbl">入库书名 *<span class="lmh-d-sub">限 20 字</span></label>
          <input type="text" class="lmh-d-input" id="pcl-name" maxlength="20" value="${escHtml(defaultName)}">
          <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:5px;">
            <button type="button" class="lmh-d-btn" style="padding:3px 9px;font-size:10px;" id="pcl-n-ver">加版本 (v${ver})</button>
            <button type="button" class="lmh-d-btn" style="padding:3px 9px;font-size:10px;" id="pcl-n-dt">加日期 (${dateTag})</button>
            <button type="button" class="lmh-d-btn" style="padding:3px 9px;font-size:10px;" id="pcl-n-raw">保持原名</button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 120px;gap:8px;align-items:end;">
          <div>
            <label class="lmh-d-lbl">简介<span class="lmh-d-sub">限 100 字</span></label>
            <input type="text" class="lmh-d-input" id="pcl-desc" maxlength="100" value="${escHtml(String(plazaMetaOrDet.description||`来自广场 · 作者 ${plazaMetaOrDet.publisherName||''}`).slice(0,100))}">
          </div>
          <div>
            <label class="lmh-d-lbl">复制份数<span class="lmh-d-sub">1~5 份</span></label>
            <input type="number" class="lmh-d-input" id="pcl-cnt" min="1" max="5" value="1">
          </div>
        </div>
        <label style="display:inline-flex;align-items:center;gap:6px;font-size:11.5px;color:#4C4340;cursor:pointer;">
          <input type="checkbox" id="pcl-also-mb" style="margin:0;accent-color:#6E94C4;">
          <span>同时留存一份到本地「世界书母本」</span>
        </label>
        <div style="display:flex;justify-content:flex-end;gap:7px;margin-top:2px;">
          <button type="button" class="lmh-d-btn" data-x>取消</button>
          <button type="button" class="lmh-d-btn primary" id="pcl-go">确认复制入库</button>
        </div>
      </div>
    `;portal.appendChild(mask);const nameInp=mask.querySelector('#pcl-name');const descInp=mask.querySelector('#pcl-desc');const cntInp=mask.querySelector('#pcl-cnt');const alsoMbChk=mask.querySelector('#pcl-also-mb');mask.querySelector('#pcl-n-ver').onclick=()=>{nameInp.value=defaultName;};mask.querySelector('#pcl-n-dt').onclick=()=>{nameInp.value=dateName;};mask.querySelector('#pcl-n-raw').onclick=()=>{nameInp.value=rawBaseName.slice(0,20);};bindModalCloseGuard(mask,()=>JSON.stringify({n:nameInp.value,d:descInp.value,c:cntInp.value,mb:alsoMbChk.checked,}));mask.querySelector('#pcl-go').onclick=async(ev)=>{const btn=ev.currentTarget;const baseTitle=String(nameInp.value||'').trim();if(!baseTitle){showPortalToast('请填写世界书名称','warn');return;}
const copies=Math.max(1,Math.min(5,Number(cntInp.value)||1));const desc=String(descInp.value||'自用').trim().slice(0,100)||'自用';btn.disabled=true;btn.textContent='拉取详情并入库中...';try{const det=await ensurePlazaWorldbookDetailLoaded(plazaMetaOrDet.plazaNo,false);if(!det||!det.entries?.length)throw new Error('未读取到有效的世界书条目');if(alsoMbChk.checked){state.wbMasterBooks.unshift(normalizeWbBook({...JSON.parse(JSON.stringify(det)),wbNo:'',localId:makeUid('wbm'),name:baseTitle.slice(0,20),description:desc,}));await saveAllStateNow();}
let okCnt=0;let lastCreatedNo='';for(let i=0;i<copies;i++){const copyName=copies===1?baseTitle.slice(0,20):`${baseTitle.slice(0,Math.max(4,18-String(i+1).length))}_${i+1}`;const newBook=normalizeWbBook({...JSON.parse(JSON.stringify(det)),wbNo:'',localId:makeUid('wb'),name:copyName,description:desc,entries:det.entries.map((e,idx)=>normalizeWbEntry({...JSON.parse(JSON.stringify(e)),uid:idx+1,localEntryId:makeUid('wbe')},idx)),});applyCapacityGuardToBook(newBook,state.wbAutoGuard);const res=await apiSaveWorldbook(buildWbSavePayload(newBook));const createdNo=String(res?.wbNo||'').trim();if(createdNo){newBook.wbNo=createdNo;state.wbDetailCache.set(createdNo,newBook);lastCreatedNo=createdNo;}
okCnt++;if(i+1<copies)await sleep(160);}
await syncAllWorldbooks(true);mask.remove();if(lastCreatedNo){state.wbActiveKey=`book:${lastCreatedNo}`;state.wbGroupOpen.books=true;}
showToast(copies>1?`已成功复制 ${okCnt} 份独立世界书入库（新旧版本共存）`:`已复制入库「${baseTitle}」（独立新书，不覆盖旧版）`,'ok');renderWorldbookView();}catch(err){btn.disabled=false;btn.textContent='确认复制入库';showPortalToast(`复制入库失败：${err?.message||err}`,'err');}};}
function openWbSnapshotsModal(){const portal=ensurePortal();portal.querySelector('.lmh-mask.wb-snap-m')?.remove();const mask=document.createElement('div');mask.className='lmh-mask wb-snap-m';mask.innerHTML=`
      <div class="lmh-dialog">
        <div class="lmh-d-head"><span>世界书自动快照（最近 ${state.wbSnapshots.length} 条）</span><button type="button" class="lmh-d-close" data-x>${ico('close')}</button></div>
        <div style="max-height:55vh;overflow-y:auto;display:flex;flex-direction:column;gap:6px;">
          ${state.wbSnapshots.length?state.wbSnapshots.map((s)=>`
            <div style="padding:8px 10px;border-radius:11px;background:#fff;border:1px solid #D4E2F2;display:flex;flex-direction:column;gap:4px;font-size:11px;">
              <div style="display:flex;justify-content:space-between;"><b>${escHtml(s.name)}</b><span style="color:#7A8CA2;font-size:10px;">${new Date(s.savedAt).toLocaleString('zh-CN')}</span></div>
              <div style="color:#5B6B7F;font-size:10.5px;">${escHtml(s.reason)} · ${s.book.entries.length} 条</div>
              <div><button type="button" class="lmh-d-btn primary" style="padding:3px 10px;font-size:10.5px;" data-re="${escHtml(s.id)}">还原该快照</button></div>
            </div>
          `).join(''):'<div style="text-align:center;color:#9C9694;padding:18px;">暂无快照</div>'}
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
const USAGE_GUIDES={home:{title:'主页使用说明',items:[['数据总览与账号管理','顶部左侧显示当前账号的关注作者、收藏角色卡与已隐藏数量；右侧进入「账号管理」可查看余额、账单速览或一键切换大小号。'],['角色总览与人设面具','「角色总览」集中查看收藏角色、展开多开场白直进对话，以及按作者批量收藏新卡；「人设面具」支持按角色与开场白分层管理人设并切换世界书。'],['记忆区与窗口操作','右侧蓝色开关一键开启聊天页「记忆区 / 归档工具」悬浮挂件。顶栏缩放按钮可在三档窗口间切换，点 × 收起不会中断后台任务。'],],},accounts:{title:'账号管理 · 使用说明',items:[['多账号保存与切换','点击「添加账号」验证邮箱密码或保存当前登录号，随时一键切换；账号信息仅存放在你的浏览器本地。'],['账单速览与扣费提醒','点「账单速览」查看今日与昨日消耗明细；开启「即时扣费提醒」后，每轮对话结束会在侧边浮现本次消耗飘字。'],],},roles:{title:'角色总览 · 使用说明',items:[['全部收藏与多开场白','点击「扫描全部收藏」同步所有已收藏角色与标签；展开单张角色卡下的开场白列表，点「去对话」可直接继续或开启对应故事线。'],['对话列表（未收藏速查）','点进「对话列表」自动拉取最近对话中点开过但尚未收藏的角色（默认直接秒出列表），支持单点星标收藏、勾选批量收藏或「一键收藏全部」；收藏后自动移入「全部收藏」。'],['按作者查看与批量收藏','切至「按作者」后点开作者卡片即可拉取其主页全部作品；展开后顶部「全选」与「批量收藏」会亮起，未收藏作品也可单点直接收藏。'],['UID 按钮与已隐藏','点任意卡片上的「UID」按钮可复制完整 UID、直达作者主页或查全量作品；「已隐藏」集中展示已下架或不在作者主页公开列表中的收藏卡。','※ 在此页面点击收藏或取消收藏会同步修改你的账号收藏状态。'],],},masks:{title:'人设面具 · 使用说明',items:[['人设独立关联世界书与角色','每张面具上方左侧可单独关联一本世界书（应用该人设时同步切换），右侧点开可按「当前在聊 → 其他角色/开场白」直接归类或移回暂存处。'],['共享母本与暂存处','「共享面具」跨账号永久保留，应用时自动派生独立副本；「面具暂存处」用于暂存未归类或复制出来的草稿。','※ 应用、保存或删除账号面具会同步修改线上数据，请谨慎操作。'],],},worldbook:{title:'世界书管理说明',items:[['我的世界书（左栏三分组）','分为「世界书母本」「世界书条目」「我的世界书」三个折叠分组；母本与平台世界书均支持展开直编，顶部固定操作栏始终对应当前正在操作的世界书。'],['世界书广场（多版本共存）','支持按最热/最新、标签或作者查看广场世界书；点「复制入库」直接生成全新独立世界书存入账号，新旧版本完全共存互不覆盖，也可勾选单条追加到已有世界书。','※ 点击「保存修改」或「删除」会同步修改平台世界书，修改前会自动留存本地快照。'],],},plaza:{title:'指令广场 · 使用说明',items:[['云端广场与双轨入库','「世界书 JSON」作品支持一键入库到 Lumao 官网我的世界书（自动合规截断与预算护航）或存入脚本世界书母本；「Word 长指令」支持直接插入官网某本世界书（先拉全本合并绝不清空原书）、存入脚本世界书条目或存进小月亮指令库。'],['多格式下载与更新追踪','所有作品支持纯净正文复制与 Word（.docx）下载；世界书作品额外支持酒馆 JSON 与 Lumao JSON 导出。已入库作品在云端更新后会自动亮起「有更新」红标。'],],},extras:{title:'指令 × 番外库 · 使用说明',items:[['独立分组管理（跨账号共享）','指令库与番外库均支持独立分组表：可在「管理分组」新建空分组、改名（同步更新组内条目）或删除分组（仅退回未分类，绝不删正文）；新增条目时也可直接手打新分组名自动收录。'],['小月亮快捷工具与世界书临时注入','小月亮顶栏「快捷工具」为独立按钮，不影响当前归档工具/记忆区开关。指令库支持三种方式：勾选单次（注入绑定世界书，发完自动删除）、开启长期（持续生效，关闭马上删除）、点「复制」（复制并一键填入输入框）；支持 Word（.docx）模板导入导出。'],],},memory:{title:'记忆区 · 使用说明',items:[['归档工具与记忆区双模式','「归档工具」不注入任何指令，适合手动粘贴原卡回忆一键归档进世界书；「记忆区」自动接管并每轮捕捉、写回和滚动归档记忆。'],['倒计时写回与快捷工具','新回复结束会弹出可微调的倒计时浮窗，悬停或输入时自动暂停；小月亮顶栏独立的「快捷工具」按钮可随时打开指令库与番外库一键填入，不影响记忆区开关。','※ 开启「记忆区」模式会自动向当前对话绑定的世界书写入记忆指令条目。'],],},};function formatBytesSize(bytes){const n=Number(bytes)||0;if(n>=1024*1024)return`${(n/(1024*1024)).toFixed(2)} MB`;return`${(n/1024).toFixed(1)} KB`;}
function computeLocalStorageUsage(){const byteOf=(obj)=>{try{return new Blob([JSON.stringify(obj??'')]).size;}catch(_){return 0;}};const coreBytes=byteOf(state.accountsVault)+byteOf(state.maskLibrary)+byteOf(state.maskSharedLibrary)+byteOf(state.wbMasterEntries)+byteOf(state.wbMasterBooks)+byteOf(state.quickCmds)+byteOf(state.extraStories)+byteOf(state.extrasGroups)+byteOf(memZoneCfg);const cacheBytes=byteOf(state.roles)+byteOf(state.followAuthors)+byteOf(state.maskRoleCatalog)+byteOf(state.maskScenarioCache);const tempBytes=byteOf(state.wbSnapshots)+byteOf(diagLogs);const totalBytes=coreBytes+cacheBytes+tempBytes;return{totalBytes,coreBytes,cacheBytes,tempBytes,gmOk:Boolean(storageHealth.gmOk),idbOk:Boolean(storageHealth.idbOk),isWarn:totalBytes>8*1024*1024||(!storageHealth.gmOk&&!storageHealth.idbOk),};}
function buildLocalFullBackupPayload(){const cleanMasks=(arr)=>(Array.isArray(arr)?arr:[]).map((m)=>({id:m.id,characterId:m.characterId||'',characterName:m.characterName||'',scenarioId:m.scenarioId||'',scenarioTitle:m.scenarioTitle||'',worldbookNo:m.worldbookNo||'',worldbookName:m.worldbookName||'',appellation:m.appellation||'',gender:m.gender??0,identityDesc:m.identityDesc||'',remark:m.remark||'',triShare:Boolean(m.triShare),updatedAt:m.updatedAt||Date.now(),}));const memCfgClean={...createDefaultMemZoneCfg(),...(memZoneCfg&&typeof memZoneCfg==='object'?memZoneCfg:{}),storyModes:(memZoneCfg?.storyModes&&typeof memZoneCfg.storyModes==='object')?{...memZoneCfg.storyModes}:{},customPresets:Array.isArray(memZoneCfg?.customPresets)?memZoneCfg.customPresets.map((p)=>({...p})):[],banOriginalByStory:(memZoneCfg?.banOriginalByStory&&typeof memZoneCfg.banOriginalByStory==='object')?{...memZoneCfg.banOriginalByStory}:{},fabPos:(memZoneCfg?.fabPos&&typeof memZoneCfg.fabPos==='object')?{...memZoneCfg.fabPos}:null,};return{schema:'lumao-helper-full-backup-v2',version:SCRIPT_VERSION,exportedAt:new Date().toISOString(),accountScope:currentAccountUid||'default',masks:cleanMasks(state.maskLibrary),sharedMasks:cleanMasks(state.maskSharedLibrary),roleBindings:{...(state.maskRoleBindings||{})},scenarioBindings:{...(state.maskScenarioBindings||{})},wbMasterBooks:(state.wbMasterBooks||[]).map((b)=>normalizeWbBook(b)),wbMasterEntries:(state.wbMasterEntries||[]).map((e,i)=>normalizeWbEntry(e,i)),quickCmds:(state.quickCmds||[]).map((x)=>normalizeExtrasItem(x,'cmd')),extraStories:(state.extraStories||[]).map((x)=>normalizeExtrasItem(x,'story')),extrasGroups:normalizeExtrasGroupsObj(state.extrasGroups),authorPinnedUids:Array.isArray(state.authorPinnedUids)?state.authorPinnedUids.slice():[],memZoneCfg:memCfgClean,};}
async function markLocalBackupCompleted(){localBackupMeta.lastBackupAt=Date.now();localBackupMeta.snoozeUntil=0;if(!localBackupMeta.firstSeenCoreAt)localBackupMeta.firstSeenCoreAt=localBackupMeta.lastBackupAt;await saveLocalBackupMetaNow();if(uiReady&&state.view==='home')renderHomeView();}
async function exportAllCoreBackupJson(){const payload=buildLocalFullBackupPayload();const jsonStr=JSON.stringify(payload,null,2);downloadBlobFile(`Lumao全量本地备份_${getTodayDateKey()}.json`,new Blob([jsonStr],{type:'application/json;charset=utf-8'}));await markLocalBackupCompleted();showPortalToast('已下载全量本地备份 (.json)（不含密码与密钥）','ok');return true;}
async function copyAllCoreBackupText(){const payload=buildLocalFullBackupPayload();const jsonStr=JSON.stringify(payload);const ok=await copyToClipboard(jsonStr);if(ok){await markLocalBackupCompleted();showPortalToast(`已复制全量备份文本（${formatBytesSize(new Blob([jsonStr]).size)}），可粘贴到备忘录保存`,'ok',3600);}else{showPortalToast('复制失败，请尝试下载 .json 文件','warn');}
return ok;}
async function parseAndMergeLocalBackupText(rawText,opts={}){const cleaned=String(rawText??'').replace(/^\uFEFF/,'').trim();if(!cleaned){showPortalToast('备份内容为空','warn');return false;}
let parsed;try{parsed=JSON.parse(cleaned);}catch(_){showPortalToast('JSON 格式无法解析，请确认粘贴了完整的备份文本','err');return false;}
const normTxt=(s)=>String(s||'').replace(/\s+/g,' ').trim();const rawMasks=Array.isArray(parsed)?parsed:(Array.isArray(parsed?.masks)?parsed.masks:[]);const rawShared=Array.isArray(parsed?.sharedMasks)?parsed.sharedMasks:[];const rawWbBooks=Array.isArray(parsed?.wbMasterBooks)?parsed.wbMasterBooks:[];const rawWbEntries=Array.isArray(parsed?.wbMasterEntries)?parsed.wbMasterEntries:[];const rawCmds=Array.isArray(parsed?.quickCmds)?parsed.quickCmds:[];const rawStories=Array.isArray(parsed?.extraStories)?parsed.extraStories:[];const rawRoleBindings=(parsed?.roleBindings&&typeof parsed.roleBindings==='object')?parsed.roleBindings:{};const rawScBindings=(parsed?.scenarioBindings&&typeof parsed.scenarioBindings==='object')?parsed.scenarioBindings:{};const rawPinned=Array.isArray(parsed?.authorPinnedUids)?parsed.authorPinnedUids.map(String).filter(Boolean):[];const hasMemCfg=Boolean(parsed?.memZoneCfg&&typeof parsed.memZoneCfg==='object');const summaryParts=[];if(rawMasks.length)summaryParts.push(`本地人设 ${rawMasks.length} 个`);if(rawShared.length)summaryParts.push(`共享母本 ${rawShared.length} 个`);if(rawWbBooks.length)summaryParts.push(`世界书母本 ${rawWbBooks.length} 本`);if(rawWbEntries.length)summaryParts.push(`世界书条目 ${rawWbEntries.length} 条`);if(rawCmds.length)summaryParts.push(`指令库 ${rawCmds.length} 条`);if(rawStories.length)summaryParts.push(`番外库 ${rawStories.length} 条`);if(rawPinned.length)summaryParts.push(`置顶作者 ${rawPinned.length} 位`);if(hasMemCfg)summaryParts.push('记忆区配置');if(!summaryParts.length){showPortalToast('未在文件中识别到可恢复的 Lumao 备份数据','warn');return false;}
if(!W.confirm(`检测到以下备份资料：\n${summaryParts.join('、')}\n\n将采用【安全合并恢复】（保留现有数据、自动去重并修复绑定关系），确认继续吗？`)){return false;}
let added=0,skipped=0;const maskIdMap=new Map();const usedMaskIds=new Set(state.maskLibrary.map((x)=>String(x.id)));for(const item of rawMasks){const oldId=String(item?.id||'').trim();const norm=normalizeMaskRecord({...item,cloudMaskId:''});const byId=oldId?state.maskLibrary.find((x)=>String(x.id)===oldId):null;const byBody=byId||state.maskLibrary.find((x)=>normTxt(x.appellation)===normTxt(norm.appellation)&&normTxt(x.remark)===normTxt(norm.remark)&&normTxt(x.identityDesc)===normTxt(norm.identityDesc)&&String(x.characterId||'')===String(norm.characterId||''));if(byBody){if(oldId)maskIdMap.set(oldId,byBody.id);skipped++;}else{const finalId=(oldId&&!usedMaskIds.has(oldId))?oldId:makeUid('msk');norm.id=finalId;usedMaskIds.add(finalId);if(oldId)maskIdMap.set(oldId,finalId);state.maskLibrary.push(norm);added++;}}
const validMaskIdSet=new Set(state.maskLibrary.map((x)=>String(x.id)));for(const[cid,oldMid]of Object.entries(rawRoleBindings)){const mapped=maskIdMap.get(String(oldMid))||String(oldMid);if(cid&&validMaskIdSet.has(mapped)&&!state.maskRoleBindings[cid]){state.maskRoleBindings[cid]=mapped;}}
for(const[scKey,oldMid]of Object.entries(rawScBindings)){const mapped=maskIdMap.get(String(oldMid))||String(oldMid);if(scKey&&validMaskIdSet.has(mapped)&&!state.maskScenarioBindings[scKey]){state.maskScenarioBindings[scKey]=mapped;}}
for(const item of rawShared){const oldId=String(item?.id||'').trim();const norm=normalizeMaskRecord({...item,characterId:'',characterName:'',scenarioId:'',scenarioTitle:'',cloudMaskId:''});const dup=state.maskSharedLibrary.find((x)=>(oldId&&String(x.id)===oldId)||(normTxt(x.appellation)===normTxt(norm.appellation)&&normTxt(x.remark)===normTxt(norm.remark)&&normTxt(x.identityDesc)===normTxt(norm.identityDesc)));if(dup)skipped++;else{norm.id=(oldId&&!state.maskSharedLibrary.some((x)=>x.id===oldId))?oldId:makeUid('shmsk');state.maskSharedLibrary.push(norm);added++;}}
for(const ent of rawWbEntries){const oldId=String(ent?.localEntryId||'').trim();const ne=normalizeWbEntry({...ent},0);const dup=state.wbMasterEntries.find((x)=>(oldId&&String(x.localEntryId)===oldId)||(normTxt(x.name)===normTxt(ne.name)&&normTxt(x.content)===normTxt(ne.content)));if(dup)skipped++;else{ne.localEntryId=(oldId&&!state.wbMasterEntries.some((x)=>x.localEntryId===oldId))?oldId:makeUid('wbe');state.wbMasterEntries.push(ne);added++;}}
for(const bk of rawWbBooks){const oldId=String(bk?.localId||'').trim();const nb=normalizeWbBook({...bk,wbNo:''});const sig=`${normTxt(nb.name)}|${nb.entries.length}|${normTxt(nb.entries[0]?.content||'').slice(0,80)}`;const dup=state.wbMasterBooks.find((x)=>(oldId&&String(x.localId)===oldId)||(`${normTxt(x.name)}|${x.entries.length}|${normTxt(x.entries[0]?.content||'').slice(0,80)}`===sig));if(dup)skipped++;else{nb.localId=(oldId&&!state.wbMasterBooks.some((x)=>x.localId===oldId))?oldId:makeUid('wbm');state.wbMasterBooks.push(nb);added++;}}
for(const it of rawCmds){const nc=normalizeExtrasItem(it,'cmd');if(!nc.content.trim())continue;const dup=state.quickCmds.find((x)=>String(x.id)===String(it?.id||'')||normTxt(x.content)===normTxt(nc.content));if(dup)skipped++;else{nc.id=(it?.id&&!state.quickCmds.some((x)=>x.id===it.id))?String(it.id):makeUid('qc');state.quickCmds.push(nc);added++;}}
for(const it of rawStories){const ns=normalizeExtrasItem(it,'story');if(!ns.content.trim())continue;const dup=state.extraStories.find((x)=>String(x.id)===String(it?.id||'')||normTxt(x.content)===normTxt(ns.content));if(dup)skipped++;else{ns.id=(it?.id&&!state.extraStories.some((x)=>x.id===it.id))?String(it.id):makeUid('es');state.extraStories.push(ns);added++;}}
if(parsed?.extrasGroups&&typeof parsed.extrasGroups==='object'){const mc=[...new Set([...getExtrasAllGroups('cmd'),...(Array.isArray(parsed.extrasGroups.cmd)?parsed.extrasGroups.cmd.map(normalizeExtrasGroupName).filter(Boolean):[])])];const ms=[...new Set([...getExtrasAllGroups('story'),...(Array.isArray(parsed.extrasGroups.story)?parsed.extrasGroups.story.map(normalizeExtrasGroupName).filter(Boolean):[])])];state.extrasGroups={cmd:mc,story:ms,cmdInit:true,storyInit:true};}
if(rawPinned.length){for(const uid of rawPinned){if(!state.authorPinnedUids.includes(uid)){state.authorPinnedUids.push(uid);added++;}}}
let memChanged=false;if(hasMemCfg&&!opts.maskOnlyHint){const mc=parsed.memZoneCfg;if(Array.isArray(mc.customPresets)){const curPresets=Array.isArray(memZoneCfg.customPresets)?memZoneCfg.customPresets:[];for(const p of mc.customPresets){if(!p?.name||curPresets.some((x)=>x.name===p.name&&x.body===p.body))continue;curPresets.push({...p,id:makeUid('mp')});memChanged=true;added++;}
memZoneCfg.customPresets=curPresets;}
if(mc.storyModes&&typeof mc.storyModes==='object'){memZoneCfg.storyModes={...mc.storyModes,...(memZoneCfg.storyModes||{})};memChanged=true;}
if(mc.banOriginalByStory&&typeof mc.banOriginalByStory==='object'){memZoneCfg.banOriginalByStory={...mc.banOriginalByStory,...(memZoneCfg.banOriginalByStory||{})};memChanged=true;}}
await saveAllStateNow();if(memChanged)await saveMemZoneCfgNow();refreshExtrasAcrossAllViews();renderAll();showPortalToast(`合并恢复完成：新增 ${added} 项${skipped?`，跳过重复 ${skipped} 项`:''}`,'ok',3800);return true;}
function openLocalFullBackupModal(){const portal=ensurePortal();portal.querySelector('.lmh-mask.bk-full')?.remove();const mask=document.createElement('div');mask.className='lmh-mask bk-full';portal.appendChild(mask);let pasteOpen=false;const draw=()=>{const lastStr=localBackupMeta.lastBackupAt?formatPlazaTime(localBackupMeta.lastBackupAt):'尚未导出过全量备份';mask.innerHTML=`
        <div class="lmh-dialog" style="width:min(440px,95vw);">
          <div class="lmh-d-head">
            <span>本地全量备份与一键恢复</span>
            <button type="button" class="lmh-d-close" data-x>${ico('close')}</button>
          </div>

          <div class="lmh-bk-summary">
            <div style="font-size:11px;font-weight:800;color:#2F5585;">上次全量备份：${escHtml(lastStr)}</div>
            <div style="font-size:10.5px;color:#475F7A;line-height:1.5;">
              当前核心资产：人设 ${state.maskLibrary.length} · 共享 ${state.maskSharedLibrary.length} · 世界书母本 ${state.wbMasterBooks.length} · 条目 ${state.wbMasterEntries.length} · 指令 ${state.quickCmds.length} · 番外 ${state.extraStories.length}
            </div>
            <div style="font-size:10px;color:#6E8196;line-height:1.45;">
              说明：打包上述全部核心资料、绑定关系与记忆区配置；<b>绝不含</b>账号密码、登录凭证与云同步密钥。
            </div>
          </div>

          <div class="lmh-ex-io-card">
            <div class="lmh-ex-io-title">1. 导出全量本地备份</div>
            <div class="lmh-ex-io-desc">电脑与安卓推荐直接下载 .json 文件；如手机端个别脚本管理器拦截下载，可点「复制备份文本」粘贴到备忘录或文件传输助手保存。</div>
            <div class="lmh-ex-io-grid2">
              <button type="button" class="lmh-d-btn primary" id="bk-dl-json" style="justify-content:center;">${ico('exportTray')}<span>下载备份 (.json)</span></button>
              <button type="button" class="lmh-d-btn" id="bk-cp-txt" style="justify-content:center;">${ico('fileText')}<span>复制备份文本</span></button>
            </div>
          </div>

          <div class="lmh-ex-io-card">
            <div class="lmh-ex-io-title">2. 一键恢复备份（安全合并）</div>
            <div class="lmh-ex-io-desc">支持导入全量备份或旧版/单模块 JSON，自动去重并保留现有资料（绝不清空覆盖），绑定关系自动重映射。</div>
            <div class="lmh-ex-io-grid2">
              <button type="button" class="lmh-d-btn primary" id="bk-pick-file" style="justify-content:center;">${ico('folder')}<span>选择 .json 恢复</span></button>
              <button type="button" class="lmh-d-btn" id="bk-tgl-paste" style="justify-content:center;"><span>粘贴文本恢复 ${pasteOpen?'▴':'▾'}</span></button>
            </div>
            <input type="file" id="bk-file-inp" accept=".json,application/json,text/plain" hidden>
            ${pasteOpen?`
              <div class="lmh-bk-paste-box">
                <textarea class="lmh-bk-mono-ta" id="bk-paste-ta" rows="4" placeholder="在此长按粘贴完整 JSON 备份文本..."></textarea>
                <button type="button" class="lmh-uid-act-btn primary" id="bk-paste-go">从粘贴文本立即恢复</button>
              </div>
            `:''}
          </div>
        </div>
      `;mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.querySelector('#bk-dl-json').onclick=async()=>{await exportAllCoreBackupJson();if(mask.isConnected)draw();};mask.querySelector('#bk-cp-txt').onclick=async()=>{await copyAllCoreBackupText();if(mask.isConnected)draw();};const fInp=mask.querySelector('#bk-file-inp');mask.querySelector('#bk-pick-file').onclick=()=>fInp.click();fInp.onchange=async(e)=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;const ok=await parseAndMergeLocalBackupText(await f.text());if(ok&&mask.isConnected)draw();};mask.querySelector('#bk-tgl-paste').onclick=()=>{pasteOpen=!pasteOpen;draw();if(pasteOpen)setTimeout(()=>mask.querySelector('#bk-paste-ta')?.focus(),40);};mask.querySelector('#bk-paste-go')?.addEventListener('click',async()=>{const txt=mask.querySelector('#bk-paste-ta')?.value||'';const ok=await parseAndMergeLocalBackupText(txt);if(ok&&mask.isConnected){pasteOpen=false;draw();}});};mask.addEventListener('click',(e)=>{if(e.target===mask)mask.remove();});draw();}
async function clearTempCacheSafe(){if(!W.confirm('确认清理世界书自动快照与运行日志吗？\n\n仅清理可再生临时快照与日志，绝不动账号、人设面具、世界书母本和指令×番外库。'))return false;state.wbSnapshots=[];diagLogs=[];saveDiagLogs();storageHealth.writeError='';await saveAllStateNow();await checkBrowserStorageQuota(true);refreshStorageWarningUi();showPortalToast('已清理临时缓存，核心资料完好无损','ok');return true;}
function openGuideModal(){if(!panel)return;panel.querySelectorAll('.lmh-panel-mask').forEach((m)=>m.remove());const g=USAGE_GUIDES[state.view]||USAGE_GUIDES.home;const st=computeLocalStorageUsage();const isEmerg=isStorageEmergencyWarn();const persistTag=storageHealth.persisted===true?' · 防清理 ✓':(storageHealth.persisted===false?' · 防清理 常规':'');const quotaText=storageHealth.quotaLimit>0?`（浏览器已用 ${Math.round(storageHealth.quotaRatio*100)}% · 剩 ${formatBytesSize(storageHealth.quotaRemain)}）`:'';const mask=document.createElement('div');mask.className='lmh-panel-mask gd-m';mask.innerHTML=`
      <div class="lmh-panel-dialog">
        <div class="lmh-pd-head">
          <span>${escHtml(g.title)}</span>
          <button type="button" class="lmh-pd-close" data-x aria-label="关闭">${ico('close')}</button>
        </div>
        <div class="lmh-pd-scroll">
          <div class="lmh-pd-storage-card ${(st.isWarn||isEmerg)?'is-warn':''}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
              <span style="font-size:11.5px;font-weight:850;color:${isEmerg?'#B83D54':'#3E5F8A'};">本地存储占用：约 ${formatBytesSize(st.totalBytes)}</span>
              <span style="font-size:10px;font-weight:750;color:#488261;">脚本库 ${st.gmOk?'✓':'×'} · 本地库 ${st.idbOk?'✓':'×'}${persistTag}</span>
            </div>
            ${quotaText?`<div style="font-size:10px;color:${storageHealth.quotaWarn?'#B83D54':'#5D6D80'};font-weight:${storageHealth.quotaWarn?'750':'600'};">${escHtml(quotaText)}</div>`:''}
            ${storageHealth.writeError?`<div style="font-size:10px;color:#B83D54;font-weight:750;">最近写入异常：${escHtml(storageHealth.writeError)}</div>`:''}
            <div style="font-size:10.5px;color:#5D6D80;line-height:1.5;">
              当前账号：人设 ${state.maskLibrary.length} 个 · 共享母本 ${state.maskSharedLibrary.length} 个 · 世界书母本 ${state.wbMasterEntries.length+state.wbMasterBooks.length} 项 · 角色缓存 ${state.roles.length} 张 · 临时快照 ${formatBytesSize(st.tempBytes)}
            </div>
            <div style="font-size:10px;color:#7C8B9C;line-height:1.45;">已启用双库互保与防清空护栏，清缓存或升级重装均保留；未开云同步建议定期点下方全量备份。</div>
            <div style="display:flex;flex-wrap:wrap;gap:5px;padding-top:2px;justify-content:flex-end;">
              <button type="button" class="lmh-btn sm" id="gd-clr-roles" style="height:25px;font-size:10px;padding:0 9px;">清理角色缓存</button>
              <button type="button" class="lmh-btn sm" id="gd-clr-tmp" style="height:25px;font-size:10px;padding:0 9px;">清理临时缓存</button>
              <button type="button" class="lmh-btn primary sm" id="gd-full-bk" style="height:25px;font-size:10px;padding:0 10px;">全量备份 / 恢复</button>
            </div>
          </div>
          ${g.items.map(([title,desc,warn])=>`
            <div class="lmh-pd-guide-card">
              <div class="lmh-pd-guide-title">${escHtml(title)}</div>
              <div class="lmh-pd-guide-desc">${escHtml(desc)}</div>
              ${warn?`<div class="lmh-pd-guide-warn">${escHtml(warn)}</div>`:''}
            </div>
          `).join('')}
        </div>
        <div class="lmh-pd-foot">
          <button type="button" class="lmh-btn primary sm" data-x>我知道了</button>
        </div>
      </div>
    `;panel.appendChild(mask);mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.addEventListener('click',(e)=>{if(e.target===mask)mask.remove();});mask.querySelector('#gd-clr-roles').onclick=async()=>{if(!W.confirm('确认清理角色与作者列表缓存吗？\n\n仅清理扫描得到的角色缓存，绝不动账号、人设面具、共享母本和世界书母本。'))return;state.roles=[];state.recentUncollected=[];state.recentLoadedOnce=false;state.recentSelectedIds.clear();state.authorWorksCache.clear();state.scenariosByChar.clear();allowEmptyRolesWrite=true;markUserExplicitEmptyKey(acctKey('roles_v3'));await saveAllStateNow();showPortalToast('已清理角色缓存','ok');renderAll();openGuideModal();};mask.querySelector('#gd-clr-tmp').onclick=async()=>{const ok=await clearTempCacheSafe();if(ok&&panel)openGuideModal();};mask.querySelector('#gd-full-bk').onclick=()=>{mask.remove();openLocalFullBackupModal();};}
function openLogModal(){if(!panel)return;panel.querySelectorAll('.lmh-panel-mask').forEach((m)=>m.remove());let tab='logs';const mask=document.createElement('div');mask.className='lmh-panel-mask lg-m';panel.appendChild(mask);const buildLogPlainText=()=>diagLogs.map((x)=>`[${new Date(x.t).toLocaleTimeString('zh-CN',{hour12:false})}] [${x.level}] ${x.msg}${x.detail?`\n  ↳ ${x.detail}`:''}`).join('\n');const draw=()=>{const bridgeLabel=pageBridgeStatus==='active'?'正常':(pageBridgeStatus==='blocked'?'受限':'待同步');const body=tab==='changelog'?SCRIPT_CHANGELOG.slice(0,5).map((it)=>`
            <div class="lmh-pd-guide-card">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:2px;">
                <span class="lmh-pd-guide-title">v${escHtml(it.version)}</span>
                <span style="font-size:10px;color:#8A96A6;">${escHtml(it.date)}</span>
              </div>
              <div class="lmh-pd-guide-desc">${(it.added||[]).map((t)=>`<div>· ${escHtml(t)}</div>`).join('')}</div>
            </div>
          `).join(''):(diagLogs.length?diagLogs.slice().reverse().map((x)=>`
            <div class="lmh-pd-log-row ${x.level==='err'||x.level==='error'?'is-err':(x.level==='warn'?'is-warn':'')}">
              <div><b>[${new Date(x.t).toLocaleTimeString('zh-CN',{hour12:false})}]</b> ${escHtml(x.msg)}</div>
              ${x.detail?`<div style="opacity:.78;margin-top:2px;">↳ ${escHtml(x.detail)}</div>`:''}
            </div>
          `).join(''):'<div style="text-align:center;color:#9C9694;padding:24px;font-size:11.5px;">暂无运行记录</div>');mask.innerHTML=`
        <div class="lmh-panel-dialog" style="height:100%;">
          <div class="lmh-pd-head">
            <span style="display:inline-flex;align-items:center;gap:6px;">${ico('fileText')}<span>日志</span></span>
            <button type="button" class="lmh-pd-close" data-x aria-label="关闭">${ico('close')}</button>
          </div>
          <div class="lmh-pd-tabs">
            <button type="button" class="lmh-pd-tab ${tab==='logs'?'active':''}" data-t="logs">运行记录 (${diagLogs.length})</button>
            <button type="button" class="lmh-pd-tab ${tab==='changelog'?'active':''}" data-t="changelog">更新内容</button>
          </div>
          ${tab==='logs'?`<div class="lmh-pd-meta-bar">当前版本 ${DISPLAY_VERSION} · 页面同步：${bridgeLabel}（已隐藏登录凭证）。</div>`:''}
          <div class="lmh-pd-log-box">${body}</div>
          <div class="lmh-pd-foot">
            ${tab==='logs'?`
              <button type="button" class="lmh-btn primary flex1 sm" id="lg-cp">复制日志</button>
              <button type="button" class="lmh-btn sm" id="lg-exp">导出</button>
              <button type="button" class="lmh-btn sm" id="lg-clr">清空</button>
            `:`
              <button type="button" class="lmh-btn primary sm" data-x>我知道了</button>
            `}
          </div>
        </div>
      `;mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.querySelectorAll('[data-t]').forEach((b)=>{b.onclick=()=>{tab=b.dataset.t;draw();};});mask.querySelector('#lg-cp')?.addEventListener('click',()=>{void copyToClipboard(buildLogPlainText()).then((ok)=>showPortalToast(ok?'已复制诊断日志':'复制失败',ok?'ok':'warn'));});mask.querySelector('#lg-exp')?.addEventListener('click',()=>{downloadBlobFile(`Lumao运行日志_${getTodayDateKey()}.txt`,new Blob([buildLogPlainText()||'暂无日志'],{type:'text/plain;charset=utf-8'}));showPortalToast('已导出运行日志','ok');});mask.querySelector('#lg-clr')?.addEventListener('click',()=>{if(!diagLogs.length||!W.confirm('确认清空全部运行记录吗？'))return;diagLogs=[];saveDiagLogs();showPortalToast('已清空运行记录','ok');draw();});};mask.addEventListener('click',(e)=>{if(e.target===mask)mask.remove();});draw();}
function groupRolesByAuthorForExport(list){const map=new Map();for(const r of(list||[])){const uid=String(r.creatorUid||'').trim();const name=String(r.creatorNickName||'').trim()||(uid?`作者 ${uid.slice(-4)}`:'未知作者');const key=uid||`name:${name}`;if(!map.has(key))map.set(key,{uid,name,items:[]});map.get(key).items.push(r);}
const groups=[...map.values()];groups.forEach((g)=>g.items.sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),'zh-CN')));groups.sort((a,b)=>(b.items.length-a.items.length)||a.name.localeCompare(b.name,'zh-CN'));return groups;}
function exportRolesSimpleWordDocx(){if(!state.roles.length){showPortalToast('请先在角色总览扫描收藏角色后再导出','warn');return;}
const pubList=state.roles.filter((r)=>!r.isHidden);const hidList=state.roles.filter((r)=>r.isHidden);const pubGroups=groupRolesByAuthorForExport(pubList);const hidGroups=groupRolesByAuthorForExport(hidList);const paras=[{text:'Lumao 角色卡极简清单',bold:true,sz:32,color:'1E40AF',after:80},{text:`导出时间：${new Date().toLocaleString('zh-CN')} · 共 ${state.roles.length} 张（公开 ${pubList.length} 张 · 已隐藏 ${hidList.length} 张）`,sz:18,color:'64748B',after:180},];if(pubGroups.length){paras.push({text:`一、公开收藏角色（${pubList.length} 张 · ${pubGroups.length} 位作者）`,bold:true,sz:25,color:'1D4ED8',borderBottom:'BFDBFE',before:120,after:80});for(const grp of pubGroups){paras.push({text:`${grp.name}（${grp.items.length} 张）`,bold:true,sz:21,color:'2563EB',before:90,after:36,indentLeft:140});for(const r of grp.items){paras.push({text:`· ${r.name||'未命名角色'}`,sz:20,color:'2B2B2B',indentLeft:320,after:28});}}}
if(hidGroups.length){paras.push({text:`已隐藏（${hidList.length} 张）`,bold:true,sz:25,color:'DC2626',borderBottom:'FECACA',before:200,after:80});for(const grp of hidGroups){paras.push({text:`${grp.name}（${grp.items.length} 张）`,bold:true,sz:21,color:'B91C1C',before:90,after:36,indentLeft:140});for(const r of grp.items){paras.push({runs:[{text:`· ${r.name||'未命名角色'}`,sz:20,color:'374151'},{text:'（已隐藏）',sz:18,color:'9CA3AF'},],indentLeft:320,after:28,});}}}
const blob=buildSimpleWordDocxBlob(paras);downloadBlobFile(`Lumao极简角色清单_${getTodayDateKey()}.docx`,blob);showPortalToast(`已导出极简角色清单 Word（${state.roles.length} 张）`,'ok');}
function exportRolesDetailExcel(){if(!state.roles.length){showPortalToast('请先在角色总览扫描收藏角色后再导出','warn');return;}
const ordered=[...state.roles.filter((r)=>!r.isHidden),...state.roles.filter((r)=>r.isHidden),];const origin=location.origin||'https://www.lumao.chat';const rowsHtml=ordered.map((r,idx)=>{const tags=normalizeRoleTagList(r.tagSet,r.categoryDesc).join('、');const detailUrl=`${origin}/home?detail=${r.characterId}`;const chatUrl=r.storyId?`${origin}/story/${r.characterId}/${r.storyId}`:'';const histCnt=Array.isArray(r.historyStories)&&r.historyStories.length?r.historyStories.length:(r.storyId?1:0);const isChatted=histCnt>0;const bg=r.isHidden?'#FFF5F6':(idx%2===1?'#F8FBFF':'#FFFFFF');return`<tr style="background:${bg};">
        <td style="mso-number-format:'\\@';text-align:center;">${idx+1}</td>
        <td><b>${escHtml(r.name||'未命名角色')}</b></td>
        <td>${escHtml(r.creatorNickName||'')}</td>
        <td style="mso-number-format:'\\@';">${escHtml(r.creatorUid||'')}</td>
        <td style="text-align:center;color:${r.isHidden?'#C24A60':'#2D7A52'};">${r.isHidden?'已隐藏':'公开'}</td>
        <td style="text-align:center;">${isChatted?'是':'否'}</td>
        <td style="mso-number-format:'\\@';text-align:center;">${histCnt}</td>
        <td>${escHtml(tags)}</td>
        <td><a href="${escHtml(detailUrl)}">${escHtml(detailUrl)}</a></td>
        <td>${chatUrl?`<a href="${escHtml(chatUrl)}">${escHtml(chatUrl)}</a>`:''}</td>
        <td style="mso-number-format:'\\@';">${escHtml(r.characterId)}</td>
      </tr>`;}).join('');const html=`<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="utf-8"/><style>
        body{font-family:"Microsoft YaHei",sans-serif;font-size:12px;}
        table{border-collapse:collapse;width:100%;}
        th{background:#2563EB;color:#FFFFFF;font-weight:bold;padding:8px 10px;border:1px solid #1D4ED8;white-space:nowrap;}
        td{padding:6px 9px;border:1px solid #D6E2F0;vertical-align:middle;}
        a{color:#2563EB;text-decoration:underline;}
      </style></head>
      <body>
        <table>
          <thead><tr>
            <th>序号</th><th>角色名字</th><th>作者名字</th><th>作者UID</th><th>可见状态</th>
            <th>是否已聊</th><th>已聊线数</th><th>标签</th><th>角色详情链接</th><th>对话直达链接</th><th>角色ID</th>
          </tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </body></html>`;downloadBlobFile(`Lumao角色卡明细_${getTodayDateKey()}.xls`,new Blob(['\uFEFF',html],{type:'application/vnd.ms-excel;charset=utf-8'}));showPortalToast(`已导出完整明细 Excel（${ordered.length} 张）`,'ok');}
function exportRolesLinksWordDocx(){if(!state.roles.length){showPortalToast('请先在角色总览扫描收藏角色后再导出','warn');return;}
const origin=location.origin||'https://www.lumao.chat';const pubList=state.roles.filter((r)=>!r.isHidden);const hidList=state.roles.filter((r)=>r.isHidden);const pubGroups=groupRolesByAuthorForExport(pubList);const hidGroups=groupRolesByAuthorForExport(hidList);const paras=[{text:'Lumao 角色直达链接目录',bold:true,sz:32,color:'1E40AF',after:80},{text:`导出时间：${new Date().toLocaleString('zh-CN')} · 共 ${state.roles.length} 张（公开 ${pubList.length} 张 · 已隐藏 ${hidList.length} 张 · 点击蓝色链接可直达网页）`,sz:18,color:'64748B',after:180},];const renderRoleLinkLine=(r,isHidden)=>{const chatUrl=r.storyId?`${origin}/story/${r.characterId}/${r.storyId}`:'';const detailUrl=`${origin}/home?detail=${r.characterId}`;const bestUrl=chatUrl||detailUrl;const runs=[{text:`· ${r.name||'未命名角色'}：`,bold:true,sz:20,color:isHidden?'4B5563':'2B2B2B'},{text:bestUrl,sz:19,href:bestUrl},];if(chatUrl&&!isHidden){runs.push({text:'  （',sz:17,color:'94A3B8'});runs.push({text:'详情页',sz:17,href:detailUrl});runs.push({text:'）',sz:17,color:'94A3B8'});}else if(isHidden){runs.push({text:chatUrl?'（已隐藏 · 附已聊会话链接）':'（已隐藏）',sz:17,color:'9CA3AF'});}
paras.push({runs,indentLeft:300,after:40});};const renderAuthorHead=(grp,isHidden)=>{const profileUrl=grp.uid?`${origin}/profile/${grp.uid}`:'';const runs=[{text:`${grp.name}`,bold:true,sz:21,color:isHidden?'B91C1C':'1D4ED8'}];if(grp.uid){runs.push({text:'（UID: ',sz:18,color:'64748B'});runs.push({text:grp.uid,sz:18,href:profileUrl});runs.push({text:` · ${grp.items.length} 张）`,sz:18,color:'64748B'});}else{runs.push({text:`（${grp.items.length} 张）`,sz:18,color:'64748B'});}
paras.push({runs,before:100,after:40,indentLeft:120});};if(pubGroups.length){paras.push({text:`一、公开收藏角色（${pubList.length} 张）`,bold:true,sz:25,color:'1D4ED8',borderBottom:'BFDBFE',before:120,after:80});for(const grp of pubGroups){renderAuthorHead(grp,false);grp.items.forEach((r)=>renderRoleLinkLine(r,false));}}
if(hidGroups.length){paras.push({text:`已隐藏角色（${hidList.length} 张）`,bold:true,sz:25,color:'DC2626',borderBottom:'FECACA',before:200,after:80});for(const grp of hidGroups){renderAuthorHead(grp,true);grp.items.forEach((r)=>renderRoleLinkLine(r,true));}}
const blob=buildSimpleWordDocxBlob(paras);downloadBlobFile(`Lumao角色链接目录_${getTodayDateKey()}.docx`,blob);showPortalToast(`已导出带链接 Word 目录（${state.roles.length} 张）`,'ok');}
function openRoleExportModal(){if(!state.roles.length){showToast('请先在角色总览扫描收藏角色后再导出','warn');return;}
const portal=ensurePortal();portal.querySelector('.lmh-mask.rl-exp')?.remove();const pubCnt=state.roles.filter((r)=>!r.isHidden).length;const hidCnt=state.roles.length-pubCnt;const mask=document.createElement('div');mask.className='lmh-mask rl-exp';mask.innerHTML=`
      <div class="lmh-dialog" style="width:min(440px,95vw);">
        <div class="lmh-d-head">
          <span>选择导出方式（共 ${state.roles.length} 张收藏）</span>
          <button type="button" class="lmh-d-close" data-x>${ico('close')}</button>
        </div>

        <div class="lmh-ex-io-card">
          <div class="lmh-ex-io-title">1. 极简角色清单（Word .docx · 无链接）</div>
          <div class="lmh-ex-io-desc">纯文字清爽盘点各作者名下角色（按「作者 → 角色」分组），已隐藏卡片统一列在文末「已隐藏」区。</div>
          <button type="button" class="lmh-uid-act-btn primary" id="re-word-simple">${ico('fileText')}<span>导出极简 Word 清单（${state.roles.length} 张）</span></button>
        </div>

        <div class="lmh-ex-io-card">
          <div class="lmh-ex-io-title">2. 全部角色卡明细（Excel .xls）</div>
          <div class="lmh-ex-io-desc">导出全部 11 列完整信息（角色名、作者/UID、可见状态、已聊状态、开场白数、标签、详情与对话链接、角色 ID），零乱码、长 ID 不变科学计数法、链接可直接点击。</div>
          <button type="button" class="lmh-uid-act-btn" id="re-excel-all">${ico('exportTray')}<span>导出全部角色明细 Excel（${state.roles.length} 张）</span></button>
        </div>

        <div class="lmh-ex-io-card">
          <div class="lmh-ex-io-title">3. 带链接角色目录（Word .docx）</div>
          <div class="lmh-ex-io-desc">按「作者名（UID）→ 角色名：直达链接」分组排版，正文内链接可直接点击跳转；已隐藏角色统一列在文末。</div>
          <button type="button" class="lmh-uid-act-btn" id="re-word-links">${ico('link')}<span>导出带链接 Word 目录（${pubCnt} 公开 / ${hidCnt} 隐藏）</span></button>
        </div>
      </div>
    `;portal.appendChild(mask);mask.querySelectorAll('[data-x]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.addEventListener('click',(e)=>{if(e.target===mask)mask.remove();});mask.querySelector('#re-word-simple').onclick=()=>{mask.remove();exportRolesSimpleWordDocx();};mask.querySelector('#re-excel-all').onclick=()=>{mask.remove();exportRolesDetailExcel();};mask.querySelector('#re-word-links').onclick=()=>{mask.remove();exportRolesLinksWordDocx();};}
function renderHeader(){if(!headerTitleEl)return;const isHome=state.view==='home',isRoleExportView=(state.view==='home'||state.view==='roles'),isIoView=(state.view==='masks'||state.view==='extras'),isPlaza=state.view==='plaza';const isPlazaList=isPlaza&&plazaRuntime.subPage==='list';const titles={home:SCRIPT_NAME,accounts:'账号管理',roles:'角色总览',masks:'人设面具',worldbook:'世界书管理',extras:'指令 × 番外库',plaza:'指令广场',memory:'记忆区'};const expBtn=panel.querySelector('#lmh-btn-export'),ioBtn=panel.querySelector('#lmh-btn-io'),pzAuthBtn=panel.querySelector('#lmh-btn-plaza-auth'),guideDot=panel.querySelector('#lmh-guide-dot');if(expBtn)expBtn.hidden=!isRoleExportView;if(ioBtn)ioBtn.hidden=!isIoView;if(guideDot)guideDot.hidden=!isStorageEmergencyWarn();if(pzAuthBtn){pzAuthBtn.hidden=!isPlazaList;if(isPlazaList){const prof=plazaRuntime.creatorProfile;pzAuthBtn.className=`lmh-icon-btn ${prof?'is-plaza-verified':''}`;pzAuthBtn.innerHTML=prof?`${ico('user')}<span>创作者：${escHtml(prof.author)}</span>`:`${ico('lock')}<span>创作者验证</span>`;}}
if(isHome){headerTitleEl.innerHTML=`<span class="lmh-title-star" aria-hidden="true">${ico('starBadge')}</span><span class="lmh-title">${escHtml(SCRIPT_NAME)}</span><span class="lmh-ver-btn">${DISPLAY_VERSION}</span>`;}else if(isPlaza&&plazaRuntime.subPage!=='list'){const subTitle=plazaRuntime.subPage==='auth'?(plazaRuntime.creatorProfile?'创作者管理':'创作者身份验证'):(plazaRuntime.editorDraft?.id?'编辑作品':'发布新作品');headerTitleEl.innerHTML=`<button type="button" class="lmh-back-btn" id="lmh-go-plaza-list">${ico('back')}<span>广场</span></button><span class="lmh-title">${escHtml(subTitle)}</span>`;headerTitleEl.querySelector('#lmh-go-plaza-list').onclick=()=>{plazaRuntime.subPage='list';renderAll();};}else{headerTitleEl.innerHTML=`<button type="button" class="lmh-back-btn" id="lmh-go-home">${ico('back')}<span>主页</span></button><span class="lmh-title">${escHtml(titles[state.view]||SCRIPT_NAME)}</span>`;headerTitleEl.querySelector('#lmh-go-home').onclick=()=>navigateTo('home');}}
function renderHomeView(){listEl.classList.add('is-home');controlsEl.innerHTML='';const w=state.currentUser?.wallet;const followCnt=state.followTotal||state.currentUser?.followerCount||0;const roleCnt=state.roles.length;const hiddenCnt=state.roles.filter((r)=>r.isHidden).length;const accLabel=getCurrentAccountDisplayLabel();const accSub=`${accLabel}${w?` · ${formatCompactNum(w.total)}`:''}`;const showEmergWarn=isStorageEmergencyWarn();const show14Remind=!showEmergWarn&&shouldShow14DayBackupReminder();const emergDesc=storageHealth.writeError?`检测到本地存储写入异常（${storageHealth.writeError}），刚刚的改动可能未保存，请立即清理临时缓存或导出全量备份。`:(storageHealth.quotaWarn?`浏览器存储已用 ${Math.round(storageHealth.quotaRatio*100)}%（剩约 ${formatBytesSize(storageHealth.quotaRemain)}），请立即清理临时缓存或导出全量备份防丢失。`:'脚本双库写入均不可用，请立即导出全量本地备份以防资料丢失。');const coreAssetCnt=countCoreLocalAssets();listEl.innerHTML=`
      <div class="lmh-home-wrap">
        <div class="lmh-home-main">
          ${showEmergWarn?`
            <div class="lmh-home-warn-card">
              <div class="lmh-home-warn-head"><span>⚠ 本地空间预警</span></div>
              <div class="lmh-home-warn-desc">${escHtml(emergDesc)}</div>
              <div class="lmh-home-warn-acts">
                <button type="button" class="lmh-btn sm" id="hm-warn-clr" style="height:26px;font-size:10.5px;">清理临时缓存</button>
                <button type="button" class="lmh-btn primary sm" id="hm-warn-bk" style="height:26px;font-size:10.5px;flex:1;">立即全量备份</button>
              </div>
            </div>
          `:''}
          <div class="lmh-home-top-row">
            <div class="lmh-home-summary">
              <span class="lmh-sum-badge">数据总览</span>
              <div class="lmh-sum-grid">
                <div><div class="lmh-sum-num">${followCnt}</div><div class="lmh-sum-lbl">关注作者</div></div>
                <div><div class="lmh-sum-num" style="color:#6B72A8;">${roleCnt}</div><div class="lmh-sum-lbl">角色卡数量</div></div>
                <div><div class="lmh-sum-num" style="color:#C25567;">${hiddenCnt}</div><div class="lmh-sum-lbl">隐藏数量</div></div>
              </div>
            </div>
            <button type="button" class="lmh-home-acc-card" data-go="accounts">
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
              <div class="lmh-roles-hero-desc">角色 / 开场白 / 人设三级管理、世界书切换与免刷新应用</div>
            </button>
            <div class="lmh-home-sync-tile lmh-home-mem-tile ${memZoneCfg.enabled?'is-tool-on':''}" data-go="memory" role="button" tabindex="0">
              <div class="lmh-home-sync-ico">${ico('miniMoon')}</div>
              <div class="lmh-home-sync-lbl">${escHtml(getActiveMemModeLabel())}</div>
              <button type="button" class="lmh-bubble-switch ${memZoneCfg.enabled?'is-on':''}" id="lmh-home-mem-sw" aria-label="记忆区开关">
                <span class="lmh-bubble-switch-knob"></span>
              </button>
            </div>
          </div>

          <button type="button" class="lmh-roles-hero-card" data-go="worldbook">
            <div class="lmh-roles-hero-top">
              <div class="lmh-roles-hero-ico">${ico('book')}</div>
              <div class="lmh-roles-hero-title">世界书管理</div>
              <div class="lmh-menu-right"><span class="lmh-menu-badge">${state.wbList.length} 本</span><span style="color:#B4C7DC;display:inline-flex;">${ico('chevRight')}</span></div>
            </div>
            <div class="lmh-roles-hero-desc">我的世界书母本库、全部世界书条目管理与一键体检</div>
          </button>

          <div class="lmh-home-plaza-row">
            <button type="button" class="lmh-home-plaza-tile" data-go="plaza">
              ${hasPlazaUnreadNew()?'<span class="lmh-plaza-new-badge">NEW</span>':''}
              <div class="lmh-home-sync-ico">${ico('spark')}</div>
              <div class="lmh-home-plaza-lbl">广场</div>
              <div class="lmh-home-plaza-sub">${getPlazaHomeSubLabel()}</div>
            </button>
            <button type="button" class="lmh-roles-hero-card" data-go="extras">
              <div class="lmh-roles-hero-top">
                <div class="lmh-roles-hero-ico">${ico('fileText')}</div>
                <div class="lmh-roles-hero-title">指令 × 番外库</div>
                <div class="lmh-menu-right"><span class="lmh-menu-badge">指令 ${state.quickCmds.length} · 番外 ${state.extraStories.length}</span><span style="color:#B4C7DC;display:inline-flex;">${ico('chevRight')}</span></div>
              </div>
              <div class="lmh-roles-hero-desc">分组管理单次/长期世界书指令与番外一键填入</div>
            </button>
          </div>
          ${show14Remind?`
            <div class="lmh-home-remind-card">
              <div class="lmh-home-remind-head">
                <span>已超过 ${BACKUP_REMIND_DAYS} 天未本地备份</span>
                <button type="button" class="lmh-home-snooze-btn" id="hm-rm-snooze">稍后提醒</button>
              </div>
              <div class="lmh-home-remind-desc">当前未开启云同步，本机已累计 ${coreAssetCnt} 项核心资料，建议顺手导出一份全量备份防清理。</div>
              <button type="button" class="lmh-btn primary sm" id="hm-rm-bk" style="width:100%;height:27px;font-size:11px;">立即全量备份</button>
            </div>
          `:''}
        </div>

        <div class="cmh-home-footer">
          <div class="lmh-lume-divider" aria-hidden="true"><span class="lmh-lume-dot"></span><span class="lmh-lume-moon">${ico('miniMoon')}</span><span class="lmh-lume-dot"></span></div>
          <div class="cmh-home-update-float-row">
            <button type="button" class="cmh-home-update-pill" id="cmh-home-log-btn" title="查看运行记录与版本更新内容">
              <svg class="cmh-svg" viewBox="0 0 24 24"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/></svg>
              <span>日志</span>
            </button>
            <div class="cmh-home-float-right">
              <button type="button" class="cmh-home-update-pill ${getPsHomeStatusClass()}" id="ps-open" title="私人云同步">
                <span class="cmh-ps-dot" aria-hidden="true"></span>
                <svg class="cmh-svg" viewBox="0 0 24 24"><path d="M6.8 17.5H6a4.5 4.5 0 0 1-.42-8.98A6 6 0 0 1 17.2 7.1 4 4 0 0 1 20 11a3.9 3.9 0 0 1-1.3 2.9"/><rect x="10" y="14" width="8" height="6" rx="1.5"/><path d="M12 14v-1.8a2 2 0 0 1 4 0V14"/></svg>
                <span>云端同步</span>
              </button>
              <button type="button" class="cmh-home-update-pill ${state.updateAvailable?'is-update-new':''}" id="cmh-home-update-tile" ${state.updateChecking?'disabled':''} title="${state.updateAvailable?`发现新版 v${escHtml(state.latestVersion)}，点击前往更新`:'检查云端脚本更新'}">
                <svg class="cmh-svg" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
                <span>${state.updateChecking?'检查中...':(state.updateAvailable?`更新 v${escHtml(state.latestVersion)}`:'检查更新')}</span>
              </button>
            </div>
          </div>
          <div class="lmh-author-credit">
            <div>${escHtml(SCRIPT_NAME)} · 作者 <b>Choyi</b> · 反馈 <button type="button" class="lmh-credit-mail" id="lmh-copy-mail" title="点击复制反馈邮箱">${FEEDBACK_EMAIL}</button></div>
            <div><b>禁止二传二改，仅限交流学习使用</b></div>
          </div>
        </div>
      </div>
    `;listEl.querySelectorAll('[data-go]').forEach((b)=>{b.onclick=(e)=>{if(!e.target.closest('#lmh-home-mem-sw'))navigateTo(b.dataset.go);};});listEl.querySelector('#lmh-home-mem-sw').onclick=(e)=>{e.stopPropagation();void setMemZoneEnabled(!memZoneCfg.enabled);};listEl.querySelector('#hm-warn-clr')?.addEventListener('click',()=>{void clearTempCacheSafe();});listEl.querySelector('#hm-warn-bk')?.addEventListener('click',()=>openLocalFullBackupModal());listEl.querySelector('#hm-rm-bk')?.addEventListener('click',()=>openLocalFullBackupModal());listEl.querySelector('#hm-rm-snooze')?.addEventListener('click',async()=>{localBackupMeta.snoozeUntil=Date.now()+BACKUP_SNOOZE_DAYS*24*3600*1000;await saveLocalBackupMetaNow();showToast(`已延后 ${BACKUP_SNOOZE_DAYS} 天再提醒`,'ok');renderHomeView();});listEl.querySelector('#cmh-home-log-btn').onclick=()=>openLogModal();listEl.querySelector('#ps-open').onclick=()=>openPrivateCloudModal();listEl.querySelector('#cmh-home-update-tile').onclick=()=>{if(state.updateAvailable)openScriptUpdateInstall();else void checkForScriptUpdate(true);};listEl.querySelector('#lmh-copy-mail').onclick=()=>{void copyToClipboard(FEEDBACK_EMAIL).then((ok)=>{showToast(ok?`已复制问题反馈邮箱：${FEEDBACK_EMAIL}`:`反馈邮箱：${FEEDBACK_EMAIL}`,'ok');});};}
function renderAccountsView(){listEl.classList.remove('is-home');const cur=state.currentUser;const matchedCur=cur?state.accountsVault.find((a)=>String(a.uid)===String(cur.uid)):null;controlsEl.innerHTML=`
      <div class="lmh-btn-row">
        <button type="button" class="lmh-btn primary flex1" id="acc-add">${ico('plus')}<span>添加账号</span></button>
        <button type="button" class="lmh-btn" id="acc-ref">${ico('refresh')}<span>刷新</span></button>
      </div>
      <div class="lmh-acc-watch-bar">
        <span>即时扣费提醒</span>
        <button type="button" class="lmh-mini-switch ${state.costAlertEnabled?'is-on':''}" id="acc-watch-sw" aria-label="即时扣费提醒开关"></button>
      </div>
    `;controlsEl.querySelector('#acc-add').onclick=()=>openAccountEditorModal(null);controlsEl.querySelector('#acc-ref').onclick=()=>void syncCurrentUserSnapshot(false);controlsEl.querySelector('#acc-watch-sw').onclick=()=>{state.costAlertEnabled=!state.costAlertEnabled;scheduleSaveAll();showToast(state.costAlertEnabled?'即时扣费提醒：已开启':'即时扣费提醒：已关闭','ok');renderAccountsView();};const renderWalletBox=(w)=>`
      <div class="lmh-acc-gem-box">
        <div class="lmh-acc-bal-col">
          <div class="lmh-acc-bal-main">剩余喵币 ${w?formatCompactNum(w.total):'--'}</div>
          <div class="lmh-acc-bal-sub">
            <span class="lmh-coin-copper">铜 ${w?`${w.copper}/${w.copperLimit}`:'-'}</span>
            <span>·</span>
            <span class="lmh-coin-silver">银 ${w?formatCompactNum(w.silver):'-'}</span>
            <span>·</span>
            <span class="lmh-coin-gold">金 ${w?formatCompactNum(w.gold):'-'}</span>
          </div>
        </div>
        <div class="lmh-acc-vip-col">${renderCoexistVipBadgesHtml(w)}</div>
      </div>
    `;const curUnsavedHtml=cur&&!matchedCur?`
      <div class="lmh-acc-card is-current">
        <div class="lmh-acc-head-row">
          ${cur.avatarUrl?`<img class="lmh-acc-avatar" src="${escHtml(cur.avatarUrl)}">`:`<div class="lmh-acc-avatar-ph">${escHtml((cur.nickName||'U').slice(0,1))}</div>`}
          <div style="min-width:0;flex:1;">
            <div style="font-size:13px;font-weight:800;color:#3E3431;display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
              <span>${escHtml(cur.nickName)}</span><span class="lmh-pill ice">当前登录 · 未保存</span>
            </div>
            <div style="font-size:10px;color:#766E6B;margin-top:3px;">UID ${escHtml(cur.uid)}${cur.email?` · ${escHtml(cur.email)}`:''}</div>
          </div>
        </div>
        ${renderWalletBox(cur.wallet)}
        <div class="lmh-card-footer">
          <button type="button" class="lmh-jump-link" id="acc-cur-save">${ico('plus')}<span>保存此账号</span></button>
          <button type="button" class="lmh-jump-link secondary" id="acc-cur-bill">${ico('fileText')}<span>账单速览</span></button>
        </div>
      </div>
    `:'';const sorted=state.accountsVault.slice().sort((a,b)=>((matchedCur&&String(matchedCur.uid)===String(b.uid))?1:0)-((matchedCur&&String(matchedCur.uid)===String(a.uid))?1:0));const cardsHtml=sorted.map((acc)=>{const isCur=Boolean(cur&&String(acc.uid)===String(cur.uid));return`
        <div class="lmh-acc-card ${isCur?'is-current':''}">
          <div class="lmh-acc-head-row">
            ${acc.avatarUrl?`<img class="lmh-acc-avatar" src="${escHtml(acc.avatarUrl)}">`:`<div class="lmh-acc-avatar-ph">${escHtml((acc.label||'U').slice(0,1))}</div>`}
            <div style="min-width:0;flex:1;">
              <div style="font-size:13px;font-weight:800;color:#3E3431;display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                <span>${escHtml(acc.label)}</span>
                ${isCur?'<span class="lmh-pill ice">当前登录</span>':''}
                <span style="margin-left:auto;display:inline-flex;align-items:center;gap:5px;">
                  ${acc.password?'<span class="lmh-pill ice">已存密码</span>':''}
                  <button type="button" class="lmh-jump-link secondary" data-ac-ed="${escHtml(acc.uid)}">${ico('edit')}<span>编辑</span></button>
                </span>
              </div>
              <div style="font-size:10px;color:#766E6B;margin-top:3px;">${escHtml(acc.nickName)} · UID ${escHtml(acc.uid)}${acc.email?` · ${escHtml(acc.email)}`:''}</div>
            </div>
          </div>
          ${renderWalletBox(acc.wallet)}
          <div class="lmh-card-footer">
            ${!isCur?`<button type="button" class="lmh-jump-link" data-ac-sw="${escHtml(acc.uid)}">${ico('switchAcc')}<span>一键切换</span></button>`:''}
            <button type="button" class="lmh-jump-link secondary" data-ac-bill="${escHtml(acc.uid)}">${ico('fileText')}<span>账单速览</span></button>
            <button type="button" class="lmh-jump-link danger-soft" data-ac-del="${escHtml(acc.uid)}" style="margin-left:auto;">${ico('trash')}<span>删除</span></button>
          </div>
        </div>
      `;}).join('');listEl.innerHTML=`${curUnsavedHtml}${cardsHtml||(!curUnsavedHtml?'<div class="lmh-empty">还没有保存账号，点上方「+ 添加账号」保存主号或登录小号。</div>':'')}`;listEl.querySelector('#acc-cur-save')?.addEventListener('click',()=>void saveCurrentAccountToVault());listEl.querySelector('#acc-cur-bill')?.addEventListener('click',()=>openBillFloatCard(null));listEl.querySelectorAll('[data-ac-sw]').forEach((b)=>{b.onclick=()=>{const h=state.accountsVault.find((x)=>String(x.uid)===b.dataset.acSw);if(h)void switchToVaultAccount(h);};});listEl.querySelectorAll('[data-ac-bill]').forEach((b)=>{b.onclick=()=>{const h=state.accountsVault.find((x)=>String(x.uid)===b.dataset.acBill);if(h)openBillFloatCard(h);};});listEl.querySelectorAll('[data-ac-ed]').forEach((b)=>{b.onclick=()=>{const h=state.accountsVault.find((x)=>String(x.uid)===b.dataset.acEd);if(h)openAccountEditorModal(h);};});listEl.querySelectorAll('[data-ac-del]').forEach((b)=>{b.onclick=async()=>{if(!W.confirm('确认移除该已保存账号吗？'))return;state.accountsVault=state.accountsVault.filter((x)=>String(x.uid)!==b.dataset.acDel);if(state.accountsVault.length===0)markUserExplicitEmptyKey(GLOBAL_KEYS.accountsVault);await saveAllStateNow();renderAccountsView();};});}
function getFilteredRecentUncollectedList(){const rawQ=state.rolesSearch.trim();const terms=rawQ.toLowerCase().split(/\s+/).filter(Boolean);const matchTerms=(hay)=>!terms.length||terms.every((t)=>hay.includes(t.replace(/^#/,'')));return state.recentUncollected.filter((r)=>{const scStr=Array.isArray(r.historyStories)?r.historyStories.map((h)=>h.scenarioDesc||'').join(' '):'';return matchTerms(`${r.name} ${r.characterId} ${scStr}`.toLowerCase());});}
function renderRolesControlsBatchOnly(){if(state.view!=='roles')return;if(state.rolesTab==='authors'){const bar=controlsEl?.querySelector('#rl-au-batch-bar');if(!bar)return;const hasExpanded=state.authorExpandedUids.size>0;const uncol=getExpandedUncollectedAuthorWorks();const selList=uncol.filter((w)=>state.authorSelectedWorks.has(w.characterId));const allChecked=uncol.length>0&&selList.length===uncol.length;bar.innerHTML=`
        <button type="button" class="lmh-au-batch-btn" id="rl-au-selall-top" ${(hasExpanded&&uncol.length)?'':'disabled'}>
          ${ico('checkSq')}<span>${!hasExpanded?'展开后可全选':(allChecked?`取消全选(${uncol.length})`:`全选(${uncol.length})`)}</span>
        </button>
        <button type="button" class="lmh-au-batch-btn primary" id="rl-au-batch-col" ${(selList.length&&!state.rolesBatchBusy)?'':'disabled'}>
          ${ico('starOff')}<span>批量收藏(${selList.length})</span>
        </button>
      `;bar.querySelector('#rl-au-selall-top').onclick=()=>{if(!uncol.length)return;if(allChecked)uncol.forEach((w)=>state.authorSelectedWorks.delete(w.characterId));else uncol.forEach((w)=>state.authorSelectedWorks.add(w.characterId));renderRolesControlsBatchOnly();renderRolesListOnly();};bar.querySelector('#rl-au-batch-col').onclick=()=>void batchCollectSelectedWorks();return;}
if(state.rolesTab==='recent'){const bar=controlsEl?.querySelector('#rl-rc-batch-bar');if(!bar)return;const shown=getFilteredRecentUncollectedList();const selList=shown.filter((r)=>state.recentSelectedIds.has(r.characterId));const allChecked=shown.length>0&&selList.length===shown.length;const busy=state.recentLoading||state.rolesBatchBusy;bar.innerHTML=`
        <button type="button" class="lmh-au-batch-btn" id="rl-rc-selall" ${(shown.length&&!busy)?'':'disabled'}>
          ${ico('checkSq')}<span>${allChecked?`取消全选(${shown.length})`:`全选(${shown.length})`}</span>
        </button>
        <button type="button" class="lmh-au-batch-btn primary" id="rl-rc-batch-col" ${(selList.length&&!busy)?'':'disabled'}>
          ${ico('starOff')}<span>批量收藏(${selList.length})</span>
        </button>
      `;bar.querySelector('#rl-rc-selall').onclick=()=>{if(!shown.length)return;if(allChecked)shown.forEach((r)=>state.recentSelectedIds.delete(r.characterId));else shown.forEach((r)=>state.recentSelectedIds.add(r.characterId));renderRolesControlsBatchOnly();renderRolesListOnly();};bar.querySelector('#rl-rc-batch-col').onclick=()=>void batchCollectWorksList(selList,'已选对话');}}
function renderRolesView(){listEl.classList.remove('is-home');const hidCnt=state.roles.filter((r)=>r.isHidden).length;const authorCnt=getMergedAuthorsForRolesView().length;const recentCnt=state.recentUncollected.length;const isRecentTab=state.rolesTab==='recent';const busy=state.rolesScanning||state.recentLoading||state.rolesBatchBusy;controlsEl.innerHTML=`
      <div class="lmh-btn-row">
        ${isRecentTab?`
          <button type="button" class="lmh-btn sky" id="rl-rc-ref" ${busy?'disabled':''}>${ico('refresh')}<span>${state.recentLoading?'拉取中...':'刷新对话列表'}</span></button>
          <button type="button" class="lmh-btn primary flex1" id="rl-rc-colall" ${(recentCnt&&!busy)?'':'disabled'}>${ico('starOff')}<span>一键收藏全部 (${recentCnt})</span></button>
        `:`
          <button type="button" class="lmh-btn primary flex1" id="rl-scan" ${busy?'disabled':''}>${ico('scan')}<span>${state.rolesScanning?'扫描中...':'扫描全部收藏'}</span></button>
          <button type="button" class="lmh-btn sky" id="rl-sync-new" ${busy?'disabled':''}>${ico('refresh')}<span>同步新卡</span></button>
        `}
      </div>
      <div class="lmh-cat-grid-2">
        <button type="button" class="lmh-cat-chip ${state.rolesTab==='all'?'active':''}" data-rt="all">
          <span class="lmh-cat-num">${state.roles.length}</span>
          <span class="lmh-cat-lbl">全部收藏</span>
        </button>
        <button type="button" class="lmh-cat-chip ${state.rolesTab==='authors'?'active':''}" data-rt="authors">
          <span class="lmh-cat-num">${authorCnt}</span>
          <span class="lmh-cat-lbl">按作者</span>
        </button>
        <button type="button" class="lmh-cat-chip ${state.rolesTab==='hidden'?'active':''}" data-rt="hidden">
          <span class="lmh-cat-num">${hidCnt}</span>
          <span class="lmh-cat-lbl">已隐藏</span>
        </button>
        <button type="button" class="lmh-cat-chip ${state.rolesTab==='recent'?'active':''}" data-rt="recent">
          <span class="lmh-cat-num">${state.recentLoadedOnce||recentCnt>0?recentCnt:'·'}</span>
          <span class="lmh-cat-lbl">对话列表</span>
        </button>
      </div>
      <input type="search" class="lmh-input" id="rl-q" placeholder="${isRecentTab?'搜索未收藏角色名 / 角色ID / 开场白...':'搜索角色名 / 作者 / UID / 标签，多标签空格隔开...'}" value="${escHtml(state.rolesSearch)}">
      ${state.rolesTab==='authors'?'<div class="lmh-au-batch-grid" id="rl-au-batch-bar"></div>':''}
      ${isRecentTab?'<div class="lmh-au-batch-grid" id="rl-rc-batch-bar"></div>':''}
    `;controlsEl.querySelector('#rl-scan')?.addEventListener('click',()=>void scanCollectedRoles(false));controlsEl.querySelector('#rl-sync-new')?.addEventListener('click',()=>void scanCollectedRoles(true));controlsEl.querySelector('#rl-rc-ref')?.addEventListener('click',()=>void scanRecentUncollectedRoles(true));controlsEl.querySelector('#rl-rc-colall')?.addEventListener('click',()=>{const targets=getFilteredRecentUncollectedList();if(!targets.length){showToast('当前没有可收藏的未收藏角色','warn');return;}
if(targets.length>=5&&!W.confirm(`确认一键收藏当前列表中的 ${targets.length} 张未收藏角色吗？\n\n将自动安全限速逐张收藏，可随时点顶部「停止」。`))return;void batchCollectWorksList(targets,'对话列表');});controlsEl.querySelectorAll('[data-rt]').forEach((b)=>{b.onclick=()=>{const nextTab=b.dataset.rt;state.rolesTab=nextTab;renderRolesView();if(nextTab==='recent'&&!state.recentLoadedOnce&&!state.recentLoading){void scanRecentUncollectedRoles(false);}};});bindSearchInputWithIme(controlsEl.querySelector('#rl-q'),(val)=>{state.rolesSearch=val;if(state.rolesTab==='recent')renderRolesControlsBatchOnly();renderRolesListOnly();});if(state.rolesTab==='authors'||isRecentTab)renderRolesControlsBatchOnly();renderRolesListOnly();}
function renderScenarioExpandBlockHtml(cid){const isLoading=state.rolesLoadingScenarios.has(cid);const list=state.scenariosByChar.get(cid);if(isLoading||!list){return'<div class="lmh-sc-box"><div style="text-align:center;font-size:11px;color:#557CAB;padding:8px;">正在读取开场白列表...</div></div>';}
if(!list.length){return'<div class="lmh-sc-box"><div style="text-align:center;font-size:11px;color:#9C9694;padding:8px;">暂无开场白信息，可点右侧「详情页」查看</div></div>';}
return`
      <div class="lmh-sc-box">
        ${list.map((sc,idx)=>`
          <div class="lmh-sc-item">
            <div class="lmh-row between" style="flex-wrap:nowrap;gap:6px;">
              <span class="lmh-line1" style="font-size:11.5px;font-weight:800;color:#3E3431;">${idx+1}. ${escHtml(sc.title)}</span>
              <span class="lmh-pill ${sc.storyId?'public':'unknown'}" style="flex:0 0 auto;">${sc.storyId?'已聊':'未聊'}</span>
            </div>
            ${sc.description?`<div class="lmh-line1" style="font-size:10.5px;color:#766E6B;">${escHtml(sc.description)}</div>`:''}
            ${sc.tagSet.length?`<div class="lmh-tag-row">${sc.tagSet.map((t)=>`<span class="lmh-tag-chip">#${escHtml(t)}</span>`).join('')}</div>`:''}
            <div style="display:flex;justify-content:flex-end;gap:5px;margin-top:2px;">
              <button type="button" class="lmh-jump-link is-solid" data-sc-go="1" data-cid="${escHtml(cid)}" data-scid="${escHtml(sc.id)}">${ico('link')}<span>去对话</span></button>
            </div>
          </div>
        `).join('')}
      </div>
    `;}
function renderRolesListOnly(){const rawQ=state.rolesSearch.trim();const terms=rawQ.toLowerCase().split(/\s+/).filter(Boolean);const matchTerms=(haystack)=>!terms.length||terms.every((t)=>haystack.includes(t.replace(/^#/,'')));if(state.rolesTab==='recent'){if(state.recentLoading&&!state.recentUncollected.length){listEl.innerHTML='<div class="lmh-empty">正在拉取最近对话列表（筛选未收藏角色）...</div>';return;}
const list=getFilteredRecentUncollectedList();if(!list.length){listEl.innerHTML=`<div class="lmh-empty">${!state.recentLoadedOnce?'点击上方「刷新对话列表」查看已聊但未收藏的角色。':(state.recentUncollected.length?'当前搜索条件下暂无匹配的未收藏角色。':'太棒了！最近对话列表中的角色均已全部收藏。')}</div>`;return;}
listEl.innerHTML=list.map((r)=>{const cid=r.characterId;const checked=state.recentSelectedIds.has(cid);const scOpen=state.rolesExpandedScenarios.has(cid);const scCached=state.scenariosByChar.get(cid);const detailUrl=`${location.origin}/home?detail=${cid}`;const chatUrl=r.storyId?`${location.origin}/story/${cid}/${r.storyId}`:'';const histCnt=Array.isArray(r.historyStories)?r.historyStories.length:0;const firstScDesc=r.historyStories?.[0]?.scenarioDesc||'';const timeShort=r.lastTime?String(r.lastTime).slice(0,16):'';return`
          <div class="lmh-card" data-rl-card="${escHtml(cid)}">
            <div class="lmh-card-head" style="align-items:center;">
              <input type="checkbox" class="lmh-entry-chk" data-rc-chk="${escHtml(cid)}" ${checked?'checked':''} style="margin:0 2px 0 0;flex:0 0 auto;">
              ${r.avatar?`<img class="lmh-acc-avatar" src="${escHtml(r.avatar)}" loading="lazy">`:`<div class="lmh-acc-avatar-ph">${escHtml(r.name.slice(0,1))}</div>`}
              <div class="lmh-card-body">
                <div class="lmh-row between" style="flex-wrap:nowrap;gap:4px;">
                  <span class="lmh-card-title lmh-line1">${escHtml(r.name)}</span>
                  <span style="display:inline-flex;align-items:center;gap:4px;flex:0 0 auto;">
                    <span class="lmh-pill unknown">未收藏</span>
                    <button type="button" class="lmh-star-btn ${state.starAnimIds.has(cid)?'is-pop':''}" data-rc-star="${escHtml(cid)}" title="点击收藏该角色">${ico('starOff')}${state.starAnimIds.has(cid)?renderStarSparksHtml():''}</button>
                  </span>
                </div>
                <div class="lmh-card-meta">
                  ${timeShort?`<span>最近：${escHtml(timeShort)}</span>`:'<span>最近对话过</span>'}
                  ${r.messageCount?`<span>· ${r.messageCount} 条消息</span>`:''}
                  ${histCnt>1?`<span>· ${histCnt} 条线</span>`:''}
                </div>
                ${firstScDesc?`<div class="lmh-line1" style="font-size:10px;color:#7C8898;">开场白：${escHtml(firstScDesc)}</div>`:''}
              </div>
            </div>
            <div class="lmh-card-footer">
              <button type="button" class="lmh-jump-link ${scOpen?'is-solid':''}" data-rl-sc="${escHtml(cid)}">${scOpen?'▾ 收起开场白':'▸ 展开开场白'}${scCached?` (${scCached.length})`:''}</button>
              <span style="display:inline-flex;align-items:center;gap:5px;margin-left:auto;">
                ${chatUrl?`<a class="lmh-jump-link is-solid" href="${escHtml(chatUrl)}">${ico('link')}<span>去对话</span></a>`:''}
                <a class="lmh-jump-link secondary" href="${escHtml(detailUrl)}">${ico('link')}<span>详情页</span></a>
              </span>
            </div>
            ${scOpen?renderScenarioExpandBlockHtml(cid):''}
          </div>
        `;}).join('');restoreListAnchor();listEl.querySelectorAll('[data-rc-chk]').forEach((c)=>{c.onchange=()=>{const cid=c.dataset.rcChk;if(c.checked)state.recentSelectedIds.add(cid);else state.recentSelectedIds.delete(cid);renderRolesControlsBatchOnly();};});listEl.querySelectorAll('[data-rc-star]').forEach((b)=>{b.onclick=async()=>{const cid=b.dataset.rcStar;const item=state.recentUncollected.find((x)=>x.characterId===cid);if(!item)return;b.disabled=true;const ok=await toggleRoleCollectState(item,true);if(ok){triggerCardStarAnim(cid);showToast(`已收藏「${item.name}」（已移入全部收藏）`,'ok');renderRolesView();}else{b.disabled=false;}};});bindRolesScenarioButtons();return;}
if(state.rolesTab==='authors'){const allAuthors=getMergedAuthorsForRolesView();const authors=allAuthors.filter((a)=>{if(!terms.length)return true;const works=state.authorWorksCache.get(a.uid)||[];const workHay=works.map((w)=>`${w.name} ${w.characterId} ${(w.tagSet||[]).join(' ')}`).join(' ');return matchTerms(`${a.nickName} ${a.uid} ${workHay}`.toLowerCase());});const directUidBanner=(/^\d{8,}$/.test(rawQ)&&!allAuthors.some((a)=>a.uid===rawQ))?`
        <div class="lmh-card" style="padding:8px 11px;flex-direction:row;align-items:center;justify-content:space-between;">
          <span style="font-size:11.5px;font-weight:700;color:#4A71A3;">查询作者主页（${escHtml(rawQ)}）</span>
          <button type="button" class="lmh-jump-link is-solid" id="rl-au-direct-uid">查看全部作品</button>
        </div>
      `:'';const authorsHtml=authors.length?authors.map((a)=>{const uid=a.uid;const open=state.authorExpandedUids.has(uid);const loading=state.authorLoadingUids.has(uid);const works=state.authorWorksCache.get(uid);const filteredWorks=works?works.filter((w)=>{if(!terms.length)return true;if(matchTerms(`${a.nickName} ${uid}`.toLowerCase()))return true;return matchTerms(`${w.name} ${w.characterId} ${w.categoryDesc} ${(w.tagSet||[]).join(' ')} ${w.introduction}`.toLowerCase());}):[];const pubIdSet=new Set((works||[]).map((w)=>String(w.characterId)));const hiddenRoles=state.roles.filter((r)=>{if(String(r.creatorUid||'')!==uid||!r.isHidden)return false;if(pubIdSet.has(String(r.characterId)))return false;if(!terms.length||matchTerms(`${a.nickName} ${uid}`.toLowerCase()))return true;return matchTerms(`${r.name} ${r.characterId} ${r.categoryDesc||''} ${(r.tagSet||[]).join(' ')} ${r.introduction||''}`.toLowerCase());});const hidOpen=state.authorHiddenExpandedUids.has(uid);const profileUrl=`${location.origin}/profile/${encodeURIComponent(uid)}`;return`
          <div class="lmh-card" data-au-card="${escHtml(uid)}">
            <div class="lmh-card-head" style="align-items:center;cursor:pointer;" data-au-tgl="${escHtml(uid)}">
              ${a.avatarUrl?`<img class="lmh-acc-avatar" style="width:36px;height:36px;flex-basis:36px;" src="${escHtml(a.avatarUrl)}" loading="lazy">`:`<div class="lmh-acc-avatar-ph" style="width:36px;height:36px;flex-basis:36px;font-size:13px;">${escHtml(a.nickName.slice(0,1))}</div>`}
              <div class="lmh-card-body">
                <div class="lmh-row between" style="gap:6px;flex-wrap:nowrap;">
                  <span style="display:inline-flex;align-items:center;gap:5px;min-width:0;flex:1;">
                    <span class="lmh-card-title lmh-line1">${escHtml(a.nickName)}</span>
                    ${a.creatorLevel?`<span class="lmh-pill ice" style="flex:0 0 auto;">Lv.${a.creatorLevel}</span>`:''}
                  </span>
                  <button type="button" class="lmh-au-follow-btn ${a.followed?'is-on':''}" data-au-follow="${escHtml(uid)}" data-followed="${a.followed?'1':'0'}" title="${a.followed?'已关注（点击取消关注）':'点击关注该作者'}">${a.followed?'已关注':'+ 关注'}</button>
                </div>
                <div class="lmh-card-meta">
                  <button type="button" class="lmh-uid-pill" data-uid-act="${escHtml(uid)}" data-uname="${escHtml(a.nickName)}" title="点击打开作者 UID 操作">UID</button>
                  ${works?`<span>· 作品 ${works.length}</span>`:''}
                  ${hiddenRoles.length?`<span style="color:#6B72A8;font-weight:700;">· 隐藏 ${hiddenRoles.length}</span>`:''}
                </div>
              </div>
            </div>

            <div class="lmh-card-footer">
              <button type="button" class="lmh-jump-link ${open?'is-solid':''}" data-au-tgl="${escHtml(uid)}">${ico('spark')}<span>${open?'收起作品':'展开作品'}</span></button>
              <button type="button" class="lmh-jump-link ${a.pinned?'is-pinned':'secondary'}" data-au-pin="${escHtml(uid)}">${ico('pin')}<span>${a.pinned?'已置顶':'置顶'}</span></button>
              <button type="button" class="lmh-jump-link secondary" data-au-ref="${escHtml(uid)}" ${loading?'disabled':''}>${ico('refresh')}<span>刷新</span></button>
              <a class="lmh-jump-link secondary" href="${escHtml(profileUrl)}" target="_blank" rel="noopener" style="margin-left:auto;">${ico('link')}<span>主页</span></a>
            </div>

            ${open?`
              <div class="lmh-subbox">
                ${loading||!works?'<div style="text-align:center;font-size:11px;color:#557CAB;padding:12px;">正在拉取作者主页全部作品...</div>':(()=>{const uncolWorks=filteredWorks.filter((w)=>!w.collected);const oneClickHtml=uncolWorks.length?`
                    <div class="lmh-au-oneclick-bar">
                      <span class="lmh-au-oneclick-txt">还有 ${uncolWorks.length} 个未收藏角色</span>
                      <button type="button" class="lmh-au-oneclick-btn" data-au-col-all="${escHtml(uid)}" ${state.rolesBatchBusy?'disabled':''}>+ 一键收藏全部角色</button>
                    </div>
                  `:'';const pubCardsHtml=!filteredWorks.length?'<div style="text-align:center;font-size:11px;color:#9C9694;padding:10px;">该作者主页暂无公开作品</div>':filteredWorks.map((w)=>{const isSel=!w.collected&&state.authorSelectedWorks.has(w.characterId);const scOpen=state.rolesExpandedScenarios.has(w.characterId);const scCached=state.scenariosByChar.get(w.characterId);return`
                      <div class="lmh-entry-row ${isSel?'is-selected':''}" data-rl-card="${escHtml(w.characterId)}">
                        <div class="lmh-card-head" style="align-items:center;">
                          ${!w.collected?`<input type="checkbox" class="lmh-entry-chk" data-au-wchk="${escHtml(w.characterId)}" ${isSel?'checked':''} title="勾选以批量收藏">`:'<span class="lmh-entry-chk-done" title="已收藏">✓</span>'}
                          ${w.avatar?`<img class="lmh-acc-avatar" style="width:34px;height:34px;flex-basis:34px;" src="${escHtml(w.avatar)}" loading="lazy">`:`<div class="lmh-acc-avatar-ph" style="width:34px;height:34px;flex-basis:34px;font-size:12px;">${escHtml(w.name.slice(0,1))}</div>`}
                          <div class="lmh-card-body">
                            <div class="lmh-row between" style="flex-wrap:nowrap;gap:4px;">
                              <span class="lmh-card-title lmh-line1" style="font-size:12px;">${escHtml(w.name)}</span>
                              <button type="button" class="lmh-star-btn ${w.collected?'is-on':''} ${state.starAnimIds.has(w.characterId)?'is-pop':''}" data-au-star="1" data-uid="${escHtml(uid)}" data-cid="${escHtml(w.characterId)}" title="${w.collected?'点击取消收藏':'点击收藏'}">${ico(w.collected?'starOn':'starOff')}${state.starAnimIds.has(w.characterId)?renderStarSparksHtml():''}</button>
                            </div>
                            ${w.tagSet.length?`<div class="lmh-tag-row">${w.tagSet.map((t)=>`<span class="lmh-tag-chip">#${escHtml(t)}</span>`).join('')}</div>`:''}
                          </div>
                        </div>
                        <div class="lmh-card-footer" style="padding-top:5px;">
                          <button type="button" class="lmh-jump-link ${scOpen?'is-solid':''}" data-rl-sc="${escHtml(w.characterId)}">${scOpen?'▾ 收起开场白':'▸ 展开开场白'}${scCached?` (${scCached.length})`:''}</button>
                          <a class="lmh-jump-link secondary" href="${escHtml(`${location.origin}/home?detail=${w.characterId}`)}" style="margin-left:auto;">${ico('link')}<span>详情页</span></a>
                        </div>
                        ${scOpen?renderScenarioExpandBlockHtml(w.characterId):''}
                      </div>
                    `;}).join('');const hidHtml=hiddenRoles.length?`
                    <div class="lmh-au-hidden-fold">
                      <button type="button" class="lmh-au-hidden-toggle" data-au-hid-tgl="${escHtml(uid)}">
                        <span>${hidOpen?'▾':'▸'} 已收藏的隐藏角色 (${hiddenRoles.length})</span>
                        <span style="font-size:9.5px;opacity:0.78;">${hidOpen?'点击收起':'默认折叠 · 点击展开'}</span>
                      </button>
                      ${hidOpen?hiddenRoles.map((hr)=>{const hcid=hr.characterId;const hScOpen=state.rolesExpandedScenarios.has(hcid);const hScCached=state.scenariosByChar.get(hcid);const hTags=normalizeRoleTagList(hr.tagSet,hr.categoryDesc);return`
                          <div class="lmh-entry-row" data-rl-card="${escHtml(hcid)}" style="border-color:rgba(176,184,224,0.85);">
                            <div class="lmh-card-head" style="align-items:center;">
                              <span class="lmh-entry-chk-done" title="已收藏（隐藏）">✓</span>
                              ${hr.avatar?`<img class="lmh-acc-avatar" style="width:34px;height:34px;flex-basis:34px;" src="${escHtml(hr.avatar)}" loading="lazy">`:`<div class="lmh-acc-avatar-ph" style="width:34px;height:34px;flex-basis:34px;font-size:12px;">${escHtml(hr.name.slice(0,1))}</div>`}
                              <div class="lmh-card-body">
                                <div class="lmh-row between" style="flex-wrap:nowrap;gap:4px;">
                                  <span class="lmh-card-title lmh-line1" style="font-size:12px;">${escHtml(hr.name)}</span>
                                  <span style="display:inline-flex;align-items:center;gap:4px;flex:0 0 auto;">
                                    <span class="lmh-pill hidden">隐藏</span>
                                    <button type="button" class="lmh-star-btn is-on" data-au-hid-unfav="${escHtml(hcid)}" title="点击取消收藏">${ico('starOn')}</button>
                                  </span>
                                </div>
                                ${hTags.length?`<div class="lmh-tag-row">${hTags.map((t)=>`<span class="lmh-tag-chip">#${escHtml(t)}</span>`).join('')}</div>`:''}
                              </div>
                            </div>
                            <div class="lmh-card-footer" style="padding-top:5px;">
                              <button type="button" class="lmh-jump-link ${hScOpen?'is-solid':''}" data-rl-sc="${escHtml(hcid)}">${hScOpen?'▾ 收起开场白':'▸ 展开开场白'}${hScCached?` (${hScCached.length})`:''}</button>
                              <a class="lmh-jump-link secondary" href="${escHtml(`${location.origin}/home?detail=${hcid}`)}" style="margin-left:auto;">${ico('link')}<span>详情页</span></a>
                            </div>
                            ${hScOpen?renderScenarioExpandBlockHtml(hcid):''}
                          </div>
                        `;}).join(''):''}
                    </div>
                  `:'';return oneClickHtml+pubCardsHtml+hidHtml;})()}
              </div>
            `:''}
          </div>
        `;}).join(''):(!directUidBanner?'<div class="lmh-empty">暂无作者记录，可点上方「扫描全部收藏」，或在搜索框直接输入作者 UID 查询。</div>':'');listEl.innerHTML=directUidBanner+authorsHtml;restoreListAnchor();listEl.querySelector('#rl-au-direct-uid')?.addEventListener('click',async()=>{const uid=rawQ;if(!state.authorCustomUids.includes(uid))state.authorCustomUids.unshift(uid);state.rolesSearch='';state.authorExpandedUids.add(uid);renderRolesView();await ensureAuthorWorksLoaded(uid,true);});listEl.querySelectorAll('[data-uid-act]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();openAuthorUidActionModal({uid:b.dataset.uidAct,nickName:b.dataset.uname||''});};});listEl.querySelectorAll('[data-au-tgl]').forEach((el)=>{el.onclick=(e)=>{if(e.target.closest('[data-uid-act], [data-au-follow]'))return;e.stopPropagation();const uid=el.dataset.auTgl;pinListAnchor('data-au-card',uid);if(state.authorExpandedUids.has(uid)){state.authorExpandedUids.delete(uid);const works=state.authorWorksCache.get(uid)||[];works.forEach((w)=>state.authorSelectedWorks.delete(w.characterId));renderRolesControlsBatchOnly();renderRolesListOnly();}else{state.authorExpandedUids.add(uid);renderRolesControlsBatchOnly();renderRolesListOnly();void ensureAuthorWorksLoaded(uid,false);}};});listEl.querySelectorAll('[data-au-pin]').forEach((b)=>{b.onclick=async()=>{const uid=b.dataset.auPin;const idx=state.authorPinnedUids.indexOf(uid);if(idx>=0)state.authorPinnedUids.splice(idx,1);else state.authorPinnedUids.unshift(uid);await saveAllStateNow();renderRolesListOnly();};});listEl.querySelectorAll('[data-au-ref]').forEach((b)=>{b.onclick=async()=>{const uid=b.dataset.auRef;const prevCnt=(state.authorWorksCache.get(uid)||[]).length;pinListAnchor('data-au-card',uid);state.authorExpandedUids.add(uid);const works=await ensureAuthorWorksLoaded(uid,true);const diff=prevCnt>0?works.length-prevCnt:0;showToast(diff>0?`已刷新：共 ${works.length} 个作品（新增 ${diff} 个）`:`已刷新作者主页：共 ${works.length} 个作品`,'ok');};});listEl.querySelectorAll('[data-au-wchk]').forEach((c)=>{c.onchange=()=>{const cid=c.dataset.auWchk;if(c.checked)state.authorSelectedWorks.add(cid);else state.authorSelectedWorks.delete(cid);c.closest('.lmh-entry-row')?.classList.toggle('is-selected',c.checked);renderRolesControlsBatchOnly();};});listEl.querySelectorAll('[data-au-star]').forEach((b)=>{b.onclick=async()=>{const uid=b.dataset.uid,cid=b.dataset.cid;const w=(state.authorWorksCache.get(uid)||[]).find((x)=>x.characterId===cid);if(!w)return;const next=!w.collected;pinListAnchor('data-rl-card',cid);b.disabled=true;const ok=await toggleRoleCollectState(w,next);if(ok){if(next)triggerCardStarAnim(cid);showToast(next?`已收藏「${w.name}」`:`已取消收藏「${w.name}」`,'ok');}
renderRolesView();};});listEl.querySelectorAll('[data-au-hid-tgl]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();const uid=b.dataset.auHidTgl;pinListAnchor('data-au-card',uid);if(state.authorHiddenExpandedUids.has(uid))state.authorHiddenExpandedUids.delete(uid);else state.authorHiddenExpandedUids.add(uid);renderRolesListOnly();};});listEl.querySelectorAll('[data-au-hid-unfav]').forEach((b)=>{b.onclick=async(e)=>{e.stopPropagation();const cid=b.dataset.auHidUnfav,r=state.roles.find((x)=>x.characterId===cid);if(!r||!W.confirm(`确认取消收藏隐藏角色「${r.name}」吗？`))return;const ok=await toggleRoleCollectState(r,false);if(ok){showToast(`已取消收藏「${r.name}」`,'ok');renderRolesView();}};});listEl.querySelectorAll('[data-au-follow]').forEach((b)=>{b.onclick=async(e)=>{e.stopPropagation();const uid=b.dataset.auFollow||'';const isCurFollow=b.dataset.followed==='1';const authorObj=authors.find((x)=>x.uid===uid)||{uid};if(isCurFollow&&!W.confirm(`确认取消关注作者「${authorObj.nickName||uid}」吗？`))return;pinListAnchor('data-au-card',uid);b.disabled=true;await toggleFollowAuthorState(authorObj,!isCurFollow);renderRolesView();};});listEl.querySelectorAll('[data-au-col-all]').forEach((b)=>{b.onclick=async(e)=>{e.stopPropagation();const uid=b.dataset.auColAll||'';const authorObj=authors.find((x)=>x.uid===uid);const works=(state.authorWorksCache.get(uid)||[]).filter((w)=>{if(w.collected)return false;if(!terms.length||matchTerms(`${authorObj?.nickName||''} ${uid}`.toLowerCase()))return true;return matchTerms(`${w.name} ${w.characterId} ${w.categoryDesc} ${(w.tagSet||[]).join(' ')} ${w.introduction}`.toLowerCase());});await batchCollectWorksList(works,authorObj?.nickName||'');};});bindRolesScenarioButtons();return;}
const list=state.roles.filter((r)=>{if(state.rolesTab==='hidden'&&!r.isHidden)return false;const hay=`${r.name} ${r.characterId} ${r.creatorNickName||''} ${r.creatorUid||''} ${r.categoryDesc||''} ${(r.tagSet||[]).join(' ')} ${r.introduction||''}`.toLowerCase();return matchTerms(hay);});if(!list.length){listEl.innerHTML=`<div class="lmh-empty">${state.rolesTab==='hidden'?'当前没有检测到已隐藏角色卡。':'暂无收藏角色，请点击上方「扫描全部收藏」。'}</div>`;return;}
listEl.innerHTML=list.map((r)=>{const cid=r.characterId;const scOpen=state.rolesExpandedScenarios.has(cid);const scCached=state.scenariosByChar.get(cid);const tags=normalizeRoleTagList(r.tagSet,r.categoryDesc);const detailUrl=`${location.origin}/home?detail=${cid}`;return`
        <div class="lmh-card" data-rl-card="${escHtml(cid)}">
          <div class="lmh-card-head">
            ${r.avatar?`<img class="lmh-acc-avatar" src="${escHtml(r.avatar)}" loading="lazy">`:`<div class="lmh-acc-avatar-ph">${escHtml(r.name.slice(0,1))}</div>`}
            <div class="lmh-card-body">
              <div class="lmh-row between" style="flex-wrap:nowrap;gap:4px;">
                <span class="lmh-card-title lmh-line1">${escHtml(r.name)}</span>
                <span style="display:inline-flex;align-items:center;gap:4px;flex:0 0 auto;">
                  <span class="lmh-pill ${r.isHidden?'hidden':'public'}">${r.isHidden?'隐藏':'公开'}</span>
                  <button type="button" class="lmh-star-btn is-on ${state.starAnimIds.has(cid)?'is-pop':''}" data-rl-star="${escHtml(cid)}" title="点击取消收藏">${ico('starOn')}${state.starAnimIds.has(cid)?renderStarSparksHtml():''}</button>
                </span>
              </div>
              <div class="lmh-card-meta">
                <span>${escHtml(r.creatorNickName||'未知作者')}</span>
                ${r.creatorUid?`<button type="button" class="lmh-uid-pill" data-uid-act="${escHtml(r.creatorUid)}" data-uname="${escHtml(r.creatorNickName||'')}" title="点击打开作者 UID 操作">UID</button>`:''}
              </div>
              ${tags.length?`<div class="lmh-tag-row">${tags.map((t)=>`<span class="lmh-tag-chip">#${escHtml(t)}</span>`).join('')}</div>`:''}
            </div>
          </div>
          <div class="lmh-card-footer">
            <button type="button" class="lmh-jump-link ${scOpen?'is-solid':''}" data-rl-sc="${escHtml(cid)}">${scOpen?'▾ 收起开场白':'▸ 展开开场白'}${scCached?` (${scCached.length})`:''}</button>
            <a class="lmh-jump-link secondary" href="${escHtml(detailUrl)}" style="margin-left:auto;">${ico('link')}<span>详情页</span></a>
          </div>
          ${scOpen?renderScenarioExpandBlockHtml(cid):''}
        </div>
      `;}).join('');restoreListAnchor();listEl.querySelectorAll('[data-uid-act]').forEach((b)=>{b.onclick=()=>openAuthorUidActionModal({uid:b.dataset.uidAct,nickName:b.dataset.uname||''});});listEl.querySelectorAll('[data-rl-star]').forEach((b)=>{b.onclick=async()=>{const cid=b.dataset.rlStar,r=state.roles.find((x)=>x.characterId===cid);if(!r||!W.confirm(`确认取消收藏角色「${r.name}」吗？`))return;const ok=await toggleRoleCollectState(r,false);if(ok){showToast(`已取消收藏「${r.name}」`,'ok');renderRolesView();}};});bindRolesScenarioButtons();}
function bindRolesScenarioButtons(){listEl.querySelectorAll('[data-rl-sc]').forEach((b)=>{b.onclick=()=>{const cid=b.dataset.rlSc;pinListAnchor('data-rl-card',cid);if(state.rolesExpandedScenarios.has(cid)){state.rolesExpandedScenarios.delete(cid);renderRolesListOnly();}
else{state.rolesExpandedScenarios.add(cid);renderRolesListOnly();void ensureCharacterScenariosLoaded(cid,false);}};});listEl.querySelectorAll('[data-sc-go]').forEach((b)=>{b.onclick=()=>{const cid=b.dataset.cid||'',scId=b.dataset.scid||'';const sc=(state.scenariosByChar.get(cid)||[]).find((x)=>x.id===scId);void openScenarioConversation(cid,sc||{id:scId,title:'新对话'});};});}
function renderMasksView(){listEl.classList.remove('is-home');controlsEl.innerHTML=`
      <div class="lmh-cat-grid-2">
        <button type="button" class="lmh-btn primary" id="mk-sync" ${state.maskBusy?'disabled':''}>${ico('refresh')}<span>${state.maskBusy?'同步归类中...':'存入面具库'}</span></button>
        <button type="button" class="lmh-btn sky" id="mk-new">${ico('plus')}<span>新建面具</span></button>
      </div>
      <div class="lmh-toggle-pair">
        <div class="lmh-toggle-box"><span>更换后自动刷新</span><button type="button" class="lmh-mini-switch ${state.maskAutoRefreshAfterSwitch?'is-on':''}" id="mk-ar"></button></div>
        <div class="lmh-toggle-box"><span>自动切换到绑定面具</span><button type="button" class="lmh-mini-switch ${state.maskAutoSwitchBound?'is-on':''}" id="mk-as"></button></div>
      </div>
      <input type="search" class="lmh-input" id="mk-q" placeholder="搜角色、开场白、备注、称呼或设定关键词..." value="${escHtml(state.maskSearch)}">
      <input type="file" id="mk-imp-f" accept=".json" hidden>
    `;controlsEl.querySelector('#mk-sync').onclick=()=>void syncMasksFromCloud(false);controlsEl.querySelector('#mk-new').onclick=()=>openMaskEditorModal(null,false,getActiveStoryContext()?.characterId||'');controlsEl.querySelector('#mk-ar').onclick=()=>{state.maskAutoRefreshAfterSwitch=!state.maskAutoRefreshAfterSwitch;scheduleSaveAll();renderMasksView();};controlsEl.querySelector('#mk-as').onclick=()=>{state.maskAutoSwitchBound=!state.maskAutoSwitchBound;scheduleSaveAll();showToast(state.maskAutoSwitchBound?'已开启：进对话时自动切换已同步的绑定面具（不会改写面具内容）':'已关闭自动切换绑定面具','ok');renderMasksView();};bindSearchInputWithIme(controlsEl.querySelector('#mk-q'),(val)=>{state.maskSearch=val;renderMasksListOnly();});controlsEl.querySelector('#mk-imp-f').onchange=(e)=>{if(e.target.files?.[0])void importMasksJsonFile(e.target.files[0]);e.target.value='';};renderMasksListOnly();}
function renderMasksListOnly(){const q=state.maskSearch.trim().toLowerCase();const matchQ=(m)=>!q||`${m.appellation} ${m.remark} ${m.identityDesc} ${m.characterName} ${m.scenarioTitle} ${m.worldbookName||''}`.toLowerCase().includes(q);const ctx=getActiveStoryContext();const knownRoles=getAllKnownRolesForMasks();const sharedList=state.maskSharedLibrary.filter(matchQ);const stagingList=state.maskLibrary.filter((m)=>!m.characterId&&matchQ(m));const roleGroups=new Map();const ensureRoleGroup=(cid,fallbackName='')=>{if(!roleGroups.has(cid)){const rh=knownRoles.find((r)=>r.characterId===cid);roleGroups.set(cid,{cid,title:rh?.name||fallbackName||`角色 ${cid}`,avatar:rh?.avatar||'',items:[],});}
return roleGroups.get(cid);};if(ctx?.characterId&&!q)ensureRoleGroup(ctx.characterId);for(const m of state.maskLibrary.filter((x)=>x.characterId&&matchQ(x))){ensureRoleGroup(m.characterId,m.characterName).items.push(m);}
const sortedRoles=[...roleGroups.values()].sort((a,b)=>{if(ctx?.characterId===a.cid)return-1;if(ctx?.characterId===b.cid)return 1;return a.title.localeCompare(b.title,'zh-CN');});const getRolePickDisplayLabel=(m)=>{if(!m.characterId)return'选角色 / 开场白...';const rh=knownRoles.find((r)=>r.characterId===m.characterId);const rName=String(rh?.name||m.characterName||`角色 ${m.characterId}`);if(m.scenarioId){const scList=Array.isArray(state.maskScenarioCache[m.characterId])?state.maskScenarioCache[m.characterId]:[];const scHit=scList.find((x)=>x.id===m.scenarioId);const sTitle=String(scHit?.title||m.scenarioTitle||'').trim();return sTitle?`${rName} · ${sTitle}`:rName;}
return rName;};const renderMaskCard=(m,isShared=false,scenarioStoryId='',scenarioMeta=null)=>{const targetSid=scenarioStoryId||(ctx?.characterId===m.characterId?ctx.storyId:'');const isCardInCurChat=Boolean(ctx?.storyId&&targetSid&&targetSid===ctx.storyId);const canJumpChat=Boolean(!isShared&&!isCardInCurChat&&m.characterId&&!m.characterId.startsWith('grp_')&&(targetSid||(scenarioMeta&&scenarioMeta.id&&scenarioMeta.id!=='__common__')));const activeCloudId=targetSid?(state.maskStoryCurrentMaskMap[targetSid]||(ctx?.storyId===targetSid?state.maskCurrentCloudId:'')):state.maskCurrentCloudId;const isCur=Boolean(!isShared&&m.cloudMaskId&&activeCloudId&&m.cloudMaskId===activeCloudId);const isBound=Boolean(!isShared&&m.characterId&&((m.scenarioId&&state.maskScenarioBindings[`${m.characterId}::${m.scenarioId}`]===m.id)||state.maskRoleBindings[m.characterId]===m.id));const wbInfo=resolveMaskWorldbookInfo(m);const roleLabel=getRolePickDisplayLabel(m);const roleTitle=m.characterId?`当前归类：${roleLabel}（点击更换或移回暂存处）`:'点击选择角色与开场白归类';const wbTitle=wbInfo.wbNo?`关联世界书：${wbInfo.name}（点击切换）`:'点击关联世界书（应用该人设时同步切换）';return`
        <div class="lmh-entry-row" style="${isCur?'border-color:#84A9D6;background:#EDF5FD;':''}">
          <div class="lmh-row between" style="flex-wrap:nowrap;gap:6px;">
            <span class="lmh-line1" style="font-size:12.5px;font-weight:800;color:#3E3431;">${escHtml(getMaskTitle(m))} <span style="font-size:10px;color:#7A8CA2;font-weight:600;">(${GENDER_LABELS[m.gender]||'女'})</span></span>
            <span style="display:inline-flex;align-items:center;gap:4px;flex:0 0 auto;">
              ${isCur?'<span class="lmh-pill public">使用中</span>':''}
              ${isBound&&!isCur?'<span class="lmh-pill ice">已绑</span>':''}
              ${!isShared?`<button type="button" class="lmh-jump-link ${m.triShare?'is-solid':'secondary'}" data-m-trishare="${escHtml(m.id)}" title="开启后同步至三端共享库（Mufy/Rubii/Lumao）" style="padding:1.5px 8px;font-size:10px;">${m.triShare?'跨端 ✓':'跨端'}</button>`:''}
              <span class="lmh-pill ${m.identityDesc.length>2000?'warn':'ice'}" style="${m.identityDesc.length>2000?'background:#FFF1DD;color:#B86B19;border-color:#F0C78A;':''}">${m.identityDesc.length>2000?`超长 ${m.identityDesc.length}/2000字`:`${m.identityDesc.length}/2000字`}</span>
            </span>
          </div>
          ${isShared?`
            <div class="lmh-mk-pair-bar is-single">
              <div class="lmh-mk-pair-item">
                <span class="lmh-mk-pair-lbl">世界书</span>
                <button type="button" class="lmh-scombo-btn lmh-mk-combo-btn ${wbInfo.wbNo?'':'is-placeholder'}" data-m-wbpick="${escHtml(m.id)}" data-sh="1" data-m-sid="" data-m-cur="0" title="${escHtml(wbTitle)}">
                  <span class="lmh-scombo-text">${escHtml(wbInfo.label)}</span>
                  <span class="lmh-scombo-caret" aria-hidden="true">▾</span>
                </button>
              </div>
            </div>
          `:`
            <div class="lmh-mk-pair-bar">
              <div class="lmh-mk-pair-item">
                <span class="lmh-mk-pair-lbl">世界书</span>
                <button type="button" class="lmh-scombo-btn lmh-mk-combo-btn ${wbInfo.wbNo?'':'is-placeholder'}" data-m-wbpick="${escHtml(m.id)}" data-sh="0" data-m-sid="${escHtml(targetSid)}" data-m-cur="${isCur?'1':'0'}" title="${escHtml(wbTitle)}">
                  <span class="lmh-scombo-text">${escHtml(wbInfo.label)}</span>
                  <span class="lmh-scombo-caret" aria-hidden="true">▾</span>
                </button>
              </div>
              <div class="lmh-mk-pair-item">
                <span class="lmh-mk-pair-lbl">角色</span>
                <button type="button" class="lmh-scombo-btn lmh-mk-combo-btn ${m.characterId?'':'is-placeholder'}" data-m-rolepick="${escHtml(m.id)}" title="${escHtml(roleTitle)}">
                  <span class="lmh-scombo-text">${escHtml(roleLabel)}</span>
                  <span class="lmh-scombo-caret" aria-hidden="true">▾</span>
                </button>
              </div>
            </div>
          `}
          <div class="lmh-line1" style="font-size:10.5px;color:#766E6B;">${escHtml(m.identityDesc||'（无身份认知正文）')}</div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin-top:2px;">
            ${isShared?`<button type="button" class="lmh-jump-link is-solid" data-sh-app="${escHtml(m.id)}">派生并应用</button>
                 <button type="button" class="lmh-jump-link secondary" data-sh-dup="${escHtml(m.id)}">复制副本</button>
                 ${(m.identityDesc.length>2000||m.overLimit)?`<button type="button" class="lmh-jump-link secondary" data-sh-split="${escHtml(m.id)}">拆分</button><button type="button" class="lmh-jump-link secondary" data-sh-toentry="${escHtml(m.id)}">转条目</button>`:''}
                 <button type="button" class="lmh-jump-link secondary" data-m-ed="${escHtml(m.id)}" data-sh="1">${ico('edit')}<span>编辑</span></button>`:`${(!isCur||m.localDirty||(targetSid&&m.worldbookNo&&String(state.maskStoryWbMap[targetSid]||'')!==m.worldbookNo))?`<button type="button" class="lmh-jump-link is-solid" data-m-app="${escHtml(m.id)}" data-m-sid="${escHtml(targetSid)}">${isCur?'同步修改':(targetSid?'应用并绑定':'同步')}</button>`:''}
                 <button type="button" class="lmh-jump-link secondary" data-m-ed="${escHtml(m.id)}" data-sh="0">${ico('edit')}<span>编辑</span></button>
                 <button type="button" class="lmh-jump-link secondary" data-m-tosh="${escHtml(m.id)}">存为母本</button>
                 <button type="button" class="lmh-jump-link secondary" data-m-dup="${escHtml(m.id)}">复制</button>
                 ${canJumpChat?(targetSid?`<a class="lmh-jump-link secondary" href="${escHtml(`${location.origin}/story/${m.characterId}/${targetSid}`)}">${ico('link')}<span>去对话</span></a>`:`<button type="button" class="lmh-jump-link secondary" data-mk-start="1" data-cid="${escHtml(m.characterId)}" data-scid="${escHtml(scenarioMeta.id)}" data-sctitle="${escHtml(scenarioMeta.title||'新对话')}">${ico('link')}<span>开启对话</span></button>`):''}`}
            <button type="button" class="lmh-jump-link danger-soft" data-m-del="${escHtml(m.id)}" data-sh="${isShared?'1':'0'}" style="margin-left:auto;" title="删除">${ico('trash')}</button>
          </div>
        </div>
      `;};const sharedSectionHtml=`
      <div class="lmh-mk-group-card">
        <div class="lmh-mk-group-head" id="mg-sh-bar">
          <div style="display:inline-flex;align-items:center;gap:6px;min-width:0;">
            <span style="font-size:12.5px;font-weight:800;color:#3E3431;white-space:nowrap;">${state.maskSharedOpen?'▾':'▸'} 共享面具</span>
            <button type="button" class="lmh-help-q" id="q-sh" aria-label="共享面具说明">?</button>
            <span class="lmh-line1" style="font-size:10.5px;color:#8A96A6;">跨账号母本 · ${sharedList.length} 个</span>
          </div>
          <button type="button" class="lmh-mini-add" id="mg-sh-new">+ 新建母本</button>
        </div>
        ${state.maskSharedOpen?`<div class="lmh-subbox" style="margin-top:0;">${sharedList.length?sharedList.map((m)=>renderMaskCard(m,true)).join(''):'<div style="font-size:11px;color:#9C9694;text-align:center;padding:8px;">暂无共享母本</div>'}</div>`:''}
      </div>
    `;const stagingSectionHtml=`
      <div class="lmh-mk-group-card">
        <div class="lmh-mk-group-head" id="mg-st-bar">
          <div style="display:inline-flex;align-items:center;gap:6px;min-width:0;">
            <span style="font-size:12.5px;font-weight:800;color:#3E3431;white-space:nowrap;">${state.maskStagingOpen?'▾':'▸'} 面具暂存处</span>
            <button type="button" class="lmh-help-q" id="q-st" aria-label="面具暂存处说明">?</button>
            <span class="lmh-line1" style="font-size:10.5px;color:#8A96A6;">预设 · 未分类</span>
          </div>
          <div style="display:inline-flex;align-items:center;gap:6px;flex:0 0 auto;">
            <span class="lmh-menu-badge">${stagingList.length} 个</span>
            <button type="button" class="lmh-mini-add" id="mg-st-new">+ 新建</button>
          </div>
        </div>
        ${state.maskStagingOpen?`<div class="lmh-subbox" style="margin-top:0;">${stagingList.length?stagingList.map((m)=>renderMaskCard(m,false)).join(''):'<div style="font-size:11px;color:#9C9694;text-align:center;padding:8px;">暂存处为空</div>'}</div>`:''}
      </div>
    `;const blocks=[];if(q){if(sharedList.length)blocks.push(sharedSectionHtml);if(stagingList.length)blocks.push(stagingSectionHtml);}else{const emptyDefaults=[];const nonEmptyDefaults=[];if((state.maskSharedLibrary||[]).length>0)nonEmptyDefaults.push(sharedSectionHtml);else emptyDefaults.push({label:'共享面具',html:sharedSectionHtml});if(stagingList.length>0)nonEmptyDefaults.push(stagingSectionHtml);else emptyDefaults.push({label:'面具暂存处',html:stagingSectionHtml});if(emptyDefaults.length){const isEmptyOpen=Boolean(state.maskEmptyDefaultsOpen);const namesLabel=emptyDefaults.map((x)=>x.label).join('、');blocks.push(`
          <div class="lmh-mask-empty-fold ${isEmptyOpen?'is-open':''}">
            <button type="button" class="lmh-mask-empty-fold-btn" id="msk-empty-def-tgl">
              <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                ${isEmptyOpen?'▾':'▸'} 已隐藏 ${emptyDefaults.length} 个空默认分组（${escHtml(namesLabel)}）
              </span>
              <span style="font-size:10px;opacity:0.82;flex:0 0 auto;">
                ${isEmptyOpen?'收起':'点击展开'}
              </span>
            </button>
            ${isEmptyOpen?`<div class="lmh-mask-empty-fold-body">${emptyDefaults.map((x)=>x.html).join('')}</div>`:''}
          </div>
        `);}
if(nonEmptyDefaults.length)blocks.push(...nonEmptyDefaults);}
for(const g of sortedRoles){const charOpen=state.maskExpandedGroups.has(g.cid);const charLoading=state.maskLoadingChars.has(g.cid);const isCurrentChar=Boolean(ctx?.characterId&&g.cid===ctx.characterId);const cachedSc=Array.isArray(state.maskScenarioCache[g.cid])?state.maskScenarioCache[g.cid]:[];const scMap=new Map();for(const sc of cachedSc){scMap.set(sc.id,{id:sc.id,title:sc.title,storyId:sc.storyId||'',items:[]});}
const unassignedItems=[];for(const m of g.items){if(m.scenarioId){if(!scMap.has(m.scenarioId))scMap.set(m.scenarioId,{id:m.scenarioId,title:m.scenarioTitle||`开场白 ${m.scenarioId}`,storyId:'',items:[]});scMap.get(m.scenarioId).items.push(m);}else{unassignedItems.push(m);}}
const scGroups=[...scMap.values()].sort((a,b)=>{const aCur=Boolean(ctx?.storyId&&a.storyId===ctx.storyId);const bCur=Boolean(ctx?.storyId&&b.storyId===ctx.storyId);if(aCur!==bCur)return aCur?-1:1;const aChat=Boolean(a.storyId),bChat=Boolean(b.storyId);if(aChat!==bChat)return aChat?-1:1;return 0;});if(unassignedItems.length||!scGroups.length){scGroups.push({id:'__common__',title:scGroups.length?'角色通用（未指定开场白）':'默认开场白 / 角色通用',storyId:(ctx?.characterId===g.cid?ctx.storyId:(knownRoles.find((r)=>r.characterId===g.cid)?.storyId||'')),items:unassignedItems,});}
const scDisplayCount=cachedSc.length||scGroups.filter((x)=>x.id!=='__common__').length||1;blocks.push(`
        <div class="lmh-mk-char-wrap" data-mk-char-card="${escHtml(g.cid)}" style="${isCurrentChar?'border-color:rgba(132,169,214,0.88);background:linear-gradient(160deg, rgba(239,246,254,0.96), rgba(255,255,255,0.95));':''}">
          <div class="lmh-mk-char-head" data-rg="${escHtml(g.cid)}">
            <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
              <span style="color:#6E94C4;font-size:11px;flex:0 0 auto;">${charOpen?'▾':'▸'}</span>
              ${g.avatar?`<img class="lmh-acc-avatar" style="width:32px;height:32px;flex-basis:32px;" src="${escHtml(g.avatar)}" loading="lazy">`:`<div class="lmh-acc-avatar-ph" style="width:32px;height:32px;flex-basis:32px;font-size:12px;">${escHtml(g.title.slice(0,1))}</div>`}
              <div style="min-width:0;flex:1;">
                <div class="lmh-row" style="gap:5px;flex-wrap:nowrap;">
                  <span class="lmh-line1" style="font-size:13px;font-weight:850;color:#3E3431;">${escHtml(g.title)}</span>
                  ${isCurrentChar?'<span class="lmh-mk-live-pill">当前角色</span>':''}
                </div>
                <div style="font-size:10px;color:#8A96A6;">${scDisplayCount} 个开场白 · ${g.items.length} 个人设</div>
              </div>
            </div>
            <div style="display:inline-flex;align-items:center;gap:5px;flex:0 0 auto;">
              ${!g.cid.startsWith('grp_')?`<button type="button" class="lmh-mini-add" data-rg-ref="${escHtml(g.cid)}" title="拉取平台最新面具并同步当前绑定" ${charLoading?'disabled':''}>${ico('refresh')}</button>`:''}
              <button type="button" class="lmh-mini-add" data-rg-new="${escHtml(g.cid)}">+ 新建</button>
            </div>
          </div>

          ${charOpen?`
            <div class="lmh-subbox" style="margin-top:0;">
              ${scGroups.map((sc)=>{const scKey=`${g.cid}::${sc.id}`;const scOpen=state.maskExpandedScenarios.has(scKey);const isCurSc=Boolean(ctx?.storyId&&sc.storyId&&sc.storyId===ctx.storyId);const emptyJumpBtn=(!isCurSc&&!g.cid.startsWith('grp_'))?(sc.storyId?`<div style="display:flex;justify-content:center;margin-top:6px;"><a class="lmh-jump-link secondary" href="${escHtml(`${location.origin}/story/${g.cid}/${sc.storyId}`)}">${ico('link')}<span>去对话</span></a></div>`:(sc.id!=='__common__'?`<div style="display:flex;justify-content:center;margin-top:6px;"><button type="button" class="lmh-jump-link secondary" data-mk-start="1" data-cid="${escHtml(g.cid)}" data-scid="${escHtml(sc.id)}" data-sctitle="${escHtml(sc.title)}">${ico('link')}<span>开启对话</span></button></div>`:'')):'';return`
                  <div class="lmh-mk-sc-wrap" style="${isCurSc?'border-color:rgba(132,169,214,0.92);':''}">
                    <div class="lmh-mk-sc-head" data-mk-sc="${escHtml(scKey)}">
                      <span class="lmh-line1" style="font-size:12px;font-weight:800;color:#3E5F8A;display:inline-flex;align-items:center;gap:5px;min-width:0;">
                        <span class="lmh-line1">${scOpen?'▾':'▸'} ${escHtml(sc.title)}</span>
                        ${isCurSc?'<span class="lmh-mk-cur-pill">当前开场白</span>':''}
                      </span>
                      <div style="display:inline-flex;align-items:center;gap:5px;flex:0 0 auto;">
                        <span class="lmh-menu-badge">${sc.items.length}</span>
                        <button type="button" class="lmh-mini-add" data-sc-new="1" data-cid="${escHtml(g.cid)}" data-scid="${escHtml(sc.id==='__common__'?'':sc.id)}" data-sctitle="${escHtml(sc.id==='__common__'?'':sc.title)}">+ 新建</button>
                      </div>
                    </div>
                    ${scOpen?`
                      ${sc.items.length?sc.items.map((m)=>renderMaskCard(m,false,sc.storyId,sc)).join(''):`<div style="font-size:11px;color:#9C9694;text-align:center;padding:8px 6px;"><div>该开场白下暂无人设，点右上角「+ 新建」或在暂存处选此开场白归入</div>${emptyJumpBtn}</div>`}
                    `:''}
                  </div>
                `;}).join('')}
            </div>
          `:''}
        </div>
      `);}
listEl.innerHTML=blocks.join('');restoreListAnchor();listEl.querySelectorAll('[data-m-trishare]').forEach((b)=>{b.onclick=async(e)=>{e.stopPropagation();const hit=state.maskLibrary.find((x)=>x.id===b.dataset.mTrishare);if(!hit)return;hit.triShare=!hit.triShare;hit.updatedAt=Date.now();await saveAllStateNow();showToast(hit.triShare?`已开启「${getMaskTitle(hit)}」三端共享`:`已关闭「${getMaskTitle(hit)}」三端共享`,'ok');renderMasksListOnly();};});listEl.querySelectorAll('[data-sh-split]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();const m=state.maskSharedLibrary.find((x)=>x.id===b.dataset.shSplit);if(m)openOverlengthMaskSplitModal(m);};});listEl.querySelectorAll('[data-sh-toentry]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();const m=state.maskSharedLibrary.find((x)=>x.id===b.dataset.shToentry);if(m)void convertOverlengthMaskWholeToEntry(m);};});listEl.querySelector('#msk-empty-def-tgl')?.addEventListener('click',()=>{state.maskEmptyDefaultsOpen=!state.maskEmptyDefaultsOpen;renderMasksListOnly();});const qSh=listEl.querySelector('#q-sh');if(qSh)qSh.onclick=(e)=>{e.stopPropagation();openHelpCardPopover({anchorEl:e.currentTarget,title:'共享面具',body:'切换账号后依旧保留的跨账号母本。应用或复制时会自动派生独立副本给当前账号，母本留在原位永不消失。',});};const qSt=listEl.querySelector('#q-st');if(qSt)qSt.onclick=(e)=>{e.stopPropagation();openHelpCardPopover({anchorEl:e.currentTarget,title:'面具暂存处',body:'未归类的新面具或点击「复制」生成的副本会先放在这里，可直接选择关联世界书与目标角色/开场白归入对应分组。',});};const mgShBar=listEl.querySelector('#mg-sh-bar');if(mgShBar)mgShBar.onclick=(e)=>{if(!e.target.closest('button')){state.maskSharedOpen=!state.maskSharedOpen;renderMasksListOnly();}};const mgShNew=listEl.querySelector('#mg-sh-new');if(mgShNew)mgShNew.onclick=(e)=>{e.stopPropagation();openMaskEditorModal(null,true);};const mgStBar=listEl.querySelector('#mg-st-bar');if(mgStBar)mgStBar.onclick=(e)=>{if(!e.target.closest('button')){state.maskStagingOpen=!state.maskStagingOpen;renderMasksListOnly();}};const mgStNew=listEl.querySelector('#mg-st-new');if(mgStNew)mgStNew.onclick=(e)=>{e.stopPropagation();openMaskEditorModal(null,false,'');};listEl.querySelectorAll('[data-rg]').forEach((el)=>{el.onclick=(e)=>{if(e.target.closest('button'))return;const cid=el.dataset.rg;pinListAnchor('data-mk-char-card',cid);if(state.maskExpandedGroups.has(cid)){state.maskExpandedGroups.delete(cid);renderMasksListOnly();}
else{state.maskExpandedGroups.add(cid);renderMasksListOnly();if(!state.wbList.length&&authToken)void syncAllWorldbooks(true);if(!cid.startsWith('grp_')&&!Array.isArray(state.maskScenarioCache[cid]))void ensureMaskRoleScenariosLoaded(cid,false);}};});listEl.querySelectorAll('[data-rg-ref]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();const cid=b.dataset.rgRef;state.maskExpandedGroups.add(cid);void refreshMasksForRoleGroup(cid);};});listEl.querySelectorAll('[data-mk-sc]').forEach((el)=>{el.onclick=(e)=>{if(e.target.closest('button'))return;const key=el.dataset.mkSc;if(state.maskExpandedScenarios.has(key))state.maskExpandedScenarios.delete(key);else state.maskExpandedScenarios.add(key);renderMasksListOnly();};});listEl.querySelectorAll('[data-rg-new]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();openMaskEditorModal(null,false,b.dataset.rgNew);};});listEl.querySelectorAll('[data-sc-new]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();openMaskEditorModal(null,false,b.dataset.cid||'',b.dataset.scid||'',b.dataset.sctitle||'');};});listEl.querySelectorAll('[data-mk-start]').forEach((b)=>{b.onclick=()=>{void openScenarioConversation(b.dataset.cid||'',{id:b.dataset.scid||'',title:b.dataset.sctitle||'新对话',storyId:''});};});listEl.querySelectorAll('[data-m-wbpick]').forEach((btn)=>{btn.onclick=async(e)=>{e.preventDefault();e.stopPropagation();if(btn.classList.contains('is-open')){closeFloatingComboMenu(true);return;}
const mid=btn.dataset.mWbpick;const isSh=btn.dataset.sh==='1';const targetSid=btn.dataset.mSid||'';const isCur=btn.dataset.mCur==='1';const m=(isSh?state.maskSharedLibrary:state.maskLibrary).find((x)=>x.id===mid);if(!m)return;let anchorBtn=btn;if(!state.wbList.length&&authToken){showToast('正在加载世界书列表...','info');await syncAllWorldbooks(true);if(!anchorBtn.isConnected){anchorBtn=listEl?.querySelector(`[data-m-wbpick="${escAttrSel(mid)}"][data-sh="${isSh?'1':'0'}"]`)||null;}
if(!anchorBtn||!anchorBtn.isConnected)return;}
const opts=[{value:'',label:'不绑定世界书'},...state.wbList.map((w)=>({value:String(w.wbNo),label:String(w.name||w.wbNo)})),];if(m.worldbookNo&&!opts.some((o)=>o.value===m.worldbookNo)){opts.push({value:m.worldbookNo,label:m.worldbookName||`世界书 ${m.worldbookNo.slice(-6)}`});}
anchorBtn.classList.add('is-open');openFloatingComboMenu({anchorEl:anchorBtn,wrapEl:anchorBtn,options:opts,selectedValue:m.worldbookNo||'',searchPlaceholder:'搜索世界书名称...',emptyText:'无匹配世界书',onClose:()=>anchorBtn.classList.remove('is-open'),onPick:async(opt)=>{anchorBtn.classList.remove('is-open');const nextNo=String(opt.value||'').trim();const nextName=nextNo?String(opt.label||''):'';m.worldbookNo=nextNo;m.worldbookName=nextName;m.updatedAt=Date.now();await saveAllStateNow();renderMasksListOnly();if(!isSh&&isCur&&targetSid&&String(state.maskStoryWbMap[targetSid]||'')!==nextNo){openMaskCloudConfirmModal({title:'同步世界书到当前对话',summaryLines:[`已将本地人设「${getMaskTitle(m)}」关联为：${nextNo?`世界书「${nextName}」`:'不绑定世界书'}`,nextNo?`是否立即同步修改该对话在网页端绑定的世界书为「${nextName}」？`:'是否立即在网页端解绑该对话的世界书？',],confirmText:'同步到网页',cancelText:'仅保存本地',onConfirm:()=>bindWorldbookForScenarioStory(targetSid,nextNo,nextName),});}else{showToast(nextNo?`已本地关联世界书「${nextName}」（应用时经确认同步）`:'已本地解除该人设关联的世界书','ok');}},});};});listEl.querySelectorAll('[data-m-rolepick]').forEach((btn)=>{btn.onclick=(e)=>{e.preventDefault();e.stopPropagation();if(btn.classList.contains('is-open')){closeFloatingComboMenu(true);return;}
const mid=btn.dataset.mRolepick;const m=state.maskLibrary.find((x)=>x.id===mid);if(!m)return;btn.classList.add('is-open');openMaskTargetComboMenu({anchorEl:btn,maskItem:m,onClose:()=>btn.classList.remove('is-open'),onUnbind:async()=>{btn.classList.remove('is-open');m.characterId='';m.characterName='';m.scenarioId='';m.scenarioTitle='';m.updatedAt=Date.now();state.maskStagingOpen=true;await saveAllStateNow();showToast('已移回面具暂存处','ok');renderMasksListOnly();},onPick:async(picked)=>{btn.classList.remove('is-open');m.characterId=picked.characterId;m.characterName=picked.characterName;m.scenarioId=picked.scenarioId;m.scenarioTitle=picked.scenarioTitle;m.updatedAt=Date.now();if(m.characterId){state.maskExpandedGroups.add(m.characterId);state.maskExpandedScenarios.add(`${m.characterId}::${m.scenarioId||'__common__'}`);}
await saveAllStateNow();showToast(`已归入「${m.characterName}${m.scenarioTitle?` · ${m.scenarioTitle}`:''}」`,'ok');renderMasksListOnly();},});};});listEl.querySelectorAll('[data-sh-app]').forEach((b)=>{b.onclick=()=>{const m=state.maskSharedLibrary.find((x)=>x.id===b.dataset.shApp);if(m)confirmAndSpawnFromSharedMask(m,true);};});listEl.querySelectorAll('[data-sh-dup]').forEach((b)=>{b.onclick=()=>{const m=state.maskSharedLibrary.find((x)=>x.id===b.dataset.shDup);if(m)void spawnFromSharedMask(m,false);};});listEl.querySelectorAll('[data-m-app]').forEach((b)=>{b.onclick=()=>{const m=state.maskLibrary.find((x)=>x.id===b.dataset.mApp);if(m)confirmAndApplyLocalMask(m,{storyId:b.dataset.mSid||''});};});listEl.querySelectorAll('[data-m-dup]').forEach((b)=>{b.onclick=async()=>{const m=state.maskLibrary.find((x)=>x.id===b.dataset.mDup);if(!m)return;state.maskLibrary.unshift(normalizeMaskRecord({...m,id:makeUid('msk'),cloudMaskId:'',characterId:'',characterName:'',scenarioId:'',scenarioTitle:'',remark:`${m.remark||m.appellation}_副本`.slice(0,30)}));state.maskStagingOpen=true;await saveAllStateNow();showToast('已复制副本到面具暂存处','ok');renderMasksListOnly();};});listEl.querySelectorAll('[data-m-tosh]').forEach((b)=>{b.onclick=async()=>{const m=state.maskLibrary.find((x)=>x.id===b.dataset.mTosh);if(!m)return;state.maskSharedLibrary.unshift(normalizeMaskRecord({...m,id:makeUid('shmsk'),cloudMaskId:'',characterId:'',characterName:'',scenarioId:'',scenarioTitle:''}));state.maskSharedOpen=true;await saveAllStateNow();showToast(`已存为共享母本「${getMaskTitle(m)}」`,'ok');renderMasksListOnly();};});listEl.querySelectorAll('[data-m-ed]').forEach((b)=>{b.onclick=()=>{const isSh=b.dataset.sh==='1',m=(isSh?state.maskSharedLibrary:state.maskLibrary).find((x)=>x.id===b.dataset.mEd);if(m)openMaskEditorModal(m,isSh);};});listEl.querySelectorAll('[data-m-del]').forEach((b)=>{b.onclick=async()=>{const isSh=b.dataset.sh==='1';const m=(isSh?state.maskSharedLibrary:state.maskLibrary).find((x)=>x.id===b.dataset.mDel);if(m)await openSafeDeleteMaskModal(m,isSh);};});}
function getWbActiveContext(){if(state.wbTab==='plaza'){const pno=state.wbPlazaActiveNo;if(!pno)return null;const meta=state.wbPlazaItems.find((x)=>x.plazaNo===pno)||null;const det=state.wbPlazaDetailCache.get(pno)||null;return{kind:'plaza',key:`plaza:${pno}`,id:pno,meta,book:det,loading:state.wbPlazaLoadingNos.has(pno)};}
const ak=String(state.wbActiveKey||'');if(ak.startsWith('book:')){const no=ak.slice(5);const summary=state.wbList.find((x)=>String(x.wbNo)===no)||null;const det=state.wbDetailCache.get(no)||null;if(!summary&&!det)return null;return{kind:'book',key:ak,id:no,summary,book:det,loading:state.wbLoadingNos.has(no),dirty:state.wbDirtyNos.has(no)};}
if(ak.startsWith('mbook:')){const id=ak.slice(6);const mb=state.wbMasterBooks.find((x)=>x.localId===id)||null;if(!mb)return null;return{kind:'mbook',key:ak,id,book:mb,loading:false,dirty:state.wbDirtyMasterIds.has(id)};}
if(state.wbGroupOpen.mentries&&state.wbMasterEntries.length>0){return{kind:'mentries',key:'mentries',id:'mentries',entries:state.wbMasterEntries};}
return null;}
function getWbSelectedEntriesForCtx(actCtx){if(!actCtx)return[];const s=state.wbSelectedByKey.get(actCtx.key);if(!s||!s.size)return[];const list=actCtx.kind==='mentries'?(actCtx.entries||[]):(actCtx.book?.entries||[]);return list.filter((e)=>s.has(e.localEntryId));}
function renderWbTopActionDockHtml(){const act=getWbActiveContext();if(!act)return'';if(act.kind==='mentries'){const entries=act.entries||[];const selSet=state.wbSelectedByKey.get('mentries')||new Set();const validIds=new Set(entries.map((e)=>e.localEntryId));const selCount=[...selSet].filter((id)=>validIds.has(id)).length;const allSel=entries.length>0&&selCount===entries.length;return`
        <div class="lmh-wb-op-dock" id="wb-op-dock">
          <div class="lmh-wb-op-head">
            <span class="lmh-wb-op-title"><span>当前操作：世界书条目</span><span class="lmh-pill ice">${entries.length} 条</span></span>
            <button type="button" class="lmh-jump-link secondary" id="wb-dock-new-me">${ico('plus')}<span>新建条目</span></button>
          </div>
          <div class="lm-wb-batch-bar">
            <label class="lm-wb-chk-lbl">
              <input type="checkbox" id="wb-dock-selall" ${allSel?'checked':''}>
              <span>全选${selCount?`（已选 ${selCount}）`:''}</span>
            </label>
            <div style="display:inline-flex;gap:4px;flex-wrap:wrap;">
              <button type="button" class="lmh-jump-link secondary" id="wb-dock-bmb" ${selCount?'':'disabled'}>存为母本世界书</button>
              <button type="button" class="lmh-jump-link" id="wb-dock-bins" ${selCount?'':'disabled'}>加入指定世界书</button>
              <button type="button" class="lmh-jump-link danger-soft" id="wb-dock-bdel" ${selCount?'':'disabled'}>批量删除</button>
            </div>
          </div>
        </div>
      `;}
const book=act.book;const titleName=book?.name||act.summary?.name||act.meta?.name||'世界书';const entries=book?.entries||[];const selSet=state.wbSelectedByKey.get(act.key)||new Set();const validIds=new Set(entries.map((e)=>e.localEntryId));const selCount=[...selSet].filter((id)=>validIds.has(id)).length;const allSel=entries.length>0&&selCount===entries.length;if(act.kind==='plaza'){const ver=book?.ver||act.meta?.ver||1;return`
        <div class="lmh-wb-op-dock" id="wb-op-dock">
          <div class="lmh-wb-op-head">
            <span class="lmh-wb-op-title">
              <span class="lmh-line1">广场预览：${escHtml(titleName)}</span>
              <span class="lmh-pill ice">v${ver}</span>
            </span>
            <button type="button" class="lmh-jump-link secondary" id="wb-dock-close">收起</button>
          </div>
          <div class="lmh-btn-row">
            <button type="button" class="lmh-btn primary sm flex1" id="wb-dock-pcl">${ico('plus')}<span>复制入库（独立新书）</span></button>
            <button type="button" class="lmh-btn sky sm" id="wb-dock-ptomb">存为母本</button>
            <button type="button" class="lmh-btn sm" id="wb-dock-exp" ${book?'':'disabled'}>导出</button>
          </div>
          ${entries.length?`
            <div class="lm-wb-batch-bar">
              <label class="lm-wb-chk-lbl">
                <input type="checkbox" id="wb-dock-selall" ${allSel?'checked':''}>
                <span>全选${selCount?`（已选 ${selCount}）`:''}</span>
              </label>
              <div style="display:inline-flex;gap:4px;flex-wrap:wrap;">
                <button type="button" class="lmh-jump-link secondary" id="wb-dock-bme" ${selCount?'':'disabled'}>存入母本条目</button>
                <button type="button" class="lmh-jump-link secondary" id="wb-dock-bmb" ${selCount?'':'disabled'}>存为母本世界书</button>
                <button type="button" class="lmh-jump-link" id="wb-dock-bins" ${selCount?'':'disabled'}>加入指定世界书</button>
              </div>
            </div>
          `:''}
        </div>
      `;}
const isMaster=act.kind==='mbook';return`
      <div class="lmh-wb-op-dock" id="wb-op-dock">
        <div class="lmh-wb-op-head">
          <span class="lmh-wb-op-title">
            <span class="lmh-line1">${isMaster?'编辑母本':'当前操作'}：${escHtml(titleName)}</span>
            ${act.dirty?'<span class="lmh-pill warn">未保存</span>':''}
          </span>
          <button type="button" class="lmh-jump-link secondary" id="wb-dock-close">收起</button>
        </div>
        <div class="lmh-btn-row">
          <button type="button" class="lmh-btn primary sm flex1" id="wb-dock-save" ${(!book||(!isMaster&&state.wbBusy))?'disabled':''}>${isMaster?(act.dirty?'保存母本 *':'保存母本'):(act.dirty?'保存修改 *':'保存修改')}</button>
          <button type="button" class="lmh-btn sky sm" id="wb-dock-adde" ${book?'':'disabled'}>${ico('plus')}<span>新增条目</span></button>
          <button type="button" class="lmh-btn sm" id="wb-dock-imp" ${book?'':'disabled'}>导入</button>
          <button type="button" class="lmh-btn sm" id="wb-dock-exp" ${book?'':'disabled'}>导出</button>
          <input type="file" id="wb-dock-file" accept=".json" hidden>
        </div>
        ${entries.length?`
          <div class="lm-wb-batch-bar">
            <label class="lm-wb-chk-lbl">
              <input type="checkbox" id="wb-dock-selall" ${allSel?'checked':''}>
              <span>全选${selCount?`（已选 ${selCount}）`:''}</span>
            </label>
            <div style="display:inline-flex;gap:4px;flex-wrap:wrap;">
              <button type="button" class="lmh-jump-link secondary" id="wb-dock-bme" ${selCount?'':'disabled'}>存入母本条目</button>
              <button type="button" class="lmh-jump-link secondary" id="wb-dock-bmb" ${selCount?'':'disabled'}>存为母本世界书</button>
              <button type="button" class="lmh-jump-link" id="wb-dock-bins" ${selCount?'':'disabled'}>加入指定世界书</button>
            </div>
          </div>
        `:''}
      </div>
    `;}
function bindWbTopActionDockEvents(){const dock=controlsEl.querySelector('#wb-op-dock');const act=getWbActiveContext();if(!dock||!act)return;const keepScrollRefresh=(full=true)=>{const y=listEl?listEl.scrollTop:0;if(full)renderWorldbookView();else renderWorldbookListOnly();if(listEl)listEl.scrollTop=y;};dock.querySelector('#wb-dock-close')?.addEventListener('click',()=>{if(act.kind==='plaza')state.wbPlazaActiveNo='';else state.wbActiveKey='';keepScrollRefresh(true);});dock.querySelector('#wb-dock-new-me')?.addEventListener('click',()=>{openWbEntryEditorModal({title:'新建世界书条目（常用母本）',onSave:async(entry)=>{state.wbMasterEntries.unshift(entry);state.wbGroupOpen.mentries=true;await saveAllStateNow();showToast('已保存到「世界书条目」','ok');keepScrollRefresh(true);},});});dock.querySelector('#wb-dock-selall')?.addEventListener('change',(e)=>{const entries=act.kind==='mentries'?(act.entries||[]):(act.book?.entries||[]);if(e.target.checked)state.wbSelectedByKey.set(act.key,new Set(entries.map((x)=>x.localEntryId)));else state.wbSelectedByKey.delete(act.key);keepScrollRefresh(true);});dock.querySelector('#wb-dock-bme')?.addEventListener('click',async()=>{const picked=getWbSelectedEntriesForCtx(act);if(!picked.length)return;picked.slice().reverse().forEach((e)=>{state.wbMasterEntries.unshift(normalizeWbEntry({...JSON.parse(JSON.stringify(e)),localEntryId:makeUid('wbe')},0));});state.wbSelectedByKey.delete(act.key);await saveAllStateNow();showToast(`已将 ${picked.length} 条条目存入「世界书条目」母本`,'ok');keepScrollRefresh(true);});dock.querySelector('#wb-dock-bmb')?.addEventListener('click',()=>{const picked=getWbSelectedEntriesForCtx(act);if(!picked.length)return;const srcBook=act.book||{name:'常用条目合集',description:'精选母本',scanDepth:2,tokenBudget:10000,activeEntries:Math.max(20,picked.length+5)};openSaveSelectedAsMasterBookModal(srcBook,picked);});dock.querySelector('#wb-dock-bins')?.addEventListener('click',()=>{const picked=getWbSelectedEntriesForCtx(act);if(!picked.length)return;openInsertEntriesToWbModal(picked,act.kind==='book'?act.id:'');});dock.querySelector('#wb-dock-bdel')?.addEventListener('click',async()=>{if(act.kind!=='mentries')return;const selSet=state.wbSelectedByKey.get('mentries');if(!selSet||!selSet.size)return;if(!W.confirm(`确认删除已勾选的 ${selSet.size} 条世界书母本条目吗？`))return;state.wbMasterEntries=state.wbMasterEntries.filter((e)=>!selSet.has(e.localEntryId));if(state.wbMasterEntries.length===0)markUserExplicitEmptyKey(GLOBAL_KEYS.wbMasterEntries);state.wbSelectedByKey.delete('mentries');await saveAllStateNow();showToast('已批量删除勾选的母本条目','ok');keepScrollRefresh(true);});dock.querySelector('#wb-dock-save')?.addEventListener('click',async()=>{if(!act.book)return;if(act.kind==='mbook'){const idx=state.wbMasterBooks.findIndex((x)=>x.localId===act.id);if(idx>=0){act.book.updatedAt=Date.now();state.wbMasterBooks[idx]=normalizeWbBook(act.book);state.wbDirtyMasterIds.delete(act.id);await saveAllStateNow();showToast(`已保存母本「${act.book.name}」`,'ok');keepScrollRefresh(true);}}else if(act.kind==='book'){await saveWorldbookDirect(act.book,false);}});dock.querySelector('#wb-dock-adde')?.addEventListener('click',()=>{if(!act.book)return;openWbEntryEditorModal({title:`新增条目 · ${act.book.name}`,onSave:(entry,pin)=>{if(pin==='top')act.book.entries.unshift(entry);else act.book.entries.push(entry);if(act.kind==='book')state.wbDirtyNos.add(act.id);else if(act.kind==='mbook')state.wbDirtyMasterIds.add(act.id);keepScrollRefresh(true);},});});dock.querySelector('#wb-dock-exp')?.addEventListener('click',()=>{if(act.book)exportBookJson(act.book);});dock.querySelector('#wb-dock-imp')?.addEventListener('click',()=>dock.querySelector('#wb-dock-file')?.click());dock.querySelector('#wb-dock-file')?.addEventListener('change',(e)=>{const f=e.target;if(act.book&&f.files?.[0])void importEntriesJsonIntoBook(f.files[0],act.book);f.value='';});dock.querySelector('#wb-dock-pcl')?.addEventListener('click',()=>{const meta=act.book||act.meta;if(meta)openClonePlazaWorldbookModal({...meta,plazaNo:act.id});});dock.querySelector('#wb-dock-ptomb')?.addEventListener('click',async()=>{const det=await ensurePlazaWorldbookDetailLoaded(act.id,false);if(!det)return;state.wbMasterBooks.unshift(normalizeWbBook({...JSON.parse(JSON.stringify(det)),wbNo:'',localId:makeUid('wbm')}));await saveAllStateNow();showToast(`已存为本地「世界书母本」：${det.name}`,'ok');keepScrollRefresh(true);});}
function renderWorldbookView(){listEl.classList.remove('is-home');const isPlaza=state.wbTab==='plaza';const myTotalCnt=state.wbList.length;const plazaCntLabel=state.wbPlazaLoadedOnce?String(state.wbPlazaItems.length):'广场';controlsEl.innerHTML=`
      <div class="lmh-cat-grid-2">
        <button type="button" class="lmh-cat-chip ${!isPlaza?'active':''}" data-wbt="mine">
          <span class="lmh-cat-num">${myTotalCnt}</span>
          <span class="lmh-cat-lbl">我的世界书</span>
        </button>
        <button type="button" class="lmh-cat-chip ${isPlaza?'active':''}" data-wbt="plaza">
          <span class="lmh-cat-num">${plazaCntLabel}</span>
          <span class="lmh-cat-lbl">世界书广场</span>
        </button>
      </div>
      ${!isPlaza?`
        <div class="lmh-btn-row">
          <button type="button" class="lmh-btn primary flex1 sm" id="wb-sync" ${state.wbBusy?'disabled':''}>${ico('refresh')}<span>${state.wbBusy?'刷新中...':'刷新列表'}</span></button>
          <button type="button" class="lmh-btn sky sm" id="wb-new-book">${ico('plus')}<span>新建世界书</span></button>
          <button type="button" class="lmh-btn sm" id="wb-snaps">快照 (${state.wbSnapshots.length})</button>
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          <input type="search" class="lmh-input" id="wb-q" placeholder="搜索世界书、母本或条目名称..." value="${escHtml(state.wbSearch)}">
          <span style="display:inline-flex;align-items:center;gap:4px;font-size:10.5px;font-weight:750;color:#4E76A8;white-space:nowrap;"><span>容量护航</span><button type="button" class="lmh-mini-switch ${state.wbAutoGuard?'is-on':''}" id="wb-guard"></button></span>
        </div>
      `:`
        <div class="lmh-btn-row">
          <button type="button" class="lmh-btn ${state.wbPlazaSort==='hot'?'primary':''} sm" data-psort="hot">最热</button>
          <button type="button" class="lmh-btn ${state.wbPlazaSort==='latest'?'primary':''} sm" data-psort="latest">最新</button>
          <button type="button" class="lmh-btn ${state.wbPlazaViewMode==='authors'?'sky':''} sm" id="wb-p-au-toggle">${ico('user')}<span>${state.wbPlazaViewMode==='authors'?'全部列表':'按作者查看'}</span></button>
          <button type="button" class="lmh-btn sm" id="wb-p-ref" style="margin-left:auto;" ${state.wbPlazaLoading?'disabled':''}>${ico('refresh')}<span>${state.wbPlazaLoading?'拉取中':'刷新'}</span></button>
        </div>
        <div class="lmh-plaza-tags">
          ${WB_PLAZA_TAGS.map((tg)=>{const val=tg==='全部'?'':tg;return`<button type="button" class="lmh-plaza-tag-btn ${state.wbPlazaTag===val?'active':''}" data-ptag="${escHtml(val)}">${escHtml(tg)}</button>`;}).join('')}
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          <input type="search" class="lmh-input" id="wb-pq" placeholder="搜广场书名、作者名、简介或标签..." value="${escHtml(state.wbPlazaSearch)}">
          ${state.wbPlazaAuthorFilter?`<button type="button" class="lmh-jump-link is-solid" id="wb-p-clr-au" title="点击取消作者筛选">作者：${escHtml(state.wbPlazaAuthorFilter)} ×</button>`:''}
        </div>
      `}
      ${renderWbTopActionDockHtml()}
    `;controlsEl.querySelectorAll('[data-wbt]').forEach((b)=>{b.onclick=()=>{const nextTab=b.dataset.wbt==='plaza'?'plaza':'mine';if(state.wbTab===nextTab)return;state.wbTab=nextTab;renderWorldbookView();if(nextTab==='plaza'&&!state.wbPlazaLoadedOnce&&!state.wbPlazaLoading&&authToken){void fetchPlazaWorldbooks({append:false,pages:1});}};});if(!isPlaza){controlsEl.querySelector('#wb-sync')?.addEventListener('click',()=>void syncAllWorldbooks(false));controlsEl.querySelector('#wb-new-book')?.addEventListener('click',()=>openCreateNewWorldbookModal(null));controlsEl.querySelector('#wb-snaps')?.addEventListener('click',()=>openWbSnapshotsModal());bindSearchInputWithIme(controlsEl.querySelector('#wb-q'),(val)=>{state.wbSearch=val;renderWorldbookListOnly();});controlsEl.querySelector('#wb-guard')?.addEventListener('click',()=>{state.wbAutoGuard=!state.wbAutoGuard;scheduleSaveAll();renderWorldbookView();});}else{controlsEl.querySelectorAll('[data-psort]').forEach((b)=>{b.onclick=()=>{const ns=b.dataset.psort==='latest'?'latest':'hot';if(state.wbPlazaSort===ns)return;state.wbPlazaSort=ns;state.wbPlazaActiveNo='';void fetchPlazaWorldbooks({append:false,pages:1});};});controlsEl.querySelector('#wb-p-au-toggle')?.addEventListener('click',()=>{state.wbPlazaViewMode=state.wbPlazaViewMode==='authors'?'list':'authors';renderWorldbookView();});controlsEl.querySelector('#wb-p-ref')?.addEventListener('click',()=>{state.wbPlazaActiveNo='';void fetchPlazaWorldbooks({append:false,pages:1});});controlsEl.querySelectorAll('[data-ptag]').forEach((b)=>{b.onclick=()=>{const nt=b.dataset.ptag||'';if(state.wbPlazaTag===nt)return;state.wbPlazaTag=nt;state.wbPlazaActiveNo='';void fetchPlazaWorldbooks({append:false,pages:1});};});bindSearchInputWithIme(controlsEl.querySelector('#wb-pq'),(val)=>{state.wbPlazaSearch=val;renderWorldbookListOnly();});controlsEl.querySelector('#wb-p-clr-au')?.addEventListener('click',()=>{state.wbPlazaAuthorFilter='';renderWorldbookView();});}
bindWbTopActionDockEvents();renderWorldbookListOnly();}
function renderEditableBookInnerHtml({kind,id,key,book,loading}){if(loading||!book)return'<div style="text-align:center;font-size:11px;color:#557CAB;padding:12px;">正在读取条目明细...</div>';const isMaster=kind==='mbook';const diag=diagnoseWorldbook(book);const selSet=state.wbSelectedByKey.get(key)||new Set();return`
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
        <div><label style="font-size:10px;font-weight:750;color:#526174;">${isMaster?'母本名称':'世界书名称'}</label><input type="text" class="lmh-input" style="height:27px;margin-top:2px;" data-wbf-n="${escHtml(key)}" maxlength="20" value="${escHtml(book.name)}"></div>
        <div><label style="font-size:10px;font-weight:750;color:#526174;">简介</label><input type="text" class="lmh-input" style="height:27px;margin-top:2px;" data-wbf-d="${escHtml(key)}" maxlength="100" value="${escHtml(book.description)}"></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;">
        <div><label style="font-size:10px;font-weight:750;color:#526174;">扫描深度</label><input type="number" class="lmh-input" style="height:26px;margin-top:2px;" data-wbf-sd="${escHtml(key)}" min="1" max="10" value="${book.scanDepth}"></div>
        <div><label style="font-size:10px;font-weight:750;color:#526174;">Token上限</label><input type="number" class="lmh-input" style="height:26px;margin-top:2px;" data-wbf-tb="${escHtml(key)}" min="100" step="500" value="${book.tokenBudget}"></div>
        <div><label style="font-size:10px;font-weight:750;color:#526174;">条目上限</label><input type="number" class="lmh-input" style="height:26px;margin-top:2px;" data-wbf-ae="${escHtml(key)}" min="1" value="${book.activeEntries}"></div>
      </div>
      ${diag&&diag.issues.length?`
        <div style="font-size:10px;color:#A84355;background:#FDF2F4;padding:6px 8px;border-radius:9px;display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <span>⚠ ${escHtml(diag.issues[0])}${diag.issues.length>1?` 等 ${diag.issues.length} 项`:''}</span>
          <button type="button" class="lmh-jump-link" data-wb-fix="${escHtml(key)}">一键优化</button>
        </div>
      `:''}
      ${book.entries.length?book.entries.map((e,i)=>{const checked=selSet.has(e.localEntryId);return`
          <div class="lmh-entry-row ${checked?'is-selected':''}">
            <div class="lmh-row between" style="flex-wrap:nowrap;gap:6px;">
              <label style="display:inline-flex;align-items:center;gap:6px;min-width:0;flex:1;cursor:pointer;">
                <input type="checkbox" class="lmh-entry-chk" data-wbe-chk="${escHtml(key)}|${escHtml(e.localEntryId)}" ${checked?'checked':''}>
                <span class="lmh-line1" style="font-size:12px;font-weight:800;color:#3E3431;">${i+1}. ${escHtml(e.name)}</span>
              </label>
              <span style="display:inline-flex;align-items:center;gap:4px;flex:0 0 auto;">
                <span class="lmh-pill ice">${e.type===0?'常驻':'关键词'} · 深度${e.depth} · 顺序${e.priority}</span>
                <button type="button" class="lmh-mini-switch ${e.enabled?'is-on':''}" data-wbe-en="${escHtml(key)}|${i}"></button>
              </span>
            </div>
            <div class="lmh-line1" style="font-size:10.5px;color:#766E6B;padding-left:20px;">${escHtml(e.content)}</div>
            <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:2px;padding-left:20px;">
              <button type="button" class="lmh-jump-link" data-wbe-ed="${escHtml(key)}|${i}">编辑</button>
              <button type="button" class="lmh-jump-link secondary" data-wbe-tome="${escHtml(key)}|${i}">存为母本条目</button>
              <button type="button" class="lmh-jump-link secondary" data-wbe-up="${escHtml(key)}|${i}" ${i===0?'disabled':''}>上移</button>
              <button type="button" class="lmh-jump-link secondary" data-wbe-dn="${escHtml(key)}|${i}" ${i===book.entries.length-1?'disabled':''}>下移</button>
              <button type="button" class="lmh-jump-link danger-soft" data-wbe-dl="${escHtml(key)}|${i}">删除</button>
            </div>
          </div>
        `;}).join(''):'<div style="font-size:11px;color:#9C9694;text-align:center;padding:10px;">暂无条目，点顶部「+ 新增条目」添加</div>'}
    `;}
function renderWorldbookListOnly(){const keepScrollRefresh=(full=true)=>{const y=listEl?listEl.scrollTop:0;if(full)renderWorldbookView();else renderWorldbookListOnly();if(listEl)listEl.scrollTop=y;};if(state.wbTab==='plaza'){const q=state.wbPlazaSearch.trim().toLowerCase();const auFilter=state.wbPlazaAuthorFilter.trim();const filtered=state.wbPlazaItems.filter((it)=>{if(auFilter&&it.publisherName!==auFilter)return false;if(!q)return true;return`${it.name} ${it.description} ${it.publisherName} ${(it.tags||[]).join(' ')}`.toLowerCase().includes(q);});const renderPlazaCard=(it)=>{const pno=it.plazaNo;const isOpen=state.wbPlazaActiveNo===pno;const isLoading=state.wbPlazaLoadingNos.has(pno);const det=state.wbPlazaDetailCache.get(pno);const pKey=`plaza:${pno}`;const selSet=state.wbSelectedByKey.get(pKey)||new Set();return`
          <div class="lmh-card" style="${isOpen?'border-color:#84A9D6;background:#F3F8FE;':''}">
            <div style="display:flex;align-items:flex-start;gap:9px;min-width:0;cursor:pointer;" data-plz-tgl="${escHtml(pno)}">
              ${it.image?`<img class="lmh-plaza-cover" src="${escHtml(it.image)}" loading="lazy">`:`<div class="lmh-acc-avatar-ph" style="width:42px;height:42px;flex-basis:42px;">书</div>`}
              <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;">
                <div class="lmh-row between" style="flex-wrap:nowrap;gap:5px;">
                  <span class="lmh-line1" style="font-size:13px;font-weight:850;color:#3E3431;">${isOpen?'▾':'▸'} ${escHtml(it.name)}</span>
                  <span style="display:inline-flex;gap:4px;flex:0 0 auto;">
                    ${it.officialRecommended?'<span class="lmh-pill warn">推荐</span>':''}
                    <span class="lmh-pill ice">v${it.ver}</span>
                    <span class="lmh-pill ice">${it.entryCount} 条</span>
                  </span>
                </div>
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="lmh-plaza-author-btn" data-plz-au="${escHtml(it.publisherName)}" title="点击查看该作者的广场世界书">
                    ${it.publisherAvatar?`<img class="lmh-plaza-author-av" src="${escHtml(it.publisherAvatar)}" loading="lazy">`:`<span class="lmh-plaza-author-ph">${escHtml(it.publisherName.slice(0,1))}</span>`}
                    <span class="lmh-line1">${escHtml(it.publisherName)}</span>
                  </button>
                  <span style="font-size:10px;color:#8291A3;">${formatCompactNum(it.tokenTotal)} tok · ${formatCompactNum(it.forkCount)} 分支 · ${it.likeCount} 赞</span>
                </div>
                ${it.tags?.length?`<div class="lmh-tag-row">${it.tags.map((tg)=>`<span class="lmh-tag-chip">${escHtml(tg)}</span>`).join('')}</div>`:''}
                ${it.description?`<div class="lmh-line1" style="font-size:10.5px;color:#766E6B;">${escHtml(it.description)}</div>`:''}
              </div>
            </div>
            <div class="lmh-card-footer">
              <button type="button" class="lmh-jump-link ${isOpen?'is-solid':''}" data-plz-tgl="${escHtml(pno)}">${isOpen?'收起条目':'展开条目'}</button>
              <button type="button" class="lmh-jump-link is-solid" data-plz-clone="${escHtml(pno)}">${ico('plus')}<span>复制入库</span></button>
              <button type="button" class="lmh-jump-link secondary" data-plz-tomb="${escHtml(pno)}">存为母本</button>
              ${it.alreadyForked?'<span class="lmh-pill public" style="margin-left:auto;">官方已存</span>':''}
            </div>
            ${isOpen?`
              <div class="lmh-subbox">
                ${isLoading||!det?'<div style="text-align:center;font-size:11px;color:#557CAB;padding:12px;">正在读取广场世界书完整条目...</div>':`
                  <div style="font-size:10.5px;color:#526174;line-height:1.45;">共 ${det.entries.length} 条 · 扫描深度 ${det.scanDepth} · Token 上限 ${det.tokenBudget} · 条目上限 ${det.activeEntries}（勾选条目可在顶部栏批量加入已有世界书或存为母本）</div>
                  ${det.entries.map((e,i)=>{const checked=selSet.has(e.localEntryId);return`
                      <div class="lmh-entry-row ${checked?'is-selected':''}">
                        <div class="lmh-row between" style="flex-wrap:nowrap;gap:6px;">
                          <label style="display:inline-flex;align-items:center;gap:6px;min-width:0;flex:1;cursor:pointer;">
                            <input type="checkbox" class="lmh-entry-chk" data-wbe-chk="${escHtml(pKey)}|${escHtml(e.localEntryId)}" ${checked?'checked':''}>
                            <span class="lmh-line1" style="font-size:12px;font-weight:800;color:#3E3431;">${i+1}. ${escHtml(e.name)}</span>
                          </label>
                          <span class="lmh-pill ice">${e.type===0?'常驻':'关键词'} · 深度${e.depth} · 顺序${e.priority}</span>
                        </div>
                        <div class="lmh-line1" style="font-size:10.5px;color:#766E6B;padding-left:20px;">${escHtml(e.content)}</div>
                        <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:2px;padding-left:20px;">
                          <button type="button" class="lmh-jump-link secondary" data-plz-viewe="${escHtml(pno)}|${i}">查看全文</button>
                          <button type="button" class="lmh-jump-link secondary" data-plz-etome="${escHtml(pno)}|${i}">存为母本条目</button>
                          <button type="button" class="lmh-jump-link" data-plz-eins="${escHtml(pno)}|${i}">加入指定世界书</button>
                        </div>
                      </div>
                    `;}).join('')}
                `}
              </div>
            `:''}
          </div>
        `;};if(!state.wbPlazaLoadedOnce&&state.wbPlazaLoading){listEl.innerHTML='<div class="lmh-empty">正在拉取世界书广场...</div>';return;}
if(!filtered.length){listEl.innerHTML=`
          <div class="lmh-empty">
            <div>${state.wbPlazaItems.length?'当前已加载的广场世界书中暂无匹配结果':'暂无广场世界书，点上方「刷新」加载'}</div>
            ${state.wbPlazaHasMore?'<div style="margin-top:8px;"><button type="button" class="lmh-btn primary sm" id="wb-p-more-empty">继续加载更多广场世界书</button></div>':''}
          </div>
        `;listEl.querySelector('#wb-p-more-empty')?.addEventListener('click',()=>void fetchPlazaWorldbooks({append:true,pages:2}));return;}
if(state.wbPlazaViewMode==='authors'){const byAuthor=new Map();for(const it of filtered){const aname=it.publisherName||'匿名作者';if(!byAuthor.has(aname))byAuthor.set(aname,{name:aname,avatar:it.publisherAvatar||'',items:[],forks:0});const g=byAuthor.get(aname);if(!g.avatar&&it.publisherAvatar)g.avatar=it.publisherAvatar;g.items.push(it);g.forks+=Number(it.forkCount||0);}
const groups=[...byAuthor.values()].sort((a,b)=>(b.items.length-a.items.length)||(b.forks-a.forks));listEl.innerHTML=groups.map((g)=>{const open=state.wbPlazaExpandedAuthors.has(g.name)||groups.length===1;return`
            <div class="lmh-mk-group-card">
              <div class="lmh-mk-group-head" data-plz-aug="${escHtml(g.name)}">
                <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
                  <span style="color:#6E94C4;font-size:11px;">${open?'▾':'▸'}</span>
                  ${g.avatar?`<img class="lmh-acc-avatar" style="width:28px;height:28px;flex-basis:28px;border-radius:50%;" src="${escHtml(g.avatar)}" loading="lazy">`:`<div class="lmh-acc-avatar-ph" style="width:28px;height:28px;flex-basis:28px;border-radius:50%;font-size:11px;">${escHtml(g.name.slice(0,1))}</div>`}
                  <div style="min-width:0;flex:1;">
                    <div class="lmh-line1" style="font-size:12.5px;font-weight:850;color:#3E3431;">${escHtml(g.name)}</div>
                    <div style="font-size:10px;color:#8A96A6;">已加载 ${g.items.length} 本 · 总分支 ${formatCompactNum(g.forks)}</div>
                  </div>
                </div>
                <span class="lmh-menu-badge">${g.items.length} 本</span>
              </div>
              ${open?`<div class="lmh-subbox" style="margin-top:0;">${g.items.map(renderPlazaCard).join('')}</div>`:''}
            </div>
          `;}).join('')+(state.wbPlazaHasMore?`
          <div style="display:flex;justify-content:center;gap:8px;padding:6px 0;">
            <button type="button" class="lmh-btn sm" id="wb-p-more1" ${state.wbPlazaLoading?'disabled':''}>加载下一页 (+20)</button>
            <button type="button" class="lmh-btn primary sm" id="wb-p-more3" ${state.wbPlazaLoading?'disabled':''}>连拉 3 页发现更多作者</button>
          </div>
        `:'');}else{listEl.innerHTML=filtered.map(renderPlazaCard).join('')+(state.wbPlazaHasMore?`
          <div style="display:flex;justify-content:center;gap:8px;padding:6px 0;">
            <button type="button" class="lmh-btn sm" id="wb-p-more1" ${state.wbPlazaLoading?'disabled':''}>加载下一页 (+20)</button>
            <button type="button" class="lmh-btn primary sm" id="wb-p-more3" ${state.wbPlazaLoading?'disabled':''}>连拉 3 页 (+60)</button>
          </div>
        `:'');}
listEl.querySelectorAll('[data-plz-aug]').forEach((el)=>{el.onclick=()=>{const nm=el.dataset.plzAug;if(state.wbPlazaExpandedAuthors.has(nm))state.wbPlazaExpandedAuthors.delete(nm);else state.wbPlazaExpandedAuthors.add(nm);keepScrollRefresh(false);};});listEl.querySelectorAll('[data-plz-au]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();state.wbPlazaAuthorFilter=b.dataset.plzAu||'';renderWorldbookView();};});listEl.querySelectorAll('[data-plz-tgl]').forEach((el)=>{el.onclick=(e)=>{if(e.target.closest('button')&&!el.matches('button'))return;e.stopPropagation();const pno=el.dataset.plzTgl;if(state.wbPlazaActiveNo===pno){state.wbPlazaActiveNo='';keepScrollRefresh(true);}else{state.wbPlazaActiveNo=pno;keepScrollRefresh(true);if(!state.wbPlazaDetailCache.has(pno))void ensurePlazaWorldbookDetailLoaded(pno,false);}};});listEl.querySelectorAll('[data-plz-clone]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();const pno=b.dataset.plzClone;const it=state.wbPlazaDetailCache.get(pno)||state.wbPlazaItems.find((x)=>x.plazaNo===pno);if(it)openClonePlazaWorldbookModal(it);};});listEl.querySelectorAll('[data-plz-tomb]').forEach((b)=>{b.onclick=async(e)=>{e.stopPropagation();const det=await ensurePlazaWorldbookDetailLoaded(b.dataset.plzTomb,false);if(!det)return;state.wbMasterBooks.unshift(normalizeWbBook({...JSON.parse(JSON.stringify(det)),wbNo:'',localId:makeUid('wbm')}));await saveAllStateNow();showToast(`已存为本地「世界书母本」：${det.name}`,'ok');keepScrollRefresh(true);};});listEl.querySelectorAll('[data-wbe-chk]').forEach((c)=>{c.onchange=()=>{const[key,eid]=String(c.dataset.wbeChk||'').split('|');if(!key||!eid)return;let s=state.wbSelectedByKey.get(key);if(!s){s=new Set();state.wbSelectedByKey.set(key,s);}
if(c.checked)s.add(eid);else s.delete(eid);keepScrollRefresh(true);};});listEl.querySelectorAll('[data-plz-viewe]').forEach((b)=>{b.onclick=()=>{const[pno,idx]=String(b.dataset.plzViewe||'').split('|');const det=state.wbPlazaDetailCache.get(pno);const ent=det?.entries?.[Number(idx)];if(!ent)return;openPortalExpandedTextareaModal({title:`只读预览 · ${ent.name}`,initialValue:ent.content,showTokens:true,onApply:async(val)=>{const ok=await copyToClipboard(val);showToast(ok?'已复制该条目正文':'已关闭预览','ok');},});};});listEl.querySelectorAll('[data-plz-etome]').forEach((b)=>{b.onclick=async()=>{const[pno,idx]=String(b.dataset.plzEtome||'').split('|');const det=state.wbPlazaDetailCache.get(pno);const ent=det?.entries?.[Number(idx)];if(!ent)return;state.wbMasterEntries.unshift(normalizeWbEntry({...JSON.parse(JSON.stringify(ent)),localEntryId:makeUid('wbe')},0));await saveAllStateNow();showToast(`已存为「世界书条目」母本：${ent.name}`,'ok');keepScrollRefresh(true);};});listEl.querySelectorAll('[data-plz-eins]').forEach((b)=>{b.onclick=()=>{const[pno,idx]=String(b.dataset.plzEins||'').split('|');const det=state.wbPlazaDetailCache.get(pno);const ent=det?.entries?.[Number(idx)];if(ent)openInsertEntriesToWbModal([ent],'');};});listEl.querySelector('#wb-p-more1')?.addEventListener('click',()=>void fetchPlazaWorldbooks({append:true,pages:1}));listEl.querySelector('#wb-p-more3')?.addEventListener('click',()=>void fetchPlazaWorldbooks({append:true,pages:3}));return;}
const q=state.wbSearch.trim().toLowerCase();const ctx=getActiveStoryContext();const mBooks=state.wbMasterBooks.filter((b)=>{if(!q)return true;const entTxt=(b.entries||[]).map((e)=>e.name).join(' ');return`${b.name} ${b.description||''} ${entTxt}`.toLowerCase().includes(q);});const mEntries=state.wbMasterEntries.filter((e)=>!q||`${e.name} ${e.content}`.toLowerCase().includes(q));const myBooks=state.wbList.filter((w)=>{if(!q)return true;const det=state.wbDetailCache.get(String(w.wbNo));const entTxt=det?det.entries.map((e)=>e.name).join(' '):'';return`${w.name} ${w.description||''} ${entTxt}`.toLowerCase().includes(q);});const mEntriesSel=state.wbSelectedByKey.get('mentries')||new Set();const blocks=[];blocks.push(`
      <div class="lmh-mk-group-card">
        <div class="lmh-mk-group-head" data-wbg="mbooks">
          <div style="display:inline-flex;align-items:center;gap:6px;min-width:0;">
            <span style="font-size:12.5px;font-weight:800;color:#3E3431;white-space:nowrap;">${state.wbGroupOpen.mbooks?'▾':'▸'} 世界书母本</span>
            <button type="button" class="lmh-help-q" id="q-wb-mb" aria-label="世界书母本说明">?</button>
            <span class="lmh-line1" style="font-size:10.5px;color:#8A96A6;">跨号整本模板 · ${mBooks.length} 本</span>
          </div>
          <button type="button" class="lmh-mini-add" id="wbg-new-mb">+ 新建母本</button>
        </div>
        ${state.wbGroupOpen.mbooks?`
          <div class="lmh-subbox" style="margin-top:0;">
            ${mBooks.length?mBooks.map((b)=>{const mKey=`mbook:${b.localId}`;const isOpen=state.wbActiveKey===mKey;const isDirty=state.wbDirtyMasterIds.has(b.localId);return`
                <div class="lmh-card" style="${isOpen?'border-color:#84A9D6;background:#F3F8FE;':'padding:8px 9px;'}">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;cursor:pointer;" data-wb-act="${escHtml(mKey)}">
                    <span class="lmh-line1" style="font-size:12.5px;font-weight:850;color:#3E3431;">${isOpen?'▾':'▸'} ${escHtml(b.name)}</span>
                    <span style="display:inline-flex;gap:4px;flex:0 0 auto;">
                      ${isDirty?'<span class="lmh-pill warn">未保存</span>':''}
                      <span class="lmh-pill ice">${b.entries.length} 条</span>
                    </span>
                  </div>
                  <div style="font-size:10px;color:#766E6B;">上限：Token ${b.tokenBudget} · 条目 ${b.activeEntries} · 扫描深度 ${b.scanDepth}</div>
                  <div class="lmh-card-footer">
                    <button type="button" class="lmh-jump-link ${isOpen?'is-solid':''}" data-wb-act="${escHtml(mKey)}">${isOpen?'收起编辑':'展开编辑'}</button>
                    <button type="button" class="lmh-jump-link secondary" data-mb-new="${escHtml(b.localId)}">以此新建世界书</button>
                    <button type="button" class="lmh-jump-link danger-soft" data-mb-del="${escHtml(b.localId)}" style="margin-left:auto;">${ico('trash')}<span>删除</span></button>
                  </div>
                  ${isOpen?`<div class="lmh-subbox">${renderEditableBookInnerHtml({kind:'mbook',id:b.localId,key:mKey,book:b,loading:false})}</div>`:''}
                </div>
              `;}).join(''):'<div style="font-size:11px;color:#9C9694;text-align:center;padding:8px;">暂无母本世界书，可点右上角「+ 新建母本」，或在我的世界书 / 广场中点「存为母本」。</div>'}
          </div>
        `:''}
      </div>
    `);blocks.push(`
      <div class="lmh-mk-group-card">
        <div class="lmh-mk-group-head" data-wbg="mentries">
          <div style="display:inline-flex;align-items:center;gap:6px;min-width:0;">
            <span style="font-size:12.5px;font-weight:800;color:#3E3431;white-space:nowrap;">${state.wbGroupOpen.mentries?'▾':'▸'} 世界书条目</span>
            <button type="button" class="lmh-help-q" id="q-wb-me" aria-label="世界书条目说明">?</button>
            <span class="lmh-line1" style="font-size:10.5px;color:#8A96A6;">常用单条母本 · ${mEntries.length} 条</span>
          </div>
          <button type="button" class="lmh-mini-add" id="wbg-new-me">+ 新建条目</button>
        </div>
        ${state.wbGroupOpen.mentries?`
          <div class="lmh-subbox" style="margin-top:0;">
            ${mEntries.length?mEntries.map((e,i)=>{const checked=mEntriesSel.has(e.localEntryId);return`
                <div class="lmh-entry-row ${checked?'is-selected':''}">
                  <div class="lmh-row between" style="flex-wrap:nowrap;gap:6px;">
                    <label style="display:inline-flex;align-items:center;gap:6px;min-width:0;flex:1;cursor:pointer;">
                      <input type="checkbox" class="lmh-entry-chk" data-wbe-chk="mentries|${escHtml(e.localEntryId)}" ${checked?'checked':''}>
                      <span class="lmh-line1" style="font-size:12px;font-weight:800;color:#3E3431;">${i+1}. ${escHtml(e.name)}</span>
                    </label>
                    <span class="lmh-pill ice">${e.type===0?'常驻':'关键词'} · 深度${e.depth} · 顺序${e.priority}</span>
                  </div>
                  <div class="lmh-line1" style="font-size:10.5px;color:#766E6B;padding-left:20px;">${escHtml(e.content)}</div>
                  <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:2px;padding-left:20px;">
                    <button type="button" class="lmh-jump-link" data-me-ed="${escHtml(e.localEntryId)}">编辑</button>
                    <button type="button" class="lmh-jump-link secondary" data-me-ins="${escHtml(e.localEntryId)}">加入指定世界书</button>
                    <button type="button" class="lmh-jump-link secondary" data-me-dup="${escHtml(e.localEntryId)}">复制</button>
                    <button type="button" class="lmh-jump-link danger-soft" data-me-del="${escHtml(e.localEntryId)}" style="margin-left:auto;">删除</button>
                  </div>
                </div>
              `;}).join(''):'<div style="font-size:11px;color:#9C9694;text-align:center;padding:8px;">暂无常用母本条目，可点右上角「+ 新建条目」，或在任意世界书条目上点「存为母本条目」。</div>'}
          </div>
        `:''}
      </div>
    `);blocks.push(`
      <div class="lmh-mk-group-card">
        <div class="lmh-mk-group-head" data-wbg="books">
          <div style="display:inline-flex;align-items:center;gap:6px;min-width:0;">
            <span style="font-size:12.5px;font-weight:800;color:#3E3431;white-space:nowrap;">${state.wbGroupOpen.books?'▾':'▸'} 我的世界书</span>
            <button type="button" class="lmh-help-q" id="q-wb-my" aria-label="我的世界书说明">?</button>
            <span class="lmh-line1" style="font-size:10.5px;color:#8A96A6;">当前账号 · ${myBooks.length} 本</span>
          </div>
          <button type="button" class="lmh-mini-add" id="wbg-new-book">+ 新建</button>
        </div>
        ${state.wbGroupOpen.books?`
          <div class="lmh-subbox" style="margin-top:0;">
            ${myBooks.length?myBooks.map((w)=>{const wbNo=String(w.wbNo);const bKey=`book:${wbNo}`;const isBound=wbNo===state.wbCurrentStoryWbNo;const isOpen=state.wbActiveKey===bKey;const isLoading=state.wbLoadingNos.has(wbNo);const isDirty=state.wbDirtyNos.has(wbNo);const det=state.wbDetailCache.get(wbNo);return`
                <div class="lmh-card" style="${isBound?'border-color:#84A9D6;background:#F1F7FE;':(isOpen?'border-color:#84A9D6;':'')}">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;cursor:pointer;" data-wb-act="${escHtml(bKey)}">
                    <span class="lmh-line1" style="font-size:13px;font-weight:850;color:#3E3431;">${isOpen?'▾':'▸'} ${escHtml(det?det.name:w.name)}</span>
                    <span style="display:inline-flex;gap:4px;flex:0 0 auto;">
                      ${isDirty?'<span class="lmh-pill warn">未保存</span>':''}
                      ${isBound?'<span class="lmh-pill public">当前已绑</span>':''}
                      <span class="lmh-pill ice">${det?det.entries.length:(w.entryCount??0)} 条</span>
                    </span>
                  </div>
                  <div style="font-size:10px;color:#766E6B;">上限：Token ${det?det.tokenBudget:(w.tokenBudget??10000)} · 条目 ${det?det.activeEntries:(w.activeEntries??20)} · 扫描深度 ${det?det.scanDepth:(w.scanDepth??2)}</div>
                  <div class="lmh-card-footer">
                    <button type="button" class="lmh-jump-link ${isOpen?'is-solid':''}" data-wb-act="${escHtml(bKey)}">${isOpen?'收起条目':'展开条目'}</button>
                    ${ctx?`<button type="button" class="lmh-jump-link secondary" data-wb-bind="${escHtml(wbNo)}" data-wb-nm="${escHtml(w.name)}">${isBound?'取消绑定':'应用到当前对话'}</button>`:''}
                    <button type="button" class="lmh-jump-link secondary" data-wb-tomb="${escHtml(wbNo)}">存为母本</button>
                    <button type="button" class="lmh-jump-link danger-soft" data-wb-del="${escHtml(wbNo)}" data-wb-nm="${escHtml(det?det.name:w.name)}" style="margin-left:auto;">${ico('trash')}<span>删除</span></button>
                  </div>
                  ${isOpen?`<div class="lmh-subbox">${renderEditableBookInnerHtml({kind:'book',id:wbNo,key:bKey,book:det,loading:isLoading})}</div>`:''}
                </div>
              `;}).join(''):'<div style="font-size:11px;color:#9C9694;text-align:center;padding:10px;">暂无世界书，请点上方「刷新列表」或「+ 新建世界书」。</div>'}
          </div>
        `:''}
      </div>
    `);listEl.innerHTML=blocks.join('');listEl.querySelector('#q-wb-mb')?.addEventListener('click',(e)=>{e.stopPropagation();openHelpCardPopover({anchorEl:e.currentTarget,title:'世界书母本',body:'保存在本地且跨账号共享的整本世界书模板。点开可直接编辑修改名称、参数与内部条目，也能随时「以此新建世界书」到当前账号。'});});listEl.querySelector('#q-wb-me')?.addEventListener('click',(e)=>{e.stopPropagation();openHelpCardPopover({anchorEl:e.currentTarget,title:'世界书条目',body:'常用单条母本（如文风规则、禁词、防截断等），跨账号保留。支持随时编辑、勾选多条后批量加入任意世界书或打包成新母本。'});});listEl.querySelector('#q-wb-my')?.addEventListener('click',(e)=>{e.stopPropagation();openHelpCardPopover({anchorEl:e.currentTarget,title:'我的世界书',body:'当前登录账号在平台上的全部世界书。采用单本展开模式，展开后顶部固定操作栏始终对应当前正在编辑的这本世界书。'});});listEl.querySelectorAll('[data-wbg]').forEach((el)=>{el.onclick=(e)=>{if(e.target.closest('button'))return;const g=el.dataset.wbg;state.wbGroupOpen[g]=!state.wbGroupOpen[g];keepScrollRefresh(true);};});listEl.querySelector('#wbg-new-mb')?.addEventListener('click',async(e)=>{e.stopPropagation();const mb=normalizeWbBook({localId:makeUid('wbm'),wbNo:'',name:`新母本 ${state.wbMasterBooks.length+1}`,description:'自用整本母本',entries:[normalizeWbEntry({name:'初始条目',content:'在此填写母本规则内容。',type:0,position:2,depth:1,priority:30},0)],});state.wbMasterBooks.unshift(mb);state.wbGroupOpen.mbooks=true;state.wbActiveKey=`mbook:${mb.localId}`;await saveAllStateNow();showToast(`已新建世界书母本「${mb.name}」，可直接展开编辑`,'ok');renderWorldbookView();});listEl.querySelector('#wbg-new-me')?.addEventListener('click',(e)=>{e.stopPropagation();openWbEntryEditorModal({title:'新建世界书条目（常用母本）',onSave:async(entry)=>{state.wbMasterEntries.unshift(entry);state.wbGroupOpen.mentries=true;await saveAllStateNow();showToast('已保存到「世界书条目」','ok');renderWorldbookView();},});});listEl.querySelector('#wbg-new-book')?.addEventListener('click',(e)=>{e.stopPropagation();openCreateNewWorldbookModal(null);});listEl.querySelectorAll('[data-wb-act]').forEach((el)=>{el.onclick=(e)=>{if(e.target.closest('button')&&!el.matches('button'))return;e.stopPropagation();const key=el.dataset.wbAct;if(state.wbActiveKey===key){state.wbActiveKey='';keepScrollRefresh(true);}else{state.wbActiveKey=key;keepScrollRefresh(true);if(key.startsWith('book:')){const no=key.slice(5);if(!state.wbDetailCache.has(no))void ensureWorldbookDetailLoaded(no,false);}}};});listEl.querySelectorAll('[data-mb-new]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();const h=state.wbMasterBooks.find((x)=>x.localId===b.dataset.mbNew);if(h)openCreateNewWorldbookModal(h);};});listEl.querySelectorAll('[data-mb-del]').forEach((b)=>{b.onclick=async(e)=>{e.stopPropagation();const id=b.dataset.mbDel;const h=state.wbMasterBooks.find((x)=>x.localId===id);if(!h||!W.confirm(`确认删除本地母本世界书「${h.name}」吗？`))return;state.wbMasterBooks=state.wbMasterBooks.filter((x)=>x.localId!==id);if(state.wbMasterBooks.length===0)markUserExplicitEmptyKey(GLOBAL_KEYS.wbMasterBooks);if(state.wbActiveKey===`mbook:${id}`)state.wbActiveKey='';state.wbDirtyMasterIds.delete(id);state.wbSelectedByKey.delete(`mbook:${id}`);await saveAllStateNow();showToast(`已删除母本「${h.name}」`,'ok');keepScrollRefresh(true);};});listEl.querySelectorAll('[data-me-ed]').forEach((b)=>{b.onclick=()=>{const idx=state.wbMasterEntries.findIndex((x)=>x.localEntryId===b.dataset.meEd);if(idx<0)return;openWbEntryEditorModal({entry:state.wbMasterEntries[idx],title:'编辑世界书条目（母本）',onSave:async(next)=>{state.wbMasterEntries[idx]=next;await saveAllStateNow();showToast('已保存母本条目修改','ok');keepScrollRefresh(true);},});};});listEl.querySelectorAll('[data-me-ins]').forEach((b)=>{b.onclick=()=>{const h=state.wbMasterEntries.find((x)=>x.localEntryId===b.dataset.meIns);if(h)openInsertEntriesToWbModal([h],'');};});listEl.querySelectorAll('[data-me-dup]').forEach((b)=>{b.onclick=async()=>{const h=state.wbMasterEntries.find((x)=>x.localEntryId===b.dataset.meDup);if(!h)return;state.wbMasterEntries.unshift(normalizeWbEntry({...JSON.parse(JSON.stringify(h)),localEntryId:makeUid('wbe'),name:`${h.name}_副本`},0));await saveAllStateNow();showToast('已复制母本条目','ok');keepScrollRefresh(true);};});listEl.querySelectorAll('[data-me-del]').forEach((b)=>{b.onclick=async()=>{const id=b.dataset.meDel;const h=state.wbMasterEntries.find((x)=>x.localEntryId===id);if(!h||!W.confirm(`确认删除母本条目「${h.name}」吗？`))return;state.wbMasterEntries=state.wbMasterEntries.filter((x)=>x.localEntryId!==id);if(state.wbMasterEntries.length===0)markUserExplicitEmptyKey(GLOBAL_KEYS.wbMasterEntries);state.wbSelectedByKey.get('mentries')?.delete(id);await saveAllStateNow();keepScrollRefresh(true);};});listEl.querySelectorAll('[data-wb-bind]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();const no=b.dataset.wbBind;void bindWorldbookToCurrentStory(no===state.wbCurrentStoryWbNo?'':no,b.dataset.wbNm);};});listEl.querySelectorAll('[data-wb-tomb]').forEach((b)=>{b.onclick=async(e)=>{e.stopPropagation();const det=await ensureWorldbookDetailLoaded(b.dataset.wbTomb,false);if(!det)return;state.wbMasterBooks.unshift(normalizeWbBook({...JSON.parse(JSON.stringify(det)),wbNo:'',localId:makeUid('wbm')}));await saveAllStateNow();showToast(`已存为「世界书母本」：${det.name}`,'ok');keepScrollRefresh(true);};});listEl.querySelectorAll('[data-wb-del]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();void deleteWorldbookFromPlatform(b.dataset.wbDel,b.dataset.wbNm);};});const resolveBookByKey=(key)=>{if(key.startsWith('book:'))return{kind:'book',id:key.slice(5),book:state.wbDetailCache.get(key.slice(5))||null};if(key.startsWith('mbook:'))return{kind:'mbook',id:key.slice(6),book:state.wbMasterBooks.find((x)=>x.localId===key.slice(6))||null};return{kind:'',id:'',book:null};};const markKeyDirty=(key)=>{if(key.startsWith('book:'))state.wbDirtyNos.add(key.slice(5));else if(key.startsWith('mbook:'))state.wbDirtyMasterIds.add(key.slice(6));};listEl.querySelectorAll('[data-wbf-n]').forEach((i)=>{i.oninput=()=>{const r=resolveBookByKey(i.dataset.wbfN);if(r.book){r.book.name=i.value;markKeyDirty(i.dataset.wbfN);}};});listEl.querySelectorAll('[data-wbf-d]').forEach((i)=>{i.oninput=()=>{const r=resolveBookByKey(i.dataset.wbfD);if(r.book){r.book.description=i.value;markKeyDirty(i.dataset.wbfD);}};});listEl.querySelectorAll('[data-wbf-sd]').forEach((i)=>{i.onchange=()=>{const r=resolveBookByKey(i.dataset.wbfSd);if(r.book){r.book.scanDepth=Math.max(1,Math.min(10,Number(i.value)||2));markKeyDirty(i.dataset.wbfSd);keepScrollRefresh(true);}};});listEl.querySelectorAll('[data-wbf-tb]').forEach((i)=>{i.onchange=()=>{const r=resolveBookByKey(i.dataset.wbfTb);if(r.book){r.book.tokenBudget=Math.max(100,Number(i.value)||10000);markKeyDirty(i.dataset.wbfTb);keepScrollRefresh(true);}};});listEl.querySelectorAll('[data-wbf-ae]').forEach((i)=>{i.onchange=()=>{const r=resolveBookByKey(i.dataset.wbfAe);if(r.book){r.book.activeEntries=Math.max(1,Number(i.value)||20);markKeyDirty(i.dataset.wbfAe);keepScrollRefresh(true);}};});listEl.querySelectorAll('[data-wb-fix]').forEach((b)=>{b.onclick=()=>{const key=b.dataset.wbFix,r=resolveBookByKey(key);if(r.book){autoOptimizeWorldbook(r.book);markKeyDirty(key);showToast('已一键优化，请点顶部「保存」生效','ok');keepScrollRefresh(true);}};});listEl.querySelectorAll('[data-wbe-chk]').forEach((c)=>{c.onchange=()=>{const[key,eid]=String(c.dataset.wbeChk||'').split('|');if(!key||!eid)return;let s=state.wbSelectedByKey.get(key);if(!s){s=new Set();state.wbSelectedByKey.set(key,s);}
if(c.checked)s.add(eid);else s.delete(eid);keepScrollRefresh(true);};});const parsePair=(raw)=>{const idxBar=String(raw||'').lastIndexOf('|');const key=idxBar>=0?raw.slice(0,idxBar):'';const idx=idxBar>=0?Number(raw.slice(idxBar+1)):-1;return{key,idx,...resolveBookByKey(key)};};listEl.querySelectorAll('[data-wbe-en]').forEach((b)=>{b.onclick=()=>{const{key,idx,book}=parsePair(b.dataset.wbeEn);if(book?.entries[idx]){book.entries[idx].enabled=!book.entries[idx].enabled;markKeyDirty(key);keepScrollRefresh(true);}};});listEl.querySelectorAll('[data-wbe-ed]').forEach((b)=>{b.onclick=()=>{const{key,idx,book}=parsePair(b.dataset.wbeEd);if(!book?.entries[idx])return;openWbEntryEditorModal({entry:book.entries[idx],title:`编辑条目 · ${book.name}`,onSave:(next)=>{book.entries[idx]=next;markKeyDirty(key);keepScrollRefresh(true);},});};});listEl.querySelectorAll('[data-wbe-tome]').forEach((b)=>{b.onclick=async()=>{const{idx,book}=parsePair(b.dataset.wbeTome);if(!book?.entries[idx])return;state.wbMasterEntries.unshift(normalizeWbEntry({...JSON.parse(JSON.stringify(book.entries[idx])),localEntryId:makeUid('wbe')},0));await saveAllStateNow();showToast(`已存为「世界书条目」母本：${book.entries[idx].name}`,'ok');keepScrollRefresh(true);};});listEl.querySelectorAll('[data-wbe-up]').forEach((b)=>{b.onclick=()=>{const{key,idx,book}=parsePair(b.dataset.wbeUp);if(book&&idx>0){[book.entries[idx-1],book.entries[idx]]=[book.entries[idx],book.entries[idx-1]];markKeyDirty(key);keepScrollRefresh(true);}};});listEl.querySelectorAll('[data-wbe-dn]').forEach((b)=>{b.onclick=()=>{const{key,idx,book}=parsePair(b.dataset.wbeDn);if(book&&idx<book.entries.length-1){[book.entries[idx+1],book.entries[idx]]=[book.entries[idx],book.entries[idx+1]];markKeyDirty(key);keepScrollRefresh(true);}};});listEl.querySelectorAll('[data-wbe-dl]').forEach((b)=>{b.onclick=()=>{const{key,idx,book}=parsePair(b.dataset.wbeDl);if(book?.entries[idx]){const removedId=book.entries[idx].localEntryId;book.entries.splice(idx,1);state.wbSelectedByKey.get(key)?.delete(removedId);markKeyDirty(key);keepScrollRefresh(true);}};});}
function renderExtrasView(){listEl.classList.remove('is-home');const kind=state.extrasTab==='story'?'story':'cmd';const isStory=kind==='story';controlsEl.innerHTML=`
      <div class="lmh-ex-tabs">
        <button type="button" class="lmh-ex-tab ${!isStory?'is-active':''}" data-ex-tab="cmd">指令库 (${state.quickCmds.length})</button>
        <button type="button" class="lmh-ex-tab ${isStory?'is-active':''}" data-ex-tab="story">番外库 (${state.extraStories.length})</button>
      </div>
      <div class="lmh-ex-tipbar">
        ${isStory?'番外库跨账号共享：在聊天页小月亮快捷工具或此处点「一键填入」，自动复制并安全填入输入框（有草稿自动空一行追加）。':'指令库跨账号共享：在小月亮快捷工具勾选单次/长期会自动注入当前绑定世界书（单次发完自删 · 长期关即删），点「复制」= 复制并填入输入框。'}
      </div>
      <div class="lmh-btn-row">
        <button type="button" class="lmh-btn primary flex1" id="ex-add">${ico('plus')}<span>新增${isStory?'番外':'指令'}</span></button>
        <button type="button" class="lmh-btn" id="ex-mgr-grp">${ico('folder')}<span>管理分组</span></button>
        <button type="button" class="lmh-btn" id="ex-io">${ico('exportTray')}<span>导入/导出</span></button>
      </div>
      <input type="search" class="lmh-input" id="ex-q" placeholder="搜分组名、备注或正文关键词..." value="${escHtml(state.extrasSearch)}">
    `;controlsEl.querySelectorAll('[data-ex-tab]').forEach((b)=>{b.onclick=()=>{if(state.extrasTab===b.dataset.exTab)return;state.extrasTab=b.dataset.exTab;renderExtrasView();};});controlsEl.querySelector('#ex-add').onclick=()=>openExtrasItemEditorModal(kind,null,'');controlsEl.querySelector('#ex-mgr-grp').onclick=()=>openExtrasGroupManagerModal(kind);controlsEl.querySelector('#ex-io').onclick=()=>openExtrasIoModal();bindSearchInputWithIme(controlsEl.querySelector('#ex-q'),(val)=>{state.extrasSearch=val;renderExtrasListOnly();});renderExtrasListOnly();}
function renderExtrasListOnly(){const kind=state.extrasTab==='story'?'story':'cmd';const isStory=kind==='story';const allItems=getExtrasListByKind(kind);const qRaw=String(state.extrasSearch||'').trim().toLowerCase();const qTerms=qRaw?qRaw.split(/[\s,，]+/).filter(Boolean):[];const filtered=qTerms.length?allItems.filter((it)=>{const hay=`${it.group||EXTRAS_DEFAULT_GROUP} ${it.remark||''} ${it.content||''}`.toLowerCase();return qTerms.every((t)=>hay.includes(t));}):allItems;const groups=groupExtrasItems(filtered,kind,!qTerms.length);if(!groups.length){listEl.innerHTML=`<div class="lmh-empty">${qTerms.length?'未搜索到匹配条目':`暂无${isStory?'番外':'指令'}分组，点上方「+ 新增」或「管理分组」开始创建。`}</div>`;return;}
const expSet=state.extrasExpandedGroups[kind];listEl.innerHTML=groups.map((grp)=>{const isOpen=Boolean(qTerms.length||groups.length===1||expSet.has(grp.group));return`
        <div class="lmh-ex-group">
          <div class="lmh-ex-group-head" data-ex-g="${escHtml(grp.group)}">
            <span style="display:inline-flex;align-items:center;gap:6px;min-width:0;flex:1;">
              <span class="lmh-line1">${isOpen?'▾':'▸'} ${escHtml(grp.group)}</span>
              ${grp.isDefault?'<span class="lmh-pill ice">预设·未分类</span>':''}
            </span>
            <span style="display:inline-flex;align-items:center;gap:6px;flex:0 0 auto;">
              <span class="lmh-menu-badge">${grp.items.length} 条</span>
              <button type="button" class="lmh-mini-add" data-ex-gadd="${escHtml(grp.group)}">+ 新建</button>
            </span>
          </div>
          ${isOpen?(grp.items.length?grp.items.map((it)=>{const remark=String(it.remark||'').trim();const rawPreview=String(it.content||'').replace(/\s+/g,' ').trim();const previewShort=`${rawPreview.slice(0,110)}${rawPreview.length>110?'…':''}`;const isLong=!isStory&&extrasRuntime.longIds.has(it.id);const isOnce=!isStory&&extrasRuntime.onceIds.has(it.id);const stPill=isLong?'<span class="lmh-pill ice">长期生效</span>':(isOnce?'<span class="lmh-pill ice">单次生效</span>':'');const copyBtnHtml=`<button type="button" class="lmh-jump-link secondary" data-ex-cp="${escHtml(it.id)}" title="${isStory?'复制正文':'复制正文'}">复制</button>`;return`
              <div class="lmh-ex-item">
                ${remark?`
                  <div class="lmh-row between" style="flex-wrap:nowrap;gap:6px;align-items:center;">
                    <span style="display:inline-flex;align-items:center;gap:5px;min-width:0;flex:1;">
                      <span class="lmh-line1" style="font-size:12px;font-weight:800;color:#3E3431;" title="${escHtml(remark)}">${escHtml(remark)}</span>
                      ${stPill}
                    </span>
                    ${copyBtnHtml}
                  </div>
                  <div class="lmh-ex-preview">${escHtml(previewShort)}</div>
                `:`
                  <div class="lmh-row between" style="flex-wrap:nowrap;gap:8px;align-items:flex-start;">
                    <div style="display:flex;flex-direction:column;gap:3px;min-width:0;flex:1;">
                      ${stPill?`<div>${stPill}</div>`:''}
                      <div class="lmh-ex-preview">${escHtml(previewShort)}</div>
                    </div>
                    ${copyBtnHtml}
                  </div>
                `}
                <div class="lmh-row" style="gap:5px;">
                  <button type="button" class="lmh-jump-link is-solid" data-ex-fill="${escHtml(it.id)}">一键填入</button>
                  <button type="button" class="lmh-jump-link secondary" data-ex-ed="${escHtml(it.id)}">${ico('edit')}<span>编辑</span></button>
                  <button type="button" class="lmh-jump-link danger-soft" data-ex-del="${escHtml(it.id)}" style="margin-left:auto;" title="删除">${ico('trash')}</button>
                </div>
              </div>
            `;}).join(''):`<div style="padding:12px;text-align:center;font-size:11px;color:#9C9694;border-top:1px dashed rgba(186,208,234,0.78);">该分组暂无内容，点右上角「+ 新建」添加</div>`):''}
        </div>
      `;}).join('');listEl.querySelectorAll('[data-ex-g]').forEach((b)=>{b.onclick=(e)=>{if(e.target.closest('[data-ex-gadd]'))return;const g=b.dataset.exG;if(expSet.has(g))expSet.delete(g);else expSet.add(g);renderExtrasListOnly();};});listEl.querySelectorAll('[data-ex-gadd]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();openExtrasItemEditorModal(kind,null,b.dataset.exGadd);};});listEl.querySelectorAll('[data-ex-cp]').forEach((b)=>{b.onclick=async()=>{const it=allItems.find((x)=>x.id===b.dataset.exCp);if(!it)return;showToast(await copyToClipboard(it.content)?`已复制${isStory?'番外':'指令'}`:'复制失败','ok');};});listEl.querySelectorAll('[data-ex-fill]').forEach((b)=>{b.onclick=()=>{const it=allItems.find((x)=>x.id===b.dataset.exFill);if(it)void fillExtrasItemIntoChatInput(it,{closeMemPanel:true,closeMainPanel:true});};});listEl.querySelectorAll('[data-ex-ed]').forEach((b)=>{b.onclick=()=>{const it=allItems.find((x)=>x.id===b.dataset.exEd);if(it)openExtrasItemEditorModal(kind,it);};});listEl.querySelectorAll('[data-ex-del]').forEach((b)=>{b.onclick=async()=>{const it=allItems.find((x)=>x.id===b.dataset.exDel);if(!it)return;const tObj=getExtrasItemDisplayTitle(it,18);if(!W.confirm(`确认删除${isStory?'番外':'指令'}「${tObj.text}」吗？`))return;const wasActive=!isStory&&(extrasRuntime.onceIds.has(it.id)||extrasRuntime.longIds.has(it.id));if(isStory){state.extraStories=state.extraStories.filter((x)=>x.id!==it.id);if(state.extraStories.length===0)markUserExplicitEmptyKey(GLOBAL_KEYS.extraStories);}else{state.quickCmds=state.quickCmds.filter((x)=>x.id!==it.id);if(state.quickCmds.length===0)markUserExplicitEmptyKey(GLOBAL_KEYS.quickCmds);extrasRuntime.onceIds.delete(it.id);extrasRuntime.longIds.delete(it.id);}
await saveExtrasHubDataNow();refreshExtrasAcrossAllViews();if(wasActive)void syncQuickCmdEntryToBoundWb('',{silent:false,reason:'删除生效中的快捷指令'});showToast(`已删除「${tObj.text}」`,'ok');};});}
function renderControls(){if(!uiReady)return;if(state.view==='roles')renderRolesView();else if(state.view==='masks')renderMasksView();else if(state.view==='worldbook')renderWorldbookView();else if(state.view==='extras')renderExtrasView();else if(state.view==='plaza')renderPlazaView();}
function renderMainList(){if(!uiReady)return;if(state.view==='home')renderHomeView();else if(state.view==='accounts')renderAccountsView();else if(state.view==='roles')renderRolesListOnly();else if(state.view==='masks')renderMasksListOnly();else if(state.view==='worldbook')renderWorldbookListOnly();else if(state.view==='extras')renderExtrasListOnly();else if(state.view==='plaza')renderPlazaListOrSubpage();else if(state.view==='memory')renderMemorySettingsView();}
function renderAll(){if(!uiReady)return;renderHeader();renderUpdateBanner();if(state.view==='home')renderHomeView();else if(state.view==='accounts')renderAccountsView();else if(state.view==='roles')renderRolesView();else if(state.view==='masks')renderMasksView();else if(state.view==='worldbook')renderWorldbookView();else if(state.view==='extras')renderExtrasView();else if(state.view==='plaza')renderPlazaView();else if(state.view==='memory')renderMemorySettingsView();}
function openPanelAnimated(){if(!panel)return;panel.hidden=false;panel.classList.add('is-closing');void panel.offsetWidth;panel.classList.remove('is-closing');void checkPlazaMetaLazy(false);}
function closePanelAnimated(){closeHelpCardPopover();closeFloatingComboMenu(true);if(!panel||panel.hidden)return;panel.classList.add('is-closing');setTimeout(()=>{if(panel&&panel.classList.contains('is-closing')){panel.hidden=true;panel.classList.remove('is-closing');}},310);}
function mountUI(){if(document.getElementById('lmh-host'))return;host=document.createElement('div');host.id='lmh-host';host.style.cssText='all:initial !important;position:fixed !important;inset:0 !important;width:0 !important;height:0 !important;pointer-events:none !important;z-index:2147483640 !important;color-scheme:light !important;scrollbar-color:auto !important;scrollbar-width:auto !important;';(document.documentElement||document.body).appendChild(host);shadow=host.attachShadow({mode:'open'});const st=document.createElement('style');st.textContent=STYLE_CSS;shadow.appendChild(st);fab=document.createElement('div');fab.id='lmh-fab';fab.title=`${SCRIPT_NAME}（可拖动，靠边自动吸附）`;shadow.appendChild(fab);panel=document.createElement('div');panel.id='lmh-panel';panel.hidden=true;panel.innerHTML=`
      <div class="lmh-header" id="lmh-drag-bar">
        <div class="lmh-title-box" id="lmh-header-title"></div>
        <div class="lmh-head-actions">
          <button type="button" class="lmh-icon-btn" id="lmh-btn-plaza-auth" hidden></button>
          <button type="button" class="lmh-icon-btn" id="lmh-btn-io" hidden>${ico('exportTray')}<span>导入/导出</span></button>
          <button type="button" class="lmh-icon-btn" id="lmh-btn-guide">${ico('book')}<span>说明</span><span class="lmh-guide-dot" id="lmh-guide-dot" hidden></span></button>
          <button type="button" class="lmh-icon-btn" id="lmh-btn-export">${ico('exportTray')}<span>导出角色</span></button>
          <button type="button" class="lmh-icon-btn sq" id="lmh-btn-size" title="循环切换窗口大小">${ico('resize')}</button>
          <button type="button" class="lmh-close" id="lmh-btn-close" title="收起面板">${ico('close')}</button>
        </div>
      </div>
      <div class="lmh-update-banner" id="lmh-update-banner" hidden></div>
      <div class="lmh-status-wrap is-hidden" id="lmh-status-wrap">
        <div class="lmh-status-line" id="lmh-status-line">
          <span class="lmh-status-text" id="lmh-status-text">准备就绪</span>
          <button type="button" class="lmh-bg-stop-btn" id="lmh-bg-stop" hidden title="安全中止当前批量任务（保留已扫数据）">停止</button>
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
    `;shadow.appendChild(panel);headerTitleEl=panel.querySelector('#lmh-header-title');controlsEl=panel.querySelector('#lmh-controls');listEl=panel.querySelector('#lmh-list');statusWrapEl=panel.querySelector('#lmh-status-wrap');statusEl=panel.querySelector('#lmh-status-line');statusTextEl=panel.querySelector('#lmh-status-text');bgStopBtnEl=panel.querySelector('#lmh-bg-stop');bgStopBtnEl.onclick=()=>requestStopBackgroundTasks();statusAstroEl=panel.querySelector('#lmh-status-astro');statusAstroRingEl=panel.querySelector('#lmh-status-ring');statusAstroNumEl=panel.querySelector('#lmh-status-num');progressTrackEl=panel.querySelector('#lmh-prog-track');progressFillEl=panel.querySelector('#lmh-prog-fill');bgHintEl=panel.querySelector('#lmh-bg-hint');statusWrapEl.addEventListener('pointerenter',(e)=>{if(e.pointerType==='mouse'&&statusAstroRaf){statusAstroPaused=true;statusWrapEl.classList.add('is-paused');}});statusWrapEl.addEventListener('pointerleave',(e)=>{if(e.pointerType==='mouse'){statusAstroPaused=false;statusWrapEl.classList.remove('is-paused');statusAstroLastTick=Date.now();}});['keydown','keyup','keypress'].forEach((ev)=>panel.addEventListener(ev,(e)=>e.stopPropagation(),false));panel.querySelector('#lmh-btn-guide').onclick=()=>openGuideModal();panel.querySelector('#lmh-btn-export').onclick=()=>openRoleExportModal();panel.querySelector('#lmh-btn-plaza-auth').onclick=()=>{plazaRuntime.subPage='auth';renderAll();};panel.querySelector('#lmh-btn-io').onclick=()=>{if(state.view==='extras')openExtrasIoModal();else openMaskIoModal();};panel.querySelector('#lmh-btn-close').onclick=()=>closePanelAnimated();const PANEL_RECT_KEY='lmh_panel_rect_v3';let sizeIdx=0;const saveRect=()=>{try{const r=panel.getBoundingClientRect();if(r.width>120&&r.height>120)W.localStorage.setItem(PANEL_RECT_KEY,JSON.stringify({p:sizeIdx,w:Math.round(r.width),h:Math.round(r.height),l:Math.round(r.left),t:Math.round(r.top)}));}catch(_){}};try{const sv=JSON.parse(W.localStorage.getItem(PANEL_RECT_KEY)||'null');if(sv){sizeIdx=Number(sv.p||0)%3;if(sv.w>=280)panel.style.width=`${Math.min(W.innerWidth-12,sv.w)}px`;if(sv.h>=280)panel.style.height=`${Math.min(W.innerHeight-16,sv.h)}px`;if(Number.isFinite(sv.l)){panel.style.left=`${Math.max(4,Math.min(W.innerWidth-280,sv.l))}px`;panel.style.right='auto';}
if(Number.isFinite(sv.t)){panel.style.top=`${Math.max(8,Math.min(W.innerHeight-120,sv.t))}px`;panel.style.bottom='auto';}}}catch(_){}
panel.querySelector('#lmh-btn-size').onclick=()=>{sizeIdx=(sizeIdx+1)%3;const vw=W.innerWidth,vh=W.innerHeight,mob=vw<=640;let w,h,l,t,lbl;if(sizeIdx===1){w=mob?Math.max(290,vw-24):376;h=Math.min(Math.max(580,Math.round(vh*0.65)),vh-24);l=Math.round((vw-w)/2);t=Math.max(12,Math.round(vh-h-16));lbl='已切换为紧凑小窗';}
else if(sizeIdx===2){w=mob?vw-12:Math.min(620,vw-28);h=Math.round(vh*0.88);l=Math.round((vw-w)/2);t=Math.max(8,Math.round(vh*0.05));lbl='已切换为展开视图';}
else{w=mob?vw-20:Math.min(460,vw-24);h=Math.min(720,Math.round(vh*0.78));l=mob?10:Math.max(16,vw-w-24);t=Math.max(12,Math.round(vh*0.08));lbl='已恢复标准尺寸';}
panel.style.width=`${w}px`;panel.style.height=`${h}px`;panel.style.left=`${l}px`;panel.style.top=`${t}px`;panel.style.right='auto';panel.style.bottom='auto';saveRect();showToast(lbl,'ok');};const FAB_POS_KEY='lmh_fab_dock_pos_v3';const getBallSz=()=>(W.innerWidth<=640?36:38);const setFabVisual=(mode,side)=>{fab.classList.remove('is-ball','is-bar','is-left-bar','is-right-bar');if(mode==='bar'){fab.classList.add('is-bar',side==='left'?'is-left-bar':'is-right-bar');fab.style.borderRadius=side==='left'?'0 14px 14px 0':'14px 0 0 14px';fab.innerHTML='<span class="lmh-fab-icon"><span class="lmh-fab-thread"><span class="lmh-fab-diamond is-top"></span><span class="lmh-fab-diamond is-mid"></span><span class="lmh-fab-diamond is-bot"></span></span></span><span class="lmh-fab-run-dot" aria-hidden="true"></span>';}else{fab.classList.add('is-ball');fab.style.borderRadius='50%';fab.innerHTML=`<span class="lmh-fab-icon">${ico('starBadge')}</span><span class="lmh-fab-run-dot" aria-hidden="true"></span>`;}};const saveFabPos=()=>{try{const r=fab.getBoundingClientRect();W.localStorage.setItem(FAB_POS_KEY,JSON.stringify({mode:fab.classList.contains('is-bar')?'bar':'ball',side:r.left+r.width/2<W.innerWidth/2?'left':'right',top:Math.round(r.top),left:Math.round(r.left)}));}catch(_){}};const snapFab=(side,topPx,persist=true)=>{setFabVisual('bar',side);fab.style.top=`${Math.max(12,Math.min(W.innerHeight-88,Number(topPx)||Math.round(W.innerHeight*0.42)))}px`;fab.style.bottom='auto';if(side==='left'){fab.style.left='-12px';fab.style.right='auto';}
else{fab.style.left='auto';fab.style.right='-12px';}
if(persist)saveFabPos();};(()=>{let sv=null;try{sv=JSON.parse(W.localStorage.getItem(FAB_POS_KEY)||'null');}catch(_){}
if(!sv||sv.mode!=='ball')snapFab(sv?.side==='left'?'left':'right',sv?sv.top:Math.round(W.innerHeight*0.42),false);else{setFabVisual('ball','right');fab.style.left=`${Math.max(6,Math.min(W.innerWidth-44,Number(sv.left)||W.innerWidth-52))}px`;fab.style.top=`${Math.max(12,Math.min(W.innerHeight-52,Number(sv.top)||Math.round(W.innerHeight*0.42)))}px`;}
let drag=false,moved=false,sx=0,sy=0,il=0,it=0;fab.addEventListener('touchmove',(e)=>{if(drag&&e.cancelable)e.preventDefault();},{passive:false});fab.addEventListener('pointerdown',(e)=>{e.preventDefault();drag=true;moved=false;sx=e.clientX;sy=e.clientY;const r=fab.getBoundingClientRect();il=r.left;it=r.top;try{fab.setPointerCapture(e.pointerId);}catch(_){}});fab.addEventListener('pointermove',(e)=>{if(!drag)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(!moved&&Math.abs(dx)<8&&Math.abs(dy)<8)return;if(!moved)setFabVisual('ball','right');moved=true;const sz=getBallSz();fab.style.left=`${Math.max(0,Math.min(W.innerWidth-sz,il+dx))}px`;fab.style.top=`${Math.max(8,Math.min(W.innerHeight-sz-8,it+dy))}px`;fab.style.right='auto';fab.style.bottom='auto';});const fin=(e)=>{if(!drag)return;drag=false;try{fab.releasePointerCapture(e.pointerId);}catch(_){}
if(!moved){if(panel.hidden){scanStoredAuth();renderAll();openPanelAnimated();void syncCurrentUserSnapshot(true);}
else closePanelAnimated();return;}
const r=fab.getBoundingClientRect();if(r.left<46)snapFab('left',r.top,true);else if(W.innerWidth-r.right<46)snapFab('right',r.top,true);else{setFabVisual('ball','right');saveFabPos();}};fab.addEventListener('pointerup',fin);fab.addEventListener('pointercancel',fin);W.addEventListener('resize',()=>{const r=fab.getBoundingClientRect();if(fab.classList.contains('is-bar'))snapFab(r.left+r.width/2<W.innerWidth/2?'left':'right',r.top,false);});})();(()=>{const bar=panel.querySelector('#lmh-drag-bar');let d=false,m=false,sx=0,sy=0,il=0,it=0;bar.addEventListener('touchmove',(e)=>{if(d&&e.cancelable)e.preventDefault();},{passive:false});bar.addEventListener('pointerdown',(e)=>{if(e.target.closest('button'))return;e.preventDefault();d=true;m=false;sx=e.clientX;sy=e.clientY;const r=panel.getBoundingClientRect();il=r.left;it=r.top;try{bar.setPointerCapture(e.pointerId);}catch(_){}});bar.addEventListener('pointermove',(e)=>{if(!d)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(!m&&Math.abs(dx)<8&&Math.abs(dy)<8)return;m=true;panel.style.left=`${Math.max(4,Math.min(W.innerWidth-panel.offsetWidth-4,il+dx))}px`;panel.style.top=`${Math.max(4,Math.min(W.innerHeight-60,it+dy))}px`;panel.style.right='auto';panel.style.bottom='auto';});const stopD=()=>{if(d){d=false;if(m)saveRect();m=false;}};bar.addEventListener('pointerup',stopD);bar.addEventListener('pointercancel',stopD);const res=panel.querySelector('#lmh-resize');let rz=false,rsx=0,rsy=0,iw=0,ih=0;res.addEventListener('touchmove',(e)=>{if(rz&&e.cancelable)e.preventDefault();},{passive:false});res.addEventListener('pointerdown',(e)=>{e.preventDefault();rz=true;rsx=e.clientX;rsy=e.clientY;const r=panel.getBoundingClientRect();iw=r.width;ih=r.height;try{res.setPointerCapture(e.pointerId);}catch(_){}});res.addEventListener('pointermove',(e)=>{if(!rz)return;panel.style.width=`${Math.max(280,Math.min(W.innerWidth-8,iw+e.clientX-rsx))}px`;panel.style.height=`${Math.max(280,Math.min(W.innerHeight-12,ih+e.clientY-rsy))}px`;});const stopR=()=>{if(rz){rz=false;saveRect();}};res.addEventListener('pointerup',stopR);res.addEventListener('pointercancel',stopR);})();uiReady=true;}
const parseJ=(v,fb)=>{if(typeof v==='string'){try{return JSON.parse(v);}catch(_){return fb;}}return v??fb;};async function loadAccountScopedCache(){const uidAtStart=String(currentAccountUid||'').trim();if(!uidAtStart)return;clearTimeout(saveTimer);saveTimer=0;cacheLoadingCount++;try{const kRoles=`lmh_u_${uidAtStart}_roles_v3`;const kFollows=`lmh_u_${uidAtStart}_follows_v3`;const kMasks=`lmh_u_${uidAtStart}_masks_v3`;const kMaskRoles=`lmh_u_${uidAtStart}_mask_roles_v3`;const kMaskScs=`lmh_u_${uidAtStart}_mask_scenarios_v3`;const kMaskCfg=`lmh_u_${uidAtStart}_mask_cfg_v3`;const kLastSid=`lmh_u_${uidAtStart}_last_sid_v3`;const kMemCfg=`lmh_u_${uidAtStart}_mem_zone_v3`;const kWbList=`lmh_u_${uidAtStart}_wb_list_v3`;const kAw=`lmh_u_${uidAtStart}_author_works_v3`;const kAp=`lmh_u_${uidAtStart}_author_profiles_v3`;const kRecent=`lmh_u_${uidAtStart}_recent_uncol_v1`;const[roles,follows,masks,maskRoles,maskScs,maskCfg,lastSid,mCfg,wbListRaw,awRaw,apRaw,recentRaw]=await Promise.all([storeGet(kRoles,[]),storeGet(kFollows,{total:0,list:[]}),storeGet(kMasks,[]),storeGet(kMaskRoles,[]),storeGet(kMaskScs,{}),storeGet(kMaskCfg,{}),storeGet(kLastSid,''),storeGet(kMemCfg,null),storeGet(kWbList,[]),storeGet(kAw,{}),storeGet(kAp,{}),storeGet(kRecent,[]),]);const rawRoles=Array.isArray(parseJ(roles,[]))?parseJ(roles,[]):[];state.roles=rawRoles.filter((r)=>r&&r.collected!==false);const colCidSet=new Set(state.roles.map((r)=>String(r.characterId)));const rawRecent=Array.isArray(parseJ(recentRaw,[]))?parseJ(recentRaw,[]):[];state.recentUncollected=rawRecent.filter((r)=>r&&r.characterId&&!colCidSet.has(String(r.characterId)));state.recentLoadedOnce=false;state.recentSelectedIds.clear();const fl=parseJ(follows,{total:0,list:[],pinned:[],customUids:[]});state.followAuthors=Array.isArray(fl?.list)?fl.list:[];state.followTotal=Number(fl?.total||state.followAuthors.length||0);state.authorPinnedUids=Array.isArray(fl?.pinned)?fl.pinned.map(String):[];state.authorCustomUids=Array.isArray(fl?.customUids)?fl.customUids.map(String):[];const parsedAw=parseJ(awRaw,{});state.authorWorksCache.clear();if(parsedAw&&typeof parsedAw==='object'&&!Array.isArray(parsedAw)){for(const[k,v]of Object.entries(parsedAw)){if(k&&Array.isArray(v))state.authorWorksCache.set(String(k),v);}}
const parsedAp=parseJ(apRaw,{});state.authorProfileCache.clear();if(parsedAp&&typeof parsedAp==='object'&&!Array.isArray(parsedAp)){for(const[k,v]of Object.entries(parsedAp)){if(k&&v&&typeof v==='object')state.authorProfileCache.set(String(k),v);}}
for(const a of state.followAuthors){if(a?.uid&&!state.authorProfileCache.has(String(a.uid)))state.authorProfileCache.set(String(a.uid),a);}
state.maskLibrary=(Array.isArray(parseJ(masks,[]))?parseJ(masks,[]):[]).map(normalizeMaskRecord);state.maskRoleCatalog=Array.isArray(parseJ(maskRoles,[]))?parseJ(maskRoles,[]):[];const parsedScs=parseJ(maskScs,{});state.maskScenarioCache=(parsedScs&&typeof parsedScs==='object'&&!Array.isArray(parsedScs))?parsedScs:{};const mc=parseJ(maskCfg,{});state.maskRoleBindings=(mc?.bindings&&typeof mc.bindings==='object')?mc.bindings:{};state.maskScenarioBindings=(mc?.scenarioBindings&&typeof mc.scenarioBindings==='object')?mc.scenarioBindings:{};state.maskStoryWbMap=(mc?.storyWbMap&&typeof mc.storyWbMap==='object')?mc.storyWbMap:{};state.maskStoryCurrentMaskMap=(mc?.storyMaskMap&&typeof mc.storyMaskMap==='object')?mc.storyMaskMap:{};state.maskAutoRefreshAfterSwitch=Boolean(mc?.autoRefresh);state.maskAutoSwitchBound=Boolean(mc?.autoSwitch);const parsedWbList=parseJ(wbListRaw,[]);state.wbList=Array.isArray(parsedWbList)?parsedWbList:[];backfillMaskWorldbookNames();state.lastStoryId=String(lastSid||'').replace(/^"|"$/g,'');const parsedMem=parseJ(mCfg,null);memZoneCfg=parsedMem&&typeof parsedMem==='object'?{...createDefaultMemZoneCfg(),...parsedMem,ancientTimeEnabled:parsedMem.ancientTimeEnabled!==false}:createDefaultMemZoneCfg();recordCacheKnownCount(kRoles,state.roles.length);recordCacheKnownCount(kMasks,state.maskLibrary.length);loadedAccountUid=uidAtStart;accountCacheLoaded=true;}finally{cacheLoadingCount=Math.max(0,cacheLoadingCount-1);}}
let lastActiveStoryCtx=null;function resetMemRuntimeSessionState(reasonMsg=''){while(memRuntime.settleTimers.length)clearTimeout(memRuntime.settleTimers.pop());clearTimeout(memRuntime.streamSafetyTimer);clearTimeout(memRuntime.panelAutoWriteTimer);clearTimeout(memRuntime.domDetectTimer);memRuntime.isStreaming=false;memRuntime.settleInFlight=false;memRuntime.writePromise=null;memRuntime.streamEpoch++;memRuntime.writtenRecordMap.clear();memRuntime.freshUnwrittenMap.clear();memRuntime.preTurnLastAiId='';memRuntime.preTurnLastAiBlockNorm='';memRuntime.lastShownPopSig='';memRuntime.lastDomSeenMemSig='';memRuntime.lastWrittenBlockBody='';memRuntime.dirtyDraft=false;memRuntime.clearedMaskKey='';memRuntime.wbCacheTs=0;memRuntime.autoArchiveOn=false;memRuntime.currentState={hasMemory:false,cm:'',stm:[],ltm:[],pm:[],latestRecord:null,needsWriteBack:false,signature:'empty',recordCount:0};memRuntime.draft={cm:'',stm:[],ltm:[],pm:[]};memRuntime.statusText=reasonMsg||'等待 AI 输出【记忆区】。';hideMemCountdownBubble();restorePurifiedChatBubbles();updateMemPendingIndicators();if(memRuntime.panelOpen)renderMemPortalFabAndPanel();}
async function memZoneOnStoryReset(meta={}){const isRestart=/restart/i.test(String(meta?.action||''));const label=isRestart?'检测到对话重启':'检测到存档并开启新对话';resetMemRuntimeSessionState(`${label}：已重置记忆区，等待新对话数据...`);for(let i=0;i<8;i++){await sleep(220);const cur=getActiveStoryContext();if(cur&&(!meta?.storyId||cur.storyId!==String(meta.storyId))){await onRouteChanged(label);return;}}
const fallbackCtx=getActiveStoryContext();if(fallbackCtx&&memZoneCfg.enabled){await hydrateCurrentChatMemoryState(fallbackCtx,{forceResetDirty:true});if(getEffectiveMemMode(fallbackCtx.storyId)==='memory'&&memRuntime.boundWbNo){await setDynamicArchiveEntryInBoundWb(fallbackCtx.storyId,false,'');}}}
async function onRouteChanged(resetReason=''){const prevCtx=lastActiveStoryCtx;const ctx=getActiveStoryContext();const storyChanged=Boolean(prevCtx?.storyId&&ctx?.storyId&&prevCtx.storyId!==ctx.storyId);const sameCharNewStory=Boolean(storyChanged&&prevCtx.characterId===ctx.characterId);lastActiveStoryCtx=ctx?{...ctx}:null;if(ctx?.storyId){state.lastStoryId=ctx.storyId;if(accountCacheLoaded&&currentAccountUid&&loadedAccountUid===currentAccountUid){void storeSet(acctKey('last_sid_v3'),String(state.lastStoryId));}}
if(!storyChanged){memRuntime.panelOpen=false;memRuntime.panelManualPos=null;}
if(sameCharNewStory&&prevCtx?.storyId&&ctx?.storyId){let cfgChanged=false;if(memZoneCfg.storyModes?.[prevCtx.storyId]&&!memZoneCfg.storyModes[ctx.storyId]){memZoneCfg.storyModes[ctx.storyId]=memZoneCfg.storyModes[prevCtx.storyId];cfgChanged=true;}
if(memZoneCfg.banOriginalByStory?.[prevCtx.storyId]&&!memZoneCfg.banOriginalByStory[ctx.storyId]){memZoneCfg.banOriginalByStory[ctx.storyId]={...memZoneCfg.banOriginalByStory[prevCtx.storyId]};cfgChanged=true;}
if(cfgChanged)void saveMemZoneCfgNow();}
if(prevCtx?.storyId&&prevCtx.storyId!==ctx?.storyId){if(extrasRuntime.onceIds.size>0||extrasRuntime.longIds.size>0||extrasRuntime.injectedWbNo){void clearAllActiveQuickCmds({silent:true,storyId:prevCtx.storyId,reason:'切换角色自动清空临时指令'});}}
const reasonText=resetReason||(sameCharNewStory?'检测到新对话/重启':'');resetMemRuntimeSessionState(reasonText?`${reasonText}：已刷新记忆区`:'等待 AI 输出【记忆区】。');updateMemPortalVisibility();if(typeof syncAncientTimeRuntime==='function')syncAncientTimeRuntime();if(ctx){void maybeAutoSwitchBoundMaskOnChatEnter(ctx);if(memZoneCfg.enabled){await hydrateCurrentChatMemoryState(ctx,{forceResetDirty:true});if(getEffectiveMemMode(ctx.storyId)==='memory'){if(memZoneCfg.autoTakeoverOfficial)void applyOfficialMemoryOffAnd3Rounds(ctx.storyId,true);if(memRuntime.boundWbNo){void syncMemOutputEntryToBoundWb(ctx.storyId,true,true);if(sameCharNewStory)void setDynamicArchiveEntryInBoundWb(ctx.storyId,false,'');}}}}
if(panel&&!panel.hidden)renderAll();}
async function hydrateAndBoot(){mountUI();let lastUid='';cacheLoadingCount++;try{const[vault,shMasks,wbME,wbMB,wbSnaps,wbG,costA,savedUid,qCmdsRaw,eStoriesRaw,eGroupsRaw]=await Promise.all([storeGet(GLOBAL_KEYS.accountsVault,[]),storeGet(GLOBAL_KEYS.sharedMasks,[]),storeGet(GLOBAL_KEYS.wbMasterEntries,[]),storeGet(GLOBAL_KEYS.wbMasterBooks,[]),storeGet(GLOBAL_KEYS.wbSnapshots,[]),storeGet(GLOBAL_KEYS.wbGuard,'1'),storeGet(GLOBAL_KEYS.costAlert,'1'),storeGet(GLOBAL_KEYS.lastActiveUid,''),storeGet(GLOBAL_KEYS.quickCmds,[]),storeGet(GLOBAL_KEYS.extraStories,[]),storeGet(GLOBAL_KEYS.extrasGroups,null),]);state.accountsVault=Array.isArray(parseJ(vault,[]))?parseJ(vault,[]):[];state.maskSharedLibrary=(Array.isArray(parseJ(shMasks,[]))?parseJ(shMasks,[]):[]).map(normalizeMaskRecord);state.wbMasterEntries=(Array.isArray(parseJ(wbME,[]))?parseJ(wbME,[]):[]).map((e,i)=>normalizeWbEntry(e,i));state.wbMasterBooks=(Array.isArray(parseJ(wbMB,[]))?parseJ(wbMB,[]):[]).map(normalizeWbBook);state.wbSnapshots=Array.isArray(parseJ(wbSnaps,[]))?parseJ(wbSnaps,[]):[];state.wbAutoGuard=String(wbG)!=='0';state.costAlertEnabled=String(costA)!=='0';state.quickCmds=(Array.isArray(parseJ(qCmdsRaw,[]))?parseJ(qCmdsRaw,[]):[]).map((x)=>normalizeExtrasItem(x,'cmd'));state.extraStories=(Array.isArray(parseJ(eStoriesRaw,[]))?parseJ(eStoriesRaw,[]):[]).map((x)=>normalizeExtrasItem(x,'story'));state.extrasGroups=normalizeExtrasGroupsObj(parseJ(eGroupsRaw,null));recordCacheKnownCount(GLOBAL_KEYS.accountsVault,state.accountsVault.length);recordCacheKnownCount(GLOBAL_KEYS.sharedMasks,state.maskSharedLibrary.length);recordCacheKnownCount(GLOBAL_KEYS.wbMasterEntries,state.wbMasterEntries.length);recordCacheKnownCount(GLOBAL_KEYS.wbMasterBooks,state.wbMasterBooks.length);recordCacheKnownCount(GLOBAL_KEYS.quickCmds,state.quickCmds.length);recordCacheKnownCount(GLOBAL_KEYS.extraStories,state.extraStories.length);lastUid=String(savedUid||'').replace(/^"|"$/g,'').trim();if(!lastUid){try{lastUid=String(W.localStorage.getItem(GLOBAL_KEYS.lastActiveUid)||'').trim();}catch(_){}}
if(!lastUid&&authToken){const matched=state.accountsVault.find((a)=>normalizeLmToken(a.token)===authToken);if(matched?.uid)lastUid=String(matched.uid);}
if(!lastUid&&state.accountsVault.length===1&&state.accountsVault[0]?.uid){lastUid=String(state.accountsVault[0].uid);}}catch(_){}finally{cacheLoadingCount=Math.max(0,cacheLoadingCount-1);globalCacheHydrated=true;}
if(lastUid&&lastUid!=='default'){currentAccountUid=lastUid;await loadAccountScopedCache();renderAll();}
await syncCurrentUserSnapshot(true);if(!accountCacheLoaded&&currentAccountUid)await loadAccountScopedCache();renderAll();ensureMemPortal();startMemBubbleObserver();await onRouteChanged();await hydratePlazaLocalState();await hydratePrivateCloudLocalState();await hydrateLocalBackupMeta();void requestStoragePersistenceSilent();void checkBrowserStorageQuota(true).then(()=>refreshStorageWarningUi());if(uiReady&&state.view==='home')renderHomeView();setTimeout(()=>void checkPlazaMetaLazy(false),1200);setTimeout(()=>void checkForScriptUpdate(false),2500);setTimeout(()=>{void psMaybeAutoSyncOnBoot();},3500);let lastHref=W.location.href;const checkHrefChange=()=>{if(W.location.href!==lastHref){lastHref=W.location.href;void onRouteChanged();}};try{const origPush=W.history.pushState.bind(W.history);const origRep=W.history.replaceState.bind(W.history);W.history.pushState=function(...args){const r=origPush(...args);setTimeout(checkHrefChange,30);return r;};W.history.replaceState=function(...args){const r=origRep(...args);setTimeout(checkHrefChange,30);return r;};W.addEventListener('popstate',()=>setTimeout(checkHrefChange,30));}catch(_){}
setInterval(checkHrefChange,450);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>void hydrateAndBoot(),{once:true});else void hydrateAndBoot();})();
