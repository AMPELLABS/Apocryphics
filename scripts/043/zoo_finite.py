"""043, part 1.  The finite animals of the zoo.
Every animal here is a polynomial with a mirror.  For each one the script turns a dial and counts three fates of the zeros:
  LINE  on the mirror line (or mirror circle),
  ARM   off the line but on the real axis, which the mirror and the real coefficients also keep fixed,
  OPEN  anywhere else, where zeros come in fours.
Run: python3 zoo_finite.py     (about two minutes)
"""
import numpy as np, itertools, math
import networkx as nx, sympy as sp, mpmath as mp
rng = np.random.default_rng(43)

def fates_circle(z, R=1.0, tol=1e-6):
    z = np.asarray(z); on = np.abs(np.abs(z) - R) < tol * R
    arm = (~on) & (np.abs(z.imag) < tol * np.maximum(1, np.abs(z)))
    return int(on.sum()), int(arm.sum()), int(len(z) - on.sum() - arm.sum())
def fates_line(z, x0=0.0, tol=1e-6):
    z = np.asarray(z); on = np.abs(z.real - x0) < tol * np.maximum(1, np.abs(z))
    arm = (~on) & (np.abs(z.imag) < tol * np.maximum(1, np.abs(z)))
    return int(on.sum()), int(arm.sum()), int(len(z) - on.sum() - arm.sum())
def pct(t): 
    s = sum(t); return "LINE %5.1f%%  ARM %5.1f%%  OPEN %5.1f%%" % tuple(100 * x / s for x in t)

