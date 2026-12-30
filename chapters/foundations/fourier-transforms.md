---
title: Fourier transforms
subtitle: Chapter 1.3
numbering:
  enumerator: "1.3.%s"
---

:::{anywidget} ../../widgets/qr-code/widget.js
{"name": "fourier-transforms"}
:::

(sec-spatial-frequencies)=
## Spatial frequencies

[Fast Fourier transforms](wiki:Fast_Fourier_transform) are the heart of TEM scattering simulations, and many other numerical simulation methods. A [Fourier transform](wiki:Fourier_transform) is a mathematical operator which transforms a signal $f(r)$ over space $r$ (or time $t$) into a function of its constituent [spatial frequencies](wiki:Spatial_frequency) $F(k)$. Each individual spatial frequency can be represented by two real coefficients $(c_n, s_n)$ multiplied by a given cosine and sine wave

$$
c_n \cos(2 \pi k_n r)
+
s_n \sin(2 \pi k_n r),
$$ (eq-cosine-sine)

where $k_n$ is the spatial frequency of the $n$th wave in the signal. We typically use [Euler's formula](wiki:Euler's_formula) to more compactly represent these two coefficients with a single coefficient $F_n$ using complex numbers

$$
\begin{aligned}
c_n \cos(2 \pi k_n r) + s_n \sin(2 \pi k_n r)
&= \mathrm{Re} \left[ F_n \exp(2 \pi i k_n r) \right], \\[0.5em]
F_n
&= c_n - i s_n,
\end{aligned}
$$ (eq-fourier-coefficient)

where $i = \sqrt{-1}$ is the imaginary unit and $\mathrm{Re}[\cdot]$ takes the real part of a [complex number](wiki:Complex_number). The magnitude $|F_n|$ is the amplitude of the wave, and the angle of $F_n$ in the complex plane is its phase, which sets where the crests of the wave are located.

Each one of these spatial frequencies $k_n$ can be represented by a period (wavelength) of $1/k_n$. We follow the microscopy convention, where the factor of $2 \pi$ is written in the exponent and is not included in $k$. If $r$ has units of Å, $k$ has units of Å$^{-1}$. The full signal is equal to the sum over all of its spatial frequencies

$$
f(r) =
\sum_n
\mathrm{Re} \left[ F_n \exp(2 \pi i k_n r) \right].
$$ (eq-fourier-series)

An electron wavefunction is complex, so for electron waves we drop $\mathrm{Re}[\cdot]$ and sum over both positive and negative $k_n$. For a signal which is not periodic, the spatial frequencies are continuous. The coefficients $F_n$ then become a function $F(k)$, and the sum becomes an integral.

(sec-fourier-transform)=
## The Fourier transform

Most signals in TEM are two dimensional, so from here we use the real space position $\mathbf{r} = (x, y)$ and the spatial frequency $\mathbf{k} = (k_x, k_y)$, with the dot product $\mathbf{k} \cdot \mathbf{r} = k_x x + k_y y$. To swap between these two representations, we use the Fourier transform

$$
\begin{aligned}
F(\mathbf{k})
&= \mathcal{F}_{\mathbf{r} \rightarrow \mathbf{k}} \left\{ f(\mathbf{r}) \right\} \\[0.5em]
&= \int_{-\infty}^{\infty} \int_{-\infty}^{\infty}
f(\mathbf{r})
\exp(-2 \pi i \, \mathbf{k} \cdot \mathbf{r})
\, dx \, dy,
\end{aligned}
$$ (eq-fourier-transform)

and the inverse Fourier transform

$$
\begin{aligned}
f(\mathbf{r})
&= \mathcal{F}_{\mathbf{k} \rightarrow \mathbf{r}} \left\{ F(\mathbf{k}) \right\} \\[0.5em]
&= \int_{-\infty}^{\infty} \int_{-\infty}^{\infty}
F(\mathbf{k})
\exp(+2 \pi i \, \mathbf{k} \cdot \mathbf{r})
\, dk_x \, dk_y.
\end{aligned}
$$ (eq-inverse-fourier-transform)

