---
title: Electron waves
site:
  outline_maxdepth: 1
subtitle: Chapter 1.2
numbering:
  enumerator: "1.2.%s"
---

:::{anywidget} ../../widgets/qr-code/widget.js
{"name": "electrons-as-waves"}
:::

(sec-wave-particle-duality)=
## Wave-particle duality

You have probably heard of [wave-particle duality](wiki:Wave–particle_duality) before [@doi:10.1051/anphys/192510030022]. This is a concept from quantum mechanics that states that all of the fundamental building blocks of reality like photons, electrons, atoms, and even you yourself (!) exhibit "wave-like" behavior.

What does wave-like mean? When we say this, we refer to the fact that in reality, no object is ever located at a single infinitely sharp position. Rather, all objects "spread out" over space, i.e., they become delocalized. This is also the case for [momentum](wiki:Uncertainty_principle) [@doi:10.1007/BF01397280]: no real object ever has a single precise value for its velocity. [](#fig-electron-emission-detection) shows the probability of finding an electron along a line at six different times. The wavefunction leaves the source and spreads out, part of it passes through a sample, and it interferes with itself on the way to the detector.

::::{figure}
:label: fig-electron-emission-detection
:placeholder: ../../widgets/electron-wavefunction/splash-light.svg
:alt: Sketch of the probability profile of an electron at six times. The profile leaves the source, a sharp tip, as a single peak, widens, passes three atoms which cover its upper half, and breaks up into several peaks before a pixelated detector. Five traces beside the detector each show one electron as a sharp spike at a single position.

:::{anywidget} ../../widgets/electron-wavefunction/widget.js
:::

Evolution of a free electron wavefunction from emission to detection.
::::

However, make no mistake: free electrons are discrete particles! They are "quanta," single excitations of the [electron field](wiki:Quantum_field_theory). This is why, when we measure electrons on a detector, we pick up sharp single positions (spikes) spread out at most over a few adjacent pixels [@doi:10.1119/1.16104]. The traces on the right of [](#fig-electron-emission-detection) show five electrons measured one at a time, each at a single position. We will never measure 0.5 of an electron on a [counting detector](../detectors/electron-counting.md). If the detector is thin enough that an incoming electron passes through it, the electron will still be counted once, but will deposit only part of its energy.

In TEM, the wave-like behavior of electrons is very important. It allows for phase contrast imaging, where constructive and destructive [interference](wiki:Wave_interference) effects change the probability of measuring electrons at a given position or momentum. To calculate these probabilities, we use quantum mechanics (QM), specifically the [Schrödinger equation](wiki:Schrödinger_equation) [@doi:10.1103/PhysRev.28.1049]. Note that since we are not (typically) concerned with the spin of individual free electrons, we can skip using the more accurate and complex [Dirac equation](wiki:Dirac_equation) [@doi:10.1098/rspa.1928.0023].

(sec-schrodinger-equation)=
## The Schrödinger equation

The Schrödinger equation describes how a [wavefunction](wiki:Wave_function) $\psi$ evolves over space and time, as sketched in [](#fig-electron-emission-detection):

$$
i \hbar \frac{\partial \psi}{\partial t}
=
\hat{H} \psi,
$$ (eq-schrodinger-time)

where $i$ is the imaginary unit, $\hbar$ is the reduced [Planck constant](wiki:Planck_constant), $t$ is time, and $\hat{H}$ is the [Hamiltonian](wiki:Hamiltonian_(quantum_mechanics)). Most of this expression is quite straightforward, but all of the real physics is contained in the Hamiltonian, i.e., the total-energy operator of a quantum mechanical system. The Hamiltonian operator is important for two reasons:

1. Its [eigenvalues](wiki:Eigenvalues_and_eigenvectors) give the allowed energies of the system,

and more importantly for our purposes,

2. it is the generator of the time evolution of the QM wavefunction.

For a single electron, the Hamiltonian contains two components: the kinetic energy operator $\hat{T}$, which scales as the square of the [momentum](wiki:Momentum_operator), and the potential energy operator $\hat{V}$, which is set by the local electrostatic potential $V$. These operators are defined as:

$$
\begin{aligned}
\hat{H}
&= \hat{T} + \hat{V} \\[0.5em]
&= -\frac{\hbar^2}{2 m} \nabla^2 - e V(\mathbf{r}, z, t),
\end{aligned}
$$ (eq-hamiltonian)

where $m$ is the electron mass, $e$ is the elementary charge, $\mathbf{r} = (x, y)$ is the 2D position in the plane perpendicular to the beam, $z$ is the position along the beam direction, and $\nabla^2 = \partial^2 / \partial x^2 + \partial^2 / \partial y^2 + \partial^2 / \partial z^2$ is the 3D [Laplacian](wiki:Laplace_operator).

(sec-fast-electrons)=
## Fast electrons

We can make several simplifying assumptions:

1. We can remove the "fast moving" component of the electron wave and only concern ourselves with the slowly varying component.
2. The potential is constant while the electron is passing through.
3. The wavefunction changes only slowly along the optic axis, so we can drop the second-order derivative along $z$.
4. We will include relativistic effects only by changing the wavelength and effective electron mass.

With these assumptions, we obtain the paraxial, time-independent Schrödinger equation for fast electrons [@doi:10.1007/978-3-030-33260-0], which is derived in [Appendix A](#sec-appendix-paraxial):

$$
\frac{\partial}{\partial z} \psi(\mathbf{r}, z)
=
\left[
\frac{i \lambda}{4 \pi} \nabla_{xy}^2
+ i \sigma V(\mathbf{r}, z)
\right]
\psi(\mathbf{r}, z),
$$ (eq-paraxial)

where $\psi$ is now the slowly varying component of the wavefunction, $\mathbf{r} = (x, y)$, $\lambda$ is the electron wavelength, $\nabla_{xy}^2 = \partial^2 / \partial x^2 + \partial^2 / \partial y^2$ is the 2D Laplacian, and $\sigma = 2 \pi m e \lambda / h^2$ is the beam-sample interaction constant, where $m$ is the electron mass and $h$ is the Planck constant.

(sec-electron-wavelength)=
## Electron wavelength

Returning finally to the core concept of this section: the de Broglie electron wavelength [@doi:10.1051/anphys/192510030022] is equal to

$$
\begin{aligned}
\lambda
&= \frac{h}{m_0 v} \\[0.5em]
&= \frac{h}{\sqrt{2 m_0 e U}},
\end{aligned}
$$ (eq-de-broglie-wavelength)

where $m_0$ is the electron rest mass, $v$ is the electron velocity, and $U$ is the accelerating voltage. However, in the TEM we accelerate electrons to a significant fraction of the speed of light $c$. We therefore will replace this wavelength with the relativistically-corrected wavelength [@doi:10.1007/978-3-030-33260-0]

$$
\lambda = \frac{h}{\sqrt{2 m_0 e U \left(1 + \dfrac{e U}{2 m_0 c^2}\right)}}.
$$ (eq-relativistic-wavelength)

Similarly, we must also update the electron mass to an effective relativistic mass [@doi:10.1002/andp.19053221004]

$$
\begin{aligned}
m
&= \gamma m_0 \\[0.5em]
&= m_0 \left(1 + \frac{e U}{m_0 c^2}\right),
\end{aligned}
$$ (eq-relativistic-mass)

where $\gamma$ is the [Lorentz factor](wiki:Lorentz_factor) [@doi:10.1007/978-94-015-3445-1_5]. At 300 kV, these corrections change the wavelength from 2.24 to 1.97 pm (12% shorter) and increase the mass by 59%. We use these values of $\lambda$ and $m$ in Equation [](#eq-paraxial). [Constants and units](../../constants.md) lists them for common voltages.

:::{anywidget} ../../widgets/electron-calculator/widget.js
:::

(sec-single-electron-interference)=
## Single electron interference

One last point to consider: when picturing how electron wavefunctions evolve in the TEM, you might imagine that electrons interfere with each other in the electron beam. This is however entirely false; each electron interferes only with itself. Electrons are [fermions](wiki:Fermion) and therefore cannot occupy the same quantum state [@doi:10.1007/BF02980631] (as opposed to photons, for example). And even if they could interfere, at the beam currents we use in TEM the electrons are typically separated by millimeters to meters along the column, while the wavefunction of each electron is only about a micrometer long. [Appendix B](#sec-appendix-electrons-in-column) estimates how many electrons are in the column at once.

(sec-electron-waves-questions)=
## Conceptual questions

% TODO: questions and answers

(sec-appendix-paraxial)=
## Appendix A: Paraxial equation

This appendix derives the paraxial equation, Equation [](#eq-paraxial), from the full Schrödinger equation in operator form. We write the full wavefunction in Equation [](#eq-schrodinger-time) as $\psi_{\mathrm{full}}$ and the slowly varying component used in the rest of this book as $\psi$. As in the main text, $\mathbf{r} = (x, y)$ is the 2D position perpendicular to the beam and $z$ is the position along the beam. The operators $\nabla$ and $\nabla^2$ are the 3D gradient and Laplacian, and $\nabla_{xy}^2$ is the 2D Laplacian.

### Operator equation

The time evolution of the full wavefunction is given by

$$
\begin{aligned}
i \hbar \frac{\partial}{\partial t} \psi_{\mathrm{full}}(\mathbf{r}, z, t)
&= \hat{H} \psi_{\mathrm{full}}(\mathbf{r}, z, t) \\[0.5em]
&= \left( \hat{T} + \hat{V} \right) \psi_{\mathrm{full}}(\mathbf{r}, z, t) \\[0.5em]
&= \left( \frac{\hat{\mathbf{p}}^2}{2 m} + \hat{V} \right) \psi_{\mathrm{full}}(\mathbf{r}, z, t),
\end{aligned}
$$ (eq-schrodinger-operator)

where $\hat{\mathbf{p}}$ is the [momentum operator](wiki:Momentum_operator). When the wavefunction is written as a function of position, these operators are

$$
\begin{aligned}
\hat{\mathbf{p}} &= -i \hbar \nabla, \\[0.5em]
\hat{\mathbf{p}}^2 &= -\hbar^2 \nabla^2, \\[0.5em]
\hat{V} &= -e V(\mathbf{r}, z, t),
\end{aligned}
$$ (eq-position-operators)

where the electron charge is $-e$. Inserting these operators gives

$$
i \hbar \frac{\partial}{\partial t} \psi_{\mathrm{full}}(\mathbf{r}, z, t)
=
\left[
-\frac{\hbar^2}{2 m} \nabla^2
- e V(\mathbf{r}, z, t)
\right]
\psi_{\mathrm{full}}(\mathbf{r}, z, t).
$$ (eq-schrodinger-position)

### Time-independent equation

If the potential does not change while the electron passes through, $V(\mathbf{r}, z, t) = V(\mathbf{r}, z)$ and the time dependence separates out as

$$
\psi_{\mathrm{full}}(\mathbf{r}, z, t) = \psi_{\mathrm{full}}(\mathbf{r}, z) e^{-i E t / \hbar},
$$ (eq-separation)

where $E$ is the energy of the electron. The time derivative on the left side of Equation [](#eq-schrodinger-position) is then a multiplication by $E$. Canceling the factor $e^{-i E t / \hbar}$ from both sides gives

$$
\left[
-\frac{\hbar^2}{2 m} \nabla^2
- e V(\mathbf{r}, z)
\right]
\psi_{\mathrm{full}}(\mathbf{r}, z)
=
E \psi_{\mathrm{full}}(\mathbf{r}, z).
$$ (eq-time-independent)

Far from the sample $V = 0$ and the electron is a plane wave with wavelength $\lambda$, which sets the energy term to $E = h^2 / (2 m \lambda^2)$. Multiplying Equation [](#eq-time-independent) by $-2 m/\hbar^2$ and moving all terms to the left side, the two constants become

$$
\begin{aligned}
\frac{2 m E}{\hbar^2} &= \frac{4 \pi^2}{\lambda^2}, \\[0.5em]
\frac{2 m e}{\hbar^2} &= \frac{4 \pi \sigma}{\lambda},
\end{aligned}
$$

where $\sigma = 2 \pi m e \lambda / h^2$ is the interaction constant. This gives

$$
\nabla^2 \psi_{\mathrm{full}}(\mathbf{r}, z)
+ \frac{4 \pi^2}{\lambda^2} \psi_{\mathrm{full}}(\mathbf{r}, z)
+ \frac{4 \pi \sigma}{\lambda} V(\mathbf{r}, z) \psi_{\mathrm{full}}(\mathbf{r}, z)
= 0.
$$ (eq-helmholtz)

This equation also holds for relativistic electrons if we use the relativistic wavelength and mass from Equations [](#eq-relativistic-wavelength) and [](#eq-relativistic-mass), neglecting spin and a very small term which scales as $V^2$ [@doi:10.1143/JPSJ.16.2226].

### Equation with backscattered electrons

Fast electrons travel mostly along the beam direction $z$. We can therefore factor out the rapidly oscillating plane wave

$$
\psi_{\mathrm{full}}(\mathbf{r}, z) = \psi(\mathbf{r}, z) e^{2 \pi i z / \lambda},
$$ (eq-fast-wave)

leaving the slowly varying component $\psi(\mathbf{r}, z)$. The second derivative along $z$ becomes

$$
\frac{\partial^2 \psi_{\mathrm{full}}}{\partial z^2}
=
\left[
\frac{\partial^2 \psi}{\partial z^2}
+ \frac{4 \pi i}{\lambda} \frac{\partial \psi}{\partial z}
- \frac{4 \pi^2}{\lambda^2} \psi
\right]
e^{2 \pi i z / \lambda}.
$$

Substituting this expression into Equation [](#eq-helmholtz), the last term cancels and we obtain

$$
\frac{\partial^2 \psi}{\partial z^2}
+ \frac{4 \pi i}{\lambda} \frac{\partial \psi}{\partial z}
+ \nabla_{xy}^2 \psi
+ \frac{4 \pi \sigma}{\lambda} V(\mathbf{r}, z) \psi
= 0.
$$ (eq-schrodinger-backscatter)

This step is exact. Equation [](#eq-schrodinger-backscatter) is second order in $z$ and has solutions which travel in both directions, so it includes the backscattered electrons. In this form, a plane wave traveling backwards is $\psi = e^{-4 \pi i z / \lambda}$, which varies rapidly along $z$.

### Paraxial approximation

If the electrons are scattered only to small angles in the forward direction, $\psi$ changes very little over one wavelength along $z$ and

$$
\left| \frac{\partial^2 \psi}{\partial z^2} \right|
\ll
\left| \frac{4 \pi}{\lambda} \frac{\partial \psi}{\partial z} \right|.
$$

Dropping the second derivative removes the backscattered electrons. Solving Equation [](#eq-schrodinger-backscatter) for the first derivative then gives

$$
\begin{aligned}
\frac{\partial \psi}{\partial z}
&= -\frac{\lambda}{4 \pi i}
\left[
\nabla_{xy}^2 + \frac{4 \pi \sigma}{\lambda} V(\mathbf{r}, z)
\right] \psi \\[0.5em]
&= \left[
\frac{i \lambda}{4 \pi} \nabla_{xy}^2 + i \sigma V(\mathbf{r}, z)
\right] \psi,
\end{aligned}
$$

which is the paraxial equation, Equation [](#eq-paraxial). The first term describes how the wave spreads out as it propagates, and the second term describes the phase shift from the sample potential. The [multislice method](../simulation/multislice.md) solves this equation numerically by alternating between these terms.

The paraxial equation replaces spherical wavefronts with parabolic ones. For an electron traveling at an angle $\alpha$ from the optic axis, the phase error after a distance $z$ is approximately $\pi z \alpha^4 / (4 \lambda)$, or 0.25 rad for a 100 nm thick sample at 300 kV and $\alpha = 50$ mrad.

% Spherical waves, commented out: the integral could go in elastic scattering, the paraxial form in multislice.
%
% ### Spherical waves
%
% In free space, one solution of Equation [](#eq-helmholtz) is a plane wave $e^{2 \pi i z / \lambda}$. Another is an outgoing spherical wave
%
% $$
% \psi_{\mathrm{full}}(\mathbf{r}, z) = \frac{e^{2 \pi i R / \lambda}}{R},
% $$ (eq-spherical-wave)
%
% where $R = \sqrt{x^2 + y^2 + z^2}$ is the 3D distance from the point where the wave is emitted, which we place at the origin. When a plane wave is incident on a sample, we can write the exact solution as the sum of the incident wave and spherical waves emitted from every position $(\mathbf{r}', z')$ where the potential is nonzero [@doi:10.1103/PhysRev.79.469]:
%
% $$
% \begin{aligned}
% \psi_{\mathrm{full}}(\mathbf{r}, z)
% &= e^{2 \pi i z / \lambda} \\[0.5em]
% &\quad + \frac{\sigma}{\lambda}
% \int V(\mathbf{r}', z') \psi_{\mathrm{full}}(\mathbf{r}', z')
% \frac{e^{2 \pi i R' / \lambda}}{R'}
% \, d^2 \mathbf{r}' \, dz',
% \end{aligned}
% $$ (eq-scattering-integral)
%
% where $R' = \sqrt{|\mathbf{r} - \mathbf{r}'|^2 + (z - z')^2}$ is the 3D distance between the two positions. The spherical waves travel in all directions, including back towards the source. Because $\psi_{\mathrm{full}}$ also appears inside the integral, this expression includes electrons which scatter more than once.
%
% The spherical wave in Equation [](#eq-spherical-wave) has a paraxial form. Close to the optic axis $R \approx z + |\mathbf{r}|^2 / (2 z)$, and after factoring out the fast plane wave we are left with
%
% $$
% \psi(\mathbf{r}, z) = \frac{1}{z} \exp \left[ \frac{i \pi |\mathbf{r}|^2}{\lambda z} \right],
% $$ (eq-paraxial-spherical-wave)
%
% which is an exact solution of Equation [](#eq-paraxial) in free space. For an electron traveling at an angle $\alpha$ from the optic axis, the phase error of this approximation after a distance $z$ is approximately $\pi z \alpha^4 / (4 \lambda)$. This error is 0.25 rad for a 100 nm thick sample at 300 kV and $\alpha = 50$ mrad.

(sec-appendix-electrons-in-column)=
## Appendix B: Electrons in the column

### Current density and time of flight

A beam with $n$ electrons per unit volume traveling at velocity $v$ has a current density $J = e n v$. Integrating over the cross-sectional area $A$ of a uniform beam gives the beam current

$$
\begin{aligned}
I
&= J A \\[0.5em]
&= e n v A.
\end{aligned}
$$ (eq-beam-current)

The beam therefore contains $n A = I / (e v)$ electrons per unit length. This number does not change when lenses focus or spread the beam. The average distance between electrons is

$$
d = \frac{e v}{I}.
$$ (eq-electron-spacing)

An electron travels through a column of length $L$ in a time $t = L / v$, where the velocity follows from the relativistic mass in Equation [](#eq-relativistic-mass):

$$
\begin{aligned}
v
&= c \sqrt{1 - \frac{1}{\gamma^2}} \\[0.5em]
&= c \sqrt{1 - \left(1 + \frac{e U}{m_0 c^2}\right)^{-2}}.
\end{aligned}
$$ (eq-electron-velocity)

The average number of electrons in the column is the number emitted per second $I / e$ multiplied by the time of flight:

$$
\begin{aligned}
N
&= \frac{I}{e} t \\[0.5em]
&= \frac{I L}{e v}.
\end{aligned}
$$ (eq-electrons-in-column)

### Typical values

[](#tab-electrons-in-column) lists these values for $L = 2$ m, where $I$ is the current which reaches the sample. We neglect the time needed to accelerate the electrons.

:::{table} Electrons in a 2 m long column.
:label: tab-electrons-in-column

| | Low current | Intermediate current | High current |
| :--- | ---: | ---: | ---: |
| Accelerating voltage $U$ | 300 kV | 80 kV | 20 kV |
| Beam current $I$ | 50 pA | 200 pA | 2 nA |
| Velocity $v / c$ | 0.777 | 0.502 | 0.272 |
| Time of flight $t$ | 8.6 ns | 13.3 ns | 24.5 ns |
| Electrons in the column $N$ | 2.7 | 17 | 310 |
| Average spacing $d$ | 75 cm | 12 cm | 6.5 mm |
:::

The column contains less than one electron on average only for currents below 19 pA at 300 kV. However, the more useful comparison is between the electron spacing and the length of each wavefunction, which is roughly the [coherence length](../microscope/coherence.md) $h v / \Delta E$, where $\Delta E$ is the energy spread of the source. For $\Delta E = 1$ eV, this length is 0.96 μm at 300 kV and 0.34 μm at 20 kV. Even at high current, the spacing is almost 20,000 times larger than the wavefunction length, so the interference we observe in TEM comes from single electrons.

% TODO: maybe an interactive calculator for the number of electrons in the column
