"""043, the lead 4d - 2, made exact.
h(x) = (1 + a x + x^2)(1 + x)^(d-2) is the short list, L(t) = sum_j h_j C(t + d - j, d) the counting polynomial, mirror t -> -1 - t.
L is linear in a.  A zero can first reach the real axis only through the foot of the line, t = -1/2, so the script solves exactly for the a
at which L gains an extra zero there, and then checks by root finding that nothing leaves earlier.  It also tries other short lists.
Run: python3 four_d_minus_two.py
"""
import sympy as sp, mpmath as mp
t, x, a, u = sp.symbols("t x a u")
def L_of(h, d):
    return sp.expand(sum(c * sp.expand_func(sp.binomial(t + d - j, d)) for j, c in enumerate(reversed(sp.Poly(h, x).all_coeffs()))))
def foot(h, d):
    """exact a at which L gets one more zero at t = -1/2 than the mirror forces"""
    L = sp.expand(L_of(h, d).subs(t, u - sp.Rational(1, 2)))      # even or odd in u
    P = sp.Poly(L, u); low = P.coeff_monomial(u ** (d % 2))
    return sp.solve(low, a)
def off_line(h, d, aval):
    P = sp.Poly(sp.expand(L_of(h.subs(a, aval), d) * sp.factorial(d)), t)
    r = mp.polyroots([mp.mpf(sp.Rational(c).p) / sp.Rational(c).q for c in P.all_coeffs()], maxsteps=500, extraprec=600)
    return sum(abs(z.real + 0.5) > 1e-9 for z in r)
print("1. h = (1 + a x + x^2)(1 + x)^(d-2): exact setting at which a zero arrives at the foot of the line")
for d in list(range(2, 16)) + [20, 30, 40]:
    h = (1 + a * x + x * x) * (1 + x) ** (d - 2); s = foot(h, d)
    chk = "" if d > 14 else f"   zeros off the line just below: {off_line(h, d, s[0] - sp.Rational(1, 100))}, just above: {off_line(h, d, s[0] + sp.Rational(1, 100))}"
    print(f"   d = {d:2d}: a = {s[0]}   4d - 2 = {4 * d - 2}{chk}")
print("\n2. The other side: how far below -2 can a go?  (scan in steps of 1/4 down to -400)")
for d in (4, 6, 9, 12):
    h = (1 + a * x + x * x) * (1 + x) ** (d - 2); last = None
    for k in range(8, 1600):
        if off_line(h, d, -sp.Rational(k, 4)): break
        last = -k / 4
    print(f"   d = {d:2d}: every zero on the line down to a = {last}")
print("\n3. Two pairs pushed out together, h = (1 + a x + x^2)^2 (1 + x)^(d-4), and three, h = (1 + a x + x^2)^3 (1 + x)^(d-6): last a (steps of 1/4) with all zeros on the line")
for m in (2, 3):
    for d in (8, 12, 16, 20):
        h = (1 + a * x + x * x) ** m * (1 + x) ** (d - 2 * m); last = None
        for k in range(8, 1600):
            if off_line(h, d, sp.Rational(k, 4)): break
            last = k / 4
        print(f"   pairs = {m}, d = {d:2d}: a up to {last}")
print("\n4. The pair pushed out from a different base, h = (1 + a x + x^2)(1 + x + ... + x^(d-2)): exact foot setting")
for d in (4, 6, 8, 10, 12, 16):
    h = (1 + a * x + x * x) * sum(x ** i for i in range(d - 1)); s = foot(h, d)
    print(f"   d = {d:2d}: a = {s[0]} = {float(s[0]):.4f}   zeros off the line just below: {off_line(h, d, s[0] - sp.Rational(1, 100))}, just above: {off_line(h, d, s[0] + sp.Rational(1, 100))}")
