import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {prepare,consult,consultRound} from '../scripts/studio/neon-advisor.mjs';

const script = fileURLToPath(new URL('../scripts/studio/neon-advisor.mjs',import.meta.url));
const token = 'fake-key-only-for-offline-tests';
const story = '灯廊可跨轮击鼓，如何区分已经敲过的灯？';
function cli(args,input = story) {
  const env = {...process.env};
  delete env.GEMINI_API_KEY;
  return spawnSync(process.execPath,[script,...args],{input,encoding:'utf8',env,timeout:8000});
}
const output = text => ({type:'model_output',content:[{type:'text',text}]});
const reply = {
  model:'gemini-4-neon',status:'completed',usage:{total_tokens:310,total_output_tokens:50},
  steps:[output('评审文字')],
};

test('art direction uses the selected Carbon high profile without an implicit fallback',async t=>{
  const preview=cli(['--stage','art','--advisor','carbon','--json']);
  assert.equal(preview.status,0,preview.stderr);
  const request=JSON.parse(preview.stdout);
  assert.equal(request.model,'gemini-4-carbon');
  assert.match(request.input,/美术指导/);
  assert.equal(request.generation_config.thinking_level,'high');
  assert.equal(request.store,false);
  assert.ok(!request.tools);
  const fetch=t.mock.method(globalThis,'fetch',async()=>Response.json(reply));
  await assert.rejects(consult('art',story,token,undefined,'carbon'),/指定的 Carbon/);
  fetch.mock.mockImplementation(async()=>Response.json({...reply,model:request.model}));
  const result=await consult('art',story,token,undefined,'carbon');
  assert.equal(result.model,request.model);
  assert.equal(result.thinking_level,'high');
  for(const name of ['constructor','other','__proto__'])
    await assert.rejects(consult('art',story,token,undefined,name),/请选择/);
  assert.equal(fetch.mock.calls.length,2);
});

test('default CLI is a local UTF-8 preview in each stage, with no tool or stored conversation',()=>{
  const prompts = new Set();
  for (const stage of ['plan','review','verify']) {
    const result = cli(['--stage',stage,'--json'],'\uFEFF'+story+'\r\n第二行\r\n');
    assert.equal(result.status,0,result.stderr);
    const body = JSON.parse(result.stdout);
    assert.deepEqual(Object.keys(body).sort(),['generation_config','input','model','store']);
    assert.equal(body.store,false);
    assert.equal(body.model,'gemini-4-neon');
    assert.deepEqual(body.generation_config,{thinking_level:'xhigh',max_output_tokens:32768});
    assert.ok(body.input.endsWith(story+'\n第二行'));
    prompts.add(body.input);
  }
  assert.equal(prompts.size,3);
});

test('rejects key arguments, unknown stages, missing credentials, noninteractive sessions and invalid UTF-8',()=>{
  for (const [args,input] of [
    [['--api-key',token]], [['--stage','constructor']], [['--send']], [['--send','--session']],
    [[],Buffer.from([0xc3,0x28])], [[],Buffer.alloc(24577,65)],
  ]) {
    const r = cli(args,input);
    assert.equal(r.status,1,r.stderr);
    assert.equal(r.stdout,'');
    assert.ok(r.stderr.length && !r.stderr.includes(token));
  }
});

test('common credential, path, source and save patterns stop before preview and network',async t=>{
  const fetch = t.mock.method(globalThis,'fetch',()=>{throw new Error('unexpected request');});
  for (const text of [
    '', '字'.repeat(6001), story+'\x1b[2J', 'AQ.'+'a'.repeat(48), 'AIza'+'b'.repeat(35),
    'Bearer '+token, story+token, 'X-Goog-Api-Key: text','C:\\Users\\test','src/game/low.js',
    './tests/demo.mjs', '\\\\host\\share', '/home/user/docs', 'https://example.org',
    'import {f} from "./game.js";', 'const value = 3;', '{"schema":"tide/1"}',
  ]) {
    assert.throws(()=>prepare('review',text,token));
    await assert.rejects(consult('review',text,token));
  }
  assert.equal(fetch.mock.calls.length,0);
});

