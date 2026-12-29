---
title: Electron waves
subtitle: Chapter 1.2
numbering:
  enumerator: "1.2.%s"
---

:::{anywidget} ../../widgets/qr-code/widget.js
{"name": "electrons-as-waves"}
:::

You have probably heard of [wave-particle duality](wiki:Wave–particle_duality) before [@doi:10.1051/anphys/192510030022]. This is a concept from quantum mechanics that states that all of the fundamental building blocks of reality like photons, electrons, atoms, and even you yourself (!) exhibit "wave-like" behavior.

What does wave-like mean? When we say this, we refer to the fact that in reality, no object is ever located at a single infinitely sharp position. Rather, all objects "spread out" over space, i.e., they become delocalized. This is also the case for [momentum](wiki:Uncertainty_principle): no real object ever has a single precise value for its velocity. [](#fig-electron-emission-detection) shows the probability of finding an electron along a line at six different times. The wavefunction leaves the source and spreads out, part of it passes through a sample, and it interferes with itself on the way to the detector.

::::{figure}
:label: fig-electron-emission-detection
:no-subfigures:

:::{image} ../../assets/figures/electron-wavefunction-light.svg
:alt: Sketch of the probability profile of an electron at six times. The profile leaves the source, a sharp tip, as a single peak, widens, passes three atoms which cover its upper half, and breaks up into several peaks before a pixelated detector. Five traces beside the detector each show one electron as a sharp spike at a single position.
:class: msc-wip msc-wip-light
:width: 100%
:::
:::{image} ../../assets/figures/electron-wavefunction-dark.svg
:alt: Sketch of the probability profile of an electron at six times. The profile leaves the source, a sharp tip, as a single peak, widens, passes three atoms which cover its upper half, and breaks up into several peaks before a pixelated detector. Five traces beside the detector each show one electron as a sharp spike at a single position.
:class: msc-wip msc-wip-dark
:width: 100%
:::

Evolution of a free electron wavefunction from emission to detection.
::::

However, make no mistake: free electrons are discrete particles! They are true "quanta," single excitations of the [electron field](wiki:Quantum_field_theory). This is why, when we measure electrons on a detector, we pick up sharp single positions (spikes) spread out at most over a few adjacent pixels [@doi:10.1119/1.16104]. The traces on the right of [](#fig-electron-emission-detection) show five electrons measured one at a time, each at a single position. We will never measure 0.5 of an electron on a [counting detector](../detectors/electron-counting.md). If the detector is thin enough that an incoming electron passes through it, the electron will still be counted once, but will deposit only part of its energy.

In TEM, the wave-like behavior of electrons is very important. It allows for phase contrast imaging, where constructive and destructive [interference](wiki:Wave_interference) effects change the probability of measuring electrons at a given position or momentum. To calculate these probabilities, we use quantum mechanics (QM), specifically the [Schrödinger equation](wiki:Schrödinger_equation) [@doi:10.1103/PhysRev.28.1049]. Note that since we are not (typically) concerned with the spin of individual free electrons, we can skip using the more accurate and complex [Dirac equation](wiki:Dirac_equation) [@doi:10.1098/rspa.1928.0023].

The Schrödinger equation describes how a [wavefunction](wiki:Wave_function) $\psi$ evolves over space and time:

$$
i \hbar \frac{\partial \psi}{\partial t}
=
\hat{H} \psi,
$$

where $i$ is the imaginary unit, $\hbar$ is the reduced [Planck constant](wiki:Planck_constant), $t$ is time, and $\hat{H}$ is the [Hamiltonian](wiki:Hamiltonian_(quantum_mechanics)). Most of this expression is quite straightforward, but all of the real physics is contained in the Hamiltonian, i.e., the total-energy operator of a quantum mechanical system. The Hamiltonian operator is important for two reasons:

1. Its [eigenvalues](wiki:Eigenvalues_and_eigenvectors) give the allowed energies of the system,

and more importantly for our purposes,

2. it is the generator of the time evolution of the QM wavefunction.

In general, the Hamiltonian contains two components for free particles: the potential energy operator, set by the local electrostatic potential $V$ for charged particles like electrons, and the kinetic energy operator, which scales as the square of the momentum. These operators are defined as:

$$
\hat{H}
=
\hat{T} + \hat{V}
=
\frac{\hat{\mathbf{p}}^2}{2m} + \hat{V}
=
-\frac{\hbar^2}{2m} \nabla^2 - e V(\mathbf{r}, t),
$$

where $\hat{T}$ is the kinetic energy operator, $\hat{V}$ is the potential energy operator, $\hat{\mathbf{p}} = -i \hbar \nabla$ is the [momentum operator](wiki:Momentum_operator), $m$ is the electron mass, $e$ is the elementary charge, and $\mathbf{r}$ is the position.


We can make several simplifying assumptions

1. We can remove the "fast moving" component of the electron wave, and only concern ourself with the slowly varying component.
2. The potential is constant while the electron is passing though.
3. The wavefunction changes only slowly along the optic axis, so we can drop the second order operator.
4. We will include relativistic effects only by changing the wavelength and effective electron mass.


With these assumptions, we obtain the paraxial, time-independent Schrödinger equation for fast electrons [@doi:10.1007/978-3-030-33260-0]:

$$
\frac{\partial}{\partial z} \psi(\mathbf{r})
=
\left[
\frac{i \lambda}{4 \pi} \nabla_{xy}^2
+ i \sigma V(\mathbf{r})
\right]
\psi(\mathbf{r}),
$$

where $z$ is the beam direction, $\lambda$ is the relativistic electron wavelength, $\nabla_{xy}^2 = \partial^2 / \partial x^2 + \partial^2 / \partial y^2$, and $\sigma = 2 \pi m e \lambda / h^2$ is the interaction constant, with $m$ now the relativistic electron mass and $h$ the Planck constant.


