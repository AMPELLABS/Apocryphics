"""043, part 3.  The endless animals of the zoo: functions with a mirror s -> 1 - s and no last zero.
For each one the script counts every zero in a box by winding, counts the zeros on the mirror line by changes of sign,
and counts the zeros on the real arm, so that zeros in the open are what is left over.
Run: python3 zoo_endless.py     (about ten minutes on four cores)
"""
import numpy as np, mpmath as mp, math
from multiprocessing import Pool
mp.mp.dps = 20

def wind(f, x0, x1, y0, y1, nx, ny):
    path = [mp.mpc(x0 + (x1 - x0) * i / nx, y0) for i in range(nx)] + [mp.mpc(x1, y0 + (y1 - y0) * i / ny) for i in range(ny)] \
         + [mp.mpc(x1 - (x1 - x0) * i / nx, y1) for i in range(nx)] + [mp.mpc(x0, y1 - (y1 - y0) * i / ny) for i in range(ny)]
    vals = [f(s) for s in path]; tot = mp.mpf(0); big = 0
    for a, b in zip(vals, vals[1:] + vals[:1]):
        d = mp.arg(b / a); tot += d; big = max(big, abs(float(d)))
    return int(round(float(tot / (2 * mp.pi)))), big
def sign_changes(vals): 
    v = [x for x in vals if x != 0]; return sum(1 for a, b in zip(v, v[1:]) if a * b < 0)

# C1 and C2.  The lattice sum of a rectangle of sides 1 and y (the completed Epstein zeta function, Chowla and Selberg's form), and its first two terms alone.
def xi_star(s): return mp.pi ** (-s / 2) * mp.gamma(s / 2) * mp.zeta(s)
def const_term(s, y): return xi_star(2 * s) * y ** s + xi_star(2 * s - 1) * y ** (1 - s)
def sigma(n, a): return sum(mp.mpf(d) ** a for d in range(1, n + 1) if n % d == 0)
def epstein(s, y):
    tot = const_term(s, y); nmax = int(14 / y) + 3
    for n in range(1, nmax + 1):
        tot += 4 * mp.sqrt(y) * mp.mpf(n) ** (s - mp.mpf(1) / 2) * sigma(n, 1 - 2 * s) * mp.besselk(s - mp.mpf(1) / 2, 2 * mp.pi * n * y)
    return tot
T = 30.0
def census(args):
    name, y = args; f = (lambda s: epstein(s, y)) if name == "full" else (lambda s: const_term(s, y))
    total, big = wind(f, -2.5, 3.5, 0.2, T, 240, 1200)
    line = sign_changes([mp.re(f(mp.mpc(0.5, 0.2 + (T - 0.2) * i / 1500))) for i in range(1501)])
    g = lambda x: mp.re(f(mp.mpf(x)) * x * (1 - x))
    arm = sign_changes([g(0.5 + 0.4999 * (i + 0.5) / 400) for i in range(400)])
    return name, y, total, line, arm, big

# C3.  Riemann's sum cut off after N terms and given its mirror back (Spira 1968): pi^(-s/2) Gamma(s/2) sum_(n <= N) n^(-s), plus the same at 1 - s.
def cut(s, N): 
    h = lambda z: mp.pi ** (-z / 2) * mp.gamma(z / 2) * sum(mp.mpf(n) ** (-z) for n in range(1, N + 1))
    return h(s) + h(1 - s)
def census_cut(N):
    f = lambda s: cut(s, N); T2 = 60.0
    total, big = wind(f, -8.5, 9.5, 0.2, T2, 500, 1500)
    line = sign_changes([mp.re(f(mp.mpc(0.5, 0.2 + (T2 - 0.2) * i / 3000))) for i in range(3001)])
    return N, total, line, big

if __name__ == "__main__":
    ys = [1.0, 1.5, 2.0, math.sqrt(5), 3.0, 4.0, 5.0, 6.0, 7.0, 7.2, 8.0, 10.0]
    with Pool(4) as pool:
        res = pool.map(census, [("two terms", y) for y in ys] + [("full", y) for y in ys], chunksize=1)
        cuts = pool.map(census_cut, [1, 2, 3, 4, 5, 8, 12, 20], chunksize=1)
    for name, title in (("two terms", "C1. The first two terms of the lattice sum alone (Lagarias and Suzuki 2006 proved the line for y >= 1, with two real zeros past 4 pi exp(-gamma) = 7.0555)"),
                        ("full", "C2. The whole lattice sum of a 1 by y rectangle (the Epstein zeta function, completed)")):
        print(title); print(f"    zeros with height between 0.2 and {T:.0f};  the real arm is searched between 1/2 and 1, and each zero found there has a mirror twin")
        print("    side y     all zeros in the box   on the line   in the open   on the real arm above 1/2   largest step of the winding count")
        for nm, y, total, line, arm, big in res:
            if nm == name: print(f"    {y:7.4f}        {total:3d}                 {line:3d}           {total - line:3d}              {arm:d}                       {big:.2f}")
        print()
    print("C3. Riemann's sum cut off after N terms and given its mirror back; zeros with height between 0.2 and 60, real part between -8.5 and 9.5")
    print("    The full function has 13 zeros below height 60.")
    print("    N      all zeros in the box   on the line   in the open   largest step of the winding count")
    for N, total, line, big in cuts: print(f"    {N:2d}         {total:3d}                 {line:3d}          {total - line:3d}            {big:.2f}")
