# Double Pendulum Equations of Motion: Complete Lagrangian Derivation

This document derives and independently verifies the equations of motion for the CHAOS LAB planar double pendulum. No approximations or silent algebraic shortcuts are made: every term, sign, and coefficient is derived step by step from first principles and cross-checked against physical limits and symbolic differentiation.

---

## 1. Coordinate Conventions and Assumptions

### Physical Model Assumptions

1. **Planar motion**: Both rods move strictly in a two-dimensional vertical $(x, y)$ plane.
2. **Fixed frictionless pivot**: The upper pivot is fixed at the origin $(0, 0)$ with zero pivot friction.
3. **Rigid, massless rods**: Rod 1 has constant length $L_1 > 0$, and rod 2 has constant length $L_2 > 0$. Neither rod has mass or rotational inertia.
4. **Point masses**: Bob 1 ($m_1 > 0$) and bob 2 ($m_2 > 0$) are ideal point masses attached to the ends of rods 1 and 2, respectively.
5. **Uniform gravity**: Gravitational acceleration $g \ge 0$ acts downward in the $+y$ direction.
6. **Ideal undamped case**: Air drag and joint damping are zero for the base derivation (generalized damping forces $Q_d = -C_d\dot{q}$ are added later as a linear extension).

### Coordinate Convention and Generalized Coordinates

- **Screen-aligned Cartesian frame**:
  - $+x$ points horizontally to the right.
  - $+y$ points **vertically downward** (parallel to gravity).
  - The fixed pivot sits at $(0, 0)$ and serves as the zero-height reference for gravitational potential energy ($V = 0$ at $y = 0$).
- **Generalized coordinates**: Both angles are measured **independently from the downward vertical** ($+y$ axis), positive counter-clockwise toward $+x$:
  $$q_1 = \theta_1, \qquad q_2 = \theta_2$$
- **Generalized velocities**:
  $$\dot{q}_1 = \dot{\theta}_1 = \omega_1, \qquad \dot{q}_2 = \dot{\theta}_2 = \omega_2$$
- **Relative angle shorthand**:
  $$\Delta = \theta_1 - \theta_2, \qquad \dot{\Delta} = \omega_1 - \omega_2$$

At $\theta_1 = 0$ and $\theta_2 = 0$, both rods hang straight downward along $+y$.

---

## 2. Position Equations

From right-triangle trigonometry relative to the downward vertical ($+y$):

For mass 1 at distance $L_1$ from the pivot:
$$x_1 = L_1 \sin\theta_1$$
$$y_1 = L_1 \cos\theta_1$$

For mass 2 attached to mass 1 by rod 2 of length $L_2$ at angle $\theta_2$ from the downward vertical:
$$x_2 = x_1 + L_2 \sin\theta_2 = L_1 \sin\theta_1 + L_2 \sin\theta_2$$
$$y_2 = y_1 + L_2 \cos\theta_2 = L_1 \cos\theta_1 + L_2 \cos\theta_2$$

Notice that $(x_2, y_2)$ depends on both $\theta_1$ and $\theta_2$ because the second rod's anchor $(x_1, y_1)$ moves with the first pendulum.

---

## 3. Velocity Equations

Differentiating the Cartesian position equations with respect to time $t$ via the chain rule ($\dot{\theta}_i = \omega_i$):

For mass 1:
$$v_{x1} = \dot{x}_1 = L_1 \omega_1 \cos\theta_1$$
$$v_{y1} = \dot{y}_1 = -L_1 \omega_1 \sin\theta_1$$

For mass 2:
$$v_{x2} = \dot{x}_2 = L_1 \omega_1 \cos\theta_1 + L_2 \omega_2 \cos\theta_2$$
$$v_{y2} = \dot{y}_2 = -L_1 \omega_1 \sin\theta_1 - L_2 \omega_2 \sin\theta_2$$

---

## 4. Kinetic Energy Derivation

The total kinetic energy is the sum of the translational kinetic energies of the two point masses:
$$T = \frac{1}{2} m_1 v_1^2 + \frac{1}{2} m_2 v_2^2$$

### Squared Speed of Mass 1

$$v_1^2 = v_{x1}^2 + v_{y1}^2 = (L_1 \omega_1 \cos\theta_1)^2 + (-L_1 \omega_1 \sin\theta_1)^2 = L_1^2 \omega_1^2 (\cos^2\theta_1 + \sin^2\theta_1) = L_1^2 \omega_1^2$$

