# Tesla-inspired resonant wireless power transfer

Nikola Tesla’s 1900 transmission patent is a historical starting point for the Atlas resonant power workbench. The workbench uses a modern, deliberately simplified two-coil model. Its 100 W input comes from an external electrical source. The supplied power is apportioned to useful load power and heat at the two coils.

[Try the interactive Atlas workbench](https://multiagentaiatlas.com/energy-harvesting.html#resonant-power)

## Model and sweep

The circuit consists of two series-compensated coils with equal inductance, 0.5 Ω resistance each, and a 4 Ω receiver load. The reference inductive reactance is 30 Ω. The dimensionless drive frequency is f, and the receiver resonance ratio is r. The mutual reactance is 30kf for coupling k. The receiver reactance is 30(f − r²/f).

The squared secondary-to-primary current ratio is the squared mutual reactance divided by the squared magnitude of the receiver impedance. Fix real input power at 100 W and solve for the squared primary current using the sum of primary resistance and reflected real receiver resistance. The power ledger then follows from the squared currents and their respective resistances. The ideal modeled source supplies the required reactive drive, so the estimate omits transmitter tuning sensitivity, inverter limits, shielding, and converter losses.

The sweep evaluates 61 drive frequencies from 0.85 to 1.15 times reference in increments of 0.005. The tool selects the tested frequency that delivers the most power at the fixed input. The coupling coefficient is a model parameter, without a conversion to a measured distance or alignment angle.

| Scenario | Delivered at reference frequency | Best tested frequency ratio | Best delivered |
| --- | ---: | ---: | ---: |
| Aligned, k = 0.18 | 82.52 W | 1.005 | 82.55 W |
| Weak coupling, k = 0.04 | 34.69 W | 1.005 | 34.81 W |
| Receiver resonance at 1.09× | 74.17 W | 1.095 | 83.49 W |

Under these assumptions, retuning recovers most of the detuning loss. Weak coupling still limits useful power after retuning. A real validation study would independently measure delivered power and coil heating, sweep load and gap, and report uncertainty and converter losses at the actual measurement boundary.

Run `node tests/test_resonant_transfer.mjs` from the repository root to verify the ledger, weak coupling, detuning, and retuning cases.

## Sources

- Nikola Tesla, *System of Transmission of Electrical Energy* (1900). [US645576A](https://patents.google.com/patent/US645576A/en)
- *Improving Coil Misalignment Performance in Wireless Power Transfer for Electric Vehicles Using Magnetic Flux Density Analysis* (2026). [DOI](https://doi.org/10.3390/wevj17020081)
- *Thermal Analysis of a 100 kW Polyphase Wireless Power Transfer System* (2024). [DOI](https://doi.org/10.1109/apec48139.2024.10509525)
