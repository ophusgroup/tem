---
title: Multislice
subtitle: Chapter 3.4
numbering:
  enumerator: "3.4.%s"
---


## Paraxial Schrödinger Equation

Our starting point for all TEM scattering simulations is Equation [](#eq-paraxial), which contains two operators which act on the electron wavefunction $\psi(\mathbf{r}, z)$, given by the transmission operator

$$
i \sigma V(\mathbf{r}, z),
$$ (eq-transmission-term)

and the propagation operator

$$
\frac{i \lambda}{4 \pi} \nabla_{xy}^2.
$$ (eq-propagation-term)

Because these operators do not [commute](wiki:Commutator), we cannot solve this PDE analytically. We solve it by using a split-step numerical approach [@doi:10.1137/0705041; @doi:10.1007/BF00896333], where we treat each operator separately, alternating between them as the wavefunction progresses through the sample. We call this the "Multislice method," where we divide the sample into thin slices perpendicular to the electron beam [@doi:10.1107/S0365110X57002194].

The multislice method is by a huge margin the most popular technique for simulating electron scattering. Williams and Carter called it "a very elegant form of brute force" [@doi:10.1007/978-0-387-76501-3]. As we will see, by decreasing the slice thickness, we can improve our solution accuracy of Equation [](#eq-paraxial) as much as we would like.

However, we should also remember that Equation [](#eq-paraxial) is itself an approximation. It neglects backscattered electrons, and it is less accurate for very high scattering angles and low accelerating voltages. It also assumes that the potential does not change while the electron passes through the sample, and that the electron does not lose any energy. Using thinner slices does not reduce any of these errors.


## The Transmission Operator

This operator describes the QM evolution of the electron wavefunction as it passes through a sample's electrostatic potential as discussed in [Atoms and potentials](atoms-and-potentials.md). By neglecting the operator in Equation [](#eq-propagation-term), we can simplify Equation [](#eq-paraxial) to

$$
\frac{\partial}{\partial z} \psi(\mathbf{r}, z)
=
i \sigma V(\mathbf{r}, z)
\psi(\mathbf{r}, z).
$$ (eq-transmission-only)

Following Kirkland [@doi:10.1007/978-3-030-33260-0] and Goodman and Moodie [@doi:10.1107/S056773947400057X], this expression has the formal solution

$$
\psi(\mathbf{r}, z + \Delta z)
=
\exp \left[
i \sigma \int_{z}^{z + \Delta z} V(\mathbf{r}, z') \, dz'
\right]
\psi(\mathbf{r}, z).
$$ (eq-transmission-formal)

The range of $z$ to $z + \Delta z$ covers one "slice" of our sample potential. Because $V(\mathbf{r}, z)$ can be arbitrarily complex, this expression seems difficult to solve. However, we can simplify this expression by taking the limit of $\Delta z \to 0$. If we assume the slice is infinitely thin, we can solve it giving

$$
\psi(\mathbf{r}, z + \Delta z)
=
\exp \left[
i \sigma v_n(\mathbf{r})
\right]
\psi(\mathbf{r}, z),
$$ (eq-transmission-slice)

where $v_n(\mathbf{r})$ is the projected potential of slice $n$, given by Equation [](#eq-projected-slice).

This expression shows that a sample acts on the electron beam by changing only the phase of its wavefunction. Atoms are a "phase grating," and the physics here are essentially the same as when photons travel through materials with differing indices of refraction. However, photons slow down inside a material such as glass, while electrons are attracted by the positive potential of the atoms and speed up. The electron wavelength is therefore slightly shorter inside the sample, equivalent to an index of refraction slightly above 1, and the phase of the wave advances relative to a wave traveling through vacuum. For copper at 300 kV, the average index of refraction is approximately $1 + 5 \times 10^{-5}$.

[](#fig-multislice-transmission) shows a plane wave before and after a single plane of aluminum, copper, or gold atoms. The amplitude does not change. The phase shift at the center of each atom is approximately 0.3 radians for aluminum, 0.5 radians for copper, and 1.2 radians for gold.

::::{figure}
:label: fig-multislice-transmission

:::{anywidget} ../../widgets/wave-simulation/widget.js
{"scene": "transmission"}
:::

Transmission of a plane wave through one plane of aluminum, copper, and gold atoms at 300 kV.
::::

Also you should remember that in QM, phase is not directly observable! This is why we need to introduce aberrations, phase plates, or apertures to produce meaningful contrast. [Phase contrast and CTF](../tem-imaging/contrast-transfer-function.md) discusses this concept in more detail. We also can see from this analysis that atoms don't actually produce "amplitude contrast." What we call amplitude contrast in TEM is when electrons scatter to angles beyond the range of our detector (or even backscatter).

The main limitation of this approach is that the wave does not spread out inside the slice. For example, an electron scattered to 50 mrad moves sideways by 0.1 Å while passing through a 2 Å thick slice, and Equation [](#eq-transmission-slice) neglects this motion. We also lose all information about where the atoms are located along $z$ inside each slice. Both of these errors become smaller for thinner slices, as described in [Simulation accuracy](simulation-accuracy.md). Finally, because $V(\mathbf{r}, z)$ is real, no electrons are absorbed and no energy is lost. Inelastic scattering must be added separately, as described in [Spectroscopy simulation](spectroscopy-simulation.md).



## The Propagation Operator

We take a similar tack to solve the second operator of Equation [](#eq-paraxial), where we assume $V(\mathbf{r}, z) = 0$. This gives

$$
\frac{\partial}{\partial z} \psi(\mathbf{r}, z)
=
\frac{i \lambda}{4 \pi} \nabla_{xy}^2
\psi(\mathbf{r}, z).
$$ (eq-propagation-only)

The derivatives in $\nabla_{xy}^2$ mix neighboring positions of the wave, and therefore we cannot solve this expression separately at each position $\mathbf{r}$. However, we can remove these derivatives by taking the 2D Fourier transform of both sides. Each derivative $\partial / \partial x$ becomes a multiplication by $2 \pi i k_x$, and each $\partial / \partial y$ becomes a multiplication by $2 \pi i k_y$, giving

$$
\begin{aligned}
\frac{\partial}{\partial z} \Psi(\mathbf{k}, z)
&=
\frac{i \lambda}{4 \pi}
\left[
(2 \pi i k_x)^2 + (2 \pi i k_y)^2
\right]
\Psi(\mathbf{k}, z) \\[0.5em]
&=
-i \pi \lambda |\mathbf{k}|^2
\Psi(\mathbf{k}, z),
\end{aligned}
$$ (eq-propagation-reciprocal)

where $\mathbf{k} = (k_x, k_y)$ is the spatial frequency and $\Psi(\mathbf{k}, z) = \mathcal{F}_{\mathbf{r} \rightarrow \mathbf{k}} \left\{ \psi(\mathbf{r}, z) \right\}$. This expression has the same form as Equation [](#eq-transmission-only), and therefore it has the same kind of solution

$$
\Psi(\mathbf{k}, z + \Delta z)
=
\exp \left(
-i \pi \lambda \Delta z |\mathbf{k}|^2
\right)
\Psi(\mathbf{k}, z).
$$ (eq-propagation-solution)

The propagation operator changes only the phase of the wavefunction in reciprocal space, in the same way that the transmission operator changes only the phase in real space. Each spatial frequency $\mathbf{k}$ is a plane wave tilted by an angle $\alpha \approx \lambda |\mathbf{k}|$. The phase of a tilted wave advances more slowly along $z$, which gives the negative sign. Equation [](#eq-propagation-solution) is an exact solution of Equation [](#eq-propagation-only) for any distance $\Delta z$. To get the wave in real space, we take the inverse Fourier transform

$$
\begin{aligned}
&\psi(\mathbf{r}, z + \Delta z) \\[0.5em]
&\quad =
\mathcal{F}_{\mathbf{k} \rightarrow \mathbf{r}} \left\{
\exp \left(
-i \pi \lambda \Delta z |\mathbf{k}|^2
\right)
\mathcal{F}_{\mathbf{r} \rightarrow \mathbf{k}} \left\{
\psi(\mathbf{r}, z)
\right\}
\right\}.
\end{aligned}
$$ (eq-propagation-real)

[](#fig-multislice-propagation) shows three waves traveling through free space. A plane wave parallel to the optic axis contains only $\mathbf{k} = 0$, and does not change. However, when we cut off this wave with an aperture, the sharp edges contain many spatial frequencies. Diffraction from each edge produces fringes, which become wider as the wave propagates. A narrow Gaussian also contains many spatial frequencies, and spreads out as it propagates. The last wave starts with a uniform amplitude and a phase shift similar to that of an atom. Propagation converts some of this phase shift into variations of the amplitude, and the electrons move towards the center of the phase shift. Atoms therefore focus the electron beam in the same way as a small lens.

::::{figure}
:label: fig-multislice-propagation

:::{anywidget} ../../widgets/wave-simulation/widget.js
{"scene": "propagation"}
:::

Propagation of a plane wave through an aperture, a narrow Gaussian, and a plane wave with a phase shift at 300 kV.
::::


## The Multislice Method

In a real sample, transmission and propagation happen at the same time. [](#fig-multislice-continuous) shows a plane wave passing through a gold crystal, calculated using the continuous 3D potential of the atoms and extremely thin steps. The phase of the wave increases gradually as it passes through each atom. At the same time, the electrons are focused towards the atoms, and the amplitude increases along each column.

::::{figure}
:label: fig-multislice-continuous

:::{anywidget} ../../widgets/wave-simulation/widget.js
{"scene": "continuous"}
:::

Plane wave passing through the 3D potential of Au [100] at 300 kV.
::::

In practice, we divide the sample into slices which are typically 1 to 2 Å thick, and project the potential inside each slice onto a single plane. We then alternate between two steps:

1. Transmit the wave $\psi_n(\mathbf{r})$ through slice $n$, by multiplying it by $\exp \left[ i \sigma v_n(\mathbf{r}) \right]$.

2. Propagate the wave to the next slice over a distance $\Delta z$, by multiplying its Fourier transform by $\exp \left( -i \pi \lambda \Delta z |\mathbf{k}|^2 \right)$.

Combining Equations [](#eq-transmission-slice) and [](#eq-propagation-real), the wave which enters the next slice is given by

$$
\begin{aligned}
&\psi_{n+1}(\mathbf{r}) \\[0.5em]
&\quad =
\mathcal{F}_{\mathbf{k} \rightarrow \mathbf{r}} \left\{
\exp \left( -i \pi \lambda \Delta z |\mathbf{k}|^2 \right)
\right. \\[0.5em]
&\quad \qquad \left.
\mathcal{F}_{\mathbf{r} \rightarrow \mathbf{k}} \left\{
\exp \left[ i \sigma v_n(\mathbf{r}) \right]
\psi_n(\mathbf{r})
\right\}
\right\}.
\end{aligned}
$$ (eq-multislice-step)

We repeat these two steps until the wave has passed through the whole sample. [](#fig-multislice-sliced) shows the same gold crystal divided into 2 Å thick slices, with one plane of atoms in each slice. The wave now jumps through each slice, where only its phase changes, and then jumps through empty space to the next slice. At the bottom of this sample, the waves from the two calculations differ by only 0.2%.

::::{figure}
:label: fig-multislice-sliced

:::{anywidget} ../../widgets/wave-simulation/widget.js
{"scene": "sliced"}
:::

Multislice simulation of a plane wave passing through Au [100] at 300 kV, using 2 Å thick slices.
::::

Each slice requires only two multiplications and two Fourier transforms. These can be calculated very quickly using the fast Fourier transform (FFT) algorithm [@doi:10.1107/S0567739477001879]. Multiple scattering is included automatically, because electrons scattered by one slice can scatter again from all of the following slices. We discuss how to choose the slice thickness in [Simulation accuracy](simulation-accuracy.md).