### Squared Speed of Mass 2

Expand $v_2^2 = v_{x2}^2 + v_{y2}^2$:

$$ \begin{aligned}
v_2^2 &= (L_1 \omega_1 \cos\theta_1 + L_2 \omega_2 \cos\theta_2)^2 + (-L_1 \omega_1 \sin\theta_1 - L_2 \omega_2 \sin\theta_2)^2 \\
&= L_1^2 \omega_1^2 (\cos^2\theta_1 + \sin^2\theta_1)
 + L_2^2 \omega_2^2 (\cos^2\theta_2 + \sin^2\theta_2) \\
&\quad + 2 L_1 L_2 \omega_1 \omega_2 (\cos\theta_1 \cos\theta_2 + \sin\theta_1 \sin\theta_2)
\end{aligned}$$

Using the trigonometric identities $\cos^2\alpha + \sin^2\alpha = 1$ and $\cos(\theta_1 - \theta_2) = \cos\theta_1 \cos\theta_2 + \sin\theta_1 \sin\theta_2$:
$$v_2^2 = L_1^2 \omega_1^2 + L_2^2 \omega_2^2 + 2 L_1 L_2 \omega_1 \omega_2 \cos(\theta_1 - \theta_2)$$

### Total Kinetic Energy
Substituting $v_1^2$ and $v_2^2$ into $T$:
$$\begin{aligned}
T &= \frac{1}{2} m_1 L_1^2 \omega_1^2 + \frac{1}{2} m_2 \left[ L_1^2 \omega_1^2 + L_2^2 \omega_2^2 + 2 L_1 L_2 \omega_1 \omega_2 \cos(\theta_1 - \theta_2) \right] \\
&= \frac{1}{2}(m_1 + m_2) L_1^2 \omega_1^2 + \frac{1}{2} m_2 L_2^2 \omega_2^2 + m_2 L_1 L_2 \omega_1 \omega_2 \cos(\theta_1 - \theta_2)
\end{aligned}$$

---

## 5. Potential Energy Derivation

Because $+y$ points **downward**, height above the pivot is $h_i = -y_i$. With zero potential energy at the pivot ($y = 0$):
$$V = m_1 g h_1 + m_2 g h_2 = -m_1 g y_1 - m_2 g y_2$$

Substituting $y_1 = L_1 \cos\theta_1$ and $y_2 = L_1 \cos\theta_1 + L_2 \cos\theta_2$:
$$\begin{aligned}
V &= -m_1 g L_1 \cos\theta_1 - m_2 g (L_1 \cos\theta_1 + L_2 \cos\theta_2) \\
&= -(m_1 + m_2) g L_1 \cos\theta_1 - m_2 g L_2 \cos\theta_2
\end{aligned}$$

At the lowest configuration ($\theta_1 = \theta_2 = 0$), $\cos\theta_1 = \cos\theta_2 = 1$, so $V$ attains its minimum value $-(m_1 + m_2)gL_1 - m_2 g L_2$.

---

## 6. Lagrangian Construction

The Lagrangian $\mathcal{L}(q, \dot{q}) = T - V$ is:
$$\begin{aligned}
\mathcal{L}(\theta_1, \theta_2, \omega_1, \omega_2) &=
\frac{1}{2}(m_1 + m_2) L_1^2 \omega_1^2
+ \frac{1}{2} m_2 L_2^2 \omega_2^2
+ m_2 L_1 L_2 \omega_1 \omega_2 \cos(\theta_1 - \theta_2) \\
&\quad + (m_1 + m_2) g L_1 \cos\theta_1
+ m_2 g L_2 \cos\theta_2
\end{aligned}$$

Let $\Delta = \theta_1 - \theta_2$ throughout the Euler–Lagrange calculations below.

---

## 7. Both Euler–Lagrange Calculations

The Euler–Lagrange equation for generalized coordinate $q_i$ is:
$$\frac{d}{dt}\left(\frac{\partial \mathcal{L}}{\partial \dot{q}_i}\right) - \frac{\partial \mathcal{L}}{\partial q_i} = 0, \qquad i \in \{1, 2\}$$

### 7.1 Equation for $q_1 = \theta_1$ ($\dot{q}_1 = \omega_1$)

