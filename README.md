# Basketball Shot Lab

An interactive web simulation that combines physics, algorithms and mathematics.

**Live app:** https://bugraselcuk.github.io/homework-bugra/

## What does it do?
It simulates a basketball player shooting at the hoop on a drawn court (hardwood floor, painted key, free-throw circle, three-point line, bleachers and a scoreboard). You change the speed, angle, distance, release height and air resistance and see whether the ball goes in. The same shot is calculated with three methods and compared:
- **Analytic solution** (mathematics): closed-form formula when there is no air resistance
- **Euler method** (algorithm): simple numerical integration
- **RK4 method** (algorithm): fourth-order Runge-Kutta

The "Find angle that hits the hoop" button uses a scan plus bisection algorithm. You can also change the arena gravity: Earth, Moon, Mars or Jupiter.

## Tools used
HTML, CSS, JavaScript (no libraries), VS Code, GitHub, Netlify, Node.js (for the tests).

## How to run
Extract the zip, keep `index.html` and `physics-core.js` in the same folder and open `index.html` in a browser. `index.html` also contains a fallback copy of the physics code, so it still works if it is opened alone (for example from inside a zip). The separate `physics-core.js` is the main version and is the one the tests use.

## How to run the tests
```
node test/run-tests.js
```

## Folder structure
- `index.html`: interface and drawing
- `physics-core.js`: physics and algorithm code (analytic solution, Euler, RK4, angle finder)
- `NOTES.md`: formulas and observations
- `test/run-tests.js`: automated tests for `physics-core.js`

## Simplifications
A shot counts as a basket if the center of the ball passes inside the rim. Collisions with the rim and backboard, bouncing and ball spin are ignored. A basket is worth 3 points from 6.75 m or farther, otherwise 2.
