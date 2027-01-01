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

The multislice method is by a huge margin the most popular technique for simulating electron scattering. Williams and Carter called it "a very elegant form of brute force" [@doi:10.1007/978-0-387-76501-3]. As we will see, by decreasing the slice thickness, we can improve our solution accuracy of Equation [](#eq-paraxial) as much as we would like. The main alternative is the [Bloch wave](bloch-waves.md) method, which is often more efficient for perfect crystals with small unit cells.

However, we should also remember that Equation [](#eq-paraxial) is itself an approximation. Using thinner slices does not reduce the errors of this equation, which we discuss in [Limitations](#sec-multislice-limitations).


### The Transmission Operator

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

This expression shows that a sample acts on the electron beam by changing only the phase of its wavefunction. Atoms are a "phase grating," and the physics here are essentially the same as when photons travel through materials with differing indices of refraction. However, photons slow down inside a material such as glass, while electrons are attracted by the positive potential of the atoms and speed up. The electron wavelength is therefore slightly shorter inside the sample, equivalent to an index of refraction slightly above 1, and the phase of the wave advances relative to a wave traveling through vacuum. For copper at 300 kV, the average index of refraction is approximately $1 + 5 \times {10}^{-5}$.

[](#fig-multislice-transmission) shows a 300 kV plane wave before and after a single plane of aluminum, copper, or gold atoms. The amplitude does not change. The phase shift at the center of each atom is approximately 0.3 radians for aluminum, 0.5 radians for copper, and 1.2 radians for gold.

::::{figure}
:label: fig-multislice-transmission

:::{anywidget} ../../widgets/wave-simulation/widget.js
{"scene": "transmission"}
:::

Transmission of a plane wave through Al, Cu, and Au atoms.
::::

Also you should remember that in QM, phase is not directly observable! This is why we need to introduce aberrations, phase plates, or apertures to produce meaningful contrast [@doi:10.1063/1.1698233; @doi:10.1073/pnas.1418377111]. [Phase contrast and CTF](../tem-imaging/contrast-transfer-function.md) discusses this concept in more detail. We also can see from this analysis that atoms don't actually produce "amplitude contrast." What we call amplitude contrast in TEM is when electrons scatter to angles beyond the range of our detector (or even backscatter).

[](#fig-multislice-transmission-images) shows the same three planes of atoms as images in $x$ and $y$, viewed along the beam direction. Each atom appears as a small bright spot in the phase, and heavier elements produce larger phase shifts. The intensity $|\psi(\mathbf{r}, z)|^2$ is the same everywhere, and thus a detector placed directly behind the atoms would not see them.

::::{figure}
:label: fig-multislice-transmission-images

:::{anywidget} ../../widgets/wave-simulation/widget.js
{"scene": "transmission-images"}
:::

Phase shift and intensity of a plane wave after one plane of Al, Cu, and Au atoms.
::::

The main limitation of this approach is that the wave does not spread out inside the slice. For example, an electron scattered to 50 mrad moves sideways by 0.1 Å while passing through a 2 Å thick slice, and Equation [](#eq-transmission-slice) neglects this motion. We also lose all information about where the atoms are located along $z$ inside each slice. Both of these errors become smaller for thinner slices, as described in [Simulation accuracy](simulation-accuracy.md). Finally, because $V(\mathbf{r}, z)$ is real, no electrons are absorbed and no energy is lost. Inelastic scattering must be added separately, as described in [Spectroscopy simulation](spectroscopy-simulation.md).



### The Propagation Operator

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

[](#fig-multislice-propagation) shows three 300 kV waves traveling through free space. A plane wave parallel to the optic axis contains only $\mathbf{k} = 0$, and does not change. However, when we cut off this wave with an aperture, the sharp edges contain many spatial frequencies. Diffraction from each edge produces fringes, which become wider as the wave propagates. A narrow Gaussian also contains many spatial frequencies, and spreads out as it propagates. The last wave starts with a uniform amplitude and a phase shift similar to that of an atom. Propagation converts some of this phase shift into variations of the amplitude, and the electrons move towards the center of the phase shift. Atoms therefore focus the electron beam in the same way as a small lens.

::::{figure}
:label: fig-multislice-propagation

:::{anywidget} ../../widgets/wave-simulation/widget.js
{"scene": "propagation"}
:::

Free space propagation of three waves.
::::

This is a very useful result, because it means that free space propagation can make a phase shift visible. We cannot measure the phase of the wave directly behind an atom, but after some distance the phase shift has changed the intensity. Defocusing a TEM image uses the same effect.

[](#fig-multislice-propagation-images) shows the intensity in $x$ and $y$ at different distances behind a round aperture, a single gold atom, and a plane of gold atoms. At a distance of zero, the atoms are invisible. After only a few Å each atom becomes a bright spot, which is then surrounded by rings called Fresnel fringes. These fringes become wider with increasing distance. Behind the plane of atoms, the fringes from neighboring atoms overlap and interfere, and the image becomes more complicated.

::::{figure}
:label: fig-multislice-propagation-images

:::{anywidget} ../../widgets/wave-simulation/widget.js
{"scene": "propagation-images"}
:::

Intensity behind an aperture, a Au atom, and a plane of Au atoms.
::::


## The Multislice Method

In a real sample, transmission and propagation happen at the same time. [](#fig-multislice-continuous) shows a plane wave passing through a gold crystal at 300 kV, calculated using the continuous 3D potential of the atoms and extremely thin steps. The phase of the wave increases gradually as it passes through each atom. At the same time, the electrons are focused towards the atoms, and the amplitude increases along each column.

::::{figure}
:label: fig-multislice-continuous

:::{anywidget} ../../widgets/wave-simulation/widget.js
{"scene": "continuous"}
:::

Plane wave passing through Au [100].
::::

However using such extremely thin slices increases the computational burden dramatically, without meaningfully improving the accuracy. In practice, we divide the sample into slices which are typically 1 to 2 Å thick [@doi:10.12688/openreseurope.13015.2; @doi:10.1186/s40679-017-0046-1], and project the potential inside each slice onto a single plane. We then alternate between two steps:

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

We repeat these two steps until the wave has passed through the whole sample. [](#fig-multislice-sliced) shows the same gold crystal divided into 2 Å thick slices, with one plane of atoms in each slice. Each slice is treated as infinitely thin, and therefore the wave stays in the same place during transmission and only its phase changes. The wave then jumps through empty space to the next slice. At the bottom of this sample, the waves from the two calculations differ by only 0.2%.

::::{figure}
:label: fig-multislice-sliced

:::{anywidget} ../../widgets/wave-simulation/widget.js
{"scene": "sliced"}
:::

Multislice simulation of Au [100].
::::

Each slice requires only two multiplications and two Fourier transforms. These can be calculated very quickly using the fast Fourier transform (FFT) algorithm [@doi:10.1107/S0567739477001879]. Multiple scattering is included automatically, because electrons scattered by one slice can scatter again from all of the following slices. We discuss how to choose the slice thickness in [Simulation accuracy](simulation-accuracy.md).

The calculation time is set mostly by the Fourier transforms. For a wave with $N$ pixels, each FFT requires a time proportional to $N \log N$. The total time is therefore proportional to $N \log N$ multiplied by the number of slices and the number of initial waves. For example, a wave with 1024 × 1024 pixels passing through 10 nm of gold with 2 Å thick slices requires approximately 1.5 seconds on a laptop. One HRTEM image needs only a single initial wave, while STEM needs one for every probe position. We discuss this calculation time in [STEM simulation](simulating-stem-images.md).

The atoms in a crystal are often aligned along the beam direction. [](#fig-multislice-columns) shows a plane wave passing through single columns of aluminum, copper, and gold atoms. Each atom acts like a small lens, and the electrons are focused onto the column. The amplitude then rises and falls with depth, because the electrons repeatedly scatter away from the column and are focused back onto the column by the lensing effect. We call this effect "channeling." It happens over a shorter distance for heavier elements [@VanDyck_OpdeBeeck_1996; @doi:10.1016/j.ultramic.2006.04.031]. Channeling can also be described using [Bloch waves](bloch-waves.md), where the change with depth is due to interference between a small number of waves.

::::{figure}
:label: fig-multislice-columns

:::{anywidget} ../../widgets/wave-simulation/widget.js
{"scene": "columns"}
:::

Channeling along Al, Cu, and Au columns.
::::


### Example Calculation

This Python example calculates the wave passing through 10 nm of Au [100] at 300 kV. We use abTEM [@doi:10.12688/openreseurope.13015.2] only to calculate the two potential slices of the unit cell. The multislice calculation uses only NumPy.

```python
import abtem
import matplotlib.pyplot as plt
import numpy as np
from abtem.core.energy import energy2sigma, energy2wavelength
from ase.build import bulk

# two potential slices of Au [100] in V Å, one atomic plane in each
gold = bulk("Au", a=4.08, cubic=True)
gold.translate([0, 0, 1.02])
potential = abtem.Potential(gold, gpts=128, slice_thickness=2.04)
v = potential.build().compute().array

# spatial frequencies in 1/Å
k = np.fft.fftfreq(128, d=4.08 / 128)
k2 = k[:, None] ** 2 + k**2

# transmission and propagation operators at 300 kV
wavelength, sigma = energy2wavelength(300e3), energy2sigma(300e3)
transmit = np.exp(1j * sigma * v)
propagate = np.exp(-1j * np.pi * wavelength * 2.04 * k2)

# limit both operators to 2/3 of the maximum frequency
limit = k2 < (2 / 3 * k.max()) ** 2
transmit = np.fft.ifft2(np.fft.fft2(transmit) * limit)
propagate = propagate * limit

# plane wave passing through 24 unit cells, or 9.8 nm
psi = np.ones((128, 128), dtype=complex)
waves = []
for cell in range(24):
    for t in transmit:
        psi = np.fft.ifft2(propagate * np.fft.fft2(t * psi))
    waves.append(psi)

# plot the amplitude after 2.4, 4.9, 7.3, and 9.8 nm
fig, axes = plt.subplots(1, 4)
for ax, n in zip(axes, (6, 12, 18, 24)):
    image = np.tile(np.abs(waves[n - 1]), (2, 2))
    ax.imshow(image, cmap="gray", vmin=0, vmax=3.5)
    ax.set_title(f"{n * 0.408:.1f} nm")
```

The `for t in transmit` loop is the entire multislice method, given by Equation [](#eq-multislice-step). We can use the same two slices for every unit cell, because the crystal is periodic along the beam direction. We have also removed the highest spatial frequencies from both operators, in order to prevent the aliasing errors described in [Simulation accuracy](simulation-accuracy.md).

[](#fig-multislice-example) shows the output of this example. The electrons are focused onto the atomic columns, and the amplitude of each column changes with depth due to channeling. The multislice loop requires less than 0.1 seconds, and the exit wave is within 0.3% of the multislice calculation built into abTEM.

::::{figure}
:label: fig-multislice-example
:no-subfigures:

:::{image} ../../widgets/multislice-figures/example-amplitude-light.svg
:alt: Four grayscale images of the wave amplitude in gold at depths of 2.4, 4.9, 7.3, and 9.8 nanometers. Each atomic column is a bright spot, and the brightness and shape of these spots change with depth.
:class: msc-wip msc-wip-light
:width: 100%
:::

:::{image} ../../widgets/multislice-figures/example-amplitude-dark.svg
:alt: Four grayscale images of the wave amplitude in gold at depths of 2.4, 4.9, 7.3, and 9.8 nanometers. Each atomic column is a bright spot, and the brightness and shape of these spots change with depth.
:class: msc-wip msc-wip-dark
:width: 100%
:::

Amplitude of the electron wave at four depths in Au [100].
::::


### Tilted Samples

Real samples are almost never perfectly aligned to the electron beam. Even a small tilt can have a large effect. For a 10 nm thick sample tilted by 1°, the top and bottom atoms of each column are separated by 1.7 Å perpendicular to the beam, and therefore the channeling is weaker. [](#fig-multislice-tilt) shows three methods for including sample tilt, for a tilt of 4°. The solid lines are the sample axis, and the dashed arrows are the electron beam. The angle between them is the same for all three methods.

::::{figure}
:label: fig-multislice-tilt

:::{anywidget} ../../widgets/wave-simulation/widget.js
{"scene": "tilt"}
:::

Three methods for simulating Au tilted by 4° from [100].
::::

**Tilted propagator.** Tilting the sample is equivalent to tilting the beam in the opposite direction. We can therefore keep the same potential slices, and shift the wave sideways each time it propagates to the next slice. For a beam tilted by the angles $\theta_x$ and $\theta_y$ relative to the crystal, the propagation operator becomes

$$
\exp \left[
-i \pi \lambda \Delta z |\mathbf{k}|^2
- 2 \pi i \Delta z \,
\mathbf{k} \cdot \mathbf{s}
\right],
$$ (eq-tilted-propagator)

where $\mathbf{s} = (\tan \theta_x, \tan \theta_y)$. The second term shifts the wave by a distance of $\Delta z \, \mathbf{s}$ for each slice. This method requires no additional calculation time, and we can choose any tilt angle because the wave is still periodic. Here we have not included the phase ramp of the tilted beam in $\psi(\mathbf{r}, z)$. The multislice method was derived for a tilted beam in [@doi:10.1107/S0567739482001594].

**Shifted slices.** We can instead keep the beam parallel to the optic axis, and shift each slice of the potential sideways. The slice at depth $z_n$ becomes

$$
v_n(\mathbf{r}) \rightarrow v_n(\mathbf{r} + z_n \mathbf{s}).
$$ (eq-shifted-slices)

This shear of the sample gives the same result as the tilted propagator, except that the exit wave is shifted sideways. However, we now need to calculate a different potential for each slice. The shifts are usually much smaller than one pixel, and should be applied in Fourier space or by moving the atoms before calculating the potential.

**Rotated crystal.** The first two methods are approximations, because they move the atoms only perpendicular to the beam. In a real tilted sample, the atoms on one side also move up and the atoms on the other side move down. The most accurate method is to rotate the 3D coordinates of all atoms, and then divide the rotated sample into new slices perpendicular to the beam. This method is accurate for any tilt angle, but it has two disadvantages. The rotated crystal usually does not fit into a periodic cell, and therefore we need a larger simulation cell, often with vacuum around the sample. The atomic planes are also no longer parallel to the slices, and we need thinner slices or a potential which is integrated in 3D.

We tested all three methods for 10 nm of gold at 300 kV. The exit waves from the first two methods differ by less than 0.01%. Compared to the rotated crystal, the error of both methods is 0.6% for a tilt of 1°, 1% for 2°, 6% for 5°, and 15% for 10°. We recommend using the tilted propagator for tilts up to a few degrees, and rotating the crystal for larger tilts.


### The Exit Wave

After the last slice, we have the complex wavefunction at the bottom surface of the sample, which we call the "exit wave." All of the effects of the lenses and the detector can be calculated from the exit wave, without running the multislice simulation again. If we save the wave after every slice, a single simulation also gives us the exit waves for all smaller sample thicknesses.

The type of experiment is set by the initial wave. For HRTEM and diffraction with parallel illumination we start with a plane wave, described in [HRTEM simulation](simulating-hrtem-images.md). For STEM we start with a converged probe, described in [STEM simulation](simulating-stem-images.md). Each STEM probe position requires a separate multislice simulation, and therefore STEM simulations can be very slow. The [PRISM](prism.md) algorithm was developed to reduce this calculation time [@doi:10.1186/s40679-017-0046-1].


(sec-multislice-limitations)=
### Limitations

The errors of a multislice simulation can be divided into two groups. The first group are numerical errors, which are set by the slice thickness, the pixel size, and the size of the simulation cell. We can make these errors as small as we want by using more computer time, as described in [Simulation accuracy](simulation-accuracy.md). The second group are physical errors, which are caused by the approximations in Equation [](#eq-paraxial) and our model of the sample. The most important ones are:

1. **High scattering angles and low voltages.** The paraxial equation assumes that all electrons travel nearly parallel to the optic axis. For 10 nm of gold, this approximation changes the exit wave by less than 0.1% at 300 kV, 0.3% at 80 kV, and 2% at 20 kV. We can correct this error using the higher order methods in [Appendix A](#sec-appendix-higher-order).

2. **Backscattering.** We only calculate electrons which travel forwards through the sample. For 10 nm of gold at 300 kV, only about 1 in 10,000 electrons are scattered backwards, and therefore we can almost always neglect them. [Appendix B](#sec-appendix-backscattering) describes how to include these electrons [@doi:10.1016/j.ultramic.2015.07.002].

3. **Energy loss.** All scattering in Equation [](#eq-paraxial) is elastic. In a real experiment, some electrons will excite plasmons or core electrons in the sample and lose energy [@doi:10.1088/0034-4885/72/1/016502]. These electrons are especially important for thick samples. We discuss how to include them in [Spectroscopy simulation](spectroscopy-simulation.md) [@doi:10.1016/j.ultramic.2014.10.011].

4. **Thermal motion.** A single multislice simulation assumes that the atoms do not move. This is a good approximation for each individual electron, which needs only about $4 \times {10}^{-17}$ seconds to pass through a 10 nm thick sample at 300 kV. However, the atoms will be in different positions for each electron. We therefore need to average over many simulations with different atomic positions, described in [Frozen phonons](frozen-phonons.md) [@doi:10.1107/S0108767391000375; @doi:10.1016/j.ultramic.2009.01.001].

5. **Spin and magnetic fields.** Equation [](#eq-paraxial) includes only the electrostatic potential and neglects the spin of the electron. This is accurate for nearly all TEM experiments [@doi:10.1016/j.ultramic.2008.08.008], but samples with strong magnetic fields require an additional phase shift [@doi:10.1103/PhysRev.115.485; @doi:10.1103/PhysRevLett.116.127203].

And always remember: our simulations are only as accurate as our potentials! A perfect solution of the Schrödinger equation will still give the wrong answer if our model of the sample is wrong, as discussed in [Atoms and potentials](atoms-and-potentials.md).


(sec-appendix-higher-order)=
## Appendix A: Higher order multislice

There are two different ways to improve the accuracy of the multislice method. We can use a better solution of the paraxial equation, which allows us to use thicker slices. We can also include the terms which were neglected in the paraxial equation, which improves the accuracy at low voltages and high scattering angles.

### Higher order splitting

We first write the two operators of Equation [](#eq-paraxial) as

$$
\begin{aligned}
\hat{A} &= \frac{i \lambda}{4 \pi} \nabla_{xy}^2 \\[0.5em]
\hat{B} &= i \sigma V(\mathbf{r}, z),
\end{aligned}
$$ (eq-multislice-operators)

and assume that $V$ does not change along $z$ inside each slice. The exact solution for one slice is then

$$
\psi(\mathbf{r}, z + \Delta z)
=
e^{\Delta z (\hat{A} + \hat{B})}
\psi(\mathbf{r}, z).
$$ (eq-multislice-exact)

Multislice replaces this exponential with two separate exponentials. We can find the error by expanding both expressions into a Taylor series, which gives

$$
e^{\Delta z \hat{A}} e^{\Delta z \hat{B}}
=
e^{\Delta z (\hat{A} + \hat{B})}
+ \frac{\Delta z^2}{2} \left[ \hat{A}, \hat{B} \right]
+ \mathcal{O}(\Delta z^3),
$$ (eq-multislice-first-order)

where $[\hat{A}, \hat{B}] = \hat{A} \hat{B} - \hat{B} \hat{A}$ is the commutator. The error of each slice scales as $\Delta z^2$. The number of slices scales as $1 / \Delta z$, and thus the error of the whole simulation scales as $\Delta z$. We call this a first order method.

If we instead divide the propagation into two equal steps before and after the transmission, the $\Delta z^2$ terms cancel [@doi:10.1137/0705041] and we get

$$
e^{\Delta z \hat{A} / 2}
e^{\Delta z \hat{B}}
e^{\Delta z \hat{A} / 2}
=
e^{\Delta z (\hat{A} + \hat{B})}
+ \mathcal{O}(\Delta z^3),
$$ (eq-multislice-second-order)

which is a second order method. This improvement is almost free, because the two half steps between neighboring slices can be combined into one full step. The only difference from Equation [](#eq-multislice-step) is a half step at the top and bottom of the sample [@doi:10.1007/978-3-030-33260-0].

We can continue this process to even higher orders. However, above second order, any method which uses only $\hat{A}$ and $\hat{B}$ must include some steps which go backwards along $z$ {cite:p}`doi:10.1063/1.529425,doi:10.1016/0375-9601(90)90092-3`. We can avoid these backwards steps by adding a small correction to the potential {cite:p}`doi:10.1016/S0375-9601(97)00003-0`. One fourth order method is

$$
\begin{aligned}
&\psi(\mathbf{r}, z + \Delta z) \\[0.5em]
&\quad =
e^{\Delta z \hat{B} / 6}
e^{\Delta z \hat{A} / 2}
e^{2 \Delta z \tilde{B} / 3}
e^{\Delta z \hat{A} / 2}
e^{\Delta z \hat{B} / 6}
\psi(\mathbf{r}, z),
\end{aligned}
$$ (eq-multislice-fourth-order)

where the corrected operator is

$$
\begin{aligned}
\tilde{B}
&=
\hat{B} + \frac{\Delta z^2}{48}
\left[ \hat{B}, \left[ \hat{A}, \hat{B} \right] \right] \\[0.5em]
&=
i \sigma \left[
V(\mathbf{r}, z)
+ \frac{\sigma \lambda \Delta z^2}{96 \pi}
\left| \nabla_{xy} V(\mathbf{r}, z) \right|^2
\right].
\end{aligned}
$$ (eq-multislice-corrected-potential)

Each step is still either a transmission operator, which changes only the phase in real space, or a propagation operator, which changes only the phase in reciprocal space. We can therefore use the same code as before, with four Fourier transforms per slice instead of two.

[](#fig-multislice-orders) shows the sequence of steps for each method. The numbers are the fraction of the slice thickness used in each step, and the transmission steps at the center of each fourth order sequence use the corrected operator $\tilde{B}$. The half propagation steps and the transmission steps at the edges of each slice can be combined with those of the neighboring slices.

We have also included a sixth order method, which combines three fourth order steps with thicknesses of ${1.17} \, \Delta z$, ${-1.35} \, \Delta z$, and ${1.17} \, \Delta z$ {cite:p}`doi:10.1016/0375-9601(90)90092-3`. The second step goes backwards along $z$, and the calculation moves outside of the slice on both sides. This method requires three times as many Fourier transforms as the fourth order method, and it is rarely needed because the fourth order error is already very small.

::::{figure}
:label: fig-multislice-orders
:no-subfigures:

:::{image} ../../widgets/multislice-figures/splitting-orders-light.svg
:alt: Four rows of steps for one slice. First order has one transmission followed by one propagation. Second order has one transmission between two half propagation steps. Fourth order has transmission steps of one sixth, two thirds, and one sixth, separated by two half propagation steps, and the middle transmission uses the corrected potential. Sixth order has three fourth order sequences, where the second one goes backwards.
:class: msc-wip msc-wip-light
:width: 100%
:::

:::{image} ../../widgets/multislice-figures/splitting-orders-dark.svg
:alt: Four rows of steps for one slice. First order has one transmission followed by one propagation. Second order has one transmission between two half propagation steps. Fourth order has transmission steps of one sixth, two thirds, and one sixth, separated by two half propagation steps, and the middle transmission uses the corrected potential. Sixth order has three fourth order sequences, where the second one goes backwards.
:class: msc-wip msc-wip-dark
:width: 100%
:::

Steps of 1st, 2nd, 4th, and 6th order multislice for one slice.
::::

[](#fig-multislice-higher-order) shows the error of the first, second, and fourth order methods for 10 nm of gold at 300 kV, where we have averaged the potential along the beam direction. For 1 Å thick slices, the error is 3% for first order, 0.4% for second order, and less than 0.001% for fourth order.

::::{figure}
:label: fig-multislice-higher-order
:no-subfigures:

:::{image} ../../widgets/multislice-figures/higher-order-light.svg
:alt: Plot with logarithmic axes of the error against slice thickness from 0.25 to 8 angstroms. The error decreases fastest for the fourth order method and slowest for the first order method.
:class: msc-wip msc-wip-light
:width: 100%
:::

:::{image} ../../widgets/multislice-figures/higher-order-dark.svg
:alt: Plot with logarithmic axes of the error against slice thickness from 0.25 to 8 angstroms. The error decreases fastest for the fourth order method and slowest for the first order method.
:class: msc-wip msc-wip-dark
:width: 100%
:::

Error of 10 nm of Au [100] for 1st, 2nd, and 4th order multislice.
::::

### Beyond the paraxial equation

Starting from the full Schrödinger equation for fast electrons, Equation [](#eq-helmholtz), we can write the electrons which travel forwards as [@doi:10.1016/j.ultramic.2013.04.013]

$$
\frac{\partial}{\partial z} \psi(\mathbf{r}, z)
=
2 \pi i \left[
\sqrt{
\frac{1}{\lambda^2}
+ \frac{1}{4 \pi^2} \nabla_{xy}^2
+ \frac{\sigma}{\pi \lambda} V(\mathbf{r}, z)
}
- \frac{1}{\lambda}
\right]
\psi(\mathbf{r}, z).
$$ (eq-forward-scattering)

This expression neglects only the backscattered electrons. The square root of an operator looks difficult to calculate, but we can expand it into a Taylor series, just like we did for the exponentials. Setting $\hat{L} = \hat{A} + \hat{B}$ gives

$$
\frac{\partial}{\partial z} \psi(\mathbf{r}, z)
=
\left[
\hat{L}
+ \frac{i \lambda}{4 \pi} \hat{L}^2
- \frac{\lambda^2}{8 \pi^2} \hat{L}^3
+ \ldots
\right]
\psi(\mathbf{r}, z).
$$ (eq-generalized-multislice)

The first term is the paraxial equation. Each additional term includes higher scattering angles and stronger potentials. Writing the sum in the brackets as $\hat{M}$, the solution for one slice is

$$
\psi(\mathbf{r}, z + \Delta z)
=
\sum_{m=0}^{\infty}
\frac{\Delta z^m}{m!} \hat{M}^m
\psi(\mathbf{r}, z).
$$ (eq-generalized-solution)

We calculate this sum by repeatedly applying $\hat{L}$ to the wave, where the potential is applied in real space and the Laplacian in reciprocal space. We stop when the next term is smaller than our desired error. This "generalized multislice" never separates the two operators {cite:p}`doi:10.1016/S0304-3991(97)00071-5,doi:10.1016/j.micron.2011.09.018`, and therefore it has no splitting error. However, it requires many more Fourier transforms per slice.

If there is no potential, Equation [](#eq-forward-scattering) has the exact solution

$$
\begin{aligned}
&\Psi(\mathbf{k}, z + \Delta z) \\[0.5em]
&\quad =
\exp \left[
2 \pi i \Delta z \left(
\sqrt{\frac{1}{\lambda^2} - |\mathbf{k}|^2}
- \frac{1}{\lambda}
\right)
\right]
\Psi(\mathbf{k}, z),
\end{aligned}
$$ (eq-exact-propagator)

which becomes Equation [](#eq-propagation-solution) when $\lambda |\mathbf{k}| \ll 1$. Replacing the propagator in a standard multislice code with this expression is a very simple change, but it corrects only part of the error [@doi:10.1016/j.ultramic.2013.04.013]. The cross terms between $\hat{A}$ and $\hat{B}$ in $\hat{L}^2$ are still missing.

[](#fig-multislice-beyond-paraxial) shows the error for 10 nm of gold compared to Equation [](#eq-forward-scattering), when we include one, two, or three terms of Equation [](#eq-generalized-multislice). These errors do not depend on the slice thickness. At 20 kV, the error is 2% for the paraxial equation, 0.03% for two terms, and 0.002% for three terms. If we use only the first term and replace the propagator with Equation [](#eq-exact-propagator), the error at 20 kV is 0.7%. This propagator is exact only in empty space, and therefore it is less accurate than including the second term.

::::{figure}
:label: fig-multislice-beyond-paraxial
:no-subfigures:

:::{image} ../../widgets/multislice-figures/beyond-paraxial-light.svg
:alt: Plot with logarithmic axes of the error against accelerating voltage from 20 to 300 kilovolts. The error decreases with voltage and with each additional term of the series.
:class: msc-wip msc-wip-light
:width: 100%
:::

:::{image} ../../widgets/multislice-figures/beyond-paraxial-dark.svg
:alt: Plot with logarithmic axes of the error against accelerating voltage from 20 to 300 kilovolts. The error decreases with voltage and with each additional term of the series.
:class: msc-wip msc-wip-dark
:width: 100%
:::

Error of 10 nm of Au [100] for 1, 2, and 3 terms of the series.
::::


(sec-appendix-backscattering)=
## Appendix B: Multislice with backscattering

To include backscattering, we need to solve the full second order equation, Equation [](#eq-helmholtz). We cannot do this with a single pass through the sample, because electrons scattered backwards by the deeper slices will change the wave in the slices above them. Every slice depends on every other slice. This is similar to light passing through a stack of glass plates, where each surface reflects a small part of the light back towards the plates above it.

We first write the wave as the sum of a forward and a backward wave, and then describe two methods to calculate them. The first method passes back and forth through the sample, and the second method solves all of the slices at once.

### Forward and backward waves

We divide the full wavefunction in reciprocal space into waves which travel forwards and backwards

$$
\Psi_{\mathrm{full}}(\mathbf{k}, z)
=
\Psi^+(\mathbf{k}, z) e^{2 \pi i k_z z}
+ \Psi^-(\mathbf{k}, z) e^{-2 \pi i k_z z},
$$ (eq-forward-backward)

where $k_z = \sqrt{1 / \lambda^2 - |\mathbf{k}|^2}$ is the spatial frequency along the beam direction. The exponential factors already include the phase changes due to propagation. If there is no potential, $\Psi^+(\mathbf{k}, z)$ and $\Psi^-(\mathbf{k}, z)$ therefore have the same value at every depth $z$, and only scattering from the potential can change them. Equation [](#eq-helmholtz) has a second derivative along $z$, and we can replace it with two equations which each have only a first derivative, one for each direction

$$
\begin{aligned}
\frac{\partial \Psi^+}{\partial z}
&=
\frac{i \sigma}{\lambda k_z}
e^{-2 \pi i k_z z}
\mathcal{F}_{\mathbf{r} \rightarrow \mathbf{k}} \left\{
V \psi_{\mathrm{full}}
\right\} \\[0.5em]
\frac{\partial \Psi^-}{\partial z}
&=
- \frac{i \sigma}{\lambda k_z}
e^{2 \pi i k_z z}
\mathcal{F}_{\mathbf{r} \rightarrow \mathbf{k}} \left\{
V \psi_{\mathrm{full}}
\right\}.
\end{aligned}
$$ (eq-coupled-waves)

The right side of both equations is the full wave multiplied by the potential, just like the transmission operator. The minus sign in the second equation is there because the backward wave travels towards smaller values of $z$. These two equations are exact. They are coupled, because $\psi_{\mathrm{full}}$ contains both waves. The forward wave can therefore scatter into the backward wave, and the backward wave can scatter into the forward wave. If we set $\Psi^- = 0$ and assume $k_z \approx 1 / \lambda$ in the first factor, we get back to the normal multislice method, including the exact propagator in Equation [](#eq-exact-propagator).

### Scattering from one slice

We now calculate what happens to both waves in a single slice. As in normal multislice, we remove the fast oscillation of each wave along $z$. The forward wave is $\psi^+ e^{2 \pi i z / \lambda}$ and the backward wave is $\psi^- e^{-2 \pi i z / \lambda}$, where $\psi^+$ and $\psi^-$ both change slowly with $z$. We can therefore use the same slice thickness as a normal multislice simulation.

However, one fast oscillation remains. The change of the forward wave depends on the potential multiplied by the full wave. After removing the oscillation of the forward wave, this product is

$$
V \psi_{\mathrm{full}} \, e^{-2 \pi i z / \lambda}
=
V \psi^+
+ V \psi^- e^{-4 \pi i z / \lambda}.
$$ (eq-fast-and-slow)

The first term changes slowly, and is the same as in normal multislice. The second term scatters the backward wave into the forward wave. It oscillates with a period of $\lambda / 2$, because the two waves travel in opposite directions. We cannot neglect this term, because the forward and backward waves would then never interact and there would be no backscattering. Since $\psi^-$ changes slowly, we can include the oscillation in the projected potential of each slice

$$
v_n^{\pm}(\mathbf{r})
=
\int_{z_n}^{z_n + \Delta z}
V(\mathbf{r}, z) \,
e^{\pm 4 \pi i z / \lambda}
\, dz,
$$ (eq-backscatter-potential)

where the plus sign is for electrons scattered from forwards to backwards, and the minus sign is for electrons scattered from backwards to forwards. The normal projected potential $v_n(\mathbf{r})$ changes the phase of a wave which keeps its direction, and $v_n^{\pm}(\mathbf{r})$ scatters a small part of each wave into the opposite direction. We define two operators for slice $n$

$$
\begin{aligned}
\hat{T}_n \, \psi
&=
\hat{P} \left\{
e^{i \sigma v_n(\mathbf{r})} \,
\psi(\mathbf{r})
\right\} \\[0.5em]
\hat{R}_n^{\pm} \, \psi
&=
\hat{P} \left\{
e^{i \sigma v_n(\mathbf{r})} \,
i \sigma v_n^{\pm}(\mathbf{r}) \,
\psi(\mathbf{r})
\right\},
\end{aligned}
$$ (eq-slice-operators)

where $\hat{P}$ propagates the wave over the distance $\Delta z$ to the next slice. The operator $\hat{T}_n$ is one step of the normal multislice method, Equation [](#eq-multislice-step). The operator $\hat{R}_n^{\pm}$ reverses the direction of the wave. It also contains the factor $e^{i \sigma v_n}$, because a backscattered electron passes through half of the atom before it reaches the nucleus, and through the same half again on the way out.

Each slice has two waves which enter it: the forward wave $\psi_n^+$ from above, and the backward wave $\psi_n^-$ from below. The waves which enter the neighboring slices are then

$$
\begin{aligned}
\psi_{n+1}^+
&=
\hat{T}_n \, \psi_n^+
+ \hat{R}_n^- \, \psi_n^- \\[0.5em]
\psi_{n-1}^-
&=
\hat{T}_n \, \psi_n^-
+ \hat{R}_n^+ \, \psi_n^+.
\end{aligned}
$$ (eq-two-way-slice)

The first equation says that the forward wave below a slice has two parts: the forward wave which was transmitted, and the part of the backward wave which was turned around. The second equation is the same for the backward wave above the slice. If we neglect $\hat{R}_n^{\pm}$, the first equation is the normal multislice method. We have left out a very small term, which removes the backscattered electrons from the transmitted wave.

### Back and forth method

We cannot calculate Equation [](#eq-two-way-slice) slice by slice from the top of the sample, because we do not know all of the waves there. At the top of the sample, we know only the forward wave, which is the initial wave $\psi_0$. At the bottom, we know only the backward wave, which must be zero because no electrons enter from below. Each equation therefore has to start from a different surface.

However, backscattering is very weak. The forward wave from a normal multislice simulation is already almost correct, and we can use it to calculate the backward wave. We can then use the backward wave to improve the forward wave, and so on. This requires storing the waves which enter every slice:

1. **Start.** Set $\psi_n^- = 0$ for every slice.

2. **Forward pass.** Start from $\psi_0$ at the top of the sample, and calculate $\psi_n^+$ for each slice down to the bottom, using the first line of Equation [](#eq-two-way-slice) and the stored values of $\psi_n^-$. The first time, this step is a normal multislice simulation.

3. **Backward pass.** Start from zero at the bottom of the sample, and calculate $\psi_n^-$ for each slice up to the top, using the second line of Equation [](#eq-two-way-slice) and the stored values of $\psi_n^+$.

4. **Repeat** steps 2 and 3 until both waves stop changing.

[](#fig-multislice-passes) shows the first three passes of this calculation for six atomic planes of gold. We have used 20 kV, because backscattering is stronger at low voltages. In the first pass, the forward wave travels down through the sample. In the second pass, each plane scatters a small part of the forward wave backwards, and these waves travel up to the entrance surface. In the third pass, we correct the forward wave for the electrons which were scattered backwards, and for the small part of the backward wave which is scattered forwards again. The heights of the backward wave and this correction have been multiplied by 30 and 2,000. This calculation includes only the backward waves within 27° of the optic axis.

::::{figure}
:label: fig-multislice-passes

:::{anywidget} ../../widgets/wave-simulation/widget.js
{"scene": "backscatter"}
:::

Forward and backward waves in Au [100] at 20 kV.
::::

Each pass adds the electrons which have reversed their direction one more time. The first pass contains electrons which never turn around, the second pass contains electrons which turn around once, and the third pass contains electrons which turn around twice. This kind of solution is called a Bremmer series [@doi:10.1002/cpa.3160040111]. When the waves stop changing, the transmitted wave is the forward wave at the bottom of the sample, and the backscattered wave is the backward wave at the top.

This method converges very quickly, because every change of direction multiplies the wave by a small number. In [](#fig-multislice-passes), the largest amplitude of the backward wave is approximately 3% of the forward wave, and the largest correction in the third pass is only 0.04%. In a small test calculation at 5 kV, the error of the transmitted wave decreased from $2 \times {10}^{-3}$ for the first pass to $1 \times {10}^{-5}$ for the second pass.

### Simultaneous solution of all slices

The back and forth method calculates one slice after another. We can also solve for the waves in all of the slices at the same time. As an example, for a sample with three slices, Equation [](#eq-two-way-slice) and the two known waves at the surfaces give

$$
\begin{aligned}
\psi_1^+ &= \psi_0 \\[0.5em]
\psi_2^+ &= \hat{T}_1 \, \psi_1^+ + \hat{R}_1^- \, \psi_1^- \\[0.5em]
\psi_3^+ &= \hat{T}_2 \, \psi_2^+ + \hat{R}_2^- \, \psi_2^- \\[0.5em]
\psi_1^- &= \hat{T}_2 \, \psi_2^- + \hat{R}_2^+ \, \psi_2^+ \\[0.5em]
\psi_2^- &= \hat{R}_3^+ \, \psi_3^+ \\[0.5em]
\psi_3^- &= 0.
\end{aligned}
$$ (eq-three-slices)

This is a system of linear equations, where the unknowns are the waves which enter each slice. We collect all of these waves into one long vector $\mathbf{u}$, which gives

$$
\mathbf{u}
=
\mathbf{u}_0 + \mathbf{S} \mathbf{u},
$$ (eq-all-slices)

where $\mathbf{u}_0$ contains only the initial wave, and the matrix $\mathbf{S}$ contains all of the operators $\hat{T}_n$ and $\hat{R}_n^{\pm}$. This matrix is far too large to store. However, we only need to know how to multiply it by a vector, which uses the same Fourier transforms as a normal multislice simulation.

If we guess the waves in every slice, the two sides of Equation [](#eq-all-slices) will not be equal. The difference between them is called the residual

$$
\mathbf{d}
=
\mathbf{u}_0 + \mathbf{S} \mathbf{u} - \mathbf{u}.
$$ (eq-slices-residual)

The residual tells us how to correct our guess. The simplest method is to add $\mathbf{d}$ to $\mathbf{u}$ and repeat. A projection method such as [GMRES](wiki:Generalized_minimal_residual_method) [@doi:10.1137/0907058] also remembers all of the previous corrections, and finds the combination of them which makes the residual as small as possible:

1. **Start.** Guess the waves in every slice, for example the initial wave.

2. **Residual.** Calculate $\mathbf{d}$ for all slices, and add it to the list of corrections.

3. **Projection.** Find the best combination of all corrections in the list, and use it to update $\mathbf{u}$.

4. **Repeat** steps 2 and 3 until the residual is small enough.

Step 3 is called a projection because we are looking for the best solution inside a small space, which contains only the corrections we have calculated up to now.

[](#fig-multislice-all-slices) shows this method for the same six planes of gold, starting from a plane wave in every slice. All of the slices change in each iteration. However, each iteration moves the waves by only one slice. The forward wave is therefore accurate only after five iterations, when the initial wave has reached the last plane. The backward wave needs approximately ten iterations, because it must also travel back to the entrance surface.

::::{figure}
:label: fig-multislice-all-slices

:::{anywidget} ../../widgets/wave-simulation/widget.js
{"scene": "all-slices"}
:::

Waves in all slices of Au [100] at 20 kV after each iteration.
::::

Each iteration requires about the same calculation time as one pass down and one pass up through the sample. The back and forth method is therefore much faster for nearly all TEM simulations, because it needs only two or three passes for any number of slices. Solving all slices at once is useful when the backscattering is strong and the back and forth method converges slowly. It is also easy to divide between many processors, because each slice can be calculated independently within one iteration.

### Practical considerations

The integral in Equation [](#eq-backscatter-potential) does not require thin slices. For each atom, it is equal to the Fourier transform of the 3D atomic potential along $z$, at a spatial frequency of $2 / \lambda$. We can calculate this value once for each element, and multiply it by a phase factor of $e^{\pm 4 \pi i z_j / \lambda}$ for an atom at depth $z_j$. The result is very small, because a potential which varies smoothly along $z$ contains almost no signal at such a high frequency. Only the very sharp potential close to each nucleus can scatter electrons backwards.

There are three practical limitations:

1. **Atomic positions.** The phase factor repeats each time an atom moves by $\lambda / 2$ along the beam direction, which is only 0.01 Å at 300 kV. Thermal vibrations are much larger than this distance. The backscattered waves from different atoms therefore have nearly random phases, and we need to average over many atomic configurations using [frozen phonons](frozen-phonons.md).

2. **Pixel size.** Most backscattered electrons travel at large angles to the optic axis. To include all of these angles, we need pixels of $\lambda / 2$ or smaller, which is much smaller than in a normal multislice simulation.

3. **Memory.** We need to store the waves of all slices.

[](#fig-multislice-backscatter) shows an estimate of how many electrons are backscattered by a 10 nm thick sample, calculated from the [Rutherford cross section](wiki:Rutherford_scattering) [@doi:10.1080/14786440508637080] for scattering angles above 90°

$$
\sigma_{\mathrm{back}}
=
\pi \left(
\frac{Z e^2}{4 \pi \varepsilon_0 \, p v}
\right)^2,
$$ (eq-backscatter-cross-section)

where $Z$ is the atomic number, $e$ is the elementary charge, $\varepsilon_0$ is the vacuum permittivity, and $p$ and $v$ are the momentum and velocity of the electron. At 300 kV, this fraction is 0.01% for gold and 0.0001% for carbon. At 20 kV it increases to approximately 2% for gold. A multislice theory which includes both backscattering and inelastic scattering is described by Spiegelberg and Rusz [@doi:10.1016/j.ultramic.2015.07.002].

::::{figure}
:label: fig-multislice-backscatter
:no-subfigures:

:::{image} ../../widgets/multislice-figures/backscatter-light.svg
:alt: Plot with logarithmic axes of the backscattered fraction against accelerating voltage from 20 to 300 kilovolts. The fraction decreases with voltage, from 2 percent to 0.01 percent for gold, and is lower for copper and lowest for carbon.
:class: msc-wip msc-wip-light
:width: 75%
:::

:::{image} ../../widgets/multislice-figures/backscatter-dark.svg
:alt: Plot with logarithmic axes of the backscattered fraction against accelerating voltage from 20 to 300 kilovolts. The fraction decreases with voltage, from 2 percent to 0.01 percent for gold, and is lower for copper and lowest for carbon.
:class: msc-wip msc-wip-dark
:width: 75%
:::

Backscattered fraction for 10 nm thick samples.
::::