**Step A: Partial derivative with respect to $\omega_1$ (generalized momentum $p_1$):**
$$\frac{\partial \mathcal{L}}{\partial \omega_1} = (m_1 + m_2) L_1^2 \omega_1 + m_2 L_1 L_2 \omega_2 \cos\Delta$$

**Step B: Total time derivative $\frac{d}{dt}\left(\frac{\partial \mathcal{L}}{\partial \omega_1}\right)$:**

Using the product rule and $\frac{d}{dt}\cos\Delta = -\dot{\Delta}\sin\Delta = -(\omega_1 - \omega_2)\sin\Delta$:
$$\begin{aligned}
\frac{d}{dt}\left(\frac{\partial \mathcal{L}}{\partial \omega_1}\right) &=
(m_1 + m_2) L_1^2 \ddot{\theta}_1
+ m_2 L_1 L_2 \ddot{\theta}_2 \cos\Delta
- m_2 L_1 L_2 \omega_2 (\omega_1 - \omega_2) \sin\Delta \\
&= (m_1 + m_2) L_1^2 \ddot{\theta}_1
+ m_2 L_1 L_2 \cos\Delta \, \ddot{\theta}_2
- m_2 L_1 L_2 \omega_1 \omega_2 \sin\Delta
+ m_2 L_1 L_2 \omega_2^2 \sin\Delta
\end{aligned}$$

**Step C: Partial derivative with respect to $\theta_1$:**
$$\frac{\partial \mathcal{L}}{\partial \theta_1} =
-m_2 L_1 L_2 \omega_1 \omega_2 \sin\Delta
-(m_1 + m_2) g L_1 \sin\theta_1$$

**Step D: Combine into Euler–Lagrange equation 1:**
$$\begin{aligned}
\frac{d}{dt}\left(\frac{\partial \mathcal{L}}{\partial \omega_1}\right) - \frac{\partial \mathcal{L}}{\partial \theta_1} &=
\Big[(m_1 + m_2) L_1^2 \ddot{\theta}_1 + m_2 L_1 L_2 \cos\Delta \, \ddot{\theta}_2 - m_2 L_1 L_2 \omega_1 \omega_2 \sin\Delta + m_2 L_1 L_2 \omega_2^2 \sin\Delta\Big] \\
&\quad - \Big[-m_2 L_1 L_2 \omega_1 \omega_2 \sin\Delta - (m_1 + m_2) g L_1 \sin\theta_1\Big] \\
&= 0
\end{aligned}$$

Notice that the $-m_2 L_1 L_2 \omega_1 \omega_2 \sin\Delta$ cross terms cancel identically.

---

### 7.2 Equation for $q_2 = \theta_2$ ($\dot{q}_2 = \omega_2$)

**Step A: Partial derivative with respect to $\omega_2$ (generalized momentum $p_2$):**
$$\frac{\partial \mathcal{L}}{\partial \omega_2} = m_2 L_2^2 \omega_2 + m_2 L_1 L_2 \omega_1 \cos\Delta$$

**Step B: Total time derivative $\frac{d}{dt}\left(\frac{\partial \mathcal{L}}{\partial \omega_2}\right)$:**

Again using $\frac{d}{dt}\cos\Delta = -(\omega_1 - \omega_2)\sin\Delta$:
$$\begin{aligned}
\frac{d}{dt}\left(\frac{\partial \mathcal{L}}{\partial \omega_2}\right) &=
m_2 L_2^2 \ddot{\theta}_2
+ m_2 L_1 L_2 \ddot{\theta}_1 \cos\Delta
- m_2 L_1 L_2 \omega_1 (\omega_1 - \omega_2) \sin\Delta \\
&= m_2 L_1 L_2 \cos\Delta \, \ddot{\theta}_1
+ m_2 L_2^2 \ddot{\theta}_2
- m_2 L_1 L_2 \omega_1^2 \sin\Delta
+ m_2 L_1 L_2 \omega_1 \omega_2 \sin\Delta
\end{aligned}$$

**Step C: Partial derivative with respect to $\theta_2$:**

Since $\frac{\partial \Delta}{\partial \theta_2} = -1$, $\frac{\partial}{\partial \theta_2}\cos\Delta = -(-\sin\Delta) = +\sin\Delta$:
$$\frac{\partial \mathcal{L}}{\partial \theta_2} =
+m_2 L_1 L_2 \omega_1 \omega_2 \sin\Delta
- m_2 g L_2 \sin\theta_2$$

