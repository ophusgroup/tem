---
title: Constants and units
---

(sec-physical-constants)=
## Physical constants

[](#tab-constants) lists the constants used in this book, in SI units and in the units which are most convenient for TEM. All values are from the 2022 CODATA adjustment [@doi:10.1103/RevModPhys.97.025002]. All values are rounded to six significant figures, and are written so that they can be copied directly into code, where `1e-10` is equal to 10$^{-10}$.

:::{table} Physical constants.
:label: tab-constants

| Constant | Symbol | SI units | TEM units |
| :--- | :--- | :--- | :--- |
| Speed of light | $c$ | `2.99792e8` m/s | `2997.92` Å/fs |
| Planck constant | $h$ | `6.62607e-34` J s | `4.13567` eV fs |
| Reduced Planck constant | $\hbar = h / 2 \pi$ | `1.05457e-34` J s | `0.658212` eV fs |
| Planck constant times speed of light | $h c$ | `1.98645e-25` J m | `12398.4` eV Å |
| Elementary charge | $e$ | `1.60218e-19` C | |
| Electron rest mass | $m_0$ | `9.10938e-31` kg | |
| Electron rest energy | $m_0 c^2$ | `8.18711e-14` J | `510.999` keV |
| Vacuum permittivity | $\varepsilon_0$ | `8.85419e-12` F/m | `5.52635e-3` $e$/(V Å) |
| Coulomb constant times charge | $e / 4 \pi \varepsilon_0$ | `1.43996e-9` V m | `14.3996` V Å |
| Bohr radius | $a_0$ | `5.29177e-11` m | `0.529177` Å |
| Boltzmann constant | $k_B$ | `1.38065e-23` J/K | `8.61733e-5` eV/K |
| Avogadro constant | $N_A$ | `6.02214e23` /mol | |
:::

The constant $1 / \kappa$ converts electron scattering factors into potentials, for example in Equation [](#eq-lobato-potential). It can be written in several equivalent ways:

$$
\begin{aligned}
\frac{1}{\kappa}
&= \frac{2 \pi a_0 e}{4 \pi \varepsilon_0} \\[0.5em]
&= \frac{h^2}{2 \pi m_0 e} \\[0.5em]
&= 47.878 \text{ V Å}^2.
\end{aligned}
$$

(sec-electron-beam-values)=
## Electron beam values

[](#tab-beam-values) lists the properties of beam electrons at common accelerating voltages $U$. The wavelength $\lambda$ is given by Equation [](#eq-relativistic-wavelength), the Lorentz factor $\gamma$ by Equation [](#eq-relativistic-mass), and the velocity $v$ by Equation [](#eq-electron-velocity). The interaction constant $\sigma = 2 \pi m e \lambda / h^2$ uses the relativistic mass $m = \gamma m_0$.

:::{table} Electron beam values at common accelerating voltages.
:label: tab-beam-values

| $U$ (kV) | $\lambda$ (pm) | $v / c$ | $\gamma$ | $\sigma$ (mrad/(V Å)) |
| ---: | ---: | ---: | ---: | ---: |
| 20 | 8.589 | 0.272 | 1.039 | 1.864 |
| 30 | 6.979 | 0.328 | 1.059 | 1.543 |
| 60 | 4.866 | 0.446 | 1.117 | 1.136 |
| 80 | 4.176 | 0.502 | 1.157 | 1.009 |
| 100 | 3.701 | 0.548 | 1.196 | 0.924 |
| 120 | 3.349 | 0.587 | 1.235 | 0.864 |
| 200 | 2.508 | 0.695 | 1.391 | 0.729 |
| 300 | 1.969 | 0.777 | 1.587 | 0.653 |
| 400 | 1.644 | 0.828 | 1.783 | 0.612 |
| 1000 | 0.872 | 0.941 | 2.957 | 0.539 |
:::

Use the calculator below for other voltages.

:::{anywidget} ./widgets/electron-calculator/widget.js
:::

(sec-unit-conversions)=
## Unit conversions

:::{table} Unit conversions.
:label: tab-unit-conversions

| Quantity | Value | Equal to |
| :--- | :--- | :--- |
| Length | 1 Å | 0.1 nm = 100 pm = `1e-10` m |
| Spatial frequency | 1 Å$^{-1}$ | 10 nm$^{-1}$ |
| Angle | 1 mrad | `0.0572958`° |
| Energy | 1 eV | `1.60218e-19` J |
| Beam current | 1 pA | `6.24151e6` $e$/s |
| Electron dose | 1 $e$/Å$^2$ | 100 $e$/nm$^2$ = `16.0218` C/m$^2$ |
:::

We define spatial frequencies as $k = 1 / d$ for a spacing $d$, without a factor of $2 \pi$. To compare with sources which use $k = 2 \pi / d$, multiply our values by $2 \pi$.