test('one fixed HTTPS request, header-only credential, no history, final model text only',async t=>{
  const fetch = t.mock.method(globalThis,'fetch',async()=>Response.json({
    ...reply,usage:{...reply.usage,extra:token,total_input_tokens:token},
    steps:[
      {type:'thought',summary:[{type:'text',text:'hidden'}]},
      {type:'user_input',content:[{type:'text',text:token}]},
      {type:'function_call',name:'ignored'},output('\x1b[32m建议\x1b[0m'),output('复验'),
    ],
  }));
  for (const stage of ['plan','verify']) {
    const result = await consult(stage,stage+story,token);
    assert.deepEqual(result,{stage,model:reply.model,thinking_level:'xhigh',usage:reply.usage,advice:'建议\n复验'});
    const [url,options] = fetch.mock.calls.at(-1).arguments;
    assert.equal(url,'https://generativelanguage.googleapis.com/v1beta/interactions');
    assert.equal(options.method,'POST');
    assert.equal(options.redirect,'error');
    assert.equal(options.headers['x-goog-api-key'],token);
    assert.equal(options.headers['Api-Revision'],'2026-05-20');
    assert.ok(!options.body.includes(token));
    assert.deepEqual(JSON.parse(options.body),prepare(stage,stage+story));
  }
  assert.equal(fetch.mock.calls.length,2);
});

test('failures, incomplete output and unsafe replies never retry, expose secrets or pass for advice',async t=>{
  const cases = [
    ...[302,400,401,403,404,429,503].map(status=>[()=>new Response(token,{status}),String(status)]),
    [()=>{throw new Error(token);},'网络'],
    [()=>{throw new DOMException(token,'TimeoutError');},'超时'],
    [()=>new Response(token),'响应格式'],
    [()=>Response.json({...reply,status:'incomplete',steps:[output(token)]}),'回复不完整'],
    [()=>Response.json({...reply,model:'other'}),'指定的 Neon'],
    ...[[],[output(token)],[output('篡改\u202e提示')],[{type:'thought'}]].map(steps=>[
      ()=>Response.json({...reply,steps}),'没有可安全显示',
    ]),
  ];
  const fetch = t.mock.method(globalThis,'fetch');
  for (const [simulate,expected] of cases) {
    fetch.mock.mockImplementation(simulate);
    await assert.rejects(consult('review',story,token),e=>e.message.includes(expected) && !e.message.includes(token));
  }
  assert.equal(fetch.mock.calls.length,cases.length);
});

test('a timed-out session discards the brief, does not repeat a paid call, and accepts a new independent review',async t=>{
  const request={stage:'art',text:story,key:token,advisor:'carbon',session:true};
  let log='';
  const sink={write(line){log+=line;}};
  const fetch=t.mock.method(globalThis,'fetch');
  for(const code of ['UND_ERR_HEADERS_TIMEOUT','UND_ERR_BODY_TIMEOUT']){
    fetch.mock.mockImplementation(()=>{throw new Error(token,{cause:{code}});});
    assert.equal(await consultRound(request,sink),null);
    await assert.rejects(consultRound({...request,session:false},sink),/等待回复超时/);
  }
  assert.equal(fetch.mock.calls.length,4);
  assert.match(log,/可能已计费，未重试/);
  assert.ok(!log.includes(token)&&!log.includes(story));
  fetch.mock.mockImplementation(()=>Response.json({...reply,model:'gemini-4-carbon',steps:[output('抬高远岸')]}));
  const next=await consultRound({...request,stage:'verify',text:'屋脊消失前能否看清河堤？'},sink);
  assert.equal(next.advice,'抬高远岸');
  assert.equal(next.stage,'verify');
  assert.equal(next.model,'gemini-4-carbon');
  assert.equal(fetch.mock.calls.length,5);
  assert.ok(!fetch.mock.calls[4].arguments[1].body.includes(story));
  fetch.mock.mockImplementation(()=>new Response(null,{status:403}));
  await assert.rejects(consultRound(request,sink),/403/);
});

test('cancelling in flight aborts the request and reports possible usage',async t=>{
  const controller = new AbortController();
  const fetch = t.mock.method(globalThis,'fetch',(_,opts)=>new Promise((resolve,reject)=>{
    opts.signal.addEventListener('abort',()=>reject(opts.signal.reason),{once:true});
  }));
  const request = consult('verify',story,token,controller.signal);
  controller.abort();
  await assert.rejects(request,/停止等待.*可能计费/);
  assert.equal(fetch.mock.calls.length,1);
});