**Step D: Combine into Euler–Lagrange equation 2:**
$$\begin{aligned}
\frac{d}{dt}\left(\frac{\partial \mathcal{L}}{\partial \omega_2}\right) - \frac{\partial \mathcal{L}}{\partial \theta_2} &=
\Big[m_2 L_1 L_2 \cos\Delta \, \ddot{\theta}_1 + m_2 L_2^2 \ddot{\theta}_2 - m_2 L_1 L_2 \omega_1^2 \sin\Delta + m_2 L_1 L_2 \omega_1 \omega_2 \sin\Delta\Big] \\
&\quad - \Big[+m_2 L_1 L_2 \omega_1 \omega_2 \sin\Delta - m_2 g L_2 \sin\theta_2\Big] \\
&= 0
\end{aligned}$$

Here again, the $+m_2 L_1 L_2 \omega_1 \omega_2 \sin\Delta$ cross terms cancel identically.

---

## 8. Simplified Equations of Motion

After canceling the $\omega_1 \omega_2 \sin\Delta$ terms, the two coupled second-order ODEs (with $\Delta = \theta_1 - \theta_2$) are:

**Equation 1 ($\theta_1$ dynamics):**
$$(m_1 + m_2) L_1^2 \ddot{\theta}_1 + m_2 L_1 L_2 \cos\Delta \, \ddot{\theta}_2 + m_2 L_1 L_2 \sin\Delta \, \omega_2^2 + (m_1 + m_2) g L_1 \sin\theta_1 = 0$$

**Equation 2 ($\theta_2$ dynamics):**
$$m_2 L_1 L_2 \cos\Delta \, \ddot{\theta}_1 + m_2 L_2^2 \ddot{\theta}_2 - m_2 L_1 L_2 \sin\Delta \, \omega_1^2 + m_2 g L_2 \sin\theta_2 = 0$$

---

## 9. Conversion into Matrix Form

Move the velocity-dependent (centrifugal/Coriolis) and gravitational terms to the right-hand side so that all angular accelerations $\ddot{q} = [\ddot{\theta}_1, \ddot{\theta}_2]^T$ sit on the left-hand side:

$$M(q)\ddot{q} = f(q, \dot{q})$$

where the symmetric $2 \times 2$ **mass matrix** is:
$$M(q) = \begin{bmatrix}
(m_1 + m_2) L_1^2 & m_2 L_1 L_2 \cos\Delta \\
m_2 L_1 L_2 \cos\Delta & m_2 L_2^2
\end{bmatrix}$$

and the $2 \times 1$ **generalized force vector** is:
$$f(q, \dot{q}) = \begin{bmatrix}
-m_2 L_1 L_2 \sin\Delta \, \omega_2^2 - (m_1 + m_2) g L_1 \sin\theta_1 \\
+m_2 L_1 L_2 \sin\Delta \, \omega_1^2 - m_2 g L_2 \sin\theta_2
\end{bmatrix}$$

### Positive-Definiteness of $M(q)$
The determinant of the mass matrix is:
$$\begin{aligned}
\det M(q) &= (m_1 + m_2) m_2 L_1^2 L_2^2 - m_2^2 L_1^2 L_2^2 \cos^2\Delta \\
&= m_2 L_1^2 L_2^2 \left[ m_1 + m_2 (1 - \cos^2\Delta) \right] \\
&= m_2 L_1^2 L_2^2 \left( m_1 + m_2 \sin^2\Delta \right) > 0
\end{aligned}$$

Because $m_1 > 0$, $m_2 > 0$, $L_1 > 0$, and $L_2 > 0$, $\det M(q)$ is **strictly positive for every configuration** $(\theta_1, \theta_2)$ (never singular), and $M_{11} = (m_1 + m_2)L_1^2 > 0$. Thus $M(q)$ is symmetric positive-definite everywhere and $M(q)\ddot{q} = f(q, \dot{q})$ always has a unique solution $\ddot{q} = [\alpha_1, \alpha_2]^T$.

---

## 10. Independent Verification of Signs and Coefficients

To guarantee that no sign or factor was misderived, we verify the equations against four independent physical and mathematical checks:

