import assert from 'node:assert/strict';
import vm from 'node:vm';
import {context,scene} from './v6-harness.mjs';
import {workerIncomeCase,workerProductionCase} from './v6c-worker-cases.mjs';
import {v3Cases} from './v3-cases.mjs';
context.location.search='?shot=cover';
let passed=0;
for(const seed of [82731,555365197,302183639])for(const [name,code]of [['income',workerIncomeCase],['production',workerProductionCase]]){
 const s=scene(null,seed);context.emberwild=s;
 assert.equal(vm.runInContext(code,context),true,name+' seed '+seed);
 assert.equal(s.worldMap.structures.filter(o=>o.type==='chest').length,1,'reuse actual feeding/output chest');
 passed++;console.log('PASS fed worker '+name+' uses home chest at seed '+seed);
}
for(const [name,code]of [['income',workerIncomeCase],['production',workerProductionCase]]){
 const s=scene(null,82731,true);context.emberwild=s;
 assert.equal(vm.runInContext(code,context),true,'actual cover entry '+name);passed++;
 console.log('PASS actual cover entry worker '+name+' fixture');
}
for(const [name,code]of v3Cases.filter(([name])=>/Artisan and farmer|Mage area/.test(name))){
 const s=scene();context.emberwild=s;assert.equal(vm.runInContext(code,context),true,name);passed++;console.log('PASS full v6 '+name);
}
// Negative controls ensure the fixture changes do not remove the hunger rule.
for(const task of ['fish','farm','mine']){
 const s=scene(),n=s.npcs.create('Artisan',1200,1120,true);n.task=task;
 s.kitchen.chest.storage={food:0};for(let i=0;i<100;i++)s.npcs.work(n,1);
 assert.ok(n.hungry);assert.equal(n.income,0);assert.equal(s.kitchen.chest.coins||0,0);assert.equal(Object.values(s.kitchen.chest.storage).reduce((a,b)=>a+b,0),0);
 passed++;console.log('PASS unfed '+task+' still produces nothing');
}
console.log(`V6C WORKERS ${passed}/${passed} passed`);
