# Energy Harvesting and Energy-Balance Audit

An independent Multi-Agent AI Atlas study of how a low-power load can run on harvested sunlight and a finite battery. The experiment is a deterministic simulation with declared assumptions. Solar radiation supplies external energy. A system with no external input can deliver energy only by drawing down its initial reserve.

[Open the interactive workbench](https://multiagentaiatlas.com/energy-harvesting.html)

## Experimental design

The model runs for 168 one-hour steps. Available electrical generation is a half-sine from 06:00 to 18:00 every day, sampled at the midpoint of each hour. The peak power is defined at the electrical boundary after conversion from sunlight. A constant load takes available input first. Surplus goes to storage up to its capacity, with the remainder curtailed. When input falls short, storage discharges into the load.

Charging and discharging each have 90% efficiency. Standby loss is 0.1% of the stored energy at each step. The balance is evaluated in watt-hours:

```text
external input = served load + curtailed output + losses + change in storage
requested load = served load + unserved load
```

A negative storage change accounts for energy supplied by the starting reserve. Unserved demand represents energy that was never delivered. A zero residual confirms accounting within the declared boundary, while state-of-charge and service results show whether the design supports the target load.

## Results over seven modeled days

All three cases request 504 Wh.

| Case | Peak input | Capacity / initial reserve | Input | Served | Unserved | Final reserve |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Solar with storage | 18 W | 65 / 24 Wh | 965.32 Wh | 504.00 Wh | 0.00 Wh | 43.88 Wh |
| Stored reserve only | 0 W | 65 / 24 Wh | 0.00 Wh | 21.51 Wh | 482.49 Wh | 0.00 Wh |
| Undersized system | 7 W | 24 / 12 Wh | 375.40 Wh | 355.29 Wh | 148.71 Wh | 0.00 Wh |

The solar case serves the modeled week and curtails 369.38 Wh. Its result depends on the repeating sunlight profile and starting reserve. For a field study, input and output would need synchronized measurements, storage change would need an independently calibrated estimate, and the acceptable residual would need to be set from measurement uncertainty. Weather, aging, thermal limits, and converter behavior are outside this model.

## Atlas research workflow

The workbench exposes three review roles. The designer chooses an input and storage configuration. The operator evaluates demand served over time. The verifier checks the balance and separately reports unmet demand. All three views read the same deterministic run.

Run `node tests/test_energy_harvesting.mjs` from the repository root to verify closure, bounds, and the zero-input control.

- [Browser and Node model](frontiers/energy-harvesting-model.mjs)
- [Verification cases](../tests/test_energy_harvesting.mjs)
