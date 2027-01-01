---
title: Overview
subtitle: Chapter 3.1
numbering:
  enumerator: "3.1.%s"
---

## Numerical Simulations

Simulations have historically been and remain an important part of TEM research. All TEM practitioners should be familiar with TEM simulation methods, and performing these simulations has become easy thanks to the proliferation of open source simulation codes. There are five primary classes of simulation used in TEM research:

1. Ray optics and particle path simulations used to design optical components for TEM.

2. Monte Carlo electron trajectory simulations such as CASINO [@doi:10.1002/sca.20000] and Geant4 [](<https://doi.org/10.1016/S0168-9002(03)01368-8>), used to model TEM components such as detectors [@doi:10.1016/j.ultramic.2009.05.005].

3. Atomic stability simulations, for example using density functional theory (DFT) [@doi:10.1103/PhysRev.136.B864; @doi:10.1103/PhysRev.140.A1133], to produce structures to compare with TEM imaging experiments.

4. Spectroscopic simulations of phenomena including vibrational phonon modes, plasmon scattering, or fine structure changes in electron energy loss spectroscopy (EELS) due to bonding.

5. Quantum mechanical (QM) simulations of the electron beam interactions with condensed matter.

This last category is what we believe is important for all TEM researchers to understand. In this chapter, we discuss the primary reasons to perform these QM TEM simulations.


## Understanding of electron-matter interactions

Electron scattering is a highly complex subject. By performing scattering simulations, we can build strong intuition for the interaction of the electron beam with matter, the strengths and weaknesses of the different imaging modes in TEM, and a functional understanding of the different components of a TEM. Particularly when first learning how a TEM functions, simulations are invaluable because they are a cheap method to test your understanding.


## Image interpretation

Historically, most TEM imaging experiments used plane wave incident illumination [@doi:10.1007/978-0-387-76501-3]. The two methods used to generate contrast from these images are:

1. Amplitude contrast, primarily through using hard apertures placed in a diffraction plane.

2. Phase contrast, primarily through applying aberrations such as defocus to the electron exit wave [@doi:10.1063/1.1698233].

[](#fig-overview-amplitude) shows an example of amplitude contrast. A gold particle scatters many electrons to high angles, but absorbs almost none of them. Without an aperture, nearly all of these electrons reach the detector and the particle is almost invisible in focus. If we select only the unscattered beam with a small aperture (bright field), the particle appears dark. If we select a diffracted beam (dark field), the particle appears bright. These images are blurred to a resolution of approximately 5 Å, which hides the atomic lattice.

::::{figure}
:label: fig-overview-amplitude
:no-subfigures:

:::{image} ../../widgets/simulation-overview/amplitude-contrast-light.svg
:alt: A diffraction pattern of a gold particle with a bright field aperture around the center beam and a dark field aperture around one diffracted beam, drawn in different colors. Next to it are the projected potential of the particle, an image without an aperture where the particle is almost invisible, a bright field image where the particle is dark, and a dark field image where the particle is bright.
:class: msc-wip msc-wip-light
:width: 100%
:::

:::{image} ../../widgets/simulation-overview/amplitude-contrast-dark.svg
:alt: A diffraction pattern of a gold particle with a bright field aperture around the center beam and a dark field aperture around one diffracted beam, drawn in different colors. Next to it are the projected potential of the particle, an image without an aperture where the particle is almost invisible, a bright field image where the particle is dark, and a dark field image where the particle is bright.
:class: msc-wip msc-wip-dark
:width: 100%
:::

Amplitude contrast of a gold particle at 300 kV.
::::

[](#fig-overview-phase) shows an example of phase contrast. A graphene sheet scatters very few electrons and is almost invisible in focus. Defocus shifts the phase of the scattered electrons relative to the unscattered beam. The carbon atoms appear dark when the lens is underfocused and bright when it is overfocused.

::::{figure}
:label: fig-overview-phase
:no-subfigures:

:::{image} ../../widgets/simulation-overview/phase-contrast-light.svg
:alt: The projected potential of graphene and five images at different defocus values. The atoms are dark at 6 and 3 nanometers of underfocus, almost invisible in focus, and bright at 3 and 6 nanometers of overfocus. A colored circle on each image shows the phase of the lens.
:class: msc-wip msc-wip-light
:width: 100%
:::

:::{image} ../../widgets/simulation-overview/phase-contrast-dark.svg
:alt: The projected potential of graphene and five images at different defocus values. The atoms are dark at 6 and 3 nanometers of underfocus, almost invisible in focus, and bright at 3 and 6 nanometers of overfocus. A colored circle on each image shows the phase of the lens.
:class: msc-wip msc-wip-dark
:width: 100%
:::

Phase contrast of graphene in a defocus series at 300 kV.
::::

### Weak phase approximation

If the specimen is extremely thin, then the phase shift imparted by the sample's atoms onto the electron beam will be very small. We can formalize this condition as

$$
\sigma V_{xy}(\mathbf{r}) \ll 1,
$$ (eq-weak-phase-condition)

where $\sigma$ is the beam-sample interaction constant defined in [Electron waves](#sec-fast-electrons), $V_{xy}(\mathbf{r})$ is the projected potential of the sample, and their product is the phase shift in radians. This condition comes from the series expansion of the wave after the sample

$$
\begin{aligned}
\psi(\mathbf{r})
&= \exp \left[ i \sigma V_{xy}(\mathbf{r}) \right] \\[0.5em]
&\approx 1 + i \sigma V_{xy}(\mathbf{r}),
\end{aligned}
$$ (eq-weak-phase-expansion)

where the first neglected term is $\sigma^2 V_{xy}^2(\mathbf{r}) / 2$. The relative error of the scattered wave is therefore roughly half of the phase shift, equal to 5% at 0.1 radians and approximately 50% at 1 radian. We call this type of specimen a "weak phase object" (WPO). In this case, phase contrast can be directly understood using simple linear operators, described in [Phase contrast and CTF](../tem-imaging/contrast-transfer-function.md). The amplitude contrast of a WPO is very small, because it depends on the square of the phase shift. We describe linear image contrast as "interpretable," which just means we can understand them without running a numerical simulation.

However, the vast majority of TEM specimens are too thick to qualify as weak phase objects. Even if the sample is thin enough that only a tiny fraction of the electron beam scatters multiple times, the phase shift imparted by the sample may be significant. We can define this "strong phase" object as

$$
\exp \left[ i \sigma V_{xy}(\mathbf{r}) \right]
\neq
1 + i \sigma V_{xy}(\mathbf{r}).
$$ (eq-strong-phase)

[](#fig-overview-weak-strong) compares the calculated images of three samples to the weak phase approximation. We use an accelerating voltage of 80 kV, where the phase shifts are approximately 1.5 times larger than at 300 kV. For graphene, the phase contrast image has an error of approximately 2%. A single layer of WSe$_2$ is almost as thin, but the larger phase shift of the tungsten and selenium atoms increases the error to 22%. For 2 nm of gold, multiple scattering is also significant and the approximation fails completely. In focus, the weak phase approximation predicts no contrast for any of these samples.

::::{figure}
:label: fig-overview-weak-strong

:::{anywidget} ../../widgets/simulation-overview/widget.js
:::

Images of weak and strong phase objects at 80 kV.
::::

In either case where the specimen produces strong phase shifts or it is thick enough for multiple scattering to play a significant role, the image contrast becomes complex and non-linear. We call this type of contrast "uninterpretable," meaning that we require image simulations to understand it.




### Weak amplitude approximation

When the sample is in focus, the second term in Equation [](#eq-weak-phase-expansion) does not produce any contrast, because it is imaginary while the unscattered beam is real. To describe amplitude contrast, we need to include the next term of the series expansion

$$
\psi(\mathbf{r})
\approx 1 + i \sigma V_{xy}(\mathbf{r}) - \frac{1}{2} \sigma^2 V_{xy}^2(\mathbf{r}).
$$ (eq-weak-amplitude-expansion)

The new term is real and negative. It describes the electrons which are removed from the unscattered beam. Next, we place an aperture in the diffraction plane, which is equal to a convolution ($\otimes$) of the wave with the inverse Fourier transform of the aperture $a(\mathbf{r})$. If we keep all terms up to second order, the image intensity is

$$
\begin{aligned}
I(\mathbf{r})
&= \left| \psi(\mathbf{r}) \otimes a(\mathbf{r}) \right|^2 \\[0.5em]
&\approx 1 + \left[ \sigma V_{xy}(\mathbf{r}) \otimes a(\mathbf{r}) \right]^2 - \sigma^2 V_{xy}^2(\mathbf{r}) \otimes a(\mathbf{r}).
\end{aligned}
$$ (eq-weak-amplitude-intensity)

We call this expression the "weak amplitude approximation." The last term is the intensity lost from the unscattered beam, and the middle term is the intensity of the scattered electrons which pass through the aperture. Without an aperture these two terms cancel, and the image has no contrast. If the aperture blocks most of the scattered electrons, the sample appears dark. This contrast depends on the square of the projected potential, and is therefore much larger for heavy elements.

[](#fig-overview-weak-amplitude) compares this approximation to calculated images of the same three samples in focus. For an aperture of 10 mrad, which blocks all of the diffracted beams, the error is approximately 6% for both graphene and WSe$_2$. However, the graphene is only 0.2% darker than the vacuum, which would be very difficult to measure. For 2 nm of gold the error increases to 31%, because the phase shifts are too large for the series expansion and the electrons scatter multiple times. If we open the aperture to 35 mrad, more of the scattered electrons reach the detector. The average intensity of the WSe$_2$ increases from 0.96 to 0.99, and that of the gold increases from 0.49 to 0.82.

::::{figure}
:label: fig-overview-weak-amplitude

:::{anywidget} ../../widgets/simulation-overview/widget.js
{"contrast": "amplitude"}
:::

Diffraction patterns and amplitude contrast images at 80 kV.
::::


## Experimental validation

A closely related concept to image interpretation is our need to validate TEM experiments. From each experiment, the researcher can form a hypothesis about the sample which produces the measured intensities in images, diffraction patterns, or spectra. We can use electron scattering simulations to attempt to falsify a given structural model. If, however, the simulated contrast matches the experimental results, simulations can provide evidence towards the correctness of the model.

We want to caution readers, however: the majority of TEM experiments involve 2D projections of the sample. These projection experiments are fundamentally non-unique, as shown in [](#fig-overview-projection). These three gold structures have the same number of atoms in each column, stacked at different heights. Their projected potentials are identical and their images are very similar, with a difference between the left and right images equal to 16% of the image contrast. Simulations can therefore potentially become an exercise in confirmation bias. All scientists should carefully guard against this by simulating alternative structures, and by reporting which of these structures the experiment cannot rule out.


::::{figure}
:label: fig-overview-projection
:no-subfigures:

:::{image} ../../widgets/simulation-overview/projection-light.svg
:alt: Side views of three gold structures above their simulated images. The first is widest at the top, the second is widest in the middle, and the third is widest at the bottom. The three images show nearly the same grid of dark atom columns.
:class: msc-wip msc-wip-light
:width: 100%
:::

:::{image} ../../widgets/simulation-overview/projection-dark.svg
:alt: Side views of three gold structures above their simulated images. The first is widest at the top, the second is widest in the middle, and the third is widest at the bottom. The three images show nearly the same grid of dark atom columns.
:class: msc-wip msc-wip-dark
:width: 100%
:::

Gold structures with the same number of atoms in each column and their images at 300 kV.
::::


## Error bar estimation

Simulations have one very strong advantage over TEM experiments: we know the ground truth structure! We can therefore use simulated models to estimate how different parameters such as Poisson noise, coherence limitations, structural changes to the sample, and many other effects change the measured intensities. We can use this "sensitivity analysis" to estimate error bars from our experimental parameters.

However, researchers should also balance simulation time and effort against the value of the information generated. Doing simulations for their own sake is rarely useful. [](#fig-overview-poisson) shows a useful example, where we measure the bond length of graphene from images with different electron doses. The root mean square error of a 2D Gaussian fit decreases with dose, and is equal to 3 pm at 100,000 e/Å$^2$. The error of a line trace does not decrease below 9 pm, because the neighboring atoms overlap with the trace.


::::{figure}
:label: fig-overview-poisson
:no-subfigures:

:::{image} ../../widgets/simulation-overview/poisson-precision-light.svg
:alt: Simulated images of graphene at doses of 1 thousand, 10 thousand, and 100 thousand electrons per square angstrom and without noise, next to a plot of bond length error against dose. The error of the 2D Gaussian fit decreases from 9 to 1 picometers, while the error of the line trace levels off at 9 picometers.
:class: msc-wip msc-wip-light
:width: 100%
:::

:::{image} ../../widgets/simulation-overview/poisson-precision-dark.svg
:alt: Simulated images of graphene at doses of 1 thousand, 10 thousand, and 100 thousand electrons per square angstrom and without noise, next to a plot of bond length error against dose. The error of the 2D Gaussian fit decreases from 9 to 1 picometers, while the error of the line trace levels off at 9 picometers.
:class: msc-wip msc-wip-dark
:width: 100%
:::

Simulated images of graphene and error of the measured bond length.
::::


## Experiment planning

Microscope time is expensive, and some samples can only be measured once before they are [damaged by the beam](../samples-and-dose/beam-damage.md). We can use simulations before an experiment to choose the accelerating voltage, sample thickness, detector angles, and electron dose. Simulations can also show that a measurement is not possible with a given microscope or sample.

For example, suppose that we want to image the oxygen columns in SrTiO$_3$ [100] using STEM. [](#fig-overview-planning) compares annular bright field (ABF) [@doi:10.1063/1.3265946] and annular dark field (ADF) detectors, with images calculated for a thickness of 12 nm. We define the oxygen columns as detected when their signal differs from the signal between the columns by 5 times the noise [@doi:10.1364/JOSA.38.000196], using the electrons inside an area of 0.5 Å$^2$ at each position. The ABF detector requires the lowest dose for a sample thickness of 10 to 15 nm, equal to approximately 350 e/Å$^2$. For a thickness of 4 nm, the required dose is approximately 2000 e/Å$^2$. The ADF detector requires at least 30,000 e/Å$^2$ at any thickness, because oxygen scatters few electrons to high angles and the signal from the neighboring heavy columns increases with thickness. We should therefore use the ABF detector and prepare a sample which is 10 to 15 nm thick.

::::{figure}
:label: fig-overview-planning
:no-subfigures:

:::{image} ../../widgets/simulation-overview/planning-light.svg
:alt: STEM images of strontium titanate from an annular bright field and an annular dark field detector, without noise and at 2000 electrons per square angstrom. The oxygen columns are dark spots in the bright field images and cannot be seen in the dark field images. A plot of the dose required to detect oxygen against thickness is lowest near 13 nanometers for the bright field detector, and is more than ten times higher for the dark field detector at most thicknesses.
:class: msc-wip msc-wip-light
:width: 100%
:::

:::{image} ../../widgets/simulation-overview/planning-dark.svg
:alt: STEM images of strontium titanate from an annular bright field and an annular dark field detector, without noise and at 2000 electrons per square angstrom. The oxygen columns are dark spots in the bright field images and cannot be seen in the dark field images. A plot of the dose required to detect oxygen against thickness is lowest near 13 nanometers for the bright field detector, and is more than ten times higher for the dark field detector at most thicknesses.
:class: msc-wip msc-wip-dark
:width: 100%
:::

Simulated STEM images of SrTiO$_3$ [100] at 300 kV and dose required to detect the oxygen columns.
::::

These doses are lower limits, because the simulations assume a perfect crystal, no aberrations, and an ideal detector. We recommend repeating the simulations for a range of sample tilts and defocus values, since these are difficult to control exactly in an experiment.


## Testing new methods

One of the best uses for TEM simulation is testing new ideas for experimental methods. Simulations are cheap, while experiments can be challenging to implement. We can use simulations to test new experimental methodologies. For example, Schwartz et al. used simulations to test the contrast generated by a laser phase plate in TEM [@doi:10.1364/OE.25.014453], before it was demonstrated experimentally [@doi:10.1038/s41592-019-0552-2]. [](#fig-overview-laser) shows a similar simulation, using the structure of hemoglobin [@doi:10.1107/S0907444900006387]. The standing wave of the laser shifts the phase of the unscattered beam by up to $\pi / 2$ relative to the scattered electrons. At a dose of 20 e/Å$^2$, the protein is faint with 2 μm of underfocus and easily visible with the phase plate. These simulations do not include inelastic scattering or the atomic structure of the ice.


::::{figure}
:label: fig-overview-laser
:no-subfigures:

:::{image} ../../widgets/simulation-overview/laser-phase-plate-light.svg
:alt: A ribbon model and the projected potential of hemoglobin, which is a ring with an open center, and the phase shift of a laser phase plate, which is a band of fine fringes. Below, simulated images with and without noise. With noise, the protein is faint with 2 micrometers of underfocus, and is a dark ring with the laser phase plate.
:class: msc-wip msc-wip-light
:width: 100%
:::

:::{image} ../../widgets/simulation-overview/laser-phase-plate-dark.svg
:alt: A ribbon model and the projected potential of hemoglobin, which is a ring with an open center, and the phase shift of a laser phase plate, which is a band of fine fringes. Below, simulated images with and without noise. With noise, the protein is faint with 2 micrometers of underfocus, and is a dark ring with the laser phase plate.
:class: msc-wip msc-wip-dark
:width: 100%
:::

Laser phase plate and simulated images of hemoglobin in ice at 300 kV.
::::


Another phase plate example is shown in [](#fig-overview-midi), where we place a phase plate into the probe-forming aperture and test how it affects 4DSTEM contrast. This method is called matched illumination and detector interferometry (MIDI) STEM [@doi:10.1038/ncomms10719]. The sample is a gold hemisphere on graphene, and the phase plate has random patches with a phase shift of 0 or $\pi / 2$. When the probe is on a gold atom column, the scattered electrons interfere with the unscattered beam, and one set of patches becomes brighter than the other on the pixelated detector. The difference between the two signals gives an image which shows both the gold particle and the graphene below it. The ADF image at the same dose shows only the gold.


::::{figure}
:label: fig-overview-midi
:no-subfigures:

:::{image} ../../widgets/simulation-overview/midi-stem-light.svg
:alt: A drawing of the experiment. A green cone of electrons passes through a round phase plate with random patches, focuses on a gold hemisphere on graphene, passes through the hole of a ring-shaped annular dark field detector, and reaches a square pixelated detector. The diffraction pattern on this detector shows the same patches as the phase plate. Next to the drawing are an annular dark field image which shows only the gold atom columns, and a MIDI-STEM image which shows the gold and the graphene lattice around it.
:class: msc-wip msc-wip-light
:width: 100%
:::

:::{image} ../../widgets/simulation-overview/midi-stem-dark.svg
:alt: A drawing of the experiment. A green cone of electrons passes through a round phase plate with random patches, focuses on a gold hemisphere on graphene, passes through the hole of a ring-shaped annular dark field detector, and reaches a square pixelated detector. The diffraction pattern on this detector shows the same patches as the phase plate. Next to the drawing are an annular dark field image which shows only the gold atom columns, and a MIDI-STEM image which shows the gold and the graphene lattice around it.
:class: msc-wip msc-wip-dark
:width: 100%
:::

MIDI-STEM experiment and simulated images of a gold hemisphere on graphene at 300 kV.
::::