The operator $\mathcal{F}_{\mathbf{r} \rightarrow \mathbf{k}}$ takes a function of real space $\mathbf{r}$ and returns a function of reciprocal space $\mathbf{k}$. The operator $\mathcal{F}_{\mathbf{k} \rightarrow \mathbf{r}}$ goes in the opposite direction, and applying one after the other returns the original function. The two integrals differ only in the sign of the exponent and the variables we integrate over.

Note a very important convention that we will use throughout this book: functions in real space will always use lowercase letters like $f(\mathbf{r})$ or $\psi(\mathbf{r})$. Functions in reciprocal space will always use uppercase letters like $F(\mathbf{k})$ or $\Psi(\mathbf{k})$.

The signs in the exponents are also a convention. Some textbooks and programs use the opposite signs [@Saxton_1983]. Either choice works as long as we use the same one everywhere, but mixing them flips the sign of $\mathbf{k}$. With our choice, $\exp(+2 \pi i \, \mathbf{k} \cdot \mathbf{r})$ is a plane wave traveling towards positive $\mathbf{k}$, which matches the plane wave along $z$ in Equation [](#eq-fast-wave).

(sec-far-field)=
## Far-field diffraction

To directly connect the Fourier transform with TEM, examine the sketch in [](#fig-real-reciprocal). This sketch shows how we can represent the electron beam at the source using the complex wavefunction $\Psi_0(\mathbf{k})$. A lens (or in reality a series of lenses) acts to focus the electron beam, transforming diverging rays into parallel rays at the sample surface. We say that this electron wave is in the "far-field" with respect to the source wave, which means that we can use a Fourier transform to directly compute it! By convention the sample is in real space, so in this case we are using an inverse Fourier transform to move from $k$-space (Fourier space or reciprocal space) to $r$-space (real space).

::::{figure}
:label: fig-real-reciprocal
:no-subfigures:

:::{image} ../../widgets/fourier-planes/sketch-light.svg
:alt: Sketch of an electron wave moving from left to right. A single narrow peak in reciprocal space passes a lens and becomes a parallel beam with constant amplitude and phase in real space. A sample with five atoms leaves the amplitude unchanged and adds a phase peak at each atom. The transform of this wave has a strong central peak and evenly spaced diffraction peaks on both sides.
:class: msc-wip msc-wip-light
:width: 100%
:::

:::{image} ../../widgets/fourier-planes/sketch-dark.svg
:alt: Sketch of an electron wave moving from left to right. A single narrow peak in reciprocal space passes a lens and becomes a parallel beam with constant amplitude and phase in real space. A sample with five atoms leaves the amplitude unchanged and adds a phase peak at each atom. The transform of this wave has a strong central peak and evenly spaced diffraction peaks on both sides.
:class: msc-wip msc-wip-dark
:width: 100%
:::

Electron wavefunction in alternating reciprocal and real space planes.
::::

This "far-field" geometry is more precisely called the [Fraunhofer diffraction](wiki:Fraunhofer_diffraction) condition, named after [Joseph von Fraunhofer](wiki:Joseph_von_Fraunhofer) [@doi:10.1017/9781108769914]. It states that a wave leaving a region of width $a$ is in the far-field after a distance $z$ if

$$
\frac{a^2}{\lambda z} \ll 1,
$$ (eq-fraunhofer)

where $\lambda$ is the [electron wavelength](#sec-electron-wavelength). The ratio on the left side is called the [Fresnel number](wiki:Fresnel_number). For a region 1 μm wide at 300 kV, $z$ must be much larger than $a^2 / \lambda = 0.5$ m. A lens removes the need for such long distances, because it brings the far-field pattern to its back focal plane.

(sec-scattering-angles)=
## Scattering vectors and angles

Why is the Fourier transform a direct analog to far-field diffraction? In Fourier space, each spatial frequency $\mathbf{k}$ represents a single scattering vector. We can think of this vector as setting the direction of an infinite [plane wave](wiki:Plane_wave) of electrons, i.e., the normal of its wavefronts. Thus the Fourier transform decomposes a given electron wave into a set of plane waves, and in the far-field each of these plane waves arrives at a different position. Each of these scattering vectors has an equivalent scattering angle $\boldsymbol{\alpha} = (\alpha_x, \alpha_y)$ given by [@doi:10.1007/978-3-030-33260-0]

$$
\boldsymbol{\alpha} = \lambda \mathbf{k}.
$$ (eq-scattering-angle)

[](#fig-scattering-angle) shows why the wavelength is the proportionality constant. The wavefronts of a plane wave are separated by $\lambda$ along the direction it travels. If the wave is tilted by an angle $\alpha$, a plane perpendicular to the optic axis cuts through these wavefronts at an angle, and the wave along this plane repeats after the longer distance $\lambda / \sin \alpha$. The spatial frequency is the inverse of this period:

$$
\begin{aligned}
|\mathbf{k}|
&= \frac{\sin \alpha}{\lambda} \\[0.5em]
&\approx \frac{\alpha}{\lambda}.
\end{aligned}
$$ (eq-tilted-wave)

::::{figure}
:label: fig-scattering-angle
:no-subfigures:

:::{image} ../../widgets/fourier-sketches/angle-light.svg
:alt: Two sketches of a tilted plane wave. On the left, a wave travels downwards at an angle, and its wavefronts, separated by the wavelength, meet a horizontal plane. Curves below the plane show the constant amplitude and sawtooth phase of the wave, and its real and imaginary parts, which repeat with a period of one over k. On the right, two vectors of length one over the wavelength are separated by the angle alpha, and the scattering vector k connects the vertical axis to the tip of the tilted vector.
:class: msc-wip msc-wip-light
:width: 100%
:::

:::{image} ../../widgets/fourier-sketches/angle-dark.svg
:alt: Two sketches of a tilted plane wave. On the left, a wave travels downwards at an angle, and its wavefronts, separated by the wavelength, meet a horizontal plane. Curves below the plane show the constant amplitude and sawtooth phase of the wave, and its real and imaginary parts, which repeat with a period of one over k. On the right, two vectors of length one over the wavelength are separated by the angle alpha, and the scattering vector k connects the vertical axis to the tip of the tilted vector.
:class: msc-wip msc-wip-dark
:width: 100%
:::

Scattering vector and scattering angle of a tilted plane wave.
::::

The curves below the plane in [](#fig-scattering-angle) show two ways to draw the same complex wave. The amplitude of a plane wave is constant, while its phase increases linearly and wraps around from $\pi$ to $-\pi$ once per period. The real and imaginary parts are a cosine and a sine wave with the same period.

The relationship between angle and spatial frequency can also be read from the triangle on the right side of [](#fig-scattering-angle), where the incident and scattered waves are both vectors of length $1 / \lambda$. The angle in this sketch is much larger than most angles in TEM. The approximation $\sin \alpha \approx \alpha$ has an error of only 0.2% at 100 mrad. As an example, at 300 kV the wavelength is $\lambda = 0.0197$ Å and a spatial frequency of 1 Å$^{-1}$ is scattered to an angle of 19.7 mrad. At 80 kV the wavelength is longer, and the same spatial frequency is scattered to 41.8 mrad.

(sec-near-field)=
## Near-field diffraction

As the electron wave traverses the sample in [](#fig-real-reciprocal), it transforms from the initial wavefunction $\psi_0(\mathbf{r})$ to the exit wavefunction $\psi(\mathbf{r})$. Because the distances involved are so small, we say that scattering inside the sample is "near-field," or in the [Fresnel diffraction](wiki:Fresnel_diffraction) condition, named after [Augustin-Jean Fresnel](wiki:Augustin-Jean_Fresnel) [@doi:10.1017/9781108769914]. For example, a 10 nm wide beam at 300 kV passing through a 10 nm thick sample has a Fresnel number $a^2 / (\lambda z)$ of approximately 5000, which is very far from satisfying Equation [](#eq-fraunhofer). A single Fourier transform is therefore not enough to describe this step. We instead need to propagate the wave through the sample in small steps, which is described in detail in [Multislice](../simulation/multislice.md).

Both conditions are approximations of the same physics. The [Huygens–Fresnel principle](wiki:Huygens–Fresnel_principle) states that every point on a wavefront emits a new spherical wave, and [Kirchhoff's diffraction formula](wiki:Kirchhoff's_diffraction_formula) derives this picture from the wave equation [@doi:10.1017/9781108769914]. The Fresnel condition keeps the curvature of these spherical waves as a parabola, and the Fraunhofer condition neglects the curvature across the region $a$ where the waves are emitted.

Once the electron beam emerges from the sample in [](#fig-real-reciprocal), we can also measure it in the far-field as a diffraction pattern. This process is again equivalent to a Fourier transform, transforming the wavefunction from real to reciprocal space

$$
\Psi(\mathbf{k})
=
\mathcal{F}_{\mathbf{r} \rightarrow \mathbf{k}} \left\{ \psi(\mathbf{r}) \right\}.
$$ (eq-diffracted-wave)

The detector measures the intensity $|\Psi(\mathbf{k})|^2$, and the phase of $\Psi(\mathbf{k})$ is lost. This is known as the [phase problem](../phase-retrieval/phase-problem.md).

(sec-discrete-fourier-transform)=
## The discrete Fourier transform

There are some additional subtleties to the Fourier transform when used in TEM simulation and analysis. The first is that with real images and datasets, we do not use continuous functions. Instead, we need to discretize our signals onto pixel (or voxel) grids. We therefore need to switch from using the continuous Fourier transform defined in Equation [](#eq-fourier-transform) to the [discrete Fourier transform](wiki:Discrete_Fourier_transform)

$$
F_{p,q}
=
\sum_{n=0}^{N-1} \sum_{m=0}^{M-1}
f_{n,m}
\exp \left[ -2 \pi i \left( \frac{p n}{N} + \frac{q m}{M} \right) \right],
$$ (eq-dft)

and the discrete inverse Fourier transform

$$
f_{n,m}
=
\frac{1}{N M}
\sum_{p=0}^{N-1} \sum_{q=0}^{M-1}
F_{p,q}
\exp \left[ +2 \pi i \left( \frac{p n}{N} + \frac{q m}{M} \right) \right],
$$ (eq-inverse-dft)

where the image has $N \times M$ pixels, $(n, m)$ are now the pixel indices in real space, and $(p, q)$ are the pixel indices in reciprocal space. If the pixel sizes in real space are $\Delta x$ and $\Delta y$, the pixel $f_{n,m}$ is located at $\mathbf{r} = (n \Delta x, m \Delta y)$. The pixel sizes in reciprocal space are

$$
\begin{aligned}
\Delta k_x &= \frac{1}{N \Delta x}, \\[0.5em]
\Delta k_y &= \frac{1}{M \Delta y}.
\end{aligned}
$$ (eq-reciprocal-pixel-size)

A larger field of view $N \Delta x$ therefore gives finer pixels in reciprocal space. [Appendix A](#sec-appendix-pixel-frequencies) lists the spatial frequency of each pixel. We use the same symbols $\mathcal{F}_{\mathbf{r} \rightarrow \mathbf{k}}$ and $\mathcal{F}_{\mathbf{k} \rightarrow \mathbf{r}}$ for the discrete transforms.

The factor $1 / (N M)$ must be included somewhere so that applying both transforms returns the original image. We place it in the inverse transform, which is the default in NumPy [@doi:10.1038/s41586-020-2649-2]. Some programs instead place it in the forward transform, or a factor of $1 / \sqrt{N M}$ in both, so always check this when comparing intensities. To approximate the integral in Equation [](#eq-fourier-transform), multiply $F_{p,q}$ by the pixel area $\Delta x \Delta y$.

Computing these sums directly requires $(N M)^2$ multiplications. The fast Fourier transform (FFT) gives the same result with a number of operations which scales as $N M \log_2 (N M)$ [@doi:10.1090/S0025-5718-1965-0178586-1]. For an image with $1024 \times 1024$ pixels, this is approximately 50,000 times fewer operations.

(sec-periodicity)=
## Periodicity

The primary differences between the continuous and discrete Fourier transforms are the concepts of periodicity and bandwidth. A careful examination of Equations [](#eq-dft) and [](#eq-inverse-dft) shows that they implicitly assume our signals are periodic: replacing $n$ with $n + N$ changes the phase of each exponential by a multiple of $2 \pi$, which returns exactly the same value. This means that pixels on opposite edges which appear to be unconnected are actually adjacent to each other. Real TEM experimental data is not periodic, so be very careful when using Fourier transforms for analysis!

[](#fig-periodicity) shows a peak near the right edge of an image, which we blur by multiplying its Fourier transform with a Gaussian function. With the continuous transform, the blurred peak extends past the edge. With the discrete transform, the part of the peak which crosses the right edge comes back in on the left edge, as if the image was surrounded by copies of itself.

::::{figure}
:label: fig-periodicity
:no-subfigures:

:::{image} ../../widgets/fourier-sketches/periodic-light.svg
:alt: Two sketches of a narrow peak near the right edge of an image and the same peak after blurring. In the continuous case the blurred peak extends past the right edge. In the discrete case the image is surrounded by dashed copies of itself, and part of the blurred peak appears at the left edge.
:class: msc-wip msc-wip-light
:width: 100%
:::

:::{image} ../../widgets/fourier-sketches/periodic-dark.svg
:alt: Two sketches of a narrow peak near the right edge of an image and the same peak after blurring. In the continuous case the blurred peak extends past the right edge. In the discrete case the image is surrounded by dashed copies of itself, and part of the blurred peak appears at the left edge.
:class: msc-wip msc-wip-dark
:width: 100%
:::

Blurring of a peak near an image edge.
::::

The edges of an experimental image usually do not match each other, so the discrete Fourier transform also sees a sharp step at each edge. These steps produce horizontal and vertical streaks through the center of the Fourier transform. We can reduce these artifacts by padding the image with empty pixels, or by multiplying it with a [window function](wiki:Window_function) which falls smoothly to zero at the edges [@doi:10.1109/PROC.1978.10837]. In simulations we choose the atoms ourselves, so we can make the sample periodic or surround it with enough vacuum, as described in [Simulation accuracy](../simulation/simulation-accuracy.md).

(sec-bandwidth)=
## Bandwidth and aliasing

A closely related concept to periodicity is bandwidth. Look back to [](#fig-real-reciprocal) and [](#fig-scattering-angle) and consider the ray angles and plane wave normals. In a real diffracted electron wave, the electrons can scatter to arbitrarily high angles, even straight back to the source. But in our discrete Fourier transform, we have a maximum scattering vector $k_{\mathrm{max}}$ and therefore a maximum scattering angle $\alpha_{\mathrm{max}}$. We need at least two pixels per period to represent a wave [@doi:10.1109/JRPROC.1949.232969], which gives

$$
\begin{aligned}
k_{\mathrm{max}} &= \frac{1}{2 \Delta x}, \\[0.5em]
\alpha_{\mathrm{max}} &= \lambda k_{\mathrm{max}} \\[0.5em]
&= \frac{\lambda}{2 \Delta x}.
\end{aligned}
$$ (eq-maximum-angle)

For example, a pixel size of 0.1 Å at 300 kV gives $k_{\mathrm{max}} = 5$ Å$^{-1}$ and $\alpha_{\mathrm{max}} = 98$ mrad. We cannot represent electrons scattered to higher angles than $\alpha_{\mathrm{max}}$ using discrete Fourier transforms. Instead, periodicity leads to our angles "wrapping" around to incorrect values and unphysical results. This is the concept known as [aliasing](wiki:Aliasing).

[](#fig-aliasing) shows an example, where a wave with a spatial frequency of $1.6 \, k_{\mathrm{max}}$ is sampled on a pixel grid. A second wave with a spatial frequency of $-0.4 \, k_{\mathrm{max}}$ passes through exactly the same pixel values. The two frequencies differ by $1 / \Delta x = 2 k_{\mathrm{max}}$, and once the wave is on the pixel grid we have no way to tell them apart. The scattered electrons therefore appear at a lower angle, on the opposite side of the optic axis.

::::{figure}
:label: fig-aliasing
:no-subfigures:

:::{image} ../../widgets/fourier-sketches/aliasing-light.svg
:alt: Two sketches of aliasing. On the left, a rapidly oscillating wave and a slowly oscillating wave pass through the same ten pixel values. On the right, a ray scattered above the maximum spatial frequency is wrapped around to a smaller spatial frequency on the opposite side of the axis.
:class: msc-wip msc-wip-light
:width: 100%
:::

:::{image} ../../widgets/fourier-sketches/aliasing-dark.svg
:alt: Two sketches of aliasing. On the left, a rapidly oscillating wave and a slowly oscillating wave pass through the same ten pixel values. On the right, a ray scattered above the maximum spatial frequency is wrapped around to a smaller spatial frequency on the opposite side of the axis.
:class: msc-wip msc-wip-dark
:width: 100%
:::

Aliasing of a wave scattered beyond the maximum spatial frequency.
::::

Aliasing cannot be removed after a signal has been sampled, so we need to prevent it by choosing pixels which are small enough. [Simulation accuracy](../simulation/simulation-accuracy.md) describes how to choose the pixel size for simulations.

(sec-appendix-pixel-frequencies)=
## Appendix A: Pixel values in reciprocal space

The reciprocal space pixels $F_{p,q}$ in Equation [](#eq-dft) are not stored in order from the most negative to the most positive spatial frequency. The first pixel $p = 0$ is always $k_x = 0$, followed by the positive frequencies and then the negative frequencies:

$$
k_x =
\begin{cases}
\dfrac{p}{N \Delta x} & \text{if } p < N / 2, \\[1em]
\dfrac{p - N}{N \Delta x} & \text{if } p \ge N / 2.
\end{cases}
$$ (eq-pixel-frequencies)

The expression for $k_y$ is the same after replacing $p$, $N$, and $\Delta x$ with $q$, $M$, and $\Delta y$. The negative frequencies in the second half of the array follow from periodicity, because $p$ and $p - N$ give the same exponential in Equation [](#eq-dft). This expression works for both even and odd $N$. For example, $N = 8$ pixels with a pixel size of $\Delta x = 0.25$ Å give

$$
k_x = (0, 0.5, 1, 1.5, -2, -1.5, -1, -0.5) \text{ Å}^{-1},
$$

while $N = 5$ pixels with a pixel size of $\Delta x = 0.2$ Å give

$$
k_x = (0, 1, 2, -2, -1) \text{ Å}^{-1}.
$$

For even $N$, the pixel $p = N / 2$ is at exactly $-k_{\mathrm{max}} = -1 / (2 \Delta x)$ and has no matching pixel at $+k_{\mathrm{max}}$. For odd $N$, the values are symmetric around zero and stop half a pixel short of $k_{\mathrm{max}}$, which is 2.5 Å$^{-1}$ in the second example.

In Python, these values are given by `numpy.fft.fftfreq(N, dx)` [@doi:10.1038/s41586-020-2649-2]. Diffraction patterns are usually shown with $\mathbf{k} = 0$ at the center, which requires reordering the pixels with `numpy.fft.fftshift`.
