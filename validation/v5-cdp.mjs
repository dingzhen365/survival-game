// Shared, local-only CDP transport for the v5 diagnostic and browser checks.
export async function connect() {
  let tabs;
  for(let attempt=0;attempt<300;attempt++) {
    try {tabs=await (await fetch('http://127.0.0.1:9222/json')).json();if(tabs.some(tab=>tab.type==='page'))break;} catch {}
    await new Promise(resolve=>setTimeout(resolve,100));
  }
  if(!tabs?.some(tab=>tab.type==='page'))throw Error('Local CDP browser did not start');
  const socket = new WebSocket(tabs.find(tab => tab.type === 'page').webSocketDebuggerUrl);
  await new Promise(resolve => socket.addEventListener('open', resolve, {once:true}));
  let sequence = 0;
  const pending = new Map(), errors = [], requests = [];
  socket.onmessage = ({data}) => {
    const message = JSON.parse(data);
    if (message.id) {
      const task = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) task.reject(message.error); else task.resolve(message.result);
    }
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails);
    if (message.method === 'Network.requestWillBeSent') requests.push(message.params.request.url);
  };
  const call = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++sequence;
    pending.set(id, {resolve, reject});
    socket.send(JSON.stringify({id, method, params}));
  });
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const js = async expression => {
    const result = await call('Runtime.evaluate', {expression, returnByValue:true, awaitPromise:true});
    if (result.exceptionDetails) throw Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  await call('Page.enable'); await call('Runtime.enable'); await call('Network.enable');
  await call('Emulation.setDeviceMetricsOverride', {width:1280,height:720,deviceScaleFactor:1,mobile:false});
  const load = async (path = '') => {
    await call('Page.navigate', {url:'http://127.0.0.1:8080/' + path});
    for (let attempt = 0; attempt < 100; attempt++) {
      await wait(80);
      if (await js('!!(window.gameReady && window.emberwild)')) return;
    }
    throw Error('Game startup timed out');
  };
  const press = async (code, key) => {
    const event = {code,key,windowsVirtualKeyCode:key.length === 1 ? key.toUpperCase().charCodeAt(0) : undefined};
    await call('Input.dispatchKeyEvent', {...event,type:'keyDown'});
    await wait(50);
    await call('Input.dispatchKeyEvent', {...event,type:'keyUp'});
  };
  return {call,js,wait,load,press,errors,requests,close:() => socket.close()};
}
