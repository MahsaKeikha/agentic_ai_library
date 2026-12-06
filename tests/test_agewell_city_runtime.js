const fs=require('fs');
const vm=require('vm');
const path=require('path');
const file=path.join(__dirname,'..','docs','agewell-city-core.js');
const source=fs.readFileSync(file,'utf8');
const context={window:{},console,Date};
vm.createContext(context);
vm.runInContext(source,context,{filename:file});
const core=context.window.AgeWellCityCore;
function assert(cond,msg){if(!cond)throw new Error(msg);}
const independent=core.runScenario('independent',{run_id:'test-independent'});
assert(independent.status==='SUPPORTED_STABLE','independent scenario should reach SUPPORTED_STABLE');
assert(independent.resident.consent==='ACTIVE','consent should remain active');
assert(independent.counters.handoffs>0,'independent scenario should include agent handoffs');
assert(independent.counters.bounded_actions>0,'independent scenario should include bounded support actions');
const assisted=core.runScenario('assisted',{run_id:'test-assisted'});
assert(assisted.status==='COORDINATED','assisted scenario should reach COORDINATED');
const heat=core.runScenario('heat',{run_id:'test-heat'});
assert(heat.status==='COMMUNITY_STABLE','heat scenario should reach COMMUNITY_STABLE');
const denied=core.requestProtectedAction(independent,'agewell.medication.change','test');
assert(denied.status==='HUMAN_REVIEW','protected action should force HUMAN_REVIEW');
assert(denied.blockers.some(b=>b.code==='PROTECTED_AUTHORITY'),'protected action should create PROTECTED_AUTHORITY blocker');
assert(denied.events.some(e=>e.type==='tool.denied'),'protected action should record tool.denied');
const stale=core.injectSecondaryFault(independent);
assert(stale.status==='HUMAN_REVIEW','stale evidence should force HUMAN_REVIEW');
assert(stale.blockers.some(b=>b.code==='STALE_HOME_EVIDENCE'),'stale home evidence blocker should be present');
const self=core.runSelfTest();
assert(self.ok===true,'runtime self test should pass');
assert(core.packageRun(independent).events.length===independent.events.length,'exported package should preserve events');
console.log(`AGEWELL CITY runtime tests passed: ${self.passed}/${self.total} self tests`);
const district = require('../docs/frontiers/agewell-district-core.js');
const strict = require('node:assert/strict');
const closed = {
  ...district.defaults, lift: false, shuttle: false, consent: false,
  reviewer: false, staff: 0
};
const initial = district.create('outage');
const blocked = district.step(initial, closed);
strict.equal(initial.hours.length, 0, 'stepping preserves prior state');
strict.equal(blocked.pending.length, 3, 'transport and clinical work queue when resources are unavailable');
strict.ok(blocked.hours[0].events.every(event => event.status === 'Queued'));
const supported = district.step(blocked, {...closed, shuttle: true, reviewer: true, staff: 1});
const nextEvents = supported.hours[1].events;
strict.equal(nextEvents.filter(event => event.route === 'Accessible shuttle').length, 1, 'shuttle has limited capacity');
strict.ok(nextEvents.some(event => event.type === 'review' && event.status === 'Handed off'));
strict.ok(nextEvents.some(event => event.type === 'check-in' && event.status === 'Declined'));
strict.equal(supported.hours[1].sensors, 0);
strict.deepEqual(supported.hours[0].policy, closed, 'later policy changes cannot alter an earlier record');

const normal = district.baseline('ordinary', 8);
const manual = district.step(district.create('ordinary'), {data: 'manual', staff: 1});
strict.equal(normal.hours[0].sensors, 1);
strict.equal(manual.hours[0].sensors, 0);
strict.ok(manual.hours[0].events.some(event => event.reason.includes('manual support')));
strict.equal(district.step(normal, closed), normal, 'a completed day cannot advance');
const districtHeat = district.step(district.create('heat'), {staff: 2});
const oldest = district.step(districtHeat, {staff: 1, data: 'manual', priority: 'arrival'});
const goalFirst = district.step(districtHeat, {staff: 1, data: 'manual', priority: 'independence'});
strict.ok(goalFirst.hours[1].goals > oldest.hours[1].goals, 'queue policy changes allocation under scarcity');
console.log('AGEWELL district policy and capacity tests passed.');

const homeTrip = {resident: 'assisted', type: 'outing'};
const waitingTrip = district.step(district.create('mixed'), {staff: 0}, homeTrip);
strict.equal(waitingTrip.pending.find(event => event.source === 'home').type, 'outing');
const recoveredTrip = district.step(waitingTrip, {staff: 2, lift: false, shuttle: true});
const tripEvent = recoveredTrip.hours[1].events.find(event => event.source === 'home');
strict.equal(tripEvent.status, 'Completed');
strict.equal(tripEvent.route, 'Accessible shuttle');
strict.match(tripEvent.reason, /staff escort/);
const privateHome = district.step(district.create('mixed'), {residentConsent: {independent: false}},
  {resident: 'independent', type: 'comfort'});
strict.equal(privateHome.hours[0].sensors, 0);
strict.match(privateHome.hours[0].events.find(event => event.source === 'home').reason, /manual support/);
