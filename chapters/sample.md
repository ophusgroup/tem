---
title: Sample chapter
---

:::{anywidget} ../widgets/qr-code/widget.js
{"name": "wave"}
:::

```{admonition} Placeholder
:class: warning
This page only tests the site. It is not part of the book and will be removed.
```

(sec-sample-equation)=
## Equation and widget

The relativistic electron wavelength is

```{math}
:label: eq-wavelength
\lambda = \frac{h}{\sqrt{2 m e V \left(1 + \dfrac{e V}{2 m c^2}\right)}} ,
```

where $h$ is the Planck constant, $m$ is the electron rest mass, $e$ is the elementary charge, $V$ is the accelerating voltage, and $c$ is the speed of light.

:::{anywidget} ../widgets/electron-wavelength/widget.js
:::

## Figure

:::{figure} ../assets/figures/placeholder.svg
:label: fig-placeholder
:alt: Gray box with the words placeholder figure
:width: 80%

A placeholder figure.
:::

## Citation and cross-references

This sentence cites a review of 4DSTEM [@doi:10.1017/S1431927619000497]. The widget uses [](#eq-wavelength) from [](#sec-sample-equation), and the image is [](#fig-placeholder).
