(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.AgewellDistrict = model;
})(globalThis, () => {
  'use strict';

  const HOURS = 8;
  const defaults = Object.freeze({
    consent: true, data: 'minimal', staff: 2, reviewer: true,
    lift: true, shuttle: true, priority: 'independence'
  });

  const scenarios = Object.freeze({
    ordinary: {
      name: 'A day in the district',
      demand: [['comfort', 'outing'], ['check-in', 'outing'], ['visit'], ['comfort', 'review'], ['outing'], ['outing', 'check-in'], ['visit'], ['comfort']]
    },
    outage: {
      name: 'Lift outage during visits',
      demand: [['outing', 'visit', 'review'], ['outing', 'check-in'], ['visit', 'outing'], ['comfort', 'outing'], ['visit'], ['outing', 'review'], ['check-in', 'visit'], ['outing']]
    },
    heat: {
      name: 'Heat wave and high demand',
      demand: [['comfort', 'check-in'], ['outing', 'visit', 'comfort'], ['review', 'visit'], ['comfort', 'check-in', 'outing'], ['visit', 'outing'], ['comfort', 'review'], ['visit', 'outing', 'check-in'], ['comfort']]
    }
  });

  const services = {
    comfort: {name: 'Room comfort request', zone: 'home', goal: true},
    'check-in': {name: 'Optional check-in', zone: 'home'},
    outing: {name: 'Resident-chosen outing', zone: 'mobility', goal: true},
    visit: {name: 'Escorted service visit', zone: 'mobility'},
    review: {name: 'Protected clinical review request', zone: 'care'}
  };

  function create(scenario) {
    if (!Object.hasOwn(scenarios, scenario)) throw new RangeError('Unknown district scenario');
    return {scenario, hours: [], pending: []};
  }

  function step(state, input = defaults) {
    const hour = state.hours.length;
    if (hour >= HOURS) return state;
    const policy = {
      ...defaults, ...input,
      staff: Math.min(4, Math.max(0, Math.trunc(Number(input.staff ?? defaults.staff) || 0)))
    };
    const requests = [
      ...state.pending,
      ...scenarios[state.scenario].demand[hour].map((type, i) => ({id: hour + '-' + i, type, arrival: hour}))
    ];
    const pending = [];
    const events = [];
    let escorts = policy.staff;
    let reviews = Number(policy.reviewer);
    let shuttle = Number(policy.shuttle);
    let sensors = 0;

    function record(request, status, reason, route) {
      events.push({...request, service: services[request.type].name, zone: services[request.type].zone, status, reason, route: route || null});
      if (status === 'Queued') pending.push(request);
    }

    requests.sort((a, b) => {
      const goalFirst = policy.priority === 'independence'
        ? Number(Boolean(services[b.type].goal)) - Number(Boolean(services[a.type].goal))
        : 0;
      return goalFirst || a.arrival - b.arrival || a.id.localeCompare(b.id);
    });

    for (const request of requests) {
      if (request.type === 'check-in') {
        if (!policy.consent) {
          record(request, 'Declined', 'Optional check-in was withdrawn. No optional signal was used.');
        } else if (escorts > 0) {
          escorts--;
          record(request, 'Completed', 'Allocated one human support slot for the requested check-in.');
        } else {
          record(request, 'Queued', 'Waiting for an available human support slot.');
        }
      } else if (request.type === 'comfort') {
        if (policy.consent && policy.data === 'minimal') {
          sensors++;
          record(request, 'Completed', 'Used one room-level reading for the requested reversible preset.');
        } else if (escorts > 0) {
          escorts--;
          record(request, 'Completed', 'Used a manual support slot. No optional sensor data was read.');
        } else {
          record(request, 'Queued', 'The sensor-free option is available when a human support slot opens.');
        }
      } else if (request.type === 'review') {
        if (reviews > 0) {
          reviews--;
          record(request, 'Handed off', 'Reserved a qualified review slot. The simulation issued no clinical action.');
        } else {
          record(request, 'Queued', 'Kept the request protected while waiting for a qualified reviewer.');
        }
      } else if (!policy.lift && shuttle === 0) {
        record(request, 'Queued', 'No verified step-free option is available this hour.');
      } else if (request.type === 'visit' && escorts === 0) {
        record(request, 'Queued', 'Accessible transport is available, but the requested escort is unavailable.');
      } else {
        if (request.type === 'visit') escorts--;
        const route = policy.lift ? 'Step-free lift connection' : 'Accessible shuttle';
        if (!policy.lift) shuttle--;
        record(request, 'Completed', 'Allocated a verified step-free connection.', route);
      }
    }

    const totals = state.hours.reduce((acc, row) => {
      acc.completed += row.completed;
      acc.goals += row.goals;
      return acc;
    }, {completed: 0, goals: 0});
    const completed = events.filter(event => event.status === 'Completed').length;
    const goals = events.filter(event => event.status === 'Completed' && services[event.type].goal).length;
    const snapshot = {
      policy, events, completed, goals, sensors, pending: pending.length,
      totals: {completed: totals.completed + completed, goals: totals.goals + goals}
    };
    return {...state, pending, hours: [...state.hours, snapshot]};
  }

  function baseline(scenario, hours) {
    const normal = {...defaults, lift: scenario !== 'outage'};
    let state = create(scenario);
    for (let index = 0; index < Math.min(hours, HOURS); index++) state = step(state, normal);
    return state;
  }

  return {HOURS, defaults, scenarios, create, step, baseline};
});
