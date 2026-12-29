"""043, the 4d - 2 lead proved, and taken past one pair (2026-12-27).

Every self-mirrored short list h of degree d (h(x) = x^d h(1/x)) is a sum of the pieces (1 + x)^(d-2j) (1 - x)^(2j),
and the piece with index j has the same generating function as the cross polytope of dimension d - 2j:
    (1 + x)^(d-2j) (1 - x)^(2j) / (1 - x)^(d+1) = (1 + x)^(d-2j) / (1 - x)^(d-2j+1).
So the counting polynomial of any such h is a mix of cross polytope counting polynomials C_d, C_{d-2}, C_{d-4}, ...
The pushed pair is 1 + a x + x^2 = ((a + 2)(1 + x)^2 - (a - 2)(1 - x)^2) / 4, so
    L_a = ((a + 2) C_d - (a - 2) C_{d-2}) / 4,
a mix of two neighbours.  On the line t = -1/2 + i y the C_d are Meixner-Pollaczek polynomials (lambda = 1/2, phi = pi/2),
orthogonal for the weight pi / cosh(pi y), so in s = y^2 the zeros of C_d and C_{d-2} interlace and every mix of the
two keeps all its s-zeros real.  A zero can then leave the line only through s = 0 (the foot) or through infinity
(a = -2, where the degree drops).  The foot equation in even d is read off sum_d C_d(-1/2) w^d = (1 - w^2)^(-1/2),
which gives a = 4d - 2 exactly.  The script checks each step and then mixes strangers (C_d with C_{d-4}, C_{d-6}).
Run: python3 cross_polytope_basis.py   (about 2 minutes)
"""
import sympy as sp, mpmath as mp
t, x, a, u, s, w = sp.symbols("t x a u s w")
mp.mp.dps = 40
def L_of(h, d):
    co = sp.Poly(h, x).all_coeffs()[::-1]
    return sp.expand(sum(c * sp.expand_func(sp.binomial(t + d - j, d)) for j, c in enumerate(co)))
_C = {}
def C(d):
    if d not in _C: _C[d] = L_of((1 + x) ** d, d) if d > 0 else sp.Integer(1)
    return _C[d]
