"""043, part 2.  Blending two functions that each keep their zeros on the line.
The textbook theorem (Hermite, Kakeya, Obreschkoff) says that every real blend of two real-rooted polynomials is
real-rooted exactly when their roots interlace.  The script asks whether the animals of the zoo come in ladders whose
neighbours interlace, and what blending does to the zeros for neighbours and for strangers.
Run: python3 in_step.py     (about twelve minutes; 'python3 in_step.py b3' or 'b4' runs one of the last two parts alone)
"""
import sys, math, functools, numpy as np, sympy as sp, mpmath as mp
from fractions import Fraction
from math import comb, factorial
mp.mp.dps = 60
nS, t = sp.symbols("n t")

def density_poly(k, m):          # from 033's page_line.py, part 8
    a = m - k; tot = [Fraction(0)] * (2 * k - 1)
    for j in range(k):
        c = [Fraction((-1) ** i * comb(j + a, j - i), factorial(i)) for i in range(j + 1)]
        norm = Fraction(factorial(j), factorial(j + a))
        for p_, cp in enumerate(c):
            for q_, cq in enumerate(c): tot[p_ + q_] += norm * cp * cq
    return tot, a
@functools.lru_cache(None)
def page_poly(k, m):             # zeros in n of the average replica sum of a k x m random state; mirror n -> -1 - n
    P, a = density_poly(k, m); p = 0; poch = sp.Integer(1)
    for d, c in enumerate(P):
        if d > 0: poch = sp.expand(poch * (nS + a + d))
        p += sp.Rational(c.numerator, c.denominator) * poch
    q = sp.Poly(sp.expand(p.subs(nS, -sp.Rational(1, 2) + sp.I * t)), t)      # real and even in t
    return q                      # sign kept: positive for real n, which is how a physical sum of sectors adds them