print("A1. A mirror and nothing else: random real polynomials with a_j = a_(N-j), Gaussian coefficients")
for N in (20, 40, 80):
    tot = np.zeros(3)
    for _ in range(300):
        h = rng.normal(size=N // 2 + 1); a = np.concatenate([h, h[-2::-1]])
        tot += fates_circle(np.roots(a))
    print(f"   degree {N:3d}: {pct(tot)}     (1/sqrt 3 = 57.7%)")

print("\nA2. Lossless: characteristic polynomial of a random unitary matrix, and the same matrix with a leak")
def haar(n):
    q, r = np.linalg.qr(rng.normal(size=(n, n)) + 1j * rng.normal(size=(n, n))); return q * (np.diag(r) / np.abs(np.diag(r)))
for leak in (0.0, 0.01, 0.1):
    tot = np.zeros(3); far = 0
    for _ in range(100):
        U = haar(30); ev = np.linalg.eigvals(U @ np.diag(np.r_[1 - leak, np.ones(29)]))
        tot += fates_circle(ev); far = max(far, np.max(np.abs(np.abs(ev) - 1)))
    print(f"   leak of {leak:4.2f} through one channel: {pct(tot)}   farthest from the circle {far:.3f}   (the leak also removes the mirror)")

print("\nA3. A mirror kept exactly, the sign dialled: eigenvalues of J H, H symmetric 20 x 20, mirror mu -> -mu, line Re mu = 0")
print("    H = (1 - th) I + th S, S a random symmetric matrix of unit norm.  H has a definite sign until th passes 1/2.")
g = 10; J = np.block([[np.zeros((g, g)), np.eye(g)], [-np.eye(g), np.zeros((g, g))]])
for th in (0.0, 0.3, 0.45, 0.5, 0.55, 0.6, 0.7, 0.85, 1.0):
    tot = np.zeros(3); defin = 0
    for _ in range(200):
        S = rng.normal(size=(2 * g, 2 * g)); S = S + S.T; S /= np.max(np.abs(np.linalg.eigvalsh(S)))
        H = (1 - th) * np.eye(2 * g) + th * S; defin += np.min(np.linalg.eigvalsh(H)) > 0
        tot += fates_line(np.linalg.eigvals(J @ H))
    print(f"   th = {th:4.2f}: H definite in {defin/2:5.1f}% of draws   {pct(tot)}")

print("\nA4. Ihara zeta of 4-regular graphs on 120 points (q = 3): mirror u -> 1/(3u), circle |u| = 1/sqrt 3")
print("    Two random halves of 60 points joined by 2b cross edges.  Zeros come from q u^2 - lam u + 1 = 0 for each eigenvalue lam.")
def halves(b, n=60, d=4):
    while True:
        G1 = nx.random_regular_graph(d, n, seed=int(rng.integers(1 << 30))); G2 = nx.random_regular_graph(d, n, seed=int(rng.integers(1 << 30)))
        G = nx.disjoint_union(G1, G2); e1 = list(G1.edges()); e2 = [(u + n, v + n) for u, v in G2.edges()]
        i1 = rng.choice(len(e1), b, replace=False); i2 = rng.choice(len(e2), b, replace=False); ok = True
        for a, c in zip(i1, i2):
            (u, v), (x, y) = e1[a], e2[c]
            if G.has_edge(u, x) or G.has_edge(v, y) or not G.has_edge(u, v) or not G.has_edge(x, y): ok = False; break
            G.remove_edge(u, v); G.remove_edge(x, y); G.add_edge(u, x); G.add_edge(v, y)
        if ok and nx.is_connected(G): return G
def ihara_row(make, label, reps=40):
    off = []; lam2 = []; tot = np.zeros(3)
    for _ in range(reps):
        G = make(); lam = np.sort(np.linalg.eigvalsh(nx.to_numpy_array(G)))[::-1]
        nontriv = lam[1:] if lam[-1] > -4 + 1e-9 else lam[1:-1]
        off.append(int(np.sum(np.abs(nontriv) > 2 * math.sqrt(3) + 1e-9))); lam2.append(lam[1])
        u = np.concatenate([np.roots([3, -l, 1]) for l in nontriv]); tot += fates_circle(u, R=1 / math.sqrt(3))
    print(f"   {label:28s} second eigenvalue {np.mean(lam2):.3f}  relaxation time 1/(1-lam2/4) = {1/(1-np.mean(lam2)/4):7.1f}   "
          f"off-line pairs: mean {np.mean(off):.2f}, none in {100*np.mean(np.array(off)==0):3.0f}% of graphs   {pct(tot)}")
for b in (1, 2, 4, 8, 16, 30):
    ihara_row(lambda: halves(b), f"2b = {2*b:2d} cross edges")
ihara_row(lambda: nx.random_regular_graph(4, 120, seed=int(rng.integers(1 << 30))), "no halves, fully random")
ihara_row(lambda: nx.circulant_graph(120, [1, 2]), "ring with second neighbours", reps=1)
ihara_row(lambda: nx.grid_2d_graph(10, 12, periodic=True), "10 x 12 grid on a torus", reps=1)

print("\nA5. Lee and Yang: ten Ising spins, every pair coupled with strength +-1/sqrt 10, a fraction p of couplings negative")
print("    Polynomial in z = exp(-2h); mirror z -> 1/z; circle |z| = 1.")
n = 10; states = np.array(list(itertools.product([1, -1], repeat=n))); down = ((n - states.sum(1)) // 2)
iu = np.triu_indices(n, 1); pairs = states[:, iu[0]] * states[:, iu[1]]
def ly(Jv, beta=1.0):
    w = np.exp(beta * pairs @ Jv); c = np.bincount(down, weights=w, minlength=n + 1)
    return np.array([complex(r) for r in mp.polyroots([mp.mpf(x) for x in c[::-1]], maxsteps=200, extraprec=200)])
for p in (0.0, 0.05, 0.1, 0.2, 0.3, 0.5, 0.7, 1.0):
    tot = np.zeros(3)
    for _ in range(60):
        Jv = np.where(rng.random(len(iu[0])) < p, -1.0, 1.0) / math.sqrt(n); tot += fates_circle(ly(Jv))
    print(f"   p = {p:4.2f}: {pct(tot)}")
chain = np.zeros(len(iu[0])); chain[[k for k in range(len(iu[0])) if iu[1][k] - iu[0][k] == 1]] = 1.0
for name, Jv in (("open chain, neighbours attract (J = +0.5)", 0.5 * chain), ("open chain, neighbours repel (J = -0.5)", -0.5 * chain)):
    r = ly(Jv); print(f"   {name}: {pct(fates_circle(r))}   zeros on the negative real axis: {int(np.sum((np.abs(r.imag) < 1e-8) & (r.real < 0)))}")

print("\nA6. Weil: curves over finite fields, mirror u -> 1/(p u), circle |u| = 1/sqrt p")
p = 101; xs = np.arange(p); sq = np.zeros(p, int); sq[(xs * xs) % p] = 1; leg = np.where(xs == 0, 0, np.where(sq == 1, 1, -1))
cnt = 0; bad = 0; worst = 0.0
for a in range(p):
    for b in range(p):
        if (4 * a ** 3 + 27 * b * b) % p == 0: continue
        ap = -int(leg[(xs ** 3 + a * xs + b) % p].sum()); cnt += 1; bad += abs(ap) > 2 * math.sqrt(p); worst = max(worst, abs(ap) / (2 * math.sqrt(p)))
print(f"   genus 1, p = 101: {cnt} curves, zeros off the circle in {bad}; largest |a_p| / 2 sqrt p = {worst:.4f}")
def genus2(p, trials=150):
    nr = next(a for a in range(2, p) if pow(a, (p - 1) // 2, p) == p - 1)
    mul = lambda x, y: ((x[0] * y[0] + nr * x[1] * y[1]) % p, (x[0] * y[1] + x[1] * y[0]) % p)
    def pw(x, e):
        r = (1, 0)
        while e:
            if e & 1: r = mul(r, x)
            x = mul(x, x); e >>= 1
        return r
    F2 = [(a, b) for a in range(p) for b in range(p)]; X = sp.symbols("X"); tot = np.zeros(3); done = 0
    while done < trials:
        co = [1] + [int(c) for c in rng.integers(0, p, 5)]
        if sp.discriminant(sp.Poly(co, X), X) % p == 0: continue
        N1 = 1 + sum(1 + leg_p(sum(c * pow(x, 5 - i, p) for i, c in enumerate(co)) % p, p) for x in range(p))
        N2 = 1
        for x in F2:
            v = (0, 0)
            for c in co: v = mul(v, x); v = ((v[0] + c) % p, v[1])
            N2 += 1 if v == (0, 0) else (2 if pw(v, (p * p - 1) // 2) == (1, 0) else 0)
        a1 = N1 - p - 1; a2 = (N2 - p * p - 1 + a1 * a1) // 2
        tot += fates_circle(np.roots([p * p, p * a1, a2, a1, 1]), R=1 / math.sqrt(p), tol=1e-7); done += 1
    return tot
def leg_p(v, p): return 0 if v == 0 else (1 if pow(v, (p - 1) // 2, p) == 1 else -1)
for pp in (7, 11, 13):
    print(f"   genus 2, y^2 = quintic, p = {pp:2d}: 150 random curves, {pct(genus2(pp))}")
tot = np.zeros(3)
for _ in range(2000):
    a1, a2 = rng.integers(-12, 13), rng.integers(-30, 31); tot += fates_circle(np.roots([49, 7 * a1, a2, a1, 1]), R=1 / math.sqrt(7))
print(f"   control, the same mirror with random whole numbers in place of point counts (p = 7): {pct(tot)}")

print("\nA7. Ehrhart polynomials: mirror t -> -1 - t, line Re t = -1/2 (the mirror of 033).  L(t) = sum_j h_j C(t + d - j, d)")
t = sp.symbols("t"); x = sp.symbols("x")
def ehr(h):
    d = len(h) - 1; L = sum(hj * sp.expand_func(sp.binomial(t + d - j, d)) for j, hj in enumerate(h))
    P = sp.Poly(sp.expand(L * sp.factorial(d)), t)
    return np.array([complex(r) for r in mp.polyroots([mp.mpf(int(c)) if c.is_Integer else mp.mpf(c.p) / c.q for c in P.all_coeffs()], maxsteps=400, extraprec=400)])
def coeffs(expr): return [sp.Rational(c) for c in sp.Poly(sp.expand(expr), x).all_coeffs()]
d = 12
rows = [("h = (1 + x)^12, the cross polytope", coeffs((1 + x) ** d)), ("h = 1 + x + ... + x^12, a simplex", [1] * (d + 1)),
        ("h with all roots on the circle, random", coeffs(sp.prod([1 + sp.Rational(int(a), 50) * x + x * x for a in rng.integers(-100, 101, 6)]))),
        ("the same with one pair moved to the real arm", coeffs((1 + sp.Rational(5, 2) * x + x * x) * sp.prod([1 + sp.Rational(int(a), 50) * x + x * x for a in rng.integers(-100, 101, 5)]))),
        ("the same with one four moved into the open", coeffs((1 + x + 3 * x * x + x ** 3 + x ** 4) * sp.prod([1 + sp.Rational(int(a), 50) * x + x * x for a in rng.integers(-100, 101, 4)])))]
for name, h in rows:
    hr = np.array([complex(r) for r in mp.polyroots([mp.mpf(sp.Rational(c).p) / sp.Rational(c).q for c in h], maxsteps=400, extraprec=1200)]); print(f"   {name:46s} h itself: {pct(fates_circle(hr))}   L: {pct(fates_line(ehr(h), -0.5))}")
tot = np.zeros(3); toth = np.zeros(3)
for _ in range(100):
    half = np.sort(rng.integers(1, 200, d // 2 + 1)); half[0] = 1; h = [sp.Integer(int(v)) for v in np.concatenate([half, half[-2::-1]])]
    tot += fates_line(ehr(h), -0.5); toth += fates_circle(np.roots([float(c) for c in h]))
print(f"   {'random rising and falling mirror h, 100 draws':46s} h itself: {pct(toth)}   L: {pct(tot)}")

print("\nA8. The stopwatch: decay rates of a walker who steps between neighbours, rates random, forward rates times (1 + e), backward times (1 - e)")
m = 16
for e in (0.0, 0.2, 0.5, 0.9):
    res = {}
    for shape in ("line", "ring", "even ring"):
        cplx = 0
        for _ in range(100):
            f = rng.uniform(0.5, 1.5, m) * (1 + e); b = rng.uniform(0.5, 1.5, m) * (1 - e); Q = np.zeros((m, m))
            if shape == "even ring": b = f * (1 - e) / (1 + e)
            for i in range(m):
                jn = (i + 1) % m
                if shape != "line" or i < m - 1: Q[i, jn] += f[i]; Q[jn, i] += b[i]
            Q -= np.diag(Q.sum(1)); ev = np.linalg.eigvals(Q); cplx += np.sum(np.abs(ev.imag) > 1e-8)
        res[shape] = 100 * cplx / (100 * m)
    print(f"   push e = {e:3.1f}: rates that are not real numbers, on a line {res['line']:5.1f}%, on a ring {res['ring']:5.1f}%, on a ring whose every step back costs (1 - e)/(1 + e) of the step forward {res['even ring']:5.1f}%")

print("\nA9. How far the Ehrhart transform pulls: h = (1 + a x + x^2)(1 + x)^(d-2), the pair of h sits on the circle for |a| <= 2 and on the real arm beyond")
for d in (6, 12, 20):
    last = None
    for a in [sp.Rational(k, 2) for k in range(4, 400)]:
        on, arm, op = fates_line(ehr(coeffs((1 + a * x + x * x) * (1 + x) ** (d - 2))), -0.5)
        if arm + op > 0: break
        last = a
    print(f"   d = {d:2d}: every zero of L stays on the line up to a = {float(last):6.1f}, and the first to leave goes to the {'real arm' if arm else 'open'}")

print("\nA10. A prediction of the reading: a graph of c random parts joined in a ring by 4 cross edges per joint should put c - 1 pairs on the real arm")
def parts(c, n=40, d=4, b=2):
    while True:
        Gs = [nx.random_regular_graph(d, n, seed=int(rng.integers(1 << 30))) for _ in range(c)]; G = nx.disjoint_union_all(Gs); ok = True
        for i in range(c if c > 2 else 1):
            A = [(u, v) for u, v in G.edges() if u // n == i and v // n == i]; B = [(u, v) for u, v in G.edges() if u // n == (i + 1) % c and v // n == (i + 1) % c]
            for a, e in zip(rng.choice(len(A), b, replace=False), rng.choice(len(B), b, replace=False)):
                (u, v), (x, y) = A[a], B[e]
                if G.has_edge(u, x) or G.has_edge(v, y) or not G.has_edge(u, v) or not G.has_edge(x, y): ok = False; break
                G.remove_edge(u, v); G.remove_edge(x, y); G.add_edge(u, x); G.add_edge(v, y)
        if ok and nx.is_connected(G): return G
for c in (2, 3, 4, 6, 8):
    offs = []
    for _ in range(30):
        lam = np.sort(np.linalg.eigvalsh(nx.to_numpy_array(parts(c))))[::-1]; offs.append(int(np.sum(np.abs(lam[1:]) > 2 * math.sqrt(3) + 1e-9)))
    print(f"   {c} parts of 40 points: pairs on the real arm, mean {np.mean(offs):.2f}, smallest {min(offs)}, largest {max(offs)};  predicted {c - 1}")
