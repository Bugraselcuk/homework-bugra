# Project Notes

## Topic
Shooting in basketball: physics (equations of motion), mathematics (quadratic equation, trigonometry), algorithms (numerical integration, bisection).

## Constants
- Rim height 3.05 m, rim radius 0.23 m, ball radius 0.12 m, free-throw distance 4.6 m
- Backboard about 0.38 m behind the center of the rim
- Three-point line 6.75 m from the hoop

## Formulas
- Without air resistance: x(t) = v0·cosθ·t,  y(t) = h0 + v0·sinθ·t − ½·g·t²
- At rim height: solve h0 + v0·sinθ·t − ½·g·t² = 3.05 and take the larger root (descending branch)
- With air resistance: a = −k·|v|·v − g (in the y direction)

## Algorithms
- Euler: s(t+dt) = s + f(s)·dt, error ~ dt
- RK4: weighted average of four slopes, error ~ dt⁴
- Angle finder: scan down from 89° in 0.5° steps, then narrow the interval where the ball's x at rim height passes the hoop with bisection

## Observations (to fill in)
- What is the minimum speed needed for a free throw?
- At what dt does Euler start to miss the basket?
- Where does the ball go on the Moon with the same speed and angle?