### Check 1: Symbolic Algebra Cross-Check (SymPy)
Differentiating $\mathcal{L} = T - V$ symbolically directly from $x_1, y_1, x_2, y_2$ and evaluating $\frac{d}{dt}\left(\frac{\partial \mathcal{L}}{\partial \dot{\theta}_i}\right) - \frac{\partial \mathcal{L}}{\partial \theta_i}$ yields zero residual against Equations 1 and 2 in Section 8 for both $i = 1$ and $i = 2$.

### Check 2: Single Pendulum Limit ($m_2 \to 0$)
Setting $m_2 = 0$ removes the second pendulum from Equation 1:
$$m_1 L_1^2 \ddot{\theta}_1 + m_1 g L_1 \sin\theta_1 = 0 \implies \ddot{\theta}_1 = -\frac{g}{L_1}\sin\theta_1$$
- For $\theta_1 \in (0, \pi)$, $\sin\theta_1 > 0 \implies \ddot{\theta}_1 < 0$ (restoring torque back toward $\theta_1 = 0$).
- Dividing Equation 2 by $m_2$ first and taking $L_1 \to 0$ gives $L_2^2 \ddot{\theta}_2 + g L_2 \sin\theta_2 = 0 \implies \ddot{\theta}_2 = -\frac{g}{L_2}\sin\theta_2$, matching a simple pendulum of length $L_2$.

### Check 3: Equilibrium Points ($\omega_1 = \omega_2 = 0$)
When $\omega_1 = \omega_2 = 0$ and $\sin\theta_1 = \sin\theta_2 = 0$ ($\theta_i \in \{0, \pi\}$):
- $f(q, 0) = [0, 0]^T$, so $\ddot{\theta}_1 = \ddot{\theta}_2 = 0$ at all four stationary equilibria (hanging down, folded, inverted).
- When released from rest with $\theta_1 = \pi/2, \theta_2 = 0$:
  - $\Delta = \pi/2 \implies \cos\Delta = 0$, so $M$ is diagonal:
    - $\ddot{\theta}_1 = -\frac{(m_1 + m_2) g L_1}{(m_1 + m_2) L_1^2} = -\frac{g}{L_1} < 0$ (rod 1 swings downward toward $\theta_1 = 0$).
    - $\ddot{\theta}_2 = 0$ (rod 2 hangs straight down and momentarily feels no tangential gravity or horizontal acceleration from rod 1 since rod 1's acceleration is purely downward along $+y$ when $\theta_1 = \pi/2$).

### Check 4: Sign of the Centrifugal Coupling Terms
Consider $\theta_1 = 0, \theta_2 = \pi/2, \omega_1 = 0, \omega_2 \ne 0$ (mass 1 hangs vertically down; rod 2 is horizontal right and spinning):
- $\Delta = 0 - \pi/2 = -\pi/2$, so $\cos\Delta = 0$ and $\sin\Delta = -1$.
- Mass 2 pulls radially along rod 2 (in the $+x$ direction) with centrifugal tension $m_2 L_2 \omega_2^2 > 0$.
- That $+x$ pull exerts a positive torque $+m_2 L_1 L_2 \omega_2^2$ on rod 1 ($\ddot{\theta}_1 > 0$).
- Check Equation 1's RHS: $f_1 = -m_2 L_1 L_2 \sin(-\pi/2) \omega_2^2 - 0 = +m_2 L_1 L_2 \omega_2^2 > 0$. Sign confirmed.

Now consider $\theta_1 = 0, \theta_2 = \pi/2, \omega_1 \ne 0, \omega_2 = 0$ (rod 1 hangs vertically down and swings with angular velocity $\omega_1$; at $\theta_1 = 0$, mass 1 has centripetal acceleration $a_{y1} = -L_1\omega_1^2$ along $-y$, i.e., **upward**):
- An upward acceleration $a_{y1} = -L_1\omega_1^2$ of joint 1 produces a downward inertial pseudo-force $+m_2 L_1\omega_1^2$ (in $+y$) on mass 2 at $\theta_2 = \pi/2$, creating a negative torque tending to swing rod 2 **downward** toward $\theta_2 = 0$ ($\ddot{\theta}_2 < 0$).
- Check Equation 2's RHS (with $g = 0$ to isolate the inertial coupling): $f_2 = +m_2 L_1 L_2 \sin(-\pi/2) \omega_1^2 = -m_2 L_1 L_2 \omega_1^2 < 0$. Sign confirmed.
$$