def hermite_poly(j):             # Mellin transform of H_2j(x) exp(-x^2/2) is 2^(s/2-1) Gamma(s/2) P_j(s); R_j(t) = P_j(1/2 + it) / i^j is real
    xx, s = sp.symbols("x s"); H = sp.Poly(sp.hermite(2 * j, xx), xx); P = 0
    for (e,), c in H.terms(): P += c * 2 ** (e // 2) * sp.rf(s / 2, e // 2)
    R = sp.expand(sp.expand_func(P).subs(s, sp.Rational(1, 2) + sp.I * t) / sp.I ** j)
    return sp.Poly(R, t)
def roots(P):
    return mp.polyroots([mp.mpf(sp.Rational(c).p) / sp.Rational(c).q for c in P.all_coeffs()], maxsteps=800, extraprec=1000)
def fates(r):
    on = sum(abs(z.imag) < 1e-12 for z in r); arm = sum(abs(z.imag) >= 1e-12 and abs(z.real) < 1e-12 for z in r); return on, arm, len(r) - on - arm
def even(P): return all(e % 2 == 0 for (e,) in P.monoms())
def squares(P, in_t=False):      # the zeros in x = t^2, for polynomials even in t; otherwise the zeros in t
    r = roots(P); assert max(abs(z.imag) for z in r) < 1e-20, "not on the line"
    v = sorted(float(z.real) for z in r)
    return sorted(set(round(z * z, 9) for z in v)) if even(P) and not in_t else v
def interlace(a, b):
    lab = [x for _, x in sorted([(v, 0) for v in a] + [(v, 1) for v in b])]
    return abs(len(a) - len(b)) <= 1 and all(lab[i] != lab[i + 1] for i in range(len(lab) - 1))
EXPS = np.linspace(-3, 3, 25)
def blend(PA, PB):
    """PA + w PB at 25 weights of each sign, scaled so that w = 1 gives the two equal size at t = 0.  Returns for each sign the count of blends
    with every zero on the line, and the worst counts of zeros on the real arm and in the open."""
    at = sp.Rational(1, 3); sc = abs(PA.eval(at) / PB.eval(at)); out = []
    for sg in (1, -1):
        good = 0; arm = 0; op = 0
        for e in EXPS:
            w = sg * sc * sp.nsimplify(10 ** e, rational=True)
            f = fates(roots(sp.Poly(PA.as_expr() + w * PB.as_expr(), t))); good += f[1] + f[2] == 0; arm = max(arm, f[1]); op = max(op, f[2])
        out.append((good, arm, op))
    return out
def row(name, ra, PA, PB):
    both = even(PA) and even(PB); ra = squares(PA, not both); rb = squares(PB, not both); (gp, ap, op), (gn, an, on) = blend(PA, PB)
    print(f"    {name:10s} {'yes' if interlace(ra, rb) else 'no ':3s}        {gp:2d} of 25, at worst {ap} on the arm and {op:2d} in the open        {gn:2d} of 25, at worst {an} on the arm and {on:2d} in the open")

PART = sys.argv[1] if len(sys.argv) > 1 else "all"
if PART == "all":
  print("B1. The black hole's ladder (033): zeros of the k x m polynomial, as heights t on the line n = -1/2 + it")
  base = (5, 9); PA = page_poly(*base); ra = squares(PA)
  print(f"    base {base[0]} x {base[1]}, heights above the axis: " + " ".join(f"{v ** 0.5:.4f}" for v in ra))
  print("    partner    in step    weights of the same sign (a sum of sectors)             weights of opposite sign")
  for k, m in ((6, 10), (4, 8), (7, 11), (9, 13), (6, 9), (5, 10), (6, 8), (5, 8), (10, 18), (20, 36), (5, 40), (20, 21)):
      row(f"{k:2d} x {m:2d}" + ("*" if m - k == 4 else " "), ra, PA, page_poly(k, m))
  print("    * the same difference m - k as the base.  'In step' means that the zeros of the two interlace.")

  print("\nB2. Is the ladder with m - k fixed a family of orthogonal polynomials?  Test: a three-term rule p_(k+1) = (x - b_k) p_k - a_k p_(k-1) in x = t^2, with a_k > 0")
  x = sp.symbols("x")
  for a in (0, 1, 4):
      ps = [sp.Poly(page_poly(k, k + a).as_expr().subs(t, sp.sqrt(x)), x).monic() for k in range(1, 8)]; ok = True; aks = []
      for i in range(1, len(ps) - 1):
          rem = sp.Poly(ps[i + 1].as_expr() - x * ps[i].as_expr(), x); b = rem.coeff_monomial(x ** i)
          rem2 = sp.Poly(sp.expand(rem.as_expr() - b * ps[i].as_expr()), x); ak = -rem2.coeff_monomial(x ** (i - 1))
          ok = ok and sp.expand(rem2.as_expr() + ak * ps[i - 1].as_expr()) == 0; aks.append(ak)
      guess = [k * (k + 1) * (k + a) * (k + a + 1) for k in range(1, len(aks) + 1)]
      print(f"    m - k = {a}: the rule holds exactly: {ok};  a_k = " + ", ".join(str(v) for v in aks) + f";  equal to k(k+1)(k+a)(k+a+1): {aks == guess}")

if PART in ("all", "b3"):
    print("\nB3. The oscillator's ladder: Mellin transforms of the even Hermite functions (Bump and Ng 1986), R_j of degree j in t")
    base = 6; PA = hermite_poly(base); ra = squares(PA)
    print("    partner    in step    weights of one sign                                     weights of the other sign")
    for j in (7, 5, 8, 4, 10, 12, 9, 13):
        row(f"j = {j:2d}", ra, PA, hermite_poly(j))
    print("    For partners of the other parity the zeros are compared in t, and for the same parity in t^2.")

if PART in ("all", "b4"):
    print("\nB4. Many sectors at once: sum over q of w_q p(k0 + q, m0 + q) around 8 x 12, each p scaled to size 1 at t = 1/3, weights w_q positive")
    rng = np.random.default_rng(43); at = sp.Rational(1, 3)
    def many(pairs, ws):
        tot = 0
        for (k, m), w in zip(pairs, ws):
            P = page_poly(k, m); tot += sp.nsimplify(w, rational=True) * P.as_expr() / abs(P.eval(at))
        return fates(roots(sp.Poly(sp.expand(tot), t)))
    for name, step in (("ladder with m - k fixed", (1, 1)), ("ladder with m + k fixed (polynomials only, the Gamma factors differ)", (1, -1)), ("ladder in k alone, m fixed", (1, 0))):
        print(f"    {name}")
        for half in (1, 2, 3, 4):
            pairs = [(8 + q * step[0], 12 + q * step[1]) for q in range(-half, half + 1)]
            if any(m < k for k, m in pairs): continue
            g = many(pairs, [math.exp(-q * q / (2 * (half / 2) ** 2)) for q in range(-half, half + 1)])
            worst = (0, 0, 0); bad = 0
            for _ in range(20):
                f = many(pairs, list(rng.uniform(0.05, 1, len(pairs)))); bad += f[1] + f[2] > 0; worst = max(worst, f, key=lambda v: v[1] + v[2])
            print(f"       {2 * half + 1} sectors: bell-shaped weights give {g[0]} on the line, {g[1]} on the arm, {g[2]} in the open;  of 20 random positive weightings {20 - bad} keep every zero on the line (worst: {worst[1]} arm, {worst[2]} open)")
