---
title: Atoms and potentials
subtitle: Chapter 3.2
numbering:
  enumerator: "3.2.%s"
---

(sec-electromagnetic-potential)=
## Electromagnetic potential

In a TEM, the beam of electrically charged electrons primarily interacts with electromagnetic fields. On a macroscopic scale, this usually consists of the electric field used to accelerate the beam and the magnetic fields used to focus, magnify, and shape the beam. These interactions are described by the [Lorentz force](wiki:Lorentz_force), equal to [@doi:10.1007/978-0-387-76501-3]

$$
\mathbf{F} = -e \left( \mathbf{E} + \mathbf{v} \times \mathbf{B} \right),
$$ (eq-lorentz-force)

where $-e$ is the charge of the electron, $\mathbf{v}$ is its velocity, $\mathbf{E}$ is the electric field, and $\mathbf{B}$ is the magnetic field. This force describes the deflection of the free electrons in the beam, where electrons follow smooth curved trajectories. Free electrons in this sense means that they are not bound to any atom. [](#fig-lorentz-force) shows some electromagnetic elements of a TEM and their Lorentz deflections of the beam, where the angles are exaggerated to make them visible. In the accelerator, the electric field $\mathbf{E}$ points from the grounded plate up to the plate at $-300$ kV, so the force on the negatively charged electrons points down along the beam. In a [magnetic lens](wiki:Magnetic_lens), current in a coil magnetizes the iron around it, and the field lines bulge out into the beam at the gap in the iron. Electrons further from the axis are pushed inwards more strongly, so parallel paths meet at the focal point. The electrons also rotate around the axis, so the paths in this panel are drawn in a plane which rotates with the beam. In the deflector, a uniform field out of the page pushes all of the electrons in the same direction, which tilts the beam away from the optic axis. The magnetic force is always perpendicular to the velocity, and therefore the speed of the electrons is constant in magnetic lenses and deflectors.

::::{figure}
:label: fig-lorentz-force
:no-subfigures:

:::{image} ../../widgets/atom-potentials/lorentz-light.svg
:alt: Three sketches of electron paths. In an accelerator, electrons leave a tip and speed up between a plate at minus 300 kilovolts and a plate at zero volts, against the direction of the electric field, and their paths curve towards the beam direction. In a magnetic lens, shown in cross section, field lines bulge out of a gap in an iron ring around a coil, and bend parallel paths to a focal point. In a magnetic deflector, a field pointing out of the page bends the beam away from the optic axis.
:class: msc-wip msc-wip-light
:width: 100%
:::

:::{image} ../../widgets/atom-potentials/lorentz-dark.svg
:alt: Three sketches of electron paths. In an accelerator, electrons leave a tip and speed up between a plate at minus 300 kilovolts and a plate at zero volts, against the direction of the electric field, and their paths curve towards the beam direction. In a magnetic lens, shown in cross section, field lines bulge out of a gap in an iron ring around a coil, and bend parallel paths to a focal point. In a magnetic deflector, a field pointing out of the page bends the beam away from the optic axis.
:class: msc-wip msc-wip-dark
:width: 100%
:::

Electron paths in an accelerator, a magnetic lens, and a magnetic deflector.
::::

On the microscopic scale inside the sample, the electron beam also primarily interacts with electromagnetic fields, specifically the [Coulomb potential](wiki:Electric_potential) of individual atoms and atomic bonds. Atoms and molecules (usually) appear to be neutral from a distance, but if we zoom in as in [](#fig-atom-field), we see that each atom contains a nearly spherical electrostatic field. This field is caused by the separation between the positively charged nucleus and the negatively charged cloud of bound electrons around each nucleus. The electric field points away from the nucleus and is equal to the downhill slope of the potential, and the arrow lengths are on a logarithmic scale. The nucleus is drawn much larger than its real size, which is tens of thousands of times smaller than the atom.

::::{figure}
:label: fig-atom-field
:no-subfigures:

:::{image} ../../widgets/atom-potentials/atom-light.svg
:alt: A carbon atom drawn as a cluster of protons and neutrons inside a smooth electron cloud, with electric field arrows which point outwards and shrink with distance, and a dashed line through the nucleus. A plot of the potential along this line rises to infinity at the nucleus and falls to nearly zero within about 1 angstrom, much faster than the dashed curve for the nucleus without its electrons.
:class: msc-wip msc-wip-light
:width: 100%
:::

:::{image} ../../widgets/atom-potentials/atom-dark.svg
:alt: A carbon atom drawn as a cluster of protons and neutrons inside a smooth electron cloud, with electric field arrows which point outwards and shrink with distance, and a dashed line through the nucleus. A plot of the potential along this line rises to infinity at the nucleus and falls to nearly zero within about 1 angstrom, much faster than the dashed curve for the nucleus without its electrons.
:class: msc-wip msc-wip-dark
:width: 100%
:::

Electric field and potential of a carbon atom.
::::

If the wavelength of the electron beam is significantly smaller than the atomic spacing inside a sample, the beam will "scatter" from the individual atoms. These scattering events are sharp, discrete changes in the electron trajectories [@doi:10.1080/14786440508637080]. The scattering events can be described by the [Coulomb force](wiki:Coulomb's_law)

$$
\mathbf{F} = -\frac{e^2}{4 \pi \varepsilon_0} \frac{Z_{\mathrm{net}}(R)}{R^2} \hat{\mathbf{R}},
$$ (eq-coulomb-force)

where $\varepsilon_0$ is the [vacuum permittivity](wiki:Vacuum_permittivity), $R = \sqrt{|\mathbf{r}|^2 + z^2}$ is the 3D distance from the nucleus, $\hat{\mathbf{R}}$ is the unit vector pointing away from the nucleus, and $Z_{\mathrm{net}}(R)$ is the net charge inside a sphere of radius $R$ in units of $e$. The minus sign means that the beam electron is attracted to the nucleus. Close to the nucleus $Z_{\mathrm{net}}$ is equal to the atomic number $Z$, and far from the atom it falls to zero because the electron cloud screens the nucleus. Due to this screening, the potential of the whole atom in [](#fig-atom-field) falls off much faster than the potential of the nucleus alone. Only electrons which pass close to a nucleus are therefore scattered to high angles.

However, as discussed in [Electron waves](../foundations/electrons-as-waves.md), quantum mechanics teaches us that each electron will simultaneously pass through an atom without scattering, and be scattered into many different trajectories. Therefore inside the sample, we must use the Schrödinger equation to describe the electron beam wavefunction. The beam-sample interaction given in Equation [](#eq-paraxial) requires either the 3D atomic potential, or the potential integrated along the beam direction into a flat 2D slice known as the "projected potential."


(sec-potential-one-atom)=
## Potential of a Single Atom

We start by considering the electrostatic potential of a single atom, given by the positively charged nucleus and the screening from its negatively charged electron cloud. This potential $V(\mathbf{r}, z)$ can be solved analytically for the [hydrogen atom](wiki:Hydrogen_atom) as

$$
V(\mathbf{r}, z)
=
\frac{e}{4 \pi \varepsilon_0}
\left( \frac{1}{R} + \frac{1}{a_0} \right)
\exp \left( -\frac{2 R}{a_0} \right),
$$ (eq-hydrogen-potential)

where $a_0 = 0.529$ Å is the [Bohr radius](wiki:Bohr_radius). We can also solve for the projected potential of hydrogen analytically, equal to

$$
\begin{aligned}
V_{xy}(\mathbf{r})
&= \int_{-\infty}^{\infty} V(\mathbf{r}, z) \, dz \\[0.5em]
&= \frac{e}{2 \pi \varepsilon_0}
\left[
K_0 \left( \frac{2 |\mathbf{r}|}{a_0} \right)
+ \frac{|\mathbf{r}|}{a_0} K_1 \left( \frac{2 |\mathbf{r}|}{a_0} \right)
\right],
\end{aligned}
$$ (eq-hydrogen-projected)

where $K_0$ and $K_1$ are [modified Bessel functions](wiki:Bessel_function) of the second kind. The projected potential has units of volts times length, such as V Å.

For all other atoms, we compute numerical solutions using [Hartree–Fock](wiki:Hartree–Fock_method) simulations [@doi:10.1017/S0305004100011919; @doi:10.1103/PhysRev.81.385], or the relativistic version known as Dirac–Fock [@doi:10.1107/S0108767393013200]. In these methods, each electron moves in the average field of all the others. [Density functional theory](wiki:Density_functional_theory) (DFT) is a related method which also includes an approximation for the correlated motion of the electrons [@doi:10.1103/PhysRev.136.B864; @doi:10.1103/PhysRev.140.A1133].

Since all (isolated) atoms of the same species are identical, we can use lookup tables for each atom type. We could store the full table of $V(\mathbf{r}, z)$ or $V_{xy}(\mathbf{r})$, but this presents two issues. The first problem is that we would need to interpolate our list of potential values onto each new simulation grid pixel size, which is especially problematic near the atomic nucleus. The second problem is that while the potential drops to zero at infinite distance, we want to correctly model this "long tail" potential at far distances.

To address these issues, in practice we use simple numerical models with the correct analytic behavior at short and long distances. The most common models in use are the Kirkland potential model [@doi:10.1007/978-3-030-33260-0] and the Lobato potential model [@doi:10.1107/S205327331401643X]. The Lobato model for atomic potentials is given by

$$
V(\mathbf{r}, z)
=
\frac{1}{\kappa}
\sum_{i=1}^{5}
\frac{\pi^2 a_i}{b_i^{3/2}}
\left( \frac{b_i^{1/2}}{\pi R} + 1 \right)
\exp \left( -\frac{2 \pi R}{b_i^{1/2}} \right),
$$ (eq-lobato-potential)

where $a_i$ and $b_i$ are the coefficients tabulated for each element, and $\kappa = 4 \pi \varepsilon_0 / (2 \pi a_0 e)$. The constant in front is equal to $1 / \kappa = 47.88$ V Å$^2$. [Constants and units](../../constants.md) lists all of the constants used in this book. Each of the five terms has the same form as the hydrogen potential in Equation [](#eq-hydrogen-potential), where the Bohr radius $a_0$ is replaced by $b_i^{1/2} / \pi$. Integrating along the beam direction to get the projected potential gives

$$
V_{xy}(\mathbf{r})
=
\frac{1}{\kappa}
\sum_{i=1}^{5}
\frac{2 \pi^2 a_i}{b_i^{3/2}}
\left[
\frac{b_i^{1/2}}{\pi}
K_0 \left( \frac{2 \pi |\mathbf{r}|}{b_i^{1/2}} \right)
+ |\mathbf{r}|
K_1 \left( \frac{2 \pi |\mathbf{r}|}{b_i^{1/2}} \right)
\right].
$$ (eq-lobato-projected)

% Eq. 16 of Lobato and Van Dyck (2014) is printed without the factor b_i^(1/2) / pi in front of K_0. It is needed for the units, and to match the integral of their Eq. 15.

Many tables list the electron scattering factor $f_e(\mathbf{k}, k_z)$ instead of the potential, which is equal to the 3D Fourier transform of $V(\mathbf{r}, z)$ multiplied by $\kappa$. X-rays scatter from the electron cloud, while electrons scatter from both the nucleus and the electron cloud, and therefore x-ray scattering factors cannot be used directly for electrons.

[](#fig-projected-potentials) compares line traces through the projected potentials of several different atomic species, calculated with Equation [](#eq-lobato-projected). We can see that each atom has the same basic shape: a large spike as $|\mathbf{r}| \rightarrow 0$, falling off to 0 as $|\mathbf{r}| \rightarrow \infty$. However, the detailed shape depends on how closely the electron cloud is bound to each nucleus.

::::{figure}
:label: fig-projected-potentials
:no-subfigures:

:::{image} ../../widgets/atom-potentials/traces-light.svg
:alt: Two plots of projected potential against radius on a logarithmic scale. The first compares lithium, carbon, and neon. Neon is highest near the nucleus and falls off fastest, and lithium is lowest near the nucleus and has the longest tail. The second compares radium, barium, strontium, calcium, magnesium, and beryllium, which have similar shapes and generally increase with atomic number.
:class: msc-wip msc-wip-light
:width: 100%
:::

:::{image} ../../widgets/atom-potentials/traces-dark.svg
:alt: Two plots of projected potential against radius on a logarithmic scale. The first compares lithium, carbon, and neon. Neon is highest near the nucleus and falls off fastest, and lithium is lowest near the nucleus and has the longest tail. The second compares radium, barium, strontium, calcium, magnesium, and beryllium, which have similar shapes and generally increase with atomic number.
:class: msc-wip msc-wip-dark
:width: 100%
:::

Projected potentials of isolated atoms from the same row and from the same column of the periodic table.
::::

For example, neon as a noble gas has a full valence shell of electrons, which are pulled close to the nucleus, leading to a sharp potential. By contrast, lithium has a single electron in its outermost $s$ orbital, which drifts far from the nuclear core. This leads to substantially less screening and a much longer tail of the projected potential. Isolated carbon atoms fall in between. The elements on the right side of [](#fig-projected-potentials) all have two electrons in their outermost $s$ orbital, so their potentials have similar shapes.

However, despite these fine details related to the potential shape, the strongest overall trend in the total integrated potential is with atomic number. [](#fig-integrated-potential) plots the integrated projected potential for all atomic species up to lawrencium ($Z = 103$), and the average trendline given by the power law

$$
\int_{-\infty}^{\infty} \int_{-\infty}^{\infty}
V_{xy}(\mathbf{r}) \, dx \, dy
\approx
33.7 \, Z^{0.71} \text{ V Å}^3.
$$ (eq-integrated-potential)

::::{figure}
:label: fig-integrated-potential
:no-subfigures:

:::{image} ../../widgets/atom-potentials/integrated-light.svg
:alt: Plot of integrated projected potential against atomic number from 1 to 103. The values follow a rising power law on average, jump up after each noble gas, peak at the alkaline earth elements, and then fall slowly across each row.
:class: msc-wip msc-wip-light
:width: 100%
:::

:::{image} ../../widgets/atom-potentials/integrated-dark.svg
:alt: Plot of integrated projected potential against atomic number from 1 to 103. The values follow a rising power law on average, jump up after each noble gas, peak at the alkaline earth elements, and then fall slowly across each row.
:class: msc-wip msc-wip-dark
:width: 100%
:::

Integrated projected potential as a function of atomic number, with a power law fit.
::::

Individual elements can be far from this trendline, because the integrated potential also depends on the size of the electron cloud. It jumps each time a new shell begins to fill, and then mostly decreases as the increasing nuclear charge pulls the electrons inwards. For example, the integrated potential of lithium is 157 V Å$^3$, twice the value of 79 V Å$^3$ for neon.


## Potential of Multiple Atoms


### The Independent Atom Model


The simplest method to include multiple atoms is to start with an atomic model, and then loop through each site and add the potential of each individual atom together. We call this kind of potential an "independent atom model" (IAM), given by

$$
V(\mathbf{r}, z)
=
\sum_j V_j(\mathbf{r} - \mathbf{r}_j, z - z_j),
$$ (eq-iam)

where $V_j$ is the potential of the isolated, neutral atom $j$, and $(\mathbf{r}_j, z_j)$ is its position. The atomic model consists of a simulation cell and the element, position, occupancy, and thermal vibration amplitude of each site. For a multislice simulation, we divide the sample into slices of thickness $\Delta z$, and integrate the potential inside each slice $n$ to get

$$
v_n(\mathbf{r})
=
\int_{z_n}^{z_n + \Delta z}
V(\mathbf{r}, z) \, dz.
$$ (eq-projected-slice)

[](#fig-iam) shows an example building the projected potential slices for a SrTiO$_3$ [100] sample. The tails of neighboring atoms overlap, and therefore the potential between the atoms is larger than zero. The average of the potential over the whole sample is called the mean inner potential, equal to 22.5 V for this IAM. Because the potential is positive, each slice advances the phase of the electron wave by $\sigma v_n(\mathbf{r})$, as described in [Multislice](multislice.md).

::::{figure}
:label: fig-iam
:no-subfigures:

:::{image} ../../widgets/atom-potentials/iam-light.svg
:alt: On the left, a side view of strontium titanate with the beam pointing down, divided into slices which each contain one plane of atoms. On the right, the projected potential of a strontium oxide slice and a titanium oxide slice with 1, 2, and 5 atoms, and with all atoms. The potential is a sharp peak at each atom, and is above zero between the atoms once all atoms are added.
:class: msc-wip msc-wip-light
:width: 100%
:::

:::{image} ../../widgets/atom-potentials/iam-dark.svg
:alt: On the left, a side view of strontium titanate with the beam pointing down, divided into slices which each contain one plane of atoms. On the right, the projected potential of a strontium oxide slice and a titanium oxide slice with 1, 2, and 5 atoms, and with all atoms. The potential is a sharp peak at each atom, and is above zero between the atoms once all atoms are added.
:class: msc-wip msc-wip-dark
:width: 100%
:::

Independent atom model of SrTiO$_3$ [100] and the projected potential of two slices.
::::

In practice, most codes assign each atom to the slice which contains its center, and add its full projected potential $V_{xy}(\mathbf{r})$ from Equation [](#eq-lobato-projected). This "infinite projection" is very fast, because we need a single 2D lookup table for each element. We can also integrate each atom over all of the slices it overlaps. This "finite projection" is slower, but more accurate when the slices are thin compared to an atom. When possible, the slice boundaries should be placed between the atomic planes, as in [](#fig-iam).

Atoms can be placed at any position, including between pixels, because shifting an atom is equivalent to multiplying its Fourier transform by a phase ramp. The projected potential has a sharp peak at each nucleus, which requires a small pixel size as discussed in [Simulation accuracy](simulation-accuracy.md). Using Fourier transforms also makes the edges of the simulation cell periodic. The atoms must therefore either tile across these edges, or be surrounded by enough vacuum. We can include thermal vibration by blurring the potential of each atom, or by averaging simulations over many copies of the sample with displaced atoms, described in [Frozen phonons](frozen-phonons.md).

The IAM is accurate enough for the majority of TEM simulations. It is especially accurate for samples such as metals without substantial ionic or covalent bonding effects.


### Ionization

Some samples have very strong ionic bonds, such as NaCl. For this sample, using the IAM model for Na and Cl will produce inaccurate potentials and therefore inaccurate simulated images and diffraction patterns. A more accurate approach is to replace the IAM potentials with their ionized variants. We can do this using the model of Peng [@doi:10.1107/S0108767398001901], given by

$$
V(\mathbf{r}, z)
=
\frac{e \, \Delta Z}{4 \pi \varepsilon_0 R}
+
\frac{1}{\kappa}
\sum_{i=1}^{5}
a_i
\left( \frac{4 \pi}{b_i} \right)^{3/2}
\exp \left( -\frac{4 \pi^2 R^2}{b_i} \right),
$$ (eq-ionized-potential)

where $\Delta Z$ is the net charge of the ion, for example $+1$ for Na$^+$ and $-1$ for Cl$^-$, and $a_i$ and $b_i$ are the coefficients tabulated for each ion. These coefficients are different from those in Equation [](#eq-lobato-potential). They are also defined for the spatial frequency $s = k / 2$ rather than the $k = 1 / d$ used in this book, so be sure to check the units of any table of scattering factors. The first term is the Coulomb potential of the net charge, and the second term is the potential of the neutral part of the ion. The Coulomb term has a very long range, and therefore the total charge of the simulation cell must be zero.

[](#fig-ionized) compares the IAM and ionized projected potentials of NaCl along the [110] direction, where each atom column contains a single element. The images are blurred to a resolution of 0.8 Å. The line traces pass through alternating Cl and Na columns along [001], and are offset because the three potentials are nearly identical. The lower plot shows the change from the IAM. Ionization increases the potential of the Na columns by 1.9 V Å and decreases the potential of the Cl columns by 3.2 V Å, each 2% of the peak value. These values are in good agreement with a DFT calculation, which differs from the ionized potential by less than 0.2 V Å. Ionization changes the potential at low spatial frequencies, below $k \approx 0.6$ Å$^{-1}$. It can therefore have a much larger effect on individual diffracted beams at low angles. For example, the $(111)$ structure factor of NaCl decreases by 13%, because it is proportional to the difference between the Na and Cl scattering factors.

::::{figure}
:label: fig-ionized
:no-subfigures:

:::{image} ../../widgets/atom-potentials/ionized-light.svg
:alt: The projected potential of sodium chloride along [110] from independent atoms, with peaks at the sodium and chlorine columns. A map of the change when the atoms are ionized is positive at the sodium columns and negative at the chlorine columns. Line traces through the columns for independent atoms, ionized atoms, and DFT have nearly the same shape. Below them, the changes from independent atoms vary between plus 2 and minus 3 volt angstroms, and the ionized and DFT curves nearly overlap.
:class: msc-wip msc-wip-light
:width: 100%
:::

:::{image} ../../widgets/atom-potentials/ionized-dark.svg
:alt: The projected potential of sodium chloride along [110] from independent atoms, with peaks at the sodium and chlorine columns. A map of the change when the atoms are ionized is positive at the sodium columns and negative at the chlorine columns. Line traces through the columns for independent atoms, ionized atoms, and DFT have nearly the same shape. Below them, the changes from independent atoms vary between plus 2 and minus 3 volt angstroms, and the ionized and DFT curves nearly overlap.
:class: msc-wip msc-wip-dark
:width: 100%
:::

Projected potential of NaCl along [110] for neutral and ionized atoms.
::::


### Bonding

Using ionized potentials improves accuracy over the IAM, but will still produce incorrect values at surfaces and interfaces. It also neglects covalent bonds, where electrons are shared between neighboring atoms. Electrons which move further from the nucleus generate less screening and therefore larger phase shifts, while electrons which move closer have the opposite effect.

In covalent 2D materials such as graphene and BN, bonding moves electrons closer to the nuclei. The valence electrons of an isolated atom already extend far from the nucleus, and bonding pulls some of these electrons inwards and into the bonds. A DFT calculation of graphene shows that approximately 0.2 electrons per atom move to within 0.75 Å of a nucleus, which is just over half of the bond length. This generates more screening and decreases the phase shift of each atom. The phase shift also decreases for atoms which gain electrons from their neighbors, such as O in MgO and Cl in NaCl.

In metals such as Al and Cu, bonding moves electrons away from the nuclei and into the regions between the atoms. A DFT calculation of Cu shows that approximately 0.2 electrons per atom move out of a sphere with a radius of 1 Å around each nucleus. This generates less screening and increases the phase shift of the atoms relative to the regions between them. The change has the same sign for Si, but it is smaller. The phase shift also increases for atoms which lose electrons to their neighbors, such as Mg in MgO and Na in NaCl.

We can include bonding in our projected potentials by using a first principles simulation method such as DFT to directly compute the charge density of a given structure. The charge density $\rho(\mathbf{r}, z)$ is the sum of the nuclei and the electron density $n(\mathbf{r}, z)$

$$
\rho(\mathbf{r}, z)
=
e \sum_j Z_j \,
\delta(\mathbf{r} - \mathbf{r}_j) \,
\delta(z - z_j)
- e \, n(\mathbf{r}, z),
$$ (eq-charge-density)

where $Z_j$ is the atomic number of atom $j$. The charge density and the potential are related by [Poisson's equation](wiki:Poisson's_equation)

$$
\nabla^2 V(\mathbf{r}, z)
=
-\frac{\rho(\mathbf{r}, z)}{\varepsilon_0}.
$$ (eq-poisson)

From this charge density, we can directly integrate the projected potential. If we define $\rho_{xy}(\mathbf{r})$ as the charge density integrated along the beam direction over one unit cell, the $z$ derivative integrates to zero. Taking the 2D Fourier transform, the remaining derivatives become a multiplication by $-4 \pi^2 |\mathbf{k}|^2$, and we get

$$
V_{xy}(\mathbf{r})
=
\mathcal{F}_{\mathbf{k} \rightarrow \mathbf{r}}^{-1}
\left\{
\frac{1}{4 \pi^2 \varepsilon_0 |\mathbf{k}|^2}
\mathcal{F}_{\mathbf{r} \rightarrow \mathbf{k}}
\left\{ \rho_{xy}(\mathbf{r}) \right\}
\right\}.
$$ (eq-projected-poisson)

This expression is not defined at $\mathbf{k} = 0$, which sets the average potential. For a sample with uniform thickness, the average potential is a constant phase shift which has no effect on images or diffraction patterns. Note that many DFT codes use pseudopotentials, which do not include the full potential near each nucleus. For electron scattering simulations we need the density of all electrons, which can be recovered using the projector augmented-wave (PAW) method [@doi:10.1103/PhysRevB.50.17953; @doi:10.1016/j.ultramic.2018.11.002].


[](#fig-bonding) shows a DFT simulation of the projected potentials for a single layer of boron nitride (BN), calculated using the GPAW code [@doi:10.1088/0953-8984/22/25/253202] with the PBE functional [@doi:10.1103/PhysRevLett.77.3865] and blurred to a resolution of 0.5 Å. Bonding decreases the projected potential at every position, by 6 to 16 V Å. The largest change is at the N atoms, which attract electrons from the neighboring B atoms. The effect of bonding on TEM images has been measured for both BN and nitrogen-doped graphene [@doi:10.1038/nmat2941].

::::{figure}
:label: fig-bonding
:no-subfigures:

:::{image} ../../widgets/atom-potentials/bonding-light.svg
:alt: Maps of the projected potential of a hexagonal boron nitride sheet from independent atoms and from DFT, which look very similar, and their difference. The difference is negative everywhere, with the largest change at the nitrogen atoms and the smallest at the centers of the hexagons.
:class: msc-wip msc-wip-light
:width: 100%
:::

:::{image} ../../widgets/atom-potentials/bonding-dark.svg
:alt: Maps of the projected potential of a hexagonal boron nitride sheet from independent atoms and from DFT, which look very similar, and their difference. The difference is negative everywhere, with the largest change at the nitrogen atoms and the smallest at the centers of the hexagons.
:class: msc-wip msc-wip-dark
:width: 100%
:::

Projected potential of single-layer BN from independent atoms and from DFT.
::::

To estimate how important these bonding effects are, we can consider a few cases. [](#tab-bonding) lists the phase shift at each atom site for one layer or one repeat of several materials at 300 kV, for both the IAM and DFT. Each phase shift is measured relative to the lowest value between the atoms, for projected potentials blurred to a resolution of 0.8 Å. We calculated the change by subtracting the density of neutral PBE atoms from the DFT density. The materials are sorted by their largest relative change.

:::{table} Phase shift of atom sites at 300 kV from independent atoms and from DFT.
:label: tab-bonding

% rows of every second sample are shaded
<table>
<tr><th align="left">Sample</th><th align="right">Thickness (Å)</th><th align="left">Site</th><th align="right">IAM (mrad)</th><th align="right">DFT (mrad)</th><th align="right">Change (mrad)</th><th align="right">Change (%)</th></tr>
<tr><td align="left" style="background-color: rgba(128, 128, 128, 0.14)">BN</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">1 layer</td><td align="left" style="background-color: rgba(128, 128, 128, 0.14)">N</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">47.3</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">42.3</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">−5.0</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">−10.6</td></tr>
<tr><td align="left" style="background-color: rgba(128, 128, 128, 0.14)"></td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)"></td><td align="left" style="background-color: rgba(128, 128, 128, 0.14)">B</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">40.9</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">39.5</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">−1.4</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">−3.4</td></tr>
<tr><td align="left">MgO [110]</td><td align="right">3.0</td><td align="left">O</td><td align="right">43.3</td><td align="right">39.3</td><td align="right">−4.0</td><td align="right">−9.3</td></tr>
<tr><td align="left"></td><td align="right"></td><td align="left">Mg</td><td align="right">58.2</td><td align="right">59.5</td><td align="right">+1.3</td><td align="right">+2.2</td></tr>
<tr><td align="left" style="background-color: rgba(128, 128, 128, 0.14)">SrTiO<sub>3</sub> [100]</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">3.9</td><td align="left" style="background-color: rgba(128, 128, 128, 0.14)">O</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">37.9</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">34.8</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">−3.1</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">−8.1</td></tr>
<tr><td align="left" style="background-color: rgba(128, 128, 128, 0.14)"></td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)"></td><td align="left" style="background-color: rgba(128, 128, 128, 0.14)">Sr</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">157.2</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">160.1</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">+2.9</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">+1.8</td></tr>
<tr><td align="left" style="background-color: rgba(128, 128, 128, 0.14)"></td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)"></td><td align="left" style="background-color: rgba(128, 128, 128, 0.14)">Ti + O</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">159.9</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">158.2</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">−1.7</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">−1.1</td></tr>
<tr><td align="left">Graphene</td><td align="right">1 layer</td><td align="left">C</td><td align="right">44.9</td><td align="right">41.6</td><td align="right">−3.3</td><td align="right">−7.4</td></tr>
<tr><td align="left" style="background-color: rgba(128, 128, 128, 0.14)">NaCl [110]</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">4.0</td><td align="left" style="background-color: rgba(128, 128, 128, 0.14)">Cl</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">98.6</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">96.1</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">−2.5</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">−2.5</td></tr>
<tr><td align="left" style="background-color: rgba(128, 128, 128, 0.14)"></td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)"></td><td align="left" style="background-color: rgba(128, 128, 128, 0.14)">Na</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">56.1</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">57.0</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">+0.9</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">+1.6</td></tr>
<tr><td align="left">Al [100]</td><td align="right">4.0</td><td align="left">Al</td><td align="right">66.6</td><td align="right">67.9</td><td align="right">+1.3</td><td align="right">+2.0</td></tr>
<tr><td align="left" style="background-color: rgba(128, 128, 128, 0.14)">Cu [100]</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">3.6</td><td align="left" style="background-color: rgba(128, 128, 128, 0.14)">Cu</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">104.0</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">105.8</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">+1.8</td><td align="right" style="background-color: rgba(128, 128, 128, 0.14)">+1.7</td></tr>
<tr><td align="left">Si [100]</td><td align="right">5.4</td><td align="left">Si</td><td align="right">72.0</td><td align="right">72.7</td><td align="right">+0.7</td><td align="right">+1.0</td></tr>
</table>
:::

The sign of the change depends on the site. The phase shift decreases for graphene, both sites of BN, the O sites of MgO, the O and Ti + O sites of SrTiO$_3$, and the Cl sites of NaCl. It increases for Al, Cu, Si, the Mg sites of MgO, the Sr sites of SrTiO$_3$, and the Na sites of NaCl. The change is largest for light elements such as N, O, and C, where a large fraction of the electrons are in the valence shell. It is 1 to 2% for Si and the metals. For comparison, an error of one unit cell in the thickness of a 10 nm SrTiO$_3$ sample is a 4% change. Errors in the sample tilt, thermal vibration, and aberrations can be similar or larger. Bonding has very little effect on the potential close to the nucleus, and therefore on high angle scattering and HAADF images.

Bonding is more important for measurements which depend on the average potential or on low scattering angles. The average projected potential decreases by approximately 20% for both graphene and BN. The mean inner potential of bulk semiconductors is up to 10% lower than the IAM value [@Madsen_Pennycook_Susi_2021]. DFT potentials can therefore improve the accuracy of simulations for holography, electric fields measured with [differential phase contrast](../phase-retrieval/differential-phase-contrast.md), and low angle electron diffraction.

Because DFT calculations are computationally expensive, TEM researchers will typically only use them to compute more accurate potentials for individual unit cells. Larger samples with multiple structures, surfaces, or interfaces will likely be prohibitively time-consuming to calculate, especially given the marginal impact on accuracy for most specimens.


## Example Calculations


This Python example builds a SrTiO$_3$ [100] unit cell and calculates its potential slices using abTEM [@doi:10.12688/openreseurope.13015.2]. It uses both the IAM and a DFT calculation with GPAW, which takes less than one minute on a laptop.

```python
import abtem
import numpy as np
from abtem.potentials.gpaw import GPAWPotential
from ase import Atoms
from gpaw import GPAW, PW

# SrTiO3 unit cell, with each atomic plane at the center of a slice
a = 3.905
atoms = Atoms(
    "SrTiO3",
    scaled_positions=[
        (0, 0, 0.25),
        (0.5, 0.5, 0.75),
        (0.5, 0.5, 0.25),
        (0.5, 0, 0.75),
        (0, 0.5, 0.75),
    ],
    cell=[a, a, a],
    pbc=True,
)

# independent atom model
iam = abtem.Potential(
    atoms, gpts=80, slice_thickness=a / 2, projection="finite"
)

# DFT
atoms.calc = GPAW(mode=PW(500), xc="PBE", kpts=(5, 5, 5), txt=None)
atoms.get_potential_energy()
dft = GPAWPotential(atoms.calc, gpts=80, slice_thickness=a / 2)

# blur both potentials to a resolution of 0.8 Å
sigma = 0.8 / 2.355
iam_slices = iam.build().to_images().gaussian_filter(sigma).compute()
dft_slices = dft.build().to_images().gaussian_filter(sigma).compute()
change = dft_slices - iam_slices

# plot each slice
for images in (iam_slices, dft_slices, change):
    images.show(explode=True, cbar=True)

# contrast of the slices and of their sum, in V Å
for v, dv in zip(
    (*iam_slices.array, iam_slices.array.sum(0)),
    (*change.array, change.array.sum(0)),
):
    contrast, diff = np.ptp(v), np.ptp(dv)
    print(f"IAM {contrast:.0f}, change {diff:.1f}, {diff / contrast:.1%}")
```

[](#fig-example) shows the output of this example for the SrO and TiO$_2$ slices. We used finite projection for the IAM, because the DFT potential is also integrated over the thickness of each slice. The average value of a DFT potential in a periodic cell is arbitrary, and therefore we have subtracted the average change from each slice.

::::{figure}
:label: fig-example
:no-subfigures:

:::{image} ../../widgets/atom-potentials/example-light.svg
:alt: Maps of the projected potential of the strontium oxide and titanium oxide slices from independent atoms and from DFT, which look nearly identical, and maps of their difference. The difference is a few volt angstroms, positive at the strontium and titanium atoms and negative at the oxygen atoms.
:class: msc-wip msc-wip-light
:width: 100%
:::

:::{image} ../../widgets/atom-potentials/example-dark.svg
:alt: Maps of the projected potential of the strontium oxide and titanium oxide slices from independent atoms and from DFT, which look nearly identical, and maps of their difference. The difference is a few volt angstroms, positive at the strontium and titanium atoms and negative at the oxygen atoms.
:class: msc-wip msc-wip-dark
:width: 100%
:::

Projected potential of SrTiO$_3$ [100] slices from independent atoms and from DFT.
::::

The maximum contrast of the SrO slice is 250 V Å, and the DFT calculation changes this contrast by 7.9 V Å, or 3.2%. For the TiO$_2$ slice, the change is 9.6 V Å out of 180 V Å, or 5.3%. Some of these changes cancel when we add the slices together. For the full unit cell the change is 8.5 V Å out of 243 V Å, or 3.5%, which is a phase shift of 5.5 mrad at 300 kV. Relative to the lowest value between the atoms, the phase shift changes by +2.7 mrad for the Sr sites, −1.0 mrad for the Ti + O sites, and −2.9 mrad for the O sites. These values are within 1 mrad of those in [](#tab-bonding), which were calculated using PBE atoms for the IAM. If we instead use the default infinite projection of abTEM, the changes for the SrO and TiO$_2$ slices increase to 6.0% and 10.4%. This increase is due to the tails of the atoms which extend into the neighboring slices, and is not an effect of bonding.