def in_s(expr, d):
    """expr(t) as a polynomial in s = y^2, t = -1/2 + i y (odd d: the forced zero at the foot divided out)"""
    e = sp.expand(expr.subs(t, u - sp.Rational(1, 2)))
    if d % 2: e = sp.expand(sp.cancel(e / u))
    out = 0
    for (k,), c in sp.Poly(e, u).terms():
        assert k % 2 == 0
        out += c * (-s) ** (k // 2)
    return sp.Poly(sp.expand(out), s)
def roots(P):
    return mp.polyroots([mp.mpf(sp.Rational(c).p) / sp.Rational(c).q for c in P.all_coeffs()], maxsteps=800, extraprec=1500)
def road(expr, d):
    """(pairs on the real axis, zeros in the open)  -- s < 0 real means a real pair, s complex means a four in the open"""
    r = roots(in_s(expr, d))
    return sum(1 for z in r if abs(z.imag) < 1e-20 and z.real < 0), 2 * sum(1 for z in r if abs(z.imag) >= 1e-20)

print("1. The pushed pair is a mix of two neighbouring cross polytopes: L_a = ((a+2) C_d - (a-2) C_{d-2}) / 4")
print("   holds for d = 2..16:", all(sp.expand(L_of((1 + a * x + x * x) * (1 + x) ** (d - 2), d) - ((a + 2) * C(d) - (a - 2) * C(d - 2)) / 4) == 0 for d in range(2, 17)))
print("   basis piece (1+x)^(d-2j)(1-x)^(2j) counts like the cross polytope of dimension d-2j, d = 2..12, all j:",
      all(sp.expand(L_of((1 + x) ** (d - 2 * j) * (1 - x) ** (2 * j), d) - C(d - 2 * j)) == 0 for d in range(2, 13) for j in range(d // 2 + 1)))

print("\n2. Zeros of C_d and C_{d-2} in s = y^2: all real and positive, and interlacing")
fails = []
for d in range(3, 31):
    r1 = roots(in_s(C(d), d)); r0 = roots(in_s(C(d - 2), d)) if d > 3 else []
    a1 = sorted(float(z.real) for z in r1); a0 = sorted(float(z.real) for z in r0)
    good = max([abs(z.imag) for z in r1] + [0]) < 1e-30 and min(a1) > 0 and len(a0) == len(a1) - 1 and all(a1[i] < a0[i] < a1[i + 1] for i in range(len(a0)))
    if not good: fails.append(d)
print("   d = 3..30, failures:", fails)

print("\n3. The foot equation, even d: sum_d C_d(-1/2) w^d = (1 - w^2)^(-1/2), so C_{2n}(-1/2) = binom(2n,n)/4^n and a = 4d - 2")
for d in range(2, 21, 2):
    c_d, c_m = C(d).subs(t, sp.Rational(-1, 2)), C(d - 2).subs(t, sp.Rational(-1, 2))
    n = d // 2
    print(f"   d = {d:2d}: C_d(-1/2) = {c_d} (binom/4^n = {sp.binomial(2*n, n)/4**n}),  foot setting a = {sp.solve((a + 2) * c_d - (a - 2) * c_m, a)[0]}")
print("   odd d: the forced zero sits at the foot, the next arrives when (a+2) c_d = (a-2) c_{d-2}, c_d = [w^d] 2 artanh(w) / sqrt(1 - w^2)")
ser = sp.series(2 * sp.atanh(w) / sp.sqrt(1 - w ** 2), w, 0, 18).removeO()
for d in range(3, 16, 2):
    cd, cm = ser.coeff(w, d), ser.coeff(w, d - 2)
    print(f"   d = {d:2d}: a = {sp.nsimplify(2 * (cd + cm) / (cm - cd))}")
b = [mp.mpf(1)]
for k in range(1, 2002): b.append(b[-1] * (2 * k - 1) / (2 * k))
cod = lambda d: sum(b[(d - 1) // 2 - m] * mp.mpf(2) / (2 * m + 1) for m in range((d - 1) // 2 + 1))
for d in (101, 1001, 4001):
    av = 2 * (cod(d) + cod(d - 2)) / (cod(d - 2) - cod(d))
    print(f"   d = {d}: a = {mp.nstr(av, 10)}, a / d = {mp.nstr(av / d, 6)}")

print("\n4. Neighbours against strangers: C_d + lam C_{d-2k}, lam walked out from 0 in steps of 1/100 to +-2; first lam that loses the line and the road taken")
for d in (8, 12, 16):
    for k in (1, 2, 3):
        row = []
        for sign in (-1, 1):
            hit = "never (to 2)"
            for i in range(1, 201):
                lam = sign * sp.Rational(i, 100)
                n, o = road(C(d) + lam * C(d - 2 * k), d)
                if n or o:
                    hit = f"{float(lam):+.2f} to the {'real axis' if n and not o else 'open' if o and not n else 'axis and open'}"; break
            row.append(hit)
        print(f"   d = {d:2d}, k = {k}: negative weight {row[0]:28s} positive weight {row[1]}")
print("   neighbour prediction for the negative side: lam = -(d-1)/d =", [str(sp.Rational(-(d - 1), d)) for d in (8, 12, 16)])

print("\n5. Two and three pairs pushed together, h = (1 + a x + x^2)^m (1 + x)^(d-2m): the road at the first a (steps of 1/4) that loses the line")
for m in (2, 3):
    for d in (8, 12, 16):
        for i in range(9, 800):
            av = sp.Rational(i, 4)
            n, o = road(L_of((1 + av * x + x * x) ** m * (1 + x) ** (d - 2 * m), d), d)
            if n or o:
                print(f"   pairs = {m}, d = {d:2d}: lost at a = {float(av)}: {n} pair(s) on the real axis, {o} zeros in the open"); break
